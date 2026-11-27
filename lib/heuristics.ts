// Heurísticas deterministas de PunoWave. SIN GPS de vehículos.
// Congestión = franja de hora punta + reportes activos de pasajeros. Disponibilidad nocturna =
// horarios referenciales (last_departure) + reportes "ultima_unidad" + paraderos iluminados.

import type {
  Bottleneck,
  CongestionInfo,
  CongestionLevel,
  LatLng,
  NightRadar,
  NightRadarItem,
  Report,
  Route,
  SavingsTip,
  Stop,
  TransportData,
} from './types'

const ACTIVE_REPORT_WINDOW_MIN = 30
const NIGHT_START_HOUR = 20
const MIN_PER_BLOCK = 2 // caminata aproximada por cuadra
const MIN_SAVINGS_TO_SHOW = 3

/** 'HH:MM' -> minutos desde medianoche. */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

function nowMinutes(now: Date): number {
  return now.getHours() * 60 + now.getMinutes()
}

/** Distancia en metros entre dos puntos (fórmula de haversine). */
export function distanceM(a: LatLng, b: LatLng): number {
  const R = 6371000
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(b[0] - a[0])
  const dLng = rad(b[1] - a[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Modo nocturno: automático desde las 8:00 pm hasta las 5:00 am. */
export function isNightMode(now: Date = new Date()): boolean {
  const h = now.getHours()
  return h >= NIGHT_START_HOUR || h < 5
}

/** ¿La hora actual cae en una franja de hora punta del cuello de botella? */
export function isPeakHour(bottleneck: Bottleneck, now: Date = new Date()): boolean {
  const t = nowMinutes(now)
  return bottleneck.peak_hours.some((range) => {
    const [from, to] = range.split('-')
    return t >= toMinutes(from) && t <= toMinutes(to)
  })
}

const LEVEL_SCORE: Record<CongestionLevel, number> = { bajo: 0, medio: 1, alto: 2 }

/** Reportes `lleno`/`trafico` vigentes (últimos 30 min, no descartados) cerca del cuello de botella. */
function activeReportsNear(bottleneck: Bottleneck, now: Date, reports: Report[]): Report[] {
  const limit = now.getTime() - ACTIVE_REPORT_WINDOW_MIN * 60_000
  return reports.filter(
    (r) =>
      (r.type === 'lleno' || r.type === 'trafico') &&
      r.status !== 'descartado' &&
      new Date(r.created_at).getTime() >= limit &&
      distanceM([r.lat, r.lng], [bottleneck.lat, bottleneck.lng]) <= bottleneck.radius_m + 150,
  )
}

/** Nivel de congestión = hora punta (según el nivel base) + peso de reportes activos y sus confirmaciones. */
export function getCongestion(bottleneck: Bottleneck, now: Date, reports: Report[]): CongestionInfo {
  const peak = isPeakHour(bottleneck, now)
  const active = activeReportsNear(bottleneck, now, reports)
  const reportScore = active.reduce((sum, r) => sum + 1 + Math.min(r.confirmations, 6) * 0.5, 0)
  const score = (peak ? LEVEL_SCORE[bottleneck.base_level] + 1 : 0) + reportScore
  const level: CongestionLevel = score >= 3 ? 'alto' : score >= 1.5 ? 'medio' : 'bajo'
  return { bottleneck_id: bottleneck.id, level, active_reports: active.length, in_peak_hour: peak }
}

/** Congestión de todos los cuellos de botella (para el mapa de calor). */
export function getAllCongestion(data: Pick<TransportData, 'bottlenecks' | 'reports'>, now: Date = new Date()): CongestionInfo[] {
  return data.bottlenecks.map((b) => getCongestion(b, now, data.reports))
}

const WAIT_FACTOR: Record<CongestionLevel, number> = { bajo: 1, medio: 1.5, alto: 2.2 }

function routeLabel(route: Route): string {
  return route.line_number ?? route.name
}

/** Texto para frases: "la Línea 18" o "la ruta Puno – Juliaca". */
function routePhrase(route: Route): string {
  return route.line_number ? `la ${route.line_number}` : `la ruta ${route.name}`
}

function stopCongestion(stop: Stop, now: Date, data: TransportData): CongestionLevel {
  const b = stop.bottleneck_id ? data.bottlenecks.find((x) => x.id === stop.bottleneck_id) : undefined
  return b ? getCongestion(b, now, data.reports).level : 'bajo'
}

/**
 * Minutos netos ahorrados al caminar al paradero alterno en vez de esperar en el congestionado.
 * ahorro = espera_aquí + demora_de_viaje_aquí − (caminata + espera_alterno)
 */
export function minutesSaved(stop: Stop, now: Date, data: TransportData): SavingsTip | null {
  if (!stop.alt_stop_id || !stop.alt_walk_blocks) return null
  const alt = data.stops.find((s) => s.id === stop.alt_stop_id)
  const route = data.routes.find((r) => r.id === stop.route_id)
  if (!alt || !route) return null

  const hereLevel = stopCongestion(stop, now, data)
  if (hereLevel === 'bajo') return null
  const altLevel = stopCongestion(alt, now, data)

  const waitHere = route.base_wait_min * WAIT_FACTOR[hereLevel]
  const rideDelayHere = route.duration_min * (WAIT_FACTOR[hereLevel] - 1) * 0.25
  const waitAlt = route.base_wait_min * WAIT_FACTOR[altLevel]
  const rideDelayAlt = route.duration_min * (WAIT_FACTOR[altLevel] - 1) * 0.25
  const walk = stop.alt_walk_blocks * MIN_PER_BLOCK

  const saved = Math.round(waitHere + rideDelayHere - (walk + waitAlt + rideDelayAlt))
  if (saved < MIN_SAVINGS_TO_SHOW) return null

  const cuadras = stop.alt_walk_blocks === 1 ? '1 cuadra' : `${stop.alt_walk_blocks} cuadras`
  return {
    stop_id: stop.id,
    alt_stop_id: alt.id,
    walk_blocks: stop.alt_walk_blocks,
    minutes_saved: saved,
    message: `Si caminas ${cuadras} hasta ${alt.name} y tomas ${routePhrase(route)} en vez de esperar en ${stop.name}, te ahorras ${saved} min en el frío.`,
  }
}

/** Todos los consejos de ahorro vigentes, de mayor a menor ahorro. */
export function allMinutesSaved(data: TransportData, now: Date = new Date()): SavingsTip[] {
  return data.stops
    .map((s) => minutesSaved(s, now, data))
    .filter((t): t is SavingsTip => t !== null)
    .sort((a, b) => b.minutes_saved - a.minutes_saved)
}

/**
 * Radar nocturno: qué líneas siguen operando según su última salida referencial y los reportes de
 * "última unidad vista", y los paraderos iluminados/seguros más cercanos a la posición.
 */
export function getNightRadar(now: Date, position: LatLng | null, data: TransportData, maxStops = 6): NightRadar {
  const t = nowMinutes(now)
  const recent = now.getTime() - 45 * 60_000

  const items: NightRadarItem[] = data.routes
    .filter((r) => r.last_departure && r.type !== 'turistico')
    .map((r) => {
      const seen = data.reports
        .filter((rep) => rep.type === 'ultima_unidad' && rep.route_id === r.id && rep.status !== 'descartado')
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0]
      const lastSeenAt = seen ? new Date(seen.created_at).getTime() : null
      const minutes_left = toMinutes(r.last_departure!) - t
      // Si un pasajero vio "la última unidad" hace poco, damos la línea por cerrada.
      const closedByReport = lastSeenAt !== null && lastSeenAt >= recent
      return {
        route_id: r.id,
        line_label: routeLabel(r),
        last_departure: r.last_departure!,
        minutes_left,
        operating: minutes_left > 0 && !closedByReport,
        last_seen_report: seen ? seen.created_at : null,
      }
    })
    .sort((a, b) => Number(b.operating) - Number(a.operating) || b.minutes_left - a.minutes_left)

  const seenNames = new Set<string>()
  const lit = data.stops.filter((s) => {
    if (!s.is_lit_safe) return false
    const key = s.name.toLowerCase()
    if (seenNames.has(key)) return false
    seenNames.add(key)
    return true
  })
  if (position) lit.sort((a, b) => distanceM(position, [a.lat, a.lng]) - distanceM(position, [b.lat, b.lng]))

  return { items, safe_stops: lit.slice(0, maxStops) }
}
