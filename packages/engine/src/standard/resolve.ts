/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { formatIssues, parseParams, StandardError } from './errors';
import {
  type OverlayFile,
  type ResolvedStandard,
  type Rule,
  resolvedStandardSchema,
  type StandardFile,
} from './schema';

// aplico un barajado (u otro estándar que herede) sobre su base
export function resolveOverlay(
  base: StandardFile,
  overlay: OverlayFile,
  source: string,
): ResolvedStandard {
  const problems: string[] = [];
  const expected = `${base.id}@${base.version}`;
  if (overlay.extends !== expected)
    problems.push(`extends: «${overlay.extends}» no es la base cargada (${expected})`);

  const baseIds = new Set(base.rules.map((r) => r.id));
  const overridden = new Map<string, OverlayFile['overrides'][number]>();
  overlay.overrides.forEach((o, i) => {
    if (!baseIds.has(o.id))
      problems.push(`overrides[${i}] (${o.id}): la regla no existe en ${expected}`);
    if (overridden.has(o.id)) problems.push(`overrides[${i}] (${o.id}): override duplicado`);
    overridden.set(o.id, o);
  });
  const unchanged = new Set<string>();
  overlay.unchanged.forEach((id, i) => {
    if (!baseIds.has(id))
      problems.push(`unchanged[${i}]: la regla «${id}» no existe en ${expected}`);
    if (overridden.has(id)) problems.push(`unchanged[${i}]: «${id}» también está en overrides`);
    if (unchanged.has(id)) problems.push(`unchanged[${i}]: «${id}» está repetida`);
    unchanged.add(id);
  });
  const missing = [...baseIds].filter((id) => !overridden.has(id) && !unchanged.has(id));
  if (missing.length > 0)
    problems.push(
      `unchanged: faltan reglas que no están ni en overrides ni en unchanged: ${missing.join(', ')}`,
    );
  if (problems.length > 0) throw new StandardError(source, problems);

  const rules = base.rules.map((rule): Rule => {
    const o = overridden.get(rule.id);
    if (!o) return rule;
    const { fn: fnPatch, ...fields } = o;
    const merged: Rule = { ...rule };
    for (const [key, value] of Object.entries(fields))
      if (value !== undefined) Object.assign(merged, { [key]: value });
    if (fnPatch) {
      const changesType = typeof fnPatch.type === 'string' && fnPatch.type !== rule.fn.type;
      // si cambia el tipo, fn va entera y me quedo con la regla v0 para calcular los valores de partida
      merged.fn = (changesType ? fnPatch : { ...rule.fn, ...fnPatch }) as Rule['fn'];
      if (changesType) merged.base = rule;
    }
    return merged;
  });

  const { overrides: _o, unchanged: _u, ...meta } = overlay;
  const candidate = { ...base, ...meta, rules };
  const result = resolvedStandardSchema.safeParse(candidate, parseParams);
  if (!result.success) throw new StandardError(source, formatIssues(result.error, candidate));
  return result.data;
}
