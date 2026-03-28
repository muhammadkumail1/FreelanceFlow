import { useState } from 'react'

const QUICK_USERS = [
  { label: 'Ahmed Khan', user_id: 'ahmed_001' },
  { label: 'Sara Ahmed', user_id: 'sara_002' },
]

export default function LoginPage({ onLogin, loading, error, onBack }) {
  const [userId, setUserId] = useState('ahmed_001')
  const [password, setPassword] = useState('demo123')

  const submit = async (e) => {
    e.preventDefault()
    await onLogin(userId.trim(), password)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at 15% 15%, rgba(181,255,43,0.1), transparent 40%), radial-gradient(circle at 85% 20%, rgba(100,160,255,0.12), transparent 35%), var(--bg-primary)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
    }}>
      {/* Back button */}
      {onBack && (
        <button
          onClick={onBack}
          style={{
            position: 'absolute',
            top: '2rem',
            left: '2rem',
            background: 'transparent',
            border: 'none',
            color: 'rgba(181, 255, 43, 0.7)',
            fontSize: '1.5rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600,
            transition: 'color 0.2s ease',
          }}
          onMouseEnter={e => e.target.style.color = '#b5ff2b'}
          onMouseLeave={e => e.target.style.color = 'rgba(181, 255, 43, 0.7)'}
        >
          ← Back
        </button>
      )}

      <div style={{
        width: 'min(380px, 100%)',
        background: 'rgba(12, 12, 12, 0.95)',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        borderRadius: '18px',
        padding: '1.5rem',
        boxShadow: '0 24px 90px rgba(0, 0, 0, 0.45)',
      }}>
        <h1 style={{ marginTop: 0, fontSize: '1.5rem', lineHeight: 1, letterSpacing: '-0.5px', marginBottom: '0.5rem', color: '#b5ff2b' }}>Sign In</h1>
        <p style={{ marginTop: '0.3rem', color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.85rem', lineHeight: 1.4, marginBottom: '0.5rem' }}>Pick a user below</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '14px' }}>
          {QUICK_USERS.map((u) => (
            <button
              key={u.user_id}
              type="button"
              onClick={() => setUserId(u.user_id)}
              style={{
                border: userId === u.user_id ? '1px solid rgba(181,255,43,0.35)' : '1px solid rgba(255,255,255,0.08)',
                background: userId === u.user_id ? 'rgba(181,255,43,0.09)' : 'rgba(255,255,255,0.03)',
                color: 'white',
                borderRadius: '10px',
                padding: '8px 10px',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(181,255,43,0.09)'
                e.currentTarget.style.borderColor = 'rgba(181,255,43,0.35)'
              }}
              onMouseLeave={e => {
                if (userId !== u.user_id) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                }
              }}
            >
              <span>{u.label}</span>
              <span style={{ fontSize: '0.75rem' }}>{u.user_id}</span>
            </button>
          ))}
        </div>

        <form onSubmit={submit} style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.55)', fontWeight: 500, letterSpacing: '0.3px' }}>User ID</label>
            <input
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px',
                padding: '10px 14px',
                color: 'white',
                fontSize: '0.9rem',
                fontFamily: 'inherit',
                outline: 'none',
                transition: 'border-color 0.15s',
                width: '100%',
              }}
              onFocus={e => e.target.style.borderColor = '#b5ff2b'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="ahmed_001"
              autoComplete="username"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.55)', fontWeight: 500, letterSpacing: '0.3px' }}>Password</label>
            <input
              type="password"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px',
                padding: '10px 14px',
                color: 'white',
                fontSize: '0.9rem',
                fontFamily: 'inherit',
                outline: 'none',
                transition: 'border-color 0.15s',
                width: '100%',
              }}
              onFocus={e => e.target.style.borderColor = '#b5ff2b'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="demo123"
              autoComplete="current-password"
            />
          </div>

          {error && <p style={{ color: '#ff8080', fontSize: '0.82rem' }}>{error}</p>}

          <button type="submit" disabled={loading} style={{
            background: '#b5ff2b',
            color: '#0a0a0a',
            border: 'none',
            padding: '12px 28px',
            borderRadius: '10px',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            transition: 'all 0.15s',
            fontFamily: 'inherit',
            marginTop: '6px',
            opacity: loading ? 0.5 : 1,
          }}
          onMouseEnter={e => { e.target.style.filter = 'brightness(1.1)'; e.target.style.transform = 'translateY(-1px)' }}
          onMouseLeave={e => { e.target.style.filter = 'brightness(1)'; e.target.style.transform = 'translateY(0)' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
