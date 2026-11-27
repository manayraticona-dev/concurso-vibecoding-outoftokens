const REPO = 'https://github.com/manayraticona-dev/concurso-vibecoding-outoftokens'

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          <strong className="text-foreground">PunoWave</strong> · Equipo <strong>Out of Tokens</strong> · LA COPA SISTEMAS 2026
        </p>
        <p className="flex gap-4">
          <a className="underline hover:text-lago" href={`${REPO}/blob/main/IA.md`} target="_blank" rel="noreferrer">
            Uso de IA
          </a>
          <a className="underline hover:text-lago" href={REPO} target="_blank" rel="noreferrer">
            Repositorio
          </a>
        </p>
      </div>
      <p className="pb-4 text-center text-xs text-muted">
        Horarios y tiempos referenciales: no hay GPS en las unidades. Datos de rutas aproximados.
      </p>
    </footer>
  )
}
