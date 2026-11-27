import type { Metadata } from 'next'
import { Suspense } from 'react'
import ReportForm from './ReportForm'

export const metadata: Metadata = {
  title: 'Reportar incidencia · PunoWave',
  description: 'Reporta tráfico, combis llenas, tarifas, bloqueos o la última unidad del transporte en Puno.',
}

export default function ReportarPage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Reportar incidencia</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Tu reporte ayuda a otros pasajeros. No hay GPS en las combis: la información se basa en lo que
          ves y reportas. El equipo revisa los reportes desde el panel de administración.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted shadow-sm">
            Cargando formulario…
          </div>
        }
      >
        <ReportForm />
      </Suspense>
    </div>
  )
}
