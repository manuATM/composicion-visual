# 0001 · Herramientas base y regla de licencias

- **Estado:** aceptada
- **Fecha:** 2026-12-16
- **Tarea:** T-0.0

## Contexto

SPEC 4 (RNF-08) y 10 y la regla 4 de «Cómo usar este documento» piden solo licencias MIT, BSD, Apache-2.0 o ISC. Al montar el repositorio, la herramienta de construcción actual (Vite 8) instala siempre `lightningcss`, que es MPL-2.0, y otras herramientas habituales arrastran licencias permisivas que no estaban en la lista (BlueOak-1.0.0, CC-BY-4.0).

## Decisión

Se amplía la regla (también en `CLAUDE.md` y `THIRD_PARTY_LICENSES.md`):

- **Permitidas en todo:** MIT, BSD, Apache-2.0, ISC, 0BSD, BlueOak-1.0.0, CC0 y Python-2.0.
- **CC-BY-4.0:** solo para datos.
- **MPL-2.0:** solo en dependencias de desarrollo o construcción que no acaban en el bundle.
- Se mantiene la excepción de Verovio (LGPL) en la fase 2.

`tools/check-licenses.mjs` aplica la regla a todo el árbol de Node (`pnpm check:licenses`, también en el CI): MPL-2.0 falla si aparece entre las dependencias de producción (`pnpm -r licenses list --prod`), y CC-BY-4.0 solo pasa en los paquetes de datos anotados en el propio script. Cualquier otra licencia falla. Lo que va al bundle se declara en `dependencies`; las herramientas, en `devDependencies`. Las dependencias de Python se revisan a mano al añadirlas.

Herramientas elegidas:

- Node 22 y pnpm 12; Python 3.11 con uv (3.11 por Basic Pitch, SPEC 10).
- Vite 8 con `@vitejs/plugin-react`, React 19 y TypeScript 7 en modo estricto.
- Vitest para unidades y Playwright para extremo a extremo (`pnpm test:e2e`, aparte para que `pnpm test` pase en limpio sin descargar navegadores).
- Biome para lint y formato de TypeScript; pytest, ruff y pyright (en modo estricto) para Python.
- Los paquetes de `packages/` se consumen desde el código fuente, sin compilar.
- Sin PWA todavía: P-0.0 no la pide.

## Alternativas

| Opción | A favor | En contra |
| --- | --- | --- |
| Vite 7 sin `lightningcss` | Cumple la regla original sin ampliarla | Versión vieja; la plantilla actual de React ya usa Vite 8 |
| ESLint y Prettier | Es lo más habitual | Más dependencias y más configuración; arrastra licencias fuera de la lista original |
| mypy para Python | Estándar | Arrastra `pathspec` (MPL-2.0) en el entorno de desarrollo |

## Consecuencias

- La regla amplía lo que dice SPEC 10; esta decisión la sustituye en lo que se oponga.
- Si algún día una dependencia con MPL-2.0 entra en el bundle, el CI falla.
- Hay que revisar `tools/check-licenses.mjs` si aparece otro paquete de datos con CC-BY-4.0.
