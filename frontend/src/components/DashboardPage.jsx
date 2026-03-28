import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts'

const mockRateData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  rate: 280 + Math.sin(i * 0.35) * 2.0 + i * 0.14 + Math.random() * 0.8,
}))

const AGENT_STEPS = [
  {
    title: '1. History Agent',
    details: 'Loads profile context and recent withdrawals to establish behavioral baseline.',
  },
  {
    title: '2. Rate, Fee, and Tax Agents',
    details: 'Run in parallel for market conditions, platform costs, and compliance impact.',
  },
  {
    title: '3. Conflict Agent',
    details: 'Detects contradiction patterns across intermediate recommendations.',
  },
  {
    title: '4. Advisory Agent',
    details: 'Consolidates upstream outputs into a final, explainable action.',
  },
]

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: '#111', border: '1px solid rgba(181,255,43,0.3)', borderRadius: 8, padding: '8px 12px' }}>
        <p style={{ color: '#b5ff2b', fontWeight: 700, fontSize: '0.9rem' }}>
          Rs.{payload[0].value.toFixed(2)}
        </p>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem' }}>PKR/USD</p>
      </div>
    )
  }
  return null
}

export default function DashboardPage({ currentUser, history = [], onOpenSetup }) {
  const totalBalance = Object.values(currentUser?.balances || {}).reduce((a, b) => a + b, 0)
  const filerLabel = currentUser?.fbr_status === 'filer' ? 'Filer (1% WHT)' : 'Non-filer (2% WHT)'

  return (
    <div>
      <div className="hero-section">
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', alignItems: 'stretch' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <p className="hero-eyebrow">Personal Dashboard</p>
              <h1 className="hero-title" style={{ fontSize: '2.6rem' }}>
                {currentUser?.name}
              </h1>
              <p className="hero-subtitle" style={{ marginTop: '0.9rem' }}>
                Profile-level intelligence for withdrawal timing, tax impact, and platform optimization.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginTop: '1.5rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.8rem' }}>
                <p className="text-xs text-dim">User ID</p>
                <p style={{ marginTop: 4, fontWeight: 700 }}>{currentUser?.user_id}</p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.8rem' }}>
                <p className="text-xs text-dim">Tax Profile</p>
                <p style={{ marginTop: 4, fontWeight: 700 }}>{filerLabel}</p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.8rem' }}>
                <p className="text-xs text-dim">Total Balance</p>
                <p style={{ marginTop: 4, fontWeight: 800, color: 'var(--accent)' }}>${totalBalance.toLocaleString()}</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.2rem' }}>
              <button className="btn-primary" onClick={onOpenSetup}>Run Analysis</button>
              <button className="btn-ghost" onClick={onOpenSetup}>Edit Profile</button>
            </div>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
              <div className="flex-between mb-2">
                <div>
                  <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase' }}>Live PKR / USD</p>
                  <p style={{ fontSize: '2.2rem', fontWeight: 800, color: '#fff', letterSpacing: -1 }}>285.40</p>
                  <span className="badge badge-complete" style={{ marginTop: 4 }}>up 2.3% this week</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p className="text-xs text-dim">Source</p>
                  <p className="text-sm font-semibold">ExchangeRate-API</p>
                  <p className="text-xs text-dim" style={{ marginTop: 2 }}>Updated live</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={mockRateData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rateGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#b5ff2b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#b5ff2b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" hide />
                  <YAxis domain={['auto', 'auto']} hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="rate" stroke="#b5ff2b" strokeWidth={2} fill="url(#rateGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
              <p className="text-xs text-dim" style={{ marginTop: 8 }}>30-day PKR/USD trend</p>
          </div>
        </div>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="card" style={{ padding: '1.25rem' }}>
            <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase' }}>Recent Withdrawals</p>
            <p style={{ marginTop: 8, marginBottom: 14, fontSize: '1.1rem', fontWeight: 700 }}>Latest profile activity</p>
            {history.length === 0 && <p className="text-sm text-muted">No historical entries available yet.</p>}
            {history.slice(0, 5).map((row) => (
              <div key={row.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderTop: '1px solid var(--border)' }}>
                <div>
                  <p style={{ fontSize: '0.87rem', fontWeight: 600 }}>${row.amount_usd} via {row.platform}</p>
                  <p className="text-xs text-dim">{row.date}</p>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Rs.{row.net_pkr?.toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase' }}>Architecture</p>
            <p style={{ marginTop: 8, marginBottom: 14, fontSize: '1.1rem', fontWeight: 700 }}>How the multi-agent pipeline works</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {AGENT_STEPS.map((step) => (
                <div key={step.title} style={{ padding: '0.8rem', borderRadius: 10, border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                  <p style={{ fontSize: '0.86rem', color: 'var(--accent)', fontWeight: 700 }}>{step.title}</p>
                  <p style={{ marginTop: 3, fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{step.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
