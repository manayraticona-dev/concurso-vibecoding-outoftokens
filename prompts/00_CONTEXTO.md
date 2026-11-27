# CONTEXTO COMPARTIDO — pegar al inicio de cada agente

```
CONTEXTO DEL PROYECTO
- Competencia: LA COPA SISTEMAS 2026 (Vibe Coding), desarrollo hasta 4:00 pm, 3 personas.
- Tema (bases oficiales): TRANSPORTE EN LA REGIÓN PUNO.
- Proyecto: "Chaski — Tu ruta en Puno, sin vueltas."
- Problema: falta de información clara de rutas, tarifas, horarios e incidentes del transporte
  urbano, interprovincial y turístico en Puno.
- MVP: mapa de rutas/paraderos + buscador de ruta + reportes colaborativos con confirmaciones
  + asistente IA + panel admin.

BASES OFICIALES (obligatorias):
- Todo el código se escribe DESDE CERO durante el evento. No reutilices código, componentes
  ni datos de proyectos anteriores. Librerías open source sí están permitidas.
- Commits solo entre 1:45 pm y 4:00 pm (se verifica en GitHub). Último commit: 3:55 pm.
- Cada integrante debe poder explicar su código (sustentación de autoría): genera código
  simple y legible, sin magia innecesaria.

STACK (NO cambiar sin autorización):
- Next.js 15 (App Router) + TypeScript (strict)
- Tailwind CSS (sin shadcn/ui) + lucide-react para íconos
- Leaflet + react-leaflet + OpenStreetMap (sin API key)
- Supabase (Postgres) con @supabase/supabase-js
- Gemini API (modelo en env GEMINI_MODEL; fallback por reglas)
- Vercel (deploy) · pnpm

CONTRATO DE DATOS: está en AGENTS.md y en lib/types.ts (dueño: Agente A). Puntos clave:
- polyline: LatLng[] con LatLng = [lat, lng] (orden de Leaflet, NO GeoJSON).
- ReportStatus = 'pendiente' | 'atendido' | 'descartado'.
- GET /api/routes/[id] devuelve { route, stops, schedules }.
- POST /api/reports/[id]/confirm suma una confirmación ("yo también lo veo").
- PATCH /api/reports/[id] exige header x-admin-password (validado en el servidor).

REGLAS DEL EQUIPO (obligatorias):
1. Trabajas SOLO en tu zona de archivos. No toques los archivos de otros agentes.
2. Archivos con dueño único: package.json, pnpm-lock.yaml, configs y .env.example (C);
   app/layout.tsx, app/globals.css, components/Map.tsx (B); lib/types.ts y Supabase (A).
3. No ejecutes git push --force, git reset --hard ni borres ramas.
4. Entrega código COMPLETO y ejecutable (nunca "...", "TODO" ni fragmentos).
5. UI en español, responsive (mobile-first), con datos de ejemplo de Puno.
6. Si necesitas una dependencia, pídela; no la instales.
7. Prioriza un flujo funcional sobre muchas features a medias.
8. Nunca pongas secretos en variables NEXT_PUBLIC_.
9. El código debe pasar `pnpm build` sin errores de TypeScript ni de ESLint.
```
