/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { loadStandard, type Score } from '@cv/engine';
import { renderScore } from '../render';
import { readSoundFont } from './soundfont-path';

// ¿cambian CC74 (brillo) y CC71 (resonancia) el sonido con esta SoundFont? (regla timbre.texture)

/**
 * Frecuencia cuadrática media en Hz, sacada de la energía de la primera diferencia frente a la de la señal.
 * Es una medida de brillo barata: sube cuando hay más agudos.
 */
export function rmsFrequency(x: Float32Array, sampleRate: number): number {
  let e = 0;
  let d = 0;
  for (let i = 1; i < x.length; i++) {
    const a = x[i] ?? 0;
    e += a * a;
    d += (a - (x[i - 1] ?? 0)) ** 2;
  }
  // para una senoide, d/e = 2 − 2·cos(ω)
  return e > 0 ? (Math.acos(Math.max(-1, 1 - d / e / 2)) * sampleRate) / (2 * Math.PI) : 0;
}

function oneNote(program: number, midi: number, cc: Record<string, number>): Score {
  return {
    meta: {
      standard: 'test',
      tonic: 'C',
      mode: 'major',
      valence: 0,
      energy: 0,
      palette: { L: 50, a: 0, b: 0, C: 0 },
      tempo: 120,
      dynamics: 'mf',
      zonePattern: 'whole',
      ensemble: 'experiment',
      durationBeats: 4,
      voices: [],
      bars: [],
    },
    events: [
      {
        voice: 'melody',
        onsetBeats: 0,
        durationBeats: 3,
        midi,
        velocity: 96,
        program,
        instrument: 'x',
        articulation: 'normal',
        cc,
        source: { elementId: 'a' },
        why: [],
      },
    ],
    warnings: [],
  };
}

/** Cada instrumento del conjunto del experimento, una nota en el centro de su ámbito, con los extremos de la regla. */
export async function checkTexture(): Promise<string> {
  const std = loadStandard('core');
  // los rangos que tenía timbre.texture antes de desactivarla (T-0.3, docs/dead-ends.md)
  const cc: Record<string, readonly [number, number]> = { '74': [64, 127], '71': [64, 100] };
  const lo = Object.fromEntries(Object.entries(cc).map(([k, v]) => [k, v[0]]));
  const only = (k: string) => ({ ...lo, [k]: (cc[k] as readonly [number, number])[1] });
  const hi = Object.fromEntries(Object.entries(cc).map(([k, v]) => [k, v[1]]));
  const names = [
    ...new Set(Object.values(std.ensembles.experiment ?? {}).flatMap((e) => Object.values(e))),
  ].sort();
  const sf = readSoundFont();
  const sr = std.render.sample_rate;
  const lines = ['instrumento | base (Hz) | solo CC74 | solo CC71 | los dos'];
  for (const name of names) {
    const inst = std.instruments[name];
    if (!inst) continue;
    const midi = Math.round((inst.range[0] + inst.range[1]) / 2);
    const f = async (c: Record<string, number>) =>
      rmsFrequency(
        (await renderScore(oneNote(inst.program, midi, c), sf, { sampleRate: sr, effects: false }))
          .left,
        sr,
      );
    const base = await f(lo);
    const pct = (x: number) => `${x >= base ? '+' : ''}${(((x - base) / base) * 100).toFixed(0)} %`;
    lines.push(
      `${name} | ${base.toFixed(0)} | ${pct(await f(only('74')))} | ${pct(await f(only('71')))} | ${pct(await f(hi))}`,
    );
  }
  return lines.join('\n');
}
