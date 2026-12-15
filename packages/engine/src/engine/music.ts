/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

// utilidades de altura y tiempo; las escalas y los acordes vienen siempre del estándar

const EPS = 1e-9;

/** Redondeo half_up del estándar: 2,5 → 3. El margen evita que 2,4999999 se quede en 2. */
export const roundHalfUp = (x: number) => Math.floor(x + 0.5 + EPS);

export const quantize = (x: number, step: number) => roundHalfUp(x / step) * step;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

const LETTER: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function tonicPc(name: string): number {
  const base = LETTER[name[0] ?? ''];
  if (base === undefined) throw new Error(`tónica no válida: ${name}`);
  const acc = name.slice(1) === '#' ? 1 : name.slice(1) === 'b' ? -1 : 0;
  return (base + acc + 12) % 12;
}

export const pcOf = (midi: number) => ((midi % 12) + 12) % 12;

/** La nota de `allowed` (clases de altura) más cercana a `pitch`; en empate, según `tie`. */
export function nearestIn(pitch: number, allowed: ReadonlySet<number>, tie: 'down' | 'up'): number {
  let best: number | undefined;
  let bestDist = Infinity;
  for (let n = Math.floor(pitch) - 12; n <= Math.ceil(pitch) + 12; n++) {
    if (!allowed.has(pcOf(n))) continue;
    const d = Math.abs(n - pitch);
    if (d < bestDist - EPS || (Math.abs(d - bestDist) <= EPS && tie === 'up')) {
      best = n;
      bestDist = d;
    }
  }
  if (best === undefined) throw new Error('conjunto de alturas vacío');
  return best;
}

/** Plego por octavas hasta que entra en el registro. */
export function foldIntoRange(midi: number, [lo, hi]: readonly [number, number]): number {
  let m = midi;
  while (m < lo) m += 12;
  while (m > hi) m -= 12;
  return m;
}

export const pcsFrom = (tonic: number, intervals: readonly number[]) =>
  new Set(intervals.map((i) => (tonic + i) % 12));
