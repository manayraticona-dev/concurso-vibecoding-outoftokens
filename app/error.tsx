'use client'

import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl bg-surface p-8 text-center shadow-sm">
      <AlertTriangle className="mx-auto h-10 w-10 text-danger" aria-hidden />
      <h1 className="text-2xl font-bold">Algo salió mal</h1>
      <p className="text-muted">No pudimos cargar esta sección. Revisa tu conexión e inténtalo otra vez.</p>
      <div className="flex justify-center gap-3">
        <button type="button" onClick={reset} className="rounded-lg bg-lago px-4 py-2 font-semibold text-white hover:bg-lago-dark">
          Reintentar
        </button>
        <Link href="/" className="rounded-lg border border-border px-4 py-2 font-semibold hover:bg-arena">
          Ir al inicio
        </Link>
      </div>
    </div>
  )
}
