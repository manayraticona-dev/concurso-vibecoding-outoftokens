import { NextResponse, type NextRequest } from 'next/server'
import { fail, serverError } from '@/lib/api-utils'
import { getRoutes, getStops } from '@/lib/data'
import { planTrip } from '@/lib/routing'

export const dynamic = 'force-dynamic'

// GET /api/plan?from=Salcedo&to=Alto%20Puno → TripPlan[] (directo o con 1 transbordo, sin GPS)
export async function GET(request: NextRequest) {
  try {
    const from = request.nextUrl.searchParams.get('from')?.trim() ?? ''
    const to = request.nextUrl.searchParams.get('to')?.trim() ?? ''
    if (!from || !to) return fail('Indica los parámetros from y to')
    const [routes, stops] = await Promise.all([getRoutes(), getStops()])
    return NextResponse.json(planTrip(from, to, { routes, stops }))
  } catch (error) {
    return serverError(error)
  }
}
