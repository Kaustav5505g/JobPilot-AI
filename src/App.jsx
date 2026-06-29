import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import AuroraBackground from './components/AuroraBackground'
import Dashboard from './pages/Dashboard'
import AddApplication from './pages/AddApplication'
import ApplicationDetail from './pages/ApplicationDetail'
import AIAssistant from './pages/AIAssistant'

function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  )
}

function AppLayout() {
  const location = useLocation()
  return (
    <div className="flex min-h-screen">
      {/* Top accent line */}
      <div className="fixed top-0 left-0 right-0 h-px z-50" style={{ background: 'linear-gradient(90deg, transparent, #6366f1, #8b5cf6, transparent)' }} />
      <Navbar />
      <main className="flex-1 ml-56 p-8 relative z-10 min-h-screen">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><Dashboard /></PageWrapper>} />
            <Route path="/add" element={<PageWrapper><AddApplication /></PageWrapper>} />
            <Route path="/application/:id" element={<PageWrapper><ApplicationDetail /></PageWrapper>} />
            <Route path="/ai" element={<PageWrapper><AIAssistant /></PageWrapper>} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuroraBackground />
      <AppLayout />
    </BrowserRouter>
  )
}
