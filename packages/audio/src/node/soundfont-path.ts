/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// la SoundFont la baja pnpm soundfont a la carpeta pública de la web

export const SOUNDFONT_PATH = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../apps/web/public/soundfont/MuseScore_General.sf3',
);

export const hasSoundFont = () => existsSync(SOUNDFONT_PATH);

export function readSoundFont(): ArrayBuffer {
  const buf = readFileSync(SOUNDFONT_PATH);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}
