# TAREAS MANUALES — lo que NO puede hacer la IA por ti

Checklist de cuentas, claves y configuraciones que cada humano debe hacer a mano. **Nunca** subas claves al repo (`.env.local` está en `.gitignore`).

## 1. Cuentas y APIs (responsable: Agente C salvo indicación)

| # | Tarea | Dónde | Quién | Resultado |
|---|---|---|---|---|
| 1 | Crear proyecto **Supabase** (free) | supabase.com → New project | A | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| 2 | Copiar la **service role key** (secreta) | Supabase → Project Settings → API | A | `SUPABASE_SERVICE_ROLE_KEY` (sin `NEXT_PUBLIC_`) |
| 3 | Ejecutar `supabase/schema.sql` y luego `seed.sql` | Supabase → SQL Editor | A | Tablas con RLS y datos de Puno |
| 4 | Crear **API key de Gemini** (free) | aistudio.google.com/apikey | C | `GEMINI_API_KEY` (y `GEMINI_MODEL`, ej. un modelo flash vigente) |
| 5 | Inventar una clave de admin | — | C | `ADMIN_PASSWORD` (solo servidor) |
| 6 | Crear/importar proyecto en **Vercel** conectado al repo (rama `main`) | vercel.com → Add New → Project | C | URL pública (criterio "Proyecto Publicado") |
| 7 | Cargar las variables de entorno en Vercel | Vercel → Settings → Environment Variables | C | Producción + Preview |
| 8 | Redeploy tras cargar variables | Vercel → Deployments | C | Deploy verde |

Sin clave de Gemini la app sigue funcionando (el asistente responde por reglas). Sin Supabase, las lecturas usan `lib/seed-data.ts`, pero **en Vercel los reportes no persistirán**: Supabase es obligatorio en producción.

Leaflet + OpenStreetMap y la Web Speech API **no necesitan clave**.

## 2. Máquina de cada integrante
- [ ] Node 20+ y `pnpm` instalados (`npm i -g pnpm`).
- [ ] `git config user.name` / `user.email` con **su propia cuenta de GitHub** (la autoría se verifica).
- [ ] Acceso de escritura al repo (invitación como colaborador).
- [ ] Chrome o Edge actualizado para probar el micrófono (HTTPS o `localhost`).
- [ ] Reloj del sistema correcto: commits solo **1:45–4:00 pm**, último a las **3:55 pm**.

## 3. Datos que deben validar a mano
- [ ] Líneas 1, 11, 14, 18 y 22: colores, calles (corredores) y última salida son **referenciales**; corregir con la realidad de Puno.
- [ ] Tarifas urbanas e interprovinciales.
- [ ] Paraderos iluminados (`is_lit_safe`) y paraderos alternos (`alt_stop_id`).
- [ ] Completar nombres y usuarios de GitHub en `EQUIPO.md`.

## 4. Antes de la sustentación (4:00–5:00 pm)
- [ ] Abrir la URL de Vercel en incógnito y en el celular.
- [ ] Probar el flujo de demo: Salcedo → Alto Puno (transbordo), reporte nuevo, modo nocturno, "Oye Chaski".
- [ ] Escribir la URL final en `README.md`.
- [ ] Verificar que `IA.md` y `prompts/04_HISTORIAL_PROMPTS.md` tienen los prompts reales usados.
- [ ] Que cada integrante sepa explicar su zona (verificación de autoría).
