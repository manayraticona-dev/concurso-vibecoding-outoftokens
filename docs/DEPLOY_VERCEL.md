# Guía de deploy en Vercel — PunoWave

Para quien administra el repositorio principal (dueño del repo). Tiempo: ~10 min. La URL pública vale **15 %** de la nota (criterio "Proyecto publicado"): despliega temprano y mejora después.

## 0. Antes de empezar
- [ ] El código está en `main` en GitHub y `pnpm build` compila (ya lo hace).
- [ ] Cuenta de Vercel creada con **"Continue with GitHub"** (la misma cuenta dueña del repo).
- [ ] (Recomendado) Supabase ya creado y con `schema.sql` + `seed.sql` ejecutados — ver `TAREAS_MANUALES.md`. Sin Supabase la app funciona en modo demo, pero **los reportes no se guardan en Vercel**.

## 1. Importar el repositorio
1. Entra a <https://vercel.com/new>.
2. En **Import Git Repository** busca `concurso-vibecoding-outoftokens`. Si no aparece: *Adjust GitHub App Permissions* → da acceso a ese repositorio.
3. Pulsa **Import**.

## 2. Configurar el proyecto
| Campo | Valor |
|---|---|
| Project Name | `punowave` (define la URL `punowave.vercel.app`) |
| Framework Preset | **Next.js** (se detecta solo) |
| Root Directory | `./` |
| Build / Install Command | los de por defecto (Vercel detecta pnpm por `pnpm-lock.yaml`) |
| Production Branch | `main` (Settings → Git, ya viene así) |

## 3. Variables de entorno (antes de pulsar Deploy)
Despliega el bloque **Environment Variables** con estas claves (Production, Preview y Development):

| Variable | De dónde sale | Notas |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL | pública |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → API → `anon` `public` key | pública (protegida por RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → API → `service_role` key | **secreta**: sin `NEXT_PUBLIC_`; marca *Sensitive* |
| `GEMINI_API_KEY` | <https://aistudio.google.com/apikey> | **secreta**; sin ella el asistente responde por reglas |
| `GEMINI_MODEL` | p. ej. `gemini-2.5-flash` | verifica el modelo vigente en AI Studio |
| `ADMIN_PASSWORD` | la inventas | **secreta**; clave del panel admin |
| `NEXT_PUBLIC_APP_URL` | la URL final de Vercel | puedes ponerla después del primer deploy |

> Nunca pongas la service role key, la clave de Gemini ni la clave de admin con prefijo `NEXT_PUBLIC_`: se publicarían en el navegador.

Pulsa **Deploy**. Tarda 1–2 minutos.

## 4. Verificar el deploy
Abre la URL (`https://punowave.vercel.app` o la que te asigne Vercel) y prueba, en incógnito y en el celular:

```bash
curl https://TU-URL.vercel.app/api/routes                       # lista de rutas (JSON)
curl "https://TU-URL.vercel.app/api/plan?from=Salcedo&to=Alto%20Puno"   # transbordo Línea 1 + Línea 18
curl -X POST https://TU-URL.vercel.app/api/assistant -H "Content-Type: application/json" -d "{\"message\":\"hola\"}"
```

- [ ] El home carga con mapa, buscador y reportes.
- [ ] `/rutas` y `/rutas/l18` cargan.
- [ ] `/api/routes` devuelve JSON (si hay error 500, revisa el paso 6).
- [ ] Crear un reporte y recargar: **sigue ahí** (confirma que Supabase está conectado).
- [ ] El micrófono funciona (requiere HTTPS: Vercel ya lo da).

## 5. Cada cambio nuevo
- Cada `git push` a `main` despliega solo a **Producción**.
- Cada rama o PR genera una **Preview URL** (útil para revisar antes de integrar).
- Si cambias una variable de entorno: **Deployments → ⋯ → Redeploy**. Las `NEXT_PUBLIC_*` se incrustan al compilar, así que sin redeploy no se actualizan.
- Pon la URL final en `README.md` (la edita el Agente C) y en tu formulario de entrega del concurso.

## 6. Problemas frecuentes
| Síntoma | Causa y solución |
|---|---|
| Build falla en Vercel pero compila local | Mira *Deployments → Build Logs*. Ejecuta `pnpm build` y `pnpm lint` en local para reproducirlo. |
| `/api/*` responde 500 | Falta o está mal una variable de Supabase. Revisa los *Runtime Logs* (Deployments → Logs). |
| La lista de rutas funciona pero los reportes nuevos desaparecen | Falta Supabase: estás en modo demo (memoria). Carga las 3 variables de Supabase y haz Redeploy. |
| Supabase devuelve tablas vacías | No ejecutaste `seed.sql`, o lo ejecutaste antes que `schema.sql`. Ejecuta `schema.sql` y luego `seed.sql`. |
| El asistente solo da respuestas simples | Sin `GEMINI_API_KEY` (o modelo inválido) usa el respaldo por reglas. Revisa la clave y `GEMINI_MODEL`. |
| El admin responde 401 | La clave que escribes no coincide con `ADMIN_PASSWORD` del entorno (¿Redeploy tras cambiarla?). |
| Vercel bloquea el deploy: *"commit author is not a team member"* | En el plan Hobby, los commits de otros colaboradores en repos **privados** pueden bloquearse. Soluciones: hacer el repo **público** (las bases verifican GitHub de todos modos) o agregar a los compañeros al equipo de Vercel. |
| El micrófono no funciona | Debe abrirse por `https://` y aceptar el permiso; usa Chrome/Edge o Safari móvil. |

## 7. Después del evento (opcional)
Dominio propio: *Settings → Domains*. Rotar las claves si las compartiste en algún chat.
