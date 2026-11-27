import HomeClient from '@/components/HomeClient'
import { getTransportData } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function Home() {
  try {
    const data = await getTransportData()
    return <HomeClient data={data} />
  } catch {
    return (
      <p className="rounded-xl bg-danger/10 p-6 text-danger">
        No pudimos cargar los datos de transporte. Recarga la página en unos segundos.
      </p>
    )
  }
}
