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
- Detalle de ruta con paraderos y horarios.
- Reportes colaborativos (tráfico, lleno, tarifa, accidente, bloqueo) con confirmaciones "yo también lo veo".
- Asistente IA para consultas de transporte (Gemini, con respaldo por reglas).
- Panel admin de reportes protegido con clave.
- Diseño responsive (mobile-first), instalable en el celular.

## Stack
Next.js 15 · TypeScript · Tailwind CSS · lucide-react · Leaflet · Supabase · Gemini · Vercel · pnpm.

## Estructura
```
app/          páginas y API routes
components/   componentes UI
lib/          tipos, datos semilla, Supabase, capa de datos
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
Sin variables de Supabase la app funciona en modo demo con datos semilla (solo local).

## Deploy
- Producción en **Vercel** (conectado a `main`).
- Variables de entorno según `.env.example` (las secretas sin prefijo `NEXT_PUBLIC_`).

## Bases del concurso
Todo el código fue desarrollado durante el horario oficial del 27/11/2026 (ver [`BASES.md`](BASES.md)). El uso de IA está documentado en [`IA.md`](IA.md).

## Equipo
Ver `EQUIPO.md`. Roles y zonas en `AGENTS.md`.
