import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Sparkles, Copy, CheckCheck, Loader2, FileText, Mail, BookOpen, TrendingUp } from 'lucide-react'
import { getRecords, updateRecord, askAI } from '../lib/lemma'
import StatusBadge, { STATUSES } from '../components/StatusBadge'

export default function ApplicationDetail() {
  const { id } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const [app, setApp] = useState(state?.app || null)
  const [tab, setTab] = useState('overview')
  const [generating, setGenerating] = useState(null)
  const [copied, setCopied] = useState(false)
  const [aiContent, setAiContent] = useState({})

  useEffect(() => {
    if (!app) {
      getRecords('applications').then(data => {
        const found = data.find(a => a.id === id)
        if (found) setApp(found)
        else navigate('/')
      })
    }
  }, [id])

  const generate = async (type) => {
    setGenerating(type)
    try {
      let prompt = ''
      if (type === 'email') {
        prompt = `Write a professional cold outreach email for this job application. Make it personal, concise, and compelling. Return ONLY the email text (subject + body).
Company: ${app.company}
Role: ${app.role}
Location: ${app.location || 'Not specified'}
Notes: ${app.notes || 'None'}`
      } else if (type === 'interview') {
        prompt = `Generate comprehensive interview prep for this role. Return ONLY JSON:
{
  "likelyQuestions": ["q1", "q2", "q3", "q4", "q5"],
  "starStories": ["story1 topic", "story2 topic", "story3 topic"],
  "companyResearch": ["point1", "point2", "point3"],
  "questionsToAsk": ["q1", "q2", "q3"],
  "redFlags": ["flag1", "flag2"],
  "tips": ["tip1", "tip2", "tip3"]
}
Company: ${app.company}, Role: ${app.role}`
      } else if (type === 'resume') {
        prompt = `Give specific resume tailoring tips for this application. Return ONLY JSON:
{
  "highlights": ["what to emphasize 1", "what to emphasize 2", "what to emphasize 3"],
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "bullets": ["example bullet 1 with metrics", "example bullet 2 with metrics"],
  "remove": ["what to remove or downplay"],
  "score": 8.2
}
Company: ${app.company}, Role: ${app.role}, Notes: ${app.notes || 'none'}`
      }

      const text = await askAI(prompt)
      const clean = text?.replace(/```json|```/g, '').trim()

      if (type === 'email') {
        setAiContent(prev => ({ ...prev, email: text }))
      } else {
        setAiContent(prev => ({ ...prev, [type]: JSON.parse(clean) }))
      }
    } catch (e) {
      if (type === 'email') {
        setAiContent(prev => ({ ...prev, email: `Subject: Interest in ${app.role} at ${app.company}\n\nHi [Hiring Manager],\n\nI'm reaching out about the ${app.role} position at ${app.company}. Your work on [specific product/achievement] really caught my attention.\n\nI bring [X years] of experience in [relevant skill] and have [specific achievement]. I'd love to explore if there's a fit.\n\nWould you be open to a 15-minute chat?\n\nBest,\n[Your Name]` }))
      } else if (type === 'interview') {
        setAiContent(prev => ({ ...prev, interview: {
          likelyQuestions: ['Tell me about yourself', 'Why this company?', 'Describe a challenging project', 'How do you handle disagreements?', 'Where do you see yourself in 5 years?'],
          starStories: ['Leadership example', 'Technical problem solving', 'Cross-team collaboration'],
          companyResearch: ['Recent product launches', 'Company culture and values', 'Competitive landscape'],
          questionsToAsk: ['What does success look like in 90 days?', 'What are the biggest technical challenges?', 'How does the team collaborate?'],
          redFlags: ['Be ready to explain any gaps', 'Prepare for salary negotiation'],
          tips: ['Research the interviewers on LinkedIn', 'Prepare 3 strong STAR stories', 'Know their tech stack cold'],
        }}))
      } else if (type === 'resume') {
        setAiContent(prev => ({ ...prev, resume: {
          highlights: ['Emphasize system design experience', 'Highlight team leadership', 'Showcase measurable impact'],
          keywords: ['TypeScript', 'React', 'Node.js', 'AWS', 'Microservices'],
          bullets: ['Led migration of monolith to microservices, reducing latency by 40%', 'Built real-time dashboard serving 50k+ concurrent users'],
          remove: ['Downplay older technologies not relevant to this role'],
          score: 7.8,
        }}))
      }
    } finally {
      setGenerating(null)
    }
  }

  const copy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!app) return <div className="text-white/40 text-center py-20">Loading...</div>

  const TABS = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'email', label: 'Outreach Email', icon: Mail },
    { id: 'interview', label: 'Interview Prep', icon: BookOpen },
    { id: 'resume', label: 'Resume Tips', icon: TrendingUp },
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => navigate('/')} className="glass w-9 h-9 rounded-xl flex items-center justify-center text-white/50 hover:text-white transition-colors mt-1 flex-shrink-0">
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-black text-white">{app.company}</h1>
            <StatusBadge status={app.status} />
            {app.priority === 'dream' && <span className="text-amber-400 text-sm">★ Dream Company</span>}
          </div>
          <p className="text-white/50 mt-1">{app.role}</p>
          <p className="text-white/30 text-sm">{app.location} · via {app.source}</p>
        </div>
        {app.salary && <span className="text-emerald-400 font-bold">{app.salary}</span>}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-0">
        {TABS.map(({ id: tid, label, icon: Icon }) => (
          <button
            key={tid}
            onClick={() => setTab(tid)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all -mb-px ${
              tab === tid
                ? 'text-indigo-400 border-indigo-400'
                : 'text-white/40 border-transparent hover:text-white'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Overview */}
        {tab === 'overview' && (
          <div className="glass-strong rounded-2xl p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Company', value: app.company },
                { label: 'Role', value: app.role },
                { label: 'Status', value: <StatusBadge status={app.status} /> },
                { label: 'Priority', value: app.priority },
                { label: 'Location', value: app.location || '—' },
                { label: 'Salary', value: app.salary || '—' },
                { label: 'Source', value: app.source || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="glass rounded-xl p-4">
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-1">{label}</p>
                  <p className="text-sm font-semibold text-white">{value}</p>
                </div>
              ))}
            </div>
            {app.notes && (
              <div className="glass rounded-xl p-4">
                <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Notes</p>
                <p className="text-sm text-white/70">{app.notes}</p>
              </div>
            )}
            {app.url && (
              <a href={app.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
                View Job Posting →
              </a>
            )}
          </div>
        )}

        {/* Email tab */}
        {tab === 'email' && (
          <div className="space-y-4">
            {!aiContent.email ? (
              <div className="glass-strong rounded-2xl p-10 text-center">
                <Mail size={32} className="text-indigo-400 mx-auto mb-4" />
                <p className="text-white/60 mb-6">Generate an AI-crafted outreach email for this role</p>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => generate('email')}
                  disabled={generating === 'email'}
                  className="btn-primary px-8 py-3 rounded-xl font-semibold text-white flex items-center gap-2 mx-auto"
                >
                  {generating === 'email' ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><Sparkles size={16} /> Generate Email</>}
                </motion.button>
              </div>
            ) : (
              <div className="glass-strong rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-bold text-white">Outreach Email</p>
                  <button onClick={() => copy(aiContent.email)} className="glass px-3 py-1.5 rounded-lg text-xs text-white/60 hover:text-white flex items-center gap-1.5">
                    {copied ? <><CheckCheck size={12} className="text-green-400" /> Copied!</> : <><Copy size={12} /> Copy</>}
                  </button>
                </div>
                <pre className="text-sm text-white/70 whitespace-pre-wrap font-sans leading-relaxed">{aiContent.email}</pre>
                <button onClick={() => generate('email')} className="mt-4 text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                  <Sparkles size={11} /> Regenerate
                </button>
              </div>
            )}
          </div>
        )}

        {/* Interview prep tab */}
        {tab === 'interview' && (
          <div className="space-y-4">
            {!aiContent.interview ? (
              <div className="glass-strong rounded-2xl p-10 text-center">
                <BookOpen size={32} className="text-indigo-400 mx-auto mb-4" />
                <p className="text-white/60 mb-6">Generate tailored interview prep for {app.company}</p>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  onClick={() => generate('interview')}
                  disabled={generating === 'interview'}
                  className="btn-primary px-8 py-3 rounded-xl font-semibold text-white flex items-center gap-2 mx-auto"
                >
                  {generating === 'interview' ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><Sparkles size={16} /> Generate Interview Prep</>}
                </motion.button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { key: 'likelyQuestions', title: 'Likely Questions', color: '#6366f1' },
                  { key: 'starStories', title: 'STAR Stories to Prepare', color: '#8b5cf6' },
                  { key: 'companyResearch', title: 'Research These Topics', color: '#06b6d4' },
                  { key: 'questionsToAsk', title: 'Questions to Ask Them', color: '#10b981' },
                  { key: 'tips', title: 'Pro Tips', color: '#f59e0b' },
                  { key: 'redFlags', title: 'Watch Out For', color: '#ef4444' },
                ].map(({ key, title, color }) => (
                  <div key={key} className="glass-strong rounded-2xl p-5" style={{ border: `1px solid ${color}18` }}>
                    <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color }}>{title}</p>
                    <ul className="space-y-2">
                      {aiContent.interview[key]?.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-white/60">
                          <span style={{ color }} className="mt-0.5 flex-shrink-0">•</span>{item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Resume tips tab */}
        {tab === 'resume' && (
          <div className="space-y-4">
            {!aiContent.resume ? (
              <div className="glass-strong rounded-2xl p-10 text-center">
                <TrendingUp size={32} className="text-indigo-400 mx-auto mb-4" />
                <p className="text-white/60 mb-6">Get AI resume tailoring tips for this specific role</p>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  onClick={() => generate('resume')}
                  disabled={generating === 'resume'}
                  className="btn-primary px-8 py-3 rounded-xl font-semibold text-white flex items-center gap-2 mx-auto"
                >
                  {generating === 'resume' ? <><Loader2 size={16} className="animate-spin" /> Analyzing...</> : <><Sparkles size={16} /> Get Resume Tips</>}
                </motion.button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Resume score */}
                <div className="glass-strong rounded-2xl p-6 text-center" style={{ border: '1px solid rgba(99,102,241,0.3)' }}>
                  <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Resume Match Score</p>
                  <p className="text-5xl font-black" style={{ color: '#6366f1', textShadow: '0 0 20px rgba(99,102,241,0.6)' }}>
                    {aiContent.resume.score}
                  </p>
                  <p className="text-white/30 text-xs">/10</p>
                </div>

                {/* Keywords */}
                <div className="glass-strong rounded-2xl p-5">
                  <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">Keywords to Include</p>
                  <div className="flex flex-wrap gap-2">
                    {aiContent.resume.keywords?.map(k => (
                      <span key={k} className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)' }}>
                        {k}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Highlights & bullets */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="glass-strong rounded-2xl p-5">
                    <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">What to Highlight</p>
                    <ul className="space-y-2">
                      {aiContent.resume.highlights?.map((h, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-white/60">
                          <span className="text-indigo-400">→</span>{h}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="glass-strong rounded-2xl p-5">
                    <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">Example Bullets</p>
                    <ul className="space-y-2">
                      {aiContent.resume.bullets?.map((b, i) => (
                        <li key={i} className="text-xs text-white/60 leading-relaxed glass rounded-lg p-2">
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  )
}
