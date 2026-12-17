/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { Player } from '@cv/audio/browser';
import { designToScore, GOLDEN, type GoldenCase, loadStandard, type Score } from '@cv/engine';
import { useMemo, useRef, useState } from 'react';
import { type CompareResult, compareCase } from './compare';
import { fmt, noteName } from './notes';
import { fetchSoundFont, SOUNDFONT_URL } from './soundfont';

// página de escucha de los casos dorados (P-0.3): no es la app, es para revisar el motor de oído

const ROLE_NAMES: Record<string, string> = {
  melody: 'melodía',
  countermelody: 'contracanto',
  harmony: 'armonía',
  bass: 'bajo',
  zones: 'zonas',
};
const MODE_NAMES = { major: 'mayor', minor: 'menor' } as const;
const SOURCE_NAMES = { zone: 'zona', auto: 'automático', cadence: 'cadencia' } as const;

interface Item {
  name: string;
  golden: GoldenCase;
  score: Score;
}

const byCase = (a: Item, b: Item) =>
  a.golden.case.localeCompare(b.golden.case, 'es', { numeric: true });

export function GoldenPage() {
  const std = loadStandard('core');
  const items = useMemo(
    () =>
      Object.entries(GOLDEN)
        .map(([name, golden]) => ({ name, golden, score: designToScore(golden.project, std) }))
        .sort(byCase),
    [std],
  );
  const player = useRef<Promise<Player> | undefined>(undefined);
  const [playing, setPlaying] = useState<string | undefined>();
  const [status, setStatus] = useState('');
  const [compare, setCompare] = useState<CompareResult[]>([]);
  const [comparing, setComparing] = useState(false);

  const getPlayer = () => {
    player.current ??= Player.create(SOUNDFONT_URL);
    player.current.catch(() => {
      player.current = undefined;
    });
    return player.current;
  };

  const play = async (item: Item) => {
    try {
      setStatus('Cargando la SoundFont…');
      const p = await getPlayer();
      setPlaying(item.name);
      setStatus('');
      await p.play(item.score, () => setPlaying((cur) => (cur === item.name ? undefined : cur)));
    } catch (e) {
      setPlaying(undefined);
      setStatus(e instanceof Error ? e.message : String(e));
    }
  };

  const stop = async () => {
    setPlaying(undefined);
    (await player.current)?.stop();
  };

  const compareAll = async () => {
    setComparing(true);
    setCompare([]);
    try {
      const sf = await fetchSoundFont();
      const out: CompareResult[] = [];
      for (const it of items) {
        setStatus(`Comparando ${it.golden.case}…`);
        out.push(await compareCase(it.name, it.score, sf, std.render.sample_rate));
        setCompare([...out]);
      }
      setStatus('');
      (window as unknown as { __compare: CompareResult[] }).__compare = out;
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    } finally {
      setComparing(false);
    }
  };

  return (
    <main className="golden">
      <h1>Casos dorados</h1>
      <p className="lead">
        Estándar {std.version}. Cada caso suena con la SoundFont del experimento en el navegador
        (spessasynth_lib). Los WAV salen con <code>pnpm golden:wav</code>.
      </p>
      <p role="status" className="status">
        {status}
      </p>

      {items.map((it) => (
        <CaseCard
          key={it.name}
          item={it}
          playing={playing === it.name}
          onPlay={() => play(it)}
          onStop={stop}
        />
      ))}

      <section className="compare">
        <h2>Navegador frente a WAV</h2>
        <p>
          Renderiza cada caso con spessasynth_core (lo que da el WAV) y con spessasynth_lib en un
          OfflineAudioContext (lo que oyes aquí), y mide cuánto se parecen. Tarda unos segundos por
          caso.
        </p>
        <button type="button" onClick={compareAll} disabled={comparing}>
          Comparar los 16 casos
        </button>
        {compare.length > 0 && (
          <table data-testid="compare-table">
            <thead>
              <tr>
                <th>Caso</th>
                <th>lib = core por bloques</th>
                <th>Retraso de las notas</th>
                <th>Render core</th>
                <th>Render lib</th>
              </tr>
            </thead>
            <tbody>
              {compare.map((r) => (
                <tr key={r.name}>
                  <td>{GOLDEN[r.name]?.case}</td>
                  <td>
                    {r.maxDiffBlock < 1e-4
                      ? `sí (máx. ${r.maxDiffBlock.toExponential(1)})`
                      : `no (máx. ${fmt(r.maxDiffBlock, 4)})`}
                  </td>
                  <td>
                    {fmt(r.shiftMinMs)}–{fmt(r.shiftMaxMs)} ms
                  </td>
                  <td>{fmt(r.coreMs, 0)} ms</td>
                  <td>{fmt(r.libMs, 0)} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}

function CaseCard(props: { item: Item; playing: boolean; onPlay: () => void; onStop: () => void }) {
  const { golden, score } = props.item;
  const { meta } = score;
  const seconds = (meta.durationBeats * 60) / meta.tempo;
  return (
    <article className="case" data-testid="golden-case">
      <header>
        <h2>
          <span className="num">{golden.case}</span> {golden.description}
        </h2>
        <div className="buttons">
          <button type="button" onClick={props.onPlay} aria-pressed={props.playing}>
            {props.playing ? 'Sonando…' : 'Escuchar'}
          </button>
          <button type="button" onClick={props.onStop}>
            Parar
          </button>
        </div>
      </header>
      <p className="expected">
        <strong>Tiene que salir:</strong> {golden.expected}
      </p>
      <dl className="meta">
        <dt>Tonalidad</dt>
        <dd>
          {meta.tonic} {MODE_NAMES[meta.mode]}
        </dd>
        <dt>Tempo</dt>
        <dd>
          {meta.tempo} bpm · {fmt(seconds, 1)} s
        </dd>
        <dt>Dinámica</dt>
        <dd>{meta.dynamics}</dd>
        <dt>Valencia · energía</dt>
        <dd>
          {fmt(meta.valence)} · {fmt(meta.energy)}
        </dd>
        <dt>Voces</dt>
        <dd>
          {meta.voices.map((v) => `${ROLE_NAMES[v.role]} (${v.instrument})`).join(' · ') || '—'}
        </dd>
        <dt>Acordes</dt>
        <dd>
          {meta.bars
            .map((b) => `${b.index + 1}: ${b.chord} (${SOURCE_NAMES[b.source]})`)
            .join(' · ')}
        </dd>
      </dl>
      {score.warnings.length > 0 && (
        <ul className="warnings">
          {score.warnings.map((w) => (
            <li key={`${w.code}-${w.elementId ?? ''}-${w.message}`}>{w.message}</li>
          ))}
        </ul>
      )}
      <details>
        <summary>{score.events.length} notas</summary>
        <table>
          <thead>
            <tr>
              <th>Voz</th>
              <th>Pulso</th>
              <th>Duración</th>
              <th>Nota</th>
              <th>Vel.</th>
              <th>Articulación</th>
              <th>Por qué</th>
            </tr>
          </thead>
          <tbody>
            {score.events.map((e) => (
              <tr
                key={`${e.voice}-${e.onsetBeats}-${e.midi}-${'elementId' in e.source ? e.source.elementId : e.source.zoneId}`}
              >
                <td>{ROLE_NAMES[e.voice]}</td>
                <td>{fmt(e.onsetBeats)}</td>
                <td>{fmt(e.durationBeats)}</td>
                <td>
                  {noteName(e.midi)} ({e.midi})
                </td>
                <td>{e.velocity}</td>
                <td>{e.articulation}</td>
                <td className="why">{e.why.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </article>
  );
}
