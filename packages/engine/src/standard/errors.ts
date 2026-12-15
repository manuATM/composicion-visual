/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { z } from 'zod';

// mensajes de zod en español, sin tocar la configuración global de quien use el motor
const es = z.locales.es().localeError;

// los dos casos que más salen, dichos como los diría yo
const errorMap: z.core.$ZodErrorMap = (issue) => {
  if (issue.code === 'invalid_type' && issue.input === undefined) return 'falta este campo';
  if (issue.code === 'unrecognized_keys')
    return `campo desconocido: ${issue.keys.map((k) => `«${k}»`).join(', ')}`;
  return es(issue);
};

export const parseParams = { error: errorMap } as const;

export class StandardError extends Error {
  readonly issues: readonly string[];

  constructor(source: string, issues: string[]) {
    super(`Estándar no válido (${source}):\n${issues.map((i) => `  - ${i}`).join('\n')}`);
    this.name = 'StandardError';
    this.issues = issues;
  }
}

// rules.3.level → rules[3] (pitch.vertical).level, para saber de qué regla hablo
function formatPath(path: readonly PropertyKey[], doc: unknown, listKey: string): string {
  let out = '';
  for (let k = 0; k < path.length; k++) {
    const key = path[k];
    if (typeof key === 'number') {
      out += `[${key}]`;
      if (k === 1 && path[0] === listKey) {
        const list = (doc as Record<string, unknown> | null)?.[listKey];
        const id = Array.isArray(list)
          ? (list[key] as { id?: unknown } | undefined)?.id
          : undefined;
        if (typeof id === 'string') out += ` (${id})`;
      }
    } else out += out ? `.${String(key)}` : String(key);
  }
  return out || '(raíz)';
}

export function formatIssues(error: z.ZodError, doc: unknown, listKey = 'rules'): string[] {
  return error.issues.map((issue) => `${formatPath(issue.path, doc, listKey)}: ${issue.message}`);
}
