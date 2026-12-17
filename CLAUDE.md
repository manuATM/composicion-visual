# CLAUDE.md — Composición visual

App web que convierte diseños en música y canciones en diseños. La especificación completa está en `docs/SPEC.md` y el orden de trabajo en `PROMPTS.md`.

## Antes de cada tarea

- Una tarea = un prompt de `PROMPTS.md`. No adelantes trabajo de prompts siguientes.
- Lee solo las secciones de `docs/SPEC.md` que nombra el prompt; la SPEC es larga.
- Propón un plan corto (archivos que tocarás, pruebas que añadirás) y espera mi visto bueno antes de editar.
- Si algo de la SPEC no cuadra o falta, pregunta. No inventes decisiones de producto.

## Reglas del proyecto

- La fase 0 va primero. Nada de las fases 1 a 4 hasta que exista `docs/fase0-informe.md` con la decisión de la puerta.
- El estándar son datos: `standard/*.yaml`. Ninguna correspondencia música–imagen va escrita a mano en el código; el código lee el YAML.
- Marcas de la SPEC: [DECISIÓN] se aplica tal cual; [VALIDAR] se implementa con un valor provisional en configuración y me avisas; [PREGUNTAR] significa parar y preguntarme.
- Determinismo: el mismo diseño con la misma versión del estándar da siempre la misma música. Nada aleatorio sin semilla fija.
- Licencias. Permitidas en todo: MIT, BSD, Apache-2.0, ISC, 0BSD, BlueOak-1.0.0, CC0 y Python-2.0. CC-BY-4.0, solo para datos. MPL-2.0, solo en dependencias de desarrollo o construcción que no acaban en el bundle. Cada dependencia nueva va a `THIRD_PARTY_LICENSES.md` con su licencia comprobada. `pnpm check:licenses` aplica la regla a Node. Única excepción aprobada: Verovio (LGPL), en la fase 2. Detalle en `docs/adr/0001-herramientas-base.md`.
- Los audios y los datos del experimento no salen del equipo, salvo las respuestas de la encuesta, que van a OSF con DataPipe.
- Secretos (ids de DataPipe, tokens) en archivos de configuración ignorados por git, nunca en el código.

## Calidad

- Cada cambio lleva pruebas. Una tarea solo está acabada con `pnpm test` en verde, y `uv run pytest` si toca Python.
- TypeScript estricto, sin `any` salvo justificación en un comentario. Python con tipos y ruff.
- Al cerrar una tarea: actualiza `CHANGELOG.md` y haz commit en español con el id de la tarea, por ejemplo `T-0.2: motor v0 con pruebas doradas`.
- Decisiones de arquitectura en `docs/adr/NNNN-titulo.md` (plantilla en `docs/adr/0000-plantilla.md`). Lo que se probó y no funcionó, en `docs/dead-ends.md`.

## Estilo de código del autor

- Todos los archivos de código empiezan con el logo ASCII y la firma de `assets/firma-mha.txt`, como comentario del lenguaje correspondiente. Si ese archivo aún tiene el texto de ejemplo, pregúntame antes de crear código.
- Comentarios cortos, en primera persona e informales, como los escribe el autor (por ejemplo: `// aquí saco la energía de la paleta`). Sin tono de IA ni explicaciones obvias.
- Nombres de código en inglés; textos de la interfaz en español.

## Comandos

Hace falta Node 22.12 o superior, pnpm 12 y uv.

- `pnpm install` · `pnpm dev` (abre la app en el navegador) · `pnpm build`
- `pnpm test` (Vitest) · `pnpm test:e2e` (Playwright; la primera vez, `pnpm exec playwright install chromium`)
- `pnpm golden:update` (regenera las salidas de los casos dorados) · `pnpm standard:schema` (regenera el JSON Schema del estándar)
- `pnpm soundfont` (baja la SoundFont y comprueba su SHA-256; hace falta para oír y renderizar) · `pnpm golden:wav` (los casos dorados en WAV, en `standard/golden/wav/`) · página de escucha: `pnpm dev` y `/golden.html`
- `pnpm lint` (Biome) · `pnpm format` (aplica los arreglos de Biome) · `pnpm typecheck` · `pnpm typecheck:py` (pyright) · `pnpm check:licenses`
- `uv sync` · `uv run pytest` · `uv run ruff check` · `uv run ruff format`

## Mapa del repositorio

- `docs/` especificación, ADR, informes y materiales del experimento
- `standard/` estándar de correspondencias en YAML y pruebas doradas
- `apps/web/` editor (PWA)
- `packages/engine/` `designToScore` y `analysisToDesign`
- `packages/score-core/` modelo de partitura
- `packages/audio/` síntesis con SpessaSynth
- `experiment/` estímulos, encuesta jsPsych y análisis de la fase 0
- `services/analysis/` servicio Python de análisis (fase 3)
