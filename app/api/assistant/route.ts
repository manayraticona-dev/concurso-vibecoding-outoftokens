import { NextResponse } from 'next/server'
import { fail, serverError } from '@/lib/api-utils'
import { answer } from '@/lib/assistant'
import { getTransportData } from '@/lib/data'

export const dynamic = 'force-dynamic'

// POST /api/assistant  body { message } (1–500 caracteres) → { reply }
export async function POST(request: Request) {
  try {
    let body: { message?: unknown }
    try {
      body = await request.json()
    } catch {
      return fail('JSON inválido')
    }
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    if (message.length < 1 || message.length > 500) return fail('El mensaje debe tener entre 1 y 500 caracteres')

    const data = await getTransportData()
    return NextResponse.json({ reply: await answer(message, data) })
  } catch (error) {
    return serverError(error)
  }
}
