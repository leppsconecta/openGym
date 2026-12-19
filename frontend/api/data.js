import { sb } from './_supabase.js'
import { usuarioDaSessao } from './_auth.js'

export default async function handler(req, res) {
  try {
    const u = await usuarioDaSessao(req)
    if (!u) return res.status(401).json({ error: 'not signed in' })
    if (req.method === 'GET') {
      const rows = await sb(
        `opengym_estado?usuario_id=eq.${u.id}&chave=eq.principal&select=dados,atualizado_em&limit=1`,
      )
      if (!rows?.[0]) return res.status(200).json({ state: null, rev: 0 })
      return res.status(200).json({
        state: rows[0].dados,
        rev: Date.parse(rows[0].atualizado_em),
      })
    }
    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
      const state = body?.state ?? body
      const rows = await sb('opengym_estado?on_conflict=usuario_id,chave', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({
          usuario_id: u.id,
          chave: 'principal',
          dados: state,
          atualizado_em: new Date().toISOString(),
        }),
      })
      return res.status(200).json({ rev: Date.parse(rows[0].atualizado_em) })
    }
    res.status(405).json({ error: 'method not allowed' })
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) })
  }
}
