# WORKFLOW DEL EQUIPO (3 agentes) — CHASKI

Objetivo: avanzar rápido SIN conflictos y con `main` siempre desplegable.
Regla de oro: **cada agente toca su zona; se integra por ramas cortas.**

## 1. Regla de commits (crítica)
- **Solo se aceptan commits entre 1:30 pm y 4:00 pm.**
- Commit pequeño y frecuente (cada 10–15 min) para demostrar autoría.
- No commitear antes ni después del horario.

## 2. Setup inicial (lo hace C)
```bash
pnpm create next-app@latest . --ts --tailwind --app --eslint --src-dir=false --import-alias "@/*"
pnpm add leaflet react-leaflet @supabase/supabase-js lucide-react
pnpm add -D @types/leaflet
gh repo view --web   # verificar repo
git add -A && git commit -m "chore: scaffold inicial"
git push -u origin main
```

`.gitignore` debe incluir: `node_modules`, `.next`, `.env`, `.env.local`, `.vercel`.

## 3. Ramas y commits
```bash
git checkout main && git pull --rebase origin main
git checkout -b feat/mi-tarea

git pull --rebase origin main
git add -A && git commit -m "feat: descripcion corta"
git push -u origin feat/mi-tarea
```
- `main` = producción (Vercel auto-deploy).
- Ramas = Preview URL.
- Integración: PR rápido + squash merge.

## 4. Archivos compartidos (avisar antes de tocar)
`package.json`, `pnpm-lock.yaml`, `app/layout.tsx`, `app/globals.css`, `tsconfig.json`, `next.config.*`, `tailwind.config.*`.

## 5. Deploy
- Vercel conectado a `main`.
- Variables en Vercel (Settings → Environment Variables) y en `.env.local` (nunca commitear).
- Verificar URL en incógnito y móvil.

## 6. Protocolo anti-conflictos
- **Dependencias:** solo C ejecuta `pnpm add`.
- **Supabase:** solo A crea el proyecto y ejecuta SQL.
- **Mapa:** B es dueño de `components/Map.tsx`; nadie más lo edita.
- Avisar por chat: `TOMO: <archivo>` / `LISTO: <rama>` / `BLOQUEO: <problema>`.

## 7. Checklist del repo (10%)
- [ ] Commits de los 3 dentro del horario
- [ ] `.gitignore` correcto (sin `node_modules` ni `.env`)
- [ ] `.env.example`
- [ ] README con descripción, stack, cómo correr y URL
- [ ] `IA.md` con IA usada, skills e historial de prompts
- [ ] `prompts/` con los prompts usados
- [ ] `main` compila y despliega
