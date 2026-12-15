/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Family, MusicDerived, Role, ShapeEl } from '../model/project';
import type { Articulation } from './score';

/** Nota de trabajo del motor: lo que acaba en NoteEvent más lo que hace falta para corregirla. */
export interface WorkNote {
  el: ShapeEl;
  role: Role;
  onset: number;
  duration: number;
  midi: number;
  /** Escalón de dinámica antes de pasarlo a velocidad (índice sobre pp…ff). */
  dynIndex: number;
  family: Family;
  instrument: string;
  program: number;
  range: readonly [number, number];
  articulation: Articulation;
  cc?: Record<string, number>;
  area: number;
  /** Lo que el usuario fijó a mano: las correcciones no lo tocan. */
  fixed: Partial<MusicDerived>;
  why: string[];
  muted: boolean;
}

export const addWhy = (n: { why: string[] }, id: string) => {
  if (!n.why.includes(id)) n.why.push(id);
};
