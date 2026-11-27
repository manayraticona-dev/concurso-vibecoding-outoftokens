// Cliente de Supabase SOLO PARA SERVIDOR (service role). Importar únicamente desde app/api o lib/data.ts.
// La service role key nunca debe tener prefijo NEXT_PUBLIC_ ni llegar al navegador.
import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

export const supabaseServer: SupabaseClient | null =
  url && serviceKey ? createClient(url, serviceKey, { auth: { persistSession: false } }) : null
