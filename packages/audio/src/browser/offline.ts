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
import { scoreToMidi } from '../midi';
import { scheduleScore } from '../schedule';

// render sin conexión en el navegador (spessasynth_lib + OfflineAudioContext);
// no hace los WAV (los hace spessasynth_core en Node, ADR 0002): sirve para comparar los dos sonidos

export async function renderOffline(score: Score, soundFont: ArrayBuffer, sampleRate: number) {
  const { durationSec } = scheduleScore(score);
  const ctx = new OfflineAudioContext({
    numberOfChannels: 2,
    length: Math.round(durationSec * sampleRate),
    sampleRate,
  });
  await ctx.audioWorklet.addModule(processorUrl);
  const synth = new WorkletSynthesizer(ctx);
  synth.connect(ctx.destination);
  await synth.startOfflineRender({
    midiSequence: scoreToMidi(score),
    loopCount: 0,
    soundBankList: [{ bankOffset: 0, soundBankBuffer: soundFont }],
    sequencerOptions: { skipToFirstNoteOn: false },
  });
  const buf = await ctx.startRendering();
  return { left: buf.getChannelData(0), right: buf.getChannelData(1), sampleRate };
}
