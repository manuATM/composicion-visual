/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { PaletteLab } from '../features/visual';
import type { Family, HarmonicFunction, Role } from '../model/project';

export type Articulation = 'normal' | 'legato' | 'staccato';
export type VoiceId = Role | 'zones';

export interface NoteEvent {
  voice: VoiceId;
  onsetBeats: number;
  durationBeats: number;
  midi: number;
  velocity: number;
  program: number;
  instrument: string;
  articulation: Articulation;
  cc?: Record<string, number>;
  /** Cada nota tiene un solo origen: una forma o una zona (SPEC 7). */
  source: { elementId: string } | { zoneId: string };
  /** Ids de las reglas que la produjeron y de las correcciones que la cambiaron. */
  why: string[];
}

export interface VoiceInfo {
  role: Role;
  family: Family;
  instrument: string;
  program: number;
  elementIds: string[];
}

export interface BarInfo {
  index: number;
  function?: HarmonicFunction;
  chord: string;
  source: 'zone' | 'auto' | 'cadence';
  zoneId?: string;
}

export interface Warning {
  code: string;
  message: string;
  elementId?: string;
}

export interface ScoreMeta {
  standard: string;
  tonic: string;
  mode: 'major' | 'minor';
  valence: number;
  energy: number;
  palette: PaletteLab;
  tempo: number;
  dynamics: string;
  zonePattern: string;
  ensemble: string;
  durationBeats: number;
  voices: VoiceInfo[];
  bars: BarInfo[];
}

export interface Score {
  meta: ScoreMeta;
  events: NoteEvent[];
  warnings: Warning[];
}
