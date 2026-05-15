import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

const emptyForm = {
  company: '', role: '', status: 'applied', location: '',
  salary: '', url: '', notes: '', follow_up: '', applied_at: '',
}

export default function AddApplication() {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function save() {
    setError('')
    if (!form.company || !form.role) {
      setError('Company and role are required')
      return
    }
    try {
      const res = await fetch(`${API}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      navigate('/applications')
    } catch { setError('Failed to save. Is the server running?') }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Add Application</h1>
      </div>

      <div className="form-wrap">
        <div className="form-row">
          <div className="form-group">
            <label>Company *</label>
            <input name="company" placeholder="e.g. Google" value={form.company} onChange={update} />
          </div>
          <div className="form-group">
            <label>Role *</label>
            <input name="role" placeholder="e.g. Frontend Developer" value={form.role} onChange={update} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={form.status} onChange={update}>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="offer">Offer</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="form-group">
            <label>Location</label>
            <input name="location" placeholder="e.g. Remote, London" value={form.location} onChange={update} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Salary</label>
            <input name="salary" placeholder="e.g. £45,000" value={form.salary} onChange={update} />
          </div>
          <div className="form-group">
            <label>Job URL</label>
            <input name="url" placeholder="https://..." value={form.url} onChange={update} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Date Applied</label>
            <input name="applied_at" type="date" value={form.applied_at} onChange={update} />
          </div>
          <div className="form-group">
            <label>Follow Up Date</label>
            <input name="follow_up" type="date" value={form.follow_up} onChange={update} />
          </div>
        </div>

        <div className="form-group">
          <label>Notes</label>
          <textarea name="notes" placeholder="anything to remember about this application..." value={form.notes} onChange={update} />
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="form-actions">
          <button className="btn btn-primary" onClick={save}>Save Application</button>
          <button className="btn btn-secondary" onClick={() => navigate('/applications')}>Cancel</button>
        </div>
      </div>
    </div>
  )
}