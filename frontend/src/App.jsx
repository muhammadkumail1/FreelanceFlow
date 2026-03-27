import { useState, useCallback } from 'react'
import DashboardPage from './components/DashboardPage'
import SetupPage from './components/SetupPage'
import PipelinePage from './components/PipelinePage'
import OutputPage from './components/OutputPage'
import api from './api'

const TABS = [
  { id: 'dashboard', label: '⚡ Dashboard' },
  { id: 'setup', label: '👤 Setup' },
  { id: 'pipeline', label: '🔄 Pipeline' },
  { id: 'output', label: '🎯 Output' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [agentUpdates, setAgentUpdates] = useState([])
  const [results, setResults] = useState(null)
  const [user1Id, setUser1Id] = useState('ahmed_001')
  const [user2Id, setUser2Id] = useState('sara_002')
  const [user1Name, setUser1Name] = useState('Ahmed Khan')
  const [user2Name, setUser2Name] = useState('Sara Ahmed')
  const [pipelineStatus, setPipelineStatus] = useState('idle') // idle | running | complete | error
  const [errorMsg, setErrorMsg] = useState(null)

  const handleRun = useCallback(async (user1, user2) => {
    // Reset state
    setAgentUpdates([])
    setResults(null)
    setErrorMsg(null)
    setPipelineStatus('running')
    setUser1Id(user1.user_id)
    setUser2Id(user2.user_id)
    setUser1Name(user1.name)
    setUser2Name(user2.name)

    setActiveTab('pipeline')

    try {
      const { run_id } = await api.runPipeline(user1, user2)

      // Small delay so WebSocket server registers the run_id
      await new Promise(r => setTimeout(r, 200))

      api.connectWebSocket(
        run_id,
        (msg) => {
          if (msg.type === 'agent_update') {
            setAgentUpdates(prev => [...prev, msg])
          } else if (msg.type === 'pipeline_complete') {
            setResults(msg.results)
            setPipelineStatus('complete')
            setTimeout(() => setActiveTab('output'), 800)
          } else if (msg.type === 'pipeline_error') {
            setErrorMsg(msg.error)
            setPipelineStatus('error')
          }
        },
        (err) => {
          console.error('WebSocket error', err)
          setErrorMsg('WebSocket connection failed')
          setPipelineStatus('error')
        }
      )
    } catch (err) {
      setErrorMsg(err.message)
      setPipelineStatus('error')
    }
  }, [])

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <span className="navbar-logo">
            Freelance<span>Flow</span>
          </span>
          <div className="navbar-tabs">
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                {tab.id === 'pipeline' && pipelineStatus === 'running' && (
                  <span style={{ marginLeft: 6, display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#ffc832', verticalAlign: 'middle', animation: 'pulse 1.2s infinite' }} />
                )}
                {tab.id === 'output' && pipelineStatus === 'complete' && (
                  <span style={{ marginLeft: 6, color: 'var(--accent)', fontSize: '0.75rem' }}>✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {pipelineStatus === 'running' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffc832', fontSize: '0.8rem' }}>
              <span className="dot-pulse" />
              <span>Pipeline running…</span>
            </div>
          )}
          {pipelineStatus === 'complete' && (
            <span style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 600 }}>✓ Pipeline complete</span>
          )}
          {pipelineStatus === 'error' && (
            <span style={{ color: 'var(--red)', fontSize: '0.8rem' }}>⚠ Error</span>
          )}
          <button className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.875rem' }} onClick={() => setActiveTab('setup')}>
            New Run
          </button>
        </div>
      </nav>

      {/* Error banner */}
      {errorMsg && (
        <div style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', padding: '12px 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#ff6b6b', fontSize: '0.875rem' }}>⚠ {errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
        </div>
      )}

      {/* Pages */}
      {activeTab === 'dashboard' && <DashboardPage />}
      {activeTab === 'setup' && <SetupPage onRun={handleRun} />}
      {activeTab === 'pipeline' && (
        <PipelinePage
          agentUpdates={agentUpdates}
          user1Name={user1Name}
          user2Name={user2Name}
          user1Id={user1Id}
          user2Id={user2Id}
        />
      )}
      {activeTab === 'output' && (
        <OutputPage
          results={results}
          user1Id={user1Id}
          user2Id={user2Id}
        />
      )}
    </div>
  )
}
