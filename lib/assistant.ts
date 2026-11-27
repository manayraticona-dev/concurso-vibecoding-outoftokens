// Asistente de PunoWave ("Oye Chaski"): Gemini por REST con contexto de la app, y respuestas por reglas
// como respaldo (sin API key, error o timeout). Sin GPS: usa horarios, heurísticas y reportes.
import { allMinutesSaved, getAllCongestion, getNightRadar, isNightMode } from './heuristics'
import { listPlaces, normalize, planTrip } from './routing'
import type { TransportData, TripPlan } from './types'

const GEMINI_TIMEOUT_MS = 10_000
const LEVEL_TEXT = { bajo: 'fluido', medio: 'moderado', alto: 'muy congestionado' } as const

function formatPlan(plan: TripPlan): string {
  if (plan.kind === 'directo') {
    const l = plan.legs[0]
    return `Toma la ${l.line_label} de ${l.from_stop} a ${l.to_stop}: ~${l.ride_min} min, S/ ${plan.total_fare.toFixed(2)}.`
  }
  const [a, b] = plan.legs
  return `Toma la ${a.line_label} desde ${a.from_stop} hasta ${plan.transfer_stop}, espera ~${plan.transfer_wait_min} min y sube a la ${b.line_label} hasta ${b.to_stop}. Total ~${plan.total_min} min y S/ ${plan.total_fare.toFixed(2)}.`
}

/** Resumen compacto de la app para el prompt de Gemini. */
export function buildContext(data: TransportData, now: Date = new Date()): string {
  const hhmm = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
  const routes = data.routes
    .map(
      (r) =>
        `- ${r.line_number ? r.line_number + ' · ' : ''}${r.name} (${r.type}): ${r.origin} → ${r.destination}, S/ ${r.fare.toFixed(2)}, ~${r.duration_min} min, colores ${r.vehicle_colors.join('/')}, calles ${r.corridors.join(', ')}, última salida ${r.last_departure ?? 'sin dato'}`,
    )
    .join('\n')
  const congestion = getAllCongestion(data, now)
    .map((c) => `- ${data.bottlenecks.find((b) => b.id === c.bottleneck_id)?.name}: ${LEVEL_TEXT[c.level]} (${c.active_reports} reportes recientes)`)
    .join('\n')
  const tips = allMinutesSaved(data, now)
    .slice(0, 3)
    .map((t) => `- ${t.message}`)
    .join('\n')
  return `Hora actual: ${hhmm}${isNightMode(now) ? ' (modo nocturno)' : ''}\nRUTAS:\n${routes}\nCONGESTIÓN:\n${congestion}\nCONSEJOS:\n${tips || '- ninguno'}`
}

const SYSTEM_RULES = `Eres "Chaski", el copiloto de voz de PunoWave, app de transporte de la región Puno (Perú).
Responde SIEMPRE en español, en máximo 3 frases cortas, con tono cercano y práctico.
Usa SOLO los datos del contexto. NO existe GPS en las combis: nunca prometas ubicación en vivo; habla de horarios referenciales y reportes de pasajeros.
Si no sabes algo, dilo y sugiere reportar o revisar el mapa.`

export async function askGemini(message: string, data: TransportData, now: Date = new Date()): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  const model = process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS)
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${SYSTEM_RULES}\n\n${buildContext(data, now)}` }] },
        contents: [{ role: 'user', parts: [{ text: message }] }],
        generationConfig: { maxOutputTokens: 300, temperature: 0.4 },
      }),
      signal: controller.signal,
    })
    if (!res.ok) return null
    const json = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
    const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim()
    return text || null
  } catch {
    return null // timeout, red o formato inesperado → respuesta por reglas
  } finally {
    clearTimeout(timer)
  }
}

/** Lugares (paraderos) mencionados en el mensaje, en orden de aparición. */
function mentionedPlaces(message: string, data: TransportData): string[] {
  const text = normalize(message)
  const found: { place: string; index: number }[] = []
  for (const place of listPlaces(data)) {
    const idx = text.indexOf(normalize(place))
    if (idx >= 0) found.push({ place, index: idx })
  }
  // quitar lugares contenidos en otro más largo mencionado (ej. "Puno" dentro de "Alto Puno")
  const filtered = found.filter((f) => !found.some((g) => g !== f && normalize(g.place).includes(normalize(f.place)) && g.place.length > f.place.length))
  return filtered.sort((a, b) => a.index - b.index).map((f) => f.place)
}

/** Respuesta determinista por reglas (respaldo sin IA externa). */
export function ruleBasedReply(message: string, data: TransportData, now: Date = new Date()): string {
  const text = normalize(message)
  const places = mentionedPlaces(message, data)

  if (/\b(hola|buenas|buenos dias|buenas tardes|buenas noches|oye chaski)\b/.test(text) && places.length === 0) {
    return '¡Hola! Soy Chaski, tu copiloto de PunoWave. Pregúntame cómo llegar (ej. "de Salcedo a Alto Puno"), cuánto cuesta, qué línea tomar o qué combis siguen de noche.'
  }

  if (/(ultima|ultimas|noche|tarde|todavia pasa|siguen)/.test(text)) {
    const radar = getNightRadar(now, null, data, 3)
    const running = radar.items.filter((i) => i.operating).slice(0, 4)
    const safe = radar.safe_stops.map((s) => s.name).slice(0, 3).join(', ')
    if (running.length === 0) return `Según los horarios referenciales ya salieron las últimas unidades. Paraderos iluminados cercanos: ${safe || 'sin datos'}. Considera un taxi seguro.`
    return `Siguen operando: ${running.map((i) => `${i.line_label} (última salida ${i.last_departure}, faltan ${i.minutes_left} min)`).join('; ')}. Espera en paraderos iluminados como ${safe}. Son horarios referenciales, no GPS.`
  }

  if (/(trafico|congestion|lleno|hora punta|embotell|demora|cuello)/.test(text)) {
    const c = getAllCongestion(data, now)
    const lines = c.map((x) => `${data.bottlenecks.find((b) => b.id === x.bottleneck_id)?.name}: ${LEVEL_TEXT[x.level]}`).join('; ')
    const tip = allMinutesSaved(data, now)[0]
    return `Ahora: ${lines}. ${tip ? tip.message : 'No hay paraderos alternos necesarios por ahora.'}`
  }

  if (places.length >= 2) {
    const plans = planTrip(places[0], places[1], data, 2)
    if (plans.length > 0) return `${formatPlan(plans[0])}${plans[1] ? ` Alternativa: ${formatPlan(plans[1])}` : ''}`
    return `No encontré una ruta directa ni con 1 transbordo entre ${places[0]} y ${places[1]}. Prueba desde el Terminal Terrestre o la Plaza de Armas.`
  }

  if (places.length === 1) {
    const place = places[0]
    const routes = data.routes.filter((r) => normalize(r.origin + ' ' + r.destination + ' ' + r.name).includes(normalize(place)))
    if (routes.length > 0) {
      const wantsFare = /(cuesta|tarifa|precio|pasaje|cobran)/.test(text)
      const list = routes
        .slice(0, 3)
        .map((r) => `${r.line_number ?? r.name} (${wantsFare ? '' : r.origin + ' → ' + r.destination + ', '}S/ ${r.fare.toFixed(2)}, ~${r.duration_min} min)`)
        .join('; ')
      return `Para ${place}: ${list}.`
    }
  }

  return 'No estoy seguro. Dime de dónde a dónde vas (ej. "de Salcedo a Mirador Puma Uta"), pregunta por tarifas, tráfico u horarios nocturnos.'
}

export async function answer(message: string, data: TransportData, now: Date = new Date()): Promise<string> {
  const ai = await askGemini(message, data, now)
  return ai ?? ruleBasedReply(message, data, now)
}
