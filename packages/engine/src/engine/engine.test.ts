/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { describe, expect, test } from 'vitest';
import shuffledText from '../../../../standard/shuffled.yaml?raw';
import coreText from '../../../../standard/v0.yaml?raw';
import { ELEMENT_FEATURES, paletteLab } from '../features/visual';
import { loadStandard, parseStandard } from '../standard/load';
import { designToScore } from './designToScore';
import { closeVoicing } from './harmony';
import { foldIntoRange, nearestIn, roundHalfUp, tonicPc } from './music';
import { design, GRAY, line, shape, text } from './test-design';

const std = loadStandard('core');
const run = (p: ReturnType<typeof design>) => designToScore(p, std);
const ctxFor = (p: ReturnType<typeof design>) => ({
  std,
  project: p,
  width: 1600,
  height: 900,
  sounding: [],
  medianArea: 0,
});

describe('rasgos visuales', () => {
  test('cada rasgo del bloque features tiene quien lo lea', () => {
    // estos tres no son de un elemento: los leen la paleta, la armonía y las voces
    const special = new Set(['palette.lab', 'zone.hue_relation', 'group']);
    for (const name of Object.keys(std.features))
      expect(special.has(name) || name in ELEMENT_FEATURES, name).toBe(true);
  });
});

describe('utilidades musicales', () => {
  test('redondeo half_up', () => {
    expect(roundHalfUp(2.5)).toBe(3);
    expect(roundHalfUp(2.4999999999)).toBe(3);
    expect(roundHalfUp(-0.5)).toBe(0);
  });

  test('nota de la escala más cercana, con empate hacia abajo', () => {
    const cMajor = new Set([0, 2, 4, 5, 7, 9, 11]);
    expect(nearestIn(61, cMajor, 'down')).toBe(60);
    expect(nearestIn(61, cMajor, 'up')).toBe(62);
    expect(nearestIn(64.4, cMajor, 'down')).toBe(64);
  });

  test('tónicas, plegado por octavas y acorde cerrado', () => {
    expect(tonicPc('Bb')).toBe(10);
    expect(tonicPc('F#')).toBe(6);
    expect(foldIntoRange(30, [40, 60])).toBe(42);
    expect(foldIntoRange(75, [40, 60])).toBe(51);
    expect(closeVoicing([0, 4, 7], 60)).toEqual([55, 60, 64]);
  });
});

describe('paleta', () => {
  test('el fondo no pasa del 30 % del peso', () => {
    const p = design([shape('a', 100, 0.5, { w: 50, h: 50 })]);
    // gris L 50 con el 70 % del peso y blanco L 100 con el 30 %
    expect(paletteLab(ctxFor(p)).L).toBeCloseTo(65);
  });

  test('rojo y verde: con la media de los croma la energía es alta; con el croma de la media, no', () => {
    const red = { L: 53, a: 80, b: 67 };
    const green = { L: 46, a: -52, b: 50 };
    const p = design(
      [
        shape('r', 100, 0.5, { fill: red, w: 400, h: 400 }),
        shape('g', 900, 0.5, { fill: green, w: 400, h: 400 }),
      ],
      [
        { id: 'z1', x0: 0, x1: 800, color: red, role: 'auto' },
        { id: 'z2', x0: 800, x1: 1600, color: green, role: 'auto' },
      ],
    );
    const ofMean = parseStandard(
      coreText.replace('chroma: mean_of_chroma', 'chroma: chroma_of_mean'),
    );
    const high = designToScore(p, std).meta.energy;
    const low = designToScore(p, ofMean).meta.energy;
    expect(high).toBeGreaterThan(1);
    expect(low).toBeLessThan(high - 0.5);
  });
});

describe('voces', () => {
  test('nunca más de 4 voces: las sobrantes se funden', () => {
    // cinco colores muy distintos (ΔE > 60 entre cualquier par): cada forma sería una voz
    const fills = [
      { L: 0, a: 0, b: 0 },
      { L: 100, a: 0, b: 0 },
      { L: 53, a: 80, b: 67 },
      { L: 46, a: -52, b: 50 },
      { L: 30, a: 68, b: -112 },
    ];
    const p = design(
      [0.1, 0.3, 0.5, 0.7, 0.9].map((cy, i) =>
        shape(`s${i}`, i * 300, cy, { fill: fills[i] ?? GRAY }),
      ),
    );
    expect(run(p).meta.voices.map((v) => v.role)).toEqual([
      'melody',
      'countermelody',
      'harmony',
      'bass',
    ]);
  });

  test('un grupo hecho a mano manda sobre la distancia', () => {
    const a = shape('a', 0, 0.9);
    const b = shape('b', 400, 0.1);
    const c = shape('c', 200, 0.5);
    const p = design([a, b, c]);
    p.canvas.groups = [{ id: 'g', memberIds: ['a', 'b'], auto: false, role: 'melody' }];
    const voices = run(p).meta.voices;
    expect(voices.find((v) => v.elementIds.includes('a'))?.elementIds).toEqual(['a', 'b']);
  });
});

describe('lo fijado a mano', () => {
  test('una altura fijada no la mueve ninguna corrección, y se avisa si choca', () => {
    const el = shape('a', 0, 0.5);
    el.music.overrides = { pitch: 61 }; // Do# en Do mayor
    const s = run(design([el]));
    expect(s.events[0]?.midi).toBe(61);
    expect(s.events[0]?.why).toContain('user.override');
    expect(s.warnings.some((w) => w.code === 'fixed_conflict')).toBe(true);
  });

  test('un elemento bloqueado suena con lo que tenía guardado', () => {
    const el = shape('a', 0, 0.5);
    el.music = {
      derived: { onsetBeats: 2, durationBeats: 3, pitch: 72, velocity: 100 },
      locked: true,
    };
    const e = run(design([el])).events[0];
    expect(e).toMatchObject({ onsetBeats: 2, durationBeats: 3, midi: 72, velocity: 100 });
  });
});

describe('avisos', () => {
  test('una forma fuera del lienzo no suena y se avisa', () => {
    const s = run(design([shape('in', 0, 0.5), shape('out', 1700, 0.5)]));
    expect(s.events.map((e) => ('elementId' in e.source ? e.source.elementId : ''))).toEqual([
      'in',
    ]);
    expect(s.warnings.map((w) => w.code)).toContain('correction.outside_canvas');
  });

  test('una línea suelta no suena y se avisa', () => {
    const l = line('l', shape('a', 0, 0.5), shape('b', 400, 0.5));
    delete l.connects;
    const s = run(design([shape('a', 0, 0.5), l]));
    expect(s.warnings.map((w) => w.code)).toContain('loose_line');
  });
});

describe('texto', () => {
  test('una palabra de tempo fija el tempo', () => {
    const s = run(design([shape('a', 0, 0.5), text('t', 0, 300, 'Allegro ma non troppo')]));
    expect(s.meta.tempo).toBe(std.tempo_words.allegro);
    expect(s.events[0]?.why).toContain('typography.accent');
  });

  test('un texto en negrita sube un escalón las notas que empiezan bajo él', () => {
    const plain = run(design([shape('a', 0, 0.5), shape('b', 800, 0.5)]));
    const bold = run(
      design([shape('a', 0, 0.5), shape('b', 800, 0.5), text('t', 700, 300, 'forte', 700)]),
    );
    const v = (s: typeof plain, id: string) =>
      s.events.find((e) => 'elementId' in e.source && e.source.elementId === id)?.velocity ?? 0;
    expect(v(bold, 'a')).toBe(v(plain, 'a'));
    expect(v(bold, 'b')).toBeGreaterThan(v(plain, 'b'));
  });
});

describe('armonía en menor', () => {
  test('durante V el séptimo grado sube medio tono', () => {
    const blue = { L: 25, a: 10, b: -45 };
    // una sola nota, en Si bemol (70) sin corregir, bajo una zona de dominante fijada a mano
    const center = std.voices.register_center_midi.melody;
    const el = shape('a', 0, 0.5 + (70 - center) / 30, { fill: blue });
    const p = design(
      [el],
      [
        { id: 'zd', x0: 0, x1: 400, color: blue, role: 'dominant' },
        { id: 'zb', x0: 400, x1: 1600, color: blue, role: 'tonic' },
      ],
    );
    const s = run(p);
    expect(s.meta.mode).toBe('minor');
    const a = s.events.find((e) => 'elementId' in e.source && e.source.elementId === 'a');
    expect(a?.midi).toBe(71);
    expect(a?.why).toContain('correction.minor_dominant_leading_tone');
  });
});

describe('el barajado', () => {
  test('con rank_remap el motor da un error claro (llega en P-0.5)', () => {
    const sh = parseStandard(shuffledText, coreText);
    expect(() => designToScore(design([shape('a', 0, 0.5)]), sh)).toThrow(/rank_remap.*P-0\.5/);
  });
});

test('un diseño vacío da una partitura vacía sin romperse', () => {
  const s = run(design([]));
  expect(s.events).toEqual([]);
  expect(s.meta.voices).toEqual([]);
  expect(GRAY.L).toBe(50);
});

describe('textura (timbre.texture, desactivada en v0)', () => {
  const textured = () =>
    design([shape('a', 0, 0.5, { texture: { kind: 'grain', amount: 1, regularity: 0.5 } })]);

  test('en v0 una forma con textura no lleva CC ni la regla en el «por qué»', () => {
    const [n] = run(textured()).events.filter((e) => e.voice !== 'zones');
    expect(n?.cc).toBeUndefined();
    expect(n?.why).not.toContain('timbre.texture');
  });

  test('si se reactiva en el YAML, vuelve a dar CC', () => {
    const on = parseStandard(
      coreText
        .replace(/\n\s+enabled: false[^\n]*/, '')
        .replace('fn: { type: midi_cc, cc: {} }', 'fn: { type: midi_cc, cc: { "74": [32, 64] } }'),
    );
    const [n] = designToScore(textured(), on).events.filter((e) => e.voice !== 'zones');
    expect(n?.cc).toEqual({ '74': 64 });
    expect(n?.why).toContain('timbre.texture');
  });
});
