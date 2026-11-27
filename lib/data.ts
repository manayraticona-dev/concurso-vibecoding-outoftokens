// Capa de datos de PunoWave (solo servidor). Usa Supabase si hay variables de entorno;
// si no, usa lib/seed-data.ts (modo demo). En Vercel la memoria NO persiste entre requests,
// por eso en producción Supabase es obligatorio para guardar reportes.
import 'server-only'
import { supabaseServer } from './supabase-server'
import { bottlenecks as seedBottlenecks, reports as seedReports, routes as seedRoutes, schedules as seedSchedules, stops as seedStops } from './seed-data'
import type { Bottleneck, Report, ReportStatus, ReportType, Route, RouteDetail, Schedule, Stop, TransportData } from './types'

export const REPORT_TYPES: ReportType[] = ['trafico', 'lleno', 'tarifa', 'accidente', 'bloqueo', 'ultima_unidad']
export const REPORT_STATUSES: ReportStatus[] = ['pendiente', 'atendido', 'descartado']

// Reportes en memoria para el modo demo (sin Supabase).
let memoryReports: Report[] = seedReports.map((r) => ({ ...r }))
let warned = false

function demoWarning() {
  if (!warned && !supabaseServer) {
    console.warn('[PunoWave] modo demo sin Supabase: los reportes viven en memoria y no persisten en Vercel.')
    warned = true
  }
}

export function isDemoMode(): boolean {
  return !supabaseServer
}

async function select<T>(table: string, order?: { column: string; ascending: boolean }): Promise<T[]> {
  let query = supabaseServer!.from(table).select('*')
  if (order) query = query.order(order.column, { ascending: order.ascending })
  const { data, error } = await query
  if (error) throw new Error(`Supabase (${table}): ${error.message}`)
  return (data ?? []) as T[]
}

export async function getRoutes(): Promise<Route[]> {
  demoWarning()
  return supabaseServer ? select<Route>('routes') : seedRoutes
}

export async function getStops(): Promise<Stop[]> {
  demoWarning()
  return supabaseServer ? select<Stop>('stops', { column: 'order', ascending: true }) : seedStops
}

export async function getSchedules(): Promise<Schedule[]> {
  demoWarning()
  return supabaseServer ? select<Schedule>('schedules') : seedSchedules
}

export async function getBottlenecks(): Promise<Bottleneck[]> {
  demoWarning()
  return supabaseServer ? select<Bottleneck>('bottlenecks') : seedBottlenecks
}

export async function getRouteDetail(id: string): Promise<RouteDetail | null> {
  const [routes, stops, schedules] = await Promise.all([getRoutes(), getStops(), getSchedules()])
  const route = routes.find((r) => r.id === id)
  if (!route) return null
  return {
    route,
    stops: stops.filter((s) => s.route_id === id).sort((a, b) => a.order - b.order),
    schedules: schedules.filter((h) => h.route_id === id).sort((a, b) => a.departure.localeCompare(b.departure)),
  }
}

export async function getReports(filters: { status?: ReportStatus; route_id?: string } = {}): Promise<Report[]> {
  demoWarning()
  if (!supabaseServer) {
    return memoryReports
      .filter((r) => (!filters.status || r.status === filters.status) && (!filters.route_id || r.route_id === filters.route_id))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 100)
  }
  let query = supabaseServer.from('reports').select('*').order('created_at', { ascending: false }).limit(100)
  if (filters.status) query = query.eq('status', filters.status)
  if (filters.route_id) query = query.eq('route_id', filters.route_id)
  const { data, error } = await query
  if (error) throw new Error(`Supabase (reports): ${error.message}`)
  return (data ?? []) as Report[]
}

export interface NewReport {
  type: ReportType
  description: string
  lat: number
  lng: number
  route_id: string | null
}

export async function createReport(input: NewReport): Promise<Report> {
  demoWarning()
  if (!supabaseServer) {
    const report: Report = {
      id: `demo-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ...input,
      status: 'pendiente',
      confirmations: 0,
      created_at: new Date().toISOString(),
    }
    memoryReports = [report, ...memoryReports]
    return report
  }
  const { data, error } = await supabaseServer.from('reports').insert({ ...input, status: 'pendiente', confirmations: 0 }).select().single()
  if (error) throw new Error(`Supabase (crear reporte): ${error.message}`)
  return data as Report
}

/** "Yo también lo veo": suma 1 confirmación. Devuelve null si no existe. */
export async function confirmReport(id: string): Promise<Report | null> {
  demoWarning()
  if (!supabaseServer) {
    const found = memoryReports.find((r) => r.id === id)
    if (!found) return null
    found.confirmations += 1
    return { ...found }
  }
  const { data: current, error: readError } = await supabaseServer.from('reports').select('confirmations').eq('id', id).maybeSingle()
  if (readError) throw new Error(`Supabase (confirmar): ${readError.message}`)
  if (!current) return null
  const { data, error } = await supabaseServer
    .from('reports')
    .update({ confirmations: (current.confirmations as number) + 1 })
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(`Supabase (confirmar): ${error.message}`)
  return data as Report
}

export async function updateReportStatus(id: string, status: ReportStatus): Promise<Report | null> {
  demoWarning()
  if (!supabaseServer) {
    const found = memoryReports.find((r) => r.id === id)
    if (!found) return null
    found.status = status
    return { ...found }
  }
  const { data, error } = await supabaseServer.from('reports').update({ status }).eq('id', id).select().maybeSingle()
  if (error) throw new Error(`Supabase (estado): ${error.message}`)
  return (data as Report | null) ?? null
}

/** Todo el paquete de datos (para planificador, heurísticas y asistente). */
export async function getTransportData(): Promise<TransportData> {
  const [routes, stops, schedules, bottlenecks, reports] = await Promise.all([
    getRoutes(),
    getStops(),
    getSchedules(),
    getBottlenecks(),
    getReports(),
  ])
  return { routes, stops, schedules, bottlenecks, reports }
}
