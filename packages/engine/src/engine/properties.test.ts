/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { describe, expect, test } from 'vitest';
import { loadStandard } from '../standard/load';
import { designToScore } from './designToScore';
import { GOLDEN } from './golden';
import { pcOf, pcsFrom, tonicPc } from './music';
import { randomDesign } from './random-design';

const std = loadStandard('core');

describe('determinismo', () => {
  test.each(['harmony_zones', 'articulation_lines', 'energy_red_green'])(
    '%s: 100 ejecuciones, misma salida',
    (name) => {
      const project = GOLDEN[name]?.project;
      if (!project) throw new Error(name);
      const first = JSON.stringify(designToScore(project, std));
      for (let i = 0; i < 99; i++) expect(JSON.stringify(designToScore(project, std))).toBe(first);
    },
  );

  test('un diseño aleatorio: 100 ejecuciones, misma salida', () => {
    const project = randomDesign(7);
    const first = JSON.stringify(designToScore(project, std));
    for (let i = 0; i < 99; i++) expect(JSON.stringify(designToScore(project, std))).toBe(first);
  });

  test('el orden de los elementos en el archivo no cambia la música', () => {
    const project = randomDesign(11);
    const reversed = {
      ...project,
      canvas: { ...project.canvas, elements: [...project.canvas.elements].reverse() },
    };
    expect(designToScore(reversed, std)).toEqual(designToScore(project, std));
  });
});

describe('1.000 diseños aleatorios', () => {
  test('toda nota está en la escala, en el registro de su instrumento y dura al menos una semicorchea', () => {
    for (let seed = 1; seed <= 1000; seed++) {
      const project = randomDesign(seed);
      const s = designToScore(project, std);
      const tonic = tonicPc(s.meta.tonic);
      const scale = pcsFrom(tonic, std.harmony.scales[s.meta.mode]);
      const leading = (tonic + 11) % 12;
      for (const e of s.events) {
        const where = `semilla ${seed}, ${JSON.stringify(e.source)} en el pulso ${e.onsetBeats}`;
        const bar = s.meta.bars[Math.min(s.meta.bars.length - 1, Math.floor(e.onsetBeats / 4))];
        const minorV =
          s.meta.mode === 'minor' && bar?.chord === std.harmony.function_chord.minor.dominant;
        expect(scale.has(pcOf(e.midi)) || (minorV && pcOf(e.midi) === leading), where).toBe(true);
        const range = std.instruments[e.instrument]?.range;
        expect(range, where).toBeDefined();
        expect(e.midi, where).toBeGreaterThanOrEqual(range?.[0] ?? 0);
        expect(e.midi, where).toBeLessThanOrEqual(range?.[1] ?? 127);
        expect(e.durationBeats, where).toBeGreaterThanOrEqual(std.correction.min_duration_beats);
      }
      // nunca más notas a la vez de las que permite el estándar
      for (const t of new Set(s.events.map((e) => e.onsetBeats))) {
        const n = s.events.filter(
          (e) => e.onsetBeats <= t && e.onsetBeats + e.durationBeats > t,
        ).length;
        expect(n, `semilla ${seed}, pulso ${t}`).toBeLessThanOrEqual(
          std.correction.max_simultaneous_notes,
        );
      }
      // las voces monofónicas no se solapan
      for (const role of std.voices.monophonic) {
        const vs = s.events
          .filter((e) => e.voice === role)
          .sort((a, b) => a.onsetBeats - b.onsetBeats);
        for (let i = 1; i < vs.length; i++)
          expect(
            (vs[i - 1]?.onsetBeats ?? 0) + (vs[i - 1]?.durationBeats ?? 0),
            `semilla ${seed}, ${role}`,
          ).toBeLessThanOrEqual((vs[i]?.onsetBeats ?? 0) + 1e-9);
      }
    }
  });
});
