'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { AlertTriangle, Loader2, LogOut, RefreshCw, ShieldCheck } from 'lucide-react'
import type { Report, ReportStatus, ReportType } from '@/lib/types'
import { timeAgo } from '@/components/labels'

const PASSWORD_KEY = 'punowave_admin_password'

const STATUSES: ReportStatus[] = ['pendiente', 'atendido', 'descartado']
const TYPES: ReportType[] = ['trafico', 'lleno', 'tarifa', 'accidente', 'bloqueo', 'ultima_unidad']

const STATUS_LABEL: Record<ReportStatus, string> = {
  pendiente: 'Pendiente',
  atendido: 'Atendido',
  descartado: 'Descartado',
}

const TYPE_LABEL: Record<ReportType, string> = {
  trafico: 'Tráfico',
  lleno: 'Unidad llena',
  tarifa: 'Tarifa',
  accidente: 'Accidente',
  bloqueo: 'Bloqueo',
  ultima_unidad: 'Última unidad',
}

const STATUS_STYLE: Record<ReportStatus, string> = {
  pendiente: 'border-warn/30 bg-warn/10 text-warn',
  atendido: 'border-ok/30 bg-ok/10 text-ok',
  descartado: 'border-border bg-arena text-muted',
}

function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}

async function fetchReports(status: 'todos' | ReportStatus): Promise<Report[]> {
  const query = status === 'todos' ? '' : `?status=${status}`
  const response = await fetch(`/api/reports${query}`, { cache: 'no-store' })
  const data = (await response.json().catch(() => ({}))) as Report[] | { error?: string }
  if (!response.ok) {
    const apiError = typeof data === 'object' && data && !Array.isArray(data) && 'error' in data ? data.error : null
    throw new Error(apiError || 'No se pudieron cargar los reportes')
  }
  return Array.isArray(data) ? data : []
}

export default function AdminClient() {
  const [password, setPassword] = useState('')
  const [authed, setAuthed] = useState(false)
  const [reports, setReports] = useState<Report[]>([])
  const [statusFilter, setStatusFilter] = useState<'todos' | ReportStatus>('todos')
  const [typeFilter, setTypeFilter] = useState<'todos' | ReportType>('todos')
  const [loading, setLoading] = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    let saved: string | null = null
    try {
      saved = sessionStorage.getItem(PASSWORD_KEY)
    } catch {
      saved = null
    }
    if (saved) {
      setPassword(saved)
      setAuthed(true)
    }
  }, [])

  useEffect(() => {
    if (!authed) return
    let active = true
    setLoading(true)
    setError('')
    fetchReports(statusFilter)
      .then((data) => {
        if (active) setReports(data)
      })
      .catch((loadError) => {
        if (active) setError(messageOf(loadError, 'No se pudieron cargar los reportes.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [authed, statusFilter, reloadToken])

  const visibleReports = useMemo(
    () => reports.filter((report) => typeFilter === 'todos' || report.type === typeFilter),
    [reports, typeFilter],
  )

  const pendingCount = reports.filter((report) => report.status === 'pendiente').length

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanPassword = password.trim()
    if (!cleanPassword) {
      setError('Ingresa la clave de administrador.')
      return
    }
    try {
      sessionStorage.setItem(PASSWORD_KEY, cleanPassword)
    } catch {
      // sessionStorage puede estar bloqueado; la clave sigue en memoria.
    }
    setError('')
    setAuthed(true)
  }

  function logout() {
    try {
      sessionStorage.removeItem(PASSWORD_KEY)
    } catch {
      // sin sessionStorage no hay nada que limpiar
    }
    setAuthed(false)
    setPassword('')
    setReports([])
    setError('')
  }

  async function changeStatus(id: string, status: ReportStatus) {
    setUpdating(id)
    setError('')
    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({ status }),
      })
      const data = (await response.json().catch(() => ({}))) as Report | { error?: string }
      if (response.status === 401) {
        logout()
        throw new Error('Clave incorrecta o sesión expirada. Vuelve a ingresar.')
      }
      if (!response.ok) {
        const apiError = typeof data === 'object' && data && 'error' in data ? data.error : null
        throw new Error(apiError || 'No se pudo actualizar el reporte')
      }
      setReports((list) => list.map((report) => (report.id === id ? (data as Report) : report)))
    } catch (updateError) {
      setError(messageOf(updateError, 'No se pudo actualizar el reporte.'))
    } finally {
      setUpdating(null)
    }
  }

  if (!authed) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="flex items-center gap-2 text-lago">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          <h1 className="text-2xl font-bold">Panel de administración</h1>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted">
          Ingresa la clave del equipo para moderar los reportes. La clave se valida en el servidor y no está
          escrita en el código.
        </p>
        <form onSubmit={login} className="mt-5 space-y-3">
          <div>
            <label htmlFor="admin-password" className="text-sm font-semibold text-foreground">
              Clave de administrador
            </label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-lago focus:outline-none focus:ring-2 focus:ring-lago/20"
              placeholder="••••••••"
            />
          </div>
          {error ? (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}
          <button
            type="submit"
            className="w-full rounded-lg bg-lago px-4 py-2.5 text-sm font-semibold text-white hover:bg-lago-dark"
          >
            Entrar
          </button>
        </form>
        <p className="mt-4 text-xs text-muted">
          La clave se guarda solo en esta pestaña (sessionStorage). Si falla, se borra automáticamente.
        </p>
      </section>
    )
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel de administración</h1>
          <p className="mt-1 text-sm text-muted">
            {reports.length} reporte(s) cargado(s) · {pendingCount} pendiente(s)
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setReloadToken((value) => value + 1)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold text-foreground hover:bg-arena disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Actualizar
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold text-danger hover:bg-danger/10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Salir
          </button>
        </div>
      </header>

      <section className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2">
        <div>
          <label htmlFor="status-filter" className="text-xs font-semibold uppercase tracking-wide text-muted">
            Estado
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as 'todos' | ReportStatus)}
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-lago focus:outline-none focus:ring-2 focus:ring-lago/20"
          >
            <option value="todos">Todos</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="type-filter" className="text-xs font-semibold uppercase tracking-wide text-muted">
            Tipo
          </label>
          <select
            id="type-filter"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as 'todos' | ReportType)}
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus:border-lago focus:outline-none focus:ring-2 focus:ring-lago/20"
          >
            <option value="todos">Todos</option>
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {TYPE_LABEL[type]}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error ? (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-border bg-surface p-8 text-sm text-muted">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          Cargando reportes…
        </div>
      ) : visibleReports.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-8 text-center">
          <p className="text-sm text-muted">No hay reportes con estos filtros.</p>
          <Link href="/reportar" className="mt-3 inline-block text-sm font-semibold text-lago underline">
            Crear un reporte
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {visibleReports.map((report) => (
            <li key={report.id} className="rounded-xl border border-border bg-surface p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[report.status]}`}>
                    {STATUS_LABEL[report.status]}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">{TYPE_LABEL[report.type]}</span>
                </div>
                <span className="text-xs text-muted">
                  {timeAgo(report.created_at)} · {report.confirmations} confirmación(es)
                </span>
              </div>

              <p className="mt-2 text-sm leading-6 text-foreground">{report.description}</p>
              <p className="mt-1 text-xs text-muted">
                Ruta: {report.route_id ?? 'sin ruta específica'} · {report.lat.toFixed(5)}, {report.lng.toFixed(5)}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => void changeStatus(report.id, status)}
                    disabled={updating === report.id || report.status === status}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      report.status === status
                        ? 'border-lago bg-lago text-white'
                        : 'border-border bg-surface text-foreground hover:bg-arena'
                    }`}
                  >
                    {updating === report.id && report.status !== status ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : null}
                    {STATUS_LABEL[status]}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
