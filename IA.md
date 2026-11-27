# IA.md — Uso de Inteligencia Artificial

Documento exigido por las bases: **IA que usa**, **Skills utilizados** e **Historial de Prompts**.

---

## 1. Inteligencia Artificial que usa el proyecto

### Durante el desarrollo (asistentes de código)
| Herramienta | Uso |
|---|---|
| **opencode** (agente CLI) | Generación de estructura, componentes, APIs, correcciones y documentación |
| **Claude Code** | Apoyo en generación/revisión de código (integrantes) |
| **ChatGPT / Gemini** | Consultas puntuales y depuración (integrantes) |

### Dentro de la aplicación (runtime)
| Herramienta | Uso |
|---|---|
| **Gemini API** (`gemini-1.5-flash` o similar) | Asistente de transporte en `/asistente` (responde con los datos de rutas) |

> Fallback: si no hay API key/cuota, el asistente responde con reglas sobre los datos de rutas.

---

## 2. Skills utilizados

- **Prompt engineering** — prompts por rol y por zona (`prompts/`).
- **Generación de código full-stack** — Next.js App Router, TypeScript, Tailwind.
- **Integración de mapas** — Leaflet + OpenStreetMap.
- **Modelado de datos** — Supabase/Postgres (rutas, paraderos, reportes).
- **Depuración asistida** — pegar errores y corregir solo lo afectado.
- **Diseño UX/UI** — componentes shadcn/ui, responsive.
- **Documentación automática** — README, plan y este archivo.
- **QA asistido** — revisión de flujo principal y estados vacíos.

---

## 3. Historial de prompts

El registro completo está en **[`prompts/04_HISTORIAL_PROMPTS.md`](prompts/04_HISTORIAL_PROMPTS.md)**.

### Resumen
| # | Fecha/Hora | Agente | Objetivo | Resultado |
|---|---|---|---|---|
| 1 | 27/11 ~13:55 | opencode | Analizar temática y planificar arquitectura | `PROYECTO.md`, stack y MVP |
| 2 | 27/11 ~13:56 | opencode | Definir workflow y división de 3 agentes | `AGENTS.md`, `EQUIPO.md` |
| 3 | _—_ | _A_ | _Schema + seed + API_ | _—_ |
| 4 | _—_ | _B_ | _Home + mapa + rutas_ | _—_ |
| 5 | _—_ | _C_ | _Reportes + admin + deploy_ | _—_ |

> Actualizar esta tabla y el archivo de historial a medida que avanza el desarrollo.
