/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// bajo la SoundFont de MuseScore y su licencia; el .sf3 no va a git, su SHA-256 sí

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/';
const DIR = join(ROOT, 'apps/web/public/soundfont');
const SF3 = 'MuseScore_General.sf3';
const LICENSE = 'MuseScore_General_License.md';
const HASH_FILE = join(ROOT, 'apps/web/soundfont.sha256');

/** @param {Uint8Array} buf */
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

/** @param {string} name */
async function download(name) {
  const res = await fetch(BASE + name);
  if (!res.ok) throw new Error(`no puedo bajar ${name}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

mkdirSync(DIR, { recursive: true });
const sf3Path = join(DIR, SF3);
const expected = existsSync(HASH_FILE)
  ? readFileSync(HASH_FILE, 'utf8').trim().split(/\s+/)[0]
  : undefined;

let data = existsSync(sf3Path) ? readFileSync(sf3Path) : undefined;
if (!data || (expected && sha256(data) !== expected)) {
  console.log(`Bajando ${SF3}…`);
  data = await download(SF3);
  writeFileSync(sf3Path, data);
}
const got = sha256(data);
if (!expected) {
  writeFileSync(HASH_FILE, `${got}  ${SF3}\n`);
  console.log(`Primera descarga: guardo el SHA-256 en ${HASH_FILE}`);
} else if (got !== expected) {
  throw new Error(`El SHA-256 de ${SF3} no coincide:\n  esperado ${expected}\n  obtenido ${got}`);
}
if (!existsSync(join(DIR, LICENSE))) writeFileSync(join(DIR, LICENSE), await download(LICENSE));
console.log(`${SF3} listo (${(data.length / 1e6).toFixed(1)} MB, SHA-256 ${got.slice(0, 12)}…)`);
