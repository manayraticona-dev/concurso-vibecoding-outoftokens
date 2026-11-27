# WORKFLOW DEL EQUIPO (3 agentes) — PUNOWAVE

Objetivo: avanzar rápido SIN conflictos y con `main` siempre desplegable.
Regla de oro: **cada agente toca su zona; se integra por ramas cortas.**

## 1. Regla de commits (crítica — bases oficiales)
- **Commits solo entre 1:45 pm y 4:00 pm** (intersección de bases generales 1:30–4:00 y reglas finales 1:45–4:15; ver `BASES.md`).
- Último commit recomendado: **3:55 pm** (margen para push y deploy).
- Commits pequeños y frecuentes (cada 10–15 min).
- **Cada integrante commitea con su propia cuenta** (verificación de autoría):
  ```bash
  git config user.name    # debe ser TU nombre
  git config user.email   # debe ser el email de TU cuenta de GitHub
  ```
- Ningún código escrito fuera del horario ni copiado de proyectos previos.

## 2. Setup inicial (lo hace C, antes de 2:00 pm)
`create-next-app` falla o sobrescribe en una carpeta con archivos (`README.md`, `AGENTS.md`, ...).
Por eso se genera en una carpeta temporal y se copia **sin sobrescribir**:

```bash
# desde la carpeta del repo
pnpm create next-app@15 ../chaski-tmp --ts --tailwind --app --eslint --no-src-dir \
  --import-alias "@/*" --use-pnpm --skip-install --yes
rm -rf ../chaski-tmp/.git ../chaski-tmp/README.md ../chaski-tmp/AGENTS.md ../chaski-tmp/CLAUDE.md
cp -rn ../chaski-tmp/. .      # -n: no sobrescribe los docs ni el .gitignore
rm -rf ../chaski-tmp

pnpm install
pnpm add leaflet react-leaflet @supabase/supabase-js lucide-react
pnpm add -D @types/leaflet
pnpm build                    # debe compilar

git add -A && git commit -m "chore: scaffold Next.js 15 + dependencias"
git push origin main
```
Luego: conectar el repo en Vercel (deploy temprano) y avisar `LISTO: scaffold`.

`.gitignore` ya incluye `node_modules`, `.next`, `.env`, `.env.local`, `.vercel`.

## 3. Orden de dependencias
1. **C** → scaffold (≤ 2:00 pm).
2. **A** → `lib/types.ts` + `lib/seed-data.ts` (≤ 2:05 pm). B y C arrancan con esos datos.
3. **A** → Supabase + API. Mientras tanto B y C importan `lib/seed-data.ts`; cuando la API esté lista cambian a `fetch('/api/...')`.

## 4. Ramas y commits
```bash
git checkout main && git pull --rebase origin main
git checkout -b feat/mi-tarea
# ...trabajo...
pnpm build                                   # obligatorio antes de integrar
git add -A && git commit -m "feat: descripcion corta"
git pull --rebase origin main
git push -u origin feat/mi-tarea
```
- `main` = producción (Vercel auto-deploy). Ramas = Preview URL.
- Integración: PR rápido + **"Create a merge commit" o "Rebase and merge"** (NO squash: se pierde la autoría).

## 5. Archivos con dueño único
| Archivo | Dueño |
|---|---|
| `package.json`, `pnpm-lock.yaml`, `next.config.*`, `tsconfig.json`, `postcss.config.*`, `.env.example` | C |
| `app/layout.tsx`, `app/globals.css`, `components/Map.tsx` | B |
| `lib/types.ts`, Supabase (SQL y proyecto) | A |

## 6. Deploy
- Vercel conectado a `main`.
- Variables en Vercel (Settings → Environment Variables) y en `.env.local` (nunca commitear).
- `ADMIN_PASSWORD`, `GEMINI_API_KEY` y `SUPABASE_SERVICE_ROLE_KEY` **sin** prefijo `NEXT_PUBLIC_`.
- Verificar la URL en incógnito y en celular (la geolocalización requiere HTTPS: en Vercel funciona).

## 7. Protocolo anti-conflictos
- **Dependencias:** solo C ejecuta `pnpm add`.
- **Supabase:** solo A crea el proyecto y ejecuta SQL.
- **Mapa:** B es dueño de `components/Map.tsx`; nadie más lo edita.
- Avisar por chat: `TOMO: <archivo>` / `LISTO: <rama>` / `BLOQUEO: <problema>`.

## 8. Checklist del repo
- [ ] Commits de los 3 integrantes, cada uno con su cuenta, entre 1:45 y 4:00 pm
- [ ] `.gitignore` correcto (sin `node_modules` ni `.env`)
- [ ] `.env.example` sin secretos reales
- [ ] README con descripción, stack, cómo correr y **URL de producción**
- [ ] `IA.md` con IA usada, skills e historial de prompts **reales**
- [ ] `prompts/` con los prompts usados
- [ ] `main` compila (`pnpm build`) y despliega en Vercel
