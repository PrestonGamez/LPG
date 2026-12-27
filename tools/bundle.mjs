// Packs the game into one self-contained HTML file: node tools/bundle.mjs [out.html]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const at = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] || join(at, 'dist', 'swatman.html'));
let css = readFileSync(join(at, 'css/style.css'), 'utf8');
css = css.replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(join(at, f)).toString('base64')})`);
let html = readFileSync(join(at, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${readFileSync(join(at, f), 'utf8').replace(/<\/script/g, '<\\/script')}</script>`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(out, (html.length / 1024).toFixed(0) + ' KB');
