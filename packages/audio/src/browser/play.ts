/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import type { Score } from '@cv/engine';
import { WorkletSynthesizer } from 'spessasynth_lib';
import processorUrl from 'spessasynth_lib/dist/spessasynth_processor.min.js?url';
import { scheduleScore } from '../schedule';

// escucha en el navegador: spessasynth_lib en un AudioWorklet

/** Margen para que los primeros mensajes lleguen al worklet antes de sonar. */
const LEAD_SEC = 0.1;

export class Player {
  private ending: ReturnType<typeof setTimeout> | undefined;

  private constructor(
    readonly context: AudioContext,
    private readonly synth: WorkletSynthesizer,
  ) {}

  static async create(soundFontUrl: string): Promise<Player> {
    const context = new AudioContext();
    await context.audioWorklet.addModule(processorUrl);
    const synth = new WorkletSynthesizer(context);
    synth.connect(context.destination);
    const res = await fetch(soundFontUrl);
    if (!res.ok)
      throw new Error(`No encuentro la SoundFont (${soundFontUrl}). Bájala con pnpm soundfont.`);
    await synth.soundBankManager.addSoundBank(await res.arrayBuffer(), 'main');
    await synth.isReady;
    return new Player(context, synth);
  }

  /** Suena la partitura entera; devuelve lo que dura en segundos. */
  async play(score: Score, onEnd?: () => void): Promise<number> {
    this.stop();
    await this.context.resume();
    const { commands, durationSec } = scheduleScore(score);
    const t0 = this.synth.currentTime + LEAD_SEC;
    for (const c of commands) {
      const opts = { time: t0 + c.time };
      if (c.type === 'program') this.synth.programChange(c.channel, c.program, opts);
      else if (c.type === 'cc')
        this.synth.controllerChange(c.channel, c.controller as never, c.value, opts);
      else if (c.type === 'noteOn') this.synth.noteOn(c.channel, c.note, c.velocity, opts);
      else this.synth.noteOff(c.channel, c.note, opts);
    }
    this.ending = setTimeout(() => onEnd?.(), (LEAD_SEC + durationSec) * 1000);
    return durationSec;
  }

  stop(): void {
    if (this.ending) clearTimeout(this.ending);
    this.ending = undefined;
    // force: corto también las colas, para que «Parar» sea silencio de verdad
    this.synth.stopAll(true);
  }
}
