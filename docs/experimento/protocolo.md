# Protocolo y preregistro · Fase 0

Este texto se sube a OSF como preregistro antes de recoger el primer dato. Sigue las preguntas de AsPredicted. Lo que va entre corchetes se rellena justo antes de subirlo.

**Título:** ¿Lo que se ve bien suena bien? Belleza visual y calidad musical en diseños traducidos a música con un estándar de correspondencias.

**Autor:** \[nombre\]. **Fecha del preregistro:** \[fecha\].

## 1. ¿Se han recogido datos ya?

No. Solo un piloto con 3 personas para medir la duración y encontrar fallos; sus respuestas no entran en el análisis.

## 2. Hipótesis

- **H1.** La belleza visual media de un diseño predice la calidad musical media de la música que sale de él con el estándar v0.
- **H2.** Esa relación es mayor con el estándar que con un mapeo barajado que usa la misma maquinaria y los mismos valores musicales, pero empareja de otra forma los rasgos visuales y musicales.
- **H3.** Con el estándar, imagen y música encajan mejor que con el mapeo barajado.

## 3. Variables dependientes

Todas en escala de 1 a 7, con los extremos rotulados:

| Medida | Pregunta | 1 | 7 |
| --- | --- | --- | --- |
| Calidad musical | ¿Cuánto te gusta cómo suena? | Nada | Muchísimo |
| Belleza visual | ¿Cuánto te gusta visualmente? | Nada | Muchísimo |
| Encaje | ¿Cuánto encajan esta imagen y esta música? | Nada | Perfectamente |

## 4. Condiciones y estímulos

- **60 diseños** de 16:9 hechos con una biblioteca limitada de formas, líneas, texturas, texto y color. 30 los hacen 3 personas (10 cada una) en el lienzo de la fase 0 con el sonido apagado, con un abanico de calidad que incluye algunos descuidados a propósito. Los otros 30 los genera un script con semilla fija que varía equilibrio, armonía de la paleta, densidad y alineación.
- **Dos traducciones** de cada diseño: el estándar v0 (`standard/v0.yaml`) y el mapeo barajado (`standard/shuffled.yaml`). El barajado reparte entre los elementos los mismos valores musicales que el estándar, pero según otros rasgos visuales, y pasa por las mismas correcciones (escala, acordes, rejilla).
- **Fragmentos de 12 s**, con el mismo banco de sonidos, repetidos si la pieza dura menos y con la sonoridad igualada a −23 LUFS. Los archivos tienen nombres opacos para que la condición no se vea en la dirección.
- **Dos listas contrapesadas.** Lista A: estándar para la mitad de los diseños hechos a mano y la mitad de los generados, y barajado para el resto. Lista B: al revés. Cada persona oye cada diseño una sola vez en el bloque de música.

## 5. Procedimiento

En línea, unos 30 minutos \[VALIDAR tras el piloto\], en ordenador o tableta y con auriculares si es posible. Se registra el tipo de dispositivo.

1. Consentimiento (`consentimiento.md`).
2. Datos básicos: rango de edad, años de formación musical, si cuesta distinguir algunos colores (con opción de no responder) y si se usan auriculares.
3. Ajuste del volumen con un fragmento de prueba que no se analiza.
4. **Bloque de música:** 60 fragmentos sin imagen y en orden aleatorio. Cada fragmento tiene que sonar entero antes de poder responder.
5. **Bloque visual:** los 60 diseños en silencio y en orden aleatorio.
6. **Bloque de encaje:** 12 diseños elegidos al azar para cada persona. Cada diseño aparece dos veces seguidas, una con cada música, en orden aleatorio, y la música suena mientras se ve la imagen.
7. Dos controles de atención («Para comprobar que sigues atento, pulsa el 6»), uno en el bloque de música y otro en el visual.

La música va antes que la imagen para que nadie asocie lo que oye con un diseño que ya ha visto.

## 6. Análisis

- **Medidas por diseño:** calidad musical media con el estándar (20 puntuaciones), con el barajado (20) y belleza visual media (40).
- **Fiabilidad:** ICC(2,k) de cada medida. Para la calidad musical, por bloque (30 diseños × 20 personas de la misma lista) y la media de los bloques.
- **H1:** correlación de Spearman entre belleza visual y calidad musical con el estándar, con IC del 95 % por bootstrap de percentiles (10.000 remuestreos de diseños). Se cumple si ρ ≥ 0,30 y p < 0,05 bilateral.
- **H2:** t de Williams para dos correlaciones dependientes que comparten una variable, aplicada a las correlaciones de Spearman; unilateral, p < 0,05. Con 1 = belleza visual, 2 = calidad con el estándar y 3 = calidad con el barajado:

  t = (r₁₂ − r₁₃) · √[ (n − 1)(1 + r₂₃) / ( 2 · ((n − 1)/(n − 3)) · |R| + r̄² · (1 − r₂₃)³ ) ], con n − 3 grados de libertad,

  donde |R| = 1 − r₁₂² − r₁₃² − r₂₃² + 2 · r₁₂ · r₁₃ · r₂₃ y r̄ = (r₁₂ + r₁₃) / 2. Además, IC del 95 % por bootstrap de la diferencia r₁₂ − r₁₃.

  Valor de comprobación del código: con n = 60, r₁₂ = 0,40, r₁₃ = 0,10 y r₂₃ = 0,30 sale t = 2,075 (57 gl) y p unilateral = 0,021. En una simulación de 20.000 repeticiones sin diferencia real, la prueba rechazó el 5,0 % de las veces con Pearson y el 5,3 % con Spearman.

- **H3:** para cada persona, encaje medio con el estándar menos encaje medio con el barajado en sus 12 diseños; prueba de Wilcoxon de rangos con signo, unilateral, p < 0,05.
- **Decisión** (SPEC 2.5): H1 y H2, ruta A; H3 sin H1 o sin H2, ruta B; ni H3, ruta C.
- **Exploratorio, sin peso en la decisión:** qué rasgos visuales predicen la calidad musical, y si cambian los resultados con la formación musical o el dispositivo.

## 7. Exclusiones

- Quien falle algún control de atención.
- Quien termine en menos de la mitad del tiempo mediano.
- Las sesiones incompletas no se guardan.

## 8. Tamaño de muestra y parada

- 40 personas válidas, 20 por lista, para que cada fragmento tenga 20 puntuaciones.
- Se recluta hasta tener 20 válidas en cada lista o hasta 3 semanas después de empezar, lo que llegue antes. Si no se llega, se analiza lo que haya y se dice.
- **Potencia** con 60 diseños, por simulación (4.000 repeticiones, α = 0,05): H1 tiene 0,89 si ρ = 0,4 y 0,63 si ρ = 0,3. H2 tiene 0,87 para 0,5 frente a 0,1 y 0,65 para 0,4 frente a 0,1, suponiendo que las dos músicas de un diseño correlacionan 0,3.
- **Fiabilidad esperada:** si el acuerdo entre dos personas cualesquiera (ICC individual) está entre 0,15 y 0,25, la media de 20 tiene una fiabilidad de 0,78 a 0,87.

## 9. Ética y datos

- Solo personas mayores de edad, con consentimiento informado, que pueden dejarlo en cualquier momento cerrando la ventana.
- Sin nombre, correo, IP ni otro dato que identifique. Los datos van a un proyecto privado de OSF mediante DataPipe.
- Al terminar el análisis se publican en OSF los datos anónimos, el código y el informe.
- Es un proyecto personal sin revisión de un comité de ética. Si algún día se quiere publicar en una revista, hará falta esa aprobación antes de recoger datos para el estudio que se publique.

## 10. Cambios sobre este plan

Cualquier cambio sobre lo preregistrado se cuenta en `docs/fase0-informe.md` como desviación, con el motivo.
