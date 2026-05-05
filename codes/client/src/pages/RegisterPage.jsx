import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import constructionVideo from '../construction.mp4'

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'worker' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const videoRef = useRef(null)

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.6
    }
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await API.post('/auth/register', form)
      login(data)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
    setLoading(false)
  }

  const roles = [
    { value: 'manager', label: 'Manager', icon: '👔' },
    { value: 'engineer', label: 'Engineer', icon: '⚙️' },
    { value: 'worker', label: 'Worker', icon: '🦺' },
  ]

  return (
    <div style={{
      minHeight: '100vh', position: 'relative',
      display: 'flex', alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Segoe UI', sans-serif",
      padding: '20px', overflow: 'hidden'
    }}>

      <video
        ref={videoRef}
        autoPlay loop muted playsInline
        style={{
          position: 'fixed', top: 0, left: 0,
          width: '100%', height: '100%',
          objectFit: 'cover', objectPosition: 'center',
          transform: 'scale(1.05)', zIndex: 0,
          filter: 'brightness(0.8)'
        }}
      >
        <source src={constructionVideo} type="video/mp4" />
      </video>

      <div style={{
        position: 'fixed', top: 0, left: 0,
        width: '100%', height: '100%',
        background: 'rgba(0,0,0,0.60)', zIndex: 1
      }}/>

      <div style={{
        position: 'relative', zIndex: 2,
        background: 'rgba(255,255,255,0.08)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: '24px', padding: '48px 40px',
        width: '100%', maxWidth: '440px',
        boxShadow: '0 25px 50px rgba(0,0,0,0.6)'
      }}>

        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '68px', height: '68px',
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            borderRadius: '18px', margin: '0 auto 16px',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '32px'
          }}>🏗️</div>
          <h1 style={{ color: 'white', fontSize: '26px', fontWeight: '700', margin: '0 0 6px' }}>
            Create Account
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px', margin: 0 }}>
            Join your construction team today
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.2)',
            border: '1px solid rgba(239,68,68,0.4)',
            borderRadius: '10px', padding: '12px',
            marginBottom: '20px', color: '#fca5a5',
            fontSize: '14px', textAlign: 'center'
          }}>{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          {[
            { label: 'Full Name', name: 'name', type: 'text', placeholder: 'John Smith' },
            { label: 'Email Address', name: 'email', type: 'email', placeholder: 'you@example.com' },
            { label: 'Password', name: 'password', type: 'password', placeholder: '••••••••' },
          ].map(field => (
            <div key={field.name} style={{ marginBottom: '16px' }}>
              <label style={{
                color: 'rgba(255,255,255,0.75)', fontSize: '13px',
                fontWeight: '500', display: 'block', marginBottom: '8px'
              }}>{field.label}</label>
              <input
                type={field.type} name={field.name}
                value={form[field.name]} onChange={handleChange}
                placeholder={field.placeholder} required
                style={{
                  width: '100%', padding: '13px 16px',
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '12px', color: 'white',
                  fontSize: '14px', outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          ))}

          <div style={{ marginBottom: '28px' }}>
            <label style={{
              color: 'rgba(255,255,255,0.75)', fontSize: '13px',
              fontWeight: '500', display: 'block', marginBottom: '10px'
            }}>Select Your Role</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {roles.map(r => (
                <button
                  key={r.value} type="button"
                  onClick={() => setForm({ ...form, role: r.value })}
                  style={{
                    flex: 1, padding: '12px 8px',
                    background: form.role === r.value
                      ? 'linear-gradient(135deg, #f59e0b, #ef4444)'
                      : 'rgba(255,255,255,0.08)',
                    border: form.role === r.value
                      ? '1px solid #f59e0b'
                      : '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '12px', color: 'white',
                    fontSize: '12px',
                    fontWeight: form.role === r.value ? '600' : '400',
                    cursor: 'pointer', textAlign: 'center',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontSize: '20px', marginBottom: '4px' }}>{r.icon}</div>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '14px',
            background: loading
              ? 'rgba(245,158,11,0.5)'
              : 'linear-gradient(135deg, #f59e0b, #ef4444)',
            border: 'none', borderRadius: '12px',
            color: 'white', fontSize: '15px', fontWeight: '700',
            cursor: loading ? 'not-allowed' : 'pointer',
            letterSpacing: '0.5px', transition: 'all 0.2s'
          }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{
          textAlign: 'center', color: 'rgba(255,255,255,0.4)',
          fontSize: '14px', marginTop: '24px'
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{
            color: '#fbbf24', textDecoration: 'none', fontWeight: '600'
          }}>Sign in here</Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage