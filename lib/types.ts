// Contrato de datos de PunoWave (dueño: Agente A). Ver AGENTS.md.
// Regla de realismo: NO hay GPS en los vehículos. Todo se calcula con horarios
// referenciales + heurísticas de hora punta/nocturna + reportes de pasajeros.

export type RouteType = 'urbano' | 'interprovincial' | 'turistico'
export type ReportType = 'trafico' | 'lleno' | 'tarifa' | 'accidente' | 'bloqueo' | 'ultima_unidad'
export type ReportStatus = 'pendiente' | 'atendido' | 'descartado'
export type LatLng = [number, number] // SIEMPRE [lat, lng] (orden de Leaflet, NO GeoJSON)
export type CongestionLevel = 'bajo' | 'medio' | 'alto'

export interface Route {
  id: string
  name: string
  type: RouteType
  line_number: string | null // 'Línea 1' | 'Línea 11' | 'Línea 14' | 'Línea 18' | 'Línea 22' (urbanas)
  origin: string
  destination: string
  fare: number // soles (S/)
  duration_min: number
  color: string // hex de la franja de la combi, ej. '#C2410C'
  vehicle_colors: string[] // nombres de colores de carrocería, ej. ['Rojo', 'Blanco']
  corridors: string[] // calles clave: 'Av. El Sol', 'Av. La Torre', 'Jr. Deustua', 'Jr. Lampa', 'Av. Floral'
  first_departure: string | null // 'HH:MM' referencial
  last_departure: string | null // 'HH:MM' referencial (NO es GPS)
  base_wait_min: number // espera típica en paradero sin congestión
  description: string
  polyline: LatLng[]
}

export interface Stop {
  id: string
  name: string
  lat: number
  lng: number
  route_id: string
  order: number
  is_lit_safe: boolean // paradero iluminado/seguro (radar nocturno)
  alt_stop_id: string | null // paradero alterno aguas arriba, menos saturado
  alt_walk_blocks: number | null // cuadras a caminar (1 o 2)
  alt_tip: string | null // texto de consejo
  bottleneck_id: string | null // cuello de botella al que pertenece
}

export interface Bottleneck {
  id: string
  name: string
  lat: number
  lng: number
  radius_m: number
  peak_hours: string[] // ['07:00-09:00', '12:30-14:00', '17:30-19:30']
  base_level: CongestionLevel
}

export interface Schedule {
  id: string
  route_id: string
  departure: string // 'HH:MM'
  days: string // 'L-V' | 'L-D' | 'S-D'
}

export interface Report {
  id: string
  type: ReportType
  description: string
  lat: number
  lng: number
  route_id: string | null
  status: ReportStatus
  confirmations: number
  created_at: string // ISO
}

export interface RouteDetail {
  route: Route
  stops: Stop[]
  schedules: Schedule[]
}

// Paquete de datos que reciben las funciones puras de lib/routing.ts y lib/heuristics.ts
export interface TransportData {
  routes: Route[]
  stops: Stop[]
  schedules: Schedule[]
  bottlenecks: Bottleneck[]
  reports: Report[]
}

// --- Lógica determinista (lib/routing.ts y lib/heuristics.ts). SIN GPS. ---
export interface TripLeg {
  route_id: string
  line_label: string // 'Línea 1' o nombre de la ruta
  from_stop: string
  to_stop: string
  ride_min: number
  fare: number
}

export interface TripPlan {
  kind: 'directo' | 'transbordo'
  legs: TripLeg[] // 1 o 2 tramos
  transfer_stop: string | null // esquina/paradero exacto del transbordo
  transfer_wait_min: number // espera estimada
  total_fare: number // tarifa combinada
  total_min: number // viaje + espera
}

export interface SavingsTip {
  stop_id: string
  alt_stop_id: string
  walk_blocks: number
  minutes_saved: number
  message: string
}

export interface CongestionInfo {
  bottleneck_id: string
  level: CongestionLevel
  active_reports: number
  in_peak_hour: boolean
}

export interface NightRadarItem {
  route_id: string
  line_label: string
  last_departure: string
  minutes_left: number
  operating: boolean
  last_seen_report: string | null // ISO del reporte 'ultima_unidad' más reciente
}

export interface NightRadar {
  items: NightRadarItem[]
  safe_stops: Stop[]
}
