import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import BrandLogo from '../components/BrandLogo.jsx'
import LanguageChip from '../components/LanguageChip.jsx'
import { Button } from '../components/ui.jsx'
import { askAddDeviceData } from '../sheets.jsx'

// Tela inicial limpa (Lepps Conecta): só e-mail e senha.
export default function Login() {
  const { setUser, adoptProfile, setGuest } = useStore()
  const [criando, setCriando] = useState(false)
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const enviar = async e => {
    e.preventDefault()
    setErro('')
    setOcupado(true)
    try {
      const r = await fetch(criando ? '/api/register/password' : '/api/login/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: senha }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(data.error || 'Não foi possível entrar.')
      setUser(data.user, { adopt: true })
      await adoptProfile(askAddDeviceData)
      useUI.getState().toast(criando ? 'Conta criada. Bem-vindo!' : `Bem-vindo de volta, ${data.user.name}`)
    } catch (err) {
      setErro(err.message)
    } finally {
      setOcupado(false)
    }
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
        <input
          className="input"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Seu e-mail"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className="input"
          type="password"
          name="password"
          autoComplete={criando ? 'new-password' : 'current-password'}
          placeholder="Sua senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
          required
        />
        {erro && (
          <div className="card small" role="alert" style={{ color: 'var(--red)' }}>
            {erro}
          </div>
        )}
        <Button type="submit" variant="primary" disabled={ocupado}>
          {ocupado ? 'Aguarde…' : criando ? 'Criar conta' : 'Entrar'}
        </Button>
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
