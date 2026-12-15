# Cambios

Formato: una sección por versión o por tarea cerrada, lo más nuevo arriba. Los cambios del estándar se anotan siempre, con la regla y el motivo.

## Sin publicar

### Añadido

- T-0.1: esquema zod del estándar (`packages/engine/src/standard/`) con validación entre bloques y errores en español; `loadStandard('core' | 'shuffled')`, que devuelve el estándar inmutable con el barajado ya resuelto sobre v0; JSON Schema en `standard/standard.schema.json` y `standard/overlay.schema.json` (`pnpm standard:schema`); utilidades de color (sRGB ↔ CIELAB D65, C*, h°, calidez y z). Dependencias: zod y yaml.
- T-0.0: monorepo con pnpm (`apps/web`, `packages/engine`, `packages/score-core`, `packages/audio`) y proyectos Python con uv (`experiment/analysis`, `services/analysis`); Vitest, Playwright, pytest, ruff, Biome y pyright; CI en GitHub Actions; `docs/ARCHITECTURE.md`; ADR 0001; comprobación de licencias (`pnpm check:licenses`) y de la firma en cada archivo de código.
- Kit de inicio: `docs/SPEC.md`, `CLAUDE.md`, `PROMPTS.md`, `EMPEZAR-HOY.md`.
- Estándar `core` 0.1.0 (`standard/v0.yaml`) con 16 reglas y mapeo barajado (`standard/shuffled.yaml`).
- Materiales del experimento de la fase 0 en `docs/experimento/`.

### Cambiado

- T-0.1, estándar `core` 0.1.0 sin cambio de versión: el bloque `warmth` lleva sus constantes como datos (`chroma_full: 40`, `hue_deg: 55`) para que el código no las escriba a mano. La fórmula y el resultado no cambian.
- T-0.1: al resolver un estándar que hereda, si un override cambia el `type` de `fn`, `fn` se sustituye entera y la regla guarda la de la base en `base` (la necesita `rank_remap`). Si no lo cambia, `fn` se combina clave a clave, como dice `standard/README.md`.
- T-0.0: regla de licencias ampliada respecto a SPEC 4 y 10 (ver ADR 0001).
