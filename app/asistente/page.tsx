import type { Metadata } from 'next'
import AsistenteClient from './AsistenteClient'

export const metadata: Metadata = {
  title: 'Oye Chaski · Asistente de PunoWave',
  description: 'Pregunta cómo llegar, cuánto cuesta o qué líneas siguen operando en Puno. Chat y voz.',
}

export default function AsistentePage() {
  return <AsistenteClient />
}
