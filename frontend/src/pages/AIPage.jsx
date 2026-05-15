import { useState } from 'react'

const API = 'http://localhost:3001/api'
const token = () => localStorage.getItem('token')

export default function AIPage() {
  const [form, setForm] = useState({ company: '', role: '', notes: '' })
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function generate() {
    if (!form.company || !form.role) {
      setError('Company and role are required')
      return
    }
    setError('')
    setResult('')
    setLoading(true)
    try {
      const res = await fetch(`${API}/ai/cover-letter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setResult(data.coverLetter)
    } catch { setError('Failed to generate. Is the server running?') }
    finally { setLoading(false) }
  }

  function copy() {
    navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AI Cover Letter</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>

        {/* Input */}
        <div className="form-wrap">
          <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '1.2rem' }}>
            Generate a cover letter
          </div>

          <div className="form-group">
            <label>Company *</label>
            <input name="company" placeholder="e.g. Spotify" value={form.company} onChange={update} />
          </div>

          <div className="form-group">
            <label>Role *</label>
            <input name="role" placeholder="e.g. Frontend Developer" value={form.role} onChange={update} />
          </div>

          <div className="form-group">
            <label>Extra context</label>
            <textarea
              name="notes"
              placeholder="anything specific to mention — skills, why you want this role, etc."
              value={form.notes}
              onChange={update}
              style={{ minHeight: '100px' }}
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="form-actions">
            <button
              className="btn btn-primary"
              onClick={generate}
              disabled={loading}
              style={{ opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'Generating...' : '✦ Generate'}
            </button>
          </div>

          <div style={{
            marginTop: '1.5rem', padding: '14px', background: 'var(--bg2)',
            borderRadius: 'var(--radius)', fontSize: '13px', color: 'var(--text3)', lineHeight: 1.6,
          }}>
            Powered by Claude AI. The cover letter will be personalized for
            Aishat Onakoya based on your full-stack development experience.
          </div>
        </div>

        {/* Output */}
        <div className="card" style={{ minHeight: '300px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>Generated Cover Letter</div>
            {result && (
              <button className="btn btn-secondary btn-sm" onClick={copy}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>

          {loading && (
            <div style={{ color: 'var(--text3)', fontSize: '14px', padding: '2rem 0', textAlign: 'center' }}>
              Claude is writing your cover letter...
            </div>
          )}

          {!loading && !result && (
            <div style={{ color: 'var(--text3)', fontSize: '14px', padding: '2rem 0', textAlign: 'center' }}>
              Fill in the form and click Generate to create your cover letter.
            </div>
          )}

          {result && (
            <div style={{
              fontSize: '14px', lineHeight: 1.8, color: 'var(--text2)',
              whiteSpace: 'pre-wrap',
            }}>
              {result}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
