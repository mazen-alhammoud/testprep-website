import { motion, useMotionValue, useTransform, animate } from 'framer-motion'
import { useRef, useEffect, memo } from 'react'
import { useInView } from '../hooks/useInView'

const BLUE = '#1740A9'
const BLUE_LIGHT = '#4B7BF5'

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] },
})

// ─── Animated Counter ────────────────────────────────────────────────────────

function Counter({ from, to, duration = 1.5, delay = 0, prefix = '', suffix = '' }) {
  const [ref, inView] = useInView('0px')
  const motionVal = useMotionValue(from)
  const rounded = useTransform(motionVal, (v) => Math.round(v))
  const nodeRef = useRef(null)

  useEffect(() => {
    if (!inView) return
    const controls = animate(motionVal, to, {
      duration,
      delay,
      ease: [0.25, 0.46, 0.45, 0.94],
    })
    return controls.stop
  }, [inView, motionVal, to, duration, delay])

  useEffect(() => {
    return rounded.on('change', (v) => {
      if (nodeRef.current) nodeRef.current.textContent = `${prefix}${v}${suffix}`
    })
  }, [rounded, prefix, suffix])

  return <span ref={(el) => { nodeRef.current = el; ref.current = el }} />
}

// ─── A: Before → After Transformations ───────────────────────────────────────

const transformations = [
  { before: 980, after: 1290, gain: 310, name: 'Student A', weeks: 6 },
  { before: 1100, after: 1420, gain: 320, name: 'Student B', weeks: 8 },
  { before: 1050, after: 1340, gain: 290, name: 'Student C', weeks: 5 },
]

const TransformationCards = memo(function TransformationCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {transformations.map((t, i) => (
        <motion.div
          key={i}
          className="group relative rounded-xl border border-[#E5E7EB] bg-white/80 p-5 overflow-hidden"
          {...reveal(0.1 + i * 0.1)}
          whileHover={{ borderColor: `${BLUE}30`, y: -2 }}
          transition={{ duration: 0.3 }}
        >
          {/* Top accent */}
          <div className="absolute top-0 left-4 right-4 h-px" style={{
            background: `linear-gradient(to right, transparent, ${BLUE}25, transparent)`
          }} />

          <div className="text-[9px] font-bold tracking-[0.2em] uppercase text-[#D1D5DB] mb-4">
            {t.name} · {t.weeks} weeks
          </div>

          {/* Score transition */}
          <div className="flex items-center gap-3">
            <span className="text-2xl font-900 text-[#9CA3AF] tabular-nums">
              <Counter from={0} to={t.before} delay={0.3 + i * 0.15} />
            </span>

            {/* Arrow */}
            <div className="flex items-center gap-1">
              <div className="w-6 h-px bg-gradient-to-r from-[#D1D5DB] to-[#9CA3AF]" />
              <svg width="8" height="8" viewBox="0 0 8 8">
                <path d="M0 4 L7 4 L5 2 M7 4 L5 6" stroke="rgba(0,0,0,0.25)" strokeWidth="1" fill="none" />
              </svg>
            </div>

            <span className="text-2xl font-900 text-[#111827]tabular-nums">
              <Counter from={0} to={t.after} delay={0.5 + i * 0.15} />
            </span>
          </div>

          {/* Gain badge */}
          <div className="mt-3 flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs font-800 text-emerald-400 tabular-nums"
              style={{ backgroundColor: 'rgba(52,211,153,0.08)' }}>
              +<Counter from={0} to={t.gain} delay={0.7 + i * 0.15} />
            </span>
            <span className="text-[9px] text-[#D1D5DB] font-mono">pts improvement</span>
          </div>

          {/* Mini progress visualization */}
          <div className="mt-4 flex gap-0.5">
            {Array.from({ length: 20 }, (_, j) => {
              const progress = t.after / 1600
              const filled = j / 20 < progress
              return (
                <motion.div
                  key={j}
                  className="flex-1 h-1 rounded-full"
                  style={{ backgroundColor: filled ? `${BLUE_LIGHT}40` : 'rgba(0,0,0,0.04)' }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: 0.6 + j * 0.02 + i * 0.1 }}
                />
              )
            })}
          </div>
        </motion.div>
      ))}
    </div>
  )
})

// ─── B: Distribution Shift — Canvas Bell Curve ──────────────────────────────

const DistributionShift = memo(function DistributionShift() {
  const canvasRef = useRef(null)
  const [viewRef, inView] = useInView('100px')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !inView) return
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    const rect = canvas.parentElement.getBoundingClientRect()
    const w = rect.width
    const h = 180
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const gaussian = (x, mean, std) =>
      Math.exp(-0.5 * ((x - mean) / std) ** 2) / (std * Math.sqrt(2 * Math.PI))

    let time = 0
    let animId

    const animate = () => {
      ctx.clearRect(0, 0, w, h)
      time = Math.min(time + 0.008, 1)

      // Axes
      ctx.strokeStyle = `${BLUE}10`
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(30, h - 25)
      ctx.lineTo(w - 10, h - 25)
      ctx.stroke()

      // X-axis labels
      ctx.font = '500 7px monospace'
      ctx.fillStyle = 'rgba(0,0,0,0.35)'
      ctx.textAlign = 'center'
      ;[900, 1000, 1100, 1200, 1300, 1400, 1500].forEach((v, i) => {
        const x = 30 + (i / 6) * (w - 50)
        ctx.fillText(v.toString(), x, h - 12)
        // Tick
        ctx.beginPath()
        ctx.moveTo(x, h - 25)
        ctx.lineTo(x, h - 22)
        ctx.strokeStyle = `${BLUE}10`
        ctx.stroke()
      })

      const xScale = (score) => 30 + ((score - 900) / 600) * (w - 50)
      const yScale = (density) => h - 28 - density * 28000

      // "Before" curve — fading out
      const beforeOpacity = Math.max(0.15, 1 - time * 0.85)
      ctx.beginPath()
      for (let score = 900; score <= 1500; score += 2) {
        const density = gaussian(score, 1050, 80)
        const x = xScale(score)
        const y = yScale(density)
        score === 900 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.lineTo(xScale(1500), h - 28)
      ctx.lineTo(xScale(900), h - 28)
      ctx.closePath()
      ctx.fillStyle = `rgba(0,0,0,${beforeOpacity * 0.06})`
      ctx.fill()
      ctx.beginPath()
      for (let score = 900; score <= 1500; score += 2) {
        const density = gaussian(score, 1050, 80)
        const x = xScale(score)
        const y = yScale(density)
        score === 900 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.strokeStyle = `rgba(0,0,0,${beforeOpacity * 0.25})`
      ctx.lineWidth = 1
      ctx.stroke()

      // "After" curve — sliding in
      const afterMean = 1050 + time * 240
      const afterStd = 80 - time * 15
      ctx.beginPath()
      for (let score = 900; score <= 1500; score += 2) {
        const density = gaussian(score, afterMean, afterStd)
        const x = xScale(score)
        const y = yScale(density)
        score === 900 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.lineTo(xScale(1500), h - 28)
      ctx.lineTo(xScale(900), h - 28)
      ctx.closePath()
      const grad = ctx.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, `${BLUE}20`)
      grad.addColorStop(1, `${BLUE}05`)
      ctx.fillStyle = grad
      ctx.fill()

      ctx.beginPath()
      for (let score = 900; score <= 1500; score += 2) {
        const density = gaussian(score, afterMean, afterStd)
        const x = xScale(score)
        const y = yScale(density)
        score === 900 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.strokeStyle = BLUE_LIGHT
      ctx.lineWidth = 2
      ctx.stroke()

      // Mean markers
      if (time > 0.1) {
        // Before mean line
        const bx = xScale(1050)
        ctx.beginPath()
        ctx.moveTo(bx, h - 28)
        ctx.lineTo(bx, yScale(gaussian(1050, 1050, 80)))
        ctx.strokeStyle = `rgba(0,0,0,${beforeOpacity * 0.15})`
        ctx.lineWidth = 1
        ctx.setLineDash([2, 4])
        ctx.stroke()
        ctx.setLineDash([])

        // After mean line
        const ax = xScale(afterMean)
        ctx.beginPath()
        ctx.moveTo(ax, h - 28)
        ctx.lineTo(ax, yScale(gaussian(afterMean, afterMean, afterStd)))
        ctx.strokeStyle = `${BLUE_LIGHT}60`
        ctx.lineWidth = 1
        ctx.setLineDash([2, 4])
        ctx.stroke()
        ctx.setLineDash([])
      }

      // Shift arrow
      if (time > 0.5) {
        const arrowOpacity = Math.min(1, (time - 0.5) * 4)
        const fromX = xScale(1050)
        const toX = xScale(afterMean)
        const arrowY = 18

        ctx.beginPath()
        ctx.moveTo(fromX + 5, arrowY)
        ctx.lineTo(toX - 5, arrowY)
        ctx.strokeStyle = `rgba(52,211,153,${arrowOpacity * 0.5})`
        ctx.lineWidth = 1.5
        ctx.setLineDash([])
        ctx.stroke()

        // Arrow head
        ctx.beginPath()
        ctx.moveTo(toX - 8, arrowY - 3)
        ctx.lineTo(toX - 3, arrowY)
        ctx.lineTo(toX - 8, arrowY + 3)
        ctx.strokeStyle = `rgba(52,211,153,${arrowOpacity * 0.5})`
        ctx.lineWidth = 1.5
        ctx.stroke()

        // Label
        const midX = (fromX + toX) / 2
        ctx.font = `700 9px sans-serif`
        ctx.fillStyle = `rgba(52,211,153,${arrowOpacity * 0.7})`
        ctx.textAlign = 'center'
        ctx.fillText('+240 pts', midX, arrowY - 6)
      }

      // Legend
      ctx.font = '500 7px monospace'
      ctx.textAlign = 'left'
      // Before
      ctx.fillStyle = 'rgba(0,0,0,0.35)'
      ctx.beginPath()
      ctx.arc(w - 110, 14, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillText('Before', w - 103, 17)
      // After
      ctx.fillStyle = BLUE_LIGHT
      ctx.beginPath()
      ctx.arc(w - 60, 14, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = `${BLUE_LIGHT}B3`
      ctx.fillText('After', w - 53, 17)

      if (time < 1) {
        animId = requestAnimationFrame(animate)
      }
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [inView])

  return (
    <motion.div
      ref={viewRef}
      className="relative rounded-xl border border-[#E5E7EB] bg-white/80 p-5 sm:p-6 overflow-hidden"
      {...reveal(0.15)}
      whileHover={{ borderColor: `${BLUE}33` }}
    >
      <div className="absolute top-0 left-6 right-6 h-px" style={{
        background: `linear-gradient(to right, transparent, ${BLUE}25, transparent)`
      }} />

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
        <div>
          <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#D1D5DB]">Distribution Shift</span>
          <h3 className="mt-2 text-lg font-800 text-[#111827] tracking-tight">The Entire Cohort Moves Right</h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-[#D1D5DB]">Cohort avg:</span>
          <span className="text-sm font-800 text-emerald-400">+240 pts</span>
        </div>
      </div>

      <div className="rounded-lg overflow-hidden border border-[#F3F4F6]">
        <canvas ref={canvasRef} className="w-full" style={{ height: 180, display: 'block' }} />
      </div>
    </motion.div>
  )
})

// ─── C: Velocity Stat ───────────────────────────────────────────────────────

const VelocityStat = memo(function VelocityStat() {
  return (
    <motion.div
      className="relative rounded-xl border border-[#E5E7EB] bg-white/80 p-5 sm:p-6 overflow-hidden"
      {...reveal(0.25)}
      whileHover={{ borderColor: `${BLUE}33` }}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
        {/* Main stat */}
        <div className="flex items-baseline gap-3">
          <motion.span
            className="text-5xl sm:text-6xl font-900 text-[#111827]tabular-nums leading-none"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            +<Counter from={0} to={120} delay={0.4} />
          </motion.span>
          <div className="flex flex-col">
            <span className="text-sm font-800 text-[#374151]">pts</span>
            <span className="text-[10px] text-[#9CA3AF] font-mono">in 4 weeks</span>
          </div>
        </div>

        {/* Separator */}
        <div className="hidden sm:block w-px h-12 bg-[#E5E7EB]" />

        {/* Context stats */}
        <div className="flex gap-6">
          <div className="flex flex-col">
            <span className="text-lg font-800 text-[#1f2937]">30 pts</span>
            <span className="text-[9px] text-[#D1D5DB] font-mono">per week avg</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-800 text-[#1f2937]">4.3 pts</span>
            <span className="text-[9px] text-[#D1D5DB] font-mono">per hour studied</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-800 text-[#1f2937]">3.2×</span>
            <span className="text-[9px] text-[#D1D5DB] font-mono">vs self-study</span>
          </div>
        </div>
      </div>

      {/* Velocity bar */}
      <div className="mt-5 h-1.5 rounded-full bg-white overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(to right, ${BLUE}, ${BLUE_LIGHT})` }}
          initial={{ width: '0%' }}
          whileInView={{ width: '82%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, delay: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        />
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-[8px] text-[#D1D5DB] font-mono">Week 0</span>
        <span className="text-[8px] text-[#D1D5DB] font-mono">Week 4</span>
        <span className="text-[8px] text-[#D1D5DB] font-mono">Target</span>
      </div>
    </motion.div>
  )
})

// ─── PROOF SECTION ──────────────────────────────────────────────────────────

export default function ProofSection() {
  return (
    <section className="relative bg-[#F8F9FB] overflow-hidden py-20 sm:py-28">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-[140px]"
          style={{ backgroundColor: `${BLUE}04` }} />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section header */}
        <motion.div className="max-w-2xl mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#D1D5DB]">
            Proof of Outcomes
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-900 text-[#111827]tracking-tight leading-[1.1]">
            Engineered Results,
            <br />
            <span style={{ color: BLUE_LIGHT }}>Not Promised Ones.</span>
          </h2>
          <p className="mt-4 text-sm text-[#6B7280] leading-relaxed max-w-lg">
            Real score transformations from real students.
            Not testimonials — data.
          </p>
        </motion.div>

        <div className="flex flex-col gap-4">
          {/* A: Before → After */}
          <TransformationCards />

          {/* B: Distribution Shift */}
          <DistributionShift />

          {/* C: Velocity */}
          <VelocityStat />
        </div>
      </div>
    </section>
  )
}
