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

### Si `pnpm install` se bloquea
La política de paquetes recientes puede rechazar `lucide-react`, `postcss` o `@eslint-community/regexpp`
(`ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`). Para el entorno local del equipo:

```bash
pnpm install --config.minimumReleaseAge=0
```

Verificar que Vercel use una versión de pnpm compatible y que `pnpm build` termine sin errores. Si el
build de Vercel falla por la misma política, definir la variable de entorno
`PNPM_CONFIG_MINIMUM_RELEASE_AGE=0` o usar el comando de instalación con `--config.minimumReleaseAge=0`.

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
- [ ] Probar `/reportar` con "Usar mi ubicación" y con clic en el mapa; verificar el tipo "Última unidad".
- [ ] Probar `/admin`: clave correcta, cambio de estado, filtros y limpieza al recibir 401.
- [ ] Probar `/asistente`: chat escrito, sugerencias, dictado y lectura en voz alta.
- [ ] Escribir la URL final en `README.md`.
- [ ] Verificar que `IA.md` y `prompts/04_HISTORIAL_PROMPTS.md` tienen los prompts reales usados.
- [ ] Que cada integrante sepa explicar su zona (verificación de autoría).
