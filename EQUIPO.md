# EQUIPO — Out of Tokens

## Integrantes

| # | Nombre | GitHub | Agente/Rol | Zona |
|---|---|---|---|---|
| 1 | _completar_ | _@usuario_ | **Agente A** — Datos/Backend | `lib/`, `supabase/`, `app/api/` |
| 2 | _completar_ | _@usuario_ | **Agente B** — UI core | `app/page.tsx`, `app/rutas/**`, `app/layout.tsx`, `app/globals.css`, `components/` |
| 3 | _completar_ | _@usuario_ | **Agente C** — UI secundaria + deploy | `app/reportar/**`, `app/admin/**`, `app/asistente/**`, `app/manifest.ts`, configs, `README.md`, `IA.md`, `docs/`, `prompts/` |

> Cada integrante commitea con **su propia cuenta de GitHub** (las bases permiten pedir sustentación de autoría).

## Canales
- Comunicación: _WhatsApp / Discord / otro_
- Tablero: **Por hacer · En curso · Hecho**

## Reparto de tareas

| Tarea | Agente | Archivos | Estado |
|---|---|---|---|
| **Tipos + seed-data (≤ 2:05 pm)** | A | `lib/types.ts`, `lib/seed-data.ts` | pendiente |
| Supabase + schema (RLS) + seed Puno | A | `supabase/` | pendiente |
| Clientes Supabase + capa de datos | A | `lib/` | pendiente |
| API rutas | A | `app/api/routes/` | pendiente |
| API reportes + confirmaciones | A | `app/api/reports/` | pendiente |
| API asistente IA | A | `app/api/assistant/` | pendiente |
| Layout + design tokens | B | `app/layout.tsx`, `app/globals.css` | pendiente |
| Home + mapa | B | `app/page.tsx`, `components/Map.tsx` | pendiente |
| Lista/detalle de rutas | B | `app/rutas/**` | pendiente |
| Formulario de reportes | C | `app/reportar/**` | pendiente |
| Panel admin | C | `app/admin/**` | pendiente |
| Chat IA (UI) | C | `app/asistente/**` | pendiente |
| **Scaffold (≤ 2:00 pm)** + deploy Vercel | C | `package.json`, `.env.example` | pendiente |
| Manifest (instalable) | C | `app/manifest.ts` | pendiente |
| README + IA.md + prompts | C | `README.md`, `IA.md`, `prompts/` | pendiente |

## Reglas rápidas
- Un agente = una zona. No editar archivos de otro sin avisar.
- Solo C instala dependencias (`pnpm add`).
- Un solo dueño de Supabase (A).
- `git pull --rebase origin main` antes de cada push.
- **Commits solo entre 1:45 pm y 4:00 pm (cumple ambas versiones de las bases; último commit 3:55 pm).**
