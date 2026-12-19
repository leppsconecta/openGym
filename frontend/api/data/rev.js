import { sb, usuarioFelipe } from '../_supabase.js'

export default async function handler(req, res) {
  try {
    const u = await usuarioFelipe()
    const rows = await sb(
      `opengym_estado?usuario_id=eq.${u.id}&chave=eq.principal&select=atualizado_em&limit=1`,
    )
    res.status(200).json({ rev: rows?.[0] ? Date.parse(rows[0].atualizado_em) : 0 })
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) })
  }
}
