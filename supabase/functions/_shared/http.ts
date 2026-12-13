import { createClient } from 'npm:@supabase/supabase-js@2'

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

// Client mit vollen Rechten – nur hier auf dem Server, nie im Browser.
// Neue Projekte: SUPABASE_SECRET_KEYS (JSON), ältere: SUPABASE_SERVICE_ROLE_KEY.
function secretKey() {
  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
    const k = keys.default || Object.values(keys)[0]
    if (typeof k === 'string' && k) return k
  } catch {}
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!legacy) throw new Error('Kein Server-Schlüssel verfügbar')
  return legacy
}

export const serviceClient = () =>
  createClient(Deno.env.get('SUPABASE_URL')!, secretKey(), { auth: { persistSession: false } })
