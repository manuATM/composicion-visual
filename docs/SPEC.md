# Composición visual — Plan técnico completo: componer música diseñando

Dec 12, 2026 · @Manuel

El plan arranca con un experimento que pone a prueba la idea central: que un diseño que se ve bien, traducido con un estándar de correspondencias, suene bien. La app completa solo se construye si el experimento sale bien; si no, se reorienta hacia lo que la investigación sí respalda, que la imagen transmita el carácter y la emoción de la música.

## Cómo usar este documento

Este documento es la especificación completa para que una IA (Claude Code u otra) construya la app sin tener que inventar decisiones de diseño. La fase 0 (sección 2) va antes que cualquier código del producto: decide si la app se construye tal como está pensada o se reorienta.

| Marca | Qué significa | Qué hace la IA |
| --- | --- | --- |
| \[DECISIÓN\] | Elección ya tomada | Aplicarla; cambiarla solo con un ADR razonado |
| \[VALIDAR\] | Supuesto que debe revisar el autor o un músico | Implementarlo con un valor provisional en la configuración y avisar |
| \[PREGUNTAR\] | Decisión que corresponde al autor | Parar y preguntar antes de seguir |

Reglas para quien lo implemente:

1. No empieces las fases 1 a 4 hasta tener el informe del experimento y la decisión de la puerta (sección 11).
2. El estándar de correspondencias (sección 3) son datos, no código: vive en un archivo versionado y cada regla lleva su nivel de evidencia y sus fuentes.
3. La app nunca presenta como «científica» una regla de nivel C (convención de diseño). La interfaz muestra el nivel de cada regla.
4. Solo dependencias con licencia permisiva (MIT, BSD, Apache-2.0, ISC) salvo excepción marcada; cada una se apunta en THIRD\_PARTY\_LICENSES.md.
5. El modelo de partitura y el motor de audio pueden reutilizar los de NexMusic si ya existen; si no, se construyen aquí con el mismo diseño (sección 7).
6. El código sigue el estilo del autor descrito en la sección 13.

Para empezar con Claude Code, usa el kit de inicio: trae este documento como `docs/SPEC.md`, `CLAUDE.md`, `PROMPTS.md`, el estándar en YAML y los materiales del experimento. La guía `EMPEZAR-HOY.md` explica los pasos; el primer mensaje para Claude Code es este:

```text
Lee CLAUDE.md y docs/SPEC.md enteros. Después ejecuta el prompt P-0.0 de PROMPTS.md: propón
el plan, espera mi aprobación y no pases a P-0.1 hasta que las pruebas estén en verde y hayamos
hecho commit.
```

## 1. Visión e hipótesis

La app convierte una obra instrumental en un proyecto de diseño gráfico editable en el que cada elemento suena: cambiar un color, una forma o una posición cambia la música. Su hipótesis central (H1) es que, con un estándar de correspondencias bien construido, un diseño que se ve bien produce música que suena bien; hoy no está demostrada.

### 1.1 Qué hace

- Analiza una obra instrumental: tonalidad, tempo, compás, acordes, secciones, melodía, dinámica e instrumentos.
- La traduce a un diseño con el estándar de la sección 3: color, forma, textura, tipografía, posición, líneas y espacio.
- Abre el diseño en un editor tipo Canva donde cada elemento lleva propiedades musicales y se escucha al momento.
- Permite empezar desde un lienzo vacío: componer diseñando.
- Exporta el diseño (PNG, SVG, PDF) y la música (audio, MIDI, MusicXML).

### 1.2 Qué dice la investigación

| Hallazgo | Fuente | Qué implica para la app |
| --- | --- | --- |
| Con música rápida o en mayor, la gente elige colores claros, saturados y amarillos; con lenta o en menor, oscuros, apagados y azulados. Salió casi igual en EE. UU. y México (97 personas, 18 fragmentos clásicos). | [Palmer 2013](https://doi.org/10.1073/pnas.1212562110) | Hay correspondencias compartidas que pueden fundamentar el estándar |
| Lo que transmiten la música y los colores elegidos coincide mucho: correlaciones emocionales de 0,89 a 0,99. | [Palmer 2013](https://doi.org/10.1073/pnas.1212562110) | La emoción es el puente más sólido entre imagen y sonido |
| Con 34 géneros, la energía de la música va con saturación y rojo, y su valencia (alegre o triste) con claridad y amarillo. | [Whiteford 2018](https://doi.org/10.1177/2041669518808535) | El puente emocional no se limita a la música clásica |
| El gusto por una música y el gusto por los colores elegidos para ella solo se relacionaron débilmente (rs = 0,41; no significativo tras la corrección de Bonferroni). | [Whiteford 2018](https://doi.org/10.1177/2041669518808535) | H1 no se puede dar por hecha: hay que probarla (sección 2) |
| Los sonidos agudos se asocian de forma constante con objetos pequeños, brillantes y situados arriba. | [Spence 2011](https://doi.org/10.3758/s13414-010-0073-7) (no leído entero) | La altura en el lienzo y el tamaño pueden codificar la altura de las notas |
| Los principios de agrupación de la Gestalt (proximidad, semejanza, continuidad) también organizan lo que oímos. | [Bregman 1990](https://doi.org/10.7551/mitpress/1486.001.0001) (no leído entero) | Un grupo visual puede convertirse en una voz o una frase |

Límites: casi toda la evidencia viene de oyentes occidentales; Palmer 2013 solo usó música clásica y Whiteford 2018, un fragmento por género. Lo que hace buena una música (tensión y resolución, conducción de voces, forma) ocurre en el tiempo y no tiene equivalente directo en una imagen fija: la app tiene que construirlo a propósito (sección 8).

### 1.3 Qué existe ya

| Proyecto | Qué hace | Qué aporta esta app |
| --- | --- | --- |
| UPIC de Xenakis ([Marino 1993](https://doi.org/10.2307/833053), no leído entero) | Componer dibujando en una tableta gráfica | Un estándar basado en evidencia y el análisis de obras existentes |
| Hyperscore, del MIT ([Farbood 2004](https://doi.org/10.1109/mcg.2004.1255809), no leído entero) | Principiantes componen con líneas de colores | Un editor de diseño completo y la traducción en los dos sentidos |

Lo nuevo es la combinación: una obra existente convertida en diseño editable, un editor de diseño de verdad y un estándar cuyas reglas declaran su nivel de evidencia.

### 1.4 Para quién

- Músicos que quieren otra vía para componer, empezando por el autor.
- Diseñadores sin formación musical que quieren que sus diseños suenen.
- Docencia: ver la estructura de una obra de un vistazo.

&#91;VALIDAR\] Público principal, y si la app es de uso personal o un producto.

## 2. Fase 0 — El experimento

En 4 semanas y sin coste, 40 personas puntúan 60 diseños y la música que sale de ellos con el estándar y con un mapeo barajado. El resultado decide qué app se construye (2.5 y sección 11).

### 2.1 Hipótesis

| Hipótesis | Prueba | Se cumple si |
| --- | --- | --- |
| H1. La belleza visual de un diseño predice la calidad musical de lo que suena con el estándar | Spearman entre medias por diseño, con IC del 95 % por bootstrap | ρ ≥ 0,30 y p < 0,05 (bilateral) |
| H2. El estándar importa: esa relación es mayor que con un mapeo barajado | t de Williams sobre las dos correlaciones, que comparten la belleza visual (unilateral) | p < 0,05 |
| H3. Con el estándar, imagen y música encajan mejor que con el mapeo barajado | Wilcoxon de rangos con signo por participante | p < 0,05 |

H3 es el control: si ni siquiera el encaje mejora con el estándar, el estándar v0 está mal hecho y H1 no se puede interpretar.

### 2.2 Diseño

- **Unidad de análisis:** el diseño (N = 60).
- **Dos traducciones:** el estándar v0 (sección 3) y un mapeo barajado. El barajado usa la misma maquinaria y las mismas reglas de corrección musical (escala, acordes, cuantización), pero permuta qué rasgo visual controla qué rasgo musical, con semilla fija. Así las dos músicas son igual de correctas y solo cambia el emparejamiento.
- **Estímulos:** 60 diseños 16:9 hechos con una biblioteca limitada (formas redondas y angulosas, líneas, texturas, bloques de texto y paleta de color). 30 los hacen 3 personas, 10 cada una, en el lienzo de la fase 0 con el sonido apagado (modo estudio), con un abanico de calidad que incluye algunos descuidados a propósito; los otros 30 los genera un script que varía equilibrio, armonía de la paleta, densidad y alineación. Cada diseño produce un fragmento de 12 s en cada traducción, con el mismo banco de sonidos y la sonoridad igualada a −23 LUFS.
- **Participantes:** 40 adultos \[DECISIÓN\], por ejemplo de la banda y su entorno, con formación musical variada, que se registra.
- **Duración:** unos 30 minutos online \[VALIDAR\] tras el piloto.

Procedimiento:

1. Consentimiento, rango de edad, años de formación musical, si cuesta distinguir colores y si se usan auriculares.
2. Bloque de música: 60 fragmentos sin imagen, puntuados de 1 a 7 («¿Cuánto te gusta cómo suena?»). Cada persona oye 30 en estándar y 30 en barajado, de diseños distintos, con dos listas contrapesadas. Así cada fragmento recibe 20 puntuaciones por traducción.
3. Bloque visual: los 60 diseños en silencio, puntuados de 1 a 7 («¿Cuánto te gusta visualmente?»).
4. Bloque de encaje: 12 diseños al azar, cada uno con sus dos músicas en orden aleatorio, puntuados de 1 a 7 («¿Cuánto encajan esta imagen y esta música?»).
5. Dos preguntas de control de atención repartidas por la sesión.

La música va antes que la imagen para que nadie asocie lo que oye con un diseño que ya ha visto.

### 2.3 Tamaño de muestra

Con 60 diseños, H1 tiene una potencia de 0,89 si la correlación real es 0,4 y de 0,63 si es 0,3.

| Diseños | Potencia si ρ = 0,3 | Si ρ = 0,4 | Si ρ = 0,5 |
| --- | --- | --- | --- |
| 30 | 0,34 | 0,59 | 0,80 |
| 48 | 0,55 | 0,80 | 0,95 |
| 60 | 0,63 | 0,89 | 0,98 |
| 85 | 0,79 | 0,97 | 1,00 |

Simulación de 4.000 repeticiones de la prueba de Spearman bilateral con α = 0,05.

- **H2 tiene menos potencia.** Con 60 diseños detecta bien una diferencia grande (0,5 frente a 0,1: potencia 0,87) y regular una moderada (0,4 frente a 0,1: 0,65). Supuesto de planificación: las dos músicas de un mismo diseño correlacionan 0,3.
- **20 puntuaciones por fragmento es el mínimo.** Si la coincidencia entre dos personas cualesquiera (ICC individual) está entre 0,15 y 0,25, la media de 20 tiene una fiabilidad de 0,78 a 0,87. Con fiabilidad 0,80 en las dos medidas, una correlación real de 0,45 se observa como 0,36.

### 2.4 Análisis

- Medias por diseño y fiabilidad ICC(2,k) de cada medida.
- H1: Spearman con IC del 95 % por bootstrap (10.000 remuestreos de diseños).
- H2: t de Williams, descrita en [Steiger 1980](https://doi.org/10.1037/0033-2909.87.2.245) (no leído entero), sobre las correlaciones de Spearman, más el IC bootstrap de la diferencia.
- H3: Wilcoxon sobre el encaje medio de cada participante (estándar menos barajado).
- Exploratorio, sin peso en la decisión: qué rasgos visuales predicen la calidad musical y si influye la formación musical.
- Exclusiones: quien falle un control de atención o termine en menos de la mitad del tiempo mediano.
- Preregistro en OSF antes de recoger datos: hipótesis, criterios, análisis y exclusiones.

### 2.5 Decisión

| Resultado | Ruta | Qué se construye |
| --- | --- | --- |
| H1 y H2 | A. Componer diseñando | La app completa tal como está pensada |
| H3, pero no H1 o no H2 | B. El diseño marca el carácter | La app, con el motor garantizando la corrección musical y el diseño controlando emoción, energía y timbre; el mensaje del producto cambia |
| Ni H3 | C. Revisar | Una iteración del estándar (v0.2) y un segundo experimento; si vuelve a fallar, queda como herramienta artística |

### 2.6 Herramientas, ética y calendario

- **Experimento:** [jsPsych](https://www.jspsych.org) (licencia MIT) en GitHub Pages, con sus plugins de audio e imagen con escala. Los datos van a OSF con [DataPipe](https://pipe.jspsych.org), gratuito.
- **Ética:** solo mayores de edad \[DECISIÓN\], consentimiento informado, datos anónimos sin nombre ni correo y proyecto de OSF privado hasta terminar el análisis.
- **Coste:** 0 €.

| Semana | Trabajo |
| --- | --- |
| 1 | Motor v0 y lienzo sencillo con modo estudio (sin sonido), hechos con Claude Code |
| 2 | Mapeo barajado, los 60 diseños, audio de los 120 fragmentos, experimento en jsPsych, piloto con 3 personas y preregistro |
| 3 | Recogida de datos con 40 participantes; mientras, trabajo que no depende del resultado |
| 4 | Análisis, informe y decisión de la puerta |

Entregables: `docs/fase0-informe.md` con las cifras, un gráfico de dispersión belleza–calidad y la decisión; los datos anonimizados y el código del análisis.

## 3. El estándar de correspondencias

El estándar es la tabla que dice qué rasgo visual corresponde a qué rasgo musical, con qué fórmula y con cuánta evidencia. Tiene dos capas: la estructural fija las notas y funciona en los dos sentidos; la expresiva fija el carácter y es la que se apoya en la investigación.

### 3.1 Niveles de evidencia

| Nivel | Significado | Cómo lo muestra la app |
| --- | --- | --- |
| A | Varios estudios con métodos distintos coinciden | «Respaldado por la investigación» |
| B | Uno o dos estudios, u oyentes y estímulos limitados | «Indicio científico» |
| C | Convención de diseño o hipótesis propia, elegida por coherencia | «Convención» |

### 3.2 Correspondencias v0

| Rasgo visual | Rasgo musical | Capa | Nivel | Fuente |
| --- | --- | --- | --- | --- |
| Posición horizontal y anchura | Momento de inicio y duración | Estructural | C | Convención de la partitura y del piano roll |
| Posición vertical | Altura de la nota, ajustada a la escala | Estructural | A | [Evans 2011](https://doi.org/10.1167/10.1.6); [Parise 2014](https://doi.org/10.1073/pnas.1322705111) |
| Hueco horizontal entre elementos | Silencio | Estructural | C | Convención |
| Grupo por cercanía, parecido o unión con líneas | Voz o frase | Estructural | B | [Bregman 1990](https://doi.org/10.7551/mitpress/1486.001.0001) (no leído entero); aplicarlo así es decisión de diseño |
| Línea continua o discontinua entre elementos | Ligado o picado | Estructural | C | Convención |
| Zonas de color de fondo, análogas o complementarias al tono base | Función armónica: reposo o tensión | Estructural | C | Convención elegida para que la armonía de color siga a la armonía musical |
| Motivo visual repetido o reflejado | Frase repetida o invertida | Estructural | C | Convención |
| Claridad y amarillo de la paleta | Valencia: modo mayor o menor | Expresiva | B | [Palmer 2013](https://doi.org/10.1073/pnas.1212562110); [Whiteford 2018](https://doi.org/10.1177/2041669518808535) |
| Saturación, rojo y oscuridad de la paleta | Energía: tempo, dinámica general y actividad rítmica | Expresiva | B | [Whiteford 2018](https://doi.org/10.1177/2041669518808535); [Palmer 2013](https://doi.org/10.1073/pnas.1212562110) |
| Forma angulosa o redondeada | Timbre áspero o suave (instrumento) | Expresiva | B | [Adeli 2014](https://doi.org/10.3389/fnhum.2014.00352); réplica de [Gurman 2021](https://doi.org/10.1163/22134808-bja10067) (no leído entero) |
| Color cálido o frío del elemento | Refuerzo del timbre: cálido, áspero; frío, suave | Expresiva | B, débil | [Adeli 2014](https://doi.org/10.3389/fnhum.2014.00352) |
| Tamaño del elemento | Dinámica: más grande, más fuerte | Expresiva | C | Relacionado: el volumen se asocia a la prominencia visual, [Anikin 2018](https://doi.org/10.3758/s13414-018-01639-7) (no leído entero) |
| Densidad de elementos | Densidad rítmica y número de voces | Expresiva | C | Hipótesis propia |
| Textura visual: grano, rugosidad y regularidad | Rugosidad del timbre y disonancia | Expresiva | C | Hipótesis de Giannakis (2006), citada en [Adeli 2014](https://doi.org/10.3389/fnhum.2014.00352) |
| Tipografía: peso, forma de la letra y texto | Acento, carácter del timbre e indicaciones (Allegro, nombres de sección) | Expresiva | C | Convención |

Qué muestran los estudios en que se apoya:

- **Altura y posición.** En [Evans 2011](https://doi.org/10.1167/10.1.6), los tonos agudos se emparejaron de forma automática con posiciones altas (el efecto más fuerte, ηp² = 0,90), con tamaños pequeños y con rayados más finos. [Parise 2014](https://doi.org/10.1073/pnas.1322705111) explica el porqué: en los sonidos naturales, y en el filtrado del oído, las frecuencias altas vienen más de arriba.
- **Rango amplio.** [Adeli 2014](https://doi.org/10.3389/fnhum.2014.00352) no encontró relación ordenada entre altura y posición con tonos entre 100 y 250 Hz. Por eso el estándar reparte la altura en un rango de dos octavas y media, no en unas pocas notas.
- **Forma y timbre.** Con 119 personas, [Adeli 2014](https://doi.org/10.3389/fnhum.2014.00352) emparejó los timbres suaves (piano, marimba) con formas redondeadas y los ásperos (platos, gong) con formas angulosas, en todos los sonidos y muy por encima del azar. La relación con el color fue más débil.
- **Tamaño.** Las notas agudas también se asocian a tamaños pequeños, pero el estándar usa el tamaño para la dinámica \[DECISIÓN\]: la posición vertical ya lleva la altura y tiene un efecto mayor. Al convertir música en diseño, las notas agudas salen algo más pequeñas para no contradecir esa asociación.

### 3.3 Fórmulas v0

Todas las constantes viven en `standard/v0.yaml` y son \[VALIDAR\] hasta el experimento.

- **Valencia** V = 0,51·z(L\*) + 0,49·z(b\*), sobre la media CIELAB de la paleta ponderada por área. Los pesos son proporcionales a las correlaciones de valencia con claridad (0,484) y amarillo (0,466) en Whiteford 2018. z tipifica frente a la paleta de referencia del estándar.
- **Energía** E = 0,36·z(C\*) + 0,37·z(a\*) − 0,27·z(L\*), proporcional a sus correlaciones con saturación (0,720), rojo (0,755) y oscuridad (0,549) en el mismo estudio.
- **Modo:** mayor si V > 0,1; menor si V < −0,1; entre medias decide el análisis o el usuario.
- **Tempo:** 110 + 50·tanh(E) pulsos por minuto, entre 60 y 160.
- **Dinámica general:** de pp a ff en seis escalones según tanh(E); el tamaño de cada elemento la sube o baja hasta dos escalones frente al tamaño mediano.
- **Altura:** la posición vertical normalizada (0 abajo, 1 arriba) se lleva a 30 semitonos por voz y se ajusta a la escala del modo.
- **Tiempo:** la posición horizontal cae en una rejilla de semicorcheas; la anchura da la duración, como mínimo una semicorchea.
- **Timbre:** la angulosidad α (curvatura media del contorno, de 0 a 1) elige entre tres familias: suave (flauta, clarinete, marimba, piano, trompa), mixta (saxo, violonchelo, guitarra, bombardino) y áspera (trompeta, trombón, platos, caja). \[VALIDAR\] el reparto con músicos.

### 3.4 Formato

Cada regla declara capa, sentido, nivel, fuentes por DOI, función y pruebas. Un diseño guarda la versión del estándar con la que se creó.

```yaml
version: 0.1.0
rules:
  - id: pitch.vertical
    layer: structural
    visual: element.center_y          # 0 abajo, 1 arriba
    musical: note.pitch
    direction: both
    level: A
    sources: ["10.1167/10.1.6", "10.1073/pnas.1322705111"]
    fn: { type: scale_quantize, range_semitones: 30 }
    tests: ["golden/pitch_vertical_*.json"]
  - id: character.valence
    layer: expressive
    visual: palette.lab                # media ponderada por área
    musical: piece.mode
    direction: both
    level: B
    sources: ["10.1073/pnas.1212562110", "10.1177/2041669518808535"]
    fn: { type: linear_z, weights: { L: 0.51, b: 0.49 }, thresholds: [-0.1, 0.1] }
  - id: timbre.angularity
    layer: expressive
    visual: element.angularity         # 0 redondo, 1 anguloso
    musical: voice.instrument_family
    direction: both
    level: B
    sources: ["10.3389/fnhum.2014.00352", "10.1163/22134808-bja10067"]
    fn: { type: bins, edges: [0.33, 0.66], classes: [soft, mixed, harsh] }
```

### 3.5 Cómo crece

- Una regla nueva entra con nivel, fuente y al menos una pareja dorada diseño–música como prueba.
- Subir una regla de nivel exige evidencia nueva. Los resultados de la fase 0 pueden subir o bajar reglas.
- Cambiar una regla estructural es una versión mayor: los diseños guardados siguen sonando con su versión hasta que el usuario los migre.

## 4. Requisitos

La prioridad sigue MoSCoW (M = imprescindible, S = debería, C = podría) y la fase remite a la sección 11.

### 4.1 Funcionales

| ID | Requisito | Prioridad | Fase |
| --- | --- | --- | --- |
| RF-SN-01 | Convertir el diseño en música con corrección garantizada (escala, acordes, rejilla rítmica) | M | 1 |
| RF-SN-02 | Elegir el conjunto instrumental: piano, banda, cuarteto o conjunto libre | S | 1 |
| RF-SN-03 | Ver la partitura que sale del diseño | S | 2 |
| RF-ST-01 | Consultar el estándar completo con niveles de evidencia y fuentes | M | 1 |
| RF-ST-02 | Crear estándares personales a partir de una copia, marcados como tales | C | 4 |
| RF-ED-01 | Lienzo con formas, líneas, texto, imágenes, texturas y zonas de fondo | M | 2 |
| RF-ED-02 | Cada elemento muestra y edita a la vez sus propiedades visuales y musicales | M | 2 |
| RF-ED-03 | Escuchar al momento cualquier cambio, la selección o el diseño entero | M | 2 |
| RF-ED-04 | Capas, agrupar, alinear, distribuir, deshacer y rehacer | M | 2 |
| RF-ED-05 | Plantillas y paletas, cada una con su carácter musical | S | 2 |
| RF-ED-06 | Ver el nivel de evidencia de cada correspondencia al pasar sobre ella | M | 2 |
| RF-ED-07 | Modo diseñador (solo lienzo) y modo músico (lienzo y partitura) | S | 2 |
| RF-EX-01 | Exportar el diseño en PNG, SVG y PDF | M | 2 |
| RF-EX-02 | Exportar la música en WAV, MIDI y MusicXML | M | 2 |
| RF-EX-03 | Guardar y abrir proyectos con el diseño, el análisis y la versión del estándar | M | 2 |
| RF-AN-01 | Subir una obra instrumental (WAV, MP3, FLAC o M4A; hasta 10 minutos) | M | 3 |
| RF-AN-02 | Detectar tempo, pulsos, compás y secciones | M | 3 |
| RF-AN-03 | Detectar tonalidad, modo y acordes | M | 3 |
| RF-AN-04 | Separar instrumentos y transcribir la melodía principal y el bajo | S | 3 |
| RF-AN-05 | Estimar la energía y la valencia de cada sección | M | 3 |
| RF-AN-06 | Mostrar la confianza de cada dato y corregirlo antes de convertir | M | 3 |
| RF-CV-01 | Convertir el análisis en un diseño con el estándar | M | 3 |
| RF-CV-02 | Elegir el formato del lienzo: 16:9, A4, cuadrado o póster | S | 3 |
| RF-CV-03 | Elegir el detalle: solo carácter, carácter y estructura, o todas las notas | S | 3 |

### 4.2 No funcionales

| ID | Requisito |
| --- | --- |
| RNF-01 | Un cambio en el lienzo suena en menos de 150 ms: la síntesis corre en el navegador |
| RNF-02 | El análisis de una obra de 4 minutos tarda menos de 4 minutos en CPU, en el ordenador del usuario |
| RNF-03 | El mismo diseño con la misma versión del estándar da siempre la misma música (semillas fijas) |
| RNF-04 | Ir de música a diseño y volver conserva notas, ritmo y armonía de la capa estructural |
| RNF-05 | Los audios se procesan en local y nada sale del equipo sin permiso |
| RNF-06 | Editar en escritorio y tableta; en el móvil, ver, escuchar y hacer retoques sencillos \[DECISIÓN\] |
| RNF-07 | El significado musical nunca depende solo del color: forma, posición o texto lo repiten; contraste AA |
| RNF-08 | Solo licencias permisivas (sección 10) |

## 5. Arquitectura

Todo lo interactivo corre en el navegador; el servicio Python local solo entra para convertir una canción (fase 3). El motor de traducción es la única pieza que conoce el estándar.

```mermaid
flowchart LR
  song[Canción instrumental] --> svc
  subgraph svc[Servicio de análisis · Python local]
    st[Separación: Demucs<br/>Pulso: Beat This!<br/>Acordes: lv-chordia<br/>Notas: Basic Pitch<br/>Instrumentos: PANNs<br/>Tonalidad y secciones<br/>Energía y valencia] --> ar[AnalysisResult]
  end
  subgraph pwa[Navegador · PWA]
    std[Estándar<br/>standard/v0.yaml] --> eng[Motor de traducción<br/>designToScore · analysisToDesign]
    eng <--> cv[Lienzo e inspector<br/>Konva, doble cara]
    eng --> sc[Partitura<br/>score-core] --> au[Audio<br/>SpessaSynth en AudioWorklet]
    cv --> ex[Exportación<br/>PNG, SVG, PDF, WAV, MIDI, MusicXML]
  end
  ar --> eng
```

El motor recibe un análisis o un diseño, aplica el estándar y entrega la partitura que suena y se exporta.

### 5.1 Repositorio

```text
composicion-visual/
├── CLAUDE.md
├── PROMPTS.md
├── THIRD_PARTY_LICENSES.md
├── docs/            # SPEC.md, ARCHITECTURE.md, adr/, dead-ends.md, fase0-informe.md
├── standard/        # v0.yaml, shuffled.yaml y golden/
├── experiment/      # jsPsych, estímulos y análisis de la fase 0
├── apps/
│   └── web/         # editor PWA
├── packages/
│   ├── engine/      # designToScore y analysisToDesign
│   ├── score-core/  # modelo de partitura (de NexMusic)
│   └── audio/       # SpessaSynth
└── services/
    └── analysis/    # FastAPI y etapas de la sección 6
```

### 5.2 API del servicio de análisis

| Método | Ruta | Qué hace |
| --- | --- | --- |
| POST | /analyses | Sube un audio, crea un trabajo y devuelve su id |
| GET | /analyses/{id}/events | Progreso por etapas (SSE) |
| GET | /analyses/{id} | El `AnalysisResult` cuando termina |
| DELETE | /analyses/{id} | Borra el audio y el resultado |

El servicio solo escucha en el propio equipo; desde el móvil se entra por Tailscale Serve con HTTPS, como en NexMusic.

## 6. Motor de análisis de canciones

El análisis corre en el ordenador del usuario, en un servicio Python local como el de NexMusic, y entrega un `AnalysisResult` con la confianza de cada dato. Sacar todas las notas de todos los instrumentos de cualquier obra no es realista hoy, así que el diseño se apoya en lo que se detecta bien y deja corregir el resto antes de convertir.

### 6.1 Etapas

| Etapa | Qué saca | Herramienta \[DECISIÓN\] | Licencia | Notas |
| --- | --- | --- | --- | --- |
| 1. Ingesta | WAV a 44,1 kHz con sonoridad normalizada | ffmpeg y pyloudnorm | Binario de ffmpeg aparte; pyloudnorm MIT | Convertir MP3 a WAV antes de analizar: el decodificador puede desplazar el audio 20–40 ms |
| 2. Separación | Batería, bajo, solista y resto | [Demucs](https://github.com/facebookresearch/demucs) v4 (`htdemucs`) | MIT | Archivado desde el 1 de enero de 2025; se fija la versión. El fork de su autor solo recibe arreglos importantes |
| 3. Pulso y compás | Pulsos y primeras partes de compás; el tempo sale de sus intervalos | [Beat This!](https://github.com/CPJKU/beat_this) | MIT, código y pesos | Funciona en CPU; madmom es opcional y no se usa |
| 4. Secciones | Límites y etiquetas (intro, estrofa, estribillo…) | [All-In-One](https://github.com/mir-aidj/all-in-one) o segmentación propia por autosimilitud | MIT | All-In-One depende de madmom, NATTEN y Demucs; decidir con un ADR tras probar la instalación. La propia etiqueta A, B, C |
| 5. Acordes | Acordes con sus tiempos, unos 170 tipos | [lv-chordia](https://pypi.org/project/lv-chordia/) (Jiang y otros, ISMIR 2019) | MIT; los pesos vienen sin licencia aparte \[VALIDAR\] | De 2 a 5 veces el tiempo real en CPU |
| 6. Tonalidad y modo | Global y por sección | Propia: perfiles de Krumhansl y Temperley sobre croma y acordes | — | Reutiliza la etapa equivalente de NexMusic |
| 7. Notas | Melodía principal y bajo | [Basic Pitch](https://github.com/spotify/basic-pitch) sobre las pistas separadas | Apache-2.0 | Rinde mejor con un instrumento a la vez; por eso va después de separar |
| 8. Instrumentos | Familias presentes en cada sección | [PANNs](https://github.com/qiuqiangkong/panns_inference) | MIT el código; \[VALIDAR\] la de los pesos | Etiquetas de AudioSet |
| 9. Energía y valencia | Por sección | Reglas propias: tempo, modo, sonoridad, brillo espectral y densidad de ataques | — | Aproximadas \[VALIDAR\]; se calibran con las puntuaciones de la fase 0 |
| 10. Ensamblado | `AnalysisResult` con confianza por dato | Propio | — | Cada dato guarda la herramienta y la versión que lo produjo |

### 6.2 Qué se puede esperar

- **Pulso y compás:** fiables con pulso claro; peores con rubato o compases irregulares.
- **Acordes:** buenos en tríadas y séptimas; peores con armonía de jazz muy extendida o pasajes sin acompañamiento.
- **Notas:** melodía y bajo, razonables tras separar; las voces interiores, con muchos errores. Por eso el detalle «todas las notas» (RF-CV-03) es opcional.
- **Energía y valencia:** aproximadas; sirven para el carácter, no para afirmar nada sobre la obra.

Estas expectativas son cualitativas. Las cifras reales salen de la evaluación propia.

### 6.3 Evaluación

- Conjunto propio de 20 obras instrumentales de géneros variados, con acordes, compás y secciones anotados a mano \[PREGUNTAR\] qué obras.
- Métricas con mir\_eval: aciertos de acordes ponderados por duración, F de pulsos y aciertos de límites de sección.
- Cada cambio de herramienta o versión pasa por esta evaluación antes de entrar.

### 6.4 Salida

```json
{
  "schemaVersion": 1,
  "durationSec": 214.6,
  "tempo": { "bpm": 96.0, "confidence": 0.91 },
  "beats": [0.52, 1.14, 1.77],
  "downbeats": [0.52, 3.02],
  "meter": { "beats": 4, "beatType": 4, "confidence": 0.84 },
  "key": { "tonic": "D", "mode": "minor", "confidence": 0.77 },
  "chords": [{ "start": 0.52, "end": 3.02, "label": "D:min", "confidence": 0.82 }],
  "sections": [{ "start": 0.0, "end": 18.4, "label": "intro", "energy": -0.4, "valence": -0.2 }],
  "notes": { "melody": [], "bass": [] },
  "instruments": [{ "section": 0, "family": "brass", "confidence": 0.66 }],
  "provenance": { "chords": "lv-chordia@1.1.0", "beats": "beat_this@<commit>" }
}
```

## 7. Modelo de datos

Un proyecto guarda el diseño, el análisis de origen si lo hay y la versión del estándar. La partitura se deriva siempre del diseño; si el usuario cambia una nota en la partitura, el cambio vuelve al elemento por la regla inversa.

```ts
export type Lab = { L: number; a: number; b: number };       // CIELAB: las fórmulas del estándar lo usan

export interface Project {
  id: string;
  schemaVersion: 1;
  standard: { id: string; version: string };                // p. ej. "core" 0.1.0
  canvas: Canvas;
  source?: { analysisId: string; audioSha256: string };     // si salió de una canción
  settings: { ensemble: string; tonic?: string; detail: 'character' | 'structure' | 'notes' };
  createdAt: string; updatedAt: string;
}

export interface Canvas {
  width: number; height: number;                            // 1600 x 900 en 16:9
  durationBeats: number;                                    // lo que mide el eje horizontal
  palette: { color: Lab; area: number }[];                  // carácter global
  zones: Zone[];                                            // fondos con función armónica
  elements: Element[];                                      // en orden de pintado
  groups: Group[];                                          // voces y frases
}

export interface Zone { id: string; x0: number; x1: number; color: Lab;
  role: 'auto' | 'tonic' | 'subdominant' | 'dominant' }

export type Element = ShapeEl | LineEl | TextEl | ImageEl;
interface ElBase {
  id: string; x: number; y: number; w: number; h: number; rotation: number;
  fill: Lab; stroke?: Lab; strokeWidth: number; opacity: number;
  texture?: { kind: 'grain' | 'hatch' | 'dots'; amount: number; regularity: number };
  groupId?: string;
  music: MusicBinding;
}
export interface ShapeEl extends ElBase { kind: 'shape'; path: string; angularity: number }  // 0 redondo, 1 anguloso
export interface LineEl extends ElBase { kind: 'line'; points: number[]; dash?: number[];
  connects?: [string, string] }
export interface TextEl extends ElBase { kind: 'text'; text: string; font: string; weight: number }
export interface ImageEl extends ElBase { kind: 'image'; assetId: string }  // solo aporta carácter por su paleta

export interface MusicBinding {
  derived: { onsetBeats: number; durationBeats: number; pitch?: number;   // MIDI
             velocity: number; family?: 'soft' | 'mixed' | 'harsh' };
  overrides?: Partial<MusicBinding['derived']>;   // lo que el usuario fija a mano
  locked?: boolean;                               // no cambia al regenerar
}

export interface Group { id: string; memberIds: string[]; auto: boolean;
  role: 'melody' | 'countermelody' | 'harmony' | 'bass' | 'percussion' }
```

La partitura usa el modelo `Score` de NexMusic (fracciones exactas, alturas deletreadas, procedencia por elemento) con un origen nuevo, `design`, que guarda el `elementId` o la `zoneId` de cada nota.

Invariantes que se comprueban en cada guardado:

1. El mismo proyecto con la misma versión del estándar da la misma partitura.
2. Cada nota tiene un solo origen: un elemento, o una zona si es armonía generada.
3. Los valores fijados a mano sobreviven a cualquier regeneración y los elementos bloqueados no cambian.
4. Ir de partitura a diseño y volver conserva la capa estructural (RNF-04).
5. Un elemento fuera del lienzo no suena y se avisa.

Todos los cambios son comandos con deshacer y rehacer. El archivo de proyecto `.cvz` \[DECISIÓN\] es un zip con `project.json`, `analysis.json` si lo hay, una copia del estándar usado y la carpeta `assets/`.

## 8. Motor de traducción en los dos sentidos

El motor es código puro en TypeScript, el mismo en el navegador y en las pruebas: `designToScore(project, standard)` y `analysisToDesign(analysis, standard, options)`. Primero se calcula la capa estructural y después la expresiva; las reglas de corrección musical van al final y nunca se saltan.

### 8.1 De diseño a música

1. **Carácter global.** Valencia y energía de la paleta (3.3) dan modo, tempo y dinámica general.
2. **Tonalidad.** La que elija el usuario o la del análisis de origen; si no hay, Do \[DECISIÓN\].
3. **Voces.** Primero los grupos hechos a mano. El resto se agrupa por cercanía (DBSCAN sobre x e y escaladas), parecido de forma y color, y líneas que unen elementos. El grupo más alto y prominente es la melodía; el más bajo, el bajo; los demás, contracanto o armonía.
4. **Notas.** La posición horizontal da el inicio en la rejilla de semicorcheas, la anchura la duración y la vertical la altura en la escala, dentro del registro del instrumento.
5. **Timbre.** La angulosidad, reforzada por el color cálido o frío, elige la familia; el conjunto elegido (RF-SN-02) pone el instrumento concreto.
6. **Armonía.** Cada zona de fondo marca una función: tónica, subdominante o dominante. En las zonas automáticas, la armonización por Viterbi sobre la melodía, como en NexMusic. Las notas de otras voces que chocan con el acorde en parte fuerte pasan a la nota del acorde más cercana.
7. **Expresión.** El tamaño da la dinámica de cada nota, las líneas el ligado o el picado y la textura la rugosidad del timbre (filtro y ruido).
8. **Verificación.** Rangos de cada instrumento, choques entre voces, duraciones mínimas y número máximo de notas a la vez. Sale la partitura y la lista de eventos de audio.

Cada nota guarda los identificadores de las reglas que la produjeron. El inspector los muestra como un «por qué»: «Suena en Mi porque está a esta altura (pitch.vertical, nivel A)».

### 8.2 De canción a diseño

1. **Lienzo.** El formato elegido; el eje horizontal cubre la obra o, si dura más de 60 segundos, una página por sección \[DECISIÓN\].
2. **Paleta.** La inversa de 3.3 da la valencia y la energía de cada sección, y se elige la paleta más cercana de un catálogo de paletas armónicas, para que se vea bien.
3. **Zonas.** Una por acorde o por función armónica, según el detalle elegido.
4. **Elementos.** Con detalle «carácter», formas grandes por sección (tamaño según energía, forma según el timbre dominante). Con «estructura», un elemento por frase o motivo. Con «notas», uno por nota de la melodía y del bajo.
5. **Maquetación.** Rejilla alineada con los compases, márgenes constantes, jerarquía (la melodía con más tamaño o contraste), cinco colores como máximo, sin solapes (relajación por fuerzas) y espacio en blanco en los silencios.
6. **Tipografía.** Título de la obra, nombres de sección e indicación de tempo.
7. **Ida y vuelta.** `designToScore` del diseño resultante tiene que reproducir la capa estructural del análisis; si no, se marca qué se perdió.

### 8.3 Cuando chocan las reglas

Manda, por este orden:

1. Lo que el usuario fijó o bloqueó.
2. Las reglas estructurales, de nivel A antes que C.
3. Las reglas expresivas, de nivel B antes que C.
4. La corrección musical, que se aplica siempre al final pero nunca mueve un elemento bloqueado: si hay conflicto, lo marca.

Para cumplir RNF-01, cada cambio en el lienzo solo recalcula las voces y los compases afectados.

## 9. Editor tipo Canva

El editor se parece a Canva para que un diseñador se sienta en casa, con dos diferencias: todo suena, y cada propiedad visual enseña su cara musical.

### 9.1 Pantallas

| Pantalla | Qué contiene |
| --- | --- |
| Inicio | Proyectos recientes, «Empezar en blanco», «Desde una canción» y plantillas |
| Editor | Lienzo en el centro, elementos a la izquierda, inspector a la derecha y transporte abajo |
| Análisis | Resultado de la canción con la confianza de cada dato, para corregir antes de convertir (fase 3) |
| Estándar | Todas las reglas con su nivel, sus fuentes y ejemplos que suenan |
| Exportar | Imagen (PNG, SVG, PDF) y música (WAV, MIDI, MusicXML) |

### 9.2 Inspector de doble cara

Al seleccionar un elemento, el inspector muestra dos columnas: la visual (posición, tamaño, color, forma, textura, línea y tipografía) y la musical (inicio, duración, nota, dinámica, instrumento y articulación). Entre ambas aparece la regla que las une con su nivel (A, B o C). Cambiar un lado cambia el otro, y un candado fija el valor.

### 9.3 Interacción

- Al seleccionar un elemento suena su nota; al pasar por encima, se ilumina su voz.
- Con la barra espaciadora suena el diseño y una línea vertical lo recorre de izquierda a derecha.
- Arrastrar en vertical cambia la nota por grados de la escala, con un pentagrama tenue como guía.
- La tecla M muestra la capa musical: compases y alturas sobre el lienzo, como un piano roll.
- Al pasar por una paleta se oye su carácter (modo y tempo) antes de aplicarla.
- Las plantillas son combinaciones de paleta, maquetación y conjunto instrumental con un carácter definido, como «calma», «fiesta», «marcha» o «misterio».
- Capas, agrupar, alinear y distribuir funcionan como en cualquier editor; agrupar elementos crea una voz.
- En el móvil se ve, se escucha y se cambian color y tamaño (RNF-06).

### 9.4 Atajos

| Acción | Atajo |
| --- | --- |
| Reproducir o pausar | Espacio |
| Escuchar el elemento | Clic o Intro |
| Subir o bajar un grado | ↑ / ↓ |
| Subir o bajar una octava | Mayús+↑ / Mayús+↓ |
| Mover una semicorchea en el tiempo | ← / → |
| Agrupar como voz | Ctrl+G |
| Bloquear | Ctrl+L |
| Mostrar la capa musical | M |
| Deshacer o rehacer | Ctrl+Z / Ctrl+Mayús+Z |

### 9.5 Accesibilidad

- Ninguna voz se distingue solo por el color: cada una lleva también su forma o su trazo (RNF-07).
- El catálogo de paletas incluye paletas seguras para daltonismo y un modo que simula cómo se ven.
- El inspector da siempre el nombre de la nota en texto.

## 10. Stack y licencias

Todo el stack usa licencias permisivas y se parece al de NexMusic, para poder compartir piezas: interfaz web en TypeScript y un servicio Python local para el análisis.

| Capa | Elección \[DECISIÓN\] | Licencia | Motivo |
| --- | --- | --- | --- |
| Interfaz | React, TypeScript y Vite como PWA | MIT | Igual que NexMusic |
| Lienzo | [Konva](https://konvajs.org/docs/about.html) con react-konva | MIT, sin clave de licencia | Pensado para editores de diseño, con arrastrar, transformar y exportar |
| SVG y PDF | Render SVG propio desde el modelo; PDF con svg2pdf.js y jsPDF | MIT | El SVG sale del modelo, no del lienzo, y queda limpio |
| Síntesis | [SpessaSynth](https://github.com/spessasus/SpessaSynth) con MuseScore\_General.sf3 | Apache-2.0 y MIT | Corre en AudioWorklet; es el motor de NexMusic |
| MIDI y MusicXML | @tonejs/midi y el `score-core` de NexMusic | MIT y propio | Exportación compatible con MuseScore |
| Estado | Zustand con Immer (comandos y deshacer) | MIT | Igual que NexMusic |
| Servicio local | Python 3.11, FastAPI y Huey con SQLite | MIT | Basic Pitch admite hasta Python 3.11 |
| Análisis | Demucs, Beat This!, lv-chordia, Basic Pitch, PANNs, librosa, pyloudnorm y mir\_eval | Ver sección 6 | Cada uno, la mejor opción libre de su tarea |
| Experimento | jsPsych y DataPipe en GitHub Pages, datos en OSF | MIT y gratuito | Sin servidor ni coste |
| Pruebas | Vitest, Playwright y pytest | MIT | Unidad, extremo a extremo y servicio |
| Acceso desde el móvil | Tailscale Serve con HTTPS | — | Igual que NexMusic |

Descartados:

- **tldraw.** Desde su SDK 4.0 (septiembre de 2025), usarlo en producción exige una clave de licencia, comercial o de aficionado con marca de agua ([fuente](https://tldraw.dev/faq)).
- **Polotno.** SDK de editor tipo Canva sobre Konva, pero comercial: gratis solo para productos no comerciales y desarrollo local ([fuente](https://www.npmjs.com/package/polotno)).
- **Essentia.** Licencia AGPL.
- **madmom.** Su versión de PyPI no funciona con las versiones de Python actuales; Beat This! no lo necesita.
- **autochord.** Depende del complemento VAMP NNLS-Chroma y de TensorFlow; lv-chordia es más directo.

## 11. Fases y puertas

El plan tiene cinco fases y una puerta tras la fase 0, que decide la ruta (2.5). Las duraciones suponen que Claude Code escribe casi todo el código y que el autor dedica un par de horas al día a probar, escuchar y decidir: en total, de 9 a 15 semanas \[VALIDAR\].

```mermaid
flowchart LR
  f0[Fase 0 · Experimento y puerta · 3–5 semanas] --> g{Puerta: ruta A, B o C}
  g --> f1[Fase 1 · Motor completo · 1 semana]
  f1 --> f2[Fase 2 · Editor tipo Canva · 2–4 semanas]
  f2 --> f3[Fase 3 · De canción a diseño · 2–3 semanas]
  f3 --> f4[Fase 4 · Pulido y estudio 2 · 1–2 semanas]
```

Las fases 0 a 2 dan el núcleo usable: componer diseñando y oírlo al momento. La conversión de canciones llega después porque depende del motor y es la parte técnicamente más incierta \[DECISIÓN\].

### Fase 0 — Experimento (3–5 semanas)

- T-0.0 Arranque del repositorio: monorepo, CI, firma del autor y ARCHITECTURE.md.
- T-0.1 Estándar v0 como datos, con esquema y validación.
- T-0.2 Motor v0 (designToScore) con pruebas doradas.
- T-0.3 Audio: escucha en el navegador y render a WAV sin conexión.
- T-0.4 Lienzo sencillo con modo estudio (sin sonido).
- T-0.5 Mapeo barajado, los 60 diseños y los 120 fragmentos.
- T-0.6 Experimento en jsPsych con DataPipe, piloto y preregistro.
- T-0.7 Análisis, informe y decisión de la puerta.

Salida: `docs/fase0-informe.md` con la ruta elegida.

### Fase 1 — Motor completo (1 semana)

- T-1.1 Modelo de proyecto completo, comandos y deshacer.
- T-1.2 Motor completo: todas las reglas, el «por qué» de cada nota, recálculo incremental e ida y vuelta.
- T-1.3 Audio en AudioWorklet con la latencia medida.

Salida: un diseño hecho a mano suena en menos de 150 ms y pasa la prueba de ida y vuelta.

### Fase 2 — Editor tipo Canva (2–4 semanas)

- T-2.1 Editor completo con capas, alineación, voces y atajos.
- T-2.2 Paletas y plantillas con carácter.
- T-2.3 Exportación y formato `.cvz`.
- T-2.4 Modo músico con partitura.

Salida: una persona sin formación musical hace un diseño que suena y lo exporta sin ayuda.

### Fase 3 — De canción a diseño (2–3 semanas)

- T-3.1 Servicio de análisis: ingesta, separación y pulso.
- T-3.2 Secciones, acordes y tonalidad.
- T-3.3 Notas, instrumentos y carácter.
- T-3.4 Conversión a diseño y pantalla de análisis.
- T-3.5 Evaluación con el conjunto propio.

Salida: las 20 obras del conjunto propio convertidas, con sus métricas en `docs/eval-analisis.md`.

### Fase 4 — Pulido y estudio 2 (1–2 semanas)

- T-4.1 Estándares personales.
- T-4.2 Estudio 2 y ajuste del estándar con sus datos.

Con la ruta B, el orden de las fases no cambia: cambian el peso del motor, que corrige más, y el mensaje de la app.

## 12. Calidad, riesgos y aspectos legales

El mayor riesgo es que H1 no se cumpla, y por eso el experimento va primero. Los demás se controlan con pruebas automáticas y fases con puerta.

### 12.1 Calidad

- **Pruebas doradas del estándar:** cada regla tiene parejas diseño–música que deben dar siempre lo mismo.
- **Ida y vuelta:** prueba de propiedades con partituras aleatorias que pasan a diseño y vuelven a partitura con la capa estructural intacta (RNF-04).
- **Determinismo:** instantáneas de la partitura de 20 diseños de referencia en cada versión.
- **Latencia:** prueba que mide de cambio a sonido en un portátil medio (RNF-01).
- **Análisis:** la evaluación de 6.3 antes de cambiar cualquier herramienta.
- **Estudio 2 (fase 4):** 10 personas usan el editor 30 minutos; se mide si les gusta lo que suena y si entienden la relación entre imagen y sonido.

### 12.2 Riesgos

| Riesgo | Probabilidad | Impacto | Respuesta |
| --- | --- | --- | --- |
| H1 no se cumple | Media o alta | Alto | Fase 0 antes de construir; ruta B si falla |
| El análisis falla en obras complejas | Alta | Medio | Detalle «carácter» por defecto, corrección antes de convertir y evaluación propia |
| Diseños bonitos que suenan monótonos porque la corrección musical lo aplana todo | Media | Medio | Reglas de variedad (motivos, contraste entre secciones) y estudio 2 |
| Latencia con diseños grandes | Media | Medio | Recálculo solo de lo afectado y límite de elementos por lienzo |
| Dependencias abandonadas (Demucs está archivado) | Media | Medio | Versiones fijadas e interfaz propia por etapa para cambiar de herramienta |
| Licencias de pesos sin aclarar (lv-chordia, PANNs) | Media | Medio | Revisarlas antes de distribuir la app y tener alternativa |
| Demasiado alcance para una persona | Alta | Alto | Puertas entre fases; el núcleo usable son las fases 0 a 2 |

Las probabilidades son estimaciones de planificación, no datos.

### 12.3 Aspectos legales

- **Canciones ajenas.** Analizarlas para uso personal o estudio es razonable. Publicar la música que sale de su diseño puede ser una obra derivada si conserva una melodía o una armonía reconocibles. Antes de comercializar la app, consultar con un abogado de propiedad intelectual.
- **Privacidad.** La app no sube ni comparte audios: todo se procesa en local (RNF-05).
- **Experimento.** Datos anónimos, consentimiento informado y solo mayores de edad (sección 2.6).
- **Fuentes.** El estándar cita cada estudio por DOI y resume con palabras propias.
- **Nombre.** «Composición visual» es un nombre de trabajo \[PREGUNTAR\] el nombre definitivo, y comprobar que no está registrado antes de usarlo.

## 13. CLAUDE.md y PROMPTS.md

Los archivos completos van en el kit de inicio (`composicion-visual-kit.zip`): `CLAUDE.md` con las reglas y `PROMPTS.md` con un prompt por tarea, cada uno con lo que hay que leer, lo que debe quedar hecho y cómo se comprueba. El orden de trabajo es este:

| Prompt | Qué deja hecho |
| --- | --- |
| P-0.0 | Monorepo, CI, firma del autor y ARCHITECTURE.md |
| P-0.1 | Estándar v0 cargado y validado |
| P-0.2 | designToScore v0 con pruebas doradas |
| P-0.3 | Escucha en el navegador y render a WAV |
| P-0.4 | Lienzo sencillo con modo estudio |
| P-0.5 | Mapeo barajado, 60 diseños y 120 fragmentos |
| P-0.6 | Experimento en línea con piloto |
| P-0.7 | Informe y decisión de la puerta |
| P-1.1 a P-1.3 | Motor completo, comandos y latencia |
| P-2.1 a P-2.4 | Editor, plantillas, exportación y modo músico |
| P-3.1 a P-3.5 | Análisis de canciones y conversión a diseño |
| P-4.1 y P-4.2 | Estándares personales y estudio 2 |

Cada prompt se lanza en modo plan de Claude Code (Mayús+Tab hasta ver «plan mode on») para revisar el enfoque antes de que toque archivos, y termina con las pruebas en verde y un commit.

## 14. Referencias

Consultadas el 12 de diciembre de 2026. «(no leído entero)» marca los trabajos de los que solo se leyó el resumen o la ficha. Los demás se leyeron a través de un resumen automático de su texto completo, no del texto en sí: comprueba en el artículo cualquier cifra exacta antes de reutilizarla.

Estudios:

- Adeli y otros (2014). Audiovisual correspondence between musical timbre and visual shapes. *Frontiers in Human Neuroscience*. [doi:10.3389/fnhum.2014.00352](https://doi.org/10.3389/fnhum.2014.00352)
- Anikin y Johansson (2018). Implicit associations between individual properties of color and sound. *Attention, Perception, & Psychophysics*. [doi:10.3758/s13414-018-01639-7](https://doi.org/10.3758/s13414-018-01639-7) (no leído entero)
- Bregman (1990). *Auditory Scene Analysis*. MIT Press. [doi:10.7551/mitpress/1486.001.0001](https://doi.org/10.7551/mitpress/1486.001.0001) (no leído entero)
- Evans y Treisman (2011). Natural cross-modal mappings between visual and auditory features. *Journal of Vision*. [doi:10.1167/10.1.6](https://doi.org/10.1167/10.1.6)
- Farbood y otros (2004). Hyperscore: a graphical sketchpad for novice composers. *IEEE Computer Graphics and Applications*. [doi:10.1109/mcg.2004.1255809](https://doi.org/10.1109/mcg.2004.1255809) (no leído entero)
- Gurman y otros (2021). Crossmodal correspondence between auditory timbre and visual shape. *Multisensory Research*. [doi:10.1163/22134808-bja10067](https://doi.org/10.1163/22134808-bja10067) (no leído entero)
- Marino y otros (1993). The UPIC system: origins and innovations. *Perspectives of New Music*. [doi:10.2307/833053](https://doi.org/10.2307/833053) (no leído entero)
- Palmer y otros (2013). Music–color associations are mediated by emotion. *PNAS*. [doi:10.1073/pnas.1212562110](https://doi.org/10.1073/pnas.1212562110)
- Parise y otros (2014). Natural auditory scene statistics shapes human spatial hearing. *PNAS*. [doi:10.1073/pnas.1322705111](https://doi.org/10.1073/pnas.1322705111)
- Spence (2011). Crossmodal correspondences: a tutorial review. *Attention, Perception, & Psychophysics*. [doi:10.3758/s13414-010-0073-7](https://doi.org/10.3758/s13414-010-0073-7) (no leído entero)
- Steiger (1980). Tests for comparing elements of a correlation matrix. *Psychological Bulletin*. [doi:10.1037/0033-2909.87.2.245](https://doi.org/10.1037/0033-2909.87.2.245) (no leído entero)
- Whiteford y otros (2018). Color, music, and emotion: Bach to the blues. *i-Perception*. [doi:10.1177/2041669518808535](https://doi.org/10.1177/2041669518808535)

Gratis en PubMed Central: [Palmer 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3670360/), [Whiteford 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6240980/), [Adeli 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4038957/), [Evans 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC2920420/) y [Parise 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4000839/).

Herramientas:

- [jsPsych](https://www.jspsych.org) y [DataPipe](https://pipe.jspsych.org)
- [Demucs](https://github.com/facebookresearch/demucs), [Beat This!](https://github.com/CPJKU/beat_this), [All-In-One](https://github.com/mir-aidj/all-in-one), [lv-chordia](https://pypi.org/project/lv-chordia/), [Basic Pitch](https://github.com/spotify/basic-pitch) y [PANNs](https://github.com/qiuqiangkong/panns_inference)
- [Konva](https://konvajs.org/docs/about.html), [SpessaSynth](https://github.com/spessasus/SpessaSynth), [licencia de tldraw](https://tldraw.dev/faq) y [Polotno](https://www.npmjs.com/package/polotno)
