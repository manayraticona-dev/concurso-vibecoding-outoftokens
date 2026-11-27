# PROMPT — AGENTE A (Datos / Backend)

> Pega primero `00_CONTEXTO.md` y luego este prompt.

```
TU ROL: Agente A — Datos/Backend de Chaski.

ZONA EXCLUSIVA (solo editas aquí):
- lib/            (supabase.ts, data.ts, types.ts, seed-data.ts)
- supabase/       (schema.sql, seed.sql)
- app/api/        (routes, reports, assistant)
- types/          (si aplica)

TAREA (en este orden):
1. Modelo de datos y SQL para Supabase:
   routes(id, name, type, origin, destination, fare, duration_min, color, description, polyline jsonb)
   stops(id, name, lat, lng, route_id)
   reports(id, type, description, lat, lng, route_id, status, confirmations, created_at)
   schedules(id, route_id, departure, days)
   - type de ruta: urbano | interprovincial | turistico
   - type de reporte: trafico | lleno | tarifa | accidente | bloqueo
   - RLS abierto para demo (lectura/escritura anónima) y comentario de que es demo.
2. Seed de Puno (20+ rutas y 30+ paraderos):
   Urbanas: Puno–Alto Puno, Puno–Bellavista, Puno–Salcedo, Puno–Jayllihuaya, Puno–UNA.
   Interprovinciales: Puno–Juliaca, Puno–Ilave, Puno–Azángaro, Puno–Huancané, Puno–Desaguadero.
   Turísticas: Puno–Sillustani, Puno–Muelle Lago Titicaca, Puno–Islas Uros.
   Paraderos: Terminal Terrestre, Plaza de Armas, Mercado Central, Bellavista, Alto Puno, UNA, Salcedo, Muelle.
   Coordenadas aproximadas de Puno (-15.84, -70.02).
3. lib/supabase.ts (cliente) y lib/data.ts (funciones: getRoutes, getRoute, getReports, createReport, updateReport).
   - Si faltan variables de entorno, usar `seed-data.ts` como fallback en memoria.
4. API routes (App Router):
   - GET /api/routes
   - GET /api/routes/[id]
   - GET /api/reports
   - POST /api/reports
   - PATCH /api/reports/[id]
   - POST /api/assistant  → usa Gemini si GEMINI_API_KEY existe; si no, responde por reglas
     usando las rutas (ej. "¿cómo llego al Terminal?" → sugiere rutas).
5. Tipos TypeScript exportados en lib/types.ts.

ENTREGABLE: todos los archivos completos, con rutas exactas, y un resumen del contrato de API.
No toques páginas ni componentes.
```
