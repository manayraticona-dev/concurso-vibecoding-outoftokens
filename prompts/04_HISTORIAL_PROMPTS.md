# HISTORIAL DE PROMPTS — PunoWave

Registro de los prompts usados durante el desarrollo (exigido por las bases).
Actualizar en cada interacción relevante.

| # | Hora | Agente/Herramienta | Prompt (resumen) | Resultado |
|---|---|---|---|---|
| 1 | 13:55 | opencode | Analizar temática "Transporte en Puno", decidir stack, arquitectura, MVP y limitaciones | `PROYECTO.md` |
| 2 | 13:56 | opencode | Definir workflow, reglas y división de tareas para 3 agentes | `AGENTS.md`, `EQUIPO.md`, `EQUIPO_WORKFLOW.md` |
| 3 | 13:57 | opencode | Crear prompts por agente y documento IA | `prompts/00–03`, `IA.md` |
| 4 | 13:58 | Claude Code | Revisar el repo y actualizar el reporte de IA | `IA.md` y este historial sincronizados |
| 5 | 14:00 | Claude Code | Analizar todo el repo y encontrar puntos de mejora | 17 hallazgos priorizados |
| 6 | 14:02 | Claude Code | Contrastar con el PDF "Reglas Concurso de Vibe Coding_final" | Horario de commits de las reglas finales: 1:45–4:15 pm |
| 7 | 14:04 | Claude Code | "Clona el repo y conéctate" | Repo clonado en `main` |
| 8 | 14:05 | Claude Code | "Toma las bases del concurso, lee todas las ideas, mejora, haz push y crea el .md (IA, skills, historial)" | `BASES.md`, `IA.md` y README actualizados |
| 9 | 14:08 | Claude Code | Corregir los prompts según las bases y hacer push | Prompts 00–03, `AGENTS.md`, workflow, `.env.example`, `PROYECTO.md`, `README.md`; horario conciliado 1:45–4:00 pm |
| 10 | 14:52 | Claude Code | Renombrar a PunoWave, leer todo el repo e integrar las 6 mejoras (ver Prompt 10) | `PROYECTO.md`, `AGENTS.md`, `prompts/00–03`, `README.md`, `IA.md` |
| 10a | 15:05 | Claude Code | "Sí, haz push y empieza con el scaffold" | Scaffold Next.js 15 + Tailwind + Leaflet + Supabase + lucide-react; `pnpm build` OK |
| 10b | 15:25 | Claude Code (Agente A) | "Tú serás el usuario 1 encargado de los datos y backend" | `lib/` (types, seed-data, routing, heuristics, data, assistant), `supabase/schema.sql` + `seed.sql`, `app/api/*`; probado con curl |
| 11 | 15:20 | Agente B | UI core: layout, home, mapa, buscador con transbordos, rutas, radar y voz | `components/`, `app/page.tsx`, `app/rutas/` (commit `b26c633`) |
| 12 | 15:27 | Agente C (opencode) | Reportes, admin, asistente con voz, manifest e integración con B | `app/reportar/`, `app/admin/`, `app/asistente/`, `app/manifest.ts`, `public/icon.svg` |
| 13 | _—_ | opencode | QA, deploy y pitch | _pendiente_ |

## Prompts clave (texto)

### Prompt 1 — Planificación
> "Temática: transporte en la región Puno. Piensa el proyecto, decide lenguaje, limitaciones y arquitectura para un MVP en 2 h con 3 agentes."

### Prompt 2 — Workflow
> "Define workflow y AGENTS.md, divide tareas para 3 agentes, guarda los prompts en una carpeta aparte."

### Prompt 3 — Prompts por agente
> "Crea los prompts para cada agente (contexto compartido + A/B/C) y el documento IA.md."

### Prompt 4 — Actualización del reporte (Claude Code)
> "ACTUALIZA EL REPORT" → se revisó el repo y se sincronizaron `IA.md` y este historial.

### Prompt 5 — Análisis (Claude Code)
> "ANALIZA TODO ENCUENTRA LOS PUNTOS DE MEJORA" → hallazgos: clave admin expuesta (`NEXT_PUBLIC_`), RLS abierto, scaffold que pisa docs, contrato sin formato de `polyline`/estados/horarios/confirmaciones, fallback en memoria inválido en Vercel, modelo Gemini retirado, squash merge que borra autoría, contradicciones de zonas, shadcn sin setup, PWA sin plan.

### Prompt 6 — Bases oficiales (Claude Code)
> Se entregó el PDF "Reglas Concurso de Vibe Coding" → horario de commits 1:45–4:15 pm (las bases generales dicen 1:30–4:00; el equipo opera en 1:45–4:00); requisitos de `IA.md` verificados.

### Prompt 7 — Corrección de prompts (Claude Code)
> "SI, CORRIGE LOS PROMPTS DEPENDIENDO A LAS BASES ACTUALES Y HAS UN PUSH" → prompts 00–03 reescritos con contrato completo, seguridad, orden de dependencias y horario oficial.

### Prompt 8 — Backend
> Ver `01_AGENTE_A_BACKEND.md`.

### Prompt 9 — Frontend
> Ver `02_AGENTE_B_FRONTEND.md`.

### Prompt 10 — Integración
> Ver `03_AGENTE_C_INTEGRACION.md`.

> Nota: este archivo se completa con los prompts reales usados en cada iteración.

### Prompt 10c — PunoWave y las 6 mejoras (Claude Code)
> "Lee todo el proyecto y demás archivos, tienes que cumplir con las bases y la temática, mejora el título, puedes ponerle "PunoWave". Haz mejoras de ideas para el proyecto." + prompt de mejoras (texto completo en `IA.md`, sección 4).

### Prompt 14 — Agente C (opencode)
> "Tú serás el agente 3 y haz ese trabajo."

Se implementó la zona del Agente C: `/reportar` (tipo, descripción 1–300, ruta opcional, geolocalización, clic en el mapa de B y `ultima_unidad`), `/admin` (clave en `sessionStorage`, filtros, PATCH con `x-admin-password`, limpieza en 401), `/asistente` (chat, sugerencias, `useVoice` de B y lectura en voz alta), `app/manifest.ts` + `public/icon.svg`, y la actualización de `README.md`, `IA.md`, `docs/` y este historial.
