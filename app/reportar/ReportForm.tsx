'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { AlertTriangle, CheckCircle2, Loader2, MapPin, Navigation, Send } from 'lucide-react'
import Map from '@/components/Map'
import type { Report, ReportType, Route } from '@/lib/types'

const PUNO_CENTER: [number, number] = [-15.8402, -70.0283]

const REPORT_OPTIONS: { value: ReportType; label: string; hint: string }[] = [
  { value: 'trafico', label: 'Tráfico', hint: 'Congestión o demora' },
  { value: 'lleno', label: 'Combi llena', hint: 'No hay espacio' },
  { value: 'tarifa', label: 'Tarifa', hint: 'Cobro abusivo o variable' },
  { value: 'accidente', label: 'Accidente', hint: 'Choque o incidente' },
  { value: 'bloqueo', label: 'Bloqueo', hint: 'Calle o ruta cerrada' },
  { value: 'ultima_unidad', label: 'Última unidad', hint: 'La vi pasar ahora' },
]

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export default function ReportForm() {
  const searchParams = useSearchParams()
  const preselectedRoute = searchParams.get('route_id') ?? ''

  const [routes, setRoutes] = useState<Route[]>([])
  const [type, setType] = useState<ReportType>('trafico')
  const [description, setDescription] = useState('')
  const [routeId, setRouteId] = useState(preselectedRoute)
  const [lat, setLat] = useState(String(PUNO_CENTER[0]))
  const [lng, setLng] = useState(String(PUNO_CENTER[1]))
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState<Report | null>(null)

  useEffect(() => {
    let active = true
    fetch('/api/routes', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('No se pudieron cargar las rutas')
        return res.json() as Promise<Route[]>
      })
      .then((data) => {
        if (active && Array.isArray(data)) setRoutes(data)
      })
      .catch(() => {
        if (active) setRoutes([])
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (preselectedRoute && routes.some((route) => route.id === preselectedRoute)) {
      setRouteId(preselectedRoute)
    }
  }, [preselectedRoute, routes])

  const position = useMemo<[number, number]>(() => {
    const parsedLat = Number(lat)
    const parsedLng = Number(lng)
    if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng)) return [parsedLat, parsedLng]
    return PUNO_CENTER
  }, [lat, lng])

  const mapRoutes = useMemo(
    () => (routeId ? routes.filter((route) => route.id === routeId) : routes.filter((route) => route.type === 'urbano')),
    [routeId, routes],
  )

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError('Tu navegador no permite geolocalización. Puedes marcar el punto en el mapa.')
      return
    }
    setLocating(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      (geoPosition) => {
        setLat(geoPosition.coords.latitude.toFixed(6))
        setLng(geoPosition.coords.longitude.toFixed(6))
        setLocating(false)
      },
      (geoError) => {
        setLocating(false)
        setError(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'No diste permiso de ubicación. Puedes marcar el punto en el mapa o escribir las coordenadas.'
            : 'No pudimos obtener tu ubicación. Marca el punto en el mapa o usa el centro de Puno.',
        )
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess(null)

    const cleanDescription = description.trim()
    const parsedLat = Number(lat)
    const parsedLng = Number(lng)

    if (!cleanDescription) {
      setError('Escribe una descripción breve de lo que viste.')
      return
    }
    if (cleanDescription.length > 300) {
      setError('La descripción debe tener como máximo 300 caracteres.')
      return
    }
    if (!lat.trim() || !Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      setError('La latitud no es válida. Marca el punto en el mapa o escríbela.')
      return
    }
    if (!lng.trim() || !Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
      setError('La longitud no es válida. Marca el punto en el mapa o escríbela.')
      return
    }

    setSubmitting(true)
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          description: cleanDescription,
          lat: parsedLat,
          lng: parsedLng,
          route_id: routeId || null,
        }),
      })
      const data = (await response.json().catch(() => ({}))) as Report | { error?: string }
      if (!response.ok) {
        const apiError = typeof data === 'object' && data && 'error' in data ? data.error : null
        throw new Error(apiError || 'No se pudo enviar el reporte')
      }
      setSuccess(data as Report)
      setDescription('')
    } catch (submitError) {
      setError(messageOf(submitError, 'No se pudo enviar el reporte. Inténtalo de nuevo.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-ok" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-semibold">Reporte enviado</h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Gracias por avisar. Tu reporte queda como <strong>pendiente</strong> hasta que el equipo lo revise.
            </p>
            <p className="mt-3 rounded-lg bg-arena px-3 py-2 text-sm text-foreground">{success.description}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/"
                className="rounded-lg bg-lago px-4 py-2 text-sm font-semibold text-white hover:bg-lago-dark"
              >
                Ir al inicio
              </Link>
              <button
                type="button"
                onClick={() => setSuccess(null)}
                className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground hover:bg-arena"
              >
                Enviar otro reporte
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <fieldset>
        <legend className="text-sm font-semibold text-foreground">Tipo de reporte</legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {REPORT_OPTIONS.map((option) => {
            const selected = type === option.value
            return (
              <label
                key={option.value}
                className={`cursor-pointer rounded-xl border p-3 transition ${
                  selected
                    ? 'border-lago bg-arena ring-1 ring-lago'
                    : 'border-border bg-surface hover:border-lago/40 hover:bg-arena/60'
                }`}
              >
                <input
                  type="radio"
                  name="type"
                  value={option.value}
                  checked={selected}
                  onChange={() => setType(option.value)}
                  className="sr-only"
                />
                <span className="block text-sm font-semibold text-foreground">{option.label}</span>
                <span className="mt-0.5 block text-xs text-muted">{option.hint}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="description" className="text-sm font-semibold text-foreground">
          ¿Qué viste?
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={300}
          rows={4}
          required
          placeholder="Ej. La Línea 18 pasa llena por el mercado y no se detiene."
          className="mt-2 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-lago focus:outline-none focus:ring-2 focus:ring-lago/20"
        />
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>Entre 1 y 300 caracteres.</span>
          <span>{description.length}/300</span>
        </div>
      </div>

      <div>
        <label htmlFor="route" className="text-sm font-semibold text-foreground">
          Ruta relacionada <span className="font-normal text-muted">(opcional)</span>
        </label>
        <select
          id="route"
          value={routeId}
          onChange={(event) => setRouteId(event.target.value)}
          className="mt-2 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-lago focus:outline-none focus:ring-2 focus:ring-lago/20"
        >
          <option value="">Sin ruta específica</option>
          {routes.map((route) => (
            <option key={route.id} value={route.id}>
              {route.line_number ? `${route.line_number} · ` : ''}
              {route.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">Ubicación</span>
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="inline-flex items-center gap-2 rounded-lg border border-lago bg-surface px-3 py-1.5 text-sm font-semibold text-lago hover:bg-arena disabled:cursor-not-allowed disabled:opacity-60"
          >
            {locating ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Navigation className="h-4 w-4" aria-hidden="true" />}
            {locating ? 'Ubicando…' : 'Usar mi ubicación'}
          </button>
        </div>
        <p className="mt-1 text-xs text-muted">
          Toca el mapa para ajustar el punto o escribe las coordenadas. Sin GPS en vehículos: solo ubicamos
          el lugar del reporte.
        </p>
        <div className="mt-3">
          <Map
            routes={mapRoutes}
            center={position}
            zoom={14}
            height={256}
            picked={position}
            onMapClick={(picked) => {
              setLat(picked[0].toFixed(6))
              setLng(picked[1].toFixed(6))
            }}
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="lat" className="text-xs font-semibold text-muted">
              Latitud
            </label>
            <input
              id="lat"
              type="number"
              step="any"
              min={-90}
              max={90}
              value={lat}
              onChange={(event) => setLat(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-lago focus:outline-none focus:ring-2 focus:ring-lago/20"
            />
          </div>
          <div>
            <label htmlFor="lng" className="text-xs font-semibold text-muted">
              Longitud
            </label>
            <input
              id="lng"
              type="number"
              step="any"
              min={-180}
              max={180}
              value={lng}
              onChange={(event) => setLng(event.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-lago focus:outline-none focus:ring-2 focus:ring-lago/20"
            />
          </div>
        </div>
        <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Punto actual: {position[0].toFixed(5)}, {position[1].toFixed(5)}
        </p>
      </div>

      {error ? (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-terracota px-4 py-3 text-sm font-semibold text-white hover:bg-terracota-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
        {submitting ? 'Enviando…' : 'Enviar reporte'}
      </button>
    </form>
  )
}
