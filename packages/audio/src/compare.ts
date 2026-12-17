/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Schedule } from './schedule';

// navegador frente a WAV (ADR 0002): mismo motor, cambia cuándo entra cada mensaje

/** Lo que spessasynth_lib tarda en arrancar y el tamaño de su reparto: un bloque de AudioWorklet. */
export const RENDER_QUANTUM = 128;

/** Diferencia máxima, muestra a muestra, entre dos renders estéreo. */
export function maxAbsDiff(
  a: { left: Float32Array; right: Float32Array },
  b: { left: Float32Array; right: Float32Array },
) {
  let mx = 0;
  const n = Math.min(a.left.length, b.left.length);
  for (let i = 0; i < n; i++)
    mx = Math.max(
      mx,
      Math.abs((a.left[i] ?? 0) - (b.left[i] ?? 0)),
      Math.abs((a.right[i] ?? 0) - (b.right[i] ?? 0)),
    );
  return mx;
}

export interface TimingShift {
  /** Cuánto llega tarde, en ms, el mensaje que menos y el que más respecto al WAV. */
  minMs: number;
  maxMs: number;
}

/** Cuánto mueve el navegador cada mensaje al repartirlo por bloques (lib salta el primer bloque). */
export function blockShift(schedule: Schedule, sampleRate: number): TimingShift {
  let minMs = Infinity;
  let maxMs = 0;
  for (const c of schedule.commands) {
    const exact = Math.round(c.time * sampleRate);
    const lib = Math.max(
      RENDER_QUANTUM,
      Math.ceil((c.time * sampleRate) / RENDER_QUANTUM) * RENDER_QUANTUM,
    );
    const ms = ((lib - exact) / sampleRate) * 1000;
    minMs = Math.min(minMs, ms);
    maxMs = Math.max(maxMs, ms);
  }
  return { minMs: Number.isFinite(minMs) ? minMs : 0, maxMs };
}
