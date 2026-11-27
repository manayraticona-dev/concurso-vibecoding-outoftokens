'use client'

import { Mic, MicOff } from 'lucide-react'
import { useVoice } from './useVoice'

/** M6: botón flotante de micrófono. Se oculta si el navegador no soporta voz. */
export default function VoiceButton({ onText, hint = 'Di: “de Salcedo a Plaza de Armas”' }: { onText: (text: string) => void; hint?: string }) {
  const { supported, listening, listen, stop } = useVoice(onText)
  if (!supported) return null

  return (
    <button
      type="button"
      onClick={listening ? stop : listen}
      title={hint}
      aria-label={listening ? 'Detener micrófono' : 'Buscar por voz'}
      className={`fixed bottom-5 right-5 z-[1000] flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition ${
        listening ? 'animate-pulse bg-danger' : 'bg-terracota hover:bg-terracota-dark'
      }`}
    >
      {listening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
    </button>
  )
}
