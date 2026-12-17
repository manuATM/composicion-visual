# 0002 · Render de los WAV con spessasynth_core en Node

- **Estado:** aceptada
- **Fecha:** 2026-12-15
- **Tarea:** T-0.3

## Contexto

Hacen falta dos cosas que suenen igual:

- **La escucha en el editor**, mientras se diseña. Va en el navegador con `spessasynth_lib` (4.4.13) en un AudioWorklet.
- **Los WAV de los estímulos**, que oirán los participantes. Tienen que ser deterministas y fáciles de regenerar, y las dos traducciones tienen que pasar por la misma tubería (SPEC 10).

Para los WAV había dos opciones: `spessasynth_core` (4.4.16) en Node, o `spessasynth_lib` con un `OfflineAudioContext` en Chromium sin ventana.

El prompt suponía que `core` en Node no tenía reverberación ni coro. La versión 4.4 sí los tiene (`effectsEnabled`), así que la elección ya no depende de los efectos.

## Decisión

Los WAV salen de `spessasynth_core` en Node (`renderScore` en `packages/audio/src/render.ts`), con efectos y cada mensaje en su muestra exacta.

`spessasynth_lib` se queda solo para escuchar en el navegador.

## Cuánto se parece lo que oigo al diseñar a lo que oirán los participantes

Lo medí con los 16 casos dorados, en Chromium sin ventana (`COMPARE=1 pnpm exec playwright test compare`, o el botón «Comparar los 16 casos» de `golden.html`).

**Es el mismo motor con las mismas muestras y los mismos efectos.** El procesador del worklet de `lib` es `spessasynth_core`. La única diferencia es cuándo entra cada mensaje:

- `lib` aplica los mensajes al principio de cada bloque de 128 muestras: 2,9 ms a 44,1 kHz.
  - Cada mensaje espera al primer bloque que empieza en su tiempo o después.
  - En el render sin conexión, además, el primer bloque se lo salta.
  - En la escucha en tiempo real pasa lo mismo: el procesador vacía su cola de mensajes con hora al principio de cada bloque.
- `core`, en nuestro render, parte los bloques en la muestra exacta de cada mensaje.

**Comprobación.** `renderScore` tiene un modo `eventGrid: 'block'` que reparte los mensajes como `lib`. Con ese modo, la señal de `core` y la de `lib` coinciden muestra a muestra en los 16 casos:

- Diferencia máxima 0 en 12 casos.
- En los demás, entre 7·10⁻⁹ y 5,5·10⁻⁶ (ruido de coma flotante, unos −105 dB bajo fondo de escala).

**Lo que cambia de verdad entre la escucha del editor y el WAV:**

| Medida | Resultado en los 16 casos |
| --- | --- |
| Retraso de cada nota respecto al WAV | de 0 a 2,9 ms |
| Retraso relativo entre dos notas | menos de 2,9 ms |
| Nivel | igual (como mucho 0,2 dB de diferencia de RMS con el reparto exacto) |
| Timbre, efectos, afinación, dinámica | iguales (es la misma señal salvo el reparto) |

Comparadas tal cual, sin igualar el reparto, las formas de onda se parecen poco: la correlación va de 0,21 a 0,83. No es un cambio de sonido. Un desplazamiento de un par de milisegundos basta para que dos señales que suenan igual dejen de coincidir muestra a muestra.

**Conclusión:** lo que se oye al diseñar es lo que oirán los participantes, salvo que alguna nota puede llegar hasta 2,9 ms tarde. Eso está muy por debajo de los desfases que se notan en un ritmo, que son del orden de 10 ms o más.

Si alguna vez hiciera falta que el WAV fuera idéntico bit a bit al render del navegador, bastaría con renderizarlo con `eventGrid: 'block'`.

**Otras comprobaciones:**
- `core` en el navegador da el mismo SHA-256 que en Node, en los 16 casos. La prueba de comparación lo compara con `standard/golden/wav/hashes.json`, que escribe `pnpm golden:wav`.
- En Node, dos renders seguidos dan el mismo hash (`render.test.ts`).

## Alternativas

| Opción | A favor | En contra |
| --- | --- | --- |
| **`spessasynth_core` en Node** (elegida) | Sin navegador: corre en Vitest y en el CI. Determinista (mismo hash). Rápida: unos 0,2 s por caso. Coloca cada mensaje en su muestra. Tiene efectos. | Hay que cargar la SoundFont desde disco y llamar al sintetizador a mano, en bloques de 128 como mucho. |
| `spessasynth_lib` con `OfflineAudioContext` en Chromium | Es literalmente lo que suena en el editor. | Necesita Playwright y Chromium para cada WAV. Es unas 3 veces más lenta (unos 0,7 s por caso, sin contar el arranque del navegador). Reparte los mensajes por bloques. La secuencia tiene que ir como archivo MIDI, porque `MIDIBuilder` no se puede mandar al worklet. |

## Consecuencias

- `pnpm golden:wav` y, en P-0.5, los estímulos se generan en Node sin navegador.
- El CI baja la SoundFont, la guarda en caché por su SHA-256 y prueba el render de los 16 casos: duración exacta, que no estén en silencio y que el hash sea estable.
- Si se actualiza SpessaSynth, hay que repetir la comparación: `pnpm golden:wav` y luego `COMPARE=1 pnpm exec playwright test compare`. Comprueba que el render de `lib` siga siendo el mismo motor y que los hashes de `core` en el navegador y en Node sigan coincidiendo.
- `lib` y `core` van en versiones fijas (4.4.13 y 4.4.16). `lib` 4.4.13 depende exactamente de `core` 4.4.16.
