import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts'

const mockRateData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  rate: 280 + Math.sin(i * 0.4) * 2.5 + i * 0.18 + Math.random() * 1.2,
}))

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

export default function DashboardPage() {
  return (
    <div>
      {/* Hero */}
      <div className="hero-section">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <div>
            <p className="hero-eyebrow">🇵🇰 Built for Pakistan's 4M+ Freelancers</p>
            <h1 className="hero-title">
              Best freelance <span className="accent">withdrawal intelligence</span> for your future.
            </h1>
            <p className="hero-subtitle" style={{ marginTop: '1.5rem' }}>
              A proactive multi-agent AI that analyzes PKR/USD rates, platform fees, and FBR tax implications — and tells you exactly when and where to withdraw your earnings.
            </p>

            <div className="stats-row" style={{ marginTop: '2.5rem' }}>
              <div className="stat-item">
                <span className="stat-value">4M+</span>
                <span className="stat-label">Pakistani Freelancers</span>
              </div>
              <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.1)' }} />
              <div className="stat-item">
                <span className="stat-value">Rs.60B</span>
                <span className="stat-label">Lost Annually</span>
              </div>
              <div style={{ width: 1, height: 40, background: 'rgba(255,255,255,0.1)' }} />
              <div className="stat-item">
                <span className="stat-value">6</span>
                <span className="stat-label">Specialized Agents</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
              <button className="btn-primary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
                Run Pipeline →
              </button>
              <button className="btn-ghost">View Architecture</button>
            </div>
          </div>

          {/* Live rate card */}
          <div>
            <div className="card" style={{ padding: '1.5rem' }}>
              <div className="flex-between mb-2">
                <div>
                  <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase' }}>Live PKR / USD</p>
                  <p style={{ fontSize: '2.2rem', fontWeight: 800, color: '#fff', letterSpacing: -1 }}>285.40</p>
                  <span className="badge badge-complete" style={{ marginTop: 4 }}>▲ +2.3% this week</span>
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

        {/* Feature Cards */}
        <div className="feature-cards">
          <div className="card">
            <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.85rem', marginBottom: 8 }}>01.</p>
            <p className="font-bold" style={{ fontSize: '1.05rem', marginBottom: 6 }}>Service for Any Expertise Level</p>
            <p className="text-sm text-muted">Whether you're a new freelancer or a seasoned pro with Rs.5M+ remittances, FreelanceFlow personalizes every recommendation to your exact profile.</p>
          </div>
          <div className="card-accent">
            <p style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 8, color: 'rgba(0,0,0,0.6)' }}>02.</p>
            <p className="font-bold" style={{ fontSize: '1.1rem', marginBottom: 6 }}>Multi-Agent Pipeline</p>
            <p style={{ fontSize: '0.9rem', color: 'rgba(0,0,0,0.7)', lineHeight: 1.6 }}>Six specialized LLM agents run in parallel — Rate, Fee, Tax, Conflict, Advisory, and History — coordinated by a FastAPI orchestrator.</p>
            <p style={{ marginTop: 12, fontWeight: 700, fontSize: '0.85rem', color: 'rgba(0,0,0,0.8)', cursor: 'pointer' }}>Learn More →</p>
          </div>
          <div className="card">
            <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.85rem', marginBottom: 8 }}>03.</p>
            <p className="font-bold" style={{ fontSize: '1.05rem', marginBottom: 6 }}>FBR Tax-Aware</p>
            <p className="text-sm text-muted">Automatically applies filer vs non-filer WHT rates (1% vs 2%), tracks your annual Rs.5M threshold, and integrates tax math into every recommendation.</p>
          </div>
        </div>
      </div>

      {/* Bottom trust section */}
      <div style={{ background: 'rgba(255,255,255,0.02)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '4rem 2.5rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5rem', alignItems: 'center' }}>
          {/* Comparison table */}
          <div>
            <p className="text-xs text-dim" style={{ letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16 }}>Why existing tools fail</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { tool: 'Google Exchange Rate', miss: 'No fees, taxes, or timing' },
                { tool: 'Wise / Payoneer Apps', miss: 'Only shows their own rate' },
                { tool: 'ChatGPT / LLMs', miss: 'No live data or memory' },
                { tool: 'FBR Tax Calculator', miss: 'Isolated from withdrawal decisions' },
                { tool: 'Manual Calculation', miss: 'Error-prone, always reactive' },
              ].map(row => (
                <div key={row.tool} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{row.tool}</span>
                  <span style={{ fontSize: '0.8rem', color: '#ff6b6b', background: 'rgba(255,107,107,0.1)', padding: '3px 10px', borderRadius: 20 }}>{row.miss}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(181,255,43,0.08)', borderRadius: 8, border: '1px solid rgba(181,255,43,0.3)' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--accent)' }}>FreelanceFlow ✓</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent)', background: 'rgba(181,255,43,0.12)', padding: '3px 10px', borderRadius: 20 }}>All 5 variables. Live. Personalized.</span>
              </div>
            </div>
          </div>

          {/* Trust copy */}
          <div>
            <div style={{ color: '#ffc832', fontSize: '1.1rem', marginBottom: 12 }}>★★★★★</div>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.2, letterSpacing: -0.5, marginBottom: '1rem' }}>
              Trusted financial intelligence, <span className="text-accent">anytime & anywhere.</span>
            </h2>
            <p className="text-muted" style={{ lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              FreelanceFlow provides financial information, not financial advice. Every output shows its source, its calculation, and its limitations. The user always makes the final decision.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'All rates display source and timestamp',
                'Fee calculations are deterministic Python math',
                'No platform credentials ever stored',
                'Advisory outputs cite upstream agent sources',
              ].map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ color: 'var(--accent)', fontSize: '1rem' }}>✓</span>
                  <span className="text-sm text-muted">{item}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: '1.5rem' }}>
              <button className="btn-primary">Learn More →</button>
              <button className="btn-ghost">Ask a question?</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
