import type { ReportType, RouteType } from '@/lib/types'

export const REPORT_LABELS: Record<ReportType, string> = {
  trafico: '🚦 Tráfico',
  lleno: '🧍 Unidad llena',
  tarifa: '💰 Cobro de tarifa',
  accidente: '🚑 Accidente',
  bloqueo: '⛔ Bloqueo',
  ultima_unidad: '🌙 Última unidad',
}

export const ROUTE_TYPE_LABELS: Record<RouteType, string> = {
  urbano: 'Urbano',
  interprovincial: 'Interprovincial',
  turistico: 'Turístico',
}

export function timeAgo(iso: string, now: Date = new Date()): string {
  const min = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60_000))
  if (min < 1) return 'hace un momento'
  if (min < 60) return `hace ${min} min`
  const h = Math.round(min / 60)
  return h < 24 ? `hace ${h} h` : `hace ${Math.round(h / 24)} d`
}
