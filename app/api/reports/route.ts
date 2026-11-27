import { NextResponse, type NextRequest } from 'next/server'
import { fail, isReportStatus, parseNewReport, serverError } from '@/lib/api-utils'
import { createReport, getReports } from '@/lib/data'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams
    const status = params.get('status')
    if (status && !isReportStatus(status)) return fail('Estado inválido')
    const route_id = params.get('route_id') ?? undefined
    return NextResponse.json(await getReports({ status: status && isReportStatus(status) ? status : undefined, route_id }))
  } catch (error) {
    return serverError(error)
  }
}

export async function POST(request: Request) {
  try {
    let body: unknown
    try {
      body = await request.json()
    } catch {
      return fail('JSON inválido')
    }
    const parsed = parseNewReport(body)
    if (!parsed.ok) return fail(parsed.error)
    return NextResponse.json(await createReport(parsed.value), { status: 201 })
  } catch (error) {
    return serverError(error)
  }
}
