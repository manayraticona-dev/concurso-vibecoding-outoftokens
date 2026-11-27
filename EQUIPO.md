# EQUIPO — Out of Tokens

## Integrantes

| # | Nombre | GitHub | Agente/Rol | Zona |
|---|---|---|---|---|
| 1 | _completar_ | _@usuario_ | **Agente A** — Datos/Backend | `lib/`, `supabase/`, `app/api/`, `types/` |
| 2 | _completar_ | _@usuario_ | **Agente B** — UI core | `app/page.tsx`, `app/rutas/**`, `app/layout.tsx`, `components/` |
| 3 | _completar_ | _@usuario_ | **Agente C** — UI secundaria + deploy | `app/reportar/**`, `app/admin/**`, `app/asistente/**`, `package.json`, `README.md`, `IA.md`, `docs/` |

## Canales
- Comunicación: _WhatsApp / Discord / otro_
- Tablero: **Por hacer · En curso · Hecho**

## Reparto de tareas

| Tarea | Agente | Archivos | Estado |
|---|---|---|---|
| Supabase + schema + seed Puno | A | `supabase/` | pendiente |
| Cliente/capa de datos + tipos | A | `lib/`, `types/` | pendiente |
| API rutas | A | `app/api/routes/` | pendiente |
| API reportes | A | `app/api/reports/` | pendiente |
| API asistente IA | A | `app/api/assistant/` | pendiente |
| Layout + design tokens | B | `app/layout.tsx`, `app/globals.css` | pendiente |
| Home + mapa | B | `app/page.tsx`, `components/Map.tsx` | pendiente |
| Lista/detalle de rutas | B | `app/rutas/**` | pendiente |
| Formulario de reportes | C | `app/reportar/**` | pendiente |
| Panel admin | C | `app/admin/**` | pendiente |
| Chat IA (UI) | C | `app/asistente/**` | pendiente |
| Scaffold + deploy Vercel | C | `package.json`, `.env*` | pendiente |
| README + IA.md + prompts | C | `README.md`, `IA.md`, `prompts/` | pendiente |

## Reglas rápidas
- Un agente = una zona. No editar archivos de otro sin avisar.
- Solo C instala dependencias (`pnpm add`).
- Un solo dueño de Supabase (A).
- `git pull --rebase origin main` antes de cada push.
- **Commits solo entre 1:30 pm y 4:00 pm.**
