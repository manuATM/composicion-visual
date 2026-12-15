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
import { chroma, hue, labToSrgb, srgbToLab, warmth, zLab } from './lab';

const close = (got: number, want: number, tol = 0.5) =>
  expect(Math.abs(got - want)).toBeLessThanOrEqual(tol);

describe('sRGB ↔ CIELAB (D65)', () => {
  test('blanco y negro', () => {
    close(srgbToLab({ r: 255, g: 255, b: 255 }).L, 100);
    close(srgbToLab({ r: 0, g: 0, b: 0 }).L, 0);
  });

  test('rojo puro', () => {
    const red = srgbToLab({ r: 255, g: 0, b: 0 });
    close(red.L, 53.24);
    close(red.a, 80.09);
    close(red.b, 67.2);
  });

  test('ida y vuelta en 1.000 colores', () => {
    // un generador con semilla fija: nada aleatorio sin semilla
    let seed = 12345;
    const next = () => {
      seed = (seed * 1103515245 + 12345) % 2 ** 31;
      return seed % 256;
    };
    for (let i = 0; i < 1000; i++) {
      const rgb = { r: next(), g: next(), b: next() };
      const back = labToSrgb(srgbToLab(rgb));
      expect(back.clipped).toBe(false);
      expect({ r: Math.round(back.r), g: Math.round(back.g), b: Math.round(back.b) }).toEqual(rgb);
    }
  });

  test('un color fuera de sRGB se recorta y se avisa', () => {
    const out = labToSrgb({ L: 50, a: 120, b: -120 });
    expect(out.clipped).toBe(true);
    for (const c of [out.r, out.g, out.b]) expect(c).toBeGreaterThanOrEqual(0);
    for (const c of [out.r, out.g, out.b]) expect(c).toBeLessThanOrEqual(255);
  });
});

describe('croma, tono, calidez y z', () => {
  const std = loadStandard('core');

  test('croma y tono', () => {
    expect(chroma({ L: 50, a: 3, b: 4 })).toBeCloseTo(5);
    expect(hue({ L: 50, a: 0, b: 10 })).toBeCloseTo(90);
    expect(hue({ L: 50, a: 0, b: -10 })).toBeCloseTo(270);
    expect(hue({ L: 50, a: -10, b: 0 })).toBeCloseTo(180);
  });

  test('calidez con los parámetros del YAML', () => {
    const { chroma_full, hue_deg } = std.warmth;
    const rad = (hue_deg * Math.PI) / 180;
    // el tono más cálido, con croma de sobra
    expect(warmth({ L: 60, a: 60 * Math.cos(rad), b: 60 * Math.sin(rad) }, std.warmth)).toBeCloseTo(
      1,
    );
    // el opuesto
    expect(
      warmth({ L: 60, a: -60 * Math.cos(rad), b: -60 * Math.sin(rad) }, std.warmth),
    ).toBeCloseTo(-1);
    // a media croma, media calidez
    const half = chroma_full / 2;
    expect(
      warmth({ L: 60, a: half * Math.cos(rad), b: half * Math.sin(rad) }, std.warmth),
    ).toBeCloseTo(0.5);
    // los grises son neutros
    expect(warmth({ L: 50, a: 0, b: 0 }, std.warmth)).toBe(0);
    // naranja cálido y azul frío, con colores de verdad
    expect(warmth(srgbToLab({ r: 255, g: 140, b: 0 }), std.warmth)).toBeGreaterThan(0.8);
    expect(warmth(srgbToLab({ r: 0, g: 90, b: 200 }), std.warmth)).toBeLessThan(-0.5);
  });

  test('z frente a la referencia del estándar', () => {
    const ref = std.reference.lab;
    const z = zLab({ L: ref.L.mean + ref.L.sd, a: ref.a.mean, b: ref.b.mean - 2 * ref.b.sd }, ref);
    expect(z.L).toBeCloseTo(1);
    expect(z.a).toBeCloseTo(0);
    expect(z.b).toBeCloseTo(-2);
    expect(z.C).toBeCloseTo((2 * ref.b.sd - ref.C.mean) / ref.C.sd);
  });
});
