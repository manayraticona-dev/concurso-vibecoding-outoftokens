# PROYECTO — PunoWave (Transporte en Puno)

> Tagline: **"Surfea la ola del transporte en Puno."** · antes: *Chaski — Tu ruta en Puno, sin vueltas.*
> Competencia: LA COPA SISTEMAS 2026 · Vibe Coding · 27 nov 2026 · commits 1:45–4:00 pm (ver `BASES.md`)
> Nombre: **PunoWave** = la "ola" de combis, el oleaje del Titicaca y la ola de pasajeros en hora punta. **Chaski** (mensajero andino) queda como nombre del **copiloto de voz** ("Oye Chaski").

---

## 1. Problema

En Puno no existe información clara y centralizada del transporte:
- Rutas y paraderos urbanos poco conocidos (combis, taxis); el pasajero reconoce la combi por **número y color**, no por un mapa.
- Tarifas variables y sin referencia.
- Horarios e interprovinciales dispersos; no se sabe **cuál es la última unidad** de la noche.
- Cuellos de botella (Óvalo Ramón Castilla, Mercado Unión y Dignidad, Av. La Torre) que hacen esperar de pie y con frío.
- Incidentes (tráfico, bloqueos, lleno, cobros abusivos) sin reporte ciudadano.
- Turistas y locales pierden tiempo y dinero; inseguridad en horarios nocturnos.

## 2. Solución

**PunoWave**: plataforma web responsive (instalable en el celular) de información y reporte colaborativo del transporte en la región Puno.

### Regla de realismo (obligatoria): CERO GPS en vehículos
Las combis y taxis de Puno no usan ni usarán GPS público. **Todo** cálculo de congestión, disponibilidad o últimas unidades se basa en:
1. **Horarios operativos referenciales** por línea (`last_departure`, `schedules`).
2. **Heurísticas** de hora punta y de hora nocturna (lógica determinista en TypeScript).
3. **Reportes colaborativos** de pasajeros en tiempo real (`lleno`, `trafico`, `ultima_unidad`).

### Funcionalidades MVP
1. **Mapa interactivo** con rutas, paraderos y zonas de congestión (Leaflet + OpenStreetMap, sin API key).
2. **Buscador de ruta** origen → destino con **rutas directas y con 1 transbordo**, tarifa y duración.
3. **Reportes colaborativos** (tráfico, lleno, tarifa, accidente, bloqueo, última unidad) con geolocalización y confirmaciones ("yo también lo veo").
4. **Asistente IA** (Gemini) con datos de la app + **copiloto de voz "Oye Chaski"**.
5. **Panel admin** de reportes (pendiente/atendido/descartado), clave validada en el servidor.
6. **Responsive (mobile-first)** + `manifest` para instalarla en el celular.

### Las 6 mejoras clave

**M1 · ¿Qué línea tomo? (identidad visual de combis).**
Cada ruta urbana tiene `line_number` ("Línea 1", "Línea 11", "Línea 14", "Línea 18", "Línea 22"), `color` (franja distintiva, hex), `vehicle_colors` (nombres de colores de la carrocería), `corridors` (calles por donde pasa/desvía: Av. El Sol, Av. La Torre, Jr. Deustua, Jr. Lampa, Av. Floral) y `last_departure`. UI: componente `LineBadge` (número + color) y chips de calles en lista, detalle y resultados de búsqueda.

**M2 · Transbordos sincronizados.**
`lib/routing.ts` resuelve **directo** (origen y destino en la misma ruta) o **1 transbordo** (dos rutas que comparten un paradero). Resultado paso a paso: *Línea A → paradero exacto de transbordo → espera estimada → Línea B → tarifa total combinada*. Ejemplo: **Salcedo → Alto Puno / Mirador Puma Uta**. Se ordenan por tiempo total (viaje + espera + caminata) y se muestra el mejor.

**M3 · Mapa de calor de hora punta y paraderos alternos.**
Tabla `bottlenecks` (Óvalo Ramón Castilla, Mercado Unión y Dignidad, Av. La Torre) con franjas de hora punta. `lib/heuristics.ts#getCongestion` combina **franja horaria + reportes activos** (`lleno`/`trafico` de los últimos 30 min, ponderados por `confirmations`) → nivel `bajo|medio|alto`. En el mapa: círculos de calor. En `stops`: `alt_stop_id`, `alt_walk_blocks`, `alt_tip` para sugerir caminar 1–2 cuadras a un paradero aguas arriba menos saturado, donde las combis aún pasan con asientos libres.

**M4 · Minutos de Vida Ahorrados (inspirado en *In Time*).**
Cada recomendación (ruta o paradero alterno) calcula y destaca los **minutos netos ahorrados** con `lib/heuristics.ts#minutesSaved`:
`ahorro = espera_aquí(congestión) + viaje_aquí − (caminata + espera_alterno + viaje_alterno)` (caminata ≈ 2 min por cuadra; espera = `base_wait_min` × factor de congestión). UI: tarjeta "Si caminas 2 cuadras hasta Jr. Lampa y tomas la Línea 18 en vez de esperar aquí, te ahorras 14 min en el frío".

**M5 · Radar Nocturno de Últimas Unidades.**
Modo activable a mano o **automático desde las 8:00 pm**. Sin GPS: cruza la hora actual con `last_departure` por línea, reportes recientes `ultima_unidad` y el flag `is_lit_safe` de `stops`. Muestra en el mapa los **paraderos iluminados/seguros más cercanos** y **qué líneas siguen operando** (con cuánto falta para su última salida). `lib/heuristics.ts#getNightRadar`.

**M6 · Copiloto de voz "Oye Chaski".**
Web Speech API nativa: `SpeechRecognition` (es-PE/es-ES) para escuchar + `speechSynthesis` para responder en audio; ideal para consultar con las manos en los bolsillos por el frío. Hook `components/useVoice.ts` + botón flotante `VoiceButton` en Home (B) y uso en `/asistente` (C), manteniendo el chat escrito como alternativa. Si el navegador no la soporta: se oculta el micrófono y queda el chat.

### Toque ganador (creatividad)
- Marca local: **PunoWave** + copiloto **Chaski**.
- Lenguaje del pasajero puneño: "¿qué línea tomo?", colores y números de combi.
- Transbordos y paraderos alternos con **minutos de vida ahorrados**.
- Radar nocturno de últimas unidades y paraderos iluminados.
- Todo **sin GPS**: honesto y viable.

## 3. Stack decidido

| Capa | Tecnología | Motivo |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | rápido, deploy 1 clic, ideal para IA |
| Estilos | **Tailwind CSS + lucide-react** | UI rápida sin setup extra (se descartó shadcn/ui) |
| Mapa | **Leaflet + react-leaflet + OpenStreetMap** | gratis, sin API key |
| Base de datos | **Supabase (Postgres)** | gratis, rápido, sin backend propio |
| IA | **Gemini API** vía REST (`GEMINI_MODEL`, fallback por reglas) | gratis, integración simple |
| Voz | **Web Speech API** (nativa del navegador) | cero dependencias |
| Lógica | **TypeScript determinista** (`lib/routing.ts`, `lib/heuristics.ts`) | sin servicios externos |
| Deploy | **Vercel** | URL pública inmediata |
| Gestor | **pnpm** | rápido y consistente |

## 4. Arquitectura

```
app/
  layout.tsx            (B) shell + nav + modo nocturno
  page.tsx              (B) home: hero + buscador (directo/transbordo) + mapa de calor + radar + reportes + botón de voz
  rutas/page.tsx        (B) lista de rutas con LineBadge + filtros
  rutas/[id]/page.tsx   (B) detalle: mapa, paraderos (alterno / iluminado), corredores, horarios, última salida
  reportar/page.tsx     (C) formulario de reporte (incluye "última unidad vista")
  asistente/page.tsx    (C) chat IA + voz (usa useVoice de B)
  admin/page.tsx        (C) panel de reportes
  api/
    routes/route.ts         (A) GET rutas
    routes/[id]/route.ts    (A) GET detalle
    reports/route.ts        (A) GET/POST reportes
    reports/[id]/route.ts   (A) PATCH estado (x-admin-password)
    reports/[id]/confirm/route.ts (A) POST "yo también lo veo"
    plan/route.ts           (A) GET ?from=&to= -> TripPlan[] (usa lib/routing.ts)
    assistant/route.ts      (A) POST chat IA (contexto: rutas + congestión + radar)
  manifest.ts           (C) instalación en el celular
components/             (B) Map, MapClient, RouteCard, SearchBox, LineBadge, TripPlanCard,
                            SavingsBadge, NightRadar, HeatLayer, VoiceButton, useVoice
lib/                    (A) types, seed-data, routing, heuristics, supabase, supabase-server, data, assistant
supabase/               (A) schema.sql, seed.sql
prompts/                (equipo) prompts usados
IA.md                   (C) IA usada, skills, historial (archivo .md exigido por las bases)
```

Dependencias entre zonas: A entrega `types.ts` + `seed-data.ts` (≤ 2:05) y luego `routing.ts` + `heuristics.ts` (≤ 2:45). B y C **importan** funciones puras de `lib/` (solo lectura) y llaman a la API; B entrega `useVoice.ts` (≤ 2:45) para que C lo use en `/asistente`.

## 5. Modelo de datos (Supabase)

```sql
routes(id, name, type, line_number, origin, destination, fare, duration_min, color,
       vehicle_colors text[], corridors text[], first_departure, last_departure,
       base_wait_min, description, polyline jsonb)          -- polyline: [[lat,lng],...]
stops(id, name, lat, lng, route_id, "order", is_lit_safe boolean,
      alt_stop_id, alt_walk_blocks int, alt_tip text, bottleneck_id)
bottlenecks(id, name, lat, lng, radius_m, peak_hours text[], base_level)   -- 'bajo'|'medio'|'alto'
reports(id, type, description, lat, lng, route_id, status, confirmations, created_at)
schedules(id, route_id, departure, days)
```

Tipos de ruta: `urbano` · `interprovincial` · `turistico`.
Tipos de reporte: `trafico` · `lleno` · `tarifa` · `accidente` · `bloqueo` · `ultima_unidad`.
Estados de reporte: `pendiente` · `atendido` · `descartado`.
Contrato TypeScript completo y API: ver `AGENTS.md` (`lib/types.ts`).

**Seguridad (RLS):** anónimos leen rutas/paraderos/horarios/cuellos de botella y leen/crean reportes.
Cambios de estado y confirmaciones pasan por `app/api` con la service role key (solo servidor).

## 6. Datos semilla (Puno)

> Los datos son **referenciales** (líneas, colores y calles ilustrativos, coordenadas aproximadas) y deben validarse con el equipo; se avisa al jurado.

**Líneas urbanas (combis):**

| Línea | Tramo referencial | Color (franja) | Corredores |
|---|---|---|---|
| Línea 1 | Salcedo ↔ Centro (Plaza de Armas) | rojo | Av. El Sol, Jr. Deustua |
| Línea 11 | Bellavista ↔ Mercado Unión y Dignidad | verde | Av. La Torre, Jr. Lampa |
| Línea 14 | Jayllihuaya ↔ Centro | azul | Av. Floral, Jr. Deustua |
| Línea 18 | Centro ↔ Alto Puno | amarillo | Jr. Lampa, Av. La Torre |
| Línea 22 | Centro ↔ Mirador Puma Uta | naranja | Av. El Sol, Jr. Lampa |

- Más urbanas: Puno–UNA. Transbordo de ejemplo: **Salcedo → Alto Puno** = Línea 1 → *Plaza de Armas / Jr. Lampa* → Línea 18.
- **Interprovinciales:** Puno–Juliaca, Puno–Ilave, Puno–Azángaro, Puno–Huancané, Puno–Desaguadero.
- **Turísticas:** Puno–Sillustani, Puno–Muelle Lago Titicaca, Puno–Islas Uros.
- **Cuellos de botella:** Óvalo Ramón Castilla, Mercado Unión y Dignidad, Av. La Torre (franjas 07:00–09:00, 12:30–14:00, 17:30–19:30).
- **Paraderos (25+):** Terminal Terrestre, Plaza de Armas, Mercado Central, Mercado Unión y Dignidad, Óvalo Ramón Castilla, Av. La Torre, Jr. Lampa, Bellavista, Alto Puno, Mirador Puma Uta, UNA Puno, Salcedo, Muelle… con **al menos 6 paraderos con alterno** (`alt_stop_id`) y **8 con `is_lit_safe = true`**.
- **Total:** 13+ rutas (5 líneas con identidad), 25+ paraderos, 3 cuellos de botella, 2–4 horarios por ruta (con `last_departure`), 8 reportes de ejemplo (incluye `lleno`, `trafico` y `ultima_unidad`). Todo escrito durante el evento.

## 7. Limitaciones (asumidas y explicadas al jurado)

- **NO hay GPS de vehículos ni lo habrá:** las combis y taxis de Puno no lo usan. La congestión y disponibilidad son **estimaciones** (horarios referenciales + heurísticas + reportes de pasajeros), nunca posiciones en vivo.
- **Horarios y últimas salidas referenciales:** pueden variar; los reportes `ultima_unidad` ayudan a corregirlos.
- **Sin pagos** ni reservas de asientos.
- **Auth simplificada**: admin con una clave (`ADMIN_PASSWORD`) validada en el servidor; sin cuentas de usuario.
- **Reportes anónimos**: se mitigan con validación y moderación desde el panel admin.
- **Web Speech API**: depende del navegador (Chrome/Edge/Safari móvil); requiere HTTPS y permiso de micrófono; el chat escrito es el respaldo.
- **Transbordos:** máximo 1 por trayecto en el MVP.
- **Límites free tier**: Gemini, Supabase, Vercel. **Tiles OSM**: uso razonable para demo.
- **Coordenadas aproximadas** de rutas/paraderos.
- **Todo el código** se escribe dentro del horario oficial.

## 8. Cronograma (commits 1:45–4:00 pm)

| Hora | A (Datos/Backend) | B (UI core) | C (UI secundaria + deploy) |
|---|---|---|---|
| 1:45–2:05 | `lib/types.ts` + `lib/seed-data.ts` (líneas, bottlenecks, `is_lit_safe`, alternos) | layout + design tokens + `LineBadge` | scaffold (≤ 2:00) + Vercel |
| 2:05–2:35 | `lib/routing.ts` (directo + 1 transbordo) + schema/seed Supabase | home + mapa + `SearchBox` | formulario reportes (con `ultima_unidad`) |
| 2:35–3:05 | `lib/heuristics.ts` (congestión, `minutesSaved`, radar nocturno) + API reportes/plan | `useVoice` + `VoiceButton` + `TripPlanCard` + `SavingsBadge` + `HeatLayer` | admin + chat UI con voz + manifest |
| 3:05–3:30 | API asistente con contexto + integración/QA | rutas lista/detalle + `NightRadar` + `fetch('/api/...')` | variables Vercel + QA |
| 3:30–3:45 | fixes | polish | README + IA.md + historial |
| 3:45–3:55 | **último commit** | **último commit** | último commit + verificación del deploy |
| 4:00–5:00 | sustentación | sustentación | pitch + demo |

**Prioridad si falta tiempo:** M1 y M2 (núcleo) → M3/M4 → M5 → M6. Cada una es independiente y la app sigue funcionando sin las posteriores.

## 9. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Supabase tarda | Lecturas desde `lib/seed-data.ts`; escrituras en memoria solo en local |
| Leaflet rompe SSR | `dynamic(..., { ssr:false })` dentro de un Client Component + `leaflet.css` |
| Gemini sin cuota / modelo retirado | `GEMINI_MODEL`, timeout 10 s y respuestas por reglas |
| Web Speech no soportado | Detectar `SpeechRecognition ?? webkitSpeechRecognition`; ocultar micrófono |
| Datos de líneas inexactos | Marcados como referenciales; reportes ciudadanos los corrigen |
| Sobre-ingeniería | Lógica pura y determinista, sin librerías extra; MVP primero |
| Conflictos git | Zonas por agente, archivos con dueño único, rebase antes de push |
| Scaffold pisa los docs | `create-next-app@15` en carpeta temporal + `cp -rn` |
| Pérdida de autoría | Cada integrante commitea con su cuenta; merge sin squash |
| Commit fuera de horario | Último commit 3:55 pm |

## 10. Criterios de evaluación → cómo los cubrimos

> Fuente: bases del concurso (ver `BASES.md`). Desempate: **Funcionalidad**.

- **Repositorio (10%)**: commits de los 3 (1:45–4:00 pm), README, `IA.md`, `prompts/`.
- **Funcionalidad (15%)**: mapa + búsqueda con transbordo + reportes + radar nocturno funcionando.
- **Creatividad (15%)**: PunoWave, "¿qué línea tomo?", minutos ahorrados, copiloto de voz, sin GPS.
- **Calidad técnica (15%)**: TypeScript, lógica pura testeable (`routing`, `heuristics`), capas.
- **URL publicada (15%)**: Vercel desde temprano.
- **Uso de IA (15%)**: `IA.md` (IA, skills, historial de prompts con el prompt de mejoras).
- **Sustentación (15%)**: guion + demo (buscar Salcedo → Alto Puno, activar modo nocturno, "Oye Chaski").
