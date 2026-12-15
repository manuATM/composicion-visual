/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Standard } from '../standard/load';
import type { Bars, Mode } from './harmony';
import { foldIntoRange, nearestIn, pcOf, pcsFrom } from './music';
import { addWhy, type WorkNote } from './note';
import type { NoteEvent, Warning } from './score';

// el bloque correction del estándar, siempre al final; lo fijado a mano no se mueve: se avisa

const barOf = (n: WorkNote, bars: Bars) =>
  Math.min(bars.count - 1, Math.floor(n.onset / bars.beatsPerBar));

export function correct(
  std: Standard,
  notes: WorkNote[],
  bars: Bars,
  mode: Mode,
  tonic: number,
  warnings: Warning[],
): void {
  const c = std.correction;
  const tie = c.scale_quantize.tie;
  const chordPcs = (bar: number) =>
    pcsFrom(tonic, std.harmony.chords[mode][bars.info[bar]?.chord ?? ''] ?? []);
  const scale = pcsFrom(tonic, std.harmony.scales[mode]);
  const minorSeventh = (tonic + (std.harmony.scales.minor[6] ?? 10)) % 12;
  const isMinorV = (bar: number) =>
    mode === 'minor' &&
    c.minor_dominant_leading_tone &&
    bars.info[bar]?.chord === std.harmony.function_chord.minor.dominant;
  const scaleOfBar = (bar: number) => {
    if (!isMinorV(bar)) return scale;
    const s = new Set(scale);
    s.delete(minorSeventh);
    s.add((minorSeventh + 1) % 12);
    return s;
  };
  const live = notes.filter((n) => !n.muted);
  const blocked = (n: WorkNote, what: string) =>
    warnings.push({
      code: 'fixed_conflict',
      message: `La forma ${n.el.id} tiene la altura fijada a mano y no cumple ${what}.`,
      elementId: n.el.id,
    });

  // notas de otras voces en parte fuerte: a la nota del acorde más cercana
  for (const n of live) {
    if (!(c.chord_snap.voices as readonly string[]).includes(n.role)) continue;
    const bar = barOf(n, bars);
    const inBar = n.onset - bar * bars.beatsPerBar;
    if (!c.chord_snap.beats.some((b) => Math.abs(inBar - b) < 1e-9)) continue;
    const pcs = chordPcs(bar);
    if (pcs.has(pcOf(n.midi))) continue;
    if (n.fixed.pitch !== undefined) blocked(n, 'el acorde en parte fuerte');
    else {
      n.midi = nearestIn(n.midi, pcs, tie);
      addWhy(n, 'correction.chord_snap');
    }
  }

  // escala, con la sensible subida en el V de menor
  for (const n of live) {
    const bar = barOf(n, bars);
    const s = scaleOfBar(bar);
    if (s.has(pcOf(n.midi))) continue;
    if (n.fixed.pitch !== undefined) {
      blocked(n, 'la escala');
      continue;
    }
    if (isMinorV(bar) && pcOf(n.midi) === minorSeventh) {
      n.midi += 1;
      addWhy(n, 'correction.minor_dominant_leading_tone');
    } else {
      n.midi = nearestIn(n.midi, s, tie);
      addWhy(n, 'correction.scale_quantize');
    }
  }

  // cadencia: la última nota de la melodía, a una nota del acorde final
  if (c.cadence.melody_last_note === 'chord_tone') {
    const melody = live
      .filter((n) => n.role === 'melody')
      .sort((a, b) => b.onset - a.onset || (a.el.id < b.el.id ? -1 : 1));
    const last = melody[0];
    if (last) {
      const pcs = chordPcs(barOf(last, bars));
      if (!pcs.has(pcOf(last.midi))) {
        if (last.fixed.pitch !== undefined) blocked(last, 'la cadencia');
        else {
          last.midi = nearestIn(last.midi, pcs, tie);
          addWhy(last, 'correction.cadence');
        }
      }
    }
  }

  // registro del instrumento, por octavas
  for (const n of live) {
    const [lo, hi] = n.range;
    if (n.midi >= lo && n.midi <= hi) continue;
    if (n.fixed.pitch !== undefined) {
      blocked(n, `el registro de ${n.instrument}`);
      continue;
    }
    n.midi = foldIntoRange(n.midi, n.range);
    addWhy(n, 'correction.range');
  }

  // duración mínima
  for (const n of live)
    if (n.duration < c.min_duration_beats && n.fixed.durationBeats === undefined) {
      n.duration = c.min_duration_beats;
      addWhy(n, 'correction.min_duration');
    }

  const byVoice = new Map<string, WorkNote[]>();
  for (const n of live) byVoice.set(n.role, [...(byVoice.get(n.role) ?? []), n]);
  const order = (a: WorkNote, b: WorkNote) =>
    a.onset - b.onset || b.area - a.area || (a.el.id < b.el.id ? -1 : 1);
  const mute = (n: WorkNote, why: string, message: string) => {
    n.muted = true;
    addWhy(n, why);
    warnings.push({ code: why, message, elementId: n.el.id });
  };

  // voces monofónicas: si empiezan a la vez se queda la de más área; después, una nota corta la anterior
  for (const role of std.voices.monophonic) {
    const vs = (byVoice.get(role) ?? []).sort(order);
    let keeper: WorkNote | undefined;
    for (const cur of vs) {
      // vs va por inicio y, a igual inicio, de más a menos área: la primera de cada inicio se queda
      if (keeper && Math.abs(cur.onset - keeper.onset) < 1e-9)
        mute(
          cur,
          'correction.monophonic',
          `La forma ${cur.el.id} empieza a la vez que ${keeper.el.id} en la voz ${role}: la silencio.`,
        );
      else keeper = cur;
    }
    const kept = vs.filter((n) => !n.muted);
    for (let i = 0; i + 1 < kept.length; i++) {
      const n = kept[i] as WorkNote;
      const next = kept[i + 1] as WorkNote;
      if (n.onset + n.duration <= next.onset + 1e-9) continue;
      if (n.fixed.durationBeats !== undefined) {
        warnings.push({
          code: 'fixed_conflict',
          message: `La forma ${n.el.id} tiene la duración fijada a mano y se solapa con ${next.el.id}.`,
          elementId: n.el.id,
        });
        continue;
      }
      n.duration = next.onset - n.onset;
      addWhy(n, 'correction.monophonic');
    }
  }

  // notas a la vez dentro de una voz: las que entran de más se silencian (primero las de menos área)
  for (const [role, limit] of Object.entries(std.voices.max_simultaneous)) {
    if (limit === undefined) continue;
    const vs = (byVoice.get(role) ?? []).filter((n) => !n.muted).sort(order);
    const active: WorkNote[] = [];
    for (const n of vs) {
      for (let i = active.length - 1; i >= 0; i--) {
        const a = active[i] as WorkNote;
        if (a.onset + a.duration <= n.onset + 1e-9) active.splice(i, 1);
      }
      if (active.length >= limit)
        mute(
          n,
          'correction.max_simultaneous',
          `En la voz ${role} ya suenan ${limit} notas a la vez: silencio ${n.el.id}.`,
        );
      else active.push(n);
    }
  }
}

/** Límite global de notas a la vez: primero caen los acordes de zona, después las formas de menos área. */
export function limitTotal(
  std: Standard,
  events: NoteEvent[],
  areaOf: (e: NoteEvent) => number,
  warnings: Warning[],
) {
  const max = std.correction.max_simultaneous_notes;
  const kept: NoteEvent[] = [];
  const starts = [...new Set(events.map((e) => e.onsetBeats))].sort((a, b) => a - b);
  const removed = new Set<NoteEvent>();
  for (const t of starts) {
    const sounding = events.filter(
      (e) =>
        !removed.has(e) && e.onsetBeats <= t + 1e-9 && e.onsetBeats + e.durationBeats > t + 1e-9,
    );
    if (sounding.length <= max) continue;
    const candidates = sounding
      .filter((e) => Math.abs(e.onsetBeats - t) < 1e-9)
      .sort((a, b) => {
        const za = 'zoneId' in a.source ? 0 : 1;
        const zb = 'zoneId' in b.source ? 0 : 1;
        return za - zb || areaOf(a) - areaOf(b) || a.midi - b.midi;
      });
    let excess = sounding.length - max;
    for (const e of candidates) {
      if (excess <= 0) break;
      removed.add(e);
      excess--;
      const id = 'elementId' in e.source ? e.source.elementId : e.source.zoneId;
      warnings.push({
        code: 'correction.max_simultaneous_notes',
        message: `Más de ${max} notas a la vez en el pulso ${t}: silencio una nota de ${id}.`,
        ...('elementId' in e.source ? { elementId: id } : {}),
      });
    }
  }
  for (const e of events) if (!removed.has(e)) kept.push(e);
  return kept;
}
