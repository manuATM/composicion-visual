/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { describe, expect, test } from 'vitest';
import { parse, stringify } from 'yaml';
import shuffledText from '../../../../standard/shuffled.yaml?raw';
import coreText from '../../../../standard/v0.yaml?raw';
import { StandardError } from './errors';
import { loadStandard, parseStandard } from './load';

// biome-ignore lint/suspicious/noExplicitAny: en las pruebas rompo el YAML a propósito
type Doc = Record<string, any>;

// saco el YAML, lo rompo con `edit` y miro qué error da
function errorOf(edit: (doc: Doc) => void, which: 'core' | 'shuffled' = 'core'): string {
  const doc = parse(which === 'core' ? coreText : shuffledText) as Doc;
  edit(doc);
  try {
    if (which === 'core') parseStandard(stringify(doc));
    else parseStandard(stringify(doc), coreText);
  } catch (e) {
    expect(e).toBeInstanceOf(StandardError);
    return (e as Error).message;
  }
  throw new Error('el YAML roto ha pasado la validación');
}

const rule = (doc: Doc, id: string) => (doc.rules as Doc[]).find((r) => r.id === id) as Doc;

describe('los YAML del repositorio', () => {
  test('v0.yaml valida y tiene 16 reglas', () => {
    const core = loadStandard('core');
    expect(core.id).toBe('core');
    expect(core.version).toBe('0.1.0');
    expect(core.rules).toHaveLength(16);
  });

  test('shuffled.yaml valida sobre v0 con los overrides aplicados', () => {
    const core = loadStandard('core');
    const sh = loadStandard('shuffled');
    expect(sh.id).toBe('shuffled');
    expect(sh.extends).toBe('core@0.1.0');
    expect(sh.rules.map((r) => r.id)).toEqual(core.rules.map((r) => r.id));

    const pitch = sh.rules.find((r) => r.id === 'pitch.vertical');
    expect(pitch?.visual).toBe('element.width');
    expect(pitch?.fn).toEqual({ type: 'rank_remap', scope: 'voice' });
    expect(pitch?.base).toEqual(core.rules.find((r) => r.id === 'pitch.vertical'));

    // mismo tipo: fn se combina clave a clave y los umbrales siguen
    const valence = sh.rules.find((r) => r.id === 'character.valence');
    expect(valence?.fn).toMatchObject({
      type: 'linear_z',
      weights: { C: 0.36, a: 0.37, L: -0.27 },
      thresholds: [-0.1, 0.1],
    });
    expect(valence?.base).toBeUndefined();
    // los pesos nuevos sustituyen a los viejos, no se mezclan
    expect(valence?.fn.type === 'linear_z' && valence.fn.weights).not.toHaveProperty('b');

    const zones = sh.rules.find((r) => r.id === 'harmony.zones');
    expect(zones?.fn).toMatchObject({ near_deg: 30, map: { near: 'dominant', far: 'tonic' } });

    // las reglas sin override quedan igual que en v0
    for (const id of parse(shuffledText).unchanged as string[])
      expect(sh.rules.find((r) => r.id === id)).toEqual(core.rules.find((r) => r.id === id));
  });

  test('el estándar cargado es inmutable', () => {
    const core = loadStandard('core');
    expect(() => {
      (core as { version: string }).version = '9.9.9';
    }).toThrow(TypeError);
    expect(() => {
      (core.rules[0] as { level: string }).level = 'A';
    }).toThrow(TypeError);
    expect(Object.isFrozen(core.voices.register_center_midi)).toBe(true);
  });

  test('loadStandard devuelve siempre el mismo objeto', () => {
    expect(loadStandard('shuffled')).toBe(loadStandard('shuffled'));
  });
});

describe('YAML inválidos fallan con un mensaje claro', () => {
  test.each<[string, (d: Doc) => void, RegExp, ('core' | 'shuffled')?]>([
    [
      'regla sin nivel',
      (d) => delete rule(d, 'pitch.vertical').level,
      /rules\[2\] \(pitch\.vertical\)\.level: falta el nivel \(A, B o C\)/,
    ],
    [
      'nivel desconocido',
      (d) => (rule(d, 'pitch.vertical').level = 'D'),
      /pitch\.vertical\)\.level: nivel desconocido: se esperaba A, B o C/,
    ],
    [
      'regla duplicada',
      (d) => d.rules.push(JSON.parse(JSON.stringify(rule(d, 'time.onset')))),
      /regla duplicada: «time\.onset» ya está en rules\[0\]/,
    ],
    [
      'linear_z sin pesos',
      (d) => delete rule(d, 'character.valence').fn.weights,
      /character\.valence\)\.fn\.weights: falta este campo/,
    ],
    [
      'tipo de función desconocido',
      (d) => (rule(d, 'time.onset').fn.type = 'magic'),
      /time\.onset\)\.fn\.type: tipo de función desconocido/,
    ],
    [
      'rasgo visual que no existe',
      (d) => (rule(d, 'pitch.vertical').visual = 'element.smell'),
      /el rasgo visual «element\.smell» no está en el bloque features/,
    ],
    [
      'cortes y clases que no cuadran',
      (d) => rule(d, 'timbre.angularity').fn.classes.pop(),
      /con 2 cortes hacen falta 3 clases, no 2/,
    ],
    [
      'instrumento que no existe',
      (d) => (d.ensembles.experiment.soft.melody = 'theremin'),
      /ensembles\.experiment\.soft\.melody: el instrumento «theremin» no está/,
    ],
    [
      'nivel A sin fuentes',
      (d) => (rule(d, 'pitch.vertical').sources = []),
      /una regla de nivel A necesita al menos una fuente/,
    ],
    [
      'override de una regla que no existe',
      (d) => (d.overrides[0].id = 'time.warp'),
      /overrides\[0\] \(time\.warp\): la regla no existe en core@0\.1\.0/,
      'shuffled',
    ],
    [
      'extends con otra versión',
      (d) => (d.extends = 'core@0.2.0'),
      /extends: «core@0\.2\.0» no es la base cargada \(core@0\.1\.0\)/,
      'shuffled',
    ],
    [
      'unchanged incompleto',
      (d) => d.unchanged.pop(),
      /faltan reglas que no están ni en overrides ni en unchanged: typography\.accent/,
      'shuffled',
    ],
    [
      'DOI mal escrito',
      (d) => (rule(d, 'pitch.vertical').sources = ['doi.org/10.1167']),
      /pitch\.vertical\)\.sources\[0\]: DOI no válido/,
    ],
    ['campo desconocido', (d) => (d.canvas.colour = 'red'), /canvas: campo desconocido: «colour»/],
  ])('%s', (_name, edit, message, which) => {
    expect(errorOf(edit, which)).toMatch(message);
  });

  test('YAML mal formado', () => {
    expect(() => parseStandard('id: core\n  version: [')).toThrow(/YAML mal formado/);
  });

  test('un estándar que hereda no se carga sin su base', () => {
    expect(() => parseStandard(shuffledText)).toThrow(/hereda de otro/);
  });

  test('rank_remap no vale en un estándar sin base', () => {
    expect(
      errorOf((d) => (rule(d, 'pitch.vertical').fn = { type: 'rank_remap', scope: 'voice' })),
    ).toMatch(/rank_remap solo vale en un estándar que extiende a otro/);
  });
});
