# PROMPTS.md — un prompt por tarea

Cada prompt se pega tal cual en Claude Code, en modo plan (Mayús+Tab hasta ver «plan mode on»). Claude propone el plan, tú lo apruebas y al final compruebas lo que dice «Hecho cuando». Entre prompts, `/clear`.

Las referencias como «SPEC 3.2» son secciones de `docs/SPEC.md`.

---

## Fase 0 — Experimento

### P-0.0 Arranque del repositorio (T-0.0)

**Lee:** CLAUDE.md; SPEC «Cómo usar este documento», 5.1, 10 y 13.

**Haz:**
- Monorepo con pnpm workspaces: `apps/web` (Vite, React y TypeScript), `packages/engine`, `packages/score-core` y `packages/audio`.
- Proyectos Python con uv en `experiment/analysis` y, solo como esqueleto, en `services/analysis`.
- Vitest y Playwright en TypeScript; pytest y ruff en Python.
- GitHub Actions: lint, tipos y pruebas en cada push.
- `docs/ARCHITECTURE.md`: una página que resuma SPEC 5 con el diagrama mermaid.
- Cabecera con el logo y la firma de `assets/firma-mha.txt` en cada archivo de código.
- Rellena los comandos reales en la sección «Comandos» de CLAUDE.md.

**Hecho cuando:** `pnpm install && pnpm test` pasa en limpio, `pnpm dev` abre una página con el título «Composición visual» y el CI está en verde.

**No hagas:** nada de música ni de lienzo todavía.

### P-0.1 Estándar v0 como datos (T-0.1)

**Lee:** SPEC 3; `standard/README.md`, `standard/v0.yaml` y `standard/shuffled.yaml`.

**Haz:**
- Esquema zod del estándar en `packages/engine/src/standard/schema.ts` que valide `v0.yaml` y `shuffled.yaml` (este con `extends` y `overrides`); exporta también el JSON Schema.
- `loadStandard()` que devuelve un objeto tipado e inmutable, con `shuffled` ya resuelto sobre su base.
- Utilidades de color: sRGB ↔ CIELAB (D65), croma C*, tono h°, calidez y tipificación z con la referencia del YAML.

**Hecho cuando:**
- Los dos YAML validan.
- Diez YAML inválidos (regla sin nivel, nivel desconocido, regla duplicada, pesos ausentes…) fallan con un mensaje claro.
- Conversión de color: blanco → L* 100; negro → L* 0; rojo sRGB (255, 0, 0) → L* 53,24, a* 80,09, b* 67,20, con tolerancia de 0,5.

**No hagas:** el motor todavía.

### P-0.2 Motor v0 (T-0.2)

**Lee:** SPEC 3.2, 3.3, 7, 8.1 y 8.3; `standard/README.md`, `standard/v0.yaml` y `standard/golden/README.md`.

**Haz:**
- Tipos mínimos del proyecto según SPEC 7: `Project`, `Canvas`, `Zone`, `ShapeEl`, `LineEl`, `TextEl`, `Group` y `MusicBinding`.
- Extractores de rasgos visuales normalizados (posición, anchura, área relativa, angulosidad, calidez, textura, densidad, paleta en CIELAB). Cada regla del YAML lee el rasgo que nombra su campo `visual`, para que el mapeo barajado funcione sin tocar código.
- `designToScore(project, standard)` con todas las reglas de `v0.yaml` y las correcciones del bloque `correction`.
- Salida: eventos `{ voice, onsetBeats, durationBeats, midi, velocity, program, articulation }`, metadatos (tempo, modo, tónica) y `why[]` por nota con los ids de las reglas.
- Propón los 12 casos dorados de `standard/golden/README.md` como JSON; no los des por buenos hasta que yo los escuche en P-0.3.

**Hecho cuando:**
- Pruebas doradas en verde.
- 100 ejecuciones del mismo diseño dan exactamente la misma salida.
- Prueba de propiedades: en 1.000 diseños aleatorios, toda nota está en la escala y dentro del registro de su instrumento.

**No hagas:** la partitura con notación (es de la fase 1).

### P-0.3 Audio (T-0.3)

**Lee:** SPEC 10; bloque `ensembles` de `standard/v0.yaml`.

**Haz:**
- `packages/audio`: `spessasynth_lib` en el navegador (AudioWorklet) y `spessasynth_core` en Node.
- Script que descarga MuseScore_General.sf3 (unos 36 MB, licencia MIT) desde `https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/MuseScore_General.sf3`, guarda su SHA-256 la primera vez y lo comprueba después. El archivo queda fuera de git. Baja también `MuseScore_General_License.md` de la misma carpeta y copia su aviso en `THIRD_PARTY_LICENSES.md`: la licencia MIT lo exige.
- `play(events)` en el navegador y render a WAV sin conexión. Para el render, compara `spessasynth_core` en Node (rápido, pero sin reverberación ni coro) con `spessasynth_lib` y OfflineAudioContext en un navegador sin ventana con Playwright. Elige una, justifícala en un ADR y usa la misma para las dos traducciones.
- Comprueba si CC74 y CC71 cambian el sonido con esta SoundFont (regla `timbre.texture`). Si no, apúntalo en `docs/dead-ends.md`.
- Página de prueba en `apps/web` que carga cada caso dorado y lo hace sonar.

**Hecho cuando:** los 12 casos dorados suenan en el navegador y el WAV de cada uno dura lo esperado con un margen de 10 ms. Después, yo escucho los casos y apruebo o pido cambios en el estándar.

### P-0.4 Lienzo sencillo con modo estudio (T-0.4)

**Lee:** SPEC 2.2, 7, 9.2 y 9.3; `docs/experimento/instrucciones-disenadores.md`.

**Haz:**
- Lienzo 16:9 (1600 × 900) con Konva y react-konva.
- Biblioteca limitada: las formas de `angularity.presets` de `v0.yaml` (círculo, elipse, rectángulo, rectángulo redondeado, triángulo, estrella y zigzag), polígono libre, líneas continuas o discontinuas que pueden unir dos elementos, texturas (grano, rayado y puntos), zonas de fondo y texto, con selector de color libre.
- Inspector visual: posición, tamaño, rotación, color, forma y textura.
- **Modo estudio** con `?estudio=1`: sin sonido, sin capa musical y sin inspector musical; la interfaz lo indica.
- Guardar y cargar diseños en JSON con el formato de SPEC 7 y exportar PNG de 1600 × 900.
- Fuera del modo estudio, un botón «Escuchar» que usa P-0.2 y P-0.3.

**Hecho cuando:** una prueba e2e crea un diseño de 8 elementos, lo guarda, lo recarga idéntico y exporta el PNG; en modo estudio no hay ningún control de audio en la página.

### P-0.5 Mapeo barajado, diseños y fragmentos (T-0.5)

**Lee:** SPEC 2.2; `standard/shuffled.yaml`.

**Haz:**
- El motor acepta `shuffled.yaml` sin tocar código (prueba que lo demuestre).
- `experiment/stimuli/generate.ts`: 30 diseños con semilla fija (G01–G30) que varían equilibrio, armonía de la paleta, densidad y alineación, cada rasgo en nivel bajo, medio y alto.
- Carpeta `experiment/stimuli/designs/` para los 30 diseños hechos a mano (H01–H30).
- Script que renderiza los 120 fragmentos de 12 s (60 diseños × estándar y barajado) y los 60 PNG según el bloque `render` de `v0.yaml`, y normaliza el audio a −23 LUFS con pyloudnorm.
- Masters en WAV, fuera de git. Copias para la web en MP3 a 192 kbps con ffmpeg, con nombres opacos (derivados de un hash con una sal guardada en un archivo ignorado por git) para que la condición no se vea en la dirección.
- `experiment/stimuli/manifest.csv` (privado): id del diseño, origen (H o G), condición, archivos y SHA-256. Lo que se publique con la encuesta lleva solo nombres de archivo e id de diseño, nunca la condición.

**Hecho cuando:** el manifiesto tiene 60 diseños y 120 audios; todos duran 12 s ± 50 ms, miden −23 ± 0,5 LUFS y no pasan de −1 dBFS de pico; regenerar da los mismos hashes en los WAV.

### P-0.6 Experimento en línea (T-0.6)

**Lee:** SPEC 2.2 y 2.6; `docs/experimento/protocolo.md` y `consentimiento.md`.

**Haz:**
- `experiment/survey/` con jsPsych, siguiendo el procedimiento de `protocolo.md`: consentimiento (texto de `consentimiento.md`), datos básicos, ajuste de volumen, bloque de música (60 fragmentos con las listas A y B), bloque visual (60 PNG), bloque de encaje (12 diseños al azar, cada uno dos veces seguidas con sus dos músicas) y 2 controles de atención.
- Escalas de 1 a 7 con los anclajes de `protocolo.md`. En las pruebas de audio, `response_allowed_while_playing: false`. Precarga de medios con barra de progreso y orden aleatorio con semilla por participante. Registra el tipo de dispositivo y el tamaño de pantalla.
- Envío a OSF con DataPipe y su plugin de jsPsych (`@jspsych-contrib/plugin-pipe`). La lista A o B la da la asignación secuencial de condiciones de DataPipe. El id del experimento va en un archivo de configuración ignorado por git.
- Publicación en GitHub Pages desde un repositorio público aparte que solo contiene la encuesta construida y los estímulos para la web: con GitHub Free, Pages solo funciona en repositorios públicos. El repositorio principal sigue privado. Un comando (`pnpm survey:deploy`) construye y publica.
- Modo piloto con `?piloto=1`, que no envía datos.

**Hecho cuando:** el modo de simulación de jsPsych con 40 participantes falsos da datos con la estructura esperada (20 puntuaciones por fragmento y condición) y el piloto con 3 personas reales está hecho, con la duración medida. [PREGUNTAR] si hay que acortar.

### P-0.7 Análisis e informe (T-0.7)

**Lee:** SPEC 2.3 a 2.5; `docs/experimento/protocolo.md`.

**Haz:**
- `experiment/analysis/` en Python con uv, numpy, scipy, pandas y matplotlib: lectura de los CSV de OSF, decodificación de las condiciones con el manifiesto privado, exclusiones preregistradas, medias por diseño, ICC(2,k) por bloque, H1 (Spearman con bootstrap de 10.000), H2 (t de Williams con la fórmula de `protocolo.md` y bootstrap de la diferencia), H3 (Wilcoxon por participante, unilateral) y un gráfico de dispersión belleza–calidad con las dos traducciones.
- El ICC va escrito a mano: pingouin tiene licencia GPL y no entra.
- Pruebas con valores conocidos: el ejemplo de Shrout y Fleiss (1979) de 6 objetivos y 4 jueces da ICC(2,1) = 0,29 e ICC(2,4) = 0,62; la t de Williams con n = 60, r₁₂ = 0,40, r₁₃ = 0,10 y r₂₃ = 0,30 da t = 2,075 y p unilateral = 0,021.
- Prueba con datos simulados con efecto conocido: debe recuperar ρ = 0,4 ± 0,1 con 60 diseños.
- `docs/fase0-informe.md` generado con un comando: cifras, gráfico, desviaciones del preregistro y la ruta que corresponde según SPEC 2.5.

**Hecho cuando:** pasan las pruebas con valores conocidos, el análisis recupera el efecto simulado y el informe se genera solo. [PREGUNTAR] la decisión final de la puerta.

---

## Fase 1 — Motor completo

### P-1.1 Modelo de proyecto y comandos (T-1.1)

**Lee:** SPEC 7.

**Haz:** esquema zod completo de `Project`; comandos con Immer (patches) y deshacer/rehacer; comprobación de los invariantes de SPEC 7 al guardar; formato `.cvz` (zip con `project.json`, `analysis.json`, copia del estándar y `assets/`).

**Hecho cuando:** 10.000 secuencias aleatorias de comandos no rompen ningún invariante y un `.cvz` hace ida y vuelta idéntico.

### P-1.2 Motor completo (T-1.2)

**Lee:** SPEC 3 y 8.

**Haz:** todas las reglas del estándar con su «por qué»; recálculo incremental por voces y compases; `score-core` (el de NexMusic si existe, si no uno equivalente con fracciones exactas y alturas deletreadas); `analysisToDesign` mínimo para la prueba de ida y vuelta.

**Hecho cuando:** la propiedad de ida y vuelta (RNF-04) pasa con 1.000 partituras aleatorias y cambiar un elemento solo recalcula su voz.

### P-1.3 Audio en tiempo real (T-1.3)

**Lee:** SPEC 10 y RNF-01.

**Haz:** síntesis en AudioWorklet, escucha al seleccionar, transporte con cursor y medición de la latencia de cambio a sonido.

**Hecho cuando:** la latencia queda por debajo de 150 ms en un portátil medio, con el informe en `docs/latencia.md`.

---

## Fase 2 — Editor tipo Canva

### P-2.1 Editor (T-2.1)

**Lee:** SPEC 9.

**Haz:** biblioteca completa, capas, alinear, distribuir, agrupar como voz, los atajos de SPEC 9.4 y el inspector de doble cara con el nivel de cada regla y el candado.

**Hecho cuando:** hay pruebas e2e de todos los atajos y una persona sin formación musical hace un diseño de 30 s sin ayuda. [PREGUNTAR] a quién.

### P-2.2 Paletas y plantillas (T-2.2)

**Lee:** SPEC 3.3 y 9.3.

**Haz:** catálogo de 20 paletas con su carácter audible, paletas seguras para daltonismo con simulador, y 4 plantillas (calma, fiesta, marcha y misterio). [VALIDAR] las plantillas con el autor.

### P-2.3 Exportación (T-2.3)

**Lee:** SPEC 7 y 10.

**Haz:** PNG; SVG generado desde el modelo; PDF con svg2pdf.js y jsPDF; WAV; MIDI con @tonejs/midi; MusicXML; `.cvz` con la copia del estándar.

**Hecho cuando:** MuseScore abre el MusicXML sin avisos y el SVG es válido.

### P-2.4 Modo músico (T-2.4)

**Lee:** SPEC 7 y 9.1.

**Haz:** partitura con Verovio en un Web Worker (LGPL: excepción aprobada) y edición de notas en la partitura que vuelve al diseño.

---

## Fase 3 — De canción a diseño

### P-3.1 Servicio de análisis (T-3.1)

**Lee:** SPEC 5.2 y 6.1, etapas 1 a 3.

**Haz:** FastAPI con Huey y SQLite; la API de SPEC 5.2; ingesta, separación con Demucs v4 en versión fijada y pulso con Beat This!; caché por etapa y progreso por SSE.

**Hecho cuando:** una obra de 4 minutos pasa las etapas 1 a 3 en menos de 4 minutos en CPU (RNF-02).

### P-3.2 Armonía y secciones (T-3.2)

**Lee:** SPEC 6.1, etapas 4 a 6.

**Haz:** secciones (ADR: All-In-One frente a segmentación propia), acordes con lv-chordia y tonalidad.

### P-3.3 Notas, instrumentos y carácter (T-3.3)

**Lee:** SPEC 6.1, etapas 7 a 10, y 6.4.

**Haz:** Basic Pitch sobre las pistas separadas, PANNs, energía y valencia, y el ensamblado de `AnalysisResult`.

### P-3.4 De canción a diseño (T-3.4)

**Lee:** SPEC 8.2 y 9.1.

**Haz:** `analysisToDesign` completo, pantalla de análisis con la confianza de cada dato y corrección antes de convertir, y una página por sección en obras de más de 60 s.

### P-3.5 Evaluación del análisis (T-3.5)

**Lee:** SPEC 6.3.

**Haz:** conjunto propio de 20 obras con anotaciones y métricas con mir_eval; informe en `docs/eval-analisis.md`. [PREGUNTAR] qué obras.

---

## Fase 4 — Pulido y estudio 2

### P-4.1 Estándares personales (T-4.1)

**Lee:** SPEC 3.5.

**Haz:** copias editables del estándar marcadas como personales; la interfaz avisa de que no son el estándar.

### P-4.2 Estudio 2 (T-4.2)

**Lee:** SPEC 12.1.

**Haz:** protocolo, sesión de 30 minutos con 10 personas, cuestionario, ajuste del estándar con los datos e informe.
