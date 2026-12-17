/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

/// <reference path="../raw.d.ts" />
import { parse } from 'yaml';
import type { z } from 'zod';
import shuffledText from '../../../../standard/shuffled.yaml?raw';
import coreText from '../../../../standard/v0.yaml?raw';
import { formatIssues, parseParams, StandardError } from './errors';
import { resolveOverlay } from './resolve';
import {
  type OverlayFile,
  overlaySchema,
  type ResolvedStandard,
  type StandardFile,
  standardSchema,
} from './schema';

// un tipo mapeado homomórfico conserva las tuplas (los registros [lo, hi] siguen siendo pares)
export type DeepReadonly<T> = T extends object
  ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
  : T;

export type Standard = DeepReadonly<ResolvedStandard>;

function readYaml(text: string, source: string): unknown {
  try {
    return parse(text, { uniqueKeys: true, prettyErrors: true });
  } catch (e) {
    throw new StandardError(source, [`YAML mal formado: ${(e as Error).message}`]);
  }
}

function validate<S extends z.ZodType>(
  schema: S,
  doc: unknown,
  source: string,
  listKey: string,
): z.output<S> {
  const result = schema.safeParse(doc, parseParams);
  if (!result.success) throw new StandardError(source, formatIssues(result.error, doc, listKey));
  return result.data;
}

function deepFreeze<T>(value: T): DeepReadonly<T> {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value as DeepReadonly<T>;
}

/** Valida el texto de un estándar completo (como v0.yaml). */
export function parseStandardFile(text: string, source = 'YAML'): StandardFile {
  const doc = readYaml(text, source);
  if (doc !== null && typeof doc === 'object' && 'extends' in doc)
    throw new StandardError(source, [
      'este estándar hereda de otro (extends): cárgalo con su base',
    ]);
  return validate(standardSchema, doc, source, 'rules');
}

/** Valida el texto de un estándar que hereda de otro (como shuffled.yaml). */
export function parseOverlayFile(text: string, source = 'YAML'): OverlayFile {
  return validate(overlaySchema, readYaml(text, source), source, 'overrides');
}

/** De texto a estándar listo para el motor: con la base si hereda, validado e inmutable. */
export function parseStandard(text: string, baseText?: string, source = 'YAML'): Standard {
  if (baseText === undefined)
    return deepFreeze(parseStandardFile(text, source) as ResolvedStandard);
  const base = parseStandardFile(baseText, `base de ${source}`);
  return deepFreeze(resolveOverlay(base, parseOverlayFile(text, source), source));
}

export type StandardName = 'core' | 'shuffled';

const cache = new Map<StandardName, Standard>();

/** Los estándares del repositorio: core (v0.yaml) y shuffled (shuffled.yaml sobre v0). */
export function loadStandard(name: StandardName = 'core'): Standard {
  let std = cache.get(name);
  if (!std) {
    std =
      name === 'core'
        ? parseStandard(coreText, undefined, 'standard/v0.yaml')
        : parseStandard(shuffledText, coreText, 'standard/shuffled.yaml');
    cache.set(name, std);
  }
  return std;
}
