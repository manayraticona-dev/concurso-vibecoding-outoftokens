# PunoWave — Transporte en Puno

> **"Surfea la ola del transporte en Puno."**

Plataforma web colaborativa de información y reportes del transporte en la región Puno: rutas urbanas, interprovinciales y turísticas, con mapa interactivo, buscador de rutas, reportes ciudadanos y asistente IA.

Proyecto para **LA COPA SISTEMAS 2026** — Primera Competencia Universitaria de Vibe Coding (UNAP, Puno). Equipo **Out of Tokens**.

## Documentos para el jurado
- [`BASES.md`](BASES.md) — resumen de bases, horario y criterios.
- [`IA.md`](IA.md) — IA usada, skills e historial de prompts.
- [`PROYECTO.md`](PROYECTO.md) — plan, arquitectura y limitaciones.
- [`docs/PITCH.md`](docs/PITCH.md) — guion de demo y preguntas técnicas.
- [`docs/TAREAS_MANUALES.md`](docs/TAREAS_MANUALES.md) — cuentas, claves y checklist de deploy.
- [`docs/QA.md`](docs/QA.md) — verificaciones de build, API y pendientes manuales.

> **URL publicada:** <https://concurso-vibecoding-outoftokens.vercel.app>

## Estado del desarrollo
- Backend, base de datos y API: listos (rutas, reportes, planificador, heurísticas y asistente).
- UI core: home con buscador y transbordos, mapa, rutas, radar nocturno y voz.
- UI secundaria: `/reportar`, `/admin` y `/asistente` con copiloto "Oye Chaski".
- PWA: `app/manifest.ts` e icono para instalar en el celular.
- Deploy: pendiente de la URL pública en Vercel.

## Funcionalidades
- **¿Qué línea tomo?** Línea 1/11/14/18/22 con número, color de combi, calles por donde pasa y última salida.
- **Transbordos sincronizados:** rutas directas o con 1 transbordo (paradero exacto, espera y tarifa combinada).
- **Mapa de calor de hora punta** (Óvalo Ramón Castilla, Mercado Unión y Dignidad, Av. La Torre) y **paraderos alternos**.
- **Minutos de vida ahorrados** en cada recomendación.
- **Radar nocturno** (desde las 8:00 pm): últimas unidades y paraderos iluminados.
- **"Oye Chaski":** copiloto de voz (Web Speech API) y chat escrito.
- **Sin GPS en vehículos:** horarios referenciales + heurísticas + reportes de pasajeros.

### Base del MVP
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

Sin variables de Supabase la app funciona en modo demo con datos semilla (solo local). Para el panel admin
define `ADMIN_PASSWORD`; sin Gemini el asistente responde por reglas.

Si pnpm bloquea la instalación por la política de paquetes recientes
(`ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`), usar:

```bash
pnpm install --config.minimumReleaseAge=0
```

Solo si confías en el `pnpm-lock.yaml` del equipo. Verificar el build con `pnpm build`.

## Deploy
- Producción en **Vercel** (conectado a `main`).
- Variables de entorno según `.env.example` (las secretas sin prefijo `NEXT_PUBLIC_`).

## Bases del concurso
Todo el código fue desarrollado durante el horario oficial del 27/11/2026 (ver [`BASES.md`](BASES.md)). El uso de IA está documentado en [`IA.md`](IA.md).

## Equipo
Ver `EQUIPO.md`. Roles y zonas en `AGENTS.md`.
