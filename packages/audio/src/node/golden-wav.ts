/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { designToScore, GOLDEN, type GoldenCase, loadStandard } from '@cv/engine';
import { renderScore } from '../render';
import { encodeWav } from '../wav';
import { readSoundFont } from './soundfont-path';

// los 16 casos dorados a WAV, para escucharlos fuera del navegador

export async function writeGoldenWavs(): Promise<string> {
  const out = join(dirname(fileURLToPath(import.meta.url)), '../../../../standard/golden/wav');
  mkdirSync(out, { recursive: true });
  const std = loadStandard('core');
  const sf = readSoundFont();
  const hashes: Record<string, string> = {};
  for (const [name, g] of Object.entries(GOLDEN) as [string, GoldenCase][]) {
    const r = await renderScore(designToScore(g.project, std), sf, {
      sampleRate: std.render.sample_rate,
      effects: true,
    });
    const wav = encodeWav(r.left, r.right, r.sampleRate);
    writeFileSync(
      join(out, `${g.case.replace(/^\d+/, (d) => d.padStart(2, '0'))}-${name}.wav`),
      wav,
    );
    hashes[name] = createHash('sha256').update(wav).digest('hex');
  }
  // los hashes sirven para ver que el navegador renderiza con core lo mismo que Node
  writeFileSync(join(out, 'hashes.json'), `${JSON.stringify(hashes, null, 2)}\n`);
  return out;
}
