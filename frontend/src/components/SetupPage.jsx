import { useState } from 'react'

const DEFAULT_USER1 = {
  user_id: 'ahmed_001',
  name: 'Ahmed Khan',
  fbr_status: 'filer',
  balances: { payoneer: 1500, wise: 800, upwork: 0 },
  alert_threshold: 285,
  preferred_platform: 'payoneer',
  ytd_remittances: 12500,
}

const DEFAULT_USER2 = {
  user_id: 'sara_002',
  name: 'Sara Ahmed',
  fbr_status: 'non_filer',
  balances: { payoneer: 400, wise: 0, upwork: 0 },
  alert_threshold: 283,
  preferred_platform: 'payoneer',
  ytd_remittances: 3200,
}

function UserForm({ label, color, user, onChange }) {
  const set = (field, val) => onChange({ ...user, [field]: val })
  const setBalance = (platform, val) =>
    onChange({ ...user, balances: { ...user.balances, [platform]: parseFloat(val) || 0 } })

  const totalBalance = Object.values(user.balances).reduce((a, b) => a + b, 0)

  return (
    <div className="card" style={{ borderColor: color === 'green' ? 'rgba(181,255,43,0.25)' : 'rgba(100,160,255,0.25)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <div>
          <p style={{ fontSize: '0.75rem', letterSpacing: 2, textTransform: 'uppercase', color: color === 'green' ? 'var(--accent)' : '#64a0ff', marginBottom: 4 }}>
            {label}
          </p>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{user.name || 'User Profile'}</h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Balance</p>
          <p style={{ fontSize: '1.4rem', fontWeight: 800, color: color === 'green' ? 'var(--accent)' : '#64a0ff' }}>
            ${totalBalance.toLocaleString()}
          </p>
        </div>
      </div>

      <hr className="divider" />

      {/* Identity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-input" value={user.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Ahmed Khan" />
        </div>
        <div className="form-group">
          <label className="form-label">User ID</label>
          <input className="form-input" value={user.user_id} onChange={e => set('user_id', e.target.value)} placeholder="e.g. ahmed_001" />
        </div>
      </div>

      {/* Balances */}
      <p style={{ fontSize: '0.75rem', letterSpacing: 1, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>Platform Balances (USD)</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
        {['payoneer', 'wise', 'upwork'].map(platform => (
          <div className="form-group" key={platform}>
            <label className="form-label" style={{ textTransform: 'capitalize' }}>{platform}</label>
            <input
              className="form-input"
              type="number"
              min="0"
              value={user.balances[platform]}
              onChange={e => setBalance(platform, e.target.value)}
            />
          </div>
        ))}
      </div>

      {/* Tax & Thresholds */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div className="form-group">
          <label className="form-label">FBR Status</label>
          <select className="form-select" value={user.fbr_status} onChange={e => set('fbr_status', e.target.value)}>
            <option value="filer">Filer (1% WHT)</option>
            <option value="non_filer">Non-filer (2% WHT)</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Preferred Platform</label>
          <select className="form-select" value={user.preferred_platform} onChange={e => set('preferred_platform', e.target.value)}>
            <option value="payoneer">Payoneer</option>
            <option value="wise">Wise</option>
            <option value="upwork">Upwork</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Alert Threshold (PKR/USD)</label>
          <input
            className="form-input"
            type="number"
            step="0.5"
            value={user.alert_threshold}
            onChange={e => set('alert_threshold', parseFloat(e.target.value) || 0)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">YTD Foreign Remittances (USD)</label>
          <input
            className="form-input"
            type="number"
            min="0"
            value={user.ytd_remittances}
            onChange={e => set('ytd_remittances', parseFloat(e.target.value) || 0)}
          />
        </div>
      </div>

      {/* FBR tag */}
      <div style={{ marginTop: '1rem', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 10, border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="text-sm text-muted">WHT applicable on withdrawal</span>
        <span style={{ fontWeight: 700, color: user.fbr_status === 'filer' ? 'var(--accent)' : '#ffc832', fontSize: '0.9rem' }}>
          {user.fbr_status === 'filer' ? '1%' : '2%'} ({user.fbr_status === 'filer' ? 'Filer' : 'Non-filer'})
        </span>
      </div>
    </div>
  )
}

export default function SetupPage({ onRun }) {
  const [user1, setUser1] = useState(DEFAULT_USER1)
  const [user2, setUser2] = useState(DEFAULT_USER2)
  const [loading, setLoading] = useState(false)

  const handleRun = async () => {
    setLoading(true)
    try {
      await onRun(user1, user2)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Setup User Profiles</h1>
        <p className="page-subtitle">Configure two freelancer profiles to run the pipeline side-by-side and compare personalized recommendations.</p>
      </div>

      {/* Pipeline info banner */}
      <div style={{ background: 'rgba(181,255,43,0.06)', border: '1px solid rgba(181,255,43,0.2)', borderRadius: 12, padding: '1rem 1.25rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '2rem' }}>
          {['History Agent', 'Rate + Fee + Tax (parallel)', 'Conflict Resolution', 'Advisory Agent'].map((step, i) => (
            <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ background: 'var(--accent-dim)', color: 'var(--accent)', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>{i + 1}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{step}</span>
            </div>
          ))}
        </div>
        <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>~20-30s total</span>
      </div>

      {/* Forms */}
      <div className="grid-2">
        <UserForm label="User 1" color="green" user={user1} onChange={setUser1} />
        <UserForm label="User 2" color="blue" user={user2} onChange={setUser2} />
      </div>

      {/* Run button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2.5rem', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <button
          className="btn-primary"
          style={{ padding: '16px 64px', fontSize: '1.1rem', letterSpacing: 0.5 }}
          onClick={handleRun}
          disabled={loading}
        >
          {loading ? 'Starting Pipeline…' : '⚡ Run Both Pipelines'}
        </button>
        <p className="text-xs text-dim">Real Groq API calls · Live PKR/USD rate · Deterministic fee math</p>
      </div>
    </div>
  )
}
