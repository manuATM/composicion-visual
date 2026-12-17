/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { z } from 'zod';

// lo que sale de aquí no sabe nada de música: solo dice qué forma tiene el YAML

export const LEVELS = ['A', 'B', 'C'] as const;
export const ROLES = ['melody', 'countermelody', 'harmony', 'bass'] as const;
export const FAMILIES = ['soft', 'mixed', 'harsh'] as const;
export const DYNAMICS = ['pp', 'p', 'mp', 'mf', 'f', 'ff'] as const;
export const LAB_CHANNELS = ['L', 'a', 'b', 'C'] as const;

const num = z.number();
const nonNeg = z.number().nonnegative();
const positive = z.number().positive();
const int = z.number().int();
const midi = z.number().int().min(0).max(127);
const pitchClass = z.number().int().min(0).max(11);
const unit = z.number().min(0).max(1);

// una ruta a otro bloque del YAML, como canvas.duration_beats
const ref = z
  .string()
  .regex(/^[a-z_]+(\.[a-z_]+)*$/, 'se esperaba una ruta como canvas.duration_beats');
const numOrRef = z.union([num, ref]);

const doi = z.string().regex(/^10\.\d{4,9}\/\S+$/, 'DOI no válido (se esperaba 10.xxxx/…)');
const ruleId = z
  .string()
  .regex(/^[a-z_]+(\.[a-z_]+)+$/, 'id de regla no válido (se esperaba algo como pitch.vertical)');
const semver = z.string().regex(/^\d+\.\d+\.\d+$/, 'versión no válida (se esperaba x.y.z)');
const standardId = z.string().regex(/^[a-z][a-z0-9_-]*$/, 'id de estándar no válido');

export const labSchema = z.strictObject({ L: num, a: num, b: num });
const meanSd = z.strictObject({ mean: num, sd: positive });

const role = z.enum(ROLES);
const level = z.enum(LEVELS, {
  error: (issue) =>
    issue.input === undefined
      ? 'falta el nivel (A, B o C)'
      : 'nivel desconocido: se esperaba A, B o C',
});
const harmonicFunction = z.enum(['tonic', 'subdominant', 'dominant']);

// ---------- funciones de las reglas, una por tipo ----------

const fnSchemas = [
  z.strictObject({ type: z.literal('grid'), scale_beats: numOrRef, grid_beats: positive }),
  z.strictObject({
    type: z.literal('span'),
    scale_beats: numOrRef,
    grid_beats: positive,
    min_beats: positive,
  }),
  z.strictObject({
    type: z.literal('scale_quantize'),
    semitones_per_canvas: positive,
    center: ref,
  }),
  z.strictObject({ type: z.literal('emergent') }),
  z.strictObject({ type: z.literal('dbscan'), params: ref }),
  z.strictObject({ type: z.literal('map'), map: z.record(z.string(), z.string()) }),
  z.strictObject({
    type: z.literal('hue_relation'),
    near_deg: positive,
    mid_deg: positive,
    map: z.strictObject({ near: harmonicFunction, mid: harmonicFunction, far: harmonicFunction }),
  }),
  z.strictObject({
    type: z.literal('linear_z'),
    weights: z.partialRecord(z.enum(LAB_CHANNELS), num),
    thresholds: z.tuple([num, num]).optional(),
    between: z.enum(['sign']).optional(),
    tempo: z
      .strictObject({ center: positive, span: nonNeg, min: positive, max: positive })
      .optional(),
    dynamics: z.strictObject({ center_index: nonNeg, span_index: nonNeg }).optional(),
  }),
  z.strictObject({
    type: z.literal('bins'),
    edges: z.array(unit).min(1),
    classes: z.array(z.string()).min(2),
    aggregate: z.enum(['area_weighted_mean_per_voice']).optional(),
  }),
  z.strictObject({ type: z.literal('shift'), target: z.string(), amount: num }),
  z.strictObject({
    type: z.literal('steps'),
    steps_per_log2: positive,
    max_steps: int.nonnegative(),
    relative_to: z.string(),
  }),
  z.strictObject({
    type: z.literal('midi_cc'),
    cc: z.record(z.string().regex(/^\d+$/, 'el controlador va como número'), z.tuple([midi, midi])),
  }),
  z.strictObject({
    type: z.literal('text'),
    accent_min_weight: int.min(100).max(900),
    accent_steps: int,
    tempo_words: ref,
  }),
  z.strictObject({ type: z.literal('rank_remap'), scope: z.enum(['design', 'voice', 'voices']) }),
] as const;

export const FN_TYPES = fnSchemas.map((s) => s.shape.type.value);

export const fnSchema = z.discriminatedUnion('type', fnSchemas, {
  error: (issue) =>
    issue.code === 'invalid_union'
      ? `tipo de función desconocido; se esperaba uno de: ${FN_TYPES.join(', ')}`
      : undefined,
});

// ---------- reglas ----------

const ruleShape = {
  id: ruleId,
  layer: z.enum(['structural', 'expressive']),
  visual: z.string().min(1),
  musical: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
  direction: z.enum(['both', 'design_to_music']),
  level,
  sources: z.array(doi),
  // una regla desactivada se queda documentada en el YAML pero el motor no la aplica
  enabled: z.boolean().optional(),
  fn: fnSchema,
  tests: z.array(
    z.string().regex(/^golden\/[\w*.-]+\.json$/, 'se esperaba una ruta como golden/caso.json'),
  ),
  notes: z.string().optional(),
};

export const ruleSchema = z.strictObject(ruleShape);
// la regla tras aplicar un barajado: si el override cambia el tipo de fn, guardo la de v0 en base
export const resolvedRuleSchema = z.strictObject({ ...ruleShape, base: ruleSchema.optional() });

// ---------- bloques del estándar ----------

const byRole = z.strictObject({
  melody: z.string(),
  countermelody: z.string(),
  harmony: z.string(),
  bass: z.string(),
});

const standardShape = {
  id: standardId,
  version: semver,
  name: z.string().min(1),
  status: z.string().min(1),
  rounding: z.literal('half_up'),
  canvas: z.strictObject({
    default_size: z.tuple([int.positive(), int.positive()]),
    duration_beats: positive,
    meter: z.tuple([int.positive(), int.positive()]),
    grid_beats: positive,
    default_background: labSchema,
  }),
  reference: z.strictObject({
    lab: z.strictObject({ L: meanSd, a: meanSd, b: meanSd, C: meanSd }),
  }),
  features: z.record(z.string().min(1), z.string()),
  palette: z.strictObject({
    weights: z.strictObject({ elements: nonNeg, zones: nonNeg, background: nonNeg }),
    background_max_share: z.number().min(0).max(1),
    chroma: z.enum(['mean_of_chroma', 'chroma_of_mean']),
    neutral_chroma: nonNeg,
    base_hue: z.enum(['largest_chromatic_element']),
    no_base_hue: z.enum(['auto']),
  }),
  warmth: z.strictObject({ formula: z.string(), chroma_full: positive, hue_deg: num }),
  angularity: z.strictObject({ presets: z.record(z.string(), unit), polygon: z.string() }),
  dynamics: z.strictObject({
    steps: z.tuple([
      z.literal('pp'),
      z.literal('p'),
      z.literal('mp'),
      z.literal('mf'),
      z.literal('f'),
      z.literal('ff'),
    ]),
    velocity: z.strictObject({ pp: midi, p: midi, mp: midi, mf: midi, f: midi, ff: midi }),
  }),
  voices: z.strictObject({
    max: int.positive(),
    roles_by_count: z.record(z.string().regex(/^\d+$/), z.array(role)),
    register_center_midi: z.strictObject({
      melody: midi,
      countermelody: midi,
      harmony: midi,
      bass: midi,
    }),
    monophonic: z.array(role),
    max_simultaneous: z.partialRecord(role, int.positive()),
  }),
  grouping: z.strictObject({
    manual_groups_first: z.boolean(),
    algorithm: z.literal('dbscan'),
    weights: z.strictObject({ x: nonNeg, y: nonNeg, delta_e: nonNeg, angularity: nonNeg }),
    eps: positive,
    min_samples: int.positive(),
    lines_join: z.boolean(),
    merge_until_max: z.boolean(),
  }),
  instruments: z.record(
    z.string().min(1),
    z.strictObject({ program: midi, range: z.tuple([midi, midi]) }),
  ),
  ensembles: z.record(
    z.string().min(1),
    z.strictObject({ soft: byRole, mixed: byRole, harsh: byRole }),
  ),
  default_ensemble: z.string(),
  harmony: z.strictObject({
    key_default: z.string().regex(/^[A-G](#|b)?$/, 'tónica no válida (se esperaba C, F#, Bb…)'),
    scales: z.strictObject({
      major: z.array(pitchClass).length(7),
      minor: z.array(pitchClass).length(7),
    }),
    chords: z.strictObject({
      major: z.record(z.string(), z.tuple([pitchClass, pitchClass, pitchClass])),
      minor: z.record(z.string(), z.tuple([pitchClass, pitchClass, pitchClass])),
    }),
    function_chord: z.strictObject({
      major: z.strictObject({ tonic: z.string(), subdominant: z.string(), dominant: z.string() }),
      minor: z.strictObject({ tonic: z.string(), subdominant: z.string(), dominant: z.string() }),
    }),
    auto: z.strictObject({
      method: z.literal('viterbi'),
      chord_per: z.literal('bar'),
      candidates: z.strictObject({
        major: z.array(z.string()).min(1),
        minor: z.array(z.string()).min(1),
      }),
      score: z.string(),
      transition_bonus: z.record(z.string().regex(/^\w+->\w+$/, 'se esperaba ACORDE->ACORDE'), num),
      sound: z.boolean(),
    }),
    zone_chords: z.strictObject({
      sound: z.boolean(),
      pattern_edges: z.array(num),
      patterns: z.array(z.enum(['whole', 'half', 'quarter'])).min(1),
      voicing: z.literal('close'),
      register_center_midi: midi,
      velocity_offset_steps: int,
    }),
  }),
  articulation: z.strictObject({
    legato: z.strictObject({ duration: z.literal('until_next_onset') }),
    staccato: z.strictObject({ duration_factor: z.number().gt(0).max(1) }),
  }),
  tempo_words: z.record(z.string().regex(/^[a-z]+$/, 'sin tildes ni mayúsculas'), positive),
  correction: z.strictObject({
    scale_quantize: z.strictObject({ tie: z.enum(['down', 'up']) }),
    minor_dominant_leading_tone: z.boolean(),
    chord_snap: z.strictObject({
      voices: z.array(role),
      beats: z.array(nonNeg),
      to: z.literal('nearest_chord_tone'),
    }),
    min_duration_beats: positive,
    max_simultaneous_notes: int.positive(),
    range: z.literal('octave_fold'),
    cadence: z.strictObject({
      final_bar_chord: z.literal('tonic'),
      melody_last_note: z.literal('chord_tone'),
    }),
    outside_canvas: z.literal('mute_and_warn'),
  }),
  render: z.strictObject({
    sample_rate: int.positive(),
    clip_seconds: positive,
    loop_to_fill: z.boolean(),
    fade_in_ms: nonNeg,
    fade_out_ms: nonNeg,
    loudness_lufs: num,
    max_peak_dbfs: num,
    soundfont: z.string().min(1),
  }),
};

type Ctx = z.RefinementCtx;
type Path = (string | number)[];

function fail(ctx: Ctx, path: Path, message: string) {
  ctx.addIssue({ code: 'custom', path, message });
}

// sigo una ruta como canvas.duration_beats dentro del documento
export function getPath(doc: unknown, path: string): unknown {
  let cur: unknown = doc;
  for (const key of path.split('.')) {
    if (cur === null || typeof cur !== 'object' || !(key in cur)) return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

type StandardLike = z.output<z.ZodObject<typeof standardShape>> & {
  rules: (z.output<typeof ruleSchema> & { base?: z.output<typeof ruleSchema> | undefined })[];
};

// aquí van las comprobaciones que cruzan bloques; zod solo no llega
function checkStandard(std: StandardLike, ctx: Ctx) {
  const features = new Set(Object.keys(std.features));
  const musicals = new Set(
    std.rules.flatMap((r) => (Array.isArray(r.musical) ? r.musical : [r.musical])),
  );

  const seen = new Map<string, number>();
  std.rules.forEach((rule, i) => {
    const at = (...rest: Path): Path => ['rules', i, ...rest];
    const prev = seen.get(rule.id);
    if (prev !== undefined)
      fail(ctx, at('id'), `regla duplicada: «${rule.id}» ya está en rules[${prev}]`);
    else seen.set(rule.id, i);

    if (!features.has(rule.visual))
      fail(ctx, at('visual'), `el rasgo visual «${rule.visual}» no está en el bloque features`);
    if (rule.level !== 'C' && rule.sources.length === 0)
      fail(ctx, at('sources'), `una regla de nivel ${rule.level} necesita al menos una fuente`);

    const fn = rule.fn;
    const needRef = (key: string, path: string, kind: 'number' | 'object') => {
      const v = getPath(std, path);
      const ok = kind === 'number' ? typeof v === 'number' : v !== null && typeof v === 'object';
      if (!ok)
        fail(
          ctx,
          at('fn', key),
          `«${path}» no lleva a ${kind === 'number' ? 'un número' : 'un bloque'} del estándar`,
        );
    };
    switch (fn.type) {
      case 'grid':
      case 'span':
        if (typeof fn.scale_beats === 'string') needRef('scale_beats', fn.scale_beats, 'number');
        break;
      case 'scale_quantize':
        needRef('center', fn.center, 'object');
        break;
      case 'dbscan':
        needRef('params', fn.params, 'object');
        break;
      case 'text':
        needRef('tempo_words', fn.tempo_words, 'object');
        break;
      case 'hue_relation':
        if (!(fn.near_deg < fn.mid_deg && fn.mid_deg <= 180))
          fail(ctx, at('fn'), 'hace falta near_deg < mid_deg ≤ 180');
        break;
      case 'linear_z':
        if (Object.keys(fn.weights).length === 0)
          fail(ctx, at('fn', 'weights'), 'faltan los pesos');
        if (fn.thresholds && !(fn.thresholds[0] < fn.thresholds[1]))
          fail(ctx, at('fn', 'thresholds'), 'los umbrales van de menor a mayor');
        break;
      case 'bins':
        if (fn.classes.length !== fn.edges.length + 1)
          fail(
            ctx,
            at('fn'),
            `con ${fn.edges.length} cortes hacen falta ${fn.edges.length + 1} clases, no ${fn.classes.length}`,
          );
        if (fn.edges.some((e, k) => k > 0 && e <= (fn.edges[k - 1] ?? -Infinity)))
          fail(ctx, at('fn', 'edges'), 'los cortes van de menor a mayor');
        break;
      case 'shift':
        if (!features.has(fn.target))
          fail(ctx, at('fn', 'target'), `el rasgo «${fn.target}» no está en el bloque features`);
        break;
      case 'steps':
        if (!musicals.has(fn.relative_to))
          fail(ctx, at('fn', 'relative_to'), `ninguna regla produce «${fn.relative_to}»`);
        break;
      case 'midi_cc':
        for (const [cc, [lo, hi]] of Object.entries(fn.cc)) {
          if (Number(cc) > 127) fail(ctx, at('fn', 'cc', cc), 'controlador fuera de 0–127');
          if (lo > hi) fail(ctx, at('fn', 'cc', cc), 'el rango va de menor a mayor');
        }
        break;
      case 'rank_remap':
        if (!rule.base)
          fail(
            ctx,
            at('fn'),
            'rank_remap solo vale en un estándar que extiende a otro (necesita la regla base)',
          );
        break;
      case 'map':
      case 'emergent':
        break;
    }
  });

  // conjuntos e instrumentos
  for (const [name, ens] of Object.entries(std.ensembles))
    for (const fam of FAMILIES)
      for (const r of ROLES) {
        const inst = ens[fam][r];
        if (!(inst in std.instruments))
          fail(
            ctx,
            ['ensembles', name, fam, r],
            `el instrumento «${inst}» no está en el bloque instruments`,
          );
      }
  if (!(std.default_ensemble in std.ensembles))
    fail(
      ctx,
      ['default_ensemble'],
      `el conjunto «${std.default_ensemble}» no está en el bloque ensembles`,
    );
  for (const [name, inst] of Object.entries(std.instruments))
    if (inst.range[0] >= inst.range[1])
      fail(ctx, ['instruments', name, 'range'], 'el registro va de grave a agudo');

  // voces: un reparto de papeles por cada número de voces, de 1 al máximo
  for (let n = 1; n <= std.voices.max; n++) {
    const roles = std.voices.roles_by_count[String(n)];
    if (!roles) fail(ctx, ['voices', 'roles_by_count'], `falta el reparto para ${n} voces`);
    else if (roles.length !== n || new Set(roles).size !== n)
      fail(ctx, ['voices', 'roles_by_count', String(n)], `hacen falta ${n} papeles distintos`);
  }

  // armonía: cada nombre de acorde tiene que existir
  for (const mode of ['major', 'minor'] as const) {
    const chords = std.harmony.chords[mode];
    for (const [fnName, chord] of Object.entries(std.harmony.function_chord[mode]))
      if (!(chord in chords))
        fail(
          ctx,
          ['harmony', 'function_chord', mode, fnName],
          `el acorde «${chord}» no está en harmony.chords.${mode}`,
        );
    std.harmony.auto.candidates[mode].forEach((chord, k) => {
      if (!(chord in chords))
        fail(
          ctx,
          ['harmony', 'auto', 'candidates', mode, k],
          `el acorde «${chord}» no está en harmony.chords.${mode}`,
        );
    });
  }
  const allChords = new Set([
    ...Object.keys(std.harmony.chords.major),
    ...Object.keys(std.harmony.chords.minor),
  ]);
  for (const key of Object.keys(std.harmony.auto.transition_bonus))
    for (const chord of key.split('->'))
      if (!allChords.has(chord))
        fail(
          ctx,
          ['harmony', 'auto', 'transition_bonus', key],
          `el acorde «${chord}» no está en harmony.chords`,
        );

  const zc = std.harmony.zone_chords;
  if (zc.pattern_edges.length !== zc.patterns.length - 1)
    fail(ctx, ['harmony', 'zone_chords'], 'hace falta un corte menos que patrones');
}

export const standardSchema = z
  .strictObject({ ...standardShape, rules: z.array(ruleSchema).min(1) })
  .superRefine(checkStandard);

export const resolvedStandardSchema = z
  .strictObject({
    ...standardShape,
    extends: z.string().optional(),
    purpose: z.string().optional(),
    rules: z.array(resolvedRuleSchema).min(1),
  })
  .superRefine(checkStandard);

// el archivo del barajado: hereda de otro y cambia algunas reglas
export const overlaySchema = z.strictObject({
  id: standardId,
  version: semver,
  extends: z
    .string()
    .regex(/^[a-z][a-z0-9_-]*@\d+\.\d+\.\d+$/, 'se esperaba id@x.y.z, como core@0.1.0'),
  purpose: z.string().optional(),
  overrides: z
    .array(
      z.strictObject({
        id: ruleId,
        layer: ruleShape.layer.optional(),
        visual: ruleShape.visual.optional(),
        musical: ruleShape.musical.optional(),
        direction: ruleShape.direction.optional(),
        level: level.optional(),
        sources: ruleShape.sources.optional(),
        fn: z.record(z.string(), z.unknown()).optional(),
        tests: ruleShape.tests.optional(),
        notes: z.string().optional(),
      }),
    )
    .min(1),
  unchanged: z.array(ruleId),
});

export type StandardFile = z.output<typeof standardSchema>;
export type ResolvedStandard = z.output<typeof resolvedStandardSchema>;
export type OverlayFile = z.output<typeof overlaySchema>;
export type Rule = z.output<typeof resolvedRuleSchema>;
export type RuleFn = z.output<typeof fnSchema>;
