// Utilidades compartidas por las rutas de app/api (respuestas JSON y validación).
import { NextResponse } from 'next/server'
import { REPORT_STATUSES, REPORT_TYPES, type NewReport } from './data'
import type { ReportStatus } from './types'

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function serverError(error: unknown) {
  console.error('[PunoWave API]', error)
  return fail('Error interno del servidor', 500)
}

export function isReportStatus(value: unknown): value is ReportStatus {
  return typeof value === 'string' && (REPORT_STATUSES as string[]).includes(value)
}

/** Valida el cuerpo de POST /api/reports. Devuelve el reporte o un mensaje de error. */
export function parseNewReport(body: unknown): { ok: true; value: NewReport } | { ok: false; error: string } {
  if (typeof body !== 'object' || body === null) return { ok: false, error: 'Cuerpo inválido' }
  const b = body as Record<string, unknown>

  if (typeof b.type !== 'string' || !(REPORT_TYPES as string[]).includes(b.type)) return { ok: false, error: 'Tipo de reporte inválido' }
  const description = typeof b.description === 'string' ? b.description.trim() : ''
  if (description.length < 1 || description.length > 300) return { ok: false, error: 'La descripción debe tener entre 1 y 300 caracteres' }
  const lat = Number(b.lat)
  const lng = Number(b.lng)
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return { ok: false, error: 'Latitud inválida' }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return { ok: false, error: 'Longitud inválida' }
  let route_id: string | null = null
  if (b.route_id !== undefined && b.route_id !== null && b.route_id !== '') {
    if (typeof b.route_id !== 'string' || b.route_id.length > 64) return { ok: false, error: 'route_id inválido' }
    route_id = b.route_id
  }
  return { ok: true, value: { type: b.type as NewReport['type'], description, lat, lng, route_id } }
}
