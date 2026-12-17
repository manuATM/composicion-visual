/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { blockShift, encodeWav, maxAbsDiff, renderScore, scheduleScore } from '@cv/audio';
import { renderOffline } from '@cv/audio/browser';
import type { Score } from '@cv/engine';

// lo que oigo al diseñar (spessasynth_lib) frente al WAV (spessasynth_core), caso a caso (ADR 0002)

export interface CompareResult {
  name: string;
  /** Diferencia máxima entre lib y core cuando core reparte los mensajes por bloques como lib. */
  maxDiffBlock: number;
  /** Cuánto llegan tarde en el navegador los mensajes respecto al WAV, en ms. */
  shiftMinMs: number;
  shiftMaxMs: number;
  coreMs: number;
  libMs: number;
  /** SHA-256 del WAV de core (el normal) renderizado aquí; tiene que dar lo mismo que en Node. */
  coreHash: string;
}

async function sha256(bytes: Uint8Array) {
  const d = await crypto.subtle.digest('SHA-256', bytes as BufferSource);
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function compareCase(
  name: string,
  score: Score,
  soundFont: ArrayBuffer,
  sampleRate: number,
) {
  let t = performance.now();
  // copio la SoundFont: el worklet se queda con el ArrayBuffer que le paso
  const core = await renderScore(score, soundFont.slice(0), { sampleRate, effects: true });
  const coreMs = performance.now() - t;
  t = performance.now();
  const lib = await renderOffline(score, soundFont.slice(0), sampleRate);
  const libMs = performance.now() - t;
  const coreBlock = await renderScore(score, soundFont.slice(0), {
    sampleRate,
    effects: true,
    eventGrid: 'block',
  });
  const shift = blockShift(scheduleScore(score), sampleRate);
  return {
    name,
    maxDiffBlock: maxAbsDiff(coreBlock, lib),
    shiftMinMs: shift.minMs,
    shiftMaxMs: shift.maxMs,
    coreMs,
    libMs,
    coreHash: await sha256(encodeWav(core.left, core.right, sampleRate)),
  } satisfies CompareResult;
}
