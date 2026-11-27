'use client'

import 'leaflet/dist/leaflet.css'
import { Circle, CircleMarker, MapContainer, Polyline, Popup, TileLayer, Tooltip, useMapEvents } from 'react-leaflet'
import type { Bottleneck, CongestionInfo, LatLng, Report, Route, Stop } from '@/lib/types'
import { REPORT_LABELS } from './labels'

export interface MapProps {
  routes: Route[]
  stops?: Stop[]
  reports?: Report[]
  bottlenecks?: Bottleneck[]
  congestion?: CongestionInfo[]
  center?: LatLng
  zoom?: number
  height?: number | string
  highlightRouteIds?: string[]
  /** Punto elegido (ej. ubicación de un reporte). */
  picked?: LatLng | null
  /** Clic en el mapa → [lat, lng] (ej. para elegir ubicación en /reportar). */
  onMapClick?: (pos: LatLng) => void
}

const DEFAULT_CENTER: LatLng = [-15.84, -70.02]
const HEAT_COLOR = { bajo: '#16a34a', medio: '#f59e0b', alto: '#dc2626' } as const

function ClickHandler({ onMapClick }: { onMapClick?: (pos: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onMapClick?.([e.latlng.lat, e.latlng.lng])
    },
  })
  return null
}

export default function MapClient({
  routes,
  stops = [],
  reports = [],
  bottlenecks = [],
  congestion = [],
  center = DEFAULT_CENTER,
  zoom = 14,
  height = 420,
  highlightRouteIds,
  picked,
  onMapClick,
}: MapProps) {
  const highlighted = (id: string) => !highlightRouteIds || highlightRouteIds.length === 0 || highlightRouteIds.includes(id)

  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom style={{ height, width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onMapClick={onMapClick} />

      {/* M3: capa de calor de cuellos de botella (hora punta + reportes, sin GPS) */}
      {bottlenecks.map((b) => {
        const info = congestion.find((c) => c.bottleneck_id === b.id)
        const level = info?.level ?? b.base_level
        return (
          <Circle
            key={b.id}
            center={[b.lat, b.lng]}
            radius={b.radius_m}
            pathOptions={{ color: HEAT_COLOR[level], fillColor: HEAT_COLOR[level], fillOpacity: 0.25, weight: 1 }}
          >
            <Tooltip>
              {b.name}: congestión {level}
              {info?.active_reports ? ` · ${info.active_reports} reporte(s)` : ''}
            </Tooltip>
          </Circle>
        )
      })}

      {routes.map((r) =>
        r.polyline.length > 1 ? (
          <Polyline
            key={r.id}
            positions={r.polyline}
            pathOptions={{ color: r.color, weight: highlighted(r.id) ? 5 : 2, opacity: highlighted(r.id) ? 0.9 : 0.25 }}
          >
            <Tooltip sticky>
              {r.line_number ? `${r.line_number} · ` : ''}
              {r.name} — S/ {r.fare.toFixed(2)}
            </Tooltip>
          </Polyline>
        ) : null,
      )}

      {stops.map((s) => (
        <CircleMarker
          key={s.id}
          center={[s.lat, s.lng]}
          radius={5}
          pathOptions={{ color: '#0e5a8a', fillColor: s.is_lit_safe ? '#facc15' : '#ffffff', fillOpacity: 1, weight: 2 }}
        >
          <Popup>
            <strong>{s.name}</strong>
            {s.is_lit_safe && <div>💡 Paradero iluminado</div>}
            {s.alt_tip && <div>{s.alt_tip}</div>}
          </Popup>
        </CircleMarker>
      ))}

      {reports.map((rep) => (
        <CircleMarker
          key={rep.id}
          center={[rep.lat, rep.lng]}
          radius={8}
          pathOptions={{ color: '#b91c1c', fillColor: '#ef4444', fillOpacity: 0.8, weight: 2 }}
        >
          <Popup>
            <strong>{REPORT_LABELS[rep.type]}</strong>
            <div>{rep.description}</div>
            <div>👥 {rep.confirmations} confirmaciones</div>
          </Popup>
        </CircleMarker>
      ))}

      {picked && (
        <CircleMarker center={picked} radius={10} pathOptions={{ color: '#c2410c', fillColor: '#c2410c', fillOpacity: 0.6 }}>
          <Tooltip permanent>Ubicación elegida</Tooltip>
        </CircleMarker>
      )}
    </MapContainer>
  )
}
