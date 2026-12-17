/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { zScore } from '../color/lab';
import {
  area,
  type DesignContext,
  elementFeature,
  isOutside,
  median,
  numericFeature,
  paletteLab,
} from '../features/visual';
import type { Family, LineEl, Project, ShapeEl, TextEl } from '../model/project';
import type { Standard } from '../standard/load';
import { correct, limitTotal } from './correction';
import {
  bins,
  grid,
  linearZ,
  mapValue,
  midiCc,
  scaleQuantizeRaw,
  span,
  steps,
  tempoWord,
  thresholdSide,
} from './functions';
import { planHarmony, zoneChordEvents } from './harmony';
import { clamp, nearestIn, pcsFrom, roundHalfUp, tonicPc } from './music';
import { addWhy, type WorkNote } from './note';
import { optionalRuleFor, ruleFor, shiftsOf } from './rules';
import type { NoteEvent, Score, VoiceInfo, Warning } from './score';
import { buildVoices } from './voices';

const byId = <T extends { id: string }>(a: T, b: T) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const round6 = (x: number) => Math.round(x * 1e6) / 1e6;
const VOICE_ORDER = ['melody', 'countermelody', 'harmony', 'bass', 'zones'];

/**
 * De diseño a música con el estándar dado, en el orden de standard/README.md:
 * paleta, voces, notas, timbre, armonía, expresión y correcciones.
 */
export function designToScore(project: Project, std: Standard): Score {
  const warnings: Warning[] = [];
  const { width, height } = project.canvas;
  const durationBeats = std.canvas.duration_beats;
  if (project.canvas.durationBeats !== durationBeats)
    warnings.push({
      code: 'duration_mismatch',
      message: `El proyecto dice ${project.canvas.durationBeats} pulsos y el estándar ${durationBeats}: mando el estándar.`,
    });

  const elements = [...project.canvas.elements].sort(byId);
  const sounding: ShapeEl[] = [];
  for (const el of elements) {
    if (el.kind === 'shape') {
      if (isOutside(el, width, height))
        warnings.push({
          code: 'correction.outside_canvas',
          message: `La forma ${el.id} está fuera del lienzo y no suena.`,
          elementId: el.id,
        });
      else sounding.push(el);
    } else if (el.kind === 'line' && !el.connects)
      warnings.push({
        code: 'loose_line',
        message: `La línea ${el.id} no une dos formas: no suena.`,
        elementId: el.id,
      });
  }

  const ctx: DesignContext = {
    std,
    project,
    width,
    height,
    sounding,
    medianArea: median(sounding.map(area)),
  };

  // 1. carácter global: la paleta da valencia y energía
  const valenceRule = ruleFor(std, 'piece.mode', ['linear_z']);
  const energyRule = ruleFor(std, 'piece.dynamics', ['linear_z']);
  const palette = paletteLab(ctx);
  const ref = std.reference.lab;
  const z = {
    L: zScore(palette.L, ref.L),
    a: zScore(palette.a, ref.a),
    b: zScore(palette.b, ref.b),
    C: zScore(palette.C, ref.C),
  };
  const valence = linearZ(z, valenceRule.fn);
  const mode = thresholdSide(valence, valenceRule.fn) > 0 ? 'major' : 'minor';
  const energy = linearZ(z, energyRule.fn);
  const t = Math.tanh(energy);
  const tempoFn = energyRule.fn.tempo;
  const dynFn = energyRule.fn.dynamics;
  if (!tempoFn || !dynFn)
    throw new Error(`la regla ${energyRule.id} necesita fn.tempo y fn.dynamics`);
  let tempo = clamp(tempoFn.center + tempoFn.span * t, tempoFn.min, tempoFn.max);
  const dynSteps = std.dynamics.steps;
  const pieceDyn = clamp(
    roundHalfUp(dynFn.center_index + dynFn.span_index * t),
    0,
    dynSteps.length - 1,
  );
  const zc = std.harmony.zone_chords;
  const zonePattern = zc.patterns[zc.pattern_edges.filter((e) => energy > e).length] ?? 'whole';

  // una palabra de tempo en un texto manda sobre la energía (el texto más a la izquierda)
  const textRule = ruleFor(std, 'piece.tempo', ['text']);
  const texts = elements
    .filter((e): e is TextEl => e.kind === 'text')
    .sort((a, b) => a.x - b.x || byId(a, b));
  let tempoFrom = energyRule.id;
  for (const tx of texts) {
    const word = tempoWord(tx.text, textRule.fn, std);
    if (word !== undefined) {
      tempo = word;
      tempoFrom = textRule.id;
      break;
    }
  }

  // 2. voces
  const { voices, ruleId: voiceRuleId } = buildVoices(ctx, warnings);

  // 3. timbre: angulosidad media por voz (con su retoque por calidez) → familia → instrumento
  const familyRule = ruleFor(std, 'voice.instrument_family', ['bins']);
  const shifts = shiftsOf(std, familyRule.visual);
  let ensembleName = project.settings.ensemble;
  if (!(ensembleName in std.ensembles)) {
    warnings.push({
      code: 'unknown_ensemble',
      message: `El conjunto «${ensembleName}» no está en el estándar: uso «${std.default_ensemble}».`,
    });
    ensembleName = std.default_ensemble;
  }
  const ensemble = std.ensembles[ensembleName] as (typeof std.ensembles)[string];
  const instrumentOf = (family: Family, role: keyof typeof ensemble.soft) => {
    const name = ensemble[family][role];
    const inst = std.instruments[name];
    if (!inst) throw new Error(`el instrumento «${name}» no está en el estándar`);
    return { name, program: inst.program, range: inst.range };
  };

  // 4. notas
  const onsetRule = ruleFor(std, 'note.onset', ['grid']);
  const durationRule = ruleFor(std, 'note.duration', ['span']);
  const pitchRule = ruleFor(std, 'note.pitch', ['scale_quantize']);
  const velocityRule = ruleFor(std, 'note.velocity', ['steps']);
  // la textura está desactivada en v0 (no se oía): puede no haber regla
  const textureRule = optionalRuleFor(std, 'note.timbre_roughness', ['midi_cc']);
  const tonicName = project.settings.tonic ?? std.harmony.key_default;
  const tonic = tonicPc(tonicName);
  const scale = pcsFrom(tonic, std.harmony.scales[mode]);
  const tie = std.correction.scale_quantize.tie;

  const notes: WorkNote[] = [];
  const voiceInfo: VoiceInfo[] = [];
  const familyArea = new Map<Family, number>();
  for (const voice of voices) {
    let sum = 0;
    let weight = 0;
    let shifted = false;
    for (const el of voice.members) {
      let v = numericFeature(familyRule.visual, el, ctx);
      for (const s of shifts) {
        const d = s.fn.amount * numericFeature(s.visual, el, ctx);
        if (d !== 0) shifted = true;
        v += d;
      }
      const a = area(el);
      sum += clamp(v, 0, 1) * a;
      weight += a;
    }
    const family = bins(weight > 0 ? sum / weight : 0, familyRule.fn) as Family;
    familyArea.set(family, (familyArea.get(family) ?? 0) + weight);
    const inst = instrumentOf(family, voice.role);
    voiceInfo.push({
      role: voice.role,
      family,
      instrument: inst.name,
      program: inst.program,
      elementIds: voice.members.map((m) => m.id),
    });

    for (const el of voice.members) {
      const fixed = el.music.locked ? el.music.derived : (el.music.overrides ?? {});
      const raw = scaleQuantizeRaw(
        numericFeature(pitchRule.visual, el, ctx),
        pitchRule.fn,
        std,
        voice.role,
      );
      const noteFamily = fixed.family ?? family;
      const noteInst = noteFamily === family ? inst : instrumentOf(noteFamily, voice.role);
      const cc = textureRule
        ? midiCc(numericFeature(textureRule.visual, el, ctx), textureRule.fn)
        : undefined;
      const n: WorkNote = {
        el,
        role: voice.role,
        onset: grid(numericFeature(onsetRule.visual, el, ctx), onsetRule.fn, std),
        duration: span(numericFeature(durationRule.visual, el, ctx), durationRule.fn, std),
        midi: nearestIn(raw, scale, tie),
        dynIndex: pieceDyn + steps(numericFeature(velocityRule.visual, el, ctx), velocityRule.fn),
        family: noteFamily,
        instrument: noteInst.name,
        program: noteInst.program,
        range: noteInst.range,
        articulation: 'normal',
        ...(cc ? { cc } : {}),
        area: area(el),
        fixed,
        why: [onsetRule.id, durationRule.id, pitchRule.id, voiceRuleId, familyRule.id],
        muted: false,
      };
      if (shifted) for (const s of shifts) addWhy(n, s.id);
      addWhy(n, energyRule.id);
      addWhy(n, velocityRule.id);
      if (cc && textureRule) addWhy(n, textureRule.id);
      if (fixed.onsetBeats !== undefined) n.onset = fixed.onsetBeats;
      if (fixed.durationBeats !== undefined) n.duration = fixed.durationBeats;
      if (fixed.pitch !== undefined) n.midi = fixed.pitch;
      if (
        fixed.onsetBeats !== undefined ||
        fixed.durationBeats !== undefined ||
        fixed.pitch !== undefined
      )
        addWhy(n, el.music.locked ? 'user.locked' : 'user.override');
      notes.push(n);
    }
  }

  // 5. armonía
  const bars = planHarmony(ctx, mode, tonic, notes, durationBeats, warnings);

  // 6. expresión: acentos del texto y articulación de las líneas
  for (const tx of texts) {
    const w = elementFeature(textRule.visual, tx, ctx);
    if (typeof w !== 'number' || w < textRule.fn.accent_min_weight) continue;
    const from = (tx.x / width) * durationBeats;
    const to = ((tx.x + tx.w) / width) * durationBeats;
    for (const n of notes)
      if (n.onset >= from - 1e-9 && n.onset < to - 1e-9) {
        n.dynIndex += textRule.fn.accent_steps;
        addWhy(n, textRule.id);
      }
  }

  const articulationRule = ruleFor(std, 'note.articulation', ['map']);
  const noteOf = new Map(notes.map((n) => [n.el.id, n]));
  const lines = elements.filter((e): e is LineEl => e.kind === 'line' && !!e.connects);
  const articulated = new Set<WorkNote>();
  for (const line of lines) {
    const style = elementFeature(articulationRule.visual, line, ctx);
    const art = typeof style === 'string' ? mapValue(style, articulationRule.fn) : undefined;
    if (art !== 'legato' && art !== 'staccato') continue;
    const pair = (line.connects ?? [])
      .map((id) => noteOf.get(id))
      .filter((n): n is WorkNote => n !== undefined && !articulated.has(n))
      .sort((a, b) => a.onset - b.onset || (a.el.id < b.el.id ? -1 : 1));
    if (pair.length === 0) continue;
    for (const n of pair) {
      n.articulation = art;
      addWhy(n, articulationRule.id);
      articulated.add(n);
    }
    const first = pair[0] as WorkNote;
    if (art === 'legato' && std.articulation.legato.duration === 'until_next_onset') {
      // la primera nota del par dura hasta la siguiente de su voz
      const next = notes
        .filter((m) => m.role === first.role && m.onset > first.onset + 1e-9)
        .reduce<number | undefined>(
          (min, m) => (min === undefined || m.onset < min ? m.onset : min),
          undefined,
        );
      if (next !== undefined && first.fixed.durationBeats === undefined)
        first.duration = next - first.onset;
    }
    if (art === 'staccato')
      for (const n of pair)
        if (n.fixed.durationBeats === undefined)
          n.duration *= std.articulation.staccato.duration_factor;
  }

  // 7. correcciones
  correct(std, notes, bars, mode, tonic, warnings);

  const velocityOf = (index: number) => {
    const step = dynSteps[
      clamp(index, 0, dynSteps.length - 1)
    ] as keyof typeof std.dynamics.velocity;
    return std.dynamics.velocity[step];
  };

  let events: NoteEvent[] = notes
    .filter((n) => !n.muted)
    .map((n) => ({
      voice: n.role,
      onsetBeats: n.onset,
      durationBeats: n.duration,
      midi: n.midi,
      velocity: n.fixed.velocity ?? velocityOf(n.dynIndex),
      program: n.program,
      instrument: n.instrument,
      articulation: n.articulation,
      ...(n.cc ? { cc: n.cc } : {}),
      source: { elementId: n.el.id },
      why: tempoFrom === textRule.id ? [...n.why, textRule.id] : n.why,
    }));

  // los acordes de zona suenan con el instrumento de armonía de la familia que más área ocupa
  const mainFamily =
    [...familyArea.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ??
    (Object.keys(ensemble)[0] as Family);
  const harmonyInst = instrumentOf(mainFamily, 'harmony');
  events.push(
    ...zoneChordEvents(
      std,
      bars,
      mode,
      tonic,
      zonePattern,
      harmonyInst,
      velocityOf(pieceDyn + zc.velocity_offset_steps),
      [bars.zoneRuleId, energyRule.id],
    ),
  );

  const areaById = new Map(notes.map((n) => [n.el.id, n.area]));
  events = limitTotal(
    std,
    events,
    (e) => ('elementId' in e.source ? (areaById.get(e.source.elementId) ?? 0) : 0),
    warnings,
  );
  const sourceId = (e: NoteEvent) =>
    'elementId' in e.source ? e.source.elementId : e.source.zoneId;
  events.sort(
    (a, b) =>
      a.onsetBeats - b.onsetBeats ||
      VOICE_ORDER.indexOf(a.voice) - VOICE_ORDER.indexOf(b.voice) ||
      b.midi - a.midi ||
      (sourceId(a) < sourceId(b) ? -1 : sourceId(a) > sourceId(b) ? 1 : 0),
  );

  return {
    meta: {
      standard: `${std.id}@${std.version}`,
      tonic: tonicName,
      mode,
      valence: round6(valence),
      energy: round6(energy),
      palette: {
        L: round6(palette.L),
        a: round6(palette.a),
        b: round6(palette.b),
        C: round6(palette.C),
      },
      tempo: round6(tempo),
      dynamics: dynSteps[pieceDyn] as string,
      zonePattern,
      ensemble: ensembleName,
      durationBeats,
      voices: voiceInfo,
      bars: bars.info,
    },
    events,
    warnings,
  };
}
