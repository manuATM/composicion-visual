/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { baseHue, type DesignContext, zoneHueRelation } from '../features/visual';
import type { HarmonicFunction, Zone } from '../model/project';
import type { Standard } from '../standard/load';
import { hueRelation } from './functions';
import { foldIntoRange, pcOf, pcsFrom } from './music';
import type { WorkNote } from './note';
import { ruleFor } from './rules';
import type { BarInfo, NoteEvent, Warning } from './score';

export type Mode = 'major' | 'minor';

export interface Bars {
  beatsPerBar: number;
  count: number;
  info: BarInfo[];
}

export const beatsPerBar = (std: Standard) => std.canvas.meter[0] * (4 / std.canvas.meter[1]);

/** La zona que cubre más de la mitad del compás, si la hay (empates por id). */
function zoneOfBar(bar: number, count: number, ctx: DesignContext): Zone | undefined {
  const w = ctx.width / count;
  const b0 = bar * w;
  const b1 = b0 + w;
  let best: Zone | undefined;
  let bestOverlap = 0;
  for (const z of [...ctx.project.canvas.zones].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const overlap = Math.min(b1, Math.max(z.x0, z.x1)) - Math.max(b0, Math.min(z.x0, z.x1));
    if (overlap > w / 2 && overlap > bestOverlap) {
      best = z;
      bestOverlap = overlap;
    }
  }
  return best;
}

/**
 * Función y acorde de cada compás: zonas (harmony.zones), cadencia final y Viterbi en los compases sin zona.
 * `notes` son las notas de las formas ya cuantizadas; la melodía puntúa los acordes automáticos.
 */
export function planHarmony(
  ctx: DesignContext,
  mode: Mode,
  tonic: number,
  notes: readonly WorkNote[],
  durationBeats: number,
  warnings: Warning[],
): Bars & { zoneRuleId: string } {
  const { std } = ctx;
  const rule = ruleFor(std, 'bar.function', ['hue_relation']);
  const bpb = beatsPerBar(std);
  const count = Math.max(1, Math.round(durationBeats / bpb));
  const base = baseHue(ctx);
  const fnChord = std.harmony.function_chord[mode];

  type Fixed = { fn: HarmonicFunction; source: BarInfo['source']; zone?: Zone; manual: boolean };
  const fixed: (Fixed | undefined)[] = [];
  for (let b = 0; b < count; b++) {
    const zone = zoneOfBar(b, count, ctx);
    if (!zone) continue;
    if (zone.role !== 'auto') {
      fixed[b] = { fn: zone.role, source: 'zone', zone, manual: true };
      continue;
    }
    const rel = zoneHueRelation(zone, ctx, base);
    // zona sin tono: tónica; diseño sin tono base: la zona se trata como automática
    if (rel === 'neutral') fixed[b] = { fn: 'tonic', source: 'zone', zone, manual: false };
    else if (rel !== undefined)
      fixed[b] = { fn: hueRelation(rel, rule.fn), source: 'zone', zone, manual: false };
  }

  // cadencia: el último compás con notas acaba en tónica, salvo que una zona fijada a mano diga otra cosa
  const playing = notes.filter((n) => !n.muted);
  if (playing.length > 0 && std.correction.cadence.final_bar_chord === 'tonic') {
    const last = Math.min(count - 1, Math.floor(Math.max(...playing.map((n) => n.onset)) / bpb));
    const f = fixed[last];
    if (f?.manual) {
      if (f.fn !== 'tonic')
        warnings.push({
          code: 'cadence_blocked',
          message: `El último compás tiene una zona fijada a mano en ${f.fn}: no lo paso a tónica.`,
        });
    } else if (f?.fn !== 'tonic')
      // si la zona ya daba tónica no hay nada que corregir
      fixed[last] = {
        fn: 'tonic',
        source: 'cadence',
        ...(f?.zone ? { zone: f.zone } : {}),
        manual: false,
      };
  }

  // Viterbi en los compases libres
  const auto = std.harmony.auto;
  const chords = std.harmony.chords[mode];
  const strong = std.correction.chord_snap.beats;
  const melody = playing.filter((n) => n.role === 'melody');
  const options = (b: number) => {
    const f = fixed[b];
    return f ? [fnChord[f.fn]] : [...auto.candidates[mode]];
  };
  const fit = (b: number, chord: string) => {
    const pcs = pcsFrom(tonic, chords[chord] ?? []);
    let s = 0;
    for (const n of melody) {
      const bar = Math.floor(n.onset / bpb);
      if (bar !== b || !pcs.has(pcOf(n.midi))) continue;
      s += strong.some((beat) => Math.abs(n.onset - bar * bpb - beat) < 1e-9) ? 2 : 1;
    }
    return s;
  };
  let layer = options(0).map((c) => ({ chord: c, score: fit(0, c), path: [c] }));
  for (let b = 1; b < count; b++) {
    layer = options(b).map((c) => {
      let best = layer[0] as (typeof layer)[number];
      let bestScore = -Infinity;
      for (const prev of layer) {
        const s = prev.score + (auto.transition_bonus[`${prev.chord}->${c}`] ?? 0);
        if (s > bestScore + 1e-12) {
          best = prev;
          bestScore = s;
        }
      }
      return { chord: c, score: bestScore + fit(b, c), path: [...best.path, c] };
    });
  }
  const path = layer.reduce((a, c) => (c.score > a.score + 1e-12 ? c : a)).path;

  const info: BarInfo[] = path.map((chord, index) => {
    const f = fixed[index];
    if (!f) return { index, chord, source: 'auto' };
    return {
      index,
      function: f.fn,
      chord,
      source: f.source,
      ...(f.zone ? { zoneId: f.zone.id } : {}),
    };
  });
  return { beatsPerBar: bpb, count, info, zoneRuleId: rule.id };
}

/** Acorde en posición cerrada lo más centrado posible en `center` (empates hacia abajo). */
export function closeVoicing(pcs: readonly number[], center: number): number[] {
  let best: number[] = [];
  let bestDist = Infinity;
  for (let k = 0; k < pcs.length; k++) {
    const order = [...pcs.slice(k), ...pcs.slice(0, k)];
    for (let start = center - 12; start <= center + 12; start++) {
      if (pcOf(start) !== order[0]) continue;
      const notes = [start];
      for (const pc of order.slice(1)) {
        let n = (notes[notes.length - 1] as number) + 1;
        while (pcOf(n) !== pc) n++;
        notes.push(n);
      }
      const mean = notes.reduce((s, x) => s + x, 0) / notes.length;
      const d = Math.abs(mean - center);
      const bestMean = best.reduce((s, x) => s + x, 0) / (best.length || 1);
      if (d < bestDist - 1e-9 || (Math.abs(d - bestDist) <= 1e-9 && mean < bestMean)) {
        best = notes;
        bestDist = d;
      }
    }
  }
  return best;
}

/** Los acordes de zona que suenan, con el patrón que da la energía. */
export function zoneChordEvents(
  std: Standard,
  bars: Bars,
  mode: Mode,
  tonic: number,
  pattern: string,
  instrument: { name: string; program: number; range: readonly [number, number] },
  velocity: number,
  why: string[],
): NoteEvent[] {
  const zc = std.harmony.zone_chords;
  if (!zc.sound) return [];
  const per = pattern === 'whole' ? 1 : pattern === 'half' ? 2 : 4;
  const len = bars.beatsPerBar / per;
  const out: NoteEvent[] = [];
  for (const bar of bars.info) {
    if (!bar.zoneId) continue;
    const pcs = (std.harmony.chords[mode][bar.chord] ?? []).map((i) => (tonic + i) % 12);
    const voicing = closeVoicing(pcs, zc.register_center_midi).map((m) =>
      foldIntoRange(m, instrument.range),
    );
    for (let k = 0; k < per; k++)
      for (const midi of voicing)
        out.push({
          voice: 'zones',
          onsetBeats: bar.index * bars.beatsPerBar + k * len,
          durationBeats: len,
          midi,
          velocity,
          program: instrument.program,
          instrument: instrument.name,
          articulation: 'normal',
          source: { zoneId: bar.zoneId },
          why: bar.source === 'cadence' ? [...why, 'correction.cadence'] : [...why],
        });
  }
  return out;
}
