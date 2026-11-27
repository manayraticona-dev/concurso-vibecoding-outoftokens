# HISTORIAL DE PROMPTS — Chaski

Registro de los prompts usados durante el desarrollo (exigido por las bases).
Actualizar en cada interacción relevante.

| # | Hora | Agente/Herramienta | Prompt (resumen) | Resultado |
|---|---|---|---|---|
| 1 | 13:55 | opencode | Analizar temática "Transporte en Puno", decidir stack, arquitectura, MVP y limitaciones | `PROYECTO.md` |
| 2 | 13:56 | opencode | Definir workflow, reglas y división de tareas para 3 agentes | `AGENTS.md`, `EQUIPO.md`, `EQUIPO_WORKFLOW.md` |
| 3 | 13:57 | opencode | Crear prompts por agente y documento IA | `prompts/00–03`, `IA.md` |
| 3b | 14:04 | Claude Code | "Clona el repo y conéctate" | Repo clonado en `main` |
| 3c | 14:05 | Claude Code | "Toma las bases del concurso, lee todas las ideas, mejora, haz push y crea el .md (IA, skills, historial)" | `BASES.md`, `IA.md` y README actualizados |
| 4 | _—_ | Agente A | Schema + seed + API + asistente | _pendiente_ |
| 5 | _—_ | Agente B | Layout + home + mapa + rutas | _pendiente_ |
| 6 | _—_ | Agente C | Reportes + admin + asistente UI + deploy | _pendiente_ |
| 7 | _—_ | opencode | QA, correcciones y pitch | _pendiente_ |

## Prompts clave (texto)

### Prompt 1 — Planificación
> "Temática: transporte en la región Puno. Piensa el proyecto, decide lenguaje, limitaciones y arquitectura para un MVP en 2 h con 3 agentes."

### Prompt 2 — Workflow
> "Define workflow y AGENTS.md, divide tareas para 3 agentes, guarda los prompts en una carpeta aparte."

### Prompt 3 — Backend
> Ver `01_AGENTE_A_BACKEND.md`.

### Prompt 4 — Frontend
> Ver `02_AGENTE_B_FRONTEND.md`.

### Prompt 5 — Integración
> Ver `03_AGENTE_C_INTEGRACION.md`.

> Nota: este archivo se completa con los prompts reales usados en cada iteración.
