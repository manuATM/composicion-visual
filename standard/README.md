# El estándar en datos

El estándar dice qué rasgo visual da qué rasgo musical. Vive aquí, en YAML, y el código solo lo lee: ninguna correspondencia va escrita a mano en el motor.

| Archivo | Qué es |
| --- | --- |
| `v0.yaml` | El estándar v0 (`core` 0.1.0), con 16 reglas (15 activas) y sus parámetros |
| `shuffled.yaml` | El mapeo barajado del experimento: hereda de v0 y cambia las parejas |
| `golden/` | Casos dorados: diseños pequeños y la música que deben dar |

## Cómo se lee una regla

| Campo | Significado |
| --- | --- |
| `id` | Nombre estable; cada nota guarda los ids de las reglas que la produjeron (el «por qué») |
| `layer` | `structural` fija notas y ritmo; `expressive` fija el carácter |
| `visual` | Rasgo visual que lee; la lista está en el bloque `features` |
| `musical` | Rasgo musical que produce (uno o varios) |
| `direction` | `both` si sirve en los dos sentidos; `design_to_music` si solo de diseño a música |
| `level` | A, B o C, como en SPEC 3.1 |
| `sources` | DOIs de los estudios en que se apoya |
| `enabled` | Opcional; `false` deja la regla documentada pero el motor no la aplica (hoy, `timbre.texture`) |
| `fn` | La función y sus parámetros |
| `tests` | Casos dorados que la comprueban |

La primera fila de la tabla de SPEC 3.2 (posición horizontal y anchura) son dos reglas aquí, `time.onset` y `time.duration`, para que el mapeo barajado pueda separarlas. Por eso hay 16 reglas y no 15.

## Tipos de función

| Tipo | Qué hace |
| --- | --- |
| `grid` | Valor de 0 a 1 por `scale_beats`, ajustado a la rejilla |
| `span` | Igual que `grid`, con una duración mínima |
| `scale_quantize` | Altura = centro del papel de la voz + 30 · (y − 0,5); después escala y registro |
| `dbscan` | Agrupa elementos en voces con los parámetros del bloque `grouping` |
| `map` | Tabla de valores |
| `hue_relation` | Distancia de tono a la base: cerca, media o lejos, cada una con su función armónica |
| `linear_z` | Suma con pesos de los z de L\*, a\*, b\* y C\* de la paleta |
| `bins` | Cortes en un valor de 0 a 1 |
| `shift` | Desplaza otro rasgo antes de usarlo (la calidez mueve la angulosidad) |
| `steps` | Escalones de dinámica por cada duplicación del área |
| `midi_cc` | Controladores MIDI |
| `text` | Acentos y palabras de tempo |
| `emergent` | No tiene código: sale de otras reglas. Está para documentarla y probarla |
| `rank_remap` | Solo en el barajado (abajo) |

## Orden de aplicación

Sigue SPEC 8.1 y 8.3:

1. Paleta: valencia y energía dan modo, tempo, dinámica general y patrón de los acordes de zona.
2. Voces (`voice.grouping`) y su papel por altura.
3. Notas: inicio, duración y altura.
4. Familia de timbre por voz e instrumento según el conjunto.
5. Armonía: zonas y armonización automática.
6. Expresión: dinámica por tamaño, articulación por líneas, textura y acentos.
7. Remapeos por rango, solo en el barajado.
8. Correcciones del bloque `correction`, siempre las últimas.

Si dos reglas chocan, manda lo fijado a mano, después lo estructural (A antes que C), después lo expresivo (B antes que C) y al final la corrección musical, que nunca mueve algo bloqueado.

## Cómo funciona el barajado

`shuffled.yaml` declara `extends: core@0.1.0` y una lista de `overrides`.

- Un override sustituye los campos que nombra. Dentro de `fn`, cada clave se sustituye entera: los `weights` nuevos no se mezclan con los viejos.
- `rank_remap` calcula primero los valores como en v0 y luego los reparte según el orden del nuevo rasgo visual, con desempate por id. Así las dos músicas usan los mismos valores (las mismas alturas en cada voz, las mismas duraciones, las mismas familias) y solo cambia a qué elemento le toca cada uno. Es lo que pide SPEC 2.2: dos músicas igual de correctas en las que solo cambia el emparejamiento.
- La permutación está escrita en el archivo, así que no hace falta semilla al ejecutar: siempre da lo mismo.

Una prueba de propiedades debe comprobar que, para cualquier diseño, las alturas de cada voz y el conjunto de duraciones son los mismos en v0 y en el barajado antes de las correcciones.

## Cómo cambia el estándar

- Una regla nueva entra con nivel, fuente y al menos un caso dorado.
- Subir de nivel exige evidencia nueva; los resultados de la fase 0 pueden subir o bajar reglas.
- Cambiar una regla estructural es versión mayor. Un diseño guardado sigue sonando con su versión hasta que se migre.
- Los valores con \[VALIDAR\] se revisan con el informe de la fase 0 y quedan anotados en `CHANGELOG.md`.
