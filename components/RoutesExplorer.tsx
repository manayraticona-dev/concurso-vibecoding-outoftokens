'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import type { Route, RouteType } from '@/lib/types'
import { normalize } from '@/lib/routing'
import RouteCard from './RouteCard'
import { ROUTE_TYPE_LABELS } from './labels'

const FILTERS: (RouteType | 'todas')[] = ['todas', 'urbano', 'interprovincial', 'turistico']

export default function RoutesExplorer({ routes }: { routes: Route[] }) {
  const [type, setType] = useState<RouteType | 'todas'>('todas')
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const nq = normalize(q)
    return routes.filter((r) => {
      if (type !== 'todas' && r.type !== type) return false
      if (!nq) return true
      const haystack = normalize([r.name, r.line_number ?? '', r.origin, r.destination, ...r.corridors].join(' '))
      return haystack.includes(nq)
    })
  }, [routes, type, q])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setType(f)}
              aria-pressed={type === f}
              className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                type === f ? 'bg-lago text-white' : 'border border-border bg-surface hover:bg-arena'
              }`}
            >
              {f === 'todas' ? 'Todas' : ROUTE_TYPE_LABELS[f]}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 md:w-80">
          <Search className="h-4 w-4 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar línea, lugar o avenida…"
            className="w-full bg-transparent outline-none"
            aria-label="Buscar rutas"
          />
        </label>
      </div>

      <p className="text-sm text-muted">{filtered.length} ruta(s)</p>

      {filtered.length === 0 ? (
        <p className="rounded-xl bg-arena p-6 text-center text-sm">No hay rutas que coincidan con tu búsqueda.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <RouteCard key={r.id} route={r} />
          ))}
        </div>
      )}
    </div>
  )
}
