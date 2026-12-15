/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { deltaE76 } from '../color/lab';
import { centerX, type DesignContext, numericFeature } from '../features/visual';
import type { Role, ShapeEl } from '../model/project';
import { resolveRef, ruleFor } from './rules';
import type { Warning } from './score';

type Grouping = DesignContext['std']['grouping'];

export interface Voice {
  role: Role;
  members: ShapeEl[];
}

// unión-búsqueda con el representante de menor índice, para que todo sea determinista
class Sets {
  private parent: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
  }
  find(i: number): number {
    let r = i;
    while (this.parent[r] !== r) r = this.parent[r] as number;
    return r;
  }
  union(a: number, b: number) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent[Math.max(ra, rb)] = Math.min(ra, rb);
  }
}

/** Distancia con pesos del bloque grouping: el tiempo separa poco y la altura mucho. */
function distance(a: ShapeEl, b: ShapeEl, ctx: DesignContext, g: Grouping): number {
  const dx = (centerX(a, ctx) - centerX(b, ctx)) * g.weights.x;
  const dy =
    (numericFeature('element.center_y', a, ctx) - numericFeature('element.center_y', b, ctx)) *
    g.weights.y;
  const de = deltaE76(a.fill, b.fill) * g.weights.delta_e;
  const dang = (a.angularity - b.angularity) * g.weights.angularity;
  return Math.hypot(dx, dy, de, dang);
}

const meanY = (els: readonly ShapeEl[], ctx: DesignContext) =>
  els.reduce((s, e) => s + numericFeature('element.center_y', e, ctx), 0) / els.length;

// el id más bajo del grupo (son textos: nada de Math.min)
const firstId = (els: readonly ShapeEl[]) => els.map((e) => e.id).sort()[0] ?? '';

/** voice.grouping: grupos a mano, líneas que unen, DBSCAN y fusión hasta el máximo de voces. */
export function buildVoices(
  ctx: DesignContext,
  warnings: Warning[],
): { voices: Voice[]; ruleId: string } {
  const rule = ruleFor(ctx.std, 'voice.membership', ['dbscan']);
  const g = resolveRef<Grouping>(ctx.std, rule.fn.params);
  const els = ctx.sounding;
  const index = new Map(els.map((e, i) => [e.id, i]));
  const sets = new Sets(els.length);

  // grupos hechos a mano (auto: false)
  const manualOf = new Map<number, string>();
  if (g.manual_groups_first)
    for (const group of [...ctx.project.canvas.groups].sort((a, b) => (a.id < b.id ? -1 : 1))) {
      if (group.auto) continue;
      const idx = group.memberIds
        .map((id) => index.get(id))
        .filter((i): i is number => i !== undefined);
      // una forma en dos grupos se queda en el primero
      const mine = idx.filter((i) => !manualOf.has(i));
      for (const i of mine) {
        manualOf.set(i, group.id);
        sets.union(mine[0] as number, i);
      }
    }

  // una línea que une dos formas las pone en la misma voz (salvo que estén en grupos a mano distintos)
  if (g.lines_join)
    for (const el of ctx.project.canvas.elements) {
      if (el.kind !== 'line' || !el.connects) continue;
      const [a, b] = el.connects.map((id) => index.get(id));
      if (a === undefined || b === undefined) continue;
      const ma = manualOf.get(a);
      const mb = manualOf.get(b);
      if (ma !== undefined && mb !== undefined && ma !== mb) {
        warnings.push({
          code: 'line_between_groups',
          message: `La línea ${el.id} une formas de dos grupos distintos: no los junto.`,
          elementId: el.id,
        });
        continue;
      }
      sets.union(a, b);
    }

  // DBSCAN sobre las formas que no están en un grupo a mano
  const free = els.map((_, i) => i).filter((i) => !manualOf.has(i));
  const neighbours = new Map(
    free.map((i) => [
      i,
      free.filter((j) => distance(els[i] as ShapeEl, els[j] as ShapeEl, ctx, g) <= g.eps),
    ]),
  );
  const isCore = (i: number) => (neighbours.get(i)?.length ?? 0) >= g.min_samples;
  for (const i of free) {
    if (!isCore(i)) continue;
    for (const j of neighbours.get(i) ?? []) sets.union(i, j);
  }

  const byRoot = new Map<number, ShapeEl[]>();
  els.forEach((e, i) => {
    const r = sets.find(i);
    byRoot.set(r, [...(byRoot.get(r) ?? []), e]);
  });
  let groups = [...byRoot.values()];

  // con más voces de la cuenta, la más pequeña se une a la más cercana en altura
  const max = ctx.std.voices.max;
  if (groups.length > max && !g.merge_until_max)
    throw new Error(`salen ${groups.length} voces y el estándar no permite fusionarlas`);
  while (groups.length > max) {
    const order = [...groups].sort(
      (a, b) => a.length - b.length || (firstId(a) < firstId(b) ? -1 : 1),
    );
    const small = order[0] as ShapeEl[];
    const y = meanY(small, ctx);
    let target: ShapeEl[] | undefined;
    for (const other of groups) {
      if (other === small) continue;
      if (
        !target ||
        Math.abs(meanY(other, ctx) - y) < Math.abs(meanY(target, ctx) - y) ||
        (Math.abs(meanY(other, ctx) - y) === Math.abs(meanY(target, ctx) - y) &&
          firstId(other) < firstId(target))
      )
        target = other;
    }
    groups = groups
      .filter((x) => x !== small && x !== target)
      .concat([[...(target ?? []), ...small]]);
  }

  // papeles por altura: la voz más alta es la melodía y la más baja, el bajo
  groups.sort((a, b) => meanY(b, ctx) - meanY(a, ctx) || (firstId(a) < firstId(b) ? -1 : 1));
  const roles = ctx.std.voices.roles_by_count[String(groups.length)] ?? [];
  const voices = groups.map((members, i) => ({
    role: roles[i] as Role,
    members: [...members].sort((a, b) => (a.id < b.id ? -1 : 1)),
  }));
  return { voices, ruleId: rule.id };
}
