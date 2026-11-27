'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, Loader2, Mic, MicOff, Send, User, Volume2, VolumeX } from 'lucide-react'
import { useVoice } from '@/components/useVoice'

interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTIONS = [
  '¿Cómo llego de Salcedo a Alto Puno?',
  '¿Cuánto cuesta ir a Juliaca?',
  '¿Qué líneas siguen operando de noche?',
  '¿Cómo voy a Sillustani?',
]

const WELCOME =
  '¡Hola! Soy Chaski, tu copiloto de PunoWave. Pregúntame cómo llegar, cuánto cuesta, qué línea tomar o qué combis siguen de noche. Sin GPS: uso horarios referenciales, reportes y las calles de Puno.'

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

export default function AsistenteClient() {
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, role: 'assistant', content: WELCOME }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [voiceReady, setVoiceReady] = useState(false)
  const nextId = useRef(1)
  const bottomRef = useRef<HTMLDivElement | null>(null)

  const { supported, listening, listen, stop, speak } = useVoice((text) => {
    setInput(text)
  })

  useEffect(() => {
    setVoiceReady(true)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, loading])

  function addMessage(role: ChatMessage['role'], content: string) {
    setMessages((current) => [...current, { id: nextId.current++, role, content }])
  }

  async function sendMessage(text?: string) {
    const cleanMessage = (text ?? input).trim()
    if (!cleanMessage || loading) return
    if (cleanMessage.length > 500) {
      setError('El mensaje debe tener como máximo 500 caracteres.')
      return
    }

    addMessage('user', cleanMessage)
    setInput('')
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: cleanMessage }),
      })
      const data = (await response.json().catch(() => ({}))) as { reply?: string; error?: string }
      if (!response.ok) throw new Error(data.error || 'El asistente no pudo responder')
      const reply = typeof data.reply === 'string' && data.reply.trim() ? data.reply.trim() : 'No pude responder esta vez. Intenta de nuevo.'
      addMessage('assistant', reply)
      if (autoSpeak) speak(reply)
    } catch (sendError) {
      setError(messageOf(sendError, 'No se pudo contactar al asistente. Inténtalo de nuevo.'))
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage()
  }

  function toggleMic() {
    if (listening) {
      stop()
      return
    }
    try {
      listen()
    } catch {
      setError('No se pudo iniciar el micrófono. Revisa el permiso del navegador o usa el chat escrito.')
    }
  }

  function stopVoice() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-4 lg:grid-cols-[1fr_260px]">
      <section className="flex min-h-[70vh] flex-col rounded-2xl border border-border bg-surface shadow-sm">
        <header className="flex items-start justify-between gap-3 border-b border-border p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lago text-white">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-bold">Oye Chaski</h1>
              <p className="text-xs text-muted">Copiloto de voz · PunoWave</p>
            </div>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setAutoSpeak((value) => !value)}
              aria-pressed={autoSpeak}
              title={autoSpeak ? 'No leer respuestas en voz alta' : 'Leer respuestas en voz alta'}
              className="rounded-lg border border-border p-2 text-muted hover:bg-arena"
            >
              {autoSpeak ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={stopVoice}
              title="Detener voz"
              className="rounded-lg border border-border px-2.5 py-2 text-xs font-semibold text-muted hover:bg-arena"
            >
              Detener
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start gap-2 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  message.role === 'user' ? 'bg-terracota text-white' : 'bg-arena text-lago'
                }`}
              >
                {message.role === 'user' ? <User className="h-4 w-4" aria-hidden="true" /> : <Bot className="h-4 w-4" aria-hidden="true" />}
              </span>
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-6 ${
                  message.role === 'user'
                    ? 'rounded-tr-sm bg-terracota text-white'
                    : 'rounded-tl-sm border border-border bg-arena/70 text-foreground'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                {message.role === 'assistant' ? (
                  <button
                    type="button"
                    onClick={() => speak(message.content)}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-lago underline"
                  >
                    <Volume2 className="h-3 w-3" aria-hidden="true" />
                    Escuchar
                  </button>
                ) : null}
              </div>
            </div>
          ))}
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Chaski está pensando…
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>

        {error ? (
          <p role="alert" className="mx-4 mb-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="border-t border-border p-3">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <label htmlFor="assistant-message" className="sr-only">
                Escribe tu pregunta
              </label>
              <textarea
                id="assistant-message"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    void sendMessage()
                  }
                }}
                rows={2}
                maxLength={500}
                placeholder="Ej. ¿Cómo llego de Salcedo a Alto Puno?"
                className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-lago focus:outline-none focus:ring-2 focus:ring-lago/20"
              />
              <div className="mt-1 flex justify-between text-xs text-muted">
                <span>{listening ? 'Escuchando… habla claro y espera.' : 'Enter envía · Shift+Enter salto de línea'}</span>
                <span>{input.length}/500</span>
              </div>
            </div>

            {voiceReady && supported ? (
              <button
                type="button"
                onClick={toggleMic}
                title={listening ? 'Detener micrófono' : 'Dictar pregunta'}
                aria-label={listening ? 'Detener micrófono' : 'Dictar pregunta'}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${
                  listening ? 'animate-pulse bg-danger' : 'bg-lago hover:bg-lago-dark'
                }`}
              >
                {listening ? <MicOff className="h-5 w-5" aria-hidden="true" /> : <Mic className="h-5 w-5" aria-hidden="true" />}
              </button>
            ) : null}

            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Enviar mensaje"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-terracota text-white hover:bg-terracota-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
          {voiceReady && !supported ? (
            <p className="mt-2 text-xs text-muted">
              Tu navegador no soporta dictado por voz; usa el chat escrito. En Chrome/Edge con HTTPS sí funciona.
            </p>
          ) : null}
        </form>
      </section>

      <aside className="space-y-3">
        <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <h2 className="text-sm font-bold">Prueba rápida</h2>
          <div className="mt-2 flex flex-col gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => void sendMessage(suggestion)}
                disabled={loading}
                className="rounded-lg border border-border bg-arena/60 px-3 py-2 text-left text-sm text-foreground hover:border-lago/40 hover:bg-arena disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-4 text-sm text-muted shadow-sm">
          <h2 className="text-sm font-bold text-foreground">Cómo funciona</h2>
          <p className="mt-2">
            Chaski responde con los datos de rutas, horarios referenciales y reportes de pasajeros. No hay GPS en
            las combis: si no sabe algo, te sugiere reportar o revisar el mapa.
          </p>
          <p className="mt-2 text-xs">
            El micrófono usa la Web Speech API del navegador; requiere HTTPS o localhost y permiso de micrófono.
          </p>
        </section>
      </aside>
    </div>
  )
}
