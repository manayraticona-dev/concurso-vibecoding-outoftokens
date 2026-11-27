import { NextResponse } from 'next/server'
import { fail, serverError } from '@/lib/api-utils'
import { getRouteDetail } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const detail = await getRouteDetail(id)
    return detail ? NextResponse.json(detail) : fail('Ruta no encontrada', 404)
  } catch (error) {
    return serverError(error)
  }
}
