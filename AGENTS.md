# AGENTS.md — Reglas para los 3 agentes IA

Repo: **concurso-vibecoding-outoftokens** · Proyecto: **Chaski** (transporte en Puno).
Competencia de 2 h · 3 personas/agentes en paralelo · `main` siempre desplegable.

## Reglas obligatorias (todos los agentes)

1. **Una zona por agente.** Solo modifica archivos de tu zona (ver abajo).
2. **No toques archivos compartidos** sin autorización:
   `package.json`, `pnpm-lock.yaml`, `app/layout.tsx`, `app/globals.css`, `tsconfig.json`, `next.config.*`, `tailwind.config.*`.
3. **No ejecutes** `git push`, `git push --force`, `git reset --hard` ni borres ramas. Deja los cambios; el humano commitea.
4. Antes de empezar: `git status` limpio y `git pull --rebase origin main`.
5. Entrega **código completo y ejecutable** (nunca `...`, `TODO` ni fragmentos).
6. UI en **español**, responsive, con datos de ejemplo.
7. Prioriza **un flujo funcional** sobre muchas features a medias.
8. Si necesitas una dependencia, **pídela**; no la instales.
9. Commits/mensajes: `feat:`, `fix:`, `ui:`, `data:`, `docs:`.
10. **Horario de commits permitido: 1:30 pm – 4:00 pm.** No commitear fuera de ese rango.

## Zonas y agentes

### AGENTE A — Datos / Backend
**Archivos:** `lib/`, `supabase/`, `app/api/`, `types/`
- Proyecto Supabase, `schema.sql`, `seed.sql` (rutas/paraderos/reportes de Puno).
- Cliente Supabase y capa de datos (`lib/`).
- API: rutas, reportes, asistente IA (Gemini).
- Tipos TypeScript compartidos.
- **No** toca páginas ni componentes.

### AGENTE B — UI core
**Archivos:** `app/page.tsx`, `app/rutas/**`, `app/layout.tsx`, `app/globals.css`, `components/`
- Shell/nav, design tokens, home (hero + buscador + mapa + reportes recientes).
- Lista y detalle de rutas.
- `components/Map.tsx` (Leaflet, `ssr:false`), `RouteCard`, `SearchBox`.
- **No** toca `app/reportar`, `app/admin`, `app/asistente` ni `lib/`.

### AGENTE C — UI secundaria + integración/deploy
**Archivos:** `app/reportar/**`, `app/admin/**`, `app/asistente/**`, `package.json`, `.env*`, `README.md`, `IA.md`, `docs/`, `prompts/`
- Scaffold inicial, dependencias, variables de entorno.
- Formulario de reportes, panel admin, chat IA (UI).
- Deploy Vercel, README, `IA.md`, historial de prompts, QA, pitch.
- **No** toca `app/page.tsx`, `app/rutas/**`, `app/layout.tsx`, `components/`.

## Contrato de datos (definido por A)

```ts
type RouteType = 'urbano' | 'interprovincial' | 'turistico'
type ReportType = 'trafico' | 'lleno' | 'tarifa' | 'accidente' | 'bloqueo'

Route { id, name, type, origin, destination, fare, duration_min, color, description, polyline }
Stop  { id, name, lat, lng, route_id }
Report{ id, type, description, lat, lng, route_id, status, confirmations, created_at }
```

API acordada:
- `GET /api/routes` · `GET /api/routes/[id]`
- `GET /api/reports` · `POST /api/reports` · `PATCH /api/reports/[id]`
- `POST /api/assistant` → `{ reply }`

## Protocolo anti-conflictos
- Avisa por chat antes de tocar un archivo compartido.
- Solo C instala dependencias (`pnpm add`).
- Un solo dueño de Supabase (A).
- `git pull --rebase origin main` antes de cada push.
