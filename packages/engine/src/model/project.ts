/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Lab } from '../color/lab';

// tipos mínimos de SPEC 7; el esquema zod completo del proyecto es de P-1.1

export type { Lab };

export type Family = 'soft' | 'mixed' | 'harsh';
export type Role = 'melody' | 'countermelody' | 'harmony' | 'bass';
export type HarmonicFunction = 'tonic' | 'subdominant' | 'dominant';

export interface Project {
  id: string;
  schemaVersion: 1;
  standard: { id: string; version: string };
  canvas: Canvas;
  source?: { analysisId: string; audioSha256: string };
  settings: { ensemble: string; tonic?: string; detail: 'character' | 'structure' | 'notes' };
  createdAt: string;
  updatedAt: string;
}

export interface Canvas {
  width: number;
  height: number;
  durationBeats: number;
  // en v0 el motor calcula la paleta del diseño; este campo no entra en el cálculo
  palette: { color: Lab; area: number }[];
  zones: Zone[];
  elements: Element[];
  groups: Group[];
}

export interface Zone {
  id: string;
  x0: number;
  x1: number;
  color: Lab;
  role: 'auto' | HarmonicFunction;
}

export type Element = ShapeEl | LineEl | TextEl | ImageEl;

export interface ElBase {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  fill: Lab;
  stroke?: Lab;
  strokeWidth: number;
  opacity: number;
  texture?: { kind: 'grain' | 'hatch' | 'dots'; amount: number; regularity: number };
  groupId?: string;
  music: MusicBinding;
}

export interface ShapeEl extends ElBase {
  kind: 'shape';
  path: string;
  angularity: number; // 0 redondo, 1 anguloso
}

export interface LineEl extends ElBase {
  kind: 'line';
  points: number[];
  dash?: number[];
  connects?: [string, string];
}

export interface TextEl extends ElBase {
  kind: 'text';
  text: string;
  font: string;
  weight: number;
}

export interface ImageEl extends ElBase {
  kind: 'image';
  assetId: string;
}

export interface MusicDerived {
  onsetBeats: number;
  durationBeats: number;
  pitch?: number; // MIDI
  velocity: number;
  family?: Family;
}

export interface MusicBinding {
  derived: MusicDerived;
  overrides?: Partial<MusicDerived>; // lo que el usuario fija a mano
  locked?: boolean; // no cambia al regenerar
}

export interface Group {
  id: string;
  memberIds: string[];
  auto: boolean;
  role: Role;
}
