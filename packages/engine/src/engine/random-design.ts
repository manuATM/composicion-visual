/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Element, Lab, Project, ShapeEl } from '../model/project';

// diseños aleatorios con semilla fija, para las pruebas de propiedades

/** mulberry32: pequeño, rápido y siempre igual con la misma semilla. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomDesign(seed: number): Project {
  const r = rng(seed);
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)] as T;
  const color = (): Lab => ({ L: 10 + r() * 85, a: -70 + r() * 140, b: -70 + r() * 140 });
  const W = 1600;
  const H = 900;
  const n = 1 + Math.floor(r() * 30);
  const shapes: ShapeEl[] = Array.from({ length: n }, (_, i) => {
    const w = 10 + r() * 400;
    const h = 10 + r() * 300;
    return {
      id: `s${String(i).padStart(2, '0')}`,
      kind: 'shape',
      // de vez en cuando una forma se sale del lienzo
      x: -100 + r() * (W + 50),
      y: -50 + r() * (H + 50) - h / 2,
      w,
      h,
      rotation: 0,
      fill: color(),
      strokeWidth: 0,
      opacity: 1,
      ...(r() < 0.3
        ? {
            texture: {
              kind: pick(['grain', 'hatch', 'dots'] as const),
              amount: r(),
              regularity: r(),
            },
          }
        : {}),
      music: { derived: { onsetBeats: 0, durationBeats: 0.25, velocity: 80 } },
      path: 'polygon',
      angularity: r(),
    };
  });
  const extras: Element[] = [];
  for (let i = 0; i < Math.floor(r() * 4) && shapes.length > 1; i++) {
    const a = pick(shapes);
    const b = pick(shapes);
    if (a === b) continue;
    extras.push({
      id: `l${i}`,
      kind: 'line',
      x: a.x,
      y: a.y,
      w: Math.abs(b.x - a.x),
      h: Math.abs(b.y - a.y),
      rotation: 0,
      fill: { L: 20, a: 0, b: 0 },
      strokeWidth: 4,
      opacity: 1,
      music: { derived: { onsetBeats: 0, durationBeats: 0.25, velocity: 80 } },
      points: [a.x, a.y, b.x, b.y],
      connects: [a.id, b.id],
      ...(r() < 0.5 ? { dash: [10, 6] } : {}),
    });
  }
  if (r() < 0.3)
    extras.push({
      id: 't0',
      kind: 'text',
      x: r() * W,
      y: r() * H,
      w: 300,
      h: 80,
      rotation: 0,
      fill: { L: 10, a: 0, b: 0 },
      strokeWidth: 0,
      opacity: 1,
      music: { derived: { onsetBeats: 0, durationBeats: 0.25, velocity: 80 } },
      text: pick(['Allegro', 'Adagio', 'Hola', 'Andante con moto']),
      font: 'sans-serif',
      weight: pick([400, 700]),
    });
  const zones = Array.from({ length: Math.floor(r() * 4) }, (_, i) => {
    const x0 = r() * W;
    return {
      id: `z${i}`,
      x0,
      x1: Math.min(W, x0 + 100 + r() * 800),
      color: color(),
      role: 'auto' as const,
    };
  });
  return {
    id: `random-${seed}`,
    schemaVersion: 1,
    standard: { id: 'core', version: '0.1.0' },
    canvas: {
      width: W,
      height: H,
      durationBeats: 16,
      palette: [],
      zones,
      elements: [...shapes, ...extras],
      groups: [],
    },
    settings: {
      ensemble: 'experiment',
      tonic: pick(['C', 'G', 'D', 'F', 'Bb', 'A']),
      detail: 'notes',
    },
    createdAt: '2026-12-16T00:00:00Z',
    updatedAt: '2026-12-16T00:00:00Z',
  };
}
