const API_BASE = (import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000').replace(/\/$/, '')
const WS_BASE = (import.meta.env.VITE_WS_BASE || API_BASE.replace(/^http/, 'ws')).replace(/\/$/, '')

export const api = {
  async login(user_id, password) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id, password }),
    })
    if (!res.ok) throw new Error('Invalid credentials')
    return res.json()
  },

  async runPipeline(userProfile) {
    const res = await fetch(`${API_BASE}/api/pipeline/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: userProfile }),
    })
    if (!res.ok) throw new Error(`Pipeline start failed: ${res.status}`)
    return res.json()
  },

  async getUser(userId) {
    const res = await fetch(`${API_BASE}/api/users/${userId}`)
    if (!res.ok) throw new Error('User not found')
    return res.json()
  },

  async getUserHistory(userId) {
    const res = await fetch(`${API_BASE}/api/users/${userId}/history`)
    if (!res.ok) throw new Error('History not found')
    return res.json()
  },

  connectWebSocket(runId, onMessage, onError) {
    const ws = new WebSocket(`${WS_BASE}/ws/pipeline/${runId}`)
    ws.onmessage = (e) => {
      try {
        onMessage(JSON.parse(e.data))
      } catch (err) {
        console.error('WS parse error', err)
      }
    }
    ws.onerror = (e) => onError && onError(e)
    ws.onclose = () => console.log('WebSocket closed')
    return ws
  },
}

export default api
