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
import { GOLDEN, type GoldenCase } from './golden';
import { pcOf } from './music';
import type { NoteEvent, Score } from './score';

const std = loadStandard('core');
const run = (name: string) => designToScore((GOLDEN[name] as GoldenCase).project, std);
const ofElements = (s: Score) => s.events.filter((e) => 'elementId' in e.source);
const byElement = (s: Score) =>
  new Map(ofElements(s).map((e) => [(e.source as { elementId: string }).elementId, e]));
const note = (s: Score, id: string) => byElement(s).get(id) as NoteEvent;
const voiceOf = (s: Score, id: string) => s.meta.voices.find((v) => v.elementIds.includes(id));
const C_MAJOR = new Set([0, 2, 4, 5, 7, 9, 11]);
const degree = (midi: number) => {
  // grado de la escala de Do mayor contando octavas
  const steps = [0, 2, 4, 5, 7, 9, 11];
  return Math.floor(midi / 12) * 7 + steps.indexOf(pcOf(midi));
};
const velocityIndex = (v: number) =>
  (['pp', 'p', 'mp', 'mf', 'f', 'ff'] as const).findIndex((d) => std.dynamics.velocity[d] === v);

describe('casos dorados (provisionales hasta P-0.3)', () => {
  test('todos están marcados como provisionales y nombran reglas que existen', () => {
    const ids = new Set(std.rules.map((r) => r.id));
    for (const [name, g] of Object.entries(GOLDEN)) {
      expect(g.status, name).toBe('provisional');
      for (const r of g.rules) expect(ids.has(r), `${name}: ${r}`).toBe(true);
    }
  });

  test('1 · inicio y duración', () => {
    const s = run('time_onset_duration');
    expect(['r1', 'r2', 'r3'].map((id) => note(s, id).onsetBeats)).toEqual([0, 4, 8]);
    expect(['r1', 'r2', 'r3'].map((id) => note(s, id).durationBeats)).toEqual([1, 2, 4]);
    for (const id of ['r1', 'r2', 'r3']) expect(note(s, id).why).toContain('time.onset');
  });

  test('2 · un hueco es un silencio', () => {
    const s = run('time_rest_gap');
    const a = note(s, 'r1');
    const b = note(s, 'r2');
    expect(b.onsetBeats - (a.onsetBeats + a.durationBeats)).toBe(2);
  });

  test('3 · más alto, más agudo, en Do mayor', () => {
    const s = run('pitch_vertical_ascending');
    expect(s.meta.mode).toBe('major');
    expect(s.meta.tonic).toBe('C');
    const midis = Array.from({ length: 8 }, (_, i) => note(s, `c${i + 1}`).midi);
    for (let i = 1; i < midis.length; i++)
      expect(midis[i]).toBeGreaterThanOrEqual(midis[i - 1] as number);
    for (const m of midis) expect(C_MAJOR.has(pcOf(m))).toBe(true);
  });

  test('4 · un motivo reflejado suena invertido', () => {
    const s = run('pitch_vertical_mirror');
    expect(s.meta.voices).toHaveLength(1);
    const deg = Array.from({ length: 8 }, (_, i) => degree(note(s, `m${i + 1}`).midi));
    for (let i = 1; i < 4; i++) {
      const first = (deg[i] as number) - (deg[i - 1] as number);
      const second = (deg[i + 4] as number) - (deg[i + 3] as number);
      expect(Math.abs(second + first), `intervalo ${i}`).toBeLessThanOrEqual(1);
    }
  });

  test('5 · dos grupos, dos voces: melodía arriba y bajo abajo', () => {
    const s = run('voice_grouping_two_clusters');
    expect(s.meta.voices.map((v) => v.role)).toEqual(['melody', 'bass']);
    expect(voiceOf(s, 't1')?.role).toBe('melody');
    expect(voiceOf(s, 'b1')?.role).toBe('bass');
    expect(voiceOf(s, 't1')?.elementIds).toEqual(['t1', 't2', 't3']);
  });

  test('6 · línea continua liga y discontinua pica; cada par en su voz', () => {
    const s = run('articulation_lines');
    expect(voiceOf(s, 'p1a')).toBe(voiceOf(s, 'p1b'));
    expect(voiceOf(s, 'p2a')).toBe(voiceOf(s, 'p2b'));
    expect(note(s, 'p1a').articulation).toBe('legato');
    expect(note(s, 'p1b').articulation).toBe('legato');
    // la primera del par ligado dura hasta la siguiente de su voz
    expect(note(s, 'p1a').durationBeats).toBe(
      note(s, 'p1b').onsetBeats - note(s, 'p1a').onsetBeats,
    );
    expect(note(s, 'p2a').articulation).toBe('staccato');
    expect(note(s, 'p2b').articulation).toBe('staccato');
    expect(note(s, 'p2a').durationBeats).toBe(0.5);
  });

  test('7 · zonas: I, IV, V y I por la cadencia', () => {
    const s = run('harmony_zones');
    expect(s.meta.mode).toBe('major');
    expect(s.meta.bars.map((b) => b.chord)).toEqual(['I', 'IV', 'V', 'I']);
    expect(s.meta.bars.map((b) => b.source)).toEqual(['zone', 'zone', 'zone', 'cadence']);
    // las zonas suenan; el compás 4 no tiene zona y no suena acorde
    const zoneNotes = s.events.filter((e) => 'zoneId' in e.source);
    expect(new Set(zoneNotes.map((e) => Math.floor(e.onsetBeats / 4)))).toEqual(new Set([0, 1, 2]));
  });

  test('8a · amarillo claro: modo mayor', () => {
    const s = run('valence_light_yellow');
    expect(s.meta.mode).toBe('major');
    expect(s.meta.valence).toBeCloseTo(2.16, 1);
  });

  test('8b · azul oscuro: modo menor', () => {
    const s = run('valence_dark_blue');
    expect(s.meta.mode).toBe('minor');
    expect(s.meta.valence).toBeCloseTo(-1.37, 1);
  });

  test('9a · rojo saturado: rápido y fuerte', () => {
    const s = run('energy_saturated_red');
    expect(s.meta.energy).toBeCloseTo(2.19, 1);
    expect(s.meta.tempo).toBeGreaterThanOrEqual(150);
    expect(s.meta.tempo).toBeCloseTo(159, 0);
    expect(['f', 'ff']).toContain(s.meta.dynamics);
  });

  test('9b · gris azulado claro: lento y suave', () => {
    const s = run('energy_pale');
    expect(s.meta.energy).toBeCloseTo(-0.88, 1);
    expect(s.meta.tempo).toBeLessThanOrEqual(80);
    expect(s.meta.tempo).toBeCloseTo(75, 0);
    expect(['p', 'pp']).toContain(s.meta.dynamics);
  });

  test('9c · rojo y verde saturados: energía alta', () => {
    const s = run('energy_red_green');
    expect(s.meta.energy).toBeGreaterThan(1);
    expect(s.meta.tempo).toBeGreaterThanOrEqual(140);
  });

  test('10 · redondo suave, anguloso áspero', () => {
    const s = run('timbre_round_vs_angular');
    expect(voiceOf(s, 'c1')?.family).toBe('soft');
    expect(voiceOf(s, 's1')?.family).toBe('harsh');
  });

  test('11 · la calidez mueve la familia', () => {
    const s = run('timbre_warmth_shift');
    expect(voiceOf(s, 'o1')?.family).toBe('mixed');
    expect(voiceOf(s, 'b1')?.family).toBe('soft');
    expect(note(s, 'o1').why).toContain('timbre.warmth');
  });

  test('13 · un salto de octava no parte la melodía', () => {
    const s = run('voice_grouping_octave_leap');
    expect(s.meta.voices).toHaveLength(1);
    expect(voiceOf(s, 'n1')?.elementIds).toEqual(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8']);
    // el salto se oye: entre la 4.ª y la 5.ª nota hay al menos 10 semitonos
    expect(note(s, 'n5').midi - note(s, 'n4').midi).toBeGreaterThanOrEqual(10);
  });

  test('12 · más grande, más fuerte', () => {
    const s = run('dynamics_size');
    expect(s.meta.dynamics).toBe('mf');
    const base = std.dynamics.steps.indexOf('mf');
    expect(['d1', 'd2', 'd3'].map((id) => velocityIndex(note(s, id).velocity) - base)).toEqual([
      -2, 0, 2,
    ]);
  });
});

describe('instantáneas de los casos dorados', () => {
  // si una salida cambia a propósito: pnpm golden:update, y se anota en CHANGELOG.md
  test.each(Object.keys(GOLDEN))('%s', async (name) => {
    await expect(`${JSON.stringify(run(name), null, 2)}\n`).toMatchFileSnapshot(
      `../../../../standard/golden/scores/${name}.score.json`,
    );
  });
});
