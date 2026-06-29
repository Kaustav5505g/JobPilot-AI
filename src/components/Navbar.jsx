import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, Plus, Bot, Briefcase } from 'lucide-react'
import ShinyText from './reactbits/ShinyText'

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/add', icon: Plus, label: 'Add Job' },
  { to: '/ai', icon: Bot, label: 'AI Coach' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  return (
    <motion.aside
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="fixed left-0 top-0 h-full w-56 z-50 flex flex-col"
      style={{ background: 'rgba(3,7,18,0.85)', backdropFilter: 'blur(24px)', borderRight: '1px solid rgba(255,255,255,0.06)' }}
    >
      {/* Logo */}
      <div className="px-5 py-6 border-b border-white/5">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>
            <Briefcase size={15} className="text-white" />
          </div>
          <div>
            <ShinyText text="JobPilot" className="font-black text-sm tracking-tight" color="#94a3b8" shineColor="#e2e8f0" speed={3} />
            <p className="text-[10px] text-white/25 font-medium -mt-0.5">AI Command Centre</p>
          </div>
        </Link>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ to, icon: Icon, label }) => {
          const active = pathname === to
          return (
            <Link key={to} to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative group ${
                active ? 'text-white' : 'text-white/40 hover:text-white/80'
              }`}
              style={active ? { background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)' } : {}}
            >
              <Icon size={15} className={active ? 'text-indigo-400' : 'text-white/30 group-hover:text-white/60'} />
              {label}
              {active && <motion.div layoutId="nav-dot" className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 pulse-glow" />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-glow" />
          <span className="text-[10px] text-white/30">Lemma SDK Connected</span>
        </div>
        <p className="text-[10px] text-white/15">Ship to Get Hired · Gappy AI</p>
      </div>
    </motion.aside>
  )
}
