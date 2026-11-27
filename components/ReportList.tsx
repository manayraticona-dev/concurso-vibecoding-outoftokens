'use client'

import { useEffect, useState } from 'react'
import { ThumbsUp } from 'lucide-react'
import type { Report } from '@/lib/types'
import { REPORT_LABELS, timeAgo } from './labels'

export default function ReportList({ initial, limit = 5 }: { initial: Report[]; limit?: number }) {
  const [reports, setReports] = useState(initial.slice(0, limit))
  const [confirmed, setConfirmed] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => setNow(new Date()), [])

  async function confirm(id: string) {
    setBusy(id)
    setError(null)
    try {
      const res = await fetch(`/api/reports/${id}/confirm`, { method: 'POST' })
      if (!res.ok) throw new Error()
      const updated: Report = await res.json()
      setReports((list) => list.map((r) => (r.id === id ? updated : r)))
      setConfirmed((s) => new Set(s).add(id))
    } catch {
      setError('No se pudo registrar tu confirmación. Inténtalo otra vez.')
    } finally {
      setBusy(null)
    }
  }

  if (reports.length === 0) {
    return <p className="rounded-xl bg-arena p-4 text-sm text-muted">Sin reportes recientes. ¡Buen viaje!</p>
  }

  return (
    <div className="space-y-2">
      {error && <p className="rounded-lg bg-danger/10 p-2 text-sm text-danger">{error}</p>}
      <ul className="space-y-2">
        {reports.map((r) => (
          <li key={r.id} className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface p-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {REPORT_LABELS[r.type]}
                {r.status === 'atendido' && <span className="ml-2 text-xs font-normal text-ok">✓ atendido</span>}
              </p>
              <p className="text-sm">{r.description}</p>
              <p className="text-xs text-muted">
                {now ? timeAgo(r.created_at, now) : ''} · 👥 {r.confirmations}
              </p>
            </div>
            <button
              type="button"
              disabled={busy === r.id || confirmed.has(r.id)}
              onClick={() => confirm(r.id)}
              className="flex shrink-0 items-center gap-1 rounded-lg border border-lago px-2.5 py-1.5 text-xs font-semibold text-lago hover:bg-lago hover:text-white disabled:opacity-50"
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              {confirmed.has(r.id) ? 'Confirmado' : 'Yo también lo veo'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
