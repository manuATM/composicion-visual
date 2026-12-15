/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Lab, LineEl, Project, ShapeEl, TextEl, Zone } from '../model/project';

// piezas para montar diseños pequeños en las pruebas (lienzo de 1600 × 900)

export const GRAY: Lab = { L: 50, a: 0, b: 0 };
const music = () => ({ derived: { onsetBeats: 0, durationBeats: 0.25, velocity: 80 } });

/** Forma con el borde izquierdo en `x` px y el centro a la altura `cy` (0 abajo, 1 arriba). */
export function shape(id: string, x: number, cy: number, extra: Partial<ShapeEl> = {}): ShapeEl {
  const w = extra.w ?? 100;
  const h = extra.h ?? 60;
  return {
    id,
    kind: 'shape',
    x,
    y: (1 - cy) * 900 - h / 2,
    w,
    h,
    rotation: 0,
    fill: GRAY,
    strokeWidth: 0,
    opacity: 1,
    music: music(),
    path: 'rect',
    angularity: 0.5,
    ...extra,
  };
}

export function line(id: string, a: ShapeEl, b: ShapeEl, dashed = false): LineEl {
  return {
    id,
    kind: 'line',
    x: a.x,
    y: a.y,
    w: Math.abs(b.x - a.x),
    h: Math.abs(b.y - a.y),
    rotation: 0,
    fill: { L: 20, a: 0, b: 0 },
    strokeWidth: 4,
    opacity: 1,
    music: music(),
    points: [a.x, a.y, b.x, b.y],
    connects: [a.id, b.id],
    ...(dashed ? { dash: [10, 6] } : {}),
  };
}

export function text(id: string, x: number, w: number, content: string, weight = 400): TextEl {
  return {
    id,
    kind: 'text',
    x,
    y: 50,
    w,
    h: 80,
    rotation: 0,
    fill: { L: 10, a: 0, b: 0 },
    strokeWidth: 0,
    opacity: 1,
    music: music(),
    text: content,
    font: 'sans-serif',
    weight,
  };
}

export function design(
  elements: Project['canvas']['elements'],
  zones: Zone[] = [],
  extra: Partial<Project> = {},
): Project {
  return {
    id: 'test',
    schemaVersion: 1,
    standard: { id: 'core', version: '0.1.0' },
    canvas: {
      width: 1600,
      height: 900,
      durationBeats: 16,
      palette: [],
      zones,
      elements,
      groups: [],
    },
    settings: { ensemble: 'experiment', detail: 'notes' },
    createdAt: '2026-12-16T00:00:00Z',
    updatedAt: '2026-12-16T00:00:00Z',
    ...extra,
  };
}
