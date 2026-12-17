/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Score } from '@cv/engine';
import { SoundBankLoader, SpessaSynthProcessor } from 'spessasynth_core';
import { type MidiCommand, scheduleScore } from './schedule';

// render sin conexión con spessasynth_core: el mismo motor que suena en el navegador

const BLOCK = 128;

export interface RenderOptions {
  sampleRate: number;
  effects: boolean;
  /**
   * 'sample' (lo normal): cada mensaje cae en su muestra exacta.
   * 'block': como spessasynth_lib en el navegador, cada mensaje espera al siguiente bloque de 128
   * y todo sale un bloque tarde. Solo sirve para comparar los dos sonidos (ADR 0002).
   */
  eventGrid?: 'sample' | 'block';
}

export interface Rendered {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
}

function apply(synth: SpessaSynthProcessor, c: MidiCommand) {
  switch (c.type) {
    case 'program':
      synth.programChange(c.channel, c.program);
      break;
    case 'cc':
      synth.controllerChange(
        c.channel,
        c.controller as Parameters<SpessaSynthProcessor['controllerChange']>[1],
        c.value,
      );
      break;
    case 'noteOn':
      synth.noteOn(c.channel, c.note, c.velocity);
      break;
    case 'noteOff':
      synth.noteOff(c.channel, c.note);
      break;
  }
}

/** Un sintetizador nuevo con la SoundFont cargada; nada se comparte entre renders. */
export async function createSynth(
  soundFont: ArrayBuffer,
  opts: RenderOptions,
): Promise<SpessaSynthProcessor> {
  const synth = new SpessaSynthProcessor(opts.sampleRate, {
    effectsEnabled: opts.effects,
    eventsEnabled: false,
  });
  synth.soundBankManager.addSoundBank(SoundBankLoader.fromArrayBuffer(soundFont), 'main');
  await synth.ready;
  return synth;
}

/**
 * Renderiza la partitura justo lo que dura la pieza. Los mensajes caen en la muestra que les toca:
 * parto los bloques de 128 en el punto exacto de cada mensaje.
 */
export async function renderScore(
  score: Score,
  soundFont: ArrayBuffer,
  opts: RenderOptions,
): Promise<Rendered> {
  const synth = await createSynth(soundFont, opts);
  const { commands, durationSec } = scheduleScore(score);
  const sr = opts.sampleRate;
  const total = Math.round(durationSec * sr);
  const left = new Float32Array(total);
  const right = new Float32Array(total);
  const block = opts.eventGrid === 'block';
  // en modo bloque, lib se salta el primer bloque y cada mensaje entra al empezar el primer bloque que no llega antes que él
  const due = (c: MidiCommand, pos: number) =>
    block ? pos >= BLOCK && c.time * sr <= pos : Math.round(c.time * sr) <= pos;
  let i = 0;
  let pos = 0;
  while (pos < total) {
    while (i < commands.length && due(commands[i] as MidiCommand, pos))
      apply(synth, commands[i++] as MidiCommand);
    const nextAt =
      block || i >= commands.length ? total : Math.round((commands[i] as MidiCommand).time * sr);
    const n = Math.min(BLOCK, total - pos, Math.max(1, nextAt - pos));
    synth.process(left, right, pos, n);
    pos += n;
  }
  return { left, right, sampleRate: sr };
}
