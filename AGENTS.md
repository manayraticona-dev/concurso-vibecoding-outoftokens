# AGENTS.md — Reglas para los 3 agentes IA

Repo: **concurso-vibecoding-outoftokens** · Proyecto: **PunoWave** (transporte en Puno).
Competencia: commits en 1:45–4:00 pm (ver `BASES.md`) · 3 personas/agentes en paralelo · `main` siempre desplegable.

## Bases oficiales (resumen)
- Temática: **Transporte en la región Puno**.
- IA generativa permitida (uso libre). Lenguajes, frameworks y librerías open source permitidos.
- **Prohibido** usar código, proyectos o soluciones hechos antes del inicio del evento (incluye seeds, componentes o snippets propios previos).
- **Todo** el código se desarrolla dentro del horario oficial (se verifica en GitHub).
- El repo debe tener un `.md` con: **IA que usa**, **Skills utilizados**, **Historial de prompts** → `IA.md`.
- **Horario de commits del equipo: 1:45–4:00 pm** (intersección de las bases generales 1:30–4:00 y las reglas finales 1:45–4:15). Último commit: **3:55 pm**.
- El jurado puede pedir **sustentación técnica de autoría** → cada integrante debe poder explicar su zona.

## Reglas obligatorias (todos los agentes)

1. **Una zona por agente.** Solo modifica archivos de tu zona (ver abajo).
2. **Archivos con dueño único** (los demás piden cambios por chat, no editan):
   | Archivo | Dueño |
   |---|---|
   | `package.json`, `pnpm-lock.yaml`, `next.config.*`, `tsconfig.json`, `postcss.config.*`, `.env.example` | C |
   | `app/layout.tsx`, `app/globals.css`, `components/Map.tsx` | B |
   | `lib/types.ts` (contrato de datos), Supabase | A |
3. **No ejecutes** `git push --force`, `git reset --hard` ni borres ramas. El humano revisa y commitea **con su propia cuenta**.
4. Antes de empezar: `git status` limpio y `git pull --rebase origin main`.
5. Entrega **código completo y ejecutable** (nunca `...`, `TODO` ni fragmentos).
6. UI en **español**, responsive (mobile-first), con datos de ejemplo de Puno.
7. Prioriza **un flujo funcional** sobre muchas features a medias.
8. Si necesitas una dependencia, **pídela a C**; no la instales.
9. Commits: `feat:`, `fix:`, `ui:`, `data:`, `docs:`, `chore:`.
10. Antes de integrar a `main`: **`pnpm build` sin errores**.
11. Nunca uses el prefijo `NEXT_PUBLIC_` para secretos (se publican en el navegador).

## Zonas y agentes

### AGENTE A — Datos / Backend
**Archivos:** `lib/`, `supabase/`, `app/api/`
- **Primero (antes de 2:05 pm):** subir `lib/types.ts` y `lib/seed-data.ts` para que B y C trabajen con el contrato real.
- Proyecto Supabase, `schema.sql` (con RLS seguro) y `seed.sql`.
- Clientes Supabase (`lib/supabase.ts` público y `lib/supabase-server.ts` con service role) y capa de datos (`lib/data.ts`).
- API: rutas, reportes, confirmaciones, `plan` y asistente IA (Gemini).
- **Segundo hito (≤ 2:45 pm):** `lib/routing.ts` y `lib/heuristics.ts` (funciones puras, sin GPS ni dependencias).
- **No** toca páginas ni componentes.
- **Regla de realismo:** NO hay GPS en vehículos; congestión y disponibilidad = horarios referenciales + heurísticas + reportes.

### AGENTE B — UI core
**Archivos:** `app/page.tsx`, `app/rutas/**`, `app/layout.tsx`, `app/globals.css`, `components/`
- Shell/nav, design tokens, home (hero + buscador + mapa + reportes recientes).
- Lista y detalle de rutas (con paraderos y horarios).
- `components/Map.tsx` (Leaflet). Nadie más lo edita; C lo importa.
- Componentes de las 6 mejoras: `LineBadge`, `TripPlanCard`, `SavingsBadge`, `HeatLayer`, `NightRadar`, `VoiceButton` y el hook `useVoice` (Web Speech API; C lo usa en `/asistente`, entregar ≤ 2:45 pm).
- **No** toca `app/reportar`, `app/admin`, `app/asistente` ni `lib/`.

### AGENTE C — UI secundaria + integración/deploy
**Archivos:** `app/reportar/**`, `app/admin/**`, `app/asistente/**`, `app/manifest.ts`, archivos de config (ver tabla), `README.md`, `IA.md`, `docs/`, `prompts/`
- Scaffold inicial (**antes de 2:00 pm**), dependencias y variables de entorno.
- Formulario de reportes, panel admin y chat IA (UI).
- Deploy Vercel, README, `IA.md`, historial de prompts, QA y pitch.
- **No** toca `app/page.tsx`, `app/rutas/**`, `app/layout.tsx`, `components/` ni `lib/`.

## Contrato de datos (`lib/types.ts`, dueño A)

```ts
export type RouteType = 'urbano' | 'interprovincial' | 'turistico'
export type ReportType = 'trafico' | 'lleno' | 'tarifa' | 'accidente' | 'bloqueo' | 'ultima_unidad'
export type ReportStatus = 'pendiente' | 'atendido' | 'descartado'
export type LatLng = [number, number] // SIEMPRE [lat, lng] (orden de Leaflet, NO GeoJSON)

export type CongestionLevel = 'bajo' | 'medio' | 'alto'

export interface Route {
  id: string; name: string; type: RouteType
  line_number: string | null     // 'Línea 1' | 'Línea 11' | 'Línea 14' | 'Línea 18' | 'Línea 22' (urbanas)
  origin: string; destination: string
  fare: number          // soles (S/)
  duration_min: number
  color: string         // hex de la franja de la combi, ej. '#C2410C'
  vehicle_colors: string[]       // nombres de colores de carrocería, ej. ['Rojo', 'Blanco']
  corridors: string[]            // calles clave: 'Av. El Sol', 'Av. La Torre', 'Jr. Deustua', 'Jr. Lampa', 'Av. Floral'
  first_departure: string | null // 'HH:MM' referencial
  last_departure: string | null  // 'HH:MM' referencial (NO es GPS)
  base_wait_min: number          // espera típica en paradero sin congestión
  description: string
  polyline: LatLng[]
}
export interface Stop {
  id: string; name: string; lat: number; lng: number; route_id: string; order: number
  is_lit_safe: boolean           // paradero iluminado/seguro (radar nocturno)
  alt_stop_id: string | null     // paradero alterno aguas arriba, menos saturado
  alt_walk_blocks: number | null // cuadras a caminar (1 o 2)
  alt_tip: string | null         // texto de consejo
  bottleneck_id: string | null   // cuello de botella al que pertenece
}
export interface Bottleneck {
  id: string; name: string; lat: number; lng: number; radius_m: number
  peak_hours: string[]           // ['07:00-09:00', '12:30-14:00', '17:30-19:30']
  base_level: CongestionLevel
}
export interface Schedule { id: string; route_id: string; departure: string /* 'HH:MM' */; days: string /* 'L-V' | 'L-D' | 'S-D' */ }
export interface Report {
  id: string; type: ReportType; description: string
  lat: number; lng: number; route_id: string | null
  status: ReportStatus; confirmations: number; created_at: string // ISO
}
export interface RouteDetail { route: Route; stops: Stop[]; schedules: Schedule[] }

// --- Logica determinista (lib/routing.ts y lib/heuristics.ts, dueno A). SIN GPS. ---
export interface TripLeg { route_id: string; line_label: string; from_stop: string; to_stop: string; ride_min: number; fare: number }
export interface TripPlan {
  kind: 'directo' | 'transbordo'
  legs: TripLeg[]                // 1 o 2 tramos
  transfer_stop: string | null   // esquina/paradero exacto del transbordo
  transfer_wait_min: number      // espera estimada
  total_fare: number             // tarifa combinada
  total_min: number              // viaje + espera + caminata
}
export interface SavingsTip { stop_id: string; alt_stop_id: string; walk_blocks: number; minutes_saved: number; message: string }
export interface CongestionInfo { bottleneck_id: string; level: CongestionLevel; active_reports: number; in_peak_hour: boolean }
export interface NightRadarItem { route_id: string; line_label: string; last_departure: string; minutes_left: number; operating: boolean; last_seen_report: string | null }

// Funciones puras esperadas:
// lib/routing.ts    planTrip(origin, destination, data): TripPlan[]          // directo + 1 transbordo
// lib/heuristics.ts getCongestion(bottleneck, now, reports): CongestionInfo
//                   minutesSaved(stop, now, reports, data): SavingsTip | null
//                   getNightRadar(now, position, data): { items: NightRadarItem[]; safe_stops: Stop[] }
//                   isNightMode(now): boolean   // true desde las 20:00
```

## API acordada

| Método | Ruta | Respuesta | Acceso |
|---|---|---|---|
| GET | `/api/routes` | `Route[]` | público |
| GET | `/api/routes/[id]` | `RouteDetail` | público |
| GET | `/api/reports?status=&route_id=` | `Report[]` (recientes primero) | público |
| POST | `/api/reports` | `Report` (status `pendiente`) | público, con validación |
| POST | `/api/reports/[id]/confirm` | `Report` (+1 confirmación: "yo también lo veo") | público |
| PATCH | `/api/reports/[id]` | `Report` (body `{ status }`) | header `x-admin-password` = `ADMIN_PASSWORD` |
| GET | `/api/transport` | `{ routes, stops, schedules, bottlenecks, reports }` (para usar `lib/routing.ts` y `lib/heuristics.ts` en la UI) | público |
| GET | `/api/plan?from=&to=` | `TripPlan[]` (directos y con 1 transbordo, mejor primero) | público |
| POST | `/api/assistant` | `{ reply }` (body `{ message }`, máx. 500 caracteres) | público |

Errores: `{ error: string }` con el código HTTP adecuado (400, 401, 404, 500).

## Protocolo anti-conflictos
- Avisa por chat: `TOMO: <archivo>` / `LISTO: <rama>` / `BLOQUEO: <problema>`.
- Solo C instala dependencias (`pnpm add`).
- Un solo dueño de Supabase (A).
- `git pull --rebase origin main` antes de cada push.
- Integración con **merge commit o rebase** (NO squash: se pierde la autoría de cada integrante).
