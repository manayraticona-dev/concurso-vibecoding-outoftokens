# PROMPT — AGENTE C (UI secundaria + integración/deploy)

> Pega primero `00_CONTEXTO.md` y luego este prompt.

```
TU ROL: Agente C — UI secundaria, integración, deploy y documentación de PunoWave.

ZONA EXCLUSIVA (solo editas aquí):
- app/reportar/page.tsx (+ componentes locales en app/reportar/)
- app/admin/page.tsx    (+ componentes locales en app/admin/)
- app/asistente/page.tsx (+ componentes locales en app/asistente/)
- app/manifest.ts
- package.json, pnpm-lock.yaml, next.config.*, tsconfig.json, postcss.config.*, .env.example
- README.md, IA.md, docs/, prompts/
- Configuración de Vercel

TAREA (en este orden):
1. Scaffold (antes de 2:00 pm) siguiendo EXACTAMENTE la sección 2 de EQUIPO_WORKFLOW.md
   (create-next-app@15 en carpeta temporal y copia con `cp -rn`, para no pisar los docs).
   Dependencias: leaflet react-leaflet @supabase/supabase-js lucide-react server-only
   y -D @types/leaflet. `pnpm build` debe pasar. Commit + push a main y avisar al equipo.
   Conectar Vercel de inmediato (deploy temprano).
2. /reportar: formulario (tipo, descripción 1–300 caracteres, ruta opcional, ubicación)
   → POST /api/reports.
   - Lee ?route_id= de la URL para preseleccionar la ruta.
   - Botón "Usar mi ubicación" (navigator.geolocation) con fallback: clic en el mapa
     (usa components/Map de B) o centro de Puno por defecto.
   - Estados de carga, éxito (con enlace al inicio) y error.
   - Tipo extra "Última unidad vista" (ultima_unidad) para alimentar el radar nocturno.
3. /admin:
   - Pide la clave en pantalla y la guarda en sessionStorage (NO hay clave en el código).
   - Tabla/lista de reportes (GET /api/reports) con filtros por estado y tipo.
   - Cambio de estado con PATCH /api/reports/[id] enviando header x-admin-password.
     Si responde 401: borrar la clave y volver a pedirla.
4. /asistente: chat con POST /api/assistant ({ message } → { reply }), historial en pantalla,
   3–4 sugerencias rápidas ("¿Cómo llego al Terminal Terrestre?", "¿Cuánto cuesta ir a Juliaca?",
   "¿Cómo voy a Sillustani?"), máximo 500 caracteres, indicador "escribiendo...".
   - Copiloto "Oye Chaski": usa useVoice/VoiceButton de components/ (los entrega B) para dictar la pregunta
     y leer la respuesta en voz alta; el chat escrito sigue siendo la alternativa.
5. app/manifest.ts (nombre PunoWave, colores de la paleta) para que se pueda instalar en el celular.
6. Integración:
   - Verificar que las páginas de B cargan datos de la API de A.
   - Variables en Vercel: Supabase, SUPABASE_SERVICE_ROLE_KEY, GEMINI_API_KEY, GEMINI_MODEL,
     ADMIN_PASSWORD (las secretas SIN prefijo NEXT_PUBLIC_).
   - Verificar la URL en incógnito y en celular.
7. Documentación:
   - README: descripción, stack, cómo correr y URL de producción.
   - IA.md: IA usada, skills e historial de prompts (exigido por las bases), incluido el prompt de las 6 mejoras.
   - prompts/04_HISTORIAL_PROMPTS.md con los prompts REALES usados y su hora.
8. QA final (antes de 3:55 pm): enlaces, responsive, textos en español, estados vacíos,
   `pnpm build` en main, deploy verde en Vercel.

NO edites app/page.tsx, app/rutas/**, app/layout.tsx, app/globals.css, components/ (son de B)
ni lib/, app/api/, supabase/ (son de A).

ENTREGABLE: páginas completas, configuración de deploy y documentación lista.
```
