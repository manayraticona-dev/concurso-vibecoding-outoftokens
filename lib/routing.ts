// Planificador de viajes: rutas directas y con 1 transbordo. Función pura y determinista, SIN GPS.
// Los paraderos de distintas rutas se conectan por NOMBRE (ej. "Plaza de Armas" en Línea 1 y Línea 18).

import type { Route, Stop, TransportData, TripLeg, TripPlan } from './types'

/** Normaliza texto: minúsculas, sin tildes ni espacios extra. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Lista de lugares únicos (paraderos) para los selects del buscador. */
export function listPlaces(data: Pick<TransportData, 'stops'>): string[] {
  const seen = new Map<string, string>()
  for (const s of data.stops) {
    const key = normalize(s.name)
    if (!seen.has(key)) seen.set(key, s.name)
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, 'es'))
}

function lineLabel(route: Route): string {
  return route.line_number ?? route.name
}

function stopsOf(routeId: string, stops: Stop[]): Stop[] {
  return stops.filter((s) => s.route_id === routeId).sort((a, b) => a.order - b.order)
}

/** Índices de los paraderos de una ruta que coinciden con el texto (exacto o contenido). */
function matchIndexes(routeStops: Stop[], query: string): number[] {
  const q = normalize(query)
  if (!q) return []
  const exact: number[] = []
  const partial: number[] = []
  routeStops.forEach((s, i) => {
    const n = normalize(s.name)
    if (n === q) exact.push(i)
    else if (n.includes(q) || q.includes(n)) partial.push(i)
  })
  return exact.length > 0 ? exact : partial
}

/** Tramo en una ruta entre dos paraderos (por índice). El tiempo es proporcional a la distancia en paraderos. */
function makeLeg(route: Route, routeStops: Stop[], from: number, to: number): TripLeg {
  const segments = Math.max(routeStops.length - 1, 1)
  const ride = Math.max(1, Math.round((route.duration_min * Math.abs(to - from)) / segments))
  return {
    route_id: route.id,
    line_label: lineLabel(route),
    from_stop: routeStops[from].name,
    to_stop: routeStops[to].name,
    ride_min: ride,
    fare: route.fare,
  }
}

const round2 = (n: number) => Math.round(n * 100) / 100

/**
 * Devuelve planes directos y con 1 transbordo, ordenados por tiempo total (directos primero en empate).
 * @param origin  texto del paraderp/lugar de origen
 * @param destination texto del lugar de destino
 */
export function planTrip(
  origin: string,
  destination: string,
  data: Pick<TransportData, 'routes' | 'stops'>,
  limit = 5,
): TripPlan[] {
  if (!normalize(origin) || !normalize(destination) || normalize(origin) === normalize(destination)) return []

  const byRoute = new Map<string, Stop[]>()
  for (const r of data.routes) byRoute.set(r.id, stopsOf(r.id, data.stops))

  const plans: TripPlan[] = []

  // 1) Directos
  for (const route of data.routes) {
    const rs = byRoute.get(route.id) ?? []
    for (const i of matchIndexes(rs, origin)) {
      for (const j of matchIndexes(rs, destination)) {
        if (i === j) continue
        const leg = makeLeg(route, rs, i, j)
        plans.push({
          kind: 'directo',
          legs: [leg],
          transfer_stop: null,
          transfer_wait_min: 0,
          total_fare: round2(leg.fare),
          total_min: leg.ride_min,
        })
      }
    }
  }

  // 2) Con 1 transbordo: ruta A (contiene el origen) + ruta B (contiene el destino) que comparten un paradero
  const seen = new Set<string>()
  for (const a of data.routes) {
    const sa = byRoute.get(a.id) ?? []
    const originIdx = matchIndexes(sa, origin)
    if (originIdx.length === 0) continue
    for (const b of data.routes) {
      if (b.id === a.id) continue
      const sb = byRoute.get(b.id) ?? []
      const destIdx = matchIndexes(sb, destination)
      if (destIdx.length === 0) continue

      for (let ka = 0; ka < sa.length; ka++) {
        const kb = sb.findIndex((s) => normalize(s.name) === normalize(sa[ka].name))
        if (kb < 0) continue
        const i = originIdx[0]
        const j = destIdx[0]
        if (ka === i || kb === j) continue // el transbordo no puede ser el propio origen/destino
        const key = `${a.id}>${b.id}@${normalize(sa[ka].name)}`
        if (seen.has(key)) continue
        seen.add(key)

        const leg1 = makeLeg(a, sa, i, ka)
        const leg2 = makeLeg(b, sb, kb, j)
        const wait = b.base_wait_min
        plans.push({
          kind: 'transbordo',
          legs: [leg1, leg2],
          transfer_stop: sa[ka].name,
          transfer_wait_min: wait,
          total_fare: round2(leg1.fare + leg2.fare),
          total_min: leg1.ride_min + wait + leg2.ride_min,
        })
      }
    }
  }

  plans.sort((x, y) => x.total_min - y.total_min || (x.kind === y.kind ? 0 : x.kind === 'directo' ? -1 : 1) || x.total_fare - y.total_fare)
  return plans.slice(0, limit)
}
