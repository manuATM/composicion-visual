/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Score } from '@cv/engine';
import { BasicMIDI, MIDIBuilder } from 'spessasynth_core';
import { scheduleScore } from './schedule';

// la partitura como secuencia MIDI de spessasynth (la pide el render sin conexión del navegador)

const PPQ = 960;

export function scoreToMidi(score: Score): BasicMIDI {
  const { tempo } = score.meta;
  const midi = new MIDIBuilder({
    timeDivision: PPQ,
    initialTempo: tempo,
    name: 'composicion-visual',
  });
  const ticks = (sec: number) => Math.round(((sec * tempo) / 60) * PPQ);
  for (const c of scheduleScore(score).commands) {
    const t = ticks(c.time);
    if (c.type === 'program') midi.programChange(t, 0, c.channel, c.program);
    else if (c.type === 'cc')
      midi.controllerChange(t, 0, c.channel, c.controller as never, c.value);
    else if (c.type === 'noteOn') midi.noteOn(t, 0, c.channel, c.note, c.velocity);
    else midi.noteOff(t, 0, c.channel, c.note);
  }
  midi.flush();
  // paso por bytes: MIDIBuilder lleva un TextEncoder y no se puede mandar al worklet
  return BasicMIDI.fromArrayBuffer(midi.writeMIDI());
}
