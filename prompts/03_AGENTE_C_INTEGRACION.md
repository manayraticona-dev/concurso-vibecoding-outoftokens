# PROMPT — AGENTE C (UI secundaria + integración/deploy)

> Pega primero `00_CONTEXTO.md` y luego este prompt.

```
TU ROL: Agente C — UI secundaria, integración, deploy y documentación de Chaski.

ZONA EXCLUSIVA (solo editas aquí):
- app/reportar/page.tsx
- app/admin/page.tsx
- app/asistente/page.tsx
- package.json, .env.example, .env.local (no commitear)
- README.md, IA.md, docs/, prompts/
- Configuración de Vercel

TAREA (en este orden):
1. Scaffold (si aún no existe) y dependencias:
   pnpm create next-app@latest ... (App Router, TS, Tailwind)
   pnpm add leaflet react-leaflet @supabase/supabase-js lucide-react
   pnpm add -D @types/leaflet
   Configurar .env.example y .env.local.
2. /reportar: formulario (tipo, descripción, ruta, geolocalización) → POST /api/reports.
   - Botón "usar mi ubicación" (navigator.geolocation) con fallback manual.
   - Feedback de éxito/error y estado de carga.
3. /admin: tabla de reportes con filtros y cambio de estado (PATCH /api/reports/[id]).
4. /asistente: chat con POST /api/assistant, historial en pantalla, sugerencias rápidas.
5. Integración:
   - Verificar que las páginas de B carguen datos de A.
   - Deploy en Vercel y verificar URL en incógnito/móvil.
6. Documentación:
   - README completo (descripción, stack, cómo correr, URL).
   - IA.md: IA usada, skills e historial de prompts.
   - prompts/04_HISTORIAL_PROMPTS.md actualizado.
7. QA final: enlaces, responsive, textos en español, estados vacíos.

NO edites app/page.tsx, app/rutas/**, app/layout.tsx, app/globals.css, components/ (son de B)
ni lib/, app/api/ (son de A).

ENTREGABLE: páginas completas, configuración de deploy y documentación lista.
```
