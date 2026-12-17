/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { NoteEvent, Score } from '@cv/engine';
import { describe, expect, test } from 'vitest';
import { scheduleScore } from './schedule';

function note(p: Partial<NoteEvent>): NoteEvent {
  return {
    voice: 'melody',
    onsetBeats: 0,
    durationBeats: 1,
    midi: 60,
    velocity: 80,
    program: 73,
    instrument: 'flauta',
    articulation: 'normal',
    source: { elementId: 'a' },
    why: [],
    ...p,
  };
}

function score(events: NoteEvent[], tempo = 120): Score {
  return {
    meta: {
      standard: 't',
      tonic: 'C',
      mode: 'major',
      valence: 0,
      energy: 0,
      palette: { L: 50, a: 0, b: 0, C: 0 },
      tempo,
      dynamics: 'mf',
      zonePattern: 'whole',
      ensemble: 'experiment',
      durationBeats: 16,
      voices: [],
      bars: [],
    },
    events,
    warnings: [],
  };
}

describe('scheduleScore', () => {
  test('pasa pulsos a segundos con el tempo', () => {
    const s = scheduleScore(score([note({ onsetBeats: 2, durationBeats: 1.5 })], 90));
    const on = s.commands.find((c) => c.type === 'noteOn');
    const off = s.commands.find((c) => c.type === 'noteOff');
    expect(on?.time).toBeCloseTo(4 / 3);
    expect(off?.time).toBeCloseTo((3.5 * 60) / 90);
    expect(s.durationSec).toBeCloseTo((16 * 60) / 90);
  });

  test('un canal por voz e instrumento, en orden de voz, sin el canal 10', () => {
    const voices = ['bass', 'melody', 'harmony', 'countermelody', 'zones'] as const;
    const events = voices.flatMap((voice, i) => [
      note({ voice, program: i }),
      note({ voice, program: i + 10 }),
    ]);
    const { channels } = scheduleScore(score(events));
    expect(channels.map((c) => c.voice)).toEqual(
      voices
        .flatMap((v) => [v, v])
        .sort(
          (a, b) =>
            ['melody', 'countermelody', 'harmony', 'bass', 'zones'].indexOf(a) -
            ['melody', 'countermelody', 'harmony', 'bass', 'zones'].indexOf(b),
        ),
    );
    expect(channels.map((c) => c.channel)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 10]);
  });

  test('programa al principio y CC justo antes de su nota', () => {
    const s = scheduleScore(score([note({ onsetBeats: 1, cc: { '74': 100, '71': 70 } })]));
    expect(s.commands.map((c) => c.type)).toEqual(['program', 'cc', 'cc', 'noteOn', 'noteOff']);
    expect(s.commands[0]).toMatchObject({ time: 0, program: 73 });
    expect(s.commands.filter((c) => c.type === 'cc').map((c) => c.time)).toEqual([0.5, 0.5]);
  });

  test('si una nota acaba donde empieza otra igual, primero se apaga y después se enciende', () => {
    const s = scheduleScore(score([note({ onsetBeats: 0 }), note({ onsetBeats: 1 })]));
    const at = s.commands.filter((c) => c.time === 0.5).map((c) => c.type);
    expect(at).toEqual(['noteOff', 'noteOn']);
  });

  test('más de 15 canales es un error', () => {
    const events = Array.from({ length: 16 }, (_, i) => note({ program: i }));
    expect(() => scheduleScore(score(events))).toThrow(/15 canales/);
  });
});
