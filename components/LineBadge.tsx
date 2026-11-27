import type { Route } from '@/lib/types'

/** M1: número de línea + color de la combi. */
export default function LineBadge({ route, size = 'md' }: { route: Pick<Route, 'line_number' | 'name' | 'color'>; size?: 'sm' | 'md' }) {
  const label = route.line_number ?? route.name
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold text-white ${
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
      style={{ backgroundColor: route.color }}
    >
      <span className="h-2 w-2 rounded-full bg-white/80" aria-hidden />
      {label}
    </span>
  )
}

/** M1: chips de corredores, colores de la unidad y última salida. */
export function RouteChips({ route }: { route: Route }) {
  return (
    <div className="flex flex-wrap gap-1.5 text-xs">
      {route.corridors.map((c) => (
        <span key={c} className="rounded-full bg-arena px-2 py-0.5">
          {c}
        </span>
      ))}
      {route.vehicle_colors.length > 0 && (
        <span className="rounded-full border border-border px-2 py-0.5">Unidad: {route.vehicle_colors.join(' / ')}</span>
      )}
      {route.last_departure && (
        <span className="rounded-full bg-lago/10 px-2 py-0.5 text-lago">Última salida {route.last_departure}</span>
      )}
    </div>
  )
}
