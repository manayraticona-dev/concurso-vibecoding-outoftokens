# Chaski — Transporte en Puno

> **"Tu ruta en Puno, sin vueltas."**

Plataforma web colaborativa de información y reportes del transporte en la región Puno: rutas urbanas, interprovinciales y turísticas, con mapa interactivo, buscador de rutas, reportes ciudadanos y asistente IA.

Proyecto para **LA COPA SISTEMAS 2026** — Primera Competencia Universitaria de Vibe Coding (UNAP, Puno). Equipo **Out of Tokens**.

## Documentos para el jurado
- [`BASES.md`](BASES.md) — resumen de bases, horario y criterios.
- [`IA.md`](IA.md) — IA usada, skills e historial de prompts.
- [`PROYECTO.md`](PROYECTO.md) — plan, arquitectura y limitaciones.

> **URL publicada:** _completar al desplegar en Vercel_

## Funcionalidades
- Mapa interactivo de rutas y paraderos (Leaflet + OpenStreetMap).
- Buscador origen → destino con tarifa y duración estimada.
- Reportes colaborativos en tiempo real (tráfico, lleno, tarifa, accidente, bloqueo).
- Asistente IA para consultas de transporte.
- Panel admin de reportes.
- Diseño responsive / PWA.

## Stack
Next.js 15 · TypeScript · Tailwind CSS · shadcn/ui · Leaflet · Supabase · Gemini · Vercel.

## Estructura
```
app/          páginas y API routes
components/   componentes UI
lib/          datos, Supabase, tipos
supabase/     schema.sql y seed.sql
prompts/      prompts usados por el equipo
IA.md         IA usada, skills e historial de prompts
PROYECTO.md   plan, arquitectura y limitaciones
AGENTS.md     reglas para los agentes IA
```

## Cómo correr
```bash
pnpm install
cp .env.example .env.local   # completar variables
pnpm dev
```

## Deploy
- Producción en **Vercel** (conectado a `main`).
- Variables de entorno según `.env.example`.

## Equipo
Ver `EQUIPO.md`. Roles y zonas en `AGENTS.md`.
