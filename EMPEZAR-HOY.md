# Empezar hoy con Claude Code

Esta guía te lleva de cero a tener la fase 0 en marcha. La primera sesión dura unas 2 horas: instalar, preparar la carpeta y lanzar los dos primeros prompts.

## 1. Lo que necesitas

- Un ordenador con Windows, macOS o Linux.
- Una suscripción de Claude que incluya Claude Code (Pro, Max, Ultra, Team o Enterprise) o una cuenta de Claude Console.
- Git. En Windows, instala Git for Windows: Claude Code lo usa para tener una terminal Bash.
- Node.js en su versión LTS y pnpm (`npm install -g pnpm`). Los necesita el proyecto, no Claude Code.
- uv para Python (instrucciones en docs.astral.sh/uv). Con uv instalado, `uv python install 3.11` pone la versión de Python que usa el proyecto.
- ffmpeg, para pasar los fragmentos a MP3 en P-0.5: en Windows `winget install Gyan.FFmpeg`, en macOS `brew install ffmpeg` y en Linux el gestor de paquetes.
- Cuentas gratuitas en GitHub y OSF (osf.io). DataPipe (pipe.jspsych.org) se conecta con tu cuenta de OSF.

## 2. Instala Claude Code

Abre una terminal y ejecuta el comando de tu sistema:

- **macOS, Linux o WSL:** `curl -fsSL https://claude.ai/install.sh | bash`
- **Windows PowerShell:** `irm https://claude.ai/install.ps1 | iex`
- **Windows CMD:** `curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd`

Cierra la terminal, abre otra y comprueba con `claude --version`: debe salir un número de versión. Si dice que no encuentra `claude`, sigue la guía de instalación de code.claude.com/docs.

## 3. Prepara la carpeta del proyecto

1. Descomprime el kit y cambia el nombre de la carpeta `composicion-visual-kit` a `composicion-visual`.
2. Abre `assets/firma-mha.txt` y sustituye el ejemplo por tu logo ASCII con la firma «Página hecha por M.H.A.». Claude Code lo pondrá al principio de cada archivo de código.
3. Rellena tu nombre y tu contacto en `docs/experimento/consentimiento.md`.
4. En la terminal, dentro de la carpeta:

   ```bash
   git init
   git add .
   git commit -m "Kit de inicio"
   ```

5. Crea un repositorio privado en GitHub y súbelo. Si no sabes cómo, Claude Code te ayuda en el paso siguiente.

## 4. Primera sesión con Claude Code

1. Entra en la carpeta y arranca: `cd composicion-visual` y después `claude`. La primera vez te pide iniciar sesión en el navegador.
2. Claude Code lee `CLAUDE.md` solo al empezar cada sesión; no hace falta que se lo pegues.
3. Activa el modo plan: pulsa Mayús+Tab hasta que veas «⏸ plan mode on». También puedes arrancar con `claude --permission-mode plan`.
4. Pega este primer mensaje:

   ```text
   Lee CLAUDE.md y docs/SPEC.md enteros. Después ejecuta el prompt P-0.0 de PROMPTS.md: propón
   el plan, espera mi aprobación y no pases a P-0.1 hasta que las pruebas estén en verde y hayamos
   hecho commit.
   ```

5. Lee el plan que te propone. Si te parece bien, apruébalo; si no, dile qué cambiar.
6. Cuando termine, compruébalo tú con lo que dice «Hecho cuando» del prompt: por ejemplo, `pnpm test` y `pnpm dev`.
7. Si todo está bien, pídele «haz commit». Después escribe `/clear` para empezar el siguiente prompt con la conversación limpia.
8. Para los siguientes, basta con: «Ejecuta P-0.1 de PROMPTS.md».

Si cierras y quieres seguir donde lo dejaste, `claude -c` retoma la última conversación de la carpeta.

## 5. Qué compruebas tú en cada prompt

| Prompt | Qué haces tú |
| --- | --- |
| P-0.0 | Abrir la web y ver que las pruebas pasan |
| P-0.1 | Nada especial: las pruebas lo cubren |
| P-0.2 | Leer los 12 casos dorados que propone |
| P-0.3 | Escuchar los 12 casos: ¿suena cada regla como dice el estándar? |
| P-0.4 | Hacer un diseño, guardarlo, recargarlo y probar el modo estudio |
| P-0.5 | Mirar 10 diseños generados y escuchar 10 fragmentos de cada traducción |
| P-0.6 | Hacer tú el experimento completo; después, el piloto con 3 personas |
| P-0.7 | Leer el informe y decidir la ruta |

## 6. Cuentas para el experimento (antes de P-0.6)

1. **OSF:** crea un proyecto privado, por ejemplo «Composición visual · fase 0».
2. **DataPipe:** entra en pipe.jspsych.org, enlázalo con OSF siguiendo sus instrucciones (te pedirá un token de OSF) y crea un experimento. Activa la recogida de datos y la asignación de condiciones con 2 condiciones (listas A y B). Copia el id del experimento: Claude Code te dirá en qué archivo ponerlo, que no se sube a git.
3. **GitHub:** crea un segundo repositorio, este público, solo para la encuesta. Con la cuenta gratuita, GitHub Pages solo publica desde repositorios públicos, y así el código de la app sigue privado.

El token de OSF lo pegas tú en DataPipe; no se lo des a Claude Code ni lo pegues en el chat.

## 7. Lo que haces tú mientras Claude Code programa

- **Diseñadores:** avisa ya a 3 personas. Harán sus 10 diseños cuando el lienzo esté listo (P-0.4), con `docs/experimento/instrucciones-disenadores.md`.
- **Participantes:** busca 40 personas mayores de edad con `docs/experimento/reclutamiento.md`. Mejor si hay músicos y no músicos.
- **Preregistro:** antes de recoger datos, sube `docs/experimento/protocolo.md` a OSF como preregistro. Sin eso, el resultado convence mucho menos.

## 8. Calendario orientativo

Con sesiones de unas 2 horas:

| Sesión | Qué |
| --- | --- |
| 1 | Instalar, preparar la carpeta, P-0.0 y P-0.1 |
| 2–3 | P-0.2 y P-0.3, escuchando y ajustando los casos dorados |
| 4–5 | P-0.4: lienzo con modo estudio; los diseñadores empiezan |
| 6–7 | P-0.5: mapeo barajado, diseños generados y fragmentos |
| 8–9 | P-0.6, piloto y preregistro |
| — | Una semana de recogida de datos (no depende de ti) |
| 10–11 | P-0.7, informe y decisión de la ruta |

## 9. Si algo falla

- Pega a Claude Code el error completo y pídele que lo reproduzca antes de arreglarlo.
- Si una tarea se complica, `/clear` y pídela en partes más pequeñas.
- Si cambias una decisión de la SPEC, pídele que escriba un ADR en `docs/adr/`.
- Si Claude Code se salta una regla de CLAUDE.md, recuérdasela y pídele que la añada mejor redactada.
