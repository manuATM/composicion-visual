# Casos dorados del estándar v0

Cada caso es un diseño pequeño en JSON (formato de SPEC 7) y la música que debe dar. El archivo lleva `status` (`provisional` hasta que el autor lo aprueba), las reglas que prueba, la descripción, lo que tiene que salir y el proyecto. La salida completa del motor está en `scores/<caso>.score.json` y se regenera con `pnpm golden:update`; lo que pide la tabla lo comprueban además las pruebas de `packages/engine/src/engine/golden.test.ts`. Claude Code los escribe en P-0.2 y el autor los aprueba escuchándolos en P-0.3: los 16 están aprobados desde el 2026-12-17. Desde ese momento, cualquier cambio que altere su salida tiene que ser a propósito y quedar en `CHANGELOG.md`.

Supuestos comunes: lienzo de 1600 × 900, 16 pulsos, tonalidad de Do, conjunto `experiment` y fondo blanco salvo que se diga otra cosa.

| # | Archivo | Diseño | Qué tiene que salir |
| --- | --- | --- | --- |
| 1 | `time_onset_duration.json` | Tres rectángulos a la misma altura, en x = 0, 0,25 y 0,5, con anchos de 1/16, 1/8 y 1/4 del lienzo | Inicios en los pulsos 0, 4 y 8; duraciones de 1, 2 y 4 pulsos |
| 2 | `time_rest_gap.json` | Dos elementos separados por un hueco de 1/8 del lienzo | Un silencio de 2 pulsos entre las dos notas |
| 3 | `pitch_vertical_ascending.json` | Ocho círculos de izquierda a derecha, cada uno más alto que el anterior | Alturas que nunca bajan, todas en Do mayor |
| 4 | `pitch_vertical_mirror.json` | Un motivo de cuatro elementos y, después, el mismo motivo reflejado en vertical | La segunda frase es la inversión de la primera (intervalos de signo contrario, con un grado de tolerancia por la escala) |
| 5 | `voice_grouping_two_clusters.json` | Un grupo de elementos arriba y otro abajo | Dos voces: melodía arriba y bajo abajo |
| 6 | `articulation_lines.json` | Dos pares de notas, uno unido por línea continua y otro por línea discontinua | El primer par ligado y el segundo picado, y cada par en la misma voz |
| 7 | `harmony_zones.json` | Paleta de tono naranja y tres zonas en los compases 1 a 3: mismo tono, tono a 60° y tono a 180°; el compás 4 sin zona | Acordes I, IV y V en los compases 1 a 3, y I en el 4 por la cadencia |
| 8a | `valence_light_yellow.json` | Paleta amarilla clara | Modo mayor |
| 8b | `valence_dark_blue.json` | Paleta azul oscura | Modo menor |
| 9a | `energy_saturated_red.json` | Paleta roja saturada | Tempo de 150 o más y dinámica general f o ff |
| 9b | `energy_pale.json` | Paleta gris azulada y clara | Tempo de 80 o menos y dinámica general p o pp |
| 9c | `energy_red_green.json` | Mitad roja y mitad verde, las dos saturadas | Energía alta (tempo de 140 o más): el C\* de la paleta es la media de los C\* |
| 10 | `timbre_round_vs_angular.json` | Una voz de círculos y otra de estrellas | Familia suave en la primera y áspera en la segunda |
| 11 | `timbre_warmth_shift.json` | Dos voces de angulosidad 0,40: una naranja y otra azul | Naranja, familia mixta (0,40 + 0,15); azul, familia suave (0,40 − 0,12) |
| 13 | `voice_grouping_octave_leap.json` | Una melodía de 8 formas del mismo color con un salto de octava en medio | Una sola voz |
| 12 | `dynamics_size.json` | Tres elementos iguales salvo el área: 1/4, 1 y 4 veces la mediana | Dinámica de −2, 0 y +2 escalones sobre la general |

Cifras de referencia para comprobar a mano, con la referencia del YAML:

- Amarillo claro (L\* 90, a\* −5, b\* 70): V = 0,51 · 2,00 + 0,49 · 2,33 ≈ 2,16, modo mayor.
- Azul oscuro (L\* 25, a\* 10, b\* −45): V ≈ −1,37, modo menor.
- Rojo saturado (L\* 53, a\* 80, b\* 67): E ≈ 2,19 y tempo ≈ 159.
- Gris azulado claro (L\* 80, a\* −2, b\* −10): E ≈ −0,88 y tempo ≈ 75.

Además de los casos dorados, en P-0.2 y P-0.5 van pruebas de propiedades:

- El mismo diseño da siempre la misma salida (100 ejecuciones).
- Toda nota está en la escala y dentro del registro de su instrumento (1.000 diseños aleatorios).
- Con el barajado, cada voz tiene las mismas alturas y el diseño las mismas duraciones que con v0, antes de las correcciones.
