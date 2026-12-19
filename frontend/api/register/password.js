import { sb } from '../_supabase.js'
import { hashSenha, sessaoCookie, corpo } from '../_auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  try {
    const { name, email, password } = corpo(req)
    const mail = String(email || name || '').trim().toLowerCase()
    if (!mail.includes('@')) return res.status(400).json({ error: 'Informe um e-mail válido.' })
    if (!password || password.length < 6) return res.status(400).json({ error: 'A senha precisa de pelo menos 6 caracteres.' })
    const existe = await sb(`opengym_usuarios?email=eq.${encodeURIComponent(mail)}&select=id&limit=1`)
    if (existe?.[0]) return res.status(409).json({ error: 'Esse e-mail já tem conta. Faça login.' })
    const nome = mail.split('@')[0]
    const rows = await sb('opengym_usuarios', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ nome, email: mail, senha_hash: hashSenha(password) }),
    })
    res.setHeader('Set-Cookie', sessaoCookie(rows[0].id))
    res.status(200).json({ user: { id: rows[0].id, name: rows[0].nome } })
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) })
  }
}
