const AGENT_META = [
  { name: 'History Agent', icon: '🗂️', model: 'Groq Llama 3.1 8B', desc: 'Reading profile & withdrawal history' },
  { name: 'Rate Intelligence Agent', icon: '📈', model: 'Groq Llama 3.3 70B', desc: 'Fetching live PKR/USD & analyzing trend' },
  { name: 'Fee Optimizer Agent', icon: '🧮', model: 'Python Math', desc: 'Calculating net PKR across all platforms' },
  { name: 'Tax & Compliance Agent', icon: '📋', model: 'Groq Llama 3.3 70B', desc: 'Applying FBR WHT rules' },
  { name: 'Conflict Resolution Agent', icon: '⚖️', model: 'Groq Llama 3.3 70B', desc: 'Detecting contradictory signals' },
  { name: 'Advisory Agent', icon: '🎯', model: 'Groq Llama 3.3 70B', desc: 'Synthesizing final recommendation' },
]

function AgentRow({ meta, status, output, timestamp }) {
  return (
    <div className={`agent-row ${status}`}>
      <div className="agent-icon">{meta.icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{meta.name}</p>
          <span className={`badge badge-${status}`}>
            {status === 'running' && <span className="dot-pulse" />}
            {status === 'pending' && '○'}
            {status === 'complete' && '✓'}
            {status === 'error' && '✗'}
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        </div>
        <p className="text-xs text-dim" style={{ marginTop: 2 }}>{meta.model}</p>
        {status === 'pending' && (
          <p className="text-xs text-dim" style={{ marginTop: 2 }}>{meta.desc}</p>
        )}
        {status === 'running' && (
          <p className="text-xs" style={{ marginTop: 2, color: '#ffc832' }}>{meta.desc}…</p>
        )}
        {status === 'complete' && output && (
          <p className="text-xs text-accent" style={{ marginTop: 2 }}>
            {formatOutput(meta.name, output)} · {timestamp}
          </p>
        )}
        {status === 'error' && output && (
          <p className="text-xs" style={{ marginTop: 2, color: 'var(--red)' }}>
            {output.error?.slice(0, 60)}…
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
      return output.has_conflict ? `⚠ Conflict: ${output.type}` : '✓ Agents aligned'
    case 'Advisory Agent':
      return output.verdict?.slice(0, 55) || output.action
    default:
      return ''
  }
}

function UserPipelineColumn({ userName, agentStates, color }) {
  const completeCount = agentStates.filter(s => s.status === 'complete').length
  const progressPct = Math.round((completeCount / 6) * 100)
  const isRunning = agentStates.some(s => s.status === 'running')
  const isDone = completeCount === 6

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isRunning && <span className="dot-pulse" />}
            <h3 style={{ fontWeight: 700, fontSize: '1rem', color: color }}>{userName}</h3>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {isDone ? '✓ Complete' : isRunning ? `${completeCount}/6 agents done` : 'Waiting…'}
          </span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${progressPct}%`, background: color }} />
        </div>
      </div>

      {/* Agents */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {agentStates.map((state, i) => (
          <AgentRow
            key={i}
            meta={AGENT_META[i]}
            status={state.status}
            output={state.output}
            timestamp={state.timestamp}
          />
        ))}
      </div>
    </div>
  )
}

const DEFAULT_AGENT_STATES = () => AGENT_META.map(() => ({ status: 'pending', output: null, timestamp: null }))

export default function PipelinePage({ agentUpdates, user1Name, user2Name, user1Id, user2Id }) {
  // Build per-user agent state arrays from flat update log
  const buildStates = (userId) => {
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

  const states1 = buildStates(user1Id)
  const states2 = buildStates(user2Id)

  const totalComplete = [...states1, ...states2].filter(s => s.status === 'complete').length
  const overallPct = Math.round((totalComplete / 12) * 100)

  return (
    <div className="section" style={{ paddingTop: '2.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Pipeline Running</h1>
            <p className="page-subtitle">Both user pipelines executing concurrently via WebSocket streaming.</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent)' }}>{overallPct}%</p>
            <p className="text-xs text-dim">Overall Progress</p>
          </div>
        </div>

        {/* Master progress bar */}
        <div className="progress-bar-track" style={{ height: 6, marginTop: 16 }}>
          <div className="progress-bar-fill" style={{ width: `${overallPct}%` }} />
        </div>
      </div>

      {/* Architecture flow reminder */}
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.75rem 1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>Pipeline Flow:</span>
        {['History Agent', 'Rate + Fee + Tax (parallel)', 'Conflict Resolution', 'Advisory Agent'].map((step, i, arr) => (
          <span key={step} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{step}</span>
            {i < arr.length - 1 && <span style={{ color: 'var(--text-muted)' }}>→</span>}
          </span>
        ))}
      </div>

      {/* Side-by-side columns */}
      <div className="grid-2">
        <UserPipelineColumn userName={user1Name} agentStates={states1} color="var(--accent)" user1Id={user1Id} />
        <UserPipelineColumn userName={user2Name} agentStates={states2} color="#64a0ff" user1Id={user2Id} />
      </div>

      {overallPct === 100 && (
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <div style={{ background: 'rgba(181,255,43,0.08)', border: '1px solid rgba(181,255,43,0.3)', borderRadius: 14, padding: '1.25rem', display: 'inline-block' }}>
            <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1rem' }}>✓ Both pipelines complete — scroll to Output tab</p>
          </div>
        </div>
      )}
    </div>
  )
}
