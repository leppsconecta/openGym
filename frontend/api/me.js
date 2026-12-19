import { usuarioFelipe } from './_supabase.js'

export default async function handler(req, res) {
  try {
    const u = await usuarioFelipe()
    res.status(200).json({ user: { id: u.id, name: u.nome } })
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) })
  }
}
