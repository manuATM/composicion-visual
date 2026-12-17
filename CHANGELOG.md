# Cambios

Formato: una sección por versión o por tarea cerrada, lo más nuevo arriba. Los cambios del estándar se anotan siempre, con la regla y el motivo.

## Sin publicar

### Añadido

- T-0.3: audio en `packages/audio`.
  - `scheduleScore` pasa la partitura a mensajes MIDI con su tiempo en segundos: un canal por voz e instrumento, sin el 10, con el programa al principio y CC74 y CC71 antes de cada nota.
  - `renderScore` renderiza sin conexión con spessasynth_core, con efectos y cada mensaje en su muestra exacta. `encodeWav` escribe WAV estéreo de 16 bits.
  - `Player` reproduce en el navegador con spessasynth_lib en un AudioWorklet.
  - `renderOffline` (spessasynth_lib con OfflineAudioContext) sirve solo para comparar los dos sonidos.
  - Dependencias: spessasynth_core 4.4.16 y spessasynth_lib 4.4.13 (Apache-2.0), y las de core, fflate (MIT) y stb-vorbis (Apache-2.0).
- T-0.3: `pnpm soundfont` baja MuseScore_General.sf3 y su licencia a `apps/web/public/soundfont/` (ignorada por git) y comprueba su SHA-256, guardado en `apps/web/soundfont.sha256`. El CI la guarda en caché. El aviso de la licencia está en `THIRD_PARTY_LICENSES.md`.
- T-0.3: página de escucha `golden.html`, con los 16 casos dorados: lo que tiene que salir, tonalidad, tempo, dinámica, voces, acordes, avisos, notas con su «por qué», y los botones «Escuchar» y «Parar». También compara el sonido del navegador con el del WAV. `pnpm golden:wav` escribe los 16 WAV en `standard/golden/wav/` (ignorada por git).
- T-0.3: ADR 0002. Los WAV salen de spessasynth_core en Node. El navegador suena igual muestra a muestra salvo el reparto de los mensajes en bloques de 128 (cada nota, de 0 a 2,9 ms tarde).
- T-0.3: pruebas.
  - Unitarias de `scheduleScore`, del WAV y de la comparación.
  - Render de los 16 casos: duración exacta, que no estén en silencio y el mismo hash dos veces. Se saltan sin SoundFont, salvo en el CI.
  - e2e de la página.
  - `COMPARE=1 pnpm exec playwright test compare`: navegador frente a WAV.
- T-0.3: los 16 casos dorados pasan a `approved`. El autor los escuchó en `golden.html` el 2026-12-17.
- T-0.3: las reglas del estándar admiten `enabled: false`: la regla sigue documentada en el YAML, pero el motor no la aplica.

- T-0.2: motor v0 (`designToScore` en `packages/engine/src/engine/`). Tipos mínimos del proyecto (SPEC 7); extractores de rasgos visuales por nombre del bloque `features`; un intérprete por tipo de `fn`; el motor busca cada regla por el rasgo musical que produce, no por su id; voces con grupos a mano, líneas y DBSCAN; armonía por zonas, cadencia y Viterbi; acordes de zona que suenan; correcciones del bloque `correction`; `why[]` por nota y avisos. `rank_remap` (barajado) todavía da error: llega en P-0.5.
- Caso dorado 13 (`voice_grouping_octave_leap.json`): una melodía con un salto de octava queda en una sola voz.
- T-0.2: 15 casos dorados **provisionales** en `standard/golden/` (los 12 de su README, con el 8 y el 9 en dos variantes, y el 9c: rojo y verde saturados dan energía alta). Su salida completa está en `standard/golden/scores/`. Se aprueban al escucharlos en P-0.3; hasta entonces pueden cambiar. `pnpm golden:update` regenera las salidas.
- T-0.2: pruebas de propiedades: 100 ejecuciones dan la misma salida; en 1.000 diseños aleatorios con semilla fija toda nota está en la escala, en el registro de su instrumento, con la duración mínima, sin pasar de 8 notas a la vez y sin solapes en las voces monofónicas.
- T-0.1: esquema zod del estándar (`packages/engine/src/standard/`) con validación entre bloques y errores en español; `loadStandard('core' | 'shuffled')`, que devuelve el estándar inmutable con el barajado ya resuelto sobre v0; JSON Schema en `standard/standard.schema.json` y `standard/overlay.schema.json` (`pnpm standard:schema`); utilidades de color (sRGB ↔ CIELAB D65, C*, h°, calidez y z). Dependencias: zod y yaml.
- T-0.0: monorepo con pnpm (`apps/web`, `packages/engine`, `packages/score-core`, `packages/audio`) y proyectos Python con uv (`experiment/analysis`, `services/analysis`); Vitest, Playwright, pytest, ruff, Biome y pyright; CI en GitHub Actions; `docs/ARCHITECTURE.md`; ADR 0001; comprobación de licencias (`pnpm check:licenses`) y de la firma en cada archivo de código.
- Kit de inicio: `docs/SPEC.md`, `CLAUDE.md`, `PROMPTS.md`, `EMPEZAR-HOY.md`.
- Estándar `core` 0.1.0 (`standard/v0.yaml`) con 16 reglas y mapeo barajado (`standard/shuffled.yaml`).
- Materiales del experimento de la fase 0 en `docs/experimento/`.

### Cambiado

- T-0.3, estándar `core` 0.1.0: **`timbre.texture` desactivada** (`enabled: false`, `fn.cc: {}`). Ninguna nota lleva CC74 ni CC71.
  - Motivo: con MuseScore_General y SpessaSynth la textura no se oía. Subir CC74 de 64 a 127 y CC71 de 64 a 100 cambiaba el brillo entre 0 y 3 % en casi todos los instrumentos del experimento; solo la guitarra llegaba al 19 %, y el violonchelo y la tuba no cambiaban nada. Medidas en `docs/dead-ends.md`. Decisión del autor.
  - Las salidas de los casos dorados no cambian: ninguno usaba textura.
- T-0.3: los acordes automáticos siguen sin sonar (`harmony.auto.sound: false`). Decisión del autor tras escuchar los casos dorados.

- Estándar `core` 0.1.0, ajuste antes de P-0.3 [VALIDAR]. Motivo: decisión del autor tras ver los casos dorados de P-0.2.
  - `voices.register_center_midi`: melody 74 → 72, countermelody 67, harmony 60, bass 43 → 48. Los centros caen en notas del acorde de tónica, para que una forma a media altura no empuje la armonía hacia la dominante, como hacía el Re.
  - `grouping.weights`: x 0,25 → 0,1, y 1,0 → 0,25, delta_e 0,004 → 0,002 (angulosidad 0,2 y eps 0,12 sin cambios). El tiempo y el color separan menos voces, y una voz solo se parte con saltos de unos 14 semitonos o más (antes, unos 3,6): un salto de octava ya no parte la melodía.
  - Cambian las salidas de los casos dorados (regeneradas con `pnpm golden:update`, todos siguen provisionales). Voces: caso 4, 1; caso 5, 2; caso 6, 1 (antes 2); caso 9c, 2 (antes 4); caso 13 nuevo, 1.
- Caso dorado 6: la prueba ya no exige que los dos pares vayan en voces distintas; solo lo que pide el README.
- T-0.2, estándar `core` 0.1.0, bloque `palette` [VALIDAR]: `background_max_share: 0.3` (el fondo pesa como mucho el 30 % de la paleta) y `chroma: mean_of_chroma` (el C\* de la paleta es la media de los C\* ponderada por área, no el C\* de la media; así rojo y verde saturados no se anulan). Motivo: decisión del autor al aprobar P-0.2.
- T-0.2: `docs/experimento/instrucciones-disenadores.md` dice que las líneas solo sirven para unir dos formas (una línea suelta no suena).
- T-0.1, estándar `core` 0.1.0 sin cambio de versión: el bloque `warmth` lleva sus constantes como datos (`chroma_full: 40`, `hue_deg: 55`) para que el código no las escriba a mano. La fórmula y el resultado no cambian.
- T-0.1: al resolver un estándar que hereda, si un override cambia el `type` de `fn`, `fn` se sustituye entera y la regla guarda la de la base en `base` (la necesita `rank_remap`). Si no lo cambia, `fn` se combina clave a clave, como dice `standard/README.md`.
- T-0.0: regla de licencias ampliada respecto a SPEC 4 y 10 (ver ADR 0001).
