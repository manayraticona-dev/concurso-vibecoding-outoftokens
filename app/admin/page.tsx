import type { Metadata } from 'next'
import AdminClient from './AdminClient'

export const metadata: Metadata = {
  title: 'Panel de administración · PunoWave',
  description: 'Modera los reportes ciudadanos del transporte en Puno.',
}

export default function AdminPage() {
  return <AdminClient />
}
