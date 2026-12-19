import { sb } from '../_supabase.js'
import { confereSenha, sessaoCookie, corpo } from '../_auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  try {
    const { name, email, password } = corpo(req)
    const mail = String(email || name || '').trim().toLowerCase()
    const rows = await sb(
      `opengym_usuarios?email=eq.${encodeURIComponent(mail)}&select=id,nome,senha_hash&limit=1`,
    )
    const u = rows?.[0]
    if (!u || !confereSenha(password || '', u.senha_hash)) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' })
    }
    res.setHeader('Set-Cookie', sessaoCookie(u.id))
    res.status(200).json({ user: { id: u.id, name: u.nome } })
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) })
  }
}
