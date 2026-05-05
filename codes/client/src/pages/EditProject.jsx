import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API from '../utils/api'

const EditProject = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [form, setForm] = useState({
    projectName: '', description: '',
    startDate: '', endDate: '',
    budget: '', status: 'planning'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    API.get('/projects/' + id).then(res => {
      const p = res.data
      setForm({
        projectName: p.projectName,
        description: p.description || '',
        startDate: p.startDate ? p.startDate.split('T')[0] : '',
        endDate: p.endDate ? p.endDate.split('T')[0] : '',
        budget: p.budget,
        status: p.status
      })
    })
  }, [id])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await API.put('/projects/' + id, form)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update')
    }
    setLoading(false)
  }

  const inputStyle = {
    width: '100%', padding: '13px 16px',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '12px', color: 'white',
    fontSize: '14px', outline: 'none', boxSizing: 'border-box'
  }

  const labelStyle = {
    color: 'rgba(255,255,255,0.7)', fontSize: '13px',
    fontWeight: '500', display: 'block', marginBottom: '8px'
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      fontFamily: "'Segoe UI', sans-serif", padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '680px', margin: '0 auto' }}>
        <button onClick={() => navigate('/')} style={{
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '10px', color: 'rgba(255,255,255,0.7)',
          padding: '8px 16px', fontSize: '13px',
          cursor: 'pointer', marginBottom: '24px'
        }}>← Back to Dashboard</button>

        <div style={{
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '24px', padding: '40px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.4)'
        }}>
          <div style={{ marginBottom: '32px' }}>
            <div style={{
              width: '52px', height: '52px',
              background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
              borderRadius: '14px', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: '24px', marginBottom: '16px'
            }}>✏️</div>
            <h2 style={{ color: 'white', fontSize: '24px', fontWeight: '700', margin: '0 0 6px' }}>
              Edit Project
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '14px', margin: 0 }}>
              Update your project details
            </p>
          </div>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.15)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '10px', padding: '12px',
              marginBottom: '20px', color: '#fca5a5',
              fontSize: '14px', textAlign: 'center'
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Project Name</label>
              <input name="projectName" value={form.projectName}
                onChange={handleChange} required style={inputStyle} />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Description</label>
              <textarea name="description" value={form.description}
                onChange={handleChange} rows="3"
                style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.5' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <label style={labelStyle}>Start Date</label>
                <input type="date" name="startDate" value={form.startDate}
                  onChange={handleChange} required style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>End Date</label>
                <input type="date" name="endDate" value={form.endDate}
                  onChange={handleChange} required style={inputStyle} />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Budget (Rs.)</label>
              <input type="number" name="budget" value={form.budget}
                onChange={handleChange} required style={inputStyle} />
            </div>

            <div style={{ marginBottom: '32px' }}>
              <label style={labelStyle}>Status</label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {[
                  { value: 'planning', label: 'Planning', icon: '📝' },
                  { value: 'in-progress', label: 'In Progress', icon: '⚡' },
                  { value: 'completed', label: 'Completed', icon: '✅' },
                  { value: 'on-hold', label: 'On Hold', icon: '⏸️' },
                ].map(s => (
                  <button key={s.value} type="button"
                    onClick={() => setForm({ ...form, status: s.value })}
                    style={{
                      padding: '10px 16px',
                      background: form.status === s.value
                        ? 'linear-gradient(135deg, #6366f1, #3b82f6)'
                        : 'rgba(255,255,255,0.07)',
                      border: form.status === s.value
                        ? '1px solid #6366f1'
                        : '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '10px', color: 'white',
                      fontSize: '13px', cursor: 'pointer',
                      fontWeight: form.status === s.value ? '600' : '400',
                      transition: 'all 0.2s'
                    }}
                  >{s.icon} {s.label}</button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '14px',
              background: loading
                ? 'rgba(99,102,241,0.4)'
                : 'linear-gradient(135deg, #6366f1, #3b82f6)',
              border: 'none', borderRadius: '12px',
              color: 'white', fontSize: '15px', fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}>
              {loading ? 'Saving...' : '💾 Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EditProject