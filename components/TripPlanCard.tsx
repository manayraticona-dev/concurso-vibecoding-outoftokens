import { ArrowRight, Clock, Repeat, Wallet } from 'lucide-react'
import type { Route, TripPlan } from '@/lib/types'
import LineBadge from './LineBadge'

/** M2: plan de viaje directo o con 1 transbordo, paso a paso. */
export default function TripPlanCard({ plan, routes }: { plan: TripPlan; routes: Route[] }) {
  return (
    <article className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            plan.kind === 'directo' ? 'bg-ok/15 text-ok' : 'bg-warn/15 text-warn'
          }`}
        >
          {plan.kind === 'directo' ? 'Directo' : 'Con 1 transbordo'}
        </span>
        <div className="flex gap-4 text-sm font-semibold">
          <span className="flex items-center gap-1">
            <Wallet className="h-4 w-4 text-terracota" /> S/ {plan.total_fare.toFixed(2)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4 text-lago" /> ~{plan.total_min} min
          </span>
        </div>
      </div>

      <ol className="space-y-2">
        {plan.legs.map((leg, i) => {
          const route = routes.find((r) => r.id === leg.route_id)
          return (
            <li key={`${leg.route_id}-${i}`} className="space-y-2">
              {i > 0 && plan.transfer_stop && (
                <p className="flex items-center gap-2 rounded-lg bg-arena px-3 py-2 text-sm">
                  <Repeat className="h-4 w-4 text-warn" />
                  Baja en <strong>{plan.transfer_stop}</strong> y espera ~{plan.transfer_wait_min} min
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {route ? <LineBadge route={route} size="sm" /> : <strong>{leg.line_label}</strong>}
                <span>{leg.from_stop}</span>
                <ArrowRight className="h-4 w-4 text-muted" />
                <span>{leg.to_stop}</span>
                <span className="text-muted">
                  · {leg.ride_min} min · S/ {leg.fare.toFixed(2)}
                </span>
              </div>
            </li>
          )
        })}
      </ol>
    </article>
  )
}
