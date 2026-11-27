import { NextResponse } from 'next/server'
import { serverError } from '@/lib/api-utils'
import { getRoutes } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json(await getRoutes())
  } catch (error) {
    return serverError(error)
  }
}
