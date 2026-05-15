import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:3001/api'

export default function Auth() {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  if (localStorage.getItem('token')) navigate('/')

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function submit() {
    setError('')
    const url = tab === 'login' ? '/auth/login' : '/auth/register'
    const body = tab === 'login'
      ? { email: form.email, password: form.password }
      : { name: form.name, email: form.email, password: form.password }

    try {
      const res = await fetch(`${API}${url}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      navigate('/')
    } catch {
      setError('Connection failed. Is the server running?')
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">JobTrackr</div>
        <div className="auth-sub">track every application in one place</div>

        <div className="auth-tabs">
          <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Login</button>
          <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Register</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {tab === 'register' && (
            <input
              name="name" placeholder="your name" value={form.name}
              onChange={update} onKeyDown={e => e.key === 'Enter' && submit()}
              style={{ padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '14px', outline: 'none' }}
            />
          )}
          <input
            name="email" type="email" placeholder="email" value={form.email}
            onChange={update} onKeyDown={e => e.key === 'Enter' && submit()}
            style={{ padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '14px', outline: 'none' }}
          />
          <input
            name="password" type="password" placeholder="password" value={form.password}
            onChange={update} onKeyDown={e => e.key === 'Enter' && submit()}
            style={{ padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '14px', outline: 'none' }}
          />
          <button className="btn btn-primary" onClick={submit} style={{ marginTop: '4px' }}>
            {tab === 'login' ? 'Login' : 'Create Account'}
          </button>
          {error && <div className="form-error">{error}</div>}
        </div>
      </div>
    </div>
  )
}