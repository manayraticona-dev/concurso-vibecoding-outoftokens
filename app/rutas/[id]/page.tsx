import type { Metadata } from 'next'
import Link from 'next/link'
import { AlertTriangle, ArrowLeft, Clock, Wallet } from 'lucide-react'
import Map from '@/components/Map'
import LineBadge, { RouteChips } from '@/components/LineBadge'
import { ROUTE_TYPE_LABELS } from '@/components/labels'
import { getRouteDetail } from '@/lib/data'

export const dynamic = 'force-dynamic'

type Params = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params
  const detail = await getRouteDetail(id).catch(() => null)
  return { title: detail ? `${detail.route.name} — PunoWave` : 'Ruta no encontrada — PunoWave' }
}

export default async function RutaDetallePage({ params }: Params) {
  const { id } = await params
  const detail = await getRouteDetail(id).catch(() => null)

  if (!detail) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-xl bg-surface p-8 text-center">
        <h1 className="text-2xl font-bold">Ruta no encontrada</h1>
        <p className="text-muted">Puede que el enlace esté mal escrito o que la ruta ya no exista.</p>
        <Link href="/rutas" className="inline-block rounded-lg bg-lago px-4 py-2 font-semibold text-white">
          Ver todas las rutas
        </Link>
      </div>
    )
  }

  const { route, stops, schedules } = detail
  const ordered = [...stops].sort((a, b) => a.order - b.order)
  const center = route.polyline[Math.floor(route.polyline.length / 2)] ?? [-15.84, -70.02]
  const zoom = route.type === 'urbano' ? 14 : route.type === 'turistico' ? 12 : 10

  return (
    <div className="space-y-6">
      <Link href="/rutas" className="inline-flex items-center gap-1 text-sm text-lago underline">
        <ArrowLeft className="h-4 w-4" /> Todas las rutas
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <LineBadge route={route} />
          <span className="text-xs font-medium uppercase tracking-wide text-muted">{ROUTE_TYPE_LABELS[route.type]}</span>
        </div>
        <h1 className="text-3xl font-bold">{route.name}</h1>
        <p className="text-muted">
          {route.origin} → {route.destination}
        </p>
        <p>{route.description}</p>
        <RouteChips route={route} />
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="flex items-center gap-1 text-sm text-muted">
            <Wallet className="h-4 w-4" /> Tarifa
          </p>
          <p className="text-2xl font-bold text-terracota">S/ {route.fare.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="flex items-center gap-1 text-sm text-muted">
            <Clock className="h-4 w-4" /> Duración
          </p>
          <p className="text-2xl font-bold text-lago">{route.duration_min} min</p>
        </div>
        <Link
          href={`/reportar?route_id=${route.id}`}
          className="flex items-center justify-center gap-2 rounded-xl bg-terracota p-4 font-semibold text-white hover:bg-terracota-dark"
        >
          <AlertTriangle className="h-5 w-5" /> Reportar un problema
        </Link>
      </div>

      <Map routes={[route]} stops={ordered} center={center} zoom={zoom} height={380} />

      <div className="grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-bold">Paraderos ({ordered.length})</h2>
          {ordered.length === 0 ? (
            <p className="text-sm text-muted">Sin paraderos registrados.</p>
          ) : (
            <ol className="space-y-2 border-l-4 pl-4" style={{ borderColor: route.color }}>
              {ordered.map((s) => (
                <li key={s.id}>
                  <p className="font-medium">
                    {s.name} {s.is_lit_safe && <span title="Paradero iluminado">💡</span>}
                  </p>
                  {s.alt_tip && (
                    <p className="text-sm text-ok">
                      🚶 {s.alt_walk_blocks ? `${s.alt_walk_blocks} cuadra(s): ` : ''}
                      {s.alt_tip}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
        <section>
          <h2 className="mb-3 text-xl font-bold">Horarios referenciales</h2>
          {route.first_departure && route.last_departure && (
            <p className="mb-2 text-sm">
              Primera salida <strong>{route.first_departure}</strong> · Última salida <strong>{route.last_departure}</strong>
            </p>
          )}
          {schedules.length === 0 ? (
            <p className="text-sm text-muted">Sin horarios registrados.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {schedules.map((h) => (
                <li key={h.id} className="rounded-lg bg-arena px-3 py-1.5 text-sm">
                  <strong>{h.departure}</strong> <span className="text-muted">({h.days})</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-muted">Sin GPS en las unidades: los horarios son referenciales.</p>
        </section>
      </div>
    </div>
  )
}
