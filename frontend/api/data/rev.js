import { sb } from '../_supabase.js'
import { usuarioDaSessao } from '../_auth.js'

export default async function handler(req, res) {
  try {
    const u = await usuarioDaSessao(req)
    if (!u) return res.status(401).json({ error: 'not signed in' })
    const rows = await sb(
      `opengym_estado?usuario_id=eq.${u.id}&chave=eq.principal&select=atualizado_em&limit=1`,
    )
    res.status(200).json({ rev: rows?.[0] ? Date.parse(rows[0].atualizado_em) : 0 })
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) })
  }
}
