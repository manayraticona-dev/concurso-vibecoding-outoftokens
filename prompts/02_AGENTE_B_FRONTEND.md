# PROMPT — AGENTE B (UI core)

> Pega primero `00_CONTEXTO.md` y luego este prompt.

```
TU ROL: Agente B — UI core de Chaski.

ZONA EXCLUSIVA (solo editas aquí):
- app/layout.tsx
- app/globals.css
- app/page.tsx
- app/rutas/page.tsx
- app/rutas/[id]/page.tsx
- components/  (Map, RouteCard, SearchBox, Header, Badge, etc.)

TAREA (en este orden):
1. Layout y design tokens:
   - Header con logo "Chaski" y nav: Inicio · Rutas · Reportar · Asistente · Admin.
   - Paleta andina moderna (terracota/azul lago/arena), tipografía clara, mobile-first.
   - Footer con créditos del equipo y enlace a IA.md.
2. Home (/):
   - Hero con tagline "Tu ruta en Puno, sin vueltas".
   - Buscador origen → destino (selects o inputs) que filtra rutas.
   - Mapa Leaflet con rutas/paraderos (dynamic import, ssr:false).
   - Tarjetas de rutas destacadas y reportes recientes.
3. /rutas: lista con filtros por tipo (urbano/interprovincial/turistico) y búsqueda.
4. /rutas/[id]: detalle con mapa, paraderos, tarifa, duración, horarios y botón "Reportar".
5. Componentes reutilizables y estados vacío/carga/error.

CONSUMO DE DATOS: usa las funciones de `lib/data.ts` (las define el Agente A) o `fetch('/api/routes')`.
NO edites `lib/`, `app/api/`, `app/reportar`, `app/admin`, `app/asistente`.

ENTREGABLE: archivos completos con rutas exactas, UI en español, responsive y con datos de ejemplo.
```
