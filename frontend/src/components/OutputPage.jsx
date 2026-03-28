import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, CartesianGrid, ReferenceLine
} from 'recharts'

function VerdictClass(action) {
  if (!action) return 'verdict-hold'
  const a = action.toUpperCase()
  if (a.includes('URGENT')) return 'verdict-urgent'
  if (a.includes('WITHDRAW')) return 'verdict-withdraw'
  return 'verdict-hold'
}

function ActionColor(action) {
  if (!action) return '#ffc832'
  const a = action.toUpperCase()
  if (a.includes('URGENT')) return '#ff4444'
  if (a.includes('WITHDRAW')) return '#b5ff2b'
  return '#ffc832'
}

function RateChart({ data30d, action }) {
  if (!data30d?.length) return null
  const color = ActionColor(action)
  return (
    <ResponsiveContainer width="100%" height={100}>
      <AreaChart data={data30d} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`rg-${action}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="date" hide />
        <YAxis domain={['auto', 'auto']} hide />
        <Tooltip
          content={({ active, payload }) =>
            active && payload?.length
              ? <div style={{ background: '#111', border: `1px solid ${color}55`, borderRadius: 6, padding: '5px 10px' }}>
                  <p style={{ color, fontWeight: 700, fontSize: '0.8rem' }}>Rs.{payload[0].value?.toFixed(2)}</p>
                </div>
              : null
          }
        />
        <Area type="monotone" dataKey="rate" stroke={color} strokeWidth={1.5} fill={`url(#rg-${action})`} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

function FeeComparisonBlock({ feeData }) {
  if (!feeData?.platform_comparisons?.length) return null
  return (
    <div>
      <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>Platform Comparison</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {feeData.platform_comparisons.map((p, i) => (
          <div key={p.platform} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '8px 12px', borderRadius: 8,
            background: i === 0 ? 'rgba(181,255,43,0.07)' : 'rgba(255,255,255,0.03)',
            border: `1px solid ${i === 0 ? 'rgba(181,255,43,0.25)' : 'var(--border)'}`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {i === 0 && <span style={{ color: 'var(--accent)', fontSize: '0.7rem', fontWeight: 700 }}>BEST</span>}
              <span style={{ textTransform: 'capitalize', fontSize: '0.875rem', fontWeight: i === 0 ? 700 : 400 }}>{p.platform}</span>
              <span className="text-xs text-dim">{p.total_cost_pct?.toFixed(1)}% total cost</span>
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: i === 0 ? 'var(--accent)' : 'var(--text-secondary)' }}>
              Rs.{p.net_pkr?.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function DualRecommendationCard({ advisory, color }) {
  const maxPayout = advisory?.max_payout_path || {}
  const fastest = advisory?.fastest_path || {}
  
  if (!advisory?.dual_recommendation) return null
  
  return (
    <div className="card" style={{ padding: '1rem', marginBottom: '1rem' }}>
      <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>Your Options</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {/* Max Payout Option */}
        <div style={{
          padding: '12px',
          borderRadius: 8,
          border: '2px solid rgba(181,255,43,0.3)',
          backgroundColor: 'rgba(181,255,43,0.05)',
        }}>
          <p style={{ fontSize: '0.75rem', color: '#888', marginBottom: 4, textTransform: 'uppercase' }}>Maximum Rupees</p>
          <p style={{ fontSize: '1.3rem', fontWeight: 800, color: '#b5ff2b', marginBottom: 8 }}>
            Rs.{(maxPayout.estimated_net_pkr || 0).toLocaleString()}
          </p>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
            <p>✓ Via <strong>{maxPayout.platform?.toUpperCase()}</strong></p>
            <p>{maxPayout.delivery_days || 5} business days</p>
            <p style={{ fontSize: '0.75rem', color: '#888', marginTop: 4 }}>{maxPayout.primary_reason}</p>
          </div>
        </div>
        
        {/* Fastest Option */}
        <div style={{
          padding: '12px',
          borderRadius: 8,
          border: '2px solid rgba(255, 152, 0, 0.3)',
          backgroundColor: 'rgba(255, 152, 0, 0.05)',
        }}>
          <p style={{ fontSize: '0.75rem', color: '#888', marginBottom: 4, textTransform: 'uppercase' }}>Fastest Delivery</p>
          <p style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ff9800', marginBottom: 8 }}>
            Rs.{(fastest.estimated_net_pkr || 0).toLocaleString()}
          </p>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
            <p>✓ Via <strong>{fastest.platform?.toUpperCase()}</strong></p>
            <p>{fastest.delivery_hours || fastest.delivery_days} hrs</p>
            {fastest.speed_premium_cost_pkr > 0 && (
              <p style={{ fontSize: '0.75rem', color: '#ffc832' }}>Costs Rs.{fastest.speed_premium_cost_pkr?.toLocaleString()} extra</p>
            )}
            <p style={{ fontSize: '0.75rem', color: '#888', marginTop: 4 }}>{fastest.primary_reason}</p>
          </div>
        </div>
      </div>
      
      <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        Choose based on urgency: {advisory.overall_guidance || 'Max payout if you can wait, fastest if you need money now.'}
      </p>
    </div>
  )
}

function UserResultCard({ result, color, accentClass }) {
  if (!result) return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
      <p className="text-muted">Waiting for pipeline results…</p>
    </div>
  )

  const { advisory, rate_data, fee_data, tax_data, conflict_data, user_profile, withdrawal_history } = result
  const action = advisory?.action || 'HOLD'
  const verdictCls = VerdictClass(action)

      return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Verdict */}
      <div className={`verdict-card ${verdictCls}`} style={{ margin: '0 auto', width: '100%', maxWidth: 600 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <p className="text-xs text-dim" style={{ marginBottom: 4, letterSpacing: 1 }}>{user_profile?.name?.toUpperCase()} · {user_profile?.fbr_status?.replace('_', '-').toUpperCase()}</p>
            <p className="verdict-action">{action.replace(/_/g, ' ')}</p>
            {advisory?.platform && <p style={{ color, fontWeight: 600, fontSize: '0.9rem', marginTop: 4 }}>via {advisory.platform.toUpperCase()}</p>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <p className="text-xs text-dim">Est. Net Receive</p>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, color }}> Rs.{(advisory?.estimated_net_pkr || 0).toLocaleString()}</p>
          </div>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 10 }}>
          {advisory?.verdict_summary}
        </p>
      </div>

      {/* Dual Recommendation Card */}
      <div style={{ margin: '0 auto', width: '100%', maxWidth: 600 }}>
        <DualRecommendationCard advisory={advisory} color={color} />
      </div>

      {/* Rate chart */}
      {rate_data?.history_30d && (
        <div className="card" style={{ padding: '1rem', margin: '0 auto', width: '100%', maxWidth: 600 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 600 }}>30-Day PKR/USD</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <span style={{ fontSize: '0.8rem', color }}>Rs.{rate_data.live_rate}</span>
              <span className={`badge badge-${rate_data.analysis?.trend_direction === 'rising' ? 'complete' : 'pending'}`} style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                {rate_data.analysis?.trend_direction}
              </span>
            </div>
          </div>
          <RateChart data30d={rate_data.history_30d} action={action} />
          <div style={{ display: 'flex', gap: 16, marginTop: 8, justifyContent: 'center' }}>
            {[
              ['7d avg', `Rs.${rate_data.stats?.avg_7d}`],
              ['30d avg', `Rs.${rate_data.stats?.avg_30d}`],
              ['30d high', `Rs.${rate_data.stats?.max_30d}`],
            ].map(([label, val]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <p className="text-xs text-dim">{label}</p>
                <p style={{ fontSize: '0.8rem', fontWeight: 600 }}>{val}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Numbers breakdown */}
      <div className="card" style={{ padding: '1rem', margin: '0 auto', width: '100%', maxWidth: 600 }}>
        <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10, textAlign: 'center' }}>Breakdown</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { label: 'Live Rate', value: `Rs.${rate_data?.live_rate}`, highlight: false },
            { label: 'WHT Rate', value: `${tax_data?.wht_rate_pct?.toFixed(0)}%`, highlight: false },
            { label: 'Fee', value: `Rs.${(fee_data?.platform_comparisons?.[0]?.fee_usd * rate_data?.live_rate || 0).toFixed(0)}`, highlight: false },
            { label: 'WHT Deducted', value: `Rs.${tax_data?.wht_pkr?.toLocaleString()}`, highlight: false },
            { label: 'Net After Fees', value: `Rs.${fee_data?.platform_comparisons?.[0]?.net_pkr?.toLocaleString()}`, highlight: false },
            { label: 'Net After WHT', value: `Rs.${tax_data?.net_after_tax_pkr?.toLocaleString()}`, highlight: true },
          ].map(item => (
            <div key={item.label} style={{ padding: '8px 10px', background: item.highlight ? `${color}11` : 'rgba(255,255,255,0.03)', borderRadius: 8, border: `1px solid ${item.highlight ? color + '33' : 'var(--border)'}` }}>
              <p className="text-xs text-dim">{item.label}</p>
              <p style={{ fontWeight: 700, fontSize: '0.9rem', color: item.highlight ? color : 'var(--text-primary)' }}>{item.value}</p>
            </div>
          ))}
        </div>
        {user_profile?.fbr_status === 'filer' && tax_data?.filer_benefit_pkr > 0 && (
          <div style={{ marginTop: 8, padding: '8px 10px', background: 'rgba(181,255,43,0.06)', border: '1px solid rgba(181,255,43,0.2)', borderRadius: 8, display: 'flex', justifyContent: 'space-between' }}>
            <span className="text-xs text-muted">Filer benefit (saved vs non-filer)</span>
            <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '0.85rem' }}>+ Rs.{tax_data.filer_benefit_pkr?.toLocaleString()}</span>
          </div>
        )}
      </div>

      {/* Fee comparison */}
      {fee_data && (
        <div className="card" style={{ padding: '1rem', margin: '0 auto', width: '100%', maxWidth: 600 }}>
          <FeeComparisonBlock feeData={fee_data} />
        </div>
      )}

      {/* Conflict */}
      {conflict_data && (
        <div className={conflict_data.has_conflict ? 'conflict-box' : 'align-box'} style={{ margin: '0 auto', width: '100%', maxWidth: 600 }}>
          <p style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 6, color: conflict_data.has_conflict ? '#ffa040' : 'var(--accent)' }}>
            {conflict_data.has_conflict ? `Conflict: ${conflict_data.conflict_type?.replace(/_/g, ' ')}` : 'Agents Aligned'}
          </p>
          <p className="text-xs text-muted">{conflict_data.conflict_description}</p>
        </div>
      )}

      {/* Advisory reasons */}
      {advisory?.supporting_reasons?.length > 0 && (
        <div className="card" style={{ padding: '1rem', margin: '0 auto', width: '100%', maxWidth: 600 }}>
          <p className="text-xs text-dim" style={{ letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8, textAlign: 'center' }}>Agent Reasoning</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: 'rgba(255,255,255,0.8)' }}>
              <span style={{ color, fontWeight: 600 }}>Primary: </span>{advisory.primary_reason}
            </p>
            {advisory.supporting_reasons.map((r, i) => (
              <p key={i} className="text-sm text-muted" style={{ paddingLeft: 12, borderLeft: `2px solid ${color}44` }}>
                {r}
              </p>
            ))}
            {advisory.caution_note && (
              <p style={{ fontSize: '0.8rem', color: '#ffc832', marginTop: 4, background: 'rgba(255,200,50,0.08)', padding: '6px 10px', borderRadius: 6 }}>
                Caution: {advisory.caution_note}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function OutputPage({ result }) {
  if (!result) {
    return (
      <div className="section" style={{ paddingTop: '3rem', textAlign: 'center' }}>
        <h2 className="page-title">No Results Yet</h2>
        <p className="page-subtitle" style={{ marginTop: 8 }}>Run the pipeline from the Edit Profile tab.</p>
      </div>
    )
  }

  return (
    <div className="section" style={{ paddingTop: '2.5rem', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1 className="page-title">Analysis Results</h1>
        <p className="page-subtitle">Your withdrawal strategy recommendation based on live market data and compliance rules.</p>
      </div>

      {/* Single result card */}
      <UserResultCard result={result} color="#b5ff2b" accentClass="verdict-withdraw" />

      {/* Disclaimer */}
      <div style={{ marginTop: '2rem', padding: '1rem 1.25rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 12, textAlign: 'center' }}>
        <p className="text-xs text-dim" style={{ lineHeight: 1.7 }}>
          <strong style={{ color: 'rgba(255,255,255,0.5)' }}>Responsible AI Notice:</strong> FreelanceFlow provides financial information, not financial advice. All rates display source and timestamp. Tax information should be verified with a qualified professional. Fee calculations are deterministic Python math — no LLM involved. You make all final decisions.
        </p>
      </div>
    </div>
  )
}
