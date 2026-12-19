// Adaptacao Lepps Conecta: banco no Supabase, schema felipelepefe.
// Variaveis na Vercel: SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.
const URL_BASE = process.env.SUPABASE_URL
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

export async function sb(path, options = {}) {
  if (!URL_BASE || !KEY) throw new Error('supabase env missing')
  const r = await fetch(`${URL_BASE}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Profile': 'felipelepefe',
      'Accept-Profile': 'felipelepefe',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
  const text = await r.text()
  const data = text ? JSON.parse(text) : null
  if (!r.ok) throw new Error(`supabase ${r.status}: ${text.slice(0, 200)}`)
  return data
}

export async function usuarioFelipe() {
  const rows = await sb('opengym_usuarios?nome=eq.Felipe&select=id,nome&limit=1')
  if (rows?.[0]) return rows[0]
  const created = await sb('opengym_usuarios', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ nome: 'Felipe' }),
  })
  return created[0]
}
