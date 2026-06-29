import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Send, Sparkles, Loader2 } from 'lucide-react'
import { askAI } from '../lib/lemma'

const SUGGESTIONS = [
  'How do I prepare for a system design interview at FAANG?',
  'Write me a cold email template for a referral request',
  'What salary should I negotiate for a Senior SWE role in SF?',
  'How do I follow up after a recruiter screen?',
  'What are the most common behavioral interview questions?',
]

export default function AIAssistant() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm your JobPilot AI assistant 🚀 I can help with interview prep, cold outreach emails, salary negotiation, resume tips, and job hunt strategy. What do you need?",
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)
    try {
      const history = messages.map(m =>
        (m.role === 'user' ? 'User' : 'Assistant') + ': ' + m.content
      ).join('\n')
      const reply = await askAI(
        'You are JobPilot AI, an expert career coach. Help with interviews, outreach, salary, resume tips. Be concise and actionable.\n\n' +
        history + '\nUser: ' + msg + '\nAssistant:'
      )
      setMessages(prev => [...prev, { role: 'assistant', content: reply || 'Sorry, I could not get a response. Please try again.' }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'I need a Gemini API key to respond. Add VITE_GEMINI_API_KEY to your .env file!' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">AI Assistant</h1>
        <p className="text-white/40 text-sm">Your personal career coach, powered by Gemini AI</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto space-y-4 pr-2 mb-4">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
              m.role === 'assistant'
                ? 'bg-indigo-500/20 border border-indigo-500/30'
                : 'bg-white/10'
            }`}>
              {m.role === 'assistant'
                ? <Bot size={15} className="text-indigo-400" />
                : <div className="w-4 h-4 rounded-full bg-white/40" />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              m.role === 'user'
                ? 'bg-indigo-500/20 text-white border border-indigo-500/20'
                : 'glass text-white/80'
            }`}>
              {m.content}
            </div>
          </motion.div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <Bot size={15} className="text-indigo-400" />
            </div>
            <div className="glass rounded-2xl px-4 py-3 flex items-center gap-2">
              <Loader2 size={14} className="text-indigo-400 animate-spin" />
              <span className="text-sm text-white/40">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => send(s)}
              className="glass px-3 py-1.5 rounded-full text-xs text-white/60 hover:text-white hover:border-indigo-500/30 transition-all"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="glass-strong rounded-2xl p-1 flex gap-2" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Ask about interviews, salary, outreach emails..."
          className="flex-1 bg-transparent text-white placeholder-white/25 text-sm px-4 py-3 outline-none"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="btn-primary w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 m-1 disabled:opacity-30"
        >
          <Send size={16} className="text-white" />
        </motion.button>
      </div>
    </div>
  )
}
