import { motion } from 'framer-motion'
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

// ─── TILE 1: Data Signals — Canvas waveform + event markers ────────────────

const DataSignalsTile = memo(function DataSignalsTile() {
  const canvasRef = useRef(null)
  const [viewRef, inView] = useInView('200px')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !inView) return
    const ctx = canvas.getContext('2d')
    const w = 320, h = 160
    canvas.width = w * 2
    canvas.height = h * 2
    ctx.setTransform(2, 0, 0, 2, 0, 0)

    let time = 0
    let animId

    // Event markers
    const events = [
      { x: 65, label: 'Q12: wrong', color: 'rgba(248,113,113,0.7)' },
      { x: 130, label: 'guess', color: 'rgba(251,191,36,0.6)' },
      { x: 195, label: 'spike +34s', color: 'rgba(251,191,36,0.6)' },
      { x: 258, label: 'skip', color: 'rgba(248,113,113,0.7)' },
    ]

    const animate = () => {
      ctx.clearRect(0, 0, w, h)
      time += 0.02

      // Grid
      ctx.strokeStyle = `${BLUE}0A`
      ctx.lineWidth = 0.5
      for (let x = 0; x < w; x += 32) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
      }
      for (let y = 0; y < h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
      }

      // Noisy EKG-like waveform — main signal
      ctx.beginPath()
      for (let x = 0; x < w; x++) {
        const base = h * 0.45
        const noise = Math.sin(x * 0.08 + time * 2) * 12
          + Math.sin(x * 0.03 + time) * 8
          + Math.cos(x * 0.15 + time * 3) * 5
        // Sharp spikes at event locations
        let spike = 0
        events.forEach(e => {
          const dist = Math.abs(x - e.x)
          if (dist < 8) spike += (1 - dist / 8) * 30 * Math.sin(time * 5 + e.x)
        })
        const y = base + noise + spike
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = `${BLUE_LIGHT}50`
      ctx.lineWidth = 1.2
      ctx.stroke()

      // Second waveform (timing signal — below)
      ctx.beginPath()
      for (let x = 0; x < w; x++) {
        const base = h * 0.72
        const noise = Math.sin(x * 0.05 + time * 1.3) * 6
          + Math.cos(x * 0.12 + time * 0.7) * 4
        const y = base + noise
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = `${BLUE}30`
      ctx.lineWidth = 0.8
      ctx.stroke()

      // Event markers — vertical lines + labels
      events.forEach((e) => {
        ctx.beginPath()
        ctx.moveTo(e.x, 10)
        ctx.lineTo(e.x, h - 10)
        ctx.strokeStyle = e.color.replace(/[\d.]+\)$/, '0.15)')
        ctx.lineWidth = 1
        ctx.setLineDash([2, 4])
        ctx.stroke()
        ctx.setLineDash([])

        // Dot
        const yPos = h * 0.45 + Math.sin(e.x * 0.08 + time * 2) * 12
        ctx.beginPath()
        ctx.arc(e.x, yPos, 3, 0, Math.PI * 2)
        ctx.fillStyle = e.color
        ctx.fill()

        // Label
        ctx.font = '600 6.5px monospace'
        ctx.fillStyle = 'rgba(0,0,0,0.3)'
        ctx.fillText(e.label, e.x + 5, 18)
      })

      // Scanning line
      const scanX = (time * 40) % w
      ctx.beginPath()
      ctx.moveTo(scanX, 0)
      ctx.lineTo(scanX, h)
      const scanGrad = ctx.createLinearGradient(scanX, 0, scanX, h)
      scanGrad.addColorStop(0, 'rgba(75,123,245,0)')
      scanGrad.addColorStop(0.5, 'rgba(75,123,245,0.15)')
      scanGrad.addColorStop(1, 'rgba(75,123,245,0)')
      ctx.strokeStyle = scanGrad
      ctx.lineWidth = 2
      ctx.stroke()

      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [inView])

  return (
    <motion.div
      ref={viewRef}
      className="group relative rounded-2xl border border-[#E5E7EB] bg-white/80 p-6 sm:p-7 overflow-hidden h-full"
      {...reveal(0)} whileHover={{ borderColor: `${BLUE}33` }}
    >
      <div className="relative">
        <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#D1D5DB]">Perception Layer</span>
        <h3 className="mt-3 text-lg font-800 text-[#111827] tracking-tight">Every Action Becomes Signal</h3>
        <div className="mt-4 rounded-lg overflow-hidden border border-[#F3F4F6]">
          <canvas ref={canvasRef} className="w-full" style={{ height: 160 }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {['Response latency', 'Confidence proxy', 'Behavioral entropy'].map((t, i) => (
            <span key={i} className="text-[8px] font-mono text-[#D1D5DB]">{t}</span>
          ))}
        </div>
      </div>
    </motion.div>
  )
})

// ─── TILE 2: Student Model — Animated radar with breathing confidence ───────

const StudentModelTile = memo(function StudentModelTile() {
  const canvasRef = useRef(null)
  const [viewRef, inView] = useInView('200px')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !inView) return
    const ctx = canvas.getContext('2d')
    const size = 200
    canvas.width = size * 2
    canvas.height = size * 2
    ctx.setTransform(2, 0, 0, 2, 0, 0)

    const cx = size / 2, cy = size / 2, maxR = size * 0.38

    const skills = [
      { label: 'Algebra', base: 0.78 },
      { label: 'Inference', base: 0.62 },
      { label: 'Timing', base: 0.45 },
      { label: 'Stability', base: 0.70 },
      { label: 'Recall', base: 0.82 },
      { label: 'Strategy', base: 0.58 },
    ]
    const n = skills.length

    let time = 0
    let animId

    const animate = () => {
      ctx.clearRect(0, 0, size, size)
      time += 0.008

      // Grid rings
      ;[0.33, 0.66, 1].forEach((r) => {
        ctx.beginPath()
        ctx.arc(cx, cy, maxR * r, 0, Math.PI * 2)
        ctx.strokeStyle = `${BLUE}10`
        ctx.lineWidth = 0.5
        ctx.stroke()
      })

      // Spokes
      skills.forEach((_, i) => {
        const a = (i * 360 / n - 90) * (Math.PI / 180)
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(cx + Math.cos(a) * (maxR + 10), cy + Math.sin(a) * (maxR + 10))
        ctx.strokeStyle = `${BLUE}0C`
        ctx.lineWidth = 0.5
        ctx.stroke()
      })

      // Compute animated values
      const pts = skills.map((s, i) => {
        const a = (i * 360 / n - 90) * (Math.PI / 180)
        const pulse = Math.sin(time * 2 + i * 1.1) * 0.04
        const r = maxR * (s.base + pulse)
        return {
          x: cx + Math.cos(a) * r,
          y: cy + Math.sin(a) * r,
          lx: cx + Math.cos(a) * (maxR + 18),
          ly: cy + Math.sin(a) * (maxR + 18),
        }
      })

      // Confidence band (outer blur)
      const bandPts = skills.map((s, i) => {
        const a = (i * 360 / n - 90) * (Math.PI / 180)
        const spread = 0.12 + Math.sin(time + i) * 0.03
        const rOuter = maxR * (s.base + spread)
        return { x: cx + Math.cos(a) * rOuter, y: cy + Math.sin(a) * rOuter }
      })
      ctx.save()
      ctx.filter = 'blur(8px)'
      ctx.beginPath()
      bandPts.forEach((p, i) => { i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y) })
      ctx.closePath()
      ctx.fillStyle = `${BLUE}12`
      ctx.fill()
      ctx.restore()

      // Main radar fill
      ctx.beginPath()
      pts.forEach((p, i) => { i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y) })
      ctx.closePath()
      ctx.fillStyle = `${BLUE}18`
      ctx.fill()
      ctx.strokeStyle = `${BLUE_LIGHT}55`
      ctx.lineWidth = 1.2
      ctx.stroke()

      // Nodes + labels
      pts.forEach((p, i) => {
        // Glow
        ctx.beginPath()
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2)
        ctx.fillStyle = `${BLUE}15`
        ctx.fill()
        // Dot
        ctx.beginPath()
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = BLUE_LIGHT
        ctx.fill()
        // Label
        ctx.font = '600 6.5px sans-serif'
        ctx.fillStyle = 'rgba(0,0,0,0.35)'
        ctx.textAlign = 'center'
        ctx.fillText(skills[i].label.toUpperCase(), p.lx, p.ly + 2.5)
      })

      // Center θ
      ctx.font = 'bold 11px serif'
      ctx.fillStyle = 'rgba(0,0,0,0.12)'
      ctx.textAlign = 'center'
      ctx.fillText('θ', cx, cy + 4)

      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [inView])

  return (
    <motion.div
      ref={viewRef}
      className="group relative rounded-2xl border border-[#E5E7EB] bg-white/80 p-6 sm:p-7 overflow-hidden h-full"
      {...reveal(0.08)} whileHover={{ borderColor: `${BLUE}33` }}
    >
      <div className="relative">
        <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#D1D5DB]">Digital Twin</span>
        <h3 className="mt-3 text-lg font-800 text-[#111827] tracking-tight">A Living Model of You</h3>
        <div className="mt-3 flex justify-center">
          <canvas ref={canvasRef} style={{ width: 200, height: 200 }} />
        </div>
        <p className="mt-1 text-[10px] text-[#D1D5DB] font-mono text-center">
          State vector θ · confidence bands updating live
        </p>
      </div>
    </motion.div>
  )
})

// ─── TILE 3: Prediction — Animated trajectory with trailing confidence ──────

const PredictionTile = memo(function PredictionTile() {
  const canvasRef = useRef(null)
  const [viewRef, inView] = useInView('200px')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !inView) return
    const ctx = canvas.getContext('2d')
    const w = 300, h = 150
    canvas.width = w * 2
    canvas.height = h * 2
    ctx.setTransform(2, 0, 0, 2, 0, 0)

    let time = 0
    let animId

    const mainCurve = (x) => {
      const t = (x - 20) / (w - 40)
      return h * 0.85 - t * h * 0.58 - Math.sin(t * Math.PI) * 10
    }

    const animate = () => {
      ctx.clearRect(0, 0, w, h)
      time += 0.006

      // Axes
      ctx.strokeStyle = `${BLUE}10`
      ctx.lineWidth = 0.5
      ctx.beginPath(); ctx.moveTo(20, 10); ctx.lineTo(20, h - 15); ctx.lineTo(w - 10, h - 15); ctx.stroke()

      // Y-axis ticks
      ctx.font = '500 6px monospace'
      ctx.fillStyle = 'rgba(0,0,0,0.15)'
      ctx.textAlign = 'right'
      ;[1100, 1200, 1300, 1400].forEach((v, i) => {
        const y = h * 0.85 - i * (h * 0.58 / 3)
        ctx.fillText(v.toString(), 17, y + 2)
        ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(w - 10, y)
        ctx.strokeStyle = `${BLUE}06`; ctx.stroke()
      })

      // Faint alt trajectories
      ;[0.6, 0.8, 1.2].forEach((mult, pi) => {
        ctx.beginPath()
        for (let x = 20; x < w - 10; x++) {
          const t = (x - 20) / (w - 40)
          const y = h * 0.85 - t * h * 0.58 * mult - Math.sin(t * Math.PI * 0.8 + pi) * 6
          x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.strokeStyle = `${BLUE}0C`
        ctx.lineWidth = 0.6
        ctx.stroke()
      })

      // Confidence band — breathing
      const spread = 14 + Math.sin(time * 3) * 3
      ctx.beginPath()
      for (let x = 20; x < w - 10; x++) {
        const y = mainCurve(x) - spread * ((x - 20) / (w - 40))
        x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      for (let x = w - 11; x >= 20; x--) {
        const y = mainCurve(x) + spread * ((x - 20) / (w - 40))
        ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.fillStyle = `${BLUE}0D`
      ctx.fill()

      // Main trajectory — draw up to animated progress
      const progress = Math.min(1, time * 0.15)
      const endX = 20 + (w - 40) * progress

      ctx.beginPath()
      for (let x = 20; x <= endX; x++) {
        const y = mainCurve(x)
        x === 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      }
      ctx.strokeStyle = BLUE_LIGHT
      ctx.lineWidth = 2.5
      ctx.lineCap = 'round'
      ctx.stroke()

      // Head glow
      if (progress < 1) {
        const headY = mainCurve(endX)
        ctx.beginPath()
        ctx.arc(endX, headY, 6, 0, Math.PI * 2)
        ctx.fillStyle = `${BLUE}20`
        ctx.fill()
        ctx.beginPath()
        ctx.arc(endX, headY, 3, 0, Math.PI * 2)
        ctx.fillStyle = BLUE_LIGHT
        ctx.fill()
      }

      // Start marker
      ctx.beginPath()
      ctx.arc(20, mainCurve(20), 3, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(0,0,0,0.4)'
      ctx.fill()

      // End marker
      if (progress >= 1) {
        const endY = mainCurve(w - 10)
        ctx.beginPath()
        ctx.arc(w - 10, endY, 4, 0, Math.PI * 2)
        ctx.fillStyle = BLUE_LIGHT
        ctx.fill()
        // Pulse
        const pulse = Math.sin(time * 4) * 0.3 + 0.7
        ctx.beginPath()
        ctx.arc(w - 10, endY, 8, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(75,123,245,${pulse * 0.15})`
        ctx.fill()
      }

      // Labels
      ctx.textAlign = 'left'
      ctx.font = '600 7px monospace'
      ctx.fillStyle = 'rgba(0,0,0,0.3)'
      ctx.fillText('Today: 1180', 24, mainCurve(20) + 14)
      if (progress >= 1) {
        ctx.fillStyle = `${BLUE_LIGHT}B3`
        ctx.fillText('Target: 1300', w - 80, mainCurve(w - 10) - 10)
      }

      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [inView])

  return (
    <motion.div
      ref={viewRef}
      className="group relative rounded-2xl border border-[#E5E7EB] bg-white/80 p-6 sm:p-7 overflow-hidden h-full"
      {...reveal(0.16)} whileHover={{ borderColor: `${BLUE}33` }}
    >
      <div className="relative">
        <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#D1D5DB]">Prediction Layer</span>
        <h3 className="mt-3 text-lg font-800 text-[#111827] tracking-tight">See Your Score Before Test Day</h3>
        <div className="mt-4 rounded-lg overflow-hidden border border-[#F3F4F6]">
          <canvas ref={canvasRef} className="w-full" style={{ height: 150 }} />
        </div>
        <div className="mt-3 flex items-center gap-4">
          <span className="text-[10px] font-mono text-[#9CA3AF]">Projected: 1280 ± 30</span>
          <span className="text-[10px] font-mono text-emerald-400/50">93% confidence</span>
        </div>
      </div>
    </motion.div>
  )
})

// ─── TILE 4: Decision Engine — Canvas path tree with particle flow ──────────

const DecisionEngineTile = memo(function DecisionEngineTile() {
  const canvasRef = useRef(null)
  const [viewRef, inView] = useInView('200px')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !inView) return
    const ctx = canvas.getContext('2d')
    const w = 560, h = 200
    canvas.width = w * 2
    canvas.height = h * 2
    ctx.setTransform(2, 0, 0, 2, 0, 0)

    const pathCount = 7
    const chosenIdx = 3

    // Pre-compute bezier paths
    const paths = Array.from({ length: pathCount }, (_, i) => {
      const yEnd = 20 + (i * (h - 40) / (pathCount - 1))
      return { yEnd, chosen: i === chosenIdx }
    })

    const labels = ['Vocab drill', 'Passage speed', 'Reading comp.', 'Functions timing', 'Grammar rules', 'Data interp.', 'Geometry']

    // Particles flowing along chosen path
    const particles = Array.from({ length: 5 }, (_, i) => ({
      progress: i * 0.2,
      speed: 0.004 + Math.random() * 0.002,
    }))

    let time = 0
    let animId

    const bezierPoint = (t, y0, yEnd) => {
      const x = 30 + t * (w - 100)
      const yMid = (y0 + yEnd) / 2 + (yEnd - y0) * 0.15
      const mt = 1 - t
      const y = mt * mt * y0 + 2 * mt * t * yMid + t * t * yEnd
      return { x, y }
    }

    const animate = () => {
      ctx.clearRect(0, 0, w, h)
      time += 0.01

      const originY = h / 2

      // Origin glow
      const glowR = 12 + Math.sin(time * 3) * 3
      ctx.beginPath()
      ctx.arc(20, originY, glowR, 0, Math.PI * 2)
      ctx.fillStyle = `${BLUE}10`
      ctx.fill()
      ctx.beginPath()
      ctx.arc(20, originY, 5, 0, Math.PI * 2)
      ctx.fillStyle = `${BLUE}60`
      ctx.fill()

      // Draw paths
      paths.forEach((p, i) => {
        ctx.beginPath()
        for (let t = 0; t <= 1; t += 0.02) {
          const pt = bezierPoint(t, originY, p.yEnd)
          t === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)
        }
        ctx.strokeStyle = p.chosen ? `${BLUE_LIGHT}` : `${BLUE}15`
        ctx.lineWidth = p.chosen ? 2.5 : 0.8
        ctx.lineCap = 'round'
        ctx.stroke()

        // Glow on chosen
        if (p.chosen) {
          ctx.beginPath()
          for (let t = 0; t <= 1; t += 0.02) {
            const pt = bezierPoint(t, originY, p.yEnd)
            t === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)
          }
          ctx.strokeStyle = `${BLUE_LIGHT}20`
          ctx.lineWidth = 8
          ctx.stroke()
        }

        // End node
        const end = bezierPoint(1, originY, p.yEnd)
        ctx.beginPath()
        ctx.arc(end.x, end.y, p.chosen ? 5 : 2, 0, Math.PI * 2)
        ctx.fillStyle = p.chosen ? BLUE_LIGHT : `${BLUE}25`
        ctx.fill()

        // Label
        if (labels[i]) {
          ctx.font = `${p.chosen ? '700' : '500'} 7px sans-serif`
          ctx.fillStyle = p.chosen ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.1)'
          ctx.textAlign = 'left'
          ctx.fillText(labels[i], end.x + 10, end.y + 3)
        }
      })

      // Particles on chosen path
      const chosenP = paths[chosenIdx]
      particles.forEach((part) => {
        part.progress = (part.progress + part.speed) % 1
        const pt = bezierPoint(part.progress, originY, chosenP.yEnd)
        const op = Math.sin(part.progress * Math.PI) * 0.8

        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(75,123,245,${op})`
        ctx.fill()
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(75,123,245,${op * 0.15})`
        ctx.fill()
      })

      // Chosen endpoint pulse
      const endPt = bezierPoint(1, originY, chosenP.yEnd)
      const pulse = Math.sin(time * 3) * 0.3 + 0.7
      ctx.beginPath()
      ctx.arc(endPt.x, endPt.y, 10, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(75,123,245,${pulse * 0.1})`
      ctx.fill()

      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [inView])

  return (
    <motion.div
      ref={viewRef}
      className="group relative rounded-2xl border border-[#E5E7EB] bg-white/80 p-6 sm:p-8 overflow-hidden h-full lg:col-span-2"
      {...reveal(0)} whileHover={{ borderColor: `${BLUE}33` }}
    >
      <div className="absolute top-0 left-8 right-8 h-px" style={{
        background: `linear-gradient(to right, transparent, ${BLUE}40, transparent)`
      }} />
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[300px] h-[200px] rounded-full blur-[80px]"
        style={{ backgroundColor: `${BLUE}06` }} />

      <div className="relative">
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#D1D5DB]">Decision Engine</span>
          <span className="px-2 py-0.5 rounded text-[8px] font-bold tracking-wider uppercase"
            style={{ backgroundColor: `${BLUE}20`, color: BLUE_LIGHT }}>Core</span>
        </div>
        <h3 className="mt-3 text-xl sm:text-2xl font-800 text-[#111827] tracking-tight">We Compute Your Next Move</h3>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 items-center">
          <div className="rounded-lg overflow-hidden border border-[#F3F4F6]">
            <canvas ref={canvasRef} className="w-full" style={{ height: 200 }} />
          </div>

          <motion.div
            className="relative px-5 py-4 rounded-xl border overflow-hidden w-full lg:w-[200px]"
            style={{ borderColor: `${BLUE}30`, backgroundColor: `${BLUE}08` }}
            initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="absolute top-0 left-0 right-0 h-px" style={{
              background: `linear-gradient(to right, ${BLUE}50, transparent)`
            }} />
            <div className="text-[9px] font-bold tracking-[0.2em] uppercase" style={{ color: `${BLUE_LIGHT}80` }}>
              Optimal Action
            </div>
            <div className="mt-3 text-sm font-bold text-[#111827]/90">12 min → Functions timing</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-xs font-800 text-emerald-400">+18 pts</span>
              <span className="text-[9px] text-[#9CA3AF] font-mono">expected</span>
            </div>
            <div className="mt-2 text-[9px] text-[#D1D5DB] font-mono">High ROI · selected from 7 paths</div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
})

// ─── TILE 5: Intervention — Animated block selection with scan effect ────────

function InterventionTile() {
  const blocks = [
    { label: '6 Q → inference traps', time: '~4 min', selected: true, gain: '+8 pts' },
    { label: '3 min → pacing reset', time: '~3 min', selected: true, gain: '+5 pts' },
    { label: 'Strategy: elimination', time: '~6 min', selected: false, gain: '+4 pts' },
    { label: '8 Q → data sufficiency', time: '~8 min', selected: false, gain: '+3 pts' },
    { label: '5 min → timing calibration', time: '~5 min', selected: false, gain: '+2 pts' },
  ]

  return (
    <motion.div
      className="group relative rounded-2xl border border-[#E5E7EB] bg-white/80 p-6 sm:p-7 overflow-hidden h-full"
      {...reveal(0.08)} whileHover={{ borderColor: `${BLUE}33` }}
    >
      <div className="relative">
        <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#D1D5DB]">Intervention Layer</span>
        <h3 className="mt-3 text-lg font-800 text-[#111827] tracking-tight">Precision Training, Not Practice</h3>

        <div className="mt-5 flex flex-col gap-1.5">
          {blocks.map((b, i) => (
            <motion.div
              key={i}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg border overflow-hidden ${
                b.selected ? 'border-[#E5E7EB] bg-white' : 'border-[#F3F4F6]'
              }`}
              initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.4, delay: 0.2 + i * 0.08 }}
            >
              {/* Left accent for selected */}
              {b.selected && (
                <div className="absolute left-0 top-0 bottom-0 w-[2px]" style={{ backgroundColor: BLUE_LIGHT }} />
              )}

              {/* Checkbox */}
              <div className={`w-3 h-3 rounded-sm shrink-0 flex items-center justify-center ${
                b.selected ? '' : 'border border-[#E5E7EB]'
              }`} style={b.selected ? { backgroundColor: `${BLUE}60` } : {}}>
                {b.selected && (
                  <svg width="8" height="8" viewBox="0 0 8 8"><path d="M1.5 4 L3 5.5 L6.5 2" stroke="white" strokeWidth="1.2" fill="none" /></svg>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <span className={`text-[11px] font-mono block ${b.selected ? 'text-[#1f2937]' : 'text-[#D1D5DB]'}`}>
                  {b.label}
                </span>
              </div>

              <span className={`text-[9px] font-mono shrink-0 ${b.selected ? 'text-[#9CA3AF]' : 'text-[#D1D5DB]'}`}>{b.time}</span>
              <span className={`text-[9px] font-bold shrink-0 ${b.selected ? 'text-emerald-400/70' : 'text-[#D1D5DB]'}`}>{b.gain}</span>
            </motion.div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10px] text-[#D1D5DB] font-mono">2 of 5 selected</span>
          <span className="text-[10px] font-mono text-emerald-400/50">Total: +13 pts / 7 min</span>
        </div>
      </div>
    </motion.div>
  )
}

// ─── TILE 6: Feedback Loop — Canvas circular flow animation ─────────────────

const FeedbackLoopTile = memo(function FeedbackLoopTile() {
  const canvasRef = useRef(null)
  const [viewRef, inView] = useInView('200px')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !inView) return
    const ctx = canvas.getContext('2d')
    const w = 160, h = 160
    canvas.width = w * 2
    canvas.height = h * 2
    ctx.setTransform(2, 0, 0, 2, 0, 0)

    const cx = w / 2, cy = h / 2, r = 55
    const steps = ['Action', 'Data', 'Update', 'Improve']
    const n = steps.length

    let time = 0
    let animId

    const animate = () => {
      ctx.clearRect(0, 0, w, h)
      time += 0.008

      // Track circle
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.strokeStyle = `${BLUE}15`
      ctx.lineWidth = 1.5
      ctx.stroke()

      // Flowing arc
      const arcStart = time * 2
      ctx.beginPath()
      ctx.arc(cx, cy, r, arcStart, arcStart + Math.PI * 0.6)
      ctx.strokeStyle = `${BLUE_LIGHT}50`
      ctx.lineWidth = 2.5
      ctx.lineCap = 'round'
      ctx.stroke()

      // Nodes
      steps.forEach((label, i) => {
        const a = (i * 360 / n - 90) * (Math.PI / 180)
        const nx = cx + Math.cos(a) * r
        const ny = cy + Math.sin(a) * r

        // Outer ring
        ctx.beginPath()
        ctx.arc(nx, ny, 8, 0, Math.PI * 2)
        ctx.fillStyle = `${BLUE}15`
        ctx.fill()

        // Inner dot
        ctx.beginPath()
        ctx.arc(nx, ny, 3.5, 0, Math.PI * 2)
        ctx.fillStyle = BLUE_LIGHT
        ctx.fill()

        // Label
        const lx = cx + Math.cos(a) * (r + 22)
        const ly = cy + Math.sin(a) * (r + 22)
        ctx.font = '700 6.5px sans-serif'
        ctx.fillStyle = 'rgba(0,0,0,0.35)'
        ctx.textAlign = 'center'
        ctx.fillText(label.toUpperCase(), lx, ly + 2.5)

        // Arrow between nodes
        const nextA = ((i + 1) * 360 / n - 90) * (Math.PI / 180)
        const midA = (a + nextA) / 2 + (i === n - 1 ? Math.PI : 0)
        const ax = cx + Math.cos(midA) * (r + 2)
        const ay = cy + Math.sin(midA) * (r + 2)
        ctx.font = '400 8px sans-serif'
        ctx.fillStyle = `${BLUE}30`
        ctx.fillText('›', ax, ay + 3)
      })

      // Center stat
      ctx.font = '800 14px sans-serif'
      ctx.fillStyle = 'rgba(52,211,153,0.6)'
      ctx.textAlign = 'center'
      ctx.fillText('+22', cx, cy - 2)
      ctx.font = '500 6px monospace'
      ctx.fillStyle = 'rgba(0,0,0,0.2)'
      ctx.fillText('pts/week', cx, cy + 9)

      animId = requestAnimationFrame(animate)
    }
    animate()
    return () => cancelAnimationFrame(animId)
  }, [inView])

  const steps = [
    { label: 'Action', sub: 'Student completes targeted drill' },
    { label: 'Data', sub: 'Every response captured as signal' },
    { label: 'Update', sub: 'Model θ recalibrates instantly' },
    { label: 'Improve', sub: 'Next intervention is now better' },
  ]

  return (
    <motion.div
      ref={viewRef}
      className="group relative rounded-2xl border border-[#E5E7EB] bg-white/80 p-6 sm:p-8 overflow-hidden"
      {...reveal(0.16)} whileHover={{ borderColor: `${BLUE}33` }}
    >
      <div className="relative">
        <div className="flex flex-col lg:flex-row lg:items-start gap-8">
          {/* Left — text + stats */}
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#D1D5DB]">Learning System</span>
                <h3 className="mt-3 text-xl sm:text-2xl font-800 text-[#111827] tracking-tight">Every Step Makes the System Smarter</h3>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {steps.map((s, i) => (
                <motion.div key={i} className="flex flex-col"
                  initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: BLUE_LIGHT }} />
                    <span className="text-xs font-bold text-[#374151] uppercase tracking-wider">{s.label}</span>
                  </div>
                  <span className="text-[9px] text-[#9CA3AF] font-mono leading-snug pl-3.5">{s.sub}</span>
                </motion.div>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-2xl font-800 text-emerald-400/80">+22 pts</span>
                <span className="text-[9px] text-[#9CA3AF] font-mono">avg improvement / week</span>
              </div>
              <div className="h-8 w-px bg-[#E5E7EB]" />
              <div className="flex flex-col">
                <span className="text-2xl font-800 text-[#374151]">4.2×</span>
                <span className="text-[9px] text-[#9CA3AF] font-mono">faster than self-study</span>
              </div>
            </div>
          </div>

          {/* Right — animated loop graphic */}
          <div className="shrink-0 flex justify-center lg:justify-end">
            <canvas ref={canvasRef} style={{ width: 160, height: 160 }} />
          </div>
        </div>

        <p className="mt-4 text-[10px] text-[#D1D5DB] font-mono">
          Closed-loop · self-improving · every student strengthens the model
        </p>
      </div>
    </motion.div>
  )
})

// ─── BENTO GRID SECTION ─────────────────────────────────────────────────────

export default function BentoGrid() {
  return (
    <section className="relative bg-[#F8F9FB] overflow-hidden py-20 sm:py-28">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] rounded-full blur-[140px]"
          style={{ backgroundColor: `${BLUE}05` }} />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div className="text-center max-w-2xl mx-auto mb-14"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.7 }}
        >
          <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#D1D5DB]">
            How the System Works
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl font-900 text-[#111827] tracking-tight leading-[1.1]">
            Six layers.{' '}
            <span style={{ color: BLUE_LIGHT }}>One system.</span>
            <br />
            Zero wasted minutes.
          </h2>
          <p className="mt-4 text-sm text-[#6B7280] leading-relaxed max-w-lg mx-auto">
            Not a course. Not a tutor. A closed-loop optimization engine
            that captures, models, predicts, decides, intervenes, and learns.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <DataSignalsTile />
          <StudentModelTile />
          <PredictionTile />
          <DecisionEngineTile />
          <InterventionTile />
          <div className="md:col-span-2 lg:col-span-3">
            <FeedbackLoopTile />
          </div>
        </div>
      </div>
    </section>
  )
}
