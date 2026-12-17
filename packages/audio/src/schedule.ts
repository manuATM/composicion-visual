/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Score, VoiceId } from '@cv/engine';

// de la partitura del motor a mensajes MIDI con su tiempo en segundos

export type MidiCommand =
  | { time: number; type: 'program'; channel: number; program: number }
  | { time: number; type: 'cc'; channel: number; controller: number; value: number }
  | { time: number; type: 'noteOn'; channel: number; note: number; velocity: number }
  | { time: number; type: 'noteOff'; channel: number; note: number };

export interface ChannelInfo {
  channel: number;
  voice: VoiceId;
  program: number;
  instrument: string;
}

export interface Schedule {
  commands: MidiCommand[];
  channels: ChannelInfo[];
  /** Lo que mide la pieza: los pulsos del lienzo al tempo de la partitura. */
  durationSec: number;
}

const VOICE_ORDER: readonly VoiceId[] = ['melody', 'countermelody', 'harmony', 'bass', 'zones'];
// el canal 10 (índice 9) es de percusión en General MIDI: no lo uso
const PERCUSSION = 9;
// a igual tiempo: primero se apaga, después se cambia programa y controladores, y al final se enciende
const RANK = { noteOff: 0, program: 1, cc: 2, noteOn: 3 } as const;

export const beatsToSec = (beats: number, tempo: number) => (beats * 60) / tempo;

export function scheduleScore(score: Score): Schedule {
  const { tempo } = score.meta;
  const keys = [...new Map(score.events.map((e) => [`${e.voice}|${e.program}`, e])).values()].sort(
    (a, b) => VOICE_ORDER.indexOf(a.voice) - VOICE_ORDER.indexOf(b.voice) || a.program - b.program,
  );
  const channels: ChannelInfo[] = [];
  let next = 0;
  for (const e of keys) {
    if (next === PERCUSSION) next++;
    if (next > 15) throw new Error('la partitura necesita más de 15 canales MIDI');
    channels.push({
      channel: next++,
      voice: e.voice,
      program: e.program,
      instrument: e.instrument,
    });
  }
  const channelOf = new Map(channels.map((c) => [`${c.voice}|${c.program}`, c.channel]));

  const commands: MidiCommand[] = channels.map((c) => ({
    time: 0,
    type: 'program',
    channel: c.channel,
    program: c.program,
  }));
  for (const e of score.events) {
    const channel = channelOf.get(`${e.voice}|${e.program}`) as number;
    const on = beatsToSec(e.onsetBeats, tempo);
    const off = beatsToSec(e.onsetBeats + e.durationBeats, tempo);
    for (const [cc, value] of Object.entries(e.cc ?? {}))
      commands.push({ time: on, type: 'cc', channel, controller: Number(cc), value });
    commands.push({ time: on, type: 'noteOn', channel, note: e.midi, velocity: e.velocity });
    commands.push({ time: off, type: 'noteOff', channel, note: e.midi });
  }
  commands.sort(
    (a, b) =>
      a.time - b.time ||
      RANK[a.type] - RANK[b.type] ||
      a.channel - b.channel ||
      ('note' in a && 'note' in b ? a.note - b.note : 0),
  );
  return { commands, channels, durationSec: beatsToSec(score.meta.durationBeats, tempo) };
}
