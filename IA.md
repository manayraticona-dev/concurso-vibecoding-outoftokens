# IA.md — Uso de Inteligencia Artificial

Documento exigido por las bases: **IA que usa**, **Skills utilizados** e **Historial de Prompts**.

---

## 1. Inteligencia Artificial que usa el proyecto

### Durante el desarrollo (asistentes de código)
| Herramienta | Uso |
|---|---|
| **Claude Code** (CLI; Claude Sonnet 5.5 y Claude Opus 5.5) | Clonado del repo, lectura de bases, análisis de mejoras, corrección de prompts y documentación, generación y revisión de código |
| **opencode** (agente CLI) | Planificación inicial: estructura, arquitectura y prompts por agente |
| **ChatGPT / Gemini** | Consultas puntuales y depuración (dejar solo si realmente se usan) |

### Dentro de la aplicación (runtime)
| Herramienta | Uso |
|---|---|
| **Gemini API** (modelo flash vigente, configurable con `GEMINI_MODEL`) | Asistente de transporte en `/asistente` (responde con los datos de rutas) |

> Fallback: si no hay API key/cuota, el asistente responde con reglas sobre los datos de rutas.

---

## 2. Skills utilizados

- **Prompt engineering** — prompts por rol y por zona (`prompts/`).
- **Generación de código full-stack** — Next.js App Router, TypeScript, Tailwind.
- **Integración de mapas** — Leaflet + OpenStreetMap.
- **Modelado de datos** — Supabase/Postgres (rutas, paraderos, reportes).
- **Depuración asistida** — pegar errores y corregir solo lo afectado.
- **Diseño UX/UI** — Tailwind CSS, mobile-first.
- **Revisión de cumplimiento** — contraste del plan con las bases oficiales del concurso.
- **Seguridad básica** — RLS en Supabase, secretos solo en el servidor.
- **Documentación automática** — README, plan y este archivo.
- **QA asistido** — revisión de flujo principal y estados vacíos.
- **Agentes en paralelo por zonas** — A (datos), B (UI core), C (UI secundaria + deploy) con reglas en `AGENTS.md`.
- **Lectura de bases y trazabilidad** — resumen operativo en `BASES.md`.

---

## 3. Historial de prompts

El registro completo está en **[`prompts/04_HISTORIAL_PROMPTS.md`](prompts/04_HISTORIAL_PROMPTS.md)**.

### Resumen
| # | Fecha/Hora | Agente | Objetivo | Resultado |
|---|---|---|---|---|
| 1 | 27/11 ~13:55 | opencode | Analizar temática y planificar arquitectura | `PROYECTO.md`, stack y MVP |
| 2 | 27/11 ~13:56 | opencode | Definir workflow y división de 3 agentes | `AGENTS.md`, `EQUIPO.md` |
| 3 | 27/11 ~13:57 | opencode | Crear prompts por agente y documento IA | `prompts/00–03`, `IA.md` |
| 4 | 27/11 ~13:58 | Claude Code | Revisar repo y actualizar reporte de IA | `IA.md`, `prompts/04_HISTORIAL_PROMPTS.md` sincronizados |
| 5 | 27/11 ~14:00 | Claude Code | Analizar el repo y encontrar puntos de mejora | 17 hallazgos (seguridad, contrato, scaffold, autoría) |
| 6 | 27/11 ~14:02 | Claude Code | Contrastar con el PDF "Reglas…_final" | Horario de commits según reglas finales |
| 7 | 27/11 ~14:05 | Claude Code | Leer bases/ideas del repo y mejorar docs | `BASES.md`, `IA.md`, README, historial |
| 8 | 27/11 ~14:08 | Claude Code | Corregir prompts y docs según las bases y conciliar horarios | `AGENTS.md`, `prompts/00–03`, workflow, `.env.example`, `PROYECTO.md`, `BASES.md` |
| 9 | _—_ | _A_ | _Tipos + seed + schema + API_ | _pendiente_ |
| 10 | _—_ | _B_ | _Home + mapa + rutas_ | _pendiente_ |
| 11 | _—_ | _C_ | _Scaffold + reportes + admin + asistente + deploy_ | _pendiente_ |
| 12 | _—_ | _opencode_ | _QA, correcciones y pitch_ | _pendiente_ |

> **Estado (27/11 14:08):** planificación completada y revisada contra las bases oficiales. Aún no hay scaffold ni código de la app.
>
> Actualizar esta tabla y el archivo de historial a medida que avanza el desarrollo.
