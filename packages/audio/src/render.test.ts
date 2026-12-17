/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { createHash } from 'node:crypto';
import { designToScore, GOLDEN, loadStandard } from '@cv/engine';
import { describe, expect, test } from 'vitest';
import { hasSoundFont, readSoundFont } from './node/soundfont-path';
import { renderScore } from './render';
import { scheduleScore } from './schedule';
import { decodeWav, encodeWav } from './wav';

const std = loadStandard('core');
const opts = { sampleRate: std.render.sample_rate, effects: true };
const ready = hasSoundFont();
// en el CI la SoundFont tiene que estar: ahí no me salto nada
if (!ready && process.env.CI) throw new Error('Falta la SoundFont en el CI (pnpm soundfont).');
if (!ready) console.warn('Sin SoundFont: me salto el render. Bájala con pnpm soundfont.');

describe.skipIf(!ready)('render de los casos dorados con spessasynth_core', () => {
  const sf = ready ? readSoundFont() : new ArrayBuffer(0);

  test.each(Object.keys(GOLDEN))(
    '%s: dura lo esperado y suena',
    async (name) => {
      const score = designToScore(GOLDEN[name]?.project as never, std);
      const out = await renderScore(score, sf, opts);
      const wav = decodeWav(encodeWav(out.left, out.right, out.sampleRate));
      const expected = scheduleScore(score).durationSec;
      expect(Math.abs(wav.frames / wav.sampleRate - expected)).toBeLessThanOrEqual(0.01);
      let peak = 0;
      for (const x of out.left) peak = Math.max(peak, Math.abs(x));
      expect(peak).toBeGreaterThan(0.01);
    },
    60_000,
  );

  test('el mismo caso da el mismo WAV dos veces', async () => {
    const score = designToScore(GOLDEN.harmony_zones?.project as never, std);
    const hash = async () => {
      const out = await renderScore(score, sf, opts);
      return createHash('sha256')
        .update(encodeWav(out.left, out.right, out.sampleRate))
        .digest('hex');
    };
    expect(await hash()).toBe(await hash());
  }, 60_000);
});
