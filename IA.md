# IA.md — Uso de Inteligencia Artificial

Documento exigido por las bases: **IA que usa**, **Skills utilizados** e **Historial de Prompts**.

---

## 1. Inteligencia Artificial que usa el proyecto

### Durante el desarrollo (asistentes de código)
| Herramienta | Uso |
|---|---|
| **Claude Code** (CLI; Claude Sonnet 5.5 y Claude Opus 5.5) | Clonado del repo, lectura de bases, análisis de mejoras, corrección de prompts y documentación, generación y revisión de código |
| **opencode** (agente CLI) | Planificación inicial: estructura, arquitectura y prompts por agente |
| **ChatGPT / Gemini** | Consultas puntuales y depuración (dejar solo si realmente se usan) |

### Dentro de la aplicación (runtime)
| Herramienta | Uso |
|---|---|
| **Gemini API** (modelo flash vigente, configurable con `GEMINI_MODEL`) | Asistente de transporte en `/asistente` (responde con los datos de rutas) |
| **Web Speech API** (nativa del navegador, no es un servicio de IA externo) | Copiloto de voz "Oye Chaski": reconocimiento y síntesis de voz en español |

> Fallback: si no hay API key/cuota, el asistente responde con reglas sobre los datos de rutas.

---

## 2. Skills utilizados

- **Prompt engineering** — prompts por rol y por zona (`prompts/`).
- **Generación de código full-stack** — Next.js App Router, TypeScript, Tailwind.
- **Integración de mapas** — Leaflet + OpenStreetMap.
- **Modelado de datos** — Supabase/Postgres (rutas, paraderos, reportes).
- **Depuración asistida** — pegar errores y corregir solo lo afectado.
- **Diseño UX/UI** — Tailwind CSS, mobile-first.
- **Revisión de cumplimiento** — contraste del plan con las bases oficiales del concurso.
- **Seguridad básica** — RLS en Supabase, secretos solo en el servidor.
- **Documentación automática** — README, plan y este archivo.
- **QA asistido** — revisión de flujo principal y estados vacíos.
- **Agentes en paralelo por zonas** — A (datos), B (UI core), C (UI secundaria + deploy) con reglas en `AGENTS.md`.
- **Diseño de heurísticas deterministas** — congestión, transbordos y minutos ahorrados sin GPS (`lib/routing.ts`, `lib/heuristics.ts`).
- **Voz / Web Speech API** — `SpeechRecognition` + `speechSynthesis` en español.
- **Lectura de bases y trazabilidad** — resumen operativo en `BASES.md`.

---

## 3. Historial de prompts

El registro completo está en **[`prompts/04_HISTORIAL_PROMPTS.md`](prompts/04_HISTORIAL_PROMPTS.md)**.

### Resumen
| # | Fecha/Hora | Agente | Objetivo | Resultado |
|---|---|---|---|---|
| 1 | 27/11 ~13:55 | opencode | Analizar temática y planificar arquitectura | `PROYECTO.md`, stack y MVP |
| 2 | 27/11 ~13:56 | opencode | Definir workflow y división de 3 agentes | `AGENTS.md`, `EQUIPO.md` |
| 3 | 27/11 ~13:57 | opencode | Crear prompts por agente y documento IA | `prompts/00–03`, `IA.md` |
| 4 | 27/11 ~13:58 | Claude Code | Revisar repo y actualizar reporte de IA | `IA.md`, `prompts/04_HISTORIAL_PROMPTS.md` sincronizados |
| 5 | 27/11 ~14:00 | Claude Code | Analizar el repo y encontrar puntos de mejora | 17 hallazgos (seguridad, contrato, scaffold, autoría) |
| 6 | 27/11 ~14:02 | Claude Code | Contrastar con el PDF "Reglas…_final" | Horario de commits según reglas finales |
| 7 | 27/11 ~14:05 | Claude Code | Leer bases/ideas del repo y mejorar docs | `BASES.md`, `IA.md`, README, historial |
| 8 | 27/11 ~14:08 | Claude Code | Corregir prompts y docs según las bases y conciliar horarios | `AGENTS.md`, `prompts/00–03`, workflow, `.env.example`, `PROYECTO.md`, `BASES.md` |
| 9 | 27/11 ~14:52 | Claude Code | Renombrar a PunoWave e integrar 6 mejoras (líneas, transbordos, calor, minutos ahorrados, radar nocturno, voz) sin GPS | `PROYECTO.md`, `AGENTS.md`, `prompts/00–03`, `README.md`, `IA.md` |
| 10 | 27/11 ~15:04–15:09 | Agente A | Tipos + seed + routing + heuristics + schema + API | `lib/`, `supabase/`, `app/api/` (commits `da02afb`, `e69c71e`, `8c397b3`) |
| 11 | 27/11 ~15:20 | Agente B | UI core: layout, mapa, buscador, rutas y voz | `components/`, `app/page.tsx`, `app/rutas/` (commit `b26c633`) |
| 12 | 27/11 ~15:27 | Agente C (opencode) | `/reportar`, `/admin`, `/asistente`, manifest e integración | `app/reportar/`, `app/admin/`, `app/asistente/`, `app/manifest.ts`, `public/icon.svg` |
| 13 | 27/11 ~16:05 | Claude Code (Agente A) | Conectar Supabase y Gemini reales, deploy en Vercel con la CLI y pruebas de punta a punta | Sitio publicado: https://concurso-vibecoding-outoftokens.vercel.app |

> **Estado (27/11 15:27):** scaffold, backend A y UI core B integrados; Agente C entrega reportes, admin, asistente y manifest. `pnpm build` compila. Pendiente: deploy en Vercel, URL pública, QA final y completar el historial con los prompts reales.
>
> Actualizar esta tabla y el archivo de historial a medida que avanza el desarrollo.

---

## 4. Prompts clave (texto completo)

### Prompt 9 — Renombrar a PunoWave e integrar las 6 mejoras (Claude Code)

> "Lee todo el proyecto y demás archivos, tienes que cumplir con las bases y la temática, mejora el título, puedes ponerle "PunoWave". Haz mejoras de ideas para el proyecto."

```
Lee `PROYECTO.md` (y `AGENTS.md`, `lib/types.ts` o `lib/seed-data.ts` si ya existen en el repo). Necesito que
actualices `PROYECTO.md` —y sincronices los contratos/tipos si ya fueron creados— para integrar 6 mejoras
clave en nuestro proyecto, manteniendo el enfoque realista para Puno y viable para terminar antes del último
commit a las 3:55 pm (repartido entre A, B y C).

### Regla de realismo obligatoria
- CERO GPS en vehículos: las combis y taxis en Puno no usan ni usarán GPS público. Todo cálculo de congestión,
  disponibilidad o últimas unidades debe basarse en: (1) horarios operativos referenciales por línea,
  (2) heurísticas de hora punta/nocturna, y (3) reportes colaborativos de pasajeros en tiempo real.

### Nuevas funcionalidades
1. Identidad visual de combis por color y número ("¿Qué línea tomo?"): en `routes` agregar `line_number`
   ("Línea 1", "Línea 11", "Línea 14", "Línea 18", "Línea 22"), `vehicle_colors` / `color_hex`, `corridors`
   (Av. El Sol, Av. La Torre, Jr. Deustua, Jr. Lampa, Av. Floral) y `last_departure`. Badge visual con número +
   color y calles por donde desvía.
2. Plan maestro de transbordos sincronizados: el buscador resuelve rutas directas y con 1 transbordo
   (ej. Salcedo -> Alto Puno o Mirador Puma Uta). Paso a paso: Línea 1 -> paradero exacto de transbordo ->
   tiempo estimado de espera -> Línea 2 + tarifa total combinada.
3. Mapa de calor de hora punta y paraderos alternos: modelar cuellos de botella (Óvalo Ramón Castilla,
   Mercado Unión y Dignidad, Av. La Torre) combinando franjas de hora punta con reportes activos `lleno`/`trafico`.
   En `stops`: `alt_stop_id`, `alt_walk_blocks`, `alt_tip` (caminar 1 o 2 cuadras a un paradero anterior menos
   saturado).
4. Calculadora de "Minutos de Vida Ahorrados" (inspirada en In Time): cada recomendación calcula y destaca los
   minutos netos ahorrados (ej. "Si caminas 2 cuadras hasta Jr. Lampa y tomas la Línea 18 en vez de esperar aquí,
   te ahorras 14 min en el frío").
5. Radar nocturno de últimas unidades y paraderos iluminados: modo manual o automático después de las 8:00 pm;
   cruza hora actual con `last_departure`, reportes "última unidad vista" y el flag `is_lit_safe` de `stops`.
6. Copiloto de voz y chat altiplánico ("Oye Chaski"): mejorar `/asistente` y agregar botón flotante de micrófono
   en Home con Web Speech API (`SpeechRecognition` en español + `speechSynthesis`), manteniendo el chat escrito.

### Instrucciones
1. Actualiza las secciones 2, 4, 5, 6, 7 (aclarando que no hay GPS en combis) y 8 de `PROYECTO.md` sin romper
   la división de archivos entre A, B y C.
2. Si ya existen `lib/types.ts`, `lib/seed-data.ts` o `supabase/schema.sql`, actualízalos para que coincidan
   con los nuevos campos y datos semilla reales de Puno (líneas 1, 11, 14, 18, 22, paraderos iluminados y
   zonas de congestión).
3. No sobre-ingenierices: prioriza lógica determinista en TypeScript (`lib/routing.ts` / `lib/heuristics.ts`)
   y APIs nativas del navegador, sin dependencias externas extra.
```

**Resultado:** `PROYECTO.md` (secciones 2, 4, 5, 6, 7, 8 y 10), contrato en `AGENTS.md`, prompts `00–03`, `README.md` y este archivo. Aún no existían `lib/types.ts`, `lib/seed-data.ts` ni `supabase/schema.sql` (el Agente A los creará con el contrato nuevo).

### Prompt 14 — Agente C: reportes, admin, asistente y manifest (opencode)

> "Tú serás el agente 3 y haz ese trabajo."

Se asumió la zona del **Agente C** (`app/reportar/**`, `app/admin/**`, `app/asistente/**`, `app/manifest.ts`, `public/icon.svg`, `README.md`, `IA.md`, `docs/`, `prompts/`). Se integró con la UI core del Agente B (`components/Map.tsx`, `components/useVoice.ts`, `components/Header.tsx`, paleta de `app/globals.css`) sin editar sus archivos.

**Resultado:** formulario de reportes con geolocalización, clic en el mapa y tipo "última unidad"; panel admin con clave en `sessionStorage`, filtros y PATCH con `x-admin-password`; chat "Oye Chaski" con dictado y lectura en voz alta; manifest instalable e icono; documentación y checklist actualizados. `pnpm build` compila sin errores.
