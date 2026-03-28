import { useState, useCallback } from 'react'
import DashboardPage from './components/DashboardPage'
import SetupPage from './components/SetupPage'
import PipelinePage from './components/PipelinePage'
import OutputPage from './components/OutputPage'
import LoginPage from './components/LoginPage'
import LandingPage from './components/LandingPage'
import api from './api'

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'setup', label: 'Setup' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'output', label: 'Output' },
]

const USER_PRESETS = {
  ahmed_001: {
    user_id: 'ahmed_001',
    name: 'Ahmed Khan',
    fbr_status: 'filer',
    balances: { payoneer: 1500, wise: 800, upwork: 0 },
    alert_threshold: 285,
    preferred_platform: 'payoneer',
    ytd_remittances: 12500,
  },
  sara_002: {
    user_id: 'sara_002',
    name: 'Sara Ahmed',
    fbr_status: 'non_filer',
    balances: { payoneer: 400, wise: 0, upwork: 0 },
    alert_threshold: 283,
    preferred_platform: 'payoneer',
    ytd_remittances: 3200,
  },
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showLoginPage, setShowLoginPage] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [currentUser, setCurrentUser] = useState(null)
  const [currentUserHistory, setCurrentUserHistory] = useState([])

  const [activeTab, setActiveTab] = useState('dashboard')
  const [agentUpdates, setAgentUpdates] = useState([])
  const [results, setResults] = useState(null)
  const [pipelineStatus, setPipelineStatus] = useState('idle')
  const [errorMsg, setErrorMsg] = useState(null)

  const getOtherUserPreset = (userId) => {
    return userId === 'ahmed_001' ? USER_PRESETS.sara_002 : USER_PRESETS.ahmed_001
  }

  const handleLogin = useCallback(async (userId, password) => {
    setLoginLoading(true)
    setLoginError('')
    try {
      const auth = await api.login(userId, password)
      const profile = await api.getUser(userId)
      const historyRes = await api.getUserHistory(userId)

      setCurrentUser({ ...auth.user, ...profile })
      setCurrentUserHistory(historyRes.history || [])
      setIsAuthenticated(true)
      setActiveTab('dashboard')
    } catch (err) {
      setLoginError(err.message || 'Unable to sign in')
    } finally {
      setLoginLoading(false)
    }
  }, [])

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false)
    setCurrentUser(null)
    setCurrentUserHistory([])
    setActiveTab('dashboard')
    setAgentUpdates([])
    setResults(null)
    setPipelineStatus('idle')
    setErrorMsg(null)
  }, [])

  const formatError = (err) => {
    if (!err) return 'Pipeline failed'
    if (typeof err === 'string') return err
    if (typeof err === 'object') {
      try {
        return Object.entries(err)
          .map(([k, v]) => `${k}: ${String(v)}`)
          .join(' | ')
      } catch {
        return 'Pipeline failed'
      }
    }
    return String(err)
  }

  const handleRun = useCallback(async (userProfile) => {
    setAgentUpdates([])
    setResults(null)
    setErrorMsg(null)
    setPipelineStatus('running')
    setActiveTab('pipeline')

    try {
      const { run_id } = await api.runPipeline(userProfile)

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
            setErrorMsg(formatError(msg.error))
            setPipelineStatus('error')
          } else if (msg.type === 'error') {
            setErrorMsg(msg.message || 'Pipeline failed')
            setPipelineStatus('error')
          } else if (msg.type === 'timeout') {
            setErrorMsg('Pipeline stream timed out. Please run again.')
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

  if (!isAuthenticated) {
    if (showLoginPage) {
      return <LoginPage onLogin={(userId, password) => {
        handleLogin(userId, password)
      }} loading={loginLoading} error={loginError} onBack={() => {
        setShowLoginPage(false)
        setLoginError('')
      }} />
    }
    return <LandingPage onStart={() => setShowLoginPage(true)} />
  }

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
                  <span style={{ marginLeft: 6, color: 'var(--accent)', fontSize: '0.75rem' }}>Complete</span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="text-xs text-dim">Signed in as {currentUser?.name}</span>
          {pipelineStatus === 'running' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ffc832', fontSize: '0.8rem' }}>
              <span className="dot-pulse" />
              <span>Pipeline running...</span>
            </div>
          )}
          {pipelineStatus === 'complete' && (
            <span style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: 600 }}>Pipeline complete</span>
          )}
          {pipelineStatus === 'error' && (
            <span style={{ color: 'var(--red)', fontSize: '0.8rem' }}>Error</span>
          )}
          <button className="btn-ghost" style={{ padding: '8px 16px', fontSize: '0.8rem' }} onClick={handleLogout}>Log Out</button>
          <button className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.875rem' }} onClick={() => setActiveTab('setup')}>
            New Run
          </button>
        </div>
      </nav>

      {/* Error banner */}
      {errorMsg && (
        <div style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', padding: '12px 2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#ff6b6b', fontSize: '0.875rem' }}>Error: {errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
        </div>
      )}

      {/* Pages */}
      {activeTab === 'dashboard' && (
        <DashboardPage
          currentUser={currentUser}
          history={currentUserHistory}
          onOpenSetup={() => setActiveTab('setup')}
        />
      )}
      {activeTab === 'setup' && (
        <SetupPage
          onRun={handleRun}
          currentUser={currentUser}
        />
      )}
      {activeTab === 'pipeline' && (
        <PipelinePage
          agentUpdates={agentUpdates}
          userName={currentUser?.name}
          userId={currentUser?.user_id}
        />
      )}
      {activeTab === 'output' && (
        <OutputPage
          result={results?.[currentUser?.user_id]}
        />
      )}
    </div>
  )
}
