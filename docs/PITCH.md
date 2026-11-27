# PITCH Y DEMO — PunoWave

Guion corto para la sustentación (4:00–5:00 pm). La demo debe durar 3–4 minutos y mostrar un flujo
completo, no todas las pantallas.

## 1. Gancho (20 s)

> En Puno no hay una app clara para saber qué combi tomar, cuánto cuesta o si todavía hay unidad.
> Las combis no tienen GPS público. PunoWave resuelve eso con horarios referenciales, heurísticas y
> reportes de pasajeros: **"Surfea la ola del transporte en Puno"**.

## 2. Demo sugerida (2–3 min)

1. **Home**: mostrar el buscador y elegir **Salcedo → Alto Puno**. Señalar el resultado con
   **1 transbordo**: Línea 1 → Plaza de Armas → espera → Línea 18, tarifa total y minutos.
2. **Mapa**: activar **Modo noche** y mostrar el radar de últimas unidades y paraderos iluminados.
3. **Reportar**: crear un reporte de tipo **Combi llena** o **Última unidad**, usar "Usar mi ubicación"
   o tocar el mapa, enviar y mostrar el estado de éxito.
4. **Admin**: entrar con la clave del equipo, mostrar el reporte recién creado y cambiar su estado a
   **Atendido**. Explicar que la clave se valida en el servidor (`x-admin-password`).
5. **Asistente**: preguntar "¿Cómo llego de Salcedo a Alto Puno?" y mostrar la respuesta. Si el
   navegador lo permite, dictar con el micrófono y leer la respuesta en voz alta ("Oye Chaski").

## 3. Qué destacar (30 s)

- **Sin GPS**: la congestión y la disponibilidad salen de horarios + hora punta + reportes, no de
  posiciones en vivo. Es honesto y viable para Puno.
- **Identidad de combi**: número de línea, color, calles y última salida (`LineBadge`).
- **Transbordos**: el planificador devuelve directo o 1 transbordo, con paradero exacto, espera y
  tarifa combinada.
- **Ahorro de tiempo**: paraderos alternos y "te ahorras N min" (`minutesSaved`).
- **Radar nocturno**: últimas salidas y paraderos iluminados.
- **Copiloto de voz**: Web Speech API nativa, con chat escrito como respaldo.

## 4. Preguntas técnicas probables

| Pregunta | Respuesta corta |
|---|---|
| ¿Usan GPS? | No. Las combis de Puno no tienen GPS público. Usamos horarios referenciales, franjas de hora punta y reportes ciudadanos. |
| ¿Cómo calculan la congestión? | `getCongestion`: franja de hora punta + reportes `lleno`/`trafico` de los últimos 30 min, ponderados por confirmaciones. |
| ¿Cómo funcionan los transbordos? | `planTrip` busca paraderos compartidos por nombre entre dos rutas; devuelve tramo, paradero de transbordo, espera y tarifa total. |
| ¿Dónde está la IA? | Gemini responde en `/api/assistant` con contexto de rutas y congestión; si falla, hay respaldo determinista por reglas. |
| ¿Dónde se guardan los reportes? | En Supabase (Postgres) con RLS; en local sin variables funciona el modo demo en memoria. |
| ¿Cómo protegen el admin? | La clave `ADMIN_PASSWORD` se valida en el servidor; el navegador solo guarda la clave en `sessionStorage` y la envía en `x-admin-password`. |
| ¿Qué pasa si no hay internet o Gemini? | La app sigue con datos semilla y respuestas por reglas; el mapa usa OpenStreetMap. |
| ¿Qué falta? | Deploy final en Vercel y validación de datos referenciales con pasajeros locales. |

## 5. Cierre (15 s)

> PunoWave no inventa GPS: convierte la información que el pasajero ya tiene —horarios, calles y
> reportes— en una decisión clara: **qué línea tomar, dónde transbordar y cuánto vas a esperar**.
