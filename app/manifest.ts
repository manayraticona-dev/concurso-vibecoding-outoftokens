import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PunoWave — Transporte en Puno',
    short_name: 'PunoWave',
    description:
      'Rutas, transbordos, reportes ciudadanos y copiloto de voz para el transporte en la región Puno.',
    start_url: '/',
    display: 'standalone',
    background_color: '#faf6ef',
    theme_color: '#0e5a8a',
    lang: 'es-PE',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
    ],
  }
}
