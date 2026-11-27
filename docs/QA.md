# QA — PunoWave

Registro de verificaciones hechas por el Agente C antes del último commit.

## Build y lint

- [x] `pnpm build` compila (Next.js 15 + Turbopack), incluidas `/reportar`, `/admin`, `/asistente` y `/manifest.webmanifest`.
- [x] `eslint .` sin errores.
- [ ] `pnpm install` limpio en una máquina nueva: bloqueado por la política de paquetes recientes de pnpm.
  Workaround documentado en `README.md` y `docs/TAREAS_MANUALES.md` (`--config.minimumReleaseAge=0`).
- [ ] Build en Vercel: pendiente de la URL pública.

## Rutas y páginas (servidor local)

| Recurso | Resultado |
|---|---|
| `/` | 200 |
| `/rutas` | 200 |
| `/reportar` | 200 |
| `/admin` | 200 |
| `/asistente` | 200 |
| `/manifest.webmanifest` | 200, JSON con nombre, colores e icono |
| `/icon.svg` | 200 |

## API probada con curl

- [x] `GET /api/plan?from=Salcedo&to=Alto%20Puno` devuelve el transbordo Línea 1 → Plaza de Armas → Línea 18, 48 min y S/ 2.20.
- [x] `POST /api/reports` crea un reporte `pendiente` en modo demo.
- [x] `POST /api/reports/[id]/confirm` suma una confirmación.
- [x] `PATCH /api/reports/[id]` responde `401` con clave incorrecta y actualiza el estado con `ADMIN_PASSWORD` correcta.
- [x] `POST /api/assistant` responde con el plan de viaje (respaldo por reglas sin Gemini).
- [x] `GET /api/reports` devuelve los reportes recientes.

## Pruebas manuales pendientes (antes de la sustentación)

- [ ] `/reportar`: "Usar mi ubicación" y clic en el mapa en un celular real.
- [ ] `/admin`: clave correcta, filtros y cambio de estado en la UI.
- [ ] `/asistente`: dictado con micrófono y lectura en voz alta en Chrome/Edge.
- [ ] Revisar responsive en 360 px, 768 px y escritorio.
- [ ] Probar con Supabase real y con `GEMINI_API_KEY`.
- [ ] Confirmar URL de Vercel en incógnito y en el celular.
