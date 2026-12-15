/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { chroma, hue, type Lab, warmth } from '../color/lab';
import type { Element, Project, ShapeEl, Zone } from '../model/project';
import type { Standard } from '../standard/load';

// rasgos visuales normalizados; cada nombre es una clave del bloque features del estándar

export interface DesignContext {
  readonly std: Standard;
  readonly project: Project;
  readonly width: number;
  readonly height: number;
  /** Las formas que suenan: dentro del lienzo y en orden de id. */
  readonly sounding: readonly ShapeEl[];
  readonly medianArea: number;
}

export const area = (el: Element) => {
  // de una línea cuento su trazo, no la caja que la contiene
  if (el.kind === 'line') return lineLength(el.points) * el.strokeWidth;
  return el.w * el.h;
};

function lineLength(points: readonly number[]): number {
  let len = 0;
  for (let i = 2; i + 1 < points.length; i += 2)
    len += Math.hypot(
      (points[i] ?? 0) - (points[i - 2] ?? 0),
      (points[i + 1] ?? 0) - (points[i - 1] ?? 0),
    );
  return len;
}

export const centerX = (el: Element, ctx: DesignContext) => (el.x + el.w / 2) / ctx.width;

/** Una forma está fuera si su borde izquierdo no cae en el lienzo o su centro vertical se sale. */
export function isOutside(el: Element, width: number, height: number): boolean {
  const left = el.x / width;
  const cy = 1 - (el.y + el.h / 2) / height;
  return left < 0 || left >= 1 || cy < 0 || cy > 1;
}

export function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? (s[mid] as number) : ((s[mid - 1] as number) + (s[mid] as number)) / 2;
}

type ElementFeature = (el: Element, ctx: DesignContext) => number | string | undefined;

export const ELEMENT_FEATURES: Readonly<Record<string, ElementFeature>> = {
  'element.left': (el, ctx) => el.x / ctx.width,
  'element.width': (el, ctx) => el.w / ctx.width,
  'element.center_y': (el, ctx) => 1 - (el.y + el.h / 2) / ctx.height,
  'element.area_ratio': (el, ctx) =>
    ctx.medianArea > 0 ? Math.min(2, Math.max(-2, Math.log2(area(el) / ctx.medianArea))) : 0,
  'element.angularity': (el) => (el.kind === 'shape' ? el.angularity : undefined),
  'element.warmth': (el, ctx) => warmth(el.fill, ctx.std.warmth),
  'element.texture': (el) => el.texture?.amount ?? 0,
  'element.line_style': (el) =>
    el.kind === 'line' && el.connects
      ? el.dash && el.dash.length > 0
        ? 'dashed'
        : 'solid'
      : undefined,
  'element.text_weight': (el) => (el.kind === 'text' ? el.weight : undefined),
};

export function elementFeature(
  name: string,
  el: Element,
  ctx: DesignContext,
): number | string | undefined {
  const f = ELEMENT_FEATURES[name];
  if (!f) throw new Error(`el motor no sabe leer el rasgo visual «${name}»`);
  return f(el, ctx);
}

export function numericFeature(name: string, el: Element, ctx: DesignContext): number {
  const v = elementFeature(name, el, ctx);
  if (typeof v !== 'number') throw new Error(`el rasgo «${name}» no da un número para ${el.id}`);
  return v;
}

export type PaletteLab = { L: number; a: number; b: number; C: number };

/** palette.lab: media CIELAB ponderada por área de elementos, zonas y fondo (bloque palette). */
export function paletteLab(ctx: DesignContext): PaletteLab {
  const { std, project, width, height } = ctx;
  const p = std.palette;
  const items: { color: Lab; weight: number }[] = [];

  for (const el of project.canvas.elements)
    if (!isOutside(el, width, height))
      items.push({ color: el.fill, weight: area(el) * p.weights.elements });

  let zoneWidth = 0;
  for (const z of project.canvas.zones) {
    const x0 = Math.max(0, Math.min(z.x0, z.x1));
    const x1 = Math.min(width, Math.max(z.x0, z.x1));
    if (x1 <= x0) continue;
    zoneWidth += x1 - x0;
    items.push({ color: z.color, weight: (x1 - x0) * height * p.weights.zones });
  }

  const others = items.reduce((s, i) => s + i.weight, 0);
  let bg = Math.max(0, width - zoneWidth) * height * p.weights.background;
  // el fondo no pasa de su parte máxima del peso total (si hay algo más que fondo)
  if (others > 0 && p.background_max_share < 1)
    bg = Math.min(bg, (p.background_max_share / (1 - p.background_max_share)) * others);
  if (bg > 0) items.push({ color: std.canvas.default_background, weight: bg });

  const total = items.reduce((s, i) => s + i.weight, 0);
  if (total === 0) {
    const c = std.canvas.default_background;
    return { ...c, C: chroma(c) };
  }
  const mean = (f: (c: Lab) => number) =>
    items.reduce((s, i) => s + f(i.color) * i.weight, 0) / total;
  const L = mean((c) => c.L);
  const a = mean((c) => c.a);
  const b = mean((c) => c.b);
  const C = p.chroma === 'mean_of_chroma' ? mean(chroma) : Math.hypot(a, b);
  return { L, a, b, C };
}

/** El tono base: el del color con tono que más área ocupa entre las formas que suenan. */
export function baseHue(ctx: DesignContext): number | undefined {
  let best: ShapeEl | undefined;
  for (const el of ctx.sounding)
    if (chroma(el.fill) >= ctx.std.palette.neutral_chroma && (!best || area(el) > area(best)))
      best = el;
  return best ? hue(best.fill) : undefined;
}

/**
 * zone.hue_relation: distancia de tono en grados (0–180) entre la zona y el tono base.
 * `neutral` si la zona no tiene tono; `undefined` si el diseño no tiene tono base.
 */
export function zoneHueRelation(
  zone: Zone,
  ctx: DesignContext,
  base: number | undefined,
): number | 'neutral' | undefined {
  if (chroma(zone.color) < ctx.std.palette.neutral_chroma) return 'neutral';
  if (base === undefined) return undefined;
  const d = Math.abs(hue(zone.color) - base) % 360;
  return d > 180 ? 360 - d : d;
}
