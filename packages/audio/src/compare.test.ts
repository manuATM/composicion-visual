/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { describe, expect, test } from 'vitest';
import { blockShift, maxAbsDiff } from './compare';
import type { MidiCommand, Schedule } from './schedule';

const on = (time: number): MidiCommand => ({
  time,
  type: 'noteOn',
  channel: 0,
  note: 60,
  velocity: 80,
});
const sched = (times: number[]): Schedule => ({
  commands: times.map(on),
  channels: [],
  durationSec: 1,
});

describe('comparación navegador–WAV', () => {
  test('maxAbsDiff mira los dos canales', () => {
    const a = { left: Float32Array.of(0, 0.5), right: Float32Array.of(0, 0) };
    const b = { left: Float32Array.of(0, 0.5), right: Float32Array.of(0.25, 0) };
    expect(maxAbsDiff(a, a)).toBe(0);
    expect(maxAbsDiff(a, b)).toBe(0.25);
  });

  test('blockShift: el primer mensaje entra un bloque tarde y los demás, al siguiente bloque', () => {
    const sr = 128_000; // un bloque = 1 ms
    expect(blockShift(sched([0]), sr)).toEqual({ minMs: 1, maxMs: 1 });
    // 2 ms cae justo en un bloque; 2,25 ms espera al de 3 ms
    expect(blockShift(sched([0.002, 0.00225]), sr)).toEqual({ minMs: 0, maxMs: 0.75 });
  });
});
