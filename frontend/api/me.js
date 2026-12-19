import { usuarioDaSessao } from './_auth.js'

export default async function handler(req, res) {
  try {
    const u = await usuarioDaSessao(req)
    if (!u) return res.status(401).json({ error: 'not signed in' })
    res.status(200).json({ user: { id: u.id, name: u.nome } })
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) })
  }
}
