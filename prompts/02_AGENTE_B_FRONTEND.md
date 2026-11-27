# PROMPT — AGENTE B (UI core)

> Pega primero `00_CONTEXTO.md` y luego este prompt.

```
TU ROL: Agente B — UI core de PunoWave.

ZONA EXCLUSIVA (solo editas aquí):
- app/layout.tsx
- app/globals.css
- app/page.tsx
- app/rutas/page.tsx
- app/rutas/[id]/page.tsx
- components/  (Map, MapClient, RouteCard, SearchBox, Header, Footer, TypeBadge, ReportList, etc.)

DATOS: importa los tipos de `@/lib/types`. Mientras la API de A no esté lista, usa
`@/lib/seed-data`; luego cambia a fetch('/api/routes'), fetch('/api/routes/[id]') y
fetch('/api/reports'). GET /api/routes/[id] devuelve { route, stops, schedules }.

TAREA (en este orden):
1. Layout y design tokens (app/layout.tsx, app/globals.css):
   - Tailwind puro (sin shadcn/ui), íconos de lucide-react.
   - Header con logo "PunoWave" y nav: Inicio · Rutas · Reportar · Asistente · Admin
     (menú hamburguesa en móvil).
   - Paleta andina moderna como variables CSS (terracota, azul lago Titicaca, arena),
     tipografía clara, mobile-first. lang="es" y metadata (title, description).
   - Footer con el nombre del equipo "Out of Tokens" y enlace a IA.md del repo.
2. Mapa (components/Map.tsx + components/MapClient.tsx):
   - MapClient.tsx: 'use client', react-leaflet (MapContainer, TileLayer OSM con atribución,
     Polyline por ruta con su color, Marker/CircleMarker por paradero y por reporte).
     Importa 'leaflet/dist/leaflet.css'. Usa CircleMarker o arregla el ícono por defecto de
     Leaflet (las imágenes del marker salen rotas en Next).
   - Map.tsx: 'use client' + `dynamic(() => import('./MapClient'), { ssr: false })`.
     (En Next 15, ssr:false SOLO funciona dentro de un Client Component.)
   - Props: routes, stops?, reports?, center?, zoom?, height?. Centro por defecto (-15.84, -70.02).
   - polyline viene como [lat, lng]: se pasa directo a Leaflet, sin invertir.
   - C importará este componente en /reportar y /admin: mantén la API de props estable.
3. Home (/):
   - Hero con tagline "Surfea la ola del transporte en Puno".
   - SearchBox origen → destino (selects con lugares derivados de rutas/paraderos) que filtra
     rutas y muestra tarifa y duración; mensaje claro si no hay resultados.
   - Mapa con todas las rutas, tarjetas de rutas destacadas y 5 reportes recientes con botón
     "Yo también lo veo" (POST /api/reports/[id]/confirm).
4. /rutas: lista con filtros por tipo (urbano/interprovincial/turistico) y búsqueda por texto.
5. /rutas/[id]: detalle con mapa de la ruta, paraderos en orden, tarifa, duración, horarios
   y botón "Reportar" → /reportar?route_id=<id>. 404 amigable si no existe.
   (Next 15: `params` es una Promise → `const { id } = await params`.)
6. Mejoras (sin GPS; usa funciones puras de lib/routing.ts y lib/heuristics.ts de A, solo importar):
   - M1 LineBadge: badge con número de línea + color de la combi y chips con corredores y última salida,
     en /rutas, /rutas/[id] y resultados del buscador.
   - M2 SearchBox + TripPlanCard: resultados directos y con 1 transbordo paso a paso
     (Línea A -> paradero de transbordo -> espera -> Línea B -> tarifa total).
   - M3 HeatLayer: círculos de calor de los bottlenecks sobre el mapa según getCongestion; en el detalle
     de paradero mostrar el alterno (alt_walk_blocks cuadras, alt_tip).
   - M4 SavingsBadge: destaca "te ahorras N min" usando minutesSaved.
   - M5 NightRadar: modo nocturno manual + automático desde las 20:00; paraderos is_lit_safe cercanos y
     líneas que siguen operando con minutos hasta su última salida.
   - M6 useVoice.ts + VoiceButton.tsx: botón flotante de micrófono en Home con SpeechRecognition (es-PE/es-ES)
     y speechSynthesis; oculta el micrófono si el navegador no lo soporta. Entregar useVoice ANTES de 2:45 pm
     para que C lo use en /asistente.
7. Estados vacío, carga y error en todas las vistas.

NO edites lib/, app/api/, app/reportar, app/admin ni app/asistente.

ENTREGABLE: archivos completos con rutas exactas, UI en español, responsive, que pasen `pnpm build`.
```
