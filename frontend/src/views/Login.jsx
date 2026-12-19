import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import BrandLogo from '../components/BrandLogo.jsx'
import LanguageChip from '../components/LanguageChip.jsx'
import { Button } from '../components/ui.jsx'

// Tela inicial limpa (Lepps Conecta): login comum com e-mail e senha,
// guardado só neste navegador, sem banco de dados.
const CHAVE = 'gym_local_users'

async function resumo(texto) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export default function Login() {
  const { setGuest } = useStore()
  const [criando, setCriando] = useState(false)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  const enviar = async e => {
    e.preventDefault()
    setErro('')
    const mail = email.trim().toLowerCase()
    if (!mail.includes('@')) return setErro('Informe um e-mail válido.')
    if (senha.length < 6) return setErro('A senha precisa de pelo menos 6 caracteres.')
    const usuarios = JSON.parse(localStorage.getItem(CHAVE) || '{}')
    const hash = await resumo(`${mail}:${senha}`)
    if (criando) {
      if (usuarios[mail]) return setErro('Esse e-mail já tem conta. Faça login.')
      usuarios[mail] = hash
      localStorage.setItem(CHAVE, JSON.stringify(usuarios))
    } else if (usuarios[mail] !== hash) {
      return setErro('E-mail ou senha incorretos. Se ainda não tem conta, crie uma.')
    }
    localStorage.setItem('gym_local_email', mail)
    setGuest(true)
    useUI.getState().toast(criando ? 'Conta criada. Bem-vindo!' : 'Bem-vindo de volta!')
  }

  return (
    <div
      className="narrow"
      style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '78vh', textAlign: 'center' }}
    >
      <LanguageChip />
      <h1 style={{ margin: '0 0 10px', display: 'flex', justifyContent: 'center' }}>
        <BrandLogo size={36} />
      </h1>
      <div className="muted" style={{ marginBottom: 30 }}>
        Seus treinos. Seus pesos. Seu perfil.
      </div>
      <form onSubmit={enviar} style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'start' }}>
        <input className="input" type="email" name="email" autoComplete="email" placeholder="Seu e-mail"
          value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="input" type="password" name="password"
          autoComplete={criando ? 'new-password' : 'current-password'} placeholder="Sua senha"
          value={senha} onChange={e => setSenha(e.target.value)} required />
        {erro && <div className="card small" role="alert" style={{ color: 'var(--red)' }}>{erro}</div>}
        <Button type="submit" variant="primary">{criando ? 'Criar conta' : 'Entrar'}</Button>
      </form>
      <div style={{ height: 14 }} />
      <Button variant="ghost" className="dim" onClick={() => { setCriando(!criando); setErro('') }}>
        {criando ? 'Já tenho conta' : 'Criar conta nova'}
      </Button>
      <Button variant="ghost" className="dim" onClick={() => setGuest(true)}>
        Continuar sem conta
      </Button>
    </div>
  )
}
