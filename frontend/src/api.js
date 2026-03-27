const API_BASE = ''  // uses Vite proxy → http://localhost:8000
const WS_BASE = 'ws://localhost:8000'

export const api = {
  async runPipeline(user1, user2) {
    const res = await fetch(`${API_BASE}/api/pipeline/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user1, user2 }),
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
