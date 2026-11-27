import Link from 'next/link'
import { MapPinOff } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl bg-surface p-8 text-center shadow-sm">
      <MapPinOff className="mx-auto h-10 w-10 text-terracota" aria-hidden />
      <h1 className="text-2xl font-bold">Esta parada no existe</h1>
      <p className="text-muted">La página que buscas no está en ninguna ruta. Vuelve al inicio o revisa las rutas disponibles.</p>
      <div className="flex justify-center gap-3">
        <Link href="/" className="rounded-lg bg-lago px-4 py-2 font-semibold text-white hover:bg-lago-dark">
          Ir al inicio
        </Link>
        <Link href="/rutas" className="rounded-lg border border-border px-4 py-2 font-semibold hover:bg-arena">
          Ver rutas
        </Link>
      </div>
    </div>
  )
}
