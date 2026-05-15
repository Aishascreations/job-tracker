import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

export default function Applications() {
  const [apps, setApps] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [view, setView] = useState('table')
  const navigate = useNavigate()

  useEffect(() => { loadApps() }, [search, status])

  async function loadApps() {
    try {
      let url = `${API}/applications?`
      if (search) url += `search=${encodeURIComponent(search)}&`
      if (status) url += `status=${status}`
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token()}` },
      })
      const data = await res.json()
      setApps(data)
    } catch {}
  }

  async function deleteApp(id) {
    if (!confirm('Delete this application?')) return
    await fetch(`${API}/applications/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token()}` },
    })
    loadApps()
  }

  const statuses = ['applied', 'interview', 'offer', 'rejected']
  const kanbanCols = statuses.map(s => ({
    status: s,
    apps: apps.filter(a => a.status === s),
  }))

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Applications ({apps.length})</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn btn-sm ${view === 'table' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setView('table')}
          >Table</button>
          <button
            className={`btn btn-sm ${view === 'kanban' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setView('kanban')}
          >Kanban</button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/applications/add')}>
            + Add
          </button>
        </div>
      </div>

      <div className="filter-bar" style={{ marginBottom: '1.5rem' }}>
        <input
          placeholder="search company or role..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">all statuses</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {view === 'table' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Role</th>
                <th>Status</th>
                <th>Location</th>
                <th>Salary</th>
                <th>Applied</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {apps.length === 0 ? (
                <tr><td colSpan={7} className="table-empty">No applications yet — add your first one!</td></tr>
              ) : apps.map(app => (
                <tr key={app.id}>
                  <td style={{ fontWeight: 600 }}>{app.company}</td>
                  <td>{app.role}</td>
                  <td><span className={`badge badge-${app.status}`}>{app.status}</span></td>
                  <td style={{ color: 'var(--text3)' }}>{app.location || '—'}</td>
                  <td style={{ color: 'var(--text3)' }}>{app.salary || '—'}</td>
                  <td style={{ color: 'var(--text3)' }}>
                    {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/applications/edit/${app.id}`)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteApp(app.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === 'kanban' && (
        <div className="kanban">
          {kanbanCols.map(col => (
            <div className="kanban-col" key={col.status}>
              <div className="kanban-col-header">
                <span>{col.status}</span>
                <span style={{ background: 'var(--border)', borderRadius: '99px', padding: '1px 8px', fontSize: '11px' }}>
                  {col.apps.length}
                </span>
              </div>
              {col.apps.length === 0 && (
                <div style={{ fontSize: '13px', color: 'var(--text3)', textAlign: 'center', padding: '1rem' }}>
                  none yet
                </div>
              )}
              {col.apps.map(app => (
                <div key={app.id} className="kanban-card" onClick={() => navigate(`/applications/edit/${app.id}`)}>
                  <div className="kanban-card-company">{app.company}</div>
                  <div className="kanban-card-role">{app.role}</div>
                  <div className="kanban-card-meta">
                    {app.location && <span>{app.location} · </span>}
                    {app.applied_at && new Date(app.applied_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}