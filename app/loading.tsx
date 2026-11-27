export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted" role="status" aria-live="polite">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-arena border-t-lago" aria-hidden />
      <p className="text-sm">Cargando rutas de Puno…</p>
    </div>
  )
}
