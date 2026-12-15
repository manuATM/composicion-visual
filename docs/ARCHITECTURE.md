# Arquitectura

Resumen de SPEC 5. Todo lo interactivo corre en el navegador; el servicio Python local solo entra para convertir una canción (fase 3). El motor de traducción es la única pieza que conoce el estándar.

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

## Dónde vive cada pieza

| Pieza | Carpeta | Estado |
| --- | --- | --- |
| Editor (PWA) | `apps/web` | Esqueleto con una página (P-0.0); el lienzo llega en P-0.4 |
| Motor de traducción | `packages/engine` | Vacío; el estándar y `designToScore` llegan en P-0.1 y P-0.2 |
| Modelo de partitura | `packages/score-core` | Vacío; fase 1 |
| Audio | `packages/audio` | Vacío; P-0.3 |
| Estándar de correspondencias | `standard/*.yaml` | Datos; el código solo los lee |
| Experimento de la fase 0 | `experiment/` | `analysis` es un esqueleto Python; la encuesta y los estímulos llegan en P-0.5 y P-0.6 |
| Servicio de análisis | `services/analysis` | Esqueleto Python; fase 3 |

## Dependencias entre paquetes

Los paquetes de TypeScript se importan por su nombre (`@cv/engine`, `@cv/score-core`, `@cv/audio`) y se consumen desde el código fuente, sin paso de compilación. El motor es código puro, el mismo en el navegador y en las pruebas. El servicio Python no comparte código con la parte web: se habla con él por la API de SPEC 5.2.

## Herramientas

Detalle y motivos en `docs/adr/0001-herramientas-base.md`. Dos espacios de trabajo: pnpm (Node) y uv (Python 3.11). El CI ejecuta en cada push lint, tipos, pruebas, licencias, build y pruebas e2e.
