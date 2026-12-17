/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { describe, expect, test } from 'vitest';
import { decodeWav, encodeWav } from './wav';

describe('encodeWav', () => {
  test('cabecera de WAV estéreo de 16 bits', () => {
    const bytes = encodeWav(new Float32Array(100), new Float32Array(100), 44100);
    const text = (at: number) => String.fromCharCode(...bytes.slice(at, at + 4));
    expect([text(0), text(8), text(12), text(36)]).toEqual(['RIFF', 'WAVE', 'fmt ', 'data']);
    expect(bytes.length).toBe(44 + 400);
    expect(decodeWav(bytes)).toEqual({ sampleRate: 44100, channels: 2, frames: 100 });
  });

  test('intercala izquierda y derecha y recorta lo que se sale', () => {
    const bytes = encodeWav(Float32Array.of(0.25, 2), Float32Array.of(-0.25, -2), 8000);
    const v = new DataView(bytes.buffer);
    expect([v.getInt16(44, true), v.getInt16(46, true)]).toEqual([8192, -8192]);
    expect([v.getInt16(48, true), v.getInt16(50, true)]).toEqual([32767, -32767]);
  });
});
