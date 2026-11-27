// Datos semilla de PunoWave (escritos durante el evento).
// IMPORTANTE: los datos son REFERENCIALES (líneas, colores, calles, horarios y coordenadas
// aproximadas). No hay GPS de vehículos: se validan con la realidad y los reportes ciudadanos.

import type {
  Bottleneck,
  LatLng,
  Report,
  ReportType,
  Route,
  RouteType,
  Schedule,
  Stop,
  TransportData,
} from './types'

// ---------- Cuellos de botella (hora punta) ----------
const PEAK = ['07:00-09:00', '12:30-14:00', '17:30-19:30']

export const bottlenecks: Bottleneck[] = [
  { id: 'b-ovalo', name: 'Óvalo Ramón Castilla', lat: -15.8385, lng: -70.0251, radius_m: 220, peak_hours: PEAK, base_level: 'medio' },
  { id: 'b-mercado', name: 'Mercado Unión y Dignidad', lat: -15.846, lng: -70.0327, radius_m: 250, peak_hours: PEAK, base_level: 'alto' },
  { id: 'b-torre', name: 'Av. La Torre', lat: -15.8448, lng: -70.031, radius_m: 200, peak_hours: PEAK, base_level: 'medio' },
]

// ---------- Paraderos (definidos por ruta) ----------
interface StopExtra {
  lit?: boolean
  bn?: string // id del cuello de botella
  alt?: { name: string; blocks: number; tip: string } // paradero alterno (misma ruta, aguas arriba)
}
type StopDef = [name: string, lat: number, lng: number, extra?: StopExtra]

function buildStops(routeId: string, defs: StopDef[]): Stop[] {
  const idOf = (n: number) => `${routeId}-s${n + 1}`
  return defs.map(([name, lat, lng, extra], i) => {
    const altIndex = extra?.alt ? defs.findIndex((d) => d[0] === extra.alt!.name) : -1
    return {
      id: idOf(i),
      name,
      lat,
      lng,
      route_id: routeId,
      order: i + 1,
      is_lit_safe: extra?.lit ?? false,
      alt_stop_id: altIndex >= 0 ? idOf(altIndex) : null,
      alt_walk_blocks: altIndex >= 0 ? extra!.alt!.blocks : null,
      alt_tip: altIndex >= 0 ? extra!.alt!.tip : null,
      bottleneck_id: extra?.bn ?? null,
    }
  })
}

// ---------- Definición de rutas ----------
interface RouteDef {
  id: string
  name: string
  type: RouteType
  line_number: string | null
  origin: string
  destination: string
  fare: number
  duration_min: number
  color: string
  vehicle_colors: string[]
  corridors: string[]
  first_departure: string
  last_departure: string
  base_wait_min: number
  description: string
  stops: StopDef[]
  schedules: [departure: string, days: string][]
}

const defs: RouteDef[] = [
  // ===== URBANAS (combis con identidad) =====
  {
    id: 'l1',
    name: 'Línea 1 · Salcedo – Plaza de Armas',
    type: 'urbano',
    line_number: 'Línea 1',
    origin: 'Salcedo',
    destination: 'Plaza de Armas',
    fare: 1.0,
    duration_min: 20,
    color: '#DC2626',
    vehicle_colors: ['Rojo', 'Blanco'],
    corridors: ['Av. El Sol', 'Jr. Deustua'],
    first_departure: '06:00',
    last_departure: '21:30',
    base_wait_min: 6,
    description: 'Une el barrio de Salcedo con el centro por la Av. El Sol y desvía por Jr. Deustua.',
    stops: [
      ['Salcedo', -15.854, -70.015, { lit: true }],
      ['Av. El Sol cuadra 8', -15.848, -70.0215],
      [
        'Óvalo Ramón Castilla',
        -15.8385,
        -70.0251,
        { bn: 'b-ovalo', alt: { name: 'Av. El Sol cuadra 8', blocks: 2, tip: 'Camina 2 cuadras por la Av. El Sol y toma la Línea 1 antes del óvalo: aún pasa con asientos libres.' } },
      ],
      ['Jr. Deustua', -15.8405, -70.0268],
      ['Plaza de Armas', -15.8402, -70.0283, { lit: true }],
    ],
    schedules: [['06:00', 'L-D'], ['12:00', 'L-D'], ['18:00', 'L-D'], ['21:30', 'L-D']],
  },
  {
    id: 'l11',
    name: 'Línea 11 · Bellavista – Mercado Unión y Dignidad',
    type: 'urbano',
    line_number: 'Línea 11',
    origin: 'Bellavista',
    destination: 'Mercado Unión y Dignidad',
    fare: 1.0,
    duration_min: 15,
    color: '#16A34A',
    vehicle_colors: ['Verde', 'Blanco'],
    corridors: ['Av. La Torre', 'Jr. Lampa'],
    first_departure: '06:15',
    last_departure: '20:45',
    base_wait_min: 7,
    description: 'Conecta Bellavista con el mercado más concurrido por la Av. La Torre y el Jr. Lampa.',
    stops: [
      ['Bellavista', -15.847, -70.029, { lit: true }],
      ['Jr. Lampa', -15.8432, -70.0295],
      ['Av. La Torre', -15.8448, -70.031, { bn: 'b-torre' }],
      [
        'Mercado Unión y Dignidad',
        -15.846,
        -70.0327,
        { lit: true, bn: 'b-mercado', alt: { name: 'Jr. Lampa', blocks: 1, tip: 'Camina 1 cuadra hasta Jr. Lampa: la Línea 11 pasa más vacía antes del mercado.' } },
      ],
    ],
    schedules: [['06:15', 'L-D'], ['13:00', 'L-D'], ['20:45', 'L-D']],
  },
  {
    id: 'l14',
    name: 'Línea 14 · Jayllihuaya – Plaza de Armas',
    type: 'urbano',
    line_number: 'Línea 14',
    origin: 'Jayllihuaya',
    destination: 'Plaza de Armas',
    fare: 1.2,
    duration_min: 25,
    color: '#2563EB',
    vehicle_colors: ['Azul', 'Blanco'],
    corridors: ['Av. Floral', 'Jr. Deustua'],
    first_departure: '06:00',
    last_departure: '20:30',
    base_wait_min: 8,
    description: 'Sube desde Jayllihuaya por la Av. Floral hasta el centro por Jr. Deustua.',
    stops: [
      ['Jayllihuaya', -15.859, -70.042],
      ['Av. Floral', -15.851, -70.036, { lit: true }],
      ['Jr. Deustua', -15.8405, -70.0268],
      [
        'Plaza de Armas',
        -15.8402,
        -70.0283,
        { lit: true, alt: { name: 'Jr. Deustua', blocks: 1, tip: 'Sube a la Línea 14 en Jr. Deustua, una cuadra antes de la plaza, donde la combi aún pasa con espacio.' } },
      ],
    ],
    schedules: [['06:00', 'L-D'], ['12:30', 'L-D'], ['20:30', 'L-D']],
  },
  {
    id: 'l18',
    name: 'Línea 18 · Plaza de Armas – Alto Puno',
    type: 'urbano',
    line_number: 'Línea 18',
    origin: 'Plaza de Armas',
    destination: 'Alto Puno',
    fare: 1.2,
    duration_min: 22,
    color: '#EAB308',
    vehicle_colors: ['Amarillo', 'Negro'],
    corridors: ['Jr. Lampa', 'Av. La Torre'],
    first_departure: '06:00',
    last_departure: '21:00',
    base_wait_min: 6,
    description: 'Sube del centro hacia Alto Puno por el Jr. Lampa y la Av. La Torre.',
    stops: [
      ['Plaza de Armas', -15.8402, -70.0283, { lit: true }],
      ['Jr. Lampa', -15.8432, -70.0295],
      [
        'Av. La Torre',
        -15.8448,
        -70.031,
        { bn: 'b-torre', alt: { name: 'Jr. Lampa', blocks: 1, tip: 'Camina 1 cuadra a Jr. Lampa y toma la Línea 18 antes del embotellamiento de La Torre.' } },
      ],
      [
        'Mercado Unión y Dignidad',
        -15.846,
        -70.0327,
        { lit: true, bn: 'b-mercado', alt: { name: 'Jr. Lampa', blocks: 2, tip: 'Camina 2 cuadras hasta Jr. Lampa y toma la Línea 18 en vez de esperar aquí: te ahorras tiempo en el frío.' } },
      ],
      ['Alto Puno', -15.8275, -70.0345, { lit: true }],
    ],
    schedules: [['06:00', 'L-D'], ['12:00', 'L-D'], ['18:00', 'L-D'], ['21:00', 'L-D']],
  },
  {
    id: 'l22',
    name: 'Línea 22 · Plaza de Armas – Mirador Puma Uta',
    type: 'urbano',
    line_number: 'Línea 22',
    origin: 'Plaza de Armas',
    destination: 'Mirador Puma Uta',
    fare: 1.5,
    duration_min: 18,
    color: '#EA580C',
    vehicle_colors: ['Naranja', 'Blanco'],
    corridors: ['Av. El Sol', 'Jr. Lampa'],
    first_departure: '07:00',
    last_departure: '19:30',
    base_wait_min: 10,
    description: 'Lleva a locales y turistas al Mirador Puma Uta por la Av. El Sol y el Jr. Lampa.',
    stops: [
      ['Plaza de Armas', -15.8402, -70.0283, { lit: true }],
      ['Av. El Sol cuadra 8', -15.848, -70.0215],
      ['Jr. Lampa', -15.8432, -70.0295],
      ['Mirador Puma Uta', -15.847, -70.0365, { lit: true }],
    ],
    schedules: [['07:00', 'L-D'], ['13:00', 'L-D'], ['19:30', 'L-D']],
  },
  {
    id: 'una',
    name: 'Terminal Terrestre – UNA Puno',
    type: 'urbano',
    line_number: null,
    origin: 'Terminal Terrestre',
    destination: 'UNA Puno',
    fare: 1.0,
    duration_min: 20,
    color: '#0D9488',
    vehicle_colors: ['Turquesa', 'Blanco'],
    corridors: ['Av. El Ejército'],
    first_departure: '06:30',
    last_departure: '20:00',
    base_wait_min: 9,
    description: 'Conecta el Terminal Terrestre con la Universidad Nacional del Altiplano.',
    stops: [
      ['Terminal Terrestre', -15.8326, -70.0204, { lit: true }],
      ['Mercado Central', -15.8418, -70.0265],
      ['Plaza de Armas', -15.8402, -70.0283, { lit: true }],
      [
        'Óvalo Ramón Castilla',
        -15.8385,
        -70.0251,
        { bn: 'b-ovalo', alt: { name: 'Mercado Central', blocks: 1, tip: 'Camina 1 cuadra hasta el Mercado Central y aborda antes del óvalo.' } },
      ],
      ['UNA Puno', -15.8225, -70.0155, { lit: true }],
    ],
    schedules: [['06:30', 'L-V'], ['13:30', 'L-V'], ['20:00', 'L-V']],
  },

  // ===== INTERPROVINCIALES (salen del Terminal Terrestre) =====
  inter('juliaca', 'Juliaca', -15.49, -70.133, 5, 50, '#7C3AED', '05:00', '20:00', ['05:00', '09:00', '14:00', '20:00']),
  inter('ilave', 'Ilave', -16.083, -69.64, 8, 90, '#DB2777', '05:30', '17:00', ['05:30', '10:00', '17:00']),
  inter('azangaro', 'Azángaro', -14.91, -70.192, 15, 150, '#0891B2', '05:00', '15:00', ['05:00', '10:00', '15:00']),
  inter('huancane', 'Huancané', -15.202, -69.76, 12, 120, '#65A30D', '06:00', '14:30', ['06:00', '10:30', '14:30']),
  inter('desaguadero', 'Desaguadero', -16.566, -69.039, 12, 150, '#B45309', '05:30', '16:00', ['05:30', '10:00', '16:00']),

  // ===== TURÍSTICAS =====
  {
    id: 'tur-sillustani',
    name: 'Puno – Sillustani',
    type: 'turistico',
    line_number: null,
    origin: 'Terminal Terrestre',
    destination: 'Sillustani',
    fare: 15,
    duration_min: 45,
    color: '#9333EA',
    vehicle_colors: ['Blanco'],
    corridors: ['Carretera Puno–Juliaca'],
    first_departure: '09:00',
    last_departure: '14:30',
    base_wait_min: 20,
    description: 'Tour a las chullpas de Sillustani junto a la laguna Umayo.',
    stops: [
      ['Terminal Terrestre', -15.8326, -70.0204, { lit: true }],
      ['Sillustani', -15.724, -70.158],
    ],
    schedules: [['09:00', 'L-D'], ['14:30', 'L-D']],
  },
  {
    id: 'tur-muelle',
    name: 'Puno – Muelle Lago Titicaca',
    type: 'turistico',
    line_number: null,
    origin: 'Plaza de Armas',
    destination: 'Muelle del Lago Titicaca',
    fare: 1.0,
    duration_min: 10,
    color: '#0284C7',
    vehicle_colors: ['Celeste'],
    corridors: ['Jr. Lima', 'Av. El Puerto'],
    first_departure: '06:30',
    last_departure: '19:00',
    base_wait_min: 8,
    description: 'Del centro al muelle, punto de partida de los paseos por el lago.',
    stops: [
      ['Plaza de Armas', -15.8402, -70.0283, { lit: true }],
      ['Jr. Lima', -15.8385, -70.0225],
      ['Muelle del Lago Titicaca', -15.8345, -70.0176, { lit: true }],
    ],
    schedules: [['06:30', 'L-D'], ['12:00', 'L-D'], ['19:00', 'L-D']],
  },
  {
    id: 'tur-uros',
    name: 'Puno – Islas Uros',
    type: 'turistico',
    line_number: null,
    origin: 'Muelle del Lago Titicaca',
    destination: 'Islas Uros',
    fare: 20,
    duration_min: 30,
    color: '#0369A1',
    vehicle_colors: ['Bote'],
    corridors: ['Lago Titicaca'],
    first_departure: '07:00',
    last_departure: '15:00',
    base_wait_min: 15,
    description: 'Paseo en bote a las islas flotantes de los Uros.',
    stops: [
      ['Muelle del Lago Titicaca', -15.8345, -70.0176, { lit: true }],
      ['Islas Uros', -15.8205, -69.969],
    ],
    schedules: [['07:00', 'L-D'], ['10:00', 'L-D'], ['15:00', 'L-D']],
  },
]

// Ayuda: rutas interprovinciales con dos paraderos (Terminal Terrestre y ciudad destino).
function inter(
  slug: string,
  city: string,
  lat: number,
  lng: number,
  fare: number,
  duration_min: number,
  color: string,
  first: string,
  last: string,
  departures: string[],
): RouteDef {
  return {
    id: `inter-${slug}`,
    name: `Puno – ${city}`,
    type: 'interprovincial',
    line_number: null,
    origin: 'Terminal Terrestre',
    destination: city,
    fare,
    duration_min,
    color,
    vehicle_colors: ['Bus', 'Minivan'],
    corridors: ['Terminal Terrestre de Puno'],
    first_departure: first,
    last_departure: last,
    base_wait_min: 25,
    description: `Servicio interprovincial Puno – ${city} desde el Terminal Terrestre (horarios referenciales).`,
    stops: [
      ['Terminal Terrestre', -15.8326, -70.0204, { lit: true }],
      [city, lat, lng],
    ],
    schedules: departures.map((d) => [d, 'L-D'] as [string, string]),
  }
}

// ---------- Exportaciones ----------
export const stops: Stop[] = defs.flatMap((d) => buildStops(d.id, d.stops))

export const routes: Route[] = defs.map((d) => ({
  id: d.id,
  name: d.name,
  type: d.type,
  line_number: d.line_number,
  origin: d.origin,
  destination: d.destination,
  fare: d.fare,
  duration_min: d.duration_min,
  color: d.color,
  vehicle_colors: d.vehicle_colors,
  corridors: d.corridors,
  first_departure: d.first_departure,
  last_departure: d.last_departure,
  base_wait_min: d.base_wait_min,
  description: d.description,
  polyline: d.stops.map(([, lat, lng]) => [lat, lng] as LatLng),
}))

export const schedules: Schedule[] = defs.flatMap((d) =>
  d.schedules.map(([departure, days], i) => ({ id: `${d.id}-h${i + 1}`, route_id: d.id, departure, days })),
)

// ---------- Reportes de ejemplo (fechas relativas al momento de carga) ----------
function minutesAgo(min: number): string {
  return new Date(Date.now() - min * 60_000).toISOString()
}

function report(
  id: string,
  type: ReportType,
  description: string,
  lat: number,
  lng: number,
  route_id: string | null,
  status: Report['status'],
  confirmations: number,
  ago: number,
): Report {
  return { id, type, description, lat, lng, route_id, status, confirmations, created_at: minutesAgo(ago) }
}

export const reports: Report[] = [
  report('r1', 'lleno', 'Combis de la Línea 18 llenas en el mercado, ni cabe un pie.', -15.846, -70.0327, 'l18', 'pendiente', 6, 8),
  report('r2', 'trafico', 'Tráfico pesado en el óvalo Ramón Castilla.', -15.8385, -70.0251, 'l1', 'pendiente', 9, 12),
  report('r3', 'ultima_unidad', 'Pasó la última Línea 11 hacia Bellavista.', -15.8448, -70.031, 'l11', 'pendiente', 2, 25),
  report('r4', 'tarifa', 'Cobran S/ 2.00 en la Línea 22 sin ser hora nocturna.', -15.8402, -70.0283, 'l22', 'pendiente', 4, 40),
  report('r5', 'bloqueo', 'Desfile cierra Jr. Deustua cerca de la plaza.', -15.8405, -70.0268, 'l14', 'atendido', 11, 90),
  report('r6', 'accidente', 'Choque leve en la Av. El Sol, tránsito lento.', -15.848, -70.0215, 'l1', 'atendido', 3, 150),
  report('r7', 'lleno', 'Colectivos a Juliaca llenos en el terminal.', -15.8326, -70.0204, 'inter-juliaca', 'pendiente', 5, 20),
  report('r8', 'ultima_unidad', 'Última combi de la Línea 18 salió hace poco.', -15.8402, -70.0283, 'l18', 'pendiente', 1, 5),
]

export const seedData: TransportData = { routes, stops, schedules, bottlenecks, reports }
