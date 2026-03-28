const AGENT_META = [
  { name: 'History Agent', icon: 'H', desc: 'Reading profile and withdrawal history' },
  { name: 'Rate Intelligence Agent', icon: 'R', desc: 'Fetching live PKR/USD and analyzing trend' },
  { name: 'Fee Optimizer Agent', icon: 'F', desc: 'Calculating net PKR across all platforms' },
  { name: 'Tax & Compliance Agent', icon: 'T', desc: 'Applying FBR WHT rules' },
  { name: 'Conflict Resolution Agent', icon: 'C', desc: 'Detecting contradictory signals' },
  { name: 'Advisory Agent', icon: 'A', desc: 'Synthesizing final recommendation' },
]

function AgentRow({ meta, status, output, timestamp }) {
  return (
    <div className={`agent-row ${status}`}>
      <div className="agent-icon">{meta.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{meta.name}</p>
          <span className={`badge badge-${status}`}>
            {status === 'running' && <><span className="dot-pulse" /> Running</>}
            {status === 'pending' && 'Not initiated'}
            {status === 'complete' && 'Completed'}
            {status === 'error' && 'Error'}
          </span>
        </div>
        {status === 'pending' && (
          <p className="text-xs text-dim" style={{ marginTop: 2 }}>{meta.desc}</p>
        )}
        {status === 'running' && (
          <p className="text-xs" style={{ marginTop: 2, color: '#ffc832' }}>{meta.desc}...</p>
        )}
        {status === 'complete' && output && (
          <p className="text-xs text-accent" style={{ marginTop: 2 }}>
            {formatOutput(meta.name, output)} · {timestamp}
          </p>
        )}
        {status === 'error' && output && (
          <p className="text-xs" style={{ marginTop: 2, color: 'var(--red)' }}>
            {output.error?.slice(0, 60)}...
          </p>
        )}
      </div>
    </div>
  )
}

function formatOutput(agentName, output) {
  if (!output) return ''
  switch (agentName) {
    case 'History Agent':
      return `${output.summary?.risk_profile || 'moderate'} profile · $${output.summary?.total_available_usd || 0} available`
    case 'Rate Intelligence Agent':
      return `${output.recommendation} · Rs.${output.live_rate}`
    case 'Fee Optimizer Agent':
      return `Best: ${output.best_platform} · Saves Rs.${(output.savings_pkr || 0).toLocaleString()}`
    case 'Tax & Compliance Agent':
      return `WHT Rs.${(output.wht_pkr || 0).toLocaleString()} · Net Rs.${(output.net_after_tax_pkr || 0).toLocaleString()}`
    case 'Conflict Resolution Agent':
      return output.has_conflict ? `Conflict: ${output.type}` : 'Agents aligned'
    case 'Advisory Agent':
      return output.verdict?.slice(0, 55) || output.action
    default:
      return ''
  }
}

function PipelineFlow() {
  const stages = [
    { label: 'History', agents: ['H'], color: '#b5ff2b' },
    { label: 'Intel', agents: ['R', 'F', 'T'], color: '#7fff6f' },
    { label: 'Validation', agents: ['C'], color: '#2fc966' },
    { label: 'Advisory', agents: ['A'], color: '#1fa860' },
  ]

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '2.5rem 0', gap: 0, flexWrap: 'wrap' }}>
      {stages.map((stage, stageIdx) => (
        <div key={stage.label} style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {/* Stage box */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            padding: '1rem 0.75rem',
            minWidth: 80,
          }}>
            <div style={{
              fontSize: '0.7rem',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              color: 'var(--text-muted)',
              fontWeight: 600,
              marginBottom: 4,
            }}>
              {stage.label}
            </div>
            <div style={{
              display: 'flex',
              gap: 6,
              justifyContent: 'center',
            }}>
              {stage.agents.map(agent => (
                <div
                  key={agent}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 6,
                    background: `${stage.color}20`,
                    border: `1.5px solid ${stage.color}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: stage.color,
                  }}
                >
                  {agent}
                </div>
              ))}
            </div>
          </div>

          {/* Arrow between stages */}
          {stageIdx < stages.length - 1 && (
            <div style={{
              fontSize: '1.8rem',
              color: 'var(--text-muted)',
              margin: '0 8px',
              opacity: 0.4,
            }}>
              →
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

const DEFAULT_AGENT_STATES = () => AGENT_META.map(() => ({ status: 'pending', output: null, timestamp: null }))

export default function PipelinePage({ agentUpdates, userName, userId }) {
  // Build agent state array from update log
  const buildStates = () => {
    const states = DEFAULT_AGENT_STATES()
    for (const upd of agentUpdates) {
      if (upd.user_id === userId && upd.type === 'agent_update') {
        states[upd.agent_index] = {
          status: upd.status,
          output: upd.output,
          timestamp: upd.timestamp,
        }
      }
    }
    return states
  }

  const states = buildStates()
  const completeCount = states.filter(s => s.status === 'complete').length
  const progressPct = Math.round((completeCount / 6) * 100)
  const isRunning = states.some(s => s.status === 'running')
  const isDone = completeCount === 6

  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 className="page-title">Analysis Running</h1>
        <p className="page-subtitle">Processing your withdrawal strategy across 6 agents...</p>
      </div>

      {/* User header with progress */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isRunning && <span className="dot-pulse" />}
            <h2 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{userName}</h2>
          </div>
          <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent)' }}>{progressPct}%</span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Pipeline flow diagram */}
      <PipelineFlow />

      {/* Agent list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {states.map((state, i) => (
          <AgentRow
            key={i}
            meta={AGENT_META[i]}
            status={state.status}
            output={state.output}
            timestamp={state.timestamp}
          />
        ))}
      </div>

      {isDone && (
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <div style={{ background: 'rgba(181,255,43,0.08)', border: '1px solid rgba(181,255,43,0.3)', borderRadius: 14, padding: '1.25rem', display: 'inline-block' }}>
            <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.05rem' }}>Analysis completed successfully</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 6 }}>View detailed results in the Output tab</p>
          </div>
        </div>
      )}
    </div>
  )
}
