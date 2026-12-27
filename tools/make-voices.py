"""Speaks every line in js/lines.js and writes audio/voices/*.mp3.

Needs: pip install kokoro-onnx soundfile scipy, ffmpeg, node, and the Kokoro-82M model
(Apache 2.0) as KOKORO_MODEL (onnx) and KOKORO_VOICES (npz of style vectors).
Usage: python tools/make-voices.py [only-these-prefixes ...]
"""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
from kokoro_onnx import Kokoro

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(HERE, 'audio', 'voices')
SR = 24000
# voice recipe: blend of Kokoro speakers, pitch in semitones, speed
CAST = {
    # City SWAT
    'marrow': ({'am_onyx': .55, 'am_michael': .45}, -1.0, 1.0), 'okafor': ({'am_fenrir': 1}, -.4, 1.05), 'lindqvist': ({'af_kore': .6, 'af_nova': .4}, -.6, 1.05), 'bautista': ({'am_eric': .7, 'em_alex': .3}, 0, 1.08),
    'open-line-radio': ({'af_sarah': .6, 'af_nicole': .1, 'af_alloy': .3}, 0, 1.08),
    'ray': ({'am_adam': .7, 'am_onyx': .3}, -1.6, 1.0), 'danny': ({'am_puck': .6, 'am_liam': .4}, .8, 1.08), 'cole': ({'am_fenrir': .5, 'am_adam': .5}, -2.0, .98), 'pineda': ({'em_alex': .6, 'am_eric': .4}, .2, 1.06), 'salas': ({'am_echo': .5, 'em_alex': .5}, -.8, 1.05),
    'lorraine': ({'af_alloy': .5, 'bf_emma': .2, 'af_sarah': .3}, -1.8, .84), 'ines': ({'ef_dora': 1}, 0, 1.0), 'tomas': ({'em_alex': 1}, .8, 1.02), 'minh': ({'am_echo': .7, 'am_liam': .3}, 1.0, 1.05),
    # The Guest House
    'reyes': ({'am_michael': .7, 'am_eric': .3}, -.3, 1.05), 'halvorsen': ({'am_adam': .5, 'am_fenrir': .5}, -.8, 1.03), 'quill': ({'am_liam': .8, 'am_puck': .2}, .3, 1.08), 'karimi': ({'hm_omega': .6, 'am_echo': .4}, -.4, 1.0),
    'guest-house-radio': ({'am_echo': .6, 'am_eric': .4}, 0, 1.08),
    'nasrullah': ({'hm_omega': 1}, -2.2, .9), 'hamid': ({'hm_psi': .8, 'am_puck': .2}, 1.4, .95), 'gulagha': ({'hm_omega': .6, 'am_onyx': .4}, -2.6, .98), 'sherkhan': ({'hm_psi': 1}, -.6, 1.02), 'baryalai': ({'hm_omega': .7, 'hm_psi': .3}, -1.2, 1.0), 'anwar': ({'hm_psi': .6, 'am_echo': .4}, .4, 1.05),
    'wali': ({'hm_omega': .8, 'am_adam': .2}, -.8, .78), 'gul': ({'hf_beta': .7, 'hf_alpha': .3}, -2.4, .82), 'zmarai': ({'hm_psi': .7, 'hm_omega': .3}, .2, 1.05), 'farid': ({'hm_omega': .5, 'am_michael': .5}, .5, 1.02),
}
LOUD = ('shout', 'fight', 'contact', 'hit', 'trap', 'bang', 'clr', 'bomber')
SOFT = ('talk', 'heard', 'cry')


def shift(x, semis):
    """Pitch and vocal-tract shift together: a bigger or smaller person."""
    k = 2 ** (semis / 12)
    return signal.resample_poly(x, 1000, int(round(1000 * k))) if abs(semis) > .02 else x


def band(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def shelf(x, f, db):  # high shelf
    hi = signal.sosfilt(signal.butter(1, f, 'highpass', fs=SR, output='sos'), x)
    return x + hi * (10 ** (db / 20) - 1)


def compress(x, thresh=.12, ratio=4):
    env = np.sqrt(signal.sosfiltfilt(signal.butter(1, 18, fs=SR, output='sos'), x * x).clip(1e-9))
    return x * np.where(env > thresh, (env / thresh) ** (1 / ratio - 1), 1)


def trim(x):
    e = np.convolve(np.abs(x), np.ones(240) / 240, 'same'); k = np.where(e > e.max() * .025)[0]
    return x[max(0, k[0] - 360):k[-1] + 1400]


def main():
    lines = json.loads(subprocess.check_output(['node', '-e', "for(const f of ['core','world','data-gear','mission-open-line','mission-guest-house','lines'])require('./js/'+f+'.js');console.log(JSON.stringify(globalThis.SW.allLines()))"], cwd=HERE))
    k = Kokoro(os.environ['KOKORO_MODEL'], os.environ['KOKORO_VOICES']); os.makedirs(OUT, exist_ok=True); total = 0
    for name, l in lines.items():
        if sys.argv[1:] and not name.startswith(tuple(sys.argv[1:])): continue
        who, key = name.split('.'); mix, semis, speed = CAST[who]; loud, soft, radio = key.startswith(LOUD), key.startswith(SOFT), who.endswith('radio')
        style = sum(k.get_voice_style(v) * w for v, w in mix.items()).astype(np.float32)
        if loud: speed *= 1.1; semis += 1.6  # raised voices sit higher and come quicker
        if key.startswith(('give', 'cry')): speed *= 1.08; semis += .8
        speed *= 2 ** (-semis / 12)  # shift() changes length too, so ask for the opposite
        text = l.get('p') or l.get('s') or l['t']
        x, _ = k.create(text.replace('“', '').replace('”', ''), voice=style, speed=float(np.clip(speed, .55, 1.9)), lang='en-us', is_phonemes=bool(l.get('p')))
        x = shift(trim(np.asarray(x, dtype=np.float64)), semis); x = signal.sosfilt(signal.butter(2, 75, 'highpass', fs=SR, output='sos'), x)
        x /= np.abs(x).max() + 1e-9
        if loud:  # push the throat: more upper mids, some grit, no dynamics left
            x = x + band(x, 1100, 3400) * 1.1; x = np.tanh(compress(x / np.abs(x).max(), .1, 6) * 3.2) * .9
        elif soft: x = shelf(compress(x), 3000, 1.5)
        else: x = compress(x)
        if radio: x = np.tanh(band(x, 380, 3100, 3) / np.abs(x).max() * 3) * .8
        x = x / np.abs(x).max() * .92; n = len(x); x[:120] *= np.linspace(0, 1, 120); x[-600:] *= np.linspace(1, 0, 600)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '40k', os.path.join(OUT, name + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); total += n / SR
    print(len(lines), 'lines,', round(total), 'seconds')


if __name__ == '__main__': main()
