import Aurora from './reactbits/Aurora'

export default function AuroraBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <div className="absolute inset-0 grid-bg opacity-100" />
      <div className="absolute inset-0 opacity-40">
        <Aurora
          colorStops={['#1e1b4b', '#4f46e5', '#0c4a6e']}
          amplitude={1.0}
          blend={0.5}
          speed={0.4}
        />
      </div>
      {/* Radial vignette */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.08) 0%, transparent 60%)'
      }} />
    </div>
  )
}
