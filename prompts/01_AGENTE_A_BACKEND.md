# PROMPT — AGENTE A (Datos / Backend)

> Pega primero `00_CONTEXTO.md` y luego este prompt.

```
TU ROL: Agente A — Datos/Backend de PunoWave.

ZONA EXCLUSIVA (solo editas aquí):
- lib/        (types.ts, seed-data.ts, routing.ts, heuristics.ts, supabase.ts, supabase-server.ts, data.ts, assistant.ts)
- supabase/   (schema.sql, seed.sql)
- app/api/    (routes, reports, assistant)

TAREA (en este orden):

1. PRIMERO (entregar antes de 2:05 pm, B y C dependen de esto):
   a) lib/types.ts con EXACTAMENTE el contrato de AGENTS.md:
      RouteType, ReportType, ReportStatus, LatLng = [lat, lng], Route, Stop (con order),
      Schedule, Report, RouteDetail, Bottleneck, CongestionLevel, TripPlan, TripLeg, SavingsTip,
      CongestionInfo, NightRadarItem (tal como está en AGENTS.md; ReportType incluye 'ultima_unidad').
   b) lib/seed-data.ts: export const routes, stops, schedules, reports (tipados).
      - Las 5 líneas urbanas con identidad (datos REFERENCIALES, sin GPS): Línea 1 Salcedo–Centro (rojo,
        Av. El Sol/Jr. Deustua), Línea 11 Bellavista–Mercado Unión y Dignidad (verde, Av. La Torre/Jr. Lampa),
        Línea 14 Jayllihuaya–Centro (azul, Av. Floral/Jr. Deustua), Línea 18 Centro–Alto Puno (amarillo,
        Jr. Lampa/Av. La Torre), Línea 22 Centro–Mirador Puma Uta (naranja, Av. El Sol/Jr. Lampa).
        Cada una con line_number, color, vehicle_colors, corridors, first/last_departure, base_wait_min.
      - export const bottlenecks: Óvalo Ramón Castilla, Mercado Unión y Dignidad, Av. La Torre
        (peak_hours ['07:00-09:00','12:30-14:00','17:30-19:30']).
      - Stops: >= 8 con is_lit_safe = true y >= 6 con alt_stop_id + alt_walk_blocks (1–2) + alt_tip.
      - Reportes de ejemplo: incluir 'lleno', 'trafico' y 'ultima_unidad'.
      - 13 rutas:
        Urbanas: Puno–Alto Puno, Puno–Bellavista, Puno–Salcedo, Puno–Jayllihuaya, Puno–UNA.
        Interprovinciales: Puno–Juliaca, Puno–Ilave, Puno–Azángaro, Puno–Huancané, Puno–Desaguadero.
        Turísticas: Puno–Sillustani, Puno–Muelle Lago Titicaca, Puno–Islas Uros.
      - 25+ paraderos (Terminal Terrestre, Plaza de Armas, Mercado Central, Bellavista,
        Alto Puno, UNA Puno, Salcedo, Muelle, etc.), coordenadas aproximadas cerca de (-15.84, -70.02).
        Las interprovinciales usan coordenadas aproximadas de cada ciudad destino.
      - polyline: 4–8 puntos [lat, lng] por ruta.
      - 2–4 horarios por ruta ('HH:MM', days 'L-D' / 'L-V' / 'S-D').
      - 6 reportes de ejemplo con distintos tipos y estados.
      - Tarifas realistas en soles (urbano ~S/ 1.00–1.50, interprovincial S/ 4–15).
      Todo escrito desde cero durante el evento.

1b. SEGUNDO HITO (antes de 2:45 pm), funciones PURAS y deterministas (sin GPS, sin dependencias):
   - lib/routing.ts: planTrip(origin, destination, data) -> TripPlan[]: rutas directas (origen y destino en la
     misma ruta) y con 1 transbordo (dos rutas que comparten paradero). Ordenar por total_min; incluir
     transfer_stop, transfer_wait_min (base_wait_min) y total_fare combinada. Ej.: Salcedo -> Alto Puno.
   - lib/heuristics.ts: isNightMode(now) (>= 20:00), getCongestion(bottleneck, now, reports) (franja de hora punta
     + reportes lleno/trafico de los últimos 30 min ponderados por confirmations -> bajo|medio|alto),
     minutesSaved(stop, now, reports, data) -> SavingsTip | null (ahorro = espera_aquí + viaje_aquí -
     (2 min * cuadras + espera_alterno + viaje_alterno); message tipo "Si caminas 2 cuadras hasta Jr. Lampa y
     tomas la Línea 18 en vez de esperar aquí, te ahorras 14 min en el frío"),
     getNightRadar(now, position, data) (líneas operando según last_departure + reportes 'ultima_unidad' +
     paraderos is_lit_safe más cercanos).

2. supabase/schema.sql:
   - Tablas routes, stops, bottlenecks, schedules, reports (columnas = contrato; polyline jsonb;
     created_at timestamptz default now(); confirmations int default 0;
     status text default 'pendiente' con CHECK de los 3 valores; CHECK de type).
   - RLS ACTIVADO:
     * routes, stops, schedules: SELECT para anon.
     * reports: SELECT e INSERT para anon (el INSERT solo con status 'pendiente' y confirmations 0).
     * Sin UPDATE/DELETE para anon: los cambios de estado y confirmaciones se hacen desde
       app/api con SUPABASE_SERVICE_ROLE_KEY.
   - supabase/seed.sql generado a partir de los mismos datos de seed-data.ts.

3. Clientes y capa de datos:
   - lib/supabase.ts: cliente con NEXT_PUBLIC_SUPABASE_URL + ANON_KEY (o null si faltan).
   - lib/supabase-server.ts: cliente con SERVICE_ROLE_KEY, importar SOLO desde app/api
     (agrega `import 'server-only'` si el paquete existe; si no, coméntalo y pídelo a C).
   - lib/data.ts: getRoutes, getRouteDetail, getReports(filters), createReport,
     confirmReport, updateReportStatus.
   - Fallback: si no hay variables de Supabase, las lecturas usan seed-data.ts y las
     escrituras usan un arreglo en memoria con un console.warn("modo demo sin Supabase").
     (En Vercel la memoria NO persiste entre requests: en producción Supabase es obligatorio.)

4. API routes (App Router, Next 15: `params` es una Promise → `const { id } = await params`):
   - GET  /api/routes                → Route[]
   - GET  /api/plan?from=&to=        → TripPlan[] (usa lib/routing.ts)
   - GET  /api/routes/[id]           → RouteDetail | 404
   - GET  /api/reports?status=&route_id= → Report[] (recientes primero, máx. 100)
   - POST /api/reports               → valida type, description (1–300 caracteres),
                                       lat/lng numéricos, route_id opcional → 201 Report
   - POST /api/reports/[id]/confirm  → +1 confirmations → Report
   - PATCH /api/reports/[id]         → exige header x-admin-password === process.env.ADMIN_PASSWORD
                                       (si no coincide → 401); body { status } validado.
   - POST /api/assistant             → body { message } (1–500 caracteres).
       * Si hay GEMINI_API_KEY: llama a la API REST de Gemini con fetch (sin SDK) usando
         process.env.GEMINI_MODEL ?? 'gemini-2.5-flash', timeout de 10 s (AbortController),
         con un system prompt que incluya un resumen de las rutas (línea, colores, corredores, origen,
         destino, tarifa, duración, última salida) y la congestión actual y pida respuestas cortas en español sobre transporte en Puno.
       * Si no hay key, hay error o timeout: respuesta por reglas (lib/assistant.ts) que busca
         lugares mencionados en las rutas/paraderos y sugiere rutas con tarifa y duración.
       * Responde siempre { reply }.
   - Errores: { error: string } con 400/401/404/500.

ENTREGABLE: todos los archivos completos con rutas exactas y un resumen del contrato de API.
No toques páginas ni componentes. No instales dependencias (pídeselas a C).
```
