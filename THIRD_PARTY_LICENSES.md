# Licencias de terceros

Regla del proyecto: solo licencias permisivas (MIT, BSD, Apache-2.0, ISC). Única excepción aprobada: Verovio (LGPL), en la fase 2, cargado como módulo aparte en un Web Worker.

Cada dependencia se pasa de «Prevista» a «Añadida» cuando entra en el proyecto, con su versión y la licencia comprobada en su repositorio o en el paquete.

| Dependencia | Para qué | Licencia esperada | Estado |
| --- | --- | --- | --- |
| React, Vite, TypeScript | Interfaz | MIT, MIT, Apache-2.0 | Prevista |
| Konva y react-konva | Lienzo | MIT | Prevista |
| Zustand, Immer | Estado y deshacer | MIT | Prevista |
| zod | Esquema del estándar y del proyecto | MIT | Prevista |
| spessasynth_lib y spessasynth_core | Síntesis | Apache-2.0 | Prevista |
| MuseScore_General.sf3 | Sonidos | MIT (partes en dominio público o CC0) | Prevista |
| @tonejs/midi | MIDI | MIT | Prevista |
| svg2pdf.js, jsPDF | PDF | MIT | Prevista |
| jsPsych y plugin de DataPipe | Experimento | MIT | Prevista |
| Vitest, Playwright | Pruebas | MIT, Apache-2.0 | Prevista |
| numpy, scipy, pandas, matplotlib | Análisis del experimento | BSD, BSD, BSD, compatible con BSD | Prevista |
| pyloudnorm | Sonoridad | MIT | Prevista |
| FastAPI, Huey | Servicio de análisis (fase 3) | MIT | Prevista |
| Demucs, Beat This!, lv-chordia, Basic Pitch, PANNs, mir_eval | Análisis de canciones (fase 3) | Ver SPEC 6.1; pesos de lv-chordia y PANNs \[VALIDAR\] | Prevista |
| Verovio | Partitura (fase 2) | LGPL-3.0, excepción aprobada | Prevista |

## Avisos que hay que conservar

- **MuseScore_General:** al descargar la SoundFont, copiar aquí el contenido de `MuseScore_General_License.md`.
