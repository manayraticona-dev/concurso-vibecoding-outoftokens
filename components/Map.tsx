'use client'

import dynamic from 'next/dynamic'
import type { MapProps } from './MapClient'

// Leaflet usa `window`: se carga solo en el navegador (ssr:false dentro de un Client Component).
const MapClient = dynamic(() => import('./MapClient'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[300px] items-center justify-center rounded-xl bg-arena text-sm text-muted">
      Cargando mapa…
    </div>
  ),
})

export type { MapProps }

export default function Map(props: MapProps) {
  return <MapClient {...props} />
}
