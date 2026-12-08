// Print the caption cues ([{t0, t1, text}]) the page burns in, for core/render/srt.py.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = join(dirname(fileURLToPath(import.meta.url)), '..');
globalThis.OffscreenCanvas = class {};
const film = await import(join(D, 'film.js'));
film.setup(JSON.parse(readFileSync(join(D, 'timeline.json'), 'utf8')));
film.setLines(JSON.parse(readFileSync(join(D, 'lines.json'), 'utf8')));
console.log(JSON.stringify(film.srtCues(), null, 1));
