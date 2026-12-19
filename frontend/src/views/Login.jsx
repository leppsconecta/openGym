import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import BrandLogo from '../components/BrandLogo.jsx'
import LanguageChip from '../components/LanguageChip.jsx'
import { Button } from '../components/ui.jsx'

// Tela inicial limpa (Lepps Conecta): só login, e-mail e senha fixos no front.
const EMAIL = 'felipelepefe@gmail.com'
const SENHA_HASH = 'e4bc17650a38debf283c80993c96683caf9f35b536e3f1cd1869d311baaafea5'

async function resumo(texto) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto))
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}

export default function Login() {
  const { setGuest } = useStore()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  const enviar = async e => {
    e.preventDefault()
    const mail = email.trim().toLowerCase()
    if (mail !== EMAIL || (await resumo(`${mail}:${senha}`)) !== SENHA_HASH) {
      return setErro('E-mail ou senha incorretos.')
    }
    localStorage.setItem('gym_local_email', mail)
    setGuest(true)
    useUI.getState().toast('Bem-vindo de volta, Felipe!')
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
        <input className="input" type="password" name="password" autoComplete="current-password"
          placeholder="Sua senha" value={senha} onChange={e => setSenha(e.target.value)} required />
        {erro && <div className="card small" role="alert" style={{ color: 'var(--red)' }}>{erro}</div>}
        <Button type="submit" variant="primary">Entrar</Button>
      </form>
    </div>
  )
}
