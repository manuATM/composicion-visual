/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { HarmonicFunction } from '../model/project';
import type { Standard } from '../standard/load';
import { clamp, quantize, roundHalfUp } from './music';
import { type FnOf, resolveRef } from './rules';

// un intérprete por tipo de función del estándar; aquí no hay ni un número musical escrito a mano

export function grid(value: number, fn: FnOf<'grid'> | FnOf<'span'>, std: Standard): number {
  return quantize(value * resolveRef<number>(std, fn.scale_beats), fn.grid_beats);
}

export function span(value: number, fn: FnOf<'span'>, std: Standard): number {
  return Math.max(fn.min_beats, grid(value, fn, std));
}

/** Altura sin cuantizar: centro del papel de la voz + semitonos · (valor − 0,5). */
export function scaleQuantizeRaw(
  value: number,
  fn: FnOf<'scale_quantize'>,
  std: Standard,
  role: string,
): number {
  const centers = resolveRef<Record<string, number>>(std, fn.center);
  const center = centers[role];
  if (center === undefined) throw new Error(`no hay centro de registro para «${role}»`);
  return center + fn.semitones_per_canvas * (value - 0.5);
}

export function linearZ(z: Readonly<Record<string, number>>, fn: FnOf<'linear_z'>): number {
  let sum = 0;
  for (const [channel, w] of Object.entries(fn.weights)) sum += (w ?? 0) * (z[channel] ?? 0);
  return sum;
}

/** Con umbrales [bajo, alto]: −1 por debajo, 1 por encima; entre medias, el signo (between: sign). */
export function thresholdSide(value: number, fn: FnOf<'linear_z'>): -1 | 1 {
  const [lo, hi] = fn.thresholds ?? [0, 0];
  if (value < lo) return -1;
  if (value > hi) return 1;
  return value < 0 ? -1 : 1;
}

/** Clase del primer corte que el valor no alcanza; un valor justo en el corte va a la clase de arriba. */
export function bins(value: number, fn: FnOf<'bins'>): string {
  const i = fn.edges.findIndex((e) => value < e);
  return fn.classes[i === -1 ? fn.classes.length - 1 : i] as string;
}

export function mapValue(value: string, fn: FnOf<'map'>): string | undefined {
  return fn.map[value];
}

/** Distancia de tono → cerca, media o lejos → función armónica. */
export function hueRelation(deg: number, fn: FnOf<'hue_relation'>): HarmonicFunction {
  if (deg <= fn.near_deg) return fn.map.near;
  if (deg <= fn.mid_deg) return fn.map.mid;
  return fn.map.far;
}

/** Escalones de dinámica a partir de log2 del área relativa. */
export function steps(log2Ratio: number, fn: FnOf<'steps'>): number {
  return clamp(roundHalfUp(log2Ratio * fn.steps_per_log2), -fn.max_steps, fn.max_steps);
}

/** Controladores MIDI: cada uno va de su mínimo a su máximo según el valor (0 a 1). Con 0 no hay nada. */
export function midiCc(value: number, fn: FnOf<'midi_cc'>): Record<string, number> | undefined {
  if (!(value > 0) || Object.keys(fn.cc).length === 0) return undefined;
  const out: Record<string, number> = {};
  for (const [cc, [lo, hi]] of Object.entries(fn.cc))
    out[cc] = roundHalfUp(lo + (hi - lo) * clamp(value, 0, 1));
  return out;
}

const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Tempo que fija una palabra del texto (Allegro, Andante…), si la hay. */
export function tempoWord(text: string, fn: FnOf<'text'>, std: Standard): number | undefined {
  const words = resolveRef<Record<string, number>>(std, fn.tempo_words);
  for (const token of plain(text).split(/[^a-z]+/)) if (token in words) return words[token];
  return undefined;
}
