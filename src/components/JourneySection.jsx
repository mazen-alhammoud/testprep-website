import { motion } from 'framer-motion'
import { useRef, useEffect, memo } from 'react'
import { useInView } from '../hooks/useInView'

const BLUE = '#1740A9'
const BLUE_LIGHT = '#4B7BF5'

const steps = [
  {
    number: '01',
    label: 'Diagnose',
    desc: 'We map how you think.',
    detail: 'Not a placement test — a behavioral analysis of your reasoning patterns, timing instincts, and knowledge gaps.',
    icon: (color) => (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="10" stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="16" cy="16" r="4" fill={color} fillOpacity="0.3" />
        <circle cx="16" cy="16" r="1.5" fill={color} />
        <line x1="16" y1="2" x2="16" y2="6" stroke={color} strokeWidth="1" strokeOpacity="0.4" />
        <line x1="16" y1="26" x2="16" y2="30" stroke={color} strokeWidth="1" strokeOpacity="0.4" />
        <line x1="2" y1="16" x2="6" y2="16" stroke={color} strokeWidth="1" strokeOpacity="0.4" />
        <line x1="26" y1="16" x2="30" y2="16" stroke={color} strokeWidth="1" strokeOpacity="0.4" />
      </svg>
    ),
  },
  {
    number: '02',
    label: 'Model',
    desc: 'We build your performance profile.',
    detail: 'A living digital twin that tracks 40+ dimensions of your ability — updated after every interaction.',
    icon: (color) => (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <polygon points="16,4 28,12 28,24 16,28 4,24 4,12" stroke={color} strokeWidth="1.5" fill={color} fillOpacity="0.05" />
        <polygon points="16,8 24,13 24,22 16,25 8,22 8,13" stroke={color} strokeWidth="1" strokeOpacity="0.3" fill={color} fillOpacity="0.1" />
        <circle cx="16" cy="16" r="2" fill={color} />
      </svg>
    ),
  },
  {
    number: '03',
    label: 'Optimize',
    desc: 'We compute your highest-impact actions.',
    detail: 'The engine evaluates thousands of possible study paths and selects the one with the greatest score-per-minute return.',
    icon: (color) => (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path d="M6 16 L13 16" stroke={color} strokeWidth="1" strokeOpacity="0.2" />
        <path d="M6 10 L13 16" stroke={color} strokeWidth="1" strokeOpacity="0.2" />
        <path d="M6 22 L13 16" stroke={color} strokeWidth="1" strokeOpacity="0.2" />
        <path d="M6 7 L13 16" stroke={color} strokeWidth="1" strokeOpacity="0.1" />
        <path d="M6 25 L13 16" stroke={color} strokeWidth="1" strokeOpacity="0.1" />
        <path d="M13 16 L26 16" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="26" cy="16" r="3" fill={color} fillOpacity="0.2" />
        <circle cx="26" cy="16" r="1.5" fill={color} />
      </svg>
    ),
  },
  {
    number: '04',
    label: 'Simulate',
    desc: 'We train under real conditions.',
    detail: 'Adaptive practice that mirrors actual test pressure — timed, scored, and calibrated to your current level.',
    icon: (color) => (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <rect x="5" y="8" width="22" height="16" rx="2" stroke={color} strokeWidth="1.5" fill={color} fillOpacity="0.05" />
        <line x1="5" y1="12" x2="27" y2="12" stroke={color} strokeWidth="1" strokeOpacity="0.2" />
        <rect x="8" y="15" width="6" height="2" rx="0.5" fill={color} fillOpacity="0.3" />
        <rect x="8" y="19" width="10" height="1.5" rx="0.5" fill={color} fillOpacity="0.15" />
        <circle cx="23" cy="18" r="3" stroke={color} strokeWidth="1" strokeOpacity="0.4" />
        <path d="M22 18 L23.5 18 L23.5 16" stroke={color} strokeWidth="1" strokeOpacity="0.5" />
      </svg>
    ),
  },
  {
    number: '05',
    label: 'Stabilize',
    desc: 'We eliminate variance.',
    detail: 'Your score becomes consistent and predictable. No surprises on test day — just the number you prepared for.',
    icon: (color) => (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path d="M4 24 Q8 22 12 18 Q16 14 20 10 Q24 8 28 8" stroke={color} strokeWidth="1" strokeOpacity="0.15" />
        <path d="M4 20 Q8 18 12 15 Q16 13 20 11 Q24 10 28 10" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <path d="M4 26 Q8 23 12 20 Q16 15 20 12 Q24 11 28 11" stroke={color} strokeWidth="1" strokeOpacity="0.15" />
        <circle cx="28" cy="10" r="2.5" fill={color} fillOpacity="0.25" />
        <circle cx="28" cy="10" r="1" fill={color} />
      </svg>
    ),
  },
]

// ─── Connection Line Canvas ─────────────────────────────────────────────────

const ConnectionLine = memo(function ConnectionLine() {
  const canvasRef = useRef(null)
  const [viewRef, inView] = useInView('100px')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !inView) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const w = canvas.parentElement.getBoundingClientRect().width
    const h = 4
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let time = 0
    let animId

    const animate = () => {
      ctx.clearRect(0, 0, w, h)

      // Base line
      ctx.beginPath()
      ctx.moveTo(0, 2)
      ctx.lineTo(w, 2)
      ctx.strokeStyle = `${BLUE}15`
      ctx.lineWidth = 1
      ctx.stroke()

      // Traveling pulse
      time += 0.003
      const pulseX = ((time % 1) * (w + 80)) - 40
      const grad = ctx.createLinearGradient(pulseX - 40, 0, pulseX + 40, 0)
      grad.addColorStop(0, `${BLUE_LIGHT}00`)
      grad.addColorStop(0.5, `${BLUE_LIGHT}60`)
      grad.addColorStop(1, `${BLUE_LIGHT}00`)
      ctx.beginPath()
      ctx.moveTo(Math.max(0, pulseX - 40), 2)
      ctx.lineTo(Math.min(w, pulseX + 40), 2)
      ctx.strokeStyle = grad
      ctx.lineWidth = 2
      ctx.stroke()

      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [inView])

  return (
    <div ref={viewRef} className="hidden lg:block absolute top-[52px] left-0 right-0 z-0">
      <canvas ref={canvasRef} className="w-full" style={{ height: 4 }} />
    </div>
  )
})

// ─── Step Card ──────────────────────────────────────────────────────────────

function StepCard({ step, index, total }) {
  return (
    <motion.div
      className="group relative flex flex-col items-center text-center"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {/* Step node */}
      <motion.div
        className="relative z-10 w-[72px] h-[72px] rounded-2xl border flex items-center justify-center bg-white"
        style={{ borderColor: `${BLUE}15` }}
        whileHover={{ borderColor: `${BLUE}40`, y: -4 }}
        transition={{ duration: 0.3 }}
      >
        {/* Background glow on hover */}
        <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: `radial-gradient(circle, ${BLUE}08 0%, transparent 70%)` }} />

        {step.icon(BLUE_LIGHT)}
      </motion.div>

      {/* Number */}
      <span className="mt-4 text-[10px] font-bold tracking-[0.25em] uppercase"
        style={{ color: `${BLUE_LIGHT}80` }}>
        {step.number}
      </span>

      {/* Label */}
      <h3 className="mt-1 text-base font-800 text-[#111827] tracking-tight">
        {step.label}
      </h3>

      {/* One-liner */}
      <p className="mt-1.5 text-sm font-semibold text-[#4B5563]">
        {step.desc}
      </p>

      {/* Detail — shows on hover */}
      <p className="mt-2 text-[11px] text-[#9CA3AF] leading-relaxed max-w-[200px] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        {step.detail}
      </p>
    </motion.div>
  )
}

// ─── Progress indicator (mobile) ────────────────────────────────────────────

function MobileProgress() {
  return (
    <div className="flex lg:hidden justify-center gap-1.5 mt-8">
      {steps.map((_, i) => (
        <motion.div
          key={i}
          className="h-1 rounded-full"
          style={{ width: 24, backgroundColor: `${BLUE}20` }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
        />
      ))}
    </div>
  )
}

// ─── JOURNEY SECTION ────────────────────────────────────────────────────────

export default function JourneySection() {
  return (
    <section className="relative bg-[#F8F9FB] overflow-hidden py-20 sm:py-28">
      {/* Ambient */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full blur-[140px]"
          style={{ backgroundColor: `${BLUE}04` }} />
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section header */}
        <motion.div className="text-center max-w-2xl mx-auto mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#9CA3AF]">
            Your Journey
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-900 text-[#111827] tracking-tight leading-[1.1]">
            From Baseline to Target —{' '}
            <span style={{ color: BLUE_LIGHT }}>Systematically.</span>
          </h2>
          <p className="mt-4 text-sm text-[#6B7280] leading-relaxed max-w-lg mx-auto">
            Five phases. Each one builds on the last.
            No guesswork. No wasted effort. Just a clear, engineered path to your score.
          </p>
        </motion.div>

        {/* Steps — horizontal on desktop, vertical on mobile */}
        <div className="relative">
          {/* Connection line (desktop) */}
          <ConnectionLine />

          {/* Desktop: horizontal row */}
          <div className="hidden lg:grid lg:grid-cols-5 gap-6">
            {steps.map((step, i) => (
              <StepCard key={step.label} step={step} index={i} total={steps.length} />
            ))}
          </div>

          {/* Mobile: vertical list */}
          <div className="flex flex-col gap-8 lg:hidden">
            {steps.map((step, i) => (
              <motion.div
                key={step.label}
                className="flex items-start gap-5"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                {/* Left — icon + connector */}
                <div className="flex flex-col items-center shrink-0">
                  <div className="w-14 h-14 rounded-xl border flex items-center justify-center bg-white"
                    style={{ borderColor: `${BLUE}15` }}>
                    {step.icon(BLUE_LIGHT)}
                  </div>
                  {i < steps.length - 1 && (
                    <div className="w-px h-8 mt-2" style={{ backgroundColor: `${BLUE}15` }} />
                  )}
                </div>

                {/* Right — text */}
                <div className="pt-1">
                  <span className="text-[10px] font-bold tracking-[0.25em] uppercase"
                    style={{ color: `${BLUE_LIGHT}80` }}>
                    {step.number}
                  </span>
                  <h3 className="mt-0.5 text-base font-800 text-[#111827] tracking-tight">{step.label}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#4B5563]">{step.desc}</p>
                  <p className="mt-1.5 text-[11px] text-[#9CA3AF] leading-relaxed">{step.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <MobileProgress />
        </div>

        {/* ─── MENTOR LAYER ─────────────────────────────────────────── */}
        <motion.div
          className="mt-12 relative rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          {/* Top accent */}
          <div className="absolute top-0 left-8 right-8 h-px" style={{
            background: `linear-gradient(to right, transparent, ${BLUE}20, transparent)`
          }} />

          {/* Spanning label */}
          <div className="px-6 sm:px-8 pt-6 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${BLUE}08` }}>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="6" r="3" stroke={BLUE_LIGHT} strokeWidth="1.5" />
                    <path d="M3 16C3 13 5.5 11 9 11C12.5 11 15 13 15 16" stroke={BLUE_LIGHT} strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#9CA3AF]">Human Layer</span>
                  <h3 className="text-base font-800 text-[#111827] tracking-tight">Your Mentor — Across Every Phase</h3>
                </div>
              </div>
            </div>
            <p className="text-[11px] text-[#9CA3AF] max-w-xs leading-relaxed sm:text-right">
              The system computes. Your mentor interprets, motivates, and adapts the plan to your life.
            </p>
          </div>

          {/* Mentor cards */}
          <div className="px-6 sm:px-8 pb-6 pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                role: 'Strategy Coach',
                phases: '01 – 03',
                desc: 'Translates your diagnostic into a plan you understand. Runs weekly strategy check-ins to keep your path optimal.',
                touchpoints: ['Initial deep-dive call', 'Weekly strategy sync', 'Mid-course recalibration'],
              },
              {
                role: 'Subject Expert',
                phases: '03 – 04',
                desc: 'Fills the gaps the system identifies. Live sessions targeting your specific weak points — not generic lessons.',
                touchpoints: ['Targeted concept sessions', 'Live Q&A on weak areas', 'Real-time problem solving'],
              },
              {
                role: 'Accountability Partner',
                phases: '04 – 05',
                desc: 'Keeps you on pace. Monitors your consistency, manages test-day anxiety, and ensures you peak at the right moment.',
                touchpoints: ['Daily check-ins', 'Pre-test confidence call', 'Score stabilization review'],
              },
            ].map((mentor, i) => (
              <motion.div
                key={mentor.role}
                className="group relative rounded-xl border border-[#F3F4F6] hover:border-[#E5E7EB] bg-[#F8F9FB] p-4 sm:p-5 transition-colors duration-300"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.25 + i * 0.1 }}
              >
                {/* Tutor photo placeholder */}
                <div className="w-10 h-10 rounded-full bg-[#E5E7EB] border border-[#D1D5DB] flex items-center justify-center mb-3">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="5.5" r="2.5" stroke="#9CA3AF" strokeWidth="1.2" />
                    <path d="M3 14C3 11.5 5 10 8 10C11 10 13 11.5 13 14" stroke="#9CA3AF" strokeWidth="1.2" />
                  </svg>
                </div>

                {/* Role + phase badge */}
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-800 text-[#111827] tracking-tight">{mentor.role}</h4>
                  <span className="text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded"
                    style={{ backgroundColor: `${BLUE}08`, color: `${BLUE_LIGHT}` }}>
                    Phase {mentor.phases}
                  </span>
                </div>

                <p className="text-[11px] text-[#6B7280] leading-relaxed mb-3">{mentor.desc}</p>

                {/* Touchpoints */}
                <div className="flex flex-col gap-1.5">
                  {mentor.touchpoints.map((tp, j) => (
                    <div key={j} className="flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: `${BLUE_LIGHT}60` }} />
                      <span className="text-[10px] text-[#9CA3AF] font-mono">{tp}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Spanning connection line — maps mentors to journey phases */}
          <div className="px-6 sm:px-8 pb-5">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${BLUE}15, transparent)` }} />
              <span className="text-[9px] font-mono text-[#D1D5DB] shrink-0">system + human = outcome</span>
              <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${BLUE}15, transparent)` }} />
            </div>
          </div>
        </motion.div>

        {/* Bottom — baseline to target summary */}
        <motion.div
          className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#D1D5DB]" />
            <span className="text-sm text-[#9CA3AF] font-mono">Baseline</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-16 sm:w-24 h-px" style={{ background: `linear-gradient(to right, #D1D5DB, ${BLUE_LIGHT})` }} />
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="M0 5 L9 5 L6 2 M9 5 L6 8" stroke={BLUE_LIGHT} strokeWidth="1.5" fill="none" />
            </svg>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: BLUE_LIGHT }} />
            <span className="text-sm font-bold font-mono" style={{ color: BLUE }}>Target Score</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
