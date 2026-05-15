import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

const STATUS_COLORS = {
  applied: '#0070f3',
  interview: '#f0a500',
  offer: '#28a745',
  rejected: '#d73a49',
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    loadStats()
    loadRecent()
  }, [])

  async function loadStats() {
    try {
      const res = await fetch(`${API}/applications/meta/stats`, {
        headers: { Authorization: `Bearer ${token()}` },
      })
      const data = await res.json()
      setStats(data)
    } catch {}
  }

  async function loadRecent() {
    try {
      const res = await fetch(`${API}/applications`, {
        headers: { Authorization: `Bearer ${token()}` },
      })
      const data = await res.json()
      setRecent(data.slice(0, 5))
    } catch {}
  }

  const chartData = stats ? [
    { name: 'Applied', value: parseInt(stats.applied) || 0 },
    { name: 'Interview', value: parseInt(stats.interview) || 0 },
    { name: 'Offer', value: parseInt(stats.offer) || 0 },
    { name: 'Rejected', value: parseInt(stats.rejected) || 0 },
  ] : []

  const responseRate = stats && parseInt(stats.total) > 0
    ? Math.round(((parseInt(stats.interview) + parseInt(stats.offer)) / parseInt(stats.total)) * 100)
    : 0

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <button className="btn btn-primary" onClick={() => navigate('/applications/add')}>
          + Add Application
        </button>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        {[
          { label: 'Total Applied', value: stats?.total || 0, sub: 'all time' },
          { label: 'Interviews', value: stats?.interview || 0, sub: 'landed' },
          { label: 'Offers', value: stats?.offer || 0, sub: 'received' },
          { label: 'Response Rate', value: `${responseRate}%`, sub: 'interview + offer' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Chart + Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>

        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '15px' }}>Applications by Status</div>
          {chartData.every(d => d.value === 0) ? (
            <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '2rem', fontSize: '14px' }}>
              No data yet — add your first application
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barSize={32}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ border: '1px solid var(--border)', borderRadius: '8px', fontSize: '13px' }}
                  cursor={{ fill: 'var(--bg2)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={Object.values(STATUS_COLORS)[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '15px' }}>Recent Applications</div>
          {recent.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text3)', padding: '2rem', fontSize: '14px' }}>
              No applications yet
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recent.map(app => (
                <div key={app.id}
                  onClick={() => navigate(`/applications/edit/${app.id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)',
                    cursor: 'pointer', transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg2)'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff'}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{app.company}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text3)' }}>{app.role}</div>
                  </div>
                  <span className={`badge badge-${app.status}`}>{app.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}