import crypto from 'node:crypto'
import { sb } from './_supabase.js'

const SECRET = () => process.env.SUPABASE_SERVICE_ROLE_KEY || 'dev'

export function hashSenha(senha) {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(senha, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function confereSenha(senha, guardado) {
  if (!guardado?.includes(':')) return false
  const [salt, hash] = guardado.split(':')
  const teste = crypto.scryptSync(senha, salt, 64).toString('hex')
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(teste))
}

export function sessaoCookie(userId) {
  const exp = Date.now() + 30 * 24 * 3600 * 1000
  const payload = `${userId}.${exp}`
  const sig = crypto.createHmac('sha256', SECRET()).update(payload).digest('hex')
  return `gym_session=${payload}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 24 * 3600}`
}

export async function usuarioDaSessao(req) {
  const cookie = req.headers.cookie || ''
  const m = cookie.match(/gym_session=([^;]+)/)
  if (!m) return null
  const [userId, exp, sig] = decodeURIComponent(m[1]).split('.')
  if (!userId || Number(exp) < Date.now()) return null
  const esperado = crypto.createHmac('sha256', SECRET()).update(`${userId}.${exp}`).digest('hex')
  if (sig !== esperado) return null
  const rows = await sb(`opengym_usuarios?id=eq.${userId}&select=id,nome,email&limit=1`)
  return rows?.[0] || null
}

export const corpo = req => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {})
