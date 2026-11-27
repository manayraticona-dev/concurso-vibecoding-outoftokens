# PROYECTO — CHASKI (Transporte en Puno)

> Tagline: **"Tu ruta en Puno, sin vueltas."**
> Competencia: LA COPA SISTEMAS 2026 · Vibe Coding · 27 nov 2026 · commits 1:45–4:00 pm (ver `BASES.md`)

---

## 1. Problema

En Puno no existe información clara y centralizada del transporte:
- Rutas y paraderos urbanos poco conocidos (combis, taxis).
- Tarifas variables y sin referencia.
- Horarios e interprovinciales dispersos.
- Incidentes (tráfico, bloqueos, lleno, cobros abusivos) sin reporte ciudadano.
- Turistas y locales pierden tiempo y dinero; inseguridad en horarios nocturnos.

## 2. Solución

**Chaski**: plataforma web responsive (instalable en el celular) de información y reporte colaborativo del transporte en la región Puno.

### Funcionalidades MVP
1. **Mapa interactivo** con rutas y paraderos (Leaflet + OpenStreetMap, sin API key).
2. **Buscador de ruta**: origen → destino, con tarifa y duración estimada.
3. **Reportes colaborativos** en tiempo real (tráfico, lleno, tarifa, accidente, bloqueo) con geolocalización.
4. **Asistente IA** (Gemini) que responde consultas de transporte usando los datos de la app.
5. **Panel admin** para gestionar reportes (pendiente/atendido/descartado), protegido con clave validada en el servidor.
6. **Responsive (mobile-first)** + `manifest` para instalarla en el celular.

### Toque ganador (creatividad)
- Nombre local (**Chaski** = mensajero andino).
- Mapa con rutas reales de Puno (urbanas, interprovinciales y turísticas).
- Reportes ciudadanos con confirmaciones ("yo también lo veo").
- Asistente IA en lenguaje natural.

## 3. Stack decidido

| Capa | Tecnología | Motivo |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | rápido, deploy 1 clic, ideal para IA |
| Estilos | **Tailwind CSS + lucide-react** | UI rápida sin setup extra (se descartó shadcn/ui para ahorrar tiempo) |
| Mapa | **Leaflet + react-leaflet + OpenStreetMap** | gratis, sin API key |
| Base de datos | **Supabase (Postgres)** | gratis, rápido, sin backend propio |
| IA | **Gemini API** vía REST (modelo en `GEMINI_MODEL`, fallback por reglas) | gratis, integración simple |
| Deploy | **Vercel** | URL pública inmediata |
| Gestor | **pnpm** | rápido y consistente |

## 4. Arquitectura

```
app/
  layout.tsx            (B) shell + nav
  page.tsx              (B) home: hero + buscador + mapa + reportes recientes
  rutas/page.tsx        (B) lista de rutas + filtros
  rutas/[id]/page.tsx   (B) detalle: mapa, paraderos, tarifa, horarios
  reportar/page.tsx     (C) formulario de reporte
  asistente/page.tsx    (C) chat IA
  admin/page.tsx        (C) panel de reportes
  api/
    routes/route.ts         (A) GET rutas
    routes/[id]/route.ts    (A) GET detalle
    reports/route.ts        (A) GET/POST reportes
    reports/[id]/route.ts   (A) PATCH estado (requiere x-admin-password)
    reports/[id]/confirm/route.ts (A) POST "yo también lo veo"
    assistant/route.ts      (A) POST chat IA
  manifest.ts           (C) instalación en el celular
components/             (B) Map, MapClient, RouteCard, SearchBox, ...
lib/                    (A) types, seed-data, supabase, supabase-server, data, assistant
supabase/               (A) schema.sql, seed.sql
prompts/                (equipo) prompts usados
IA.md                   (C) IA usada, skills, historial
```

## 5. Modelo de datos (Supabase)

```sql
routes(id, name, type, origin, destination, fare, duration_min, color, description, polyline jsonb)  -- polyline: [[lat,lng],...]
stops(id, name, lat, lng, route_id, "order")
reports(id, type, description, lat, lng, route_id, status, confirmations, created_at)
schedules(id, route_id, departure, days)
```

Tipos de ruta: `urbano` · `interprovincial` · `turistico`.
Tipos de reporte: `trafico` · `lleno` · `tarifa` · `accidente` · `bloqueo`.
Estados de reporte: `pendiente` · `atendido` · `descartado`.
Contrato TypeScript completo y API: ver `AGENTS.md`.

**Seguridad (RLS):** anónimos solo leen rutas/paraderos/horarios y leen/crean reportes.
Cambios de estado y confirmaciones pasan por `app/api` con la service role key (solo servidor).

## 6. Datos semilla (Puno)

- **Urbanas:** Puno–Alto Puno, Puno–Bellavista, Puno–Salcedo, Puno–Jayllihuaya, Puno–UNA.
- **Interprovinciales:** Puno–Juliaca, Puno–Ilave, Puno–Azángaro, Puno–Huancané, Puno–Desaguadero.
- **Turísticas:** Puno–Sillustani, Puno–Muelle Lago Titicaca, Puno–Islas Uros.
- **Paraderos (25+):** Terminal Terrestre, Plaza de Armas, Mercado Central, Bellavista, Alto Puno, UNA Puno, Salcedo, Muelle, y paraderos intermedios de cada ruta.
- **Total:** 13 rutas, 25+ paraderos, 2–4 horarios por ruta, 6 reportes de ejemplo. Todo escrito durante el evento.

## 7. Limitaciones (asumidas y explicadas al jurado)

- **No hay GPS real** de vehículos: datos semilla + reportes ciudadanos + estimaciones.
- **Sin pagos** ni reservas de asientos.
- **Auth simplificada**: admin con una clave (`ADMIN_PASSWORD`) validada en el servidor; sin cuentas de usuario.
- **Reportes anónimos**: sin login; se mitiga con validación de datos y moderación desde el panel admin.
- **Límites free tier**: Gemini, Supabase, Vercel.
- **Tiles OSM**: uso razonable para demo.
- **Coordenadas aproximadas** de rutas/paraderos.
- **Todo el código** se escribe dentro del horario oficial.

## 8. Cronograma (commits 1:45–4:00 pm)

| Hora | A (Datos/Backend) | B (UI core) | C (UI secundaria + deploy) |
|---|---|---|---|
| 1:45–2:05 | `lib/types.ts` + `lib/seed-data.ts` | layout + design tokens | scaffold (≤ 2:00) + Vercel |
| 2:05–2:35 | Supabase schema/seed + API rutas | home + mapa (con seed-data) | formulario reportes |
| 2:35–3:05 | API reportes + confirm + IA | rutas lista/detalle | admin + chat UI + manifest |
| 3:05–3:30 | integración/QA | cambiar a `fetch('/api/...')` + QA | variables Vercel + QA |
| 3:30–3:45 | fixes | polish | README + IA.md + historial |
| 3:45–3:55 | **último commit** | **último commit** | último commit + verificación del deploy |
| 4:00–5:00 | sustentación | sustentación | pitch + demo |

## 9. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Supabase tarda | Lecturas desde `lib/seed-data.ts`; escrituras en memoria solo en local (en Vercel no persisten) |
| Leaflet rompe SSR | `dynamic(..., { ssr:false })` dentro de un Client Component + import de `leaflet.css` |
| Gemini sin cuota / modelo retirado | Modelo configurable (`GEMINI_MODEL`), timeout 10 s y respuestas por reglas |
| Conflictos git | Zonas por agente, archivos con dueño único, rebase antes de push |
| Scaffold pisa los docs | `create-next-app@15` en carpeta temporal + `cp -rn` |
| Pérdida de autoría | Cada integrante commitea con su cuenta; merge sin squash |
| Commit fuera de horario | Último commit 3:55 pm (cumple ambas versiones del horario) |
| Falta de tiempo | MVP primero; IA y extras al final |

## 10. Criterios de evaluación → cómo los cubrimos

> Fuente: bases generales del concurso (ver `BASES.md`). Desempate: **Funcionalidad**.

- **Repositorio (10%)**: commits de los 3 (cada uno con su cuenta, 1:45–4:00 pm), README, `IA.md`, prompts.
- **Funcionalidad (15%)**: mapa + búsqueda + reportes funcionando.
- **Creatividad (15%)**: Chaski, datos locales, reportes ciudadanos, IA.
- **Calidad técnica (15%)**: TypeScript, componentes, capas.
- **URL publicada (15%)**: Vercel desde temprano.
- **Uso de IA (15%)**: `IA.md` + historial de prompts.
- **Sustentación (15%)**: guion + demo en vivo.
