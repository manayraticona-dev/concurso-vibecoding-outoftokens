import { NextResponse } from 'next/server'
import { fail, isReportStatus, serverError } from '@/lib/api-utils'
import { updateReportStatus } from '@/lib/data'

export const dynamic = 'force-dynamic'

// PATCH /api/reports/[id]  body { status }  header x-admin-password = ADMIN_PASSWORD (solo servidor)
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const expected = process.env.ADMIN_PASSWORD
    if (!expected || request.headers.get('x-admin-password') !== expected) return fail('No autorizado', 401)

    let body: { status?: unknown }
    try {
      body = await request.json()
    } catch {
      return fail('JSON inválido')
    }
    if (!isReportStatus(body.status)) return fail('Estado inválido')

    const { id } = await params
    const report = await updateReportStatus(id, body.status)
    return report ? NextResponse.json(report) : fail('Reporte no encontrado', 404)
  } catch (error) {
    return serverError(error)
  }
}
