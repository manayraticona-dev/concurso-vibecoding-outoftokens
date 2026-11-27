'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, Waves, X } from 'lucide-react'

const NAV = [
  { href: '/', label: 'Inicio' },
  { href: '/rutas', label: 'Rutas' },
  { href: '/reportar', label: 'Reportar' },
  { href: '/asistente', label: 'Asistente' },
  { href: '/admin', label: 'Admin' },
]

export default function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-lago" onClick={() => setOpen(false)}>
          <Waves className="h-6 w-6 text-terracota" aria-hidden />
          PunoWave
        </Link>

        <nav className="hidden gap-1 md:flex" aria-label="Principal">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(item.href) ? 'bg-lago text-white' : 'text-foreground hover:bg-arena'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="rounded-lg p-2 hover:bg-arena md:hidden"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-border bg-surface px-4 pb-3 md:hidden" aria-label="Principal móvil">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block rounded-lg px-3 py-3 text-base font-medium ${
                isActive(item.href) ? 'bg-lago text-white' : 'hover:bg-arena'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
