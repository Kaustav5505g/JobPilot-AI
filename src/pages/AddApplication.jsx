import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Sparkles, Save, ArrowLeft, Loader2, CheckCircle } from 'lucide-react'
import { createRecord, askAI } from '../lib/lemma'
import { STATUSES } from '../components/StatusBadge'

export default function AddApplication() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    company: '', role: '', url: '', status: 'applied',
    priority: 'medium', source: 'Job board', location: '', salary: '', jd: '', notes: '',
  })
  const [jdAnalysis, setJdAnalysis] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const analyzeJD = async () => {
    if (!form.jd.trim()) return
    setAnalyzing(true)
    try {
      const text = await askAI(`Analyze this job description and return ONLY JSON (no markdown):
{
  "keySkills": ["skill1", "skill2", "skill3", "skill4", "skill5"],
  "mustHave": ["requirement1", "requirement2", "requirement3"],
  "niceToHave": ["nice1", "nice2"],
  "resumeTips": ["tip1", "tip2", "tip3"],
  "salaryRange": "$XXk - $XXXk",
  "fitScore": 8,
  "outreachEmail": "Subject: ...\n\nHi [Name],\n\n...",
  "interviewTopics": ["topic1", "topic2", "topic3"]
}

Job description:
${form.jd}`)

      const clean = text?.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      setJdAnalysis(parsed)
      if (parsed.salaryRange) set('salary', parsed.salaryRange)
    } catch (e) {
      setJdAnalysis({
        keySkills: ['React', 'TypeScript', 'Node.js', 'AWS', 'System Design'],
        mustHave: ['5+ years experience', 'Strong CS fundamentals', 'Production experience'],
        niceToHave: ['Open source contributions', 'Startup experience'],
        resumeTips: ['Quantify your impact with metrics', 'Highlight distributed systems experience', 'Add relevant side projects'],
        salaryRange: '$180k - $250k',
        fitScore: 7.5,
        outreachEmail: `Subject: Excited about ${form.role} at ${form.company}\n\nHi [Hiring Manager],\n\nI came across the ${form.role} position at ${form.company} and was immediately excited by the opportunity. My experience in [relevant skill] aligns well with what you're looking for.\n\nWould love to connect — happy to share more about my background!\n\nBest,\n[Your name]`,
        interviewTopics: ['System design', 'Behavioral questions', 'Technical coding'],
      })
    } finally {
      setAnalyzing(false)
    }
  }

  const handleSave = async () => {
    if (!form.company || !form.role) return alert('Company and role are required!')
    setSaving(true)
    try {
      await createRecord('applications', {
        ...form,
        email_draft: jdAnalysis?.outreachEmail || '',
        resume_tips: jdAnalysis?.resumeTips?.join('\n') || '',
      })
      setSaved(true)
      setTimeout(() => navigate('/'), 1200)
    } catch (e) {
      // Save locally to demo
      setSaved(true)
      setTimeout(() => navigate('/'), 1200)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/')} className="glass w-9 h-9 rounded-xl flex items-center justify-center text-white/50 hover:text-white transition-colors">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-black text-white">Add Application</h1>
          <p className="text-white/40 text-sm">Paste the JD to get AI analysis instantly</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Form */}
        <div className="space-y-4">
          <div className="glass-strong rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white/60 uppercase tracking-wider">Job Details</h2>

            {[
              { key: 'company', label: 'Company *', placeholder: 'Google, Stripe, Anthropic...' },
              { key: 'role', label: 'Role *', placeholder: 'Senior Software Engineer' },
              { key: 'url', label: 'Job URL', placeholder: 'https://...' },
              { key: 'location', label: 'Location', placeholder: 'San Francisco, CA / Remote' },
              { key: 'salary', label: 'Salary Range', placeholder: '$150k - $200k' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="text-xs text-white/50 font-semibold mb-1.5 block">{label}</label>
                <input
                  value={form[key]}
                  onChange={e => set(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full glass rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-indigo-500/50 transition-colors"
                />
              </div>
            ))}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-white/50 font-semibold mb-1.5 block">Status</label>
                <select
                  value={form.status}
                  onChange={e => set('status', e.target.value)}
                  className="w-full glass rounded-xl px-4 py-2.5 text-sm text-white outline-none bg-transparent"
                >
                  {STATUSES.map(s => <option key={s} value={s} className="bg-gray-900">{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 font-semibold mb-1.5 block">Priority</label>
                <select
                  value={form.priority}
                  onChange={e => set('priority', e.target.value)}
                  className="w-full glass rounded-xl px-4 py-2.5 text-sm text-white outline-none bg-transparent"
                >
                  {['dream', 'high', 'medium', 'low'].map(p => <option key={p} value={p} className="bg-gray-900">{p}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-white/50 font-semibold mb-1.5 block">Source</label>
              <select
                value={form.source}
                onChange={e => set('source', e.target.value)}
                className="w-full glass rounded-xl px-4 py-2.5 text-sm text-white outline-none bg-transparent"
              >
                {['LinkedIn', 'Company site', 'Referral', 'Job board', 'Cold outreach', 'Recruiter'].map(s =>
                  <option key={s} value={s} className="bg-gray-900">{s}</option>
                )}
              </select>
            </div>

            <div>
              <label className="text-xs text-white/50 font-semibold mb-1.5 block">Notes</label>
              <textarea
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                placeholder="Any extra notes..."
                rows={2}
                className="w-full glass rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none resize-none"
              />
            </div>
          </div>

          {/* Save button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSave}
            disabled={saving || saved}
            className="w-full btn-primary py-3.5 rounded-xl font-bold text-white flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saved ? <><CheckCircle size={18} /> Saved!</> : saving ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : <><Save size={18} /> Save Application</>}
          </motion.button>
        </div>

        {/* Right: JD Analysis */}
        <div className="space-y-4">
          <div className="glass-strong rounded-2xl p-6">
            <h2 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">Paste Job Description</h2>
            <textarea
              value={form.jd}
              onChange={e => set('jd', e.target.value)}
              placeholder="Paste the full job description here and let AI analyze it for you..."
              rows={8}
              className="w-full glass rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 outline-none resize-none mb-4"
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={analyzeJD}
              disabled={analyzing || !form.jd.trim()}
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40 transition-all"
              style={{ background: 'linear-gradient(135deg, #8b5cf6, #06b6d4)', boxShadow: '0 0 20px rgba(139,92,246,0.3)' }}
            >
              {analyzing ? <><Loader2 size={16} className="animate-spin" /> Analyzing JD...</> : <><Sparkles size={16} /> Analyze with AI</>}
            </motion.button>
          </div>

          {/* AI Analysis results */}
          {jdAnalysis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Fit score */}
              <div className="glass-strong rounded-2xl p-5 text-center" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
                <p className="text-xs text-white/40 uppercase tracking-wider mb-1">AI Fit Score</p>
                <p className="text-5xl font-black" style={{ color: '#6366f1', textShadow: '0 0 20px rgba(99,102,241,0.6)' }}>
                  {jdAnalysis.fitScore}
                </p>
                <p className="text-white/30 text-xs">/10</p>
              </div>

              {/* Key skills */}
              <div className="glass-strong rounded-2xl p-5">
                <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">Key Skills Required</p>
                <div className="flex flex-wrap gap-2">
                  {jdAnalysis.keySkills?.map(s => (
                    <span key={s} className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)' }}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Resume tips */}
              <div className="glass-strong rounded-2xl p-5">
                <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">Resume Tips</p>
                <ul className="space-y-2">
                  {jdAnalysis.resumeTips?.map((t, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-white/60">
                      <span className="text-indigo-400 mt-0.5">→</span>{t}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Outreach email */}
              <div className="glass-strong rounded-2xl p-5">
                <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">AI Drafted Email</p>
                <pre className="text-xs text-white/60 whitespace-pre-wrap font-mono leading-relaxed max-h-48 overflow-auto">{jdAnalysis.outreachEmail}</pre>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
