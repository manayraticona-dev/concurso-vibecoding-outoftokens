import { NextResponse } from 'next/server'
import { fail, serverError } from '@/lib/api-utils'
import { confirmReport } from '@/lib/data'

export const dynamic = 'force-dynamic'

// POST /api/reports/[id]/confirm  → "yo también lo veo" (+1 confirmación)
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const report = await confirmReport(id)
    return report ? NextResponse.json(report) : fail('Reporte no encontrado', 404)
  } catch (error) {
    return serverError(error)
  }
}
