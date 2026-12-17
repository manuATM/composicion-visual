# Callejones sin salida

Lo que se probó y no funcionó, para no repetirlo. Cada entrada: fecha, tarea, qué se probó, qué pasó y qué se hizo en su lugar.

## Descartado antes de empezar (SPEC 10)

- **tldraw:** desde el SDK 4.0 exige clave de licencia en producción. En su lugar, Konva.
- **Polotno:** comercial. En su lugar, editor propio sobre Konva.
- **Essentia:** licencia AGPL.
- **madmom:** su versión de PyPI no funciona con las versiones de Python actuales. Beat This! no lo necesita.
- **autochord:** depende de NNLS-Chroma y TensorFlow. En su lugar, lv-chordia.
- **pingouin** para el ICC: licencia GPL. El ICC se escribe a mano.

## Entradas

<!-- AAAA-MM-DD · T-x.y · qué se probó · qué pasó · qué se hizo en su lugar -->

### 2026-12-15 · T-0.3 · La textura con CC74 y CC71 casi no suena

**Qué se probó.** La regla `timbre.texture` sube CC74 (brillo) de 64 a 127 y CC71 (resonancia) de 64 a 100 según la textura.

Con la SoundFont bajada (`pnpm soundfont`), se mide con `node tools/run-ts.mjs packages/audio/src/node/texture-check.ts checkTexture`:
- una nota en el centro del ámbito de cada instrumento del conjunto del experimento;
- MuseScore_General.sf3 con SpessaSynth 4.4.16;
- como medida de brillo, la frecuencia cuadrática media.

**Qué pasó.** Con los dos controladores al máximo, como hace la regla, el brillo cambia así:

| Instrumento | Los dos | Solo CC74 | Solo CC71 |
| --- | --- | --- | --- |
| contrabajo | +1 % | +1 % | +14 % |
| saxo alto | +1 % | +1 % | +12 % |
| violonchelo | 0 % | 0 % | 0 % |
| clarinete | 0 % | 0 % | +2 % |
| flauta | +2 % | +2 % | +5 % |
| guitarra de nailon | +19 % | +19 % | +68 % |
| piano | +3 % | +3 % | +21 % |
| trombón | 0 % | 0 % | +1 % |
| trompeta | 0 % | 0 % | +7 % |
| tuba | 0 % | 0 % | 0 % |

En esta SoundFont el filtro de casi todos los instrumentos ya está abierto, así que subir CC74 apenas cambia nada. Al abrirlo más, la resonancia de CC71 se va por encima de lo que se oye. Por eso subir los dos juntos da lo mismo que subir solo CC74.

Salvo en la guitarra, la textura no se oye. El violonchelo y la tuba no responden a ninguno de los dos.

**Qué se hizo en su lugar.** El 2026-12-17, por decisión del autor, la regla se quita de v0. Queda en el YAML con `enabled: false` y sin controladores (`cc: {}`). La textura no suena en v0 y ninguna nota lleva CC74 ni CC71.

Por si se recupera la textura más adelante, cerrar el filtro sí se nota. Con CC74 a 32 en vez de 64, el brillo baja:

| Instrumento | Bajada |
| --- | --- |
| saxo alto | 40 % |
| guitarra | 24 % |
| trompeta | 20 % |
| piano | 14 % |
| clarinete | 10 % |
| flauta | 10 % |
| trombón | 5 % |
| contrabajo | 3 % |
| violonchelo, tuba | 0 % |

Una opción sería un rango como `"74": [32, 64]` sin CC71, con lo liso más oscuro y lo rugoso en el sonido normal. No se ha probado con participantes.

