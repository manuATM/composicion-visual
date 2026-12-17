/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Standard } from '../standard/load';

export type StdRule = Standard['rules'][number];
export type FnOf<T extends StdRule['fn']['type']> = Extract<StdRule['fn'], { type: T }>;

const produces = (rule: StdRule, musical: string) =>
  Array.isArray(rule.musical) ? rule.musical.includes(musical) : rule.musical === musical;

/** Todas las reglas que producen un rasgo musical, en el orden del YAML. */
const isOn = (r: StdRule) => r.enabled !== false;

export const rulesFor = (std: Standard, musical: string) =>
  std.rules.filter((r) => isOn(r) && produces(r, musical));

/**
 * La regla que produce `musical` con una función de los tipos dados. El motor busca por rasgo musical,
 * no por id: así un estándar que cambia el rasgo visual de una regla funciona sin tocar código.
 */
export function ruleFor<T extends StdRule['fn']['type']>(
  std: Standard,
  musical: string,
  types: readonly T[],
): StdRule & { fn: FnOf<T> } {
  const all = rulesFor(std, musical);
  const remap = all.find((r) => r.fn.type === 'rank_remap');
  if (remap)
    throw new Error(
      `la regla ${remap.id} usa rank_remap, que el motor todavía no aplica (llega en P-0.5)`,
    );
  const found = all.filter((r) => (types as readonly string[]).includes(r.fn.type));
  if (found.length !== 1)
    throw new Error(
      `hace falta una regla que produzca «${musical}» con ${types.join(' o ')}; hay ${found.length}`,
    );
  return found[0] as StdRule & { fn: FnOf<T> };
}

/** Como ruleFor, pero si la regla está desactivada (o no existe) devuelvo undefined. */
export function optionalRuleFor<T extends StdRule['fn']['type']>(
  std: Standard,
  musical: string,
  types: readonly T[],
): (StdRule & { fn: FnOf<T> }) | undefined {
  return rulesFor(std, musical).length === 0 ? undefined : ruleFor(std, musical, types);
}

/** Reglas `shift` que retocan un rasgo visual antes de usarlo (la calidez mueve la angulosidad). */
export const shiftsOf = (std: Standard, feature: string) =>
  std.rules.filter(
    (r): r is StdRule & { fn: FnOf<'shift'> } =>
      isOn(r) && r.fn.type === 'shift' && r.fn.target === feature,
  );

/** Sigue una referencia como canvas.duration_beats dentro del estándar. */
export function resolveRef<T>(std: Standard, ref: string | number): T {
  if (typeof ref === 'number') return ref as T;
  let cur: unknown = std;
  for (const key of ref.split('.')) cur = (cur as Record<string, unknown>)[key];
  return cur as T;
}
