'use client'

import { Moon } from 'lucide-react'
import type { NightRadar as NightRadarData } from '@/lib/types'

/** M5: líneas que siguen operando y paraderos iluminados cercanos (horarios referenciales, sin GPS). */
export default function NightRadar({ radar }: { radar: NightRadarData }) {
  const operating = radar.items.filter((i) => i.operating)
  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
        <Moon className="h-5 w-5 text-lago" /> Radar nocturno
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-muted">Líneas aún operando</h3>
          {operating.length === 0 ? (
            <p className="text-sm text-danger">Ninguna línea urbana opera a esta hora según los horarios referenciales.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {operating.map((i) => (
                <li key={i.route_id} className="flex justify-between gap-2">
                  <span className="font-medium">{i.line_label}</span>
                  <span className={i.minutes_left <= 30 ? 'font-semibold text-danger' : 'text-muted'}>
                    última {i.last_departure} · quedan {i.minutes_left} min
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold text-muted">Paraderos iluminados 💡</h3>
          {radar.safe_stops.length === 0 ? (
            <p className="text-sm text-muted">Sin paraderos iluminados registrados.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {radar.safe_stops.map((s) => (
                <li key={s.id}>{s.name}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
