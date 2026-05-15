import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

const field = {
  width: '100%',
  padding: '9px 12px',
  border: '1px solid #e4e8ed',
  borderRadius: '8px',
  fontSize: '14px',
  color: '#0d1117',
  background: '#fff',
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
}

const label = {
  display: 'block',
  fontSize: '12px',
  fontWeight: '600',
  color: '#444d56',
  marginBottom: '5px',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

export default function EditApplication() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => { loadApp() }, [])

  async function loadApp() {
    try {
      const res = await fetch(`${API}/applications/${id}`, {
        headers: { Authorization: `Bearer ${token()}` },
      })
      const data = await res.json()
      setForm({
        company: data.company || '',
        role: data.role || '',
        status: data.status || 'applied',
        location: data.location || '',
        salary: data.salary || '',
        url: data.url || '',
        notes: data.notes || '',
        follow_up: data.follow_up ? data.follow_up.split('T')[0] : '',
        applied_at: data.applied_at ? data.applied_at.split('T')[0] : '',
      })
    } catch { navigate('/applications') }
  }

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function save() {
    setError('')
    if (!form.company || !form.role) { setError('Company and role are required'); return }
    try {
      const res = await fetch(`${API}/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      navigate('/applications')
    } catch { setError('Failed to save.') }
  }

  async function deleteApp() {
    if (!confirm('Delete this application?')) return
    await fetch(`${API}/applications/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token()}` },
    })
    navigate('/applications')
  }

  if (!form) return <div style={{ padding: '2rem', color: '#8b949e' }}>Loading...</div>

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Edit Application</h1>
        <button className="btn btn-danger" onClick={deleteApp}>Delete</button>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e4e8ed', borderRadius: '12px', padding: '2rem', maxWidth: '800px' }}>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={label}>Company *</label>
            <input name="company" value={form.company} onChange={update} style={field} />
          </div>
          <div>
            <label style={label}>Role *</label>
            <input name="role" value={form.role} onChange={update} style={field} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={label}>Status</label>
            <select name="status" value={form.status} onChange={update} style={field}>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="offer">Offer</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label style={label}>Location</label>
            <input name="location" value={form.location} onChange={update} style={field} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={label}>Salary</label>
            <input name="salary" value={form.salary} onChange={update} style={field} />
          </div>
          <div>
            <label style={label}>Job URL</label>
            <input name="url" value={form.url} onChange={update} style={field} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={label}>Date Applied</label>
            <input name="applied_at" type="date" value={form.applied_at} onChange={update} style={field} />
          </div>
          <div>
            <label style={label}>Follow Up Date</label>
            <input name="follow_up" type="date" value={form.follow_up} onChange={update} style={field} />
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={label}>Notes</label>
          <textarea name="notes" value={form.notes} onChange={update} style={{ ...field, minHeight: '80px', resize: 'vertical' }} />
        </div>

        {error && <div style={{ fontSize: '13px', color: '#d73a49', marginBottom: '12px' }}>{error}</div>}

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-primary" onClick={save}>Save Changes</button>
          <button className="btn btn-secondary" onClick={() => navigate('/applications')}>Cancel</button>
        </div>
      </div>
    </div>
  )
}