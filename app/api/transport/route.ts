import { NextResponse } from 'next/server'
import { serverError } from '@/lib/api-utils'
import { getTransportData } from '@/lib/data'

export const dynamic = 'force-dynamic'

// GET /api/transport → { routes, stops, schedules, bottlenecks, reports }
// Pensado para que la UI use las funciones puras de lib/routing.ts y lib/heuristics.ts en el cliente.
export async function GET() {
  try {
    return NextResponse.json(await getTransportData())
  } catch (error) {
    return serverError(error)
  }
}
