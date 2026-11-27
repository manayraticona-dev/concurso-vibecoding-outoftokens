import type { Metadata } from 'next'
import RoutesExplorer from '@/components/RoutesExplorer'
import { getRoutes } from '@/lib/data'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Rutas — PunoWave' }

export default async function RutasPage() {
  try {
    const routes = await getRoutes()
    return (
      <div className="space-y-4">
        <header>
          <h1 className="text-3xl font-bold">Rutas de transporte</h1>
          <p className="text-muted">Líneas urbanas, interprovinciales y turísticas de la región Puno.</p>
        </header>
        <RoutesExplorer routes={routes} />
      </div>
    )
  } catch {
    return <p className="rounded-xl bg-danger/10 p-6 text-danger">No pudimos cargar las rutas. Inténtalo de nuevo.</p>
  }
}
