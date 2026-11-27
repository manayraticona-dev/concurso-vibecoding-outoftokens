# PROYECTO — CHASKI (Transporte en Puno)

> Tagline: **"Tu ruta en Puno, sin vueltas."**
> Competencia: LA COPA SISTEMAS 2026 · Vibe Coding · 27 nov 2026 · 1:30–4:00 pm

---

## 1. Problema

En Puno no existe información clara y centralizada del transporte:
- Rutas y paraderos urbanos poco conocidos (combis, taxis).
- Tarifas variables y sin referencia.
- Horarios e interprovinciales dispersos.
- Incidentes (tráfico, bloqueos, lleno, cobros abusivos) sin reporte ciudadano.
- Turistas y locales pierden tiempo y dinero; inseguridad en horarios nocturnos.

## 2. Solución

**Chaski**: plataforma web (PWA responsive) de información y reporte colaborativo del transporte en la región Puno.

### Funcionalidades MVP
1. **Mapa interactivo** con rutas y paraderos (Leaflet + OpenStreetMap, sin API key).
2. **Buscador de ruta**: origen → destino, con tarifa y duración estimada.
3. **Reportes colaborativos** en tiempo real (tráfico, lleno, tarifa, accidente, bloqueo) con geolocalización.
4. **Asistente IA** (Gemini) que responde consultas de transporte usando los datos de la app.
5. **Panel admin** para gestionar reportes (pendiente/atendido).
6. **Responsive/PWA** para usar desde el celular.

### Toque ganador (creatividad)
- Nombre local (**Chaski** = mensajero andino).
- Mapa con rutas reales de Puno (urbanas, interprovinciales y turísticas).
- Reportes ciudadanos con confirmaciones ("yo también lo veo").
- Asistente IA en lenguaje natural.

## 3. Stack decidido

| Capa | Tecnología | Motivo |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | rápido, deploy 1 clic, ideal para IA |
| Estilos | **Tailwind CSS + shadcn/ui** | UI profesional en minutos |
| Mapa | **Leaflet + react-leaflet + OpenStreetMap** | gratis, sin API key |
| Base de datos | **Supabase (Postgres)** | gratis, rápido, sin backend propio |
| IA | **Gemini API** (fallback por reglas) | gratis, integración simple |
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
    reports/[id]/route.ts   (A) PATCH estado
    assistant/route.ts      (A) POST chat IA
components/             (B) Map, RouteCard, SearchBox, ...
lib/                    (A) supabase, data, types
supabase/               (A) schema.sql, seed.sql
prompts/                (equipo) prompts usados
IA.md                   (C) IA usada, skills, historial
```

## 5. Modelo de datos (Supabase)

```sql
routes(id, name, type, origin, destination, fare, duration_min, color, description, polyline jsonb)
stops(id, name, lat, lng, route_id)
reports(id, type, description, lat, lng, route_id, status, confirmations, created_at)
schedules(id, route_id, departure, days)
```

Tipos de ruta: `urbano` · `interprovincial` · `turistico`.
Tipos de reporte: `trafico` · `lleno` · `tarifa` · `accidente` · `bloqueo`.

## 6. Datos semilla (Puno)

- **Urbanas:** Puno–Alto Puno, Puno–Bellavista, Puno–Salcedo, Puno–Jayllihuaya, Puno–UNA.
- **Interprovinciales:** Puno–Juliaca, Puno–Ilave, Puno–Azángaro, Puno–Huancané, Puno–Desaguadero.
- **Turísticas:** Puno–Sillustani, Puno–Muelle Lago Titicaca, Puno–Islas Uros.
- **Paraderos:** Terminal Terrestre, Plaza de Armas, Mercado Central, Bellavista, Alto Puno, UNA Puno, Salcedo, Muelle.

## 7. Limitaciones (asumidas y explicadas al jurado)

- **No hay GPS real** de vehículos: datos semilla + reportes ciudadanos + estimaciones.
- **Sin pagos** ni reservas de asientos.
- **Auth simplificada**: admin con clave por variable de entorno.
- **Límites free tier**: Gemini, Supabase, Vercel.
- **Tiles OSM**: uso razonable para demo.
- **Coordenadas aproximadas** de rutas/paraderos.
- **Todo el código** se escribe dentro del horario oficial.

## 8. Cronograma (2 h restantes)

| Bloque | A (Datos/Backend) | B (UI core) | C (UI secundaria + deploy) |
|---|---|---|---|
| 0:00–0:10 | Supabase + schema | layout + design tokens | scaffold + repo + deploy |
| 0:10–0:35 | seed + API rutas | home + mapa | formulario reportes |
| 0:35–1:00 | API reportes + IA | rutas lista/detalle | admin + chat UI |
| 1:00–1:25 | integración/QA | integración/QA | deploy + QA |
| 1:25–1:50 | fixes | polish | README + IA.md + historial |
| 1:50–2:00 | commit final | commit final | pitch + verificación |

## 9. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Supabase tarda | Fallback: seed JSON + `localStorage` |
| Leaflet rompe SSR | `dynamic(..., { ssr:false })` |
| Gemini sin cuota | Respuestas por reglas con los datos de rutas |
| Conflictos git | Zonas por agente + rebase antes de push |
| Falta de tiempo | MVP primero; IA y extras al final |

## 10. Criterios de evaluación → cómo los cubrimos

- **Repositorio (10%)**: commits de los 3, README, `IA.md`, prompts.
- **Funcionalidad (15%)**: mapa + búsqueda + reportes funcionando.
- **Creatividad (15%)**: Chaski, datos locales, reportes ciudadanos, IA.
- **Calidad técnica (15%)**: TypeScript, componentes, capas.
- **URL publicada (15%)**: Vercel desde temprano.
- **Uso de IA (15%)**: `IA.md` + historial de prompts.
- **Sustentación (15%)**: guion + demo en vivo.
