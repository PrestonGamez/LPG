"""Builds audio/sfx/*.mp3 from recordings that are all CC0 (public domain).

Needs numpy, scipy and ffmpeg, and the npm package game-sound-effects 0.2.6 unpacked:
its public/sounds folder (Kenney, OpenGameArt and Freesound, all CC0) goes in SOUND_PACK.
Usage: python tools/make-sounds.py
"""
import os, subprocess
import numpy as np
from scipy import signal

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(HERE, 'audio', 'sfx'); PACK = os.environ['SOUND_PACK']; SR = 44100
rng = np.random.default_rng(7)
_cache = {}


def rec(name, a=0.0, b=None):
    """A slice of a recording, seconds a to b, peak normalised."""
    if name not in _cache: _cache[name] = np.frombuffer(subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', f'{PACK}/{name}.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32).astype(float)
    x = _cache[name][int(a * SR):None if b is None else int(b * SR)].copy(); return x / (np.abs(x).max() + 1e-9)


OG, FS, IM, RP = 'opengameart/', 'freesound/', 'impact-sounds/', 'rpg-audio/'
filt = lambda x, kind, f, order=2: signal.sosfilt(signal.butter(order, f, kind, fs=SR, output='sos'), x)
lp, hp, bp = (lambda x, f, o=2: filt(x, 'lowpass', f, o)), (lambda x, f, o=2: filt(x, 'highpass', f, o)), (lambda x, lo, hi, o=2: filt(x, 'bandpass', [lo, hi], o))
pitch = lambda x, semis: signal.resample_poly(x, 1000, int(round(1000 * 2 ** (semis / 12))))
norm = lambda x, p=1.0: x / (np.abs(x).max() + 1e-9) * p


def mix(*parts):
    """Each part is (sound, gain, start in seconds)."""
    n = max(int(t * SR) + len(x) for x, g, t in parts); out = np.zeros(n)
    for x, g, t in parts: i = int(t * SR); out[i:i + len(x)] += x * g
    return out


def fade(x, a=.001, r=.03):
    n, m = max(1, int(a * SR)), min(len(x), int(r * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 2; return x


def squash(x, amount=.55, fast=.004, floor=1e-3):
    """Real shots are one huge spike and a very quiet tail. Ears hear them flatter than that, so lift the tail."""
    env = np.sqrt(signal.sosfiltfilt(signal.butter(1, 1 / (2 * np.pi * fast), fs=SR, output='sos'), x * x).clip(0)) + floor
    return x * (env / env.max()) ** -amount


def room(x, rt, bright, wet, size=.006, tail=None):
    """The place it was fired in: a few early reflections, then a decaying wash that gets darker."""
    n = int(rt * 1.3 * SR); t = np.arange(n) / SR; ir = rng.standard_normal(n) * 10 ** (-3 * t / rt); ir = lp(ir, bright, 1); ir[:int(size * SR)] = 0
    for k in range(7): ir[int(SR * size * (1 + k * 1.37 + rng.random() * .5))] += (.9 ** k) * rng.choice([-1, 1]) * 9
    w = signal.fftconvolve(x, ir)[:len(x) + n]; w = norm(w) * wet; w[:len(x)] += x; return w


def balance(x, target, edges=(150, 600, 2500), secs=.06):
    """Moves the bass, body, bite and air of a sound toward target levels (dB of the whole). Laptop speakers have no bass, so the bite has to carry it."""
    n = np.fft.rfft(x, len(x) * 2); f = np.fft.rfftfreq(len(x) * 2, 1 / SR); head = np.abs(np.fft.rfft(x[:int(secs * SR)], 16384)) ** 2; hf = np.fft.rfftfreq(16384, 1 / SR); lim = (0, *edges, 9000); gains = []
    for lo, hi, want in zip(lim, lim[1:], target): gains.append(np.clip(want - 10 * np.log10(head[(hf >= lo) & (hf < hi)].sum() / head.sum()), -14, 14))
    mids = [60, 300, 1200, 4500]; g = np.interp(np.log(f + 1), np.log(np.array(mids) + 1), gains); return np.fft.irfft(n * 10 ** (g / 20))[:len(x)]


def loudly(x, drive=3): return np.tanh(norm(squash(x, .3, .03)) * drive)


def thump(f0, f1, dur, k=3.2):
    t = np.arange(int(dur * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t * 26); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * k / dur)


def save(name, x, rate=44100, kbps=64, peak=.93):
    x = hp(np.asarray(x), 28, 2); x = norm(x, peak)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(rate), '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', f'{OUT}/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)


# ---------- gunshots: recorded shots, layered the way film and game sound does it ----------
G1 = [(OG + 'gunshot-1', a, a + 1.2) for a in (0, 2.045, 3.425)]; G2 = [(OG + 'gunshot-2', a, a + .66) for a in (0, .695, 1.405, 2.115, 2.79)]
G3 = [(OG + 'gunshot-3', a, a + .68) for a in (0, .7)]; G4 = [(OG + 'gunshot-4', a, a + .36) for a in (.815, 1.245, 1.595)]; BOOM = (OG + 'gunshot-4', 0, .44)
FAR = (FS + 'firework-4', 1.565, 3.0)


def shot(body, crack, *, semis, low, lowhz, crackle, tail, bright, wet, drive, action, length, eq, dark=16000):
    b = squash(pitch(rec(*body), semis), .5); c = squash(hp(pitch(rec(*crack), semis * .5 + 1), 1400), .35)
    x = mix((norm(b), 1, 0), (norm(c), crackle, 0), (thump(lowhz * 2.4, lowhz, .16), low, .001))
    x = np.tanh(norm(balance(x, eq)) * drive); x = room(x, tail, bright, wet)
    f = lp(squash(rec(*FAR), .3), 900); x = mix((x, 1, 0), (norm(f), wet * .55, .012))
    x = lp(balance(np.tanh(norm(squash(x, .22, .02)) * 2.6), eq)[:int(length * SR)], dark, 1) # dense enough to feel loud at any volume
    if action is not None: x = mix((x, 1, 0), (action, .16, .045))
    return fade(x, .0004, length * .45)


SLIDE = pitch(norm(rec(OG + 'reload-3')), -1); BOLT = pitch(rec(OG + 'lever-1', 0, .12), 2); AKBOLT = pitch(rec(OG + 'lever-2', 0, .14), -3)


def guns():
    spec = {  #        body  crack
        'pistol': (G1[1:], G4, dict(semis=0, low=.55, lowhz=95, crackle=.55, tail=.5, bright=3800, wet=.34, drive=2.6, action=SLIDE, length=.75, eq=(-11, -5, -4, -8))),
        'makarov': (G1[1:], G4, dict(semis=2.5, low=.35, lowhz=120, crackle=.6, tail=.4, bright=4200, wet=.28, drive=2.4, action=pitch(SLIDE, 2), length=.6, eq=(-15, -6, -3.5, -7))),
        'revolver': (G1[:2], G4, dict(semis=-3, low=.9, lowhz=72, crackle=.45, tail=.6, bright=3000, wet=.4, drive=3, action=None, length=.9, eq=(-7, -4, -5, -10))),
        'smg': (G1[1:], G2, dict(semis=1, low=.45, lowhz=100, crackle=.4, tail=.38, bright=3600, wet=.26, drive=2.4, action=BOLT, length=.55, eq=(-12, -4.5, -4, -9))),
        'ar': (G2, G4, dict(semis=1, low=.7, lowhz=78, crackle=.95, tail=.75, bright=5200, wet=.44, drive=3.4, action=BOLT, length=.95, eq=(-9, -6, -4, -6))),
        'ak': (G2, G4, dict(semis=-3.5, low=1.05, lowhz=60, crackle=.7, tail=.85, bright=3600, wet=.5, drive=3.8, action=AKBOLT, length=1.05, eq=(-6, -4.5, -5, -9))),
        'pkm': (G3 + G2[:1], G4, dict(semis=-4.5, low=1.1, lowhz=54, crackle=.75, tail=.7, bright=3400, wet=.46, drive=4, action=AKBOLT, length=.9, eq=(-5.5, -4.5, -5, -9))),
        'shotgun': ([BOOM] + G2[:2], G4, dict(semis=-5, low=1.4, lowhz=46, crackle=.5, tail=1.1, bright=3000, wet=.62, drive=4.4, action=None, length=1.35, eq=(-4.5, -4.5, -5.5, -10), dark=11000)),
    }
    for name, (bodies, cracks, o) in spec.items():
        for i in range(3): save(f'{name}{i}', shot(bodies[i % len(bodies)], cracks[i % len(cracks)], **{**o, 'semis': o['semis'] + (i - 1) * .35}), kbps=72)
    for i in range(3):  # suppressed: the blast is gone, what is left is gas, the action, and a crack if the round is supersonic
        gas = fade(bp(rng.standard_normal(int(.16 * SR)), 260, 3400, 1) * np.exp(-np.arange(int(.16 * SR)) / SR * 38), .0006, .05)
        body = lp(squash(pitch(rec(*G2[i]), -2), .3), 1500)[:int(.22 * SR)]
        save(f'hushrifle{i}', room(fade(mix((norm(body), .8, 0), (norm(gas), .55, 0), (hp(rec(*G4[i]), 3000)[:int(.09 * SR)], .5, .004), (BOLT, .5, .035)), .0004, .08), .3, 3800, .13)[:int(.5 * SR)], kbps=56)
        body = lp(squash(pitch(rec(*G1[1 + i % 2]), -3), .3), 1100)[:int(.2 * SR)]
        save(f'hushpistol{i}', room(fade(mix((norm(body), .8, 0), (norm(gas), .42, 0), (SLIDE, .75, .03)), .0004, .08), .24, 3000, .1)[:int(.42 * SR)], kbps=56)


def weapon_handling():
    out, seat = rec(OG + 'reload-2', .07, .2), rec(OG + 'reload-2', .87, 1.0); rack = rec(OG + 'reload-2', 1.03, 1.33); snap = rec(OG + 'reload-4', 0, .42)
    drop = rec(RP + 'handleSmallLeather'); cloth = rec(RP + 'cloth2')
    save('magout', mix((out, .9, 0), (rec(RP + 'metalClick', .08, .2), .6, .0), (lp(cloth, 3000), .25, .08)), kbps=48)
    save('magin', mix((lp(drop, 4000), .3, 0), (seat, 1, .16), (thump(170, 90, .07), .35, .165)), kbps=48)
    save('rackpistol', mix((snap, 1, 0)), kbps=48); save('rackrifle', mix((pitch(rack, -1), 1, 0), (BOLT, .7, .17)), kbps=48)
    save('rackak', mix((pitch(rec(OG + 'reload-4', 0, .16), -5), 1, 0), (pitch(rec(OG + 'reload-4', .17, .42), -5), 1, .27), (AKBOLT, .7, .28)), kbps=48)
    save('pump', mix((pitch(rec(OG + 'reload-1', 0, .2), -6), 1, 0), (pitch(rec(OG + 'reload-1', .2, .46), -6), 1, .24), (AKBOLT, .5, .25)), kbps=48)
    save('belt', mix(*[(pitch(rec(FS + 'casing-2', a, a + .1), -4), .5, .08 * i) for i, a in enumerate((.13, .22, .3, .66, 1.38))], (pitch(rack, -5), 1, .5)), kbps=48)
    save('hammer', mix((rec(OG + 'reload-3', .02, .06), .8, 0), (rec(OG + 'reload-3', .055, .16), 1, .07)), kbps=48)
    save('dry', mix((rec(OG + 'reload-3', .055, .16), 1, 0)), kbps=48); save('selector', hp(rec(OG + 'unlock-1', .01, .08), 700), kbps=48); save('shell', mix((rec(OG + 'unlock-1', .28, .36), 1, 0), (rec(RP + 'metalLatch', .02, .15), .3, .01)), kbps=48)
    for i, (n, a) in enumerate(((1, .4), (1, .89), (2, .66), (2, 2.16), (1, 1.1), (3, 4.13))): save(f'casing{i}', fade(hp(rec(FS + f'casing-{n}', a - .005, a + .34), 1500)), kbps=48)
    save('pin', mix((rec(OG + 'unlock-2', .28, .42), .9, 0), (hp(rec(FS + 'casing-1', .395, .7), 2500), .7, .1)), kbps=48)
    save('sling', mix((lp(rec(RP + 'cloth1', .02, .5), 5000), .8, 0), (rec(RP + 'beltHandle1'), .4, .12), (rec(RP + 'metalClick', .24, .4), .35, .3)), kbps=48)
    save('zip', mix(*[(hp(rec(OG + 'unlock-3' if k % 2 else OG + 'unlock-1', .28, .31), 1800), .5 + .03 * k, .021 * k) for k in range(15)], (lp(rec(RP + 'cloth3'), 3000), .5, 0)), kbps=48)


def steps():
    r5 = range(5); n3 = lambda k: f'_{k:03d}'
    boot = [rec(RP + f'footstep0{k}') for k in (0, 1, 2, 4, 6)]
    for i in r5:
        q = float(rng.uniform(-1, 1)); hit = lambda s: pitch(rec(IM + s + n3(i)), q); b = pitch(boot[i], q)
        toe = lambda x, g=.4: mix((x, 1, 0), (lp(x, 3000), g, .07 + rng.random() * .02))
        grit = lambda g, lo, n: [(fade(bp(rec(OG + 'dig-1', .1 + k * .06, .16 + k * .06), lo, 9000, 1), .002, .03), g, .01 + k * .018) for k in range(n)]
        save(f'st_wood{i}', toe(mix((hit('footstep_wood'), .7, 0), (lp(rec(IM + 'impactWood_medium' + n3(i)), 1500), .45, 0), (b, .35, 0))), kbps=48)
        save(f'st_carpet{i}', toe(lp(mix((hit('footstep_carpet'), 1, 0), (b, .2, 0)), 1900)), kbps=48)
        save(f'st_tile{i}', toe(mix((b, 1, 0), (hp(hit('footstep_concrete'), 300), .5, 0))), kbps=48)
        save(f'st_concrete{i}', toe(mix((b, .9, 0), (hit('footstep_concrete'), .6, 0), *grit(.12, 1500, 3))), kbps=48)
        save(f'st_dirt{i}', toe(mix((lp(b, 2200), .5, 0), (hit('footstep_snow'), .22, 0), *grit(.3, 700, 5))), kbps=48)
        save(f'st_grass{i}', toe(mix((hit('footstep_grass'), 1, 0), (lp(b, 900), .4, 0))), kbps=48)
        save(f'gear{i}', mix((bp(rec(RP + f'cloth{1 + i % 4}', .02, .3), 300, 5000), .7, 0), (hp(rec(RP + ('beltHandle2' if i % 2 else 'beltHandle1'), 0, .22), 1500), .25, .03)), kbps=48)


def world():
    for i, n in enumerate(('doorOpen_1', 'doorOpen_2')): save(f'door{i}', mix((rec(RP + n), 1, 0), (pitch(rec(RP + 'creak1'), -7), .13, .3)), kbps=48)
    save('doorshut', rec(RP + 'doorClose_2'), kbps=48); save('creak0', lp(pitch(rec(RP + 'creak1'), -9), 4000), kbps=48); save('creak1', lp(pitch(rec(RP + 'creak2'), -8), 4000), kbps=48)
    save('locked', mix((rec(OG + 'unlock-2', .15, .5), 1, 0), (pitch(rec(RP + 'doorClose_3', .15, .4), 2), .4, .2), (rec(OG + 'unlock-2', .15, .5), .8, .3)), kbps=48)
    wood = [rec(IM + f'impactWood_heavy_00{k}') for k in range(3)]; splinter = rec(OG + 'wood_chop-1')
    save('kick', balance(room(np.tanh(mix((rec(OG + 'ground_slam-2'), .9, 0), (pitch(wood[0], -5), 1, .002), (splinter, .8, .02), (thump(140, 48, .25), 1, 0), (pitch(rec(RP + 'doorClose_1', .17, .5), -3), .8, .09)) * 1.5), .5, 2600, .2), (-6, -4, -6, -11))[:int(1.1 * SR)], kbps=56)
    save('smash', room(mix((pitch(wood[1], -3), 1, 0), (splinter, .9, .03), (rec(OG + 'wood_chop-3'), .7, .12), (wood[2], .6, .2), (rec(OG + 'twig_snap-1'), .5, .07), (rec(IM + 'impactPlank_medium_002'), .6, .3)), .4, 3000, .15), kbps=56)
    save('glass', mix((rec(IM + 'impactGlass_heavy_000'), 1, 0), (rec(IM + 'impactGlass_medium_001'), .9, .02), (rec(OG + 'dishes-1', 0, .6), .3, .05), (rec(IM + 'impactGlass_light_002'), .7, .13), (rec(IM + 'impactGlass_light_003'), .6, .24), (rec(IM + 'impactGlass_light_004'), .5, .37), (rec(FS + 'porcelain-2'), .45, .1)), kbps=64)
    blast = squash(pitch(rec(*BOOM), -7), .55); crack = squash(rec(*G4[2]), .4); far = squash(rec(*FAR), .45)
    save('flash', fade(balance(loudly(room(np.tanh(mix((norm(blast), 1, 0), (norm(crack), 1, 0), (thump(150, 40, .3), 1.2, 0)) * 3), 1.0, 4600, .6)), (-6, -5, -4.5, -8))[:int(1.7 * SR)], .0004, .8), kbps=64)
    rubble = mix(*[(lp(rec(IM + f'impactMining_00{k % 5}'), 5000), .5 * .86 ** k, .16 + .11 * k + rng.random() * .05) for k in range(9)])
    save('boom', fade(balance(loudly(mix((room(np.tanh(mix((norm(squash(pitch(rec(*BOOM), -12), .6)), 1, 0), (norm(crack), .7, 0), (thump(110, 26, .7, 2.6), 1.6, 0)) * 3.4), 1.8, 2200, .75), 1, 0), (pitch(far, -6), .6, .03), (rubble, .45, .1))), (-3.5, -4, -7, -12))[:int(3.2 * SR)], .0004, 1.6), kbps=64)
    save('tink', hp(rec(IM + 'impactMetal_light_002'), 900), kbps=48); save('clatter', mix((rec(IM + 'impactMetal_medium_001'), .8, 0), (rec(IM + 'impactPlate_light_002'), .5, .06), (rec(IM + 'impactMetal_light_003'), .5, .17), (rec(IM + 'impactMetal_light_001'), .3, .27)), kbps=48)
    for i in range(3):
        save(f'hit{i}', mix((lp(rec(IM + f'impactPunch_heavy_00{i}'), 2600), 1, 0), (lp(rec(OG + f'squish-{i + 1}', 0, .25), 4500), .35, .01), (rec(IM + f'impactSoft_heavy_00{i}'), .5, 0)), kbps=48)
        save(f'fall{i}', mix((lp(rec(IM + f'impactSoft_heavy_00{i + 1}'), 1500), .8, 0), (lp(rec(IM + f'impactPunch_medium_00{i}'), 900), .8, .12), (lp(rec(RP + 'cloth4'), 3000), .5, 0), (rec(RP + 'dropLeather'), .4, .1), (rec(IM + f'impactMetal_light_00{i}'), .12, .2)), kbps=48)
        save(f'wall{i}', mix((rec(IM + f'impactMining_00{i}'), 1, 0), (hp(rec(OG + f'dig-1', .2 + i * .1, .4 + i * .1), 900), .3, .02)), kbps=48); save(f'plank{i}', mix((rec(IM + f'impactWood_medium_00{i}'), 1, 0), (rec(OG + 'twig_snap-2', 0, .2), .4, 0)), kbps=48); save(f'metal{i}', rec(IM + f'impactMetal_heavy_00{i}'), kbps=48)
        save(f'whiz{i}', fade(bp(pitch(rec(OG + f'whip-1', 0, .3), 3 + i * 1.5), 900, 9000, 1), .004, .08), kbps=48)
    save('plate', mix((rec(IM + 'impactPlate_heavy_001'), .8, 0), (rec(IM + 'impactPunch_heavy_002'), .8, 0)), kbps=48); save('pickup', mix((rec(RP + 'handleSmallLeather'), .8, 0), (rec(RP + 'cloth2', 0, .3), .4, .03)), kbps=48)
    save('press', mix((lp(pitch(rec(IM + 'impactPlate_heavy_000'), -8), 2600), 1, 0), (thump(80, 45, .16), .8, 0), (lp(pitch(rec(OG + 'lever-1'), -4), 3000), .5, .11)), kbps=48); save('switch', rec(OG + 'lever-2'), kbps=48); save('power', mix((rec(OG + 'lever-1'), 1, 0), (lp(pitch(rec(OG + 'lever-2'), -5), 3000), 1, .02), (pitch(rec(OG + 'drill-1', .1, 1.3), -9) * np.linspace(1, 0, len(pitch(rec(OG + 'drill-1', .1, 1.3), -9))) ** 2, .16, .02)), kbps=48)
    for i in range(3): save(f'goat{i}', rec(OG + f'sheep-{i + 1}'), kbps=40); save(f'gasp{i}', rec(FS + f'gasp-{i + 1}'), kbps=40)
    for i in range(3): save(f'breath{i}', rec(OG + f'breath-{i + 1}'), kbps=40)
    # Loops: end faded into the start so they run on without a click
    def loop(x, over=.4): n = int(over * SR); k = np.linspace(0, 1, n); y = x[n:].copy(); y[-n:] = y[-n:] * np.sqrt(1 - k) + x[:n] * np.sqrt(k); return y
    save('gen', lp(loop(rec(FS + 'generator-2', 3, 6.4)), 5000), kbps=48)
    # Four small rotors never quite agree, which is where the whine and the beating come from
    t = np.arange(int(2.4 * SR)) / SR; d = np.zeros(len(t))
    for f, w in ((186, 1.1), (191, 1.7), (197, .8), (203, 1.4)):
        ph = 2 * np.pi * np.cumsum(f * (1 + .006 * np.sin(2 * np.pi * w * t + f))) / SR
        for h, g in ((1, .5), (2, 1), (3, .62), (4, .5), (6, .3), (8, .2), (12, .08)): d += g * np.sin(h * ph + h)
    air = bp(rng.standard_normal(len(t)), 900, 7000, 1) * (1 + .35 * np.sin(2 * np.pi * 191 * t)); save('drone', loop(norm(d) * .75 + norm(air) * .5), kbps=56)
    save('crash', mix((rec(IM + 'impactPlate_medium_001'), 1, 0), (rec(OG + 'plastic-1', 0, .5), .7, .02), (rec(IM + 'impactMetal_light_004'), .5, .11), (rec(IM + 'impactTin_medium_001'), .4, .2)), kbps=48)
    sq = np.random.default_rng(3).standard_normal(int(.11 * SR)); save('ptt', mix((rec(OG + 'reload-3', .02, .06), .6, 0), (fade(np.tanh(bp(sq, 500, 2900) * 1.5), .004, .03), .35, .03)), kbps=40)
    save('ptt2', mix((fade(np.tanh(bp(sq, 500, 2900) * 1.5), .004, .05), .35, 0), (rec(OG + 'reload-3', .055, .1), .5, .1)), kbps=40)


os.makedirs(OUT, exist_ok=True); guns(); weapon_handling(); steps(); world(); fs = os.listdir(OUT); print(len(fs), 'sounds,', sum(os.path.getsize(f'{OUT}/{f}') for f in fs) // 1024, 'KB')
