# Licencias de terceros

Regla del proyecto (ADR 0001): permitidas en todo, MIT, BSD, Apache-2.0, ISC, 0BSD, BlueOak-1.0.0, CC0 y Python-2.0; CC-BY-4.0, solo para datos; MPL-2.0, solo en dependencias de desarrollo o construcción que no acaban en el bundle. Única excepción aprobada: Verovio (LGPL), en la fase 2, cargado como módulo aparte en un Web Worker. `pnpm check:licenses` la aplica a Node.

Cada dependencia se pasa de «Prevista» a «Añadida» cuando entra en el proyecto, con su versión y la licencia comprobada en su repositorio o en el paquete.

| Dependencia                                                  | Para qué                                  | Licencia esperada                                               | Estado                                                                       |
| ------------------------------------------------------------ | ----------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| React, Vite, TypeScript                                      | Interfaz                                  | MIT, MIT, Apache-2.0                                            | Añadida: React 19.3.1 (MIT), Vite 8.4.3 (MIT), TypeScript 7.0.2 (Apache-2.0) |
| Konva y react-konva                                          | Lienzo                                    | MIT                                                             | Prevista                                                                     |
| Zustand, Immer                                               | Estado y deshacer                         | MIT                                                             | Prevista                                                                     |
| zod | Esquema del estándar y del proyecto | MIT | Añadida: 4.6.7 (MIT, sin dependencias) |
| spessasynth_lib y spessasynth_core | Síntesis | Apache-2.0 | Añadida: spessasynth_lib 4.4.13 y spessasynth_core 4.4.16 (Apache-2.0) |
| MuseScore_General.sf3 | Sonidos | MIT (partes en dominio público o CC0) | Añadida: versión 0.2 (MIT, aviso abajo). No va a git: la baja `pnpm soundfont`, que comprueba su SHA-256 (`apps/web/soundfont.sha256`) |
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
| yaml | Lectura del estándar en YAML | ISC | Añadida: 2.9.1 (ISC, sin dependencias) |
| fflate | Dependencia de spessasynth_core (XMF) | MIT | Añadida: 0.8.3 (MIT) |
| stb-vorbis | Dependencia de spessasynth_core (muestras Vorbis de SF3) | Apache-2.0 | Añadida: 0.0.8 (Apache-2.0, comprobada en su LICENSE) |

## Avisos que hay que conservar

### MuseScore_General.sf3

Copia literal de `MuseScore_General_License.md`, el aviso que acompaña a la SoundFont (bajado de `https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/`):

````text
# MuseScore_General.sf2
---

Current version: 0.2  13th May 2020

This is a scaled-down version of **MuseScore_General-HQ.sf2** that replaces some of the larger instruments to save memory and CPU on older PCs. This SoundFont is currently a work-in-progress. Detailed information on presets and sample sources used can be found in "MuseScore_General_Sample_Sources.csv". All instruments without attribution are still using samples from FluidR3Mono.

FluidR3 (original version) by Frank Wen Copyright (c) 2000-02

Mono conversion (FluidR3Mono) by Michael Cowgill Copyright (c) 2014-17

Adaptation for MuseScore_General.sf2 by S. Christian Collins Copyright (c) 2018-19

Temple Blocks instrument provided by Ethan Winer Copyright (c) 2002

Drumline Cymbals provided by Michael Schorsch Copyright (c) 2016

MuseScore_General.sf2 is shared under the MIT license as described in COPYING, as was FluidR3Mono and FluidR3 before it.

The COPYING and README files from the original FluidR3GM file are now displayed here for reference.

The acknowledgements and copyright notices above must be included in any derivative work.


README
---

Fluid (R3) SoundFont

Copyright (c) 2000-2002, 2008 Frank Wen <getfrank@gmail.com>

I hereby release Fluid under the MIT license, as described in COPYING.


Thanks to Toby Smithe for helping to get Fluid included in Ubuntu.

This package, of course, is the original Release 3 of Fluid.  


Fluid was constructed in part from samples found in the public domain that I
edited/cleaned/remixed/programmed and largely from recordings of my own and
in conjunction with the people below who helped along the way:

Suren M. Seron
Scott Hanan
Steve Aupperle
Chris Gillman
Alex Taubr
Chris Prola
Andrew Klenk
Winfried Hubbe 
Dylan
Tim
Gort
Uros Katic 
Ethan Winer (http://www.ethanwiner.com) 


It's obviously been a few years since the project, but its nice to see that
people are still enjoying my work and getting good use out of it.  As always,
I'd like to hear some work done with Fluid so email me, or just email me to
say hello and tell me what is going on in the computer musician world.
Who knows, maybe I'll kick start this project again? ;)


COPYING
---

Mono version:  Copyright (c) 2014-16 Michael Cowgill 
Copyright (c) 2000-2002, 2008 Frank Wen <getfrank@gmail.com>

Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.
````
