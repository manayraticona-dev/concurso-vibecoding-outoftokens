'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRightLeft, Footprints, Moon, Search, Sun } from 'lucide-react'
import type { CongestionInfo, NightRadar as NightRadarData, SavingsTip, TransportData, TripPlan } from '@/lib/types'
import { listPlaces, normalize, planTrip } from '@/lib/routing'
import { allMinutesSaved, getAllCongestion, getNightRadar, isNightMode } from '@/lib/heuristics'
import Map from './Map'
import NightRadar from './NightRadar'
import ReportList from './ReportList'
import RouteCard from './RouteCard'
import TripPlanCard from './TripPlanCard'
import VoiceButton from './VoiceButton'

export default function HomeClient({ data }: { data: TransportData }) {
  const places = useMemo(() => listPlaces(data), [data])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [plans, setPlans] = useState<TripPlan[] | null>(null)
  const [voiceMsg, setVoiceMsg] = useState<string | null>(null)

  // Datos que dependen de la hora: se calculan en el navegador para evitar desajustes de hidratación.
  const [congestion, setCongestion] = useState<CongestionInfo[]>([])
  const [tips, setTips] = useState<SavingsTip[]>([])
  const [radar, setRadar] = useState<NightRadarData | null>(null)
  const [night, setNight] = useState(false)

  useEffect(() => {
    const now = new Date()
    setCongestion(getAllCongestion(data, now))
    setTips(allMinutesSaved(data, now).slice(0, 3))
    setRadar(getNightRadar(now, null, data))
    setNight(isNightMode(now))
  }, [data])

  useEffect(() => {
    document.documentElement.dataset.night = String(night)
    return () => {
      delete document.documentElement.dataset.night
    }
  }, [night])

  function search(origin = from, destination = to) {
    setPlans(planTrip(origin, destination, data))
  }

  // M6: "de Salcedo a Plaza de Armas" → busca el viaje
  function onVoice(text: string) {
    const m = normalize(text).match(/(?:de|desde)\s+(.+?)\s+(?:a|al|hasta|hacia)\s+(.+)/)
    const find = (q: string) => places.find((p) => normalize(p).includes(q) || q.includes(normalize(p)))
    const o = m ? find(m[1]) : undefined
    const d = m ? find(m[2]) : undefined
    if (o && d) {
      setFrom(o)
      setTo(d)
      setVoiceMsg(`Buscando: ${o} → ${d}`)
      search(o, d)
    } else {
      setVoiceMsg(`No entendí “${text}”. Prueba: “de Salcedo a Plaza de Armas”.`)
    }
  }

  const planRouteIds = plans?.flatMap((p) => p.legs.map((l) => l.route_id)) ?? []
  const featured = data.routes.filter((r) => r.type === 'urbano').slice(0, 3)
  const recent = [...data.reports]
    .filter((r) => r.status !== 'descartado')
    .sort((a, b) => b.created_at.localeCompare(a.created_at))

  return (
    <div className="space-y-8">
      {/* Hero + buscador */}
      <section className="rounded-2xl bg-gradient-to-br from-lago to-lago-dark p-6 text-white shadow-md md:p-8">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">Surfea la ola del transporte en Puno</h1>
            <p className="mt-2 text-white/85">Qué línea tomar, dónde transbordar, cuánto pagar y qué está pasando en la vía.</p>
          </div>
          <button
            type="button"
            onClick={() => setNight((v) => !v)}
            className="flex shrink-0 items-center gap-1 rounded-lg bg-white/15 px-3 py-2 text-sm hover:bg-white/25"
            aria-pressed={night}
          >
            {night ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {night ? 'Modo día' : 'Modo noche'}
          </button>
        </div>

        <form
          className="grid gap-2 md:grid-cols-[1fr_auto_1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault()
            search()
          }}
        >
          <select
            aria-label="Origen"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="rounded-lg px-3 py-3 text-foreground"
            style={{ background: 'var(--surface)' }}
            required
          >
            <option value="">¿Desde dónde?</option>
            {places.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label="Invertir origen y destino"
            className="flex items-center justify-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-sm hover:bg-white/25 md:py-0"
            onClick={() => {
              setFrom(to)
              setTo(from)
            }}
          >
            <ArrowRightLeft className="h-5 w-5 rotate-90 md:rotate-0" />
            <span className="md:hidden">Invertir</span>
          </button>
          <select
            aria-label="Destino"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-lg px-3 py-3 text-foreground"
            style={{ background: 'var(--surface)' }}
            required
          >
            <option value="">¿A dónde vas?</option>
            {places.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <button type="submit" className="flex items-center justify-center gap-2 rounded-lg bg-terracota px-5 py-3 font-semibold hover:bg-terracota-dark">
            <Search className="h-5 w-5" /> Buscar
          </button>
        </form>
        {voiceMsg && <p className="mt-2 text-sm text-white/85">🎙️ {voiceMsg}</p>}
      </section>

      {/* Resultados del buscador (M2) */}
      {plans && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Cómo llegar</h2>
          {plans.length === 0 ? (
            <p className="rounded-xl bg-arena p-4 text-sm">
              No encontramos una ruta directa ni con un transbordo entre <strong>{from}</strong> y <strong>{to}</strong>. Prueba con un
              paradero cercano o pregúntale al{' '}
              <Link href="/asistente" className="font-semibold text-lago underline">
                asistente
              </Link>
              .
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {plans.map((p, i) => (
                <TripPlanCard key={i} plan={p} routes={data.routes} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Mapa + calor (M3) */}
      <section className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-bold">Mapa de rutas</h2>
          <p className="text-xs text-muted">Círculos: congestión estimada (🟢 baja · 🟠 media · 🔴 alta) · 💡 paradero iluminado</p>
        </div>
        <Map
          routes={data.routes.filter((r) => r.type === 'urbano')}
          stops={data.stops.filter((s) => data.routes.find((r) => r.id === s.route_id)?.type === 'urbano')}
          reports={recent.filter((r) => r.status === 'pendiente')}
          bottlenecks={data.bottlenecks}
          congestion={congestion}
          highlightRouteIds={planRouteIds}
          height={440}
        />
      </section>

      {/* Ahorro (M4) */}
      {tips.length > 0 && (
        <section className="space-y-2">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Footprints className="h-5 w-5 text-terracota" /> Camina un poco, ahorra tiempo
          </h2>
          <ul className="grid gap-2 md:grid-cols-3">
            {tips.map((t) => (
              <li key={t.stop_id} className="rounded-xl border border-ok/30 bg-ok/10 p-3 text-sm">
                <span className="mb-1 inline-block rounded-full bg-ok px-2 py-0.5 text-xs font-bold text-white">
                  Te ahorras {t.minutes_saved} min
                </span>
                <p>{t.message}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Radar nocturno (M5) */}
      {night && radar && <NightRadar radar={radar} />}

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <section className="space-y-3">
          <div className="flex items-end justify-between">
            <h2 className="text-xl font-bold">Líneas urbanas</h2>
            <Link href="/rutas" className="text-sm font-semibold text-lago underline">
              Ver todas las rutas
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {featured.map((r) => (
              <RouteCard key={r.id} route={r} />
            ))}
          </div>
        </section>
        <section className="space-y-3">
          <div className="flex items-end justify-between">
            <h2 className="text-xl font-bold">Reportes recientes</h2>
            <Link href="/reportar" className="text-sm font-semibold text-terracota underline">
              Reportar
            </Link>
          </div>
          <ReportList initial={recent} limit={5} />
        </section>
      </div>

      <VoiceButton onText={onVoice} />
    </div>
  )
}
