import { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../services/chatService';

const SUGGESTIONS = [
  'What is a healthy blood pressure?',
  'How to lower blood sugar naturally?',
  'Signs of high heart rate?',
  'Best exercises for heart health',
];

const WELCOME = `Hello! I'm your AI health assistant. I can help you understand your health metrics, answer medical questions, and provide wellness guidance.

What would you like to know today?`;

const ChatUI = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: WELCOME },
  ]);
  const [input, setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textRef   = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const history = () => messages.map(({ role, content }) => ({ role, content }));

  const sendMsg = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setMessages((p) => [...p, { role: 'user', content: msg }]);
    setInput('');
    setLoading(true);
    try {
      const data = await sendChatMessage(msg, history());
      setMessages((p) => [...p, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages((p) => [...p, {
        role: 'assistant',
        content: '⚠️ Something went wrong. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
  };

  return (
    <div className="card chat-card">
      {/* Header */}
      <div className="chat-top">
        <h3>🤖 AI Health Assistant</h3>
        <div className="chat-online">
          <div className="online-dot" />
          Online
        </div>
      </div>

      {/* Messages */}
      <div className="chat-msgs">
        {messages.map((m, i) => (
          <div key={i} className={`cbubble ${m.role}`}>
            <div className="cavatar">
              {m.role === 'assistant' ? '🤖' : '👤'}
            </div>
            <div className="cmsg">{m.content}</div>
          </div>
        ))}

        {loading && (
          <div className="cbubble assistant">
            <div className="cavatar">🤖</div>
            <div className="cmsg">
              <div className="typing-dots">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggestions (show only before first user message) */}
      {messages.length <= 1 && (
        <div className="chat-suggestions">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="sug-pill" onClick={() => sendMsg(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="chat-input-row">
        <textarea
          ref={textRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask about your health… (⏎ to send)"
          rows={2}
          disabled={loading}
        />
        <button
          className="btn-primary send-btn"
          onClick={() => sendMsg()}
          disabled={loading || !input.trim()}
        >
          Send →
        </button>
      </div>
    </div>
  );
};

export default ChatUI;