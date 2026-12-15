# Licencias de terceros

Regla del proyecto (ADR 0001): permitidas en todo, MIT, BSD, Apache-2.0, ISC, 0BSD, BlueOak-1.0.0, CC0 y Python-2.0; CC-BY-4.0, solo para datos; MPL-2.0, solo en dependencias de desarrollo o construcción que no acaban en el bundle. Única excepción aprobada: Verovio (LGPL), en la fase 2, cargado como módulo aparte en un Web Worker. `pnpm check:licenses` la aplica a Node.

Cada dependencia se pasa de «Prevista» a «Añadida» cuando entra en el proyecto, con su versión y la licencia comprobada en su repositorio o en el paquete.

| Dependencia                                                  | Para qué                                  | Licencia esperada                                               | Estado                                                                       |
| ------------------------------------------------------------ | ----------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| React, Vite, TypeScript                                      | Interfaz                                  | MIT, MIT, Apache-2.0                                            | Añadida: React 19.3.1 (MIT), Vite 8.4.3 (MIT), TypeScript 7.0.2 (Apache-2.0) |
| Konva y react-konva                                          | Lienzo                                    | MIT                                                             | Prevista                                                                     |
| Zustand, Immer                                               | Estado y deshacer                         | MIT                                                             | Prevista                                                                     |
| zod                                                          | Esquema del estándar y del proyecto       | MIT                                                             | Prevista                                                                     |
| spessasynth_lib y spessasynth_core                           | Síntesis                                  | Apache-2.0                                                      | Prevista                                                                     |
| MuseScore_General.sf3                                        | Sonidos                                   | MIT (partes en dominio público o CC0)                           | Prevista                                                                     |
| @tonejs/midi                                                 | MIDI                                      | MIT                                                             | Prevista                                                                     |
| svg2pdf.js, jsPDF                                            | PDF                                       | MIT                                                             | Prevista                                                                     |
| jsPsych y plugin de DataPipe                                 | Experimento                               | MIT                                                             | Prevista                                                                     |
| Vitest, Playwright                                           | Pruebas                                   | MIT, Apache-2.0                                                 | Añadida: Vitest 5.1.2 (MIT), Playwright 1.66.0 (Apache-2.0)                  |
| numpy, scipy, pandas, matplotlib                             | Análisis del experimento                  | BSD, BSD, BSD, compatible con BSD                               | Prevista                                                                     |
| pyloudnorm                                                   | Sonoridad                                 | MIT                                                             | Prevista                                                                     |
| FastAPI, Huey                                                | Servicio de análisis (fase 3)             | MIT                                                             | Prevista                                                                     |
| Demucs, Beat This!, lv-chordia, Basic Pitch, PANNs, mir_eval | Análisis de canciones (fase 3)            | Ver SPEC 6.1; pesos de lv-chordia y PANNs \[VALIDAR\]           | Prevista                                                                     |
| Verovio                                                      | Partitura (fase 2)                        | LGPL-3.0, excepción aprobada                                    | Prevista                                                                     |
| @vitejs/plugin-react                                         | Interfaz                                  | MIT                                                             | Añadida: 6.3.1                                                               |
| Biome                                                        | Lint y formato                            | MIT o Apache-2.0                                                | Añadida: 2.6.11                                                              |
| pyright                                                      | Tipos de Python                           | MIT                                                             | Añadida: 1.1.414                                                             |
| pytest, ruff                                                 | Pruebas y lint de Python                  | MIT, MIT                                                        | Añadida: pytest 9.2.0, ruff 0.17.7                                           |
| iniconfig, pluggy, packaging, pygments, colorama             | Dependencias de pytest                    | MIT, MIT, Apache-2.0 o BSD-2-Clause, BSD-2-Clause, BSD-3-Clause | Añadida                                                                      |
| uv_build                                                     | Construcción de los paquetes Python       | MIT o Apache-2.0                                                | Añadida: solo en construcción                                                |
| lightningcss                                                 | Dependencia de Vite 8 (solo construcción) | MPL-2.0                                                         | Añadida: permitida por la regla de MPL; no va al bundle                      |

## Avisos que hay que conservar

- **MuseScore_General:** al descargar la SoundFont, copiar aquí el contenido de `MuseScore_General_License.md`.
