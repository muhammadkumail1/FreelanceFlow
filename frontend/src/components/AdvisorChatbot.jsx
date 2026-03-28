import { useState } from 'react';

export default function AdvisorChatbot({ user_id = 'ahmed_001' }) {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: "Hi! Ask me specific questions about your withdrawal options.\nExamples:\n- 'I need 100k by tomorrow'\n- 'Fastest option for 50k?'\n- 'How much will I get on Wise?'\n- 'What if I wait a week?'",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    // Add user message to chat
    const userMsg = { type: 'user', text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/advisor/flexible', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id, query: input }),
      });

      const data = await response.json();

      if (data.success) {
        const rec = data.recommendation;
        const bestRec = rec.best_recommendation || {};
        
        // Safe extraction with fallbacks
        const hours = bestRec.in_hours ? Number(bestRec.in_hours) : 0;
        const days = bestRec.in_days ? Number(bestRec.in_days) : (hours / 24);
        const willDeliver = bestRec.will_deliver_pkr ? Number(bestRec.will_deliver_pkr) : 0;

        const botResponse = `For your need: ${input}

RECOMMENDED: ${bestRec.platform?.toUpperCase() || 'N/A'}
Delivers: Rs.${willDeliver.toLocaleString()}
Time: ${hours > 0 ? hours : '?'} hours (${days > 0 ? days.toFixed(1) : '?'} days)
Viable: ${bestRec.meets_your_need === true ? 'Yes ✓' : 'No ✗'}

Reason: ${bestRec.explanation || 'Analyzing your constraint...'}

${bestRec.alternative ? `Alternative: ${bestRec.alternative}` : ''}

${rec.advice || ''}`;

        setMessages((prev) => [...prev, { type: 'bot', text: botResponse }]);
      } else {
        const errorMsg = data.error || 'Could not process your query. Please try another question.';
        setMessages((prev) => [
          ...prev,
          { type: 'bot', text: `Unable to process: ${errorMsg}` },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { type: 'bot', text: `Connection error: ${error.message}. Make sure backend is running on :8000.` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        border: '1px solid #2d3436',
        borderRadius: '8px',
        padding: '16px',
        backgroundColor: '#0f1419',
        color: '#e0e0e0',
        fontFamily: 'Courier New, monospace',
        maxWidth: '600px',
        margin: '24px 0',
      }}
    >
      <h3 style={{ margin: '0 0 16px 0', color: '#b5ff2b' }}>Flexible Advisor</h3>

      <div
        style={{
          maxHeight: '300px',
          overflowY: 'auto',
          marginBottom: '12px',
          paddingRight: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              backgroundColor: msg.type === 'user' ? '#1a472a' : '#1a1e24',
              borderLeft: `3px solid ${msg.type === 'user' ? '#b5ff2b' : '#666'}`,
              fontSize: '12px',
              lineHeight: '1.4',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {msg.type === 'user' ? 'You: ' : 'Advisor: '}
            {msg.text}
          </div>
        ))}
        {loading && (
          <div style={{ color: '#888', fontSize: '12px', fontStyle: 'italic' }}>
            Thinking...
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          placeholder="Ask anything... 'I need 50k by tomorrow'"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          disabled={loading}
          style={{
            flex: 1,
            padding: '8px 12px',
            backgroundColor: '#151b20',
            border: '1px solid #333',
            borderRadius: '4px',
            color: '#fff',
            fontSize: '13px',
            fontFamily: 'inherit',
            outline: 'none',
            cursor: loading ? 'wait' : 'text',
          }}
        />
        <button
          onClick={handleSendMessage}
          disabled={loading || !input.trim()}
          style={{
            padding: '8px 16px',
            backgroundColor: loading ? '#444' : '#b5ff2b',
            border: 'none',
            borderRadius: '4px',
            color: '#0a0e0f',
            fontWeight: 'bold',
            cursor: loading ? 'wait' : 'pointer',
            fontSize: '13px',
          }}
        >
          {loading ? 'Analyzing...' : 'Ask'}
        </button>
      </div>

      <div style={{ fontSize: '11px', color: '#666', marginTop: '12px' }}>
        Examples: "I need 100k ASAP" | "Fastest option" | "Can I get 50k today?"
      </div>
    </div>
  );
}
