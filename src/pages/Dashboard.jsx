import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Plus, TrendingUp, Briefcase, Star, Clock, RefreshCw, ExternalLink, Trash2, ChevronRight } from 'lucide-react'
import { getRecords, deleteRecord } from '../lib/lemma'
import StatusBadge from '../components/StatusBadge'
import AnimatedList from '../components/reactbits/AnimatedList'
import BlurText from '../components/reactbits/BlurText'
import ShinyText from '../components/reactbits/ShinyText'

const DEMO_APPS = [
  { id: '1', company: 'Datadog', role: 'Senior SWE, Metrics Platform', status: 'applied', priority: 'medium', source: 'Cold outreach', location: 'New York, NY', salary: '$200k' },
  { id: '2', company: 'Anthropic', role: 'Member of Technical Staff, Inference', status: 'sourcing', priority: 'dream', source: 'Company site', location: 'San Francisco, CA', salary: '$310k' },
  { id: '3', company: 'Notion', role: 'Engineering Manager, Platform', status: 'drafting', priority: 'medium', source: 'Company site', location: 'San Francisco, CA', salary: '$280k' },
  { id: '4', company: 'Linear', role: 'Staff Backend Engineer', status: 'interviewing', priority: 'high', source: 'Referral', location: 'New York, NY', salary: '$260k' },
  { id: '5', company: 'Stripe', role: 'Senior Platform Engineer', status: 'recruiter_screen', priority: 'dream', source: 'LinkedIn', location: 'Remote (US)', salary: '$215k+' },
]

const PRIORITY_COLORS = { dream: '#f59e0b', high: '#ef4444', medium: '#6366f1', low: '#475569' }

function AppCard({ app, onDelete }) {
  const navigate = useNavigate()
  return (
    <div
      className="glass-md rounded-2xl p-4 flex items-center gap-4 card-hover relative group cursor-pointer"
      onClick={() => navigate(`/application/${app.id}`, { state: { app } })}
    >
      {/* Company avatar */}
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-base flex-shrink-0 relative"
        style={{ background: `linear-gradient(135deg, ${PRIORITY_COLORS[app.priority] || '#4f46e5'}20, ${PRIORITY_COLORS[app.priority] || '#4f46e5'}08)`, border: `1px solid ${PRIORITY_COLORS[app.priority] || '#4f46e5'}30` }}>
        {app.company?.[0] || '?'}
        {app.priority === 'dream' && (
          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 flex items-center justify-center">
            <Star size={7} className="text-amber-900 fill-amber-900" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-white text-sm">{app.company}</p>
        </div>
        <p className="text-xs text-white/40 truncate mt-0.5">{app.role}</p>
        <p className="text-[10px] text-white/25 mt-0.5">{app.location} · {app.source}</p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {app.salary && <span className="text-xs font-semibold text-emerald-400 hidden md:block">{app.salary}</span>}
        <StatusBadge status={app.status} />
        <ChevronRight size={14} className="text-white/20 group-hover:text-white/50 transition-colors" />
      </div>

      {/* Delete on hover */}
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(app.id) }}
        className="absolute top-2 right-2 w-6 h-6 rounded-lg glass flex items-center justify-center text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
      >
        <Trash2 size={10} />
      </button>
    </div>
  )
}

export default function Dashboard() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const navigate = useNavigate()

  const load = async () => {
    setLoading(true)
    try {
      const data = await getRecords('applications')
      setApps(data.length > 0 ? data : DEMO_APPS)
    } catch { setApps(DEMO_APPS) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Remove this application?')) return
    await deleteRecord('applications', id).catch(() => {})
    setApps(prev => prev.filter(a => a.id !== id))
  }

  const filtered = filter === 'all' ? apps : apps.filter(a => a.status === filter)

  const stats = [
    { label: 'Total', value: apps.length, icon: Briefcase, color: '#6366f1' },
    { label: 'Interviewing', value: apps.filter(a => ['interviewing','recruiter_screen'].includes(a.status)).length, icon: TrendingUp, color: '#f59e0b' },
    { label: 'Dream Jobs', value: apps.filter(a => a.priority === 'dream').length, icon: Star, color: '#8b5cf6' },
    { label: 'Pending', value: apps.filter(a => ['applied','drafting'].includes(a.status)).length, icon: Clock, color: '#06b6d4' },
  ]

  const listItems = filtered.map(app => (
    <AppCard key={app.id} app={app} onDelete={handleDelete} />
  ))

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <BlurText text="Job Pipeline" className="text-3xl font-black text-white" delay={80} stepDuration={0.4} />
          <p className="text-white/35 text-sm mt-1">
            <ShinyText text="Track every application, all in one place." color="#475569" shineColor="#94a3b8" speed={4} />
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="glass px-3 py-2 rounded-xl text-xs text-white/40 hover:text-white flex items-center gap-1.5 transition-colors">
            <RefreshCw size={12} /> Sync
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/add')}
            className="btn-indigo px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5"
          >
            <Plus size={14} /> Add Job
          </motion.button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s, i) => {
          const Icon = s.icon
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="glass-md rounded-2xl p-4 relative overflow-hidden"
              style={{ border: `1px solid ${s.color}15` }}
            >
              <div className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none"
                style={{ background: `radial-gradient(circle, ${s.color}10 0%, transparent 70%)`, transform: 'translate(30%, -30%)' }} />
              <Icon size={15} style={{ color: s.color }} className="mb-3 opacity-70" />
              <p className="text-3xl font-black text-white">{s.value}</p>
              <p className="text-xs text-white/30 mt-0.5 font-medium">{s.label}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {['all', 'applied', 'interviewing', 'recruiter_screen', 'sourcing', 'drafting', 'offer', 'rejected'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
              filter === f
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                : 'glass text-white/35 hover:text-white/70 border border-transparent'
            }`}
          >
            {f === 'all' ? 'All Apps' : f.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            {f !== 'all' && <span className="ml-1 text-white/20">{apps.filter(a => a.status === f).length}</span>}
          </button>
        ))}
      </div>

      {/* Animated List */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton h-[72px]" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-white/20">
          <Briefcase size={36} className="mx-auto mb-4 opacity-20" />
          <p className="font-semibold">No applications here</p>
          <p className="text-sm mt-1 text-white/15">Add your first job to get started</p>
        </div>
      ) : (
        <AnimatedList
          items={listItems}
          showGradients={false}
          enableArrowNavigation={false}
          displayScrollbar={false}
        />
      )}
    </div>
  )
}
