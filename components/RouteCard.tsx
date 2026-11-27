import Link from 'next/link'
import { Clock, Wallet } from 'lucide-react'
import type { Route } from '@/lib/types'
import LineBadge, { RouteChips } from './LineBadge'
import { ROUTE_TYPE_LABELS } from './labels'

export default function RouteCard({ route }: { route: Route }) {
  return (
    <Link
      href={`/rutas/${route.id}`}
      className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <LineBadge route={route} />
        <span className="text-xs font-medium uppercase tracking-wide text-muted">{ROUTE_TYPE_LABELS[route.type]}</span>
      </div>
      <div>
        <h3 className="font-semibold">{route.name}</h3>
        <p className="text-sm text-muted">
          {route.origin} → {route.destination}
        </p>
      </div>
      <div className="flex gap-4 text-sm">
        <span className="flex items-center gap-1">
          <Wallet className="h-4 w-4 text-terracota" /> S/ {route.fare.toFixed(2)}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-4 w-4 text-lago" /> {route.duration_min} min
        </span>
      </div>
      <RouteChips route={route} />
    </Link>
  )
}
