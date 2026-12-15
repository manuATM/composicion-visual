# Cambios

Formato: una sección por versión o por tarea cerrada, lo más nuevo arriba. Los cambios del estándar se anotan siempre, con la regla y el motivo.

## Sin publicar

### Añadido

- T-0.0: monorepo con pnpm (`apps/web`, `packages/engine`, `packages/score-core`, `packages/audio`) y proyectos Python con uv (`experiment/analysis`, `services/analysis`); Vitest, Playwright, pytest, ruff, Biome y pyright; CI en GitHub Actions; `docs/ARCHITECTURE.md`; ADR 0001; comprobación de licencias (`pnpm check:licenses`) y de la firma en cada archivo de código.
- Kit de inicio: `docs/SPEC.md`, `CLAUDE.md`, `PROMPTS.md`, `EMPEZAR-HOY.md`.
- Estándar `core` 0.1.0 (`standard/v0.yaml`) con 16 reglas y mapeo barajado (`standard/shuffled.yaml`).
- Materiales del experimento de la fase 0 en `docs/experimento/`.

### Cambiado

- T-0.0: regla de licencias ampliada respecto a SPEC 4 y 10 (ver ADR 0001).
