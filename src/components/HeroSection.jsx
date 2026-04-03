import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'
import logo from '../assets/logo.svg'

// ─── Animations ──────────────────────────────────────────────────────────────

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] },
})

// ─── TEST-SPECIFIC DATA ─────────────────────────────────────────────────────

const testProfiles = [
  {
    id: 'sat',
    label: 'SAT',
    color: '#1740A9',
    colorLight: '#4B7BF5',
    signals: [
      { text: 'Q17: Wrong', sub: 'Timing exceeded · 94s', type: 'error' },
      { text: 'Reading inference', sub: 'Pattern: unstable', type: 'warn' },
      { text: 'Pacing drift detected', sub: 'Δ +12s avg last 8 Qs', type: 'warn' },
      { text: 'Algebra accuracy', sub: '62% · below target', type: 'error' },
      { text: 'Vocab retention', sub: 'Decay rate: 0.3/day', type: 'info' },
    ],
    microInput: ['IRT-weighted', 'θ estimation', 'Bayesian prior'],
    skills: [
      { label: 'Reading', angle: 0, r: 0.82 },
      { label: 'Writing', angle: 60, r: 0.85 },
      { label: 'Math', angle: 120, r: 0.68 },
      { label: 'Logic', angle: 180, r: 0.78 },
      { label: 'Timing', angle: 240, r: 0.55 },
      { label: 'Recall', angle: 300, r: 0.75 },
    ],
    engineLabels: ['Confidence decay', 'Time-to-answer dist.', 'Error clustering'],
    score: { current: '1310', gain: '+120', baseline: 'from baseline 1190 · 93% confidence', progress: 78, target: '1400' },
    actions: [
      { primary: true, text: '12 min drill: Functions & Timing', sub: 'Expected gain: +20 pts · Priority: Critical' },
      { primary: false, text: '8 min review: Inference passages', sub: 'Expected gain: +12 pts · Priority: High' },
    ],
    microOutput: ['Optimal path', 'CAT-adjusted', 'ΔScore/Δtime'],
  },
  {
    id: 'mcat',
    label: 'MCAT',
    color: '#0EA5E9',
    colorLight: '#7DD3FC',
    signals: [
      { text: 'Biochem Q42: Wrong', sub: 'Enzyme kinetics · 120s', type: 'error' },
      { text: 'CARS passage drift', sub: 'Comprehension: declining', type: 'warn' },
      { text: 'Orgo reaction gaps', sub: '3/8 mechanisms missed', type: 'error' },
      { text: 'Physics timing OK', sub: 'Avg 87s · within range', type: 'info' },
      { text: 'Psych/Soc accuracy', sub: '78% · above target', type: 'info' },
    ],
    microInput: ['Bloom\'s taxonomy', 'Passage complexity', 'Stamina decay'],
    skills: [
      { label: 'Chem/Phys', angle: 0, r: 0.72 },
      { label: 'CARS', angle: 51, r: 0.60 },
      { label: 'Bio/Biochem', angle: 103, r: 0.78 },
      { label: 'Psych/Soc', angle: 154, r: 0.85 },
      { label: 'Reasoning', angle: 206, r: 0.68 },
      { label: 'Stamina', angle: 257, r: 0.55 },
      { label: 'Timing', angle: 309, r: 0.62 },
    ],
    engineLabels: ['Stamina regression', 'Passage fatigue index', 'Cross-section weighting'],
    score: { current: '514', gain: '+8', baseline: 'from baseline 506 · 88% confidence', progress: 72, target: '520' },
    actions: [
      { primary: true, text: '20 min: Enzyme kinetics deep drill', sub: 'Expected gain: +3 pts · Priority: Critical' },
      { primary: false, text: '15 min: CARS pacing strategy', sub: 'Expected gain: +2 pts · Priority: High' },
    ],
    microOutput: ['Section-balanced', 'Fatigue-adjusted', 'ΔPts/ΔHour'],
  },
  {
    id: 'gmat',
    label: 'GMAT',
    color: '#F59E0B',
    colorLight: '#FCD34D',
    signals: [
      { text: 'Quant Q28: Wrong', sub: 'DS logic error · 145s', type: 'error' },
      { text: 'Verbal CR pattern', sub: 'Weaken Qs: 4/7 wrong', type: 'error' },
      { text: 'IR accuracy drop', sub: 'Multi-source: unstable', type: 'warn' },
      { text: 'Quant pacing good', sub: 'Avg 102s · on track', type: 'info' },
      { text: 'SC grammar rules', sub: 'Modifier errors: recurring', type: 'warn' },
    ],
    microInput: ['Adaptive difficulty', 'Penalty weighting', 'Streak analysis'],
    skills: [
      { label: 'Quant', angle: 0, r: 0.75 },
      { label: 'Verbal', angle: 60, r: 0.62 },
      { label: 'IR', angle: 120, r: 0.58 },
      { label: 'Logic', angle: 180, r: 0.80 },
      { label: 'Timing', angle: 240, r: 0.70 },
      { label: 'Endurance', angle: 300, r: 0.65 },
    ],
    engineLabels: ['Adaptive θ tracking', 'Penalty curve model', 'Question-order effect'],
    score: { current: '695', gain: '+45', baseline: 'from baseline 650 · 91% confidence', progress: 82, target: '720' },
    actions: [
      { primary: true, text: '10 min: CR Weaken strategy', sub: 'Expected gain: +15 pts · Priority: Critical' },
      { primary: false, text: '12 min: DS sufficiency drill', sub: 'Expected gain: +10 pts · Priority: High' },
    ],
    microOutput: ['Adaptive-weighted', 'Section-order opt.', 'ΔScore/ΔDrill'],
  },
]

// ─── INPUT PANEL ────────────────────────────────────────────────────────────

function InputPanel({ profile }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#D1D5DB] mb-1">
        Live Signal Feed
      </div>
      {profile.signals.map((s, i) => (
        <motion.div
          key={`${profile.id}-${i}`}
          className="relative px-3 py-2 rounded-lg bg-white border border-[#E5E7EB] overflow-hidden"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.4, delay: i * 0.06 }}
        >
          <div className={`absolute left-0 top-0 bottom-0 w-[2px] ${
            s.type === 'error' ? 'bg-red-400/60' : s.type === 'warn' ? 'bg-amber-400/50' : 'bg-blue-400/40'
          }`} />
          <div className="text-[11px] font-semibold text-[#1f2937] leading-tight">{s.text}</div>
          <div className="text-[9px] text-[#9CA3AF] mt-0.5 font-mono">{s.sub}</div>
        </motion.div>
      ))}
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
        {profile.microInput.map((t, i) => (
          <span key={i} className="text-[8px] font-mono text-[#D1D5DB]">{t}</span>
        ))}
      </div>
    </div>
  )
}

// ─── ENGINE CORE ────────────────────────────────────────────────────────────

function EngineCore({ profile }) {
  const size = 280
  const cx = size / 2
  const cy = size / 2
  const { color, colorLight, skills } = profile

  const radarPoints = skills.map((node) => {
    const a = (node.angle - 90) * (Math.PI / 180)
    const r = node.r * (size * 0.38)
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }
  })
  const radarPath = radarPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + 'Z'

  const nodePositions = skills.map((node) => {
    const a = (node.angle - 90) * (Math.PI / 180)
    const r = size * 0.42
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, label: node.label }
  })

  const paths = [0, 1, 2, 3, 4].map((i) => {
    const chosen = i === 2
    const endAngle = (i * 72 - 90) * (Math.PI / 180)
    const endR = size * 0.32
    return { x1: cx, y1: cy, x2: cx + Math.cos(endAngle) * endR, y2: cy + Math.sin(endAngle) * endR, chosen }
  })

  const gradId = `coreGrad-${profile.id}`

  return (
    <motion.div
      className="relative flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Glows */}
      <div className="absolute w-[320px] h-[320px] rounded-full blur-[60px]" style={{ backgroundColor: `${color}10` }} />
      <div className="absolute w-[200px] h-[200px] rounded-full blur-[40px]" style={{ backgroundColor: `${color}1A` }} />

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative z-10">
        {/* Orbit rings */}
        {[0.25, 0.35, 0.42].map((r, i) => (
          <motion.circle
            key={i} cx={cx} cy={cy} r={size * r} fill="none"
            stroke={`${color}14`} strokeWidth={0.5}
            strokeDasharray={i === 1 ? '3 6' : 'none'}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: i * 0.1 }}
          />
        ))}

        {/* Radar fill */}
        <motion.path
          d={radarPath} fill={`${color}0F`} stroke={`${color}40`} strokeWidth={1}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />

        {/* Radar spokes */}
        {radarPoints.map((p, i) => (
          <line key={`s-${i}`} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={`${color}18`} strokeWidth={0.5} />
        ))}

        {/* Decision paths */}
        {paths.map((p, i) => (
          <motion.line
            key={`dp-${i}`} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2}
            stroke={p.chosen ? `${color}B3` : `${color}14`}
            strokeWidth={p.chosen ? 2 : 0.5} strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ duration: 1, delay: 0.4 + i * 0.08 }}
          />
        ))}
        <motion.circle
          cx={paths[2].x2} cy={paths[2].y2} r={3} fill={color}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Skill nodes */}
        {nodePositions.map((node, i) => (
          <motion.g key={i}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.3 + i * 0.06 }}
          >
            <circle cx={node.x} cy={node.y} r={4} fill={`${color}4D`} />
            <circle cx={node.x} cy={node.y} r={2} fill={colorLight} />
            <text x={node.x} y={node.y + 14} textAnchor="middle"
              className="fill-[#6B7280] text-[7px] font-semibold uppercase"
              style={{ letterSpacing: '0.1em' }}
            >{node.label}</text>
          </motion.g>
        ))}

        {/* Engine icon — gear/cog shape */}
        <motion.g
          style={{ transformOrigin: `${cx}px ${cy}px` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
            const a = angle * (Math.PI / 180)
            const innerR = 10
            const outerR = 16
            const toothW = 5
            const cos = Math.cos(a)
            const sin = Math.sin(a)
            return (
              <rect
                key={angle}
                x={cx + cos * innerR - toothW / 2}
                y={cy + sin * innerR - toothW / 2}
                width={outerR - innerR + toothW}
                height={toothW}
                rx={1.5}
                fill={`${color}30`}
                transform={`rotate(${angle}, ${cx}, ${cy})`}
              />
            )
          })}
        </motion.g>

        {/* Center core circle */}
        <motion.circle
          cx={cx} cy={cy} r={10} fill={`url(#${gradId})`}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
        <motion.circle
          cx={cx} cy={cy} r={16} fill="none" stroke={`${color}33`} strokeWidth={0.8}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />

        {/* Test label at center */}
        <text x={cx} y={cy + 3.5} textAnchor="middle"
          className="text-[8px] font-black uppercase fill-[#111827]/90"
          style={{ letterSpacing: '0.15em' }}
        >{profile.label}</text>

        <defs>
          <radialGradient id={gradId}>
            <stop offset="0%" stopColor={colorLight} />
            <stop offset="100%" stopColor={color} />
          </radialGradient>
        </defs>
      </svg>

      {/* Rotating rings */}
      <motion.div className="absolute w-[240px] h-[240px] rounded-full border" style={{ borderColor: `${color}18` }}
        animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }} />
      <motion.div className="absolute w-[200px] h-[200px] rounded-full border border-dashed" style={{ borderColor: `${color}10` }}
        animate={{ rotate: -360 }} transition={{ duration: 45, repeat: Infinity, ease: 'linear' }} />

      {/* Micro labels */}
      {profile.engineLabels.map((text, i) => {
        const positions = [{ x: '-20%', y: '10%' }, { x: '72%', y: '85%' }, { x: '75%', y: '12%' }]
        return (
          <span key={i} className="absolute text-[7px] font-mono text-[#D1D5DB] pointer-events-none"
            style={{ left: positions[i].x, top: positions[i].y }}>{text}</span>
        )
      })}
    </motion.div>
  )
}

// ─── OUTPUT PANEL ───────────────────────────────────────────────────────────

function OutputPanel({ profile }) {
  const { score, actions, color } = profile
  return (
    <div className="flex flex-col gap-3">
      {/* Score card */}
      <div className="relative px-4 py-4 rounded-xl bg-white border border-[#E5E7EB] overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent to-transparent" style={{
          backgroundImage: `linear-gradient(to right, transparent, ${color}4D, transparent)`
        }} />
        <div className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#9CA3AF] mb-3">Projected Score</div>
        <div className="flex items-baseline gap-2">
          <motion.span className="text-4xl font-900 tracking-tight text-[#111827]"
            key={`score-${profile.id}`}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
          >{score.current}</motion.span>
          <motion.span className="text-sm font-bold text-emerald-400"
            key={`gain-${profile.id}`}
            initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >↑ {score.gain}</motion.span>
        </div>
        <div className="mt-1 text-[10px] text-[#9CA3AF] font-mono">{score.baseline}</div>

        <div className="mt-3 h-1 rounded-full bg-[#E5E7EB] overflow-hidden">
          <motion.div className="h-full rounded-full"
            style={{ background: `linear-gradient(to right, ${color}, ${profile.colorLight})` }}
            key={`bar-${profile.id}`}
            initial={{ width: '0%' }} animate={{ width: `${score.progress}%` }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[8px] text-[#D1D5DB] font-mono">Current</span>
          <span className="text-[8px] text-[#D1D5DB] font-mono">Target: {score.target}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 py-3 rounded-xl bg-white border border-[#E5E7EB]">
        <div className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#9CA3AF] mb-2">Next Best Action</div>
        {actions.map((a, i) => (
          <motion.div key={`${profile.id}-a-${i}`} className={`flex items-start gap-2 ${i > 0 ? 'mt-2' : ''}`}
            initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.3 + i * 0.12 }}
          >
            <div className="mt-0.5 w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: a.primary ? color : 'rgba(0,0,0,0.15)' }} />
            <div>
              <div className={`text-[11px] font-semibold ${a.primary ? 'text-[#111827]' : 'text-[#4B5563]'}`}>{a.text}</div>
              <div className={`text-[9px] font-mono mt-0.5 ${a.primary ? 'text-[#9CA3AF]' : 'text-[#D1D5DB]'}`}>{a.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
        {profile.microOutput.map((t, i) => (
          <span key={i} className="text-[8px] font-mono text-[#D1D5DB]">{t}</span>
        ))}
      </div>
    </div>
  )
}

// ─── DATA FLOW ──────────────────────────────────────────────────────────────

function DataFlow({ direction, color }) {
  const isLeft = direction === 'left'
  return (
    <div className={`hidden lg:flex flex-col items-center justify-center gap-3 ${isLeft ? 'pr-2' : 'pl-2'}`}>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-1">
          <div className="w-12 h-[1px] relative overflow-hidden">
            <div className="absolute inset-0 h-px" style={{
              background: isLeft
                ? `linear-gradient(to right, rgba(0,0,0,0.05), ${color}4D)`
                : `linear-gradient(to right, ${color}4D, rgba(52,211,153,0.15))`
            }} />
            <motion.div className="absolute top-0 w-2 h-[1px]"
              style={{ backgroundColor: isLeft ? 'rgba(0,0,0,0.2)' : `${color}99` }}
              animate={{ x: [0, 48, 0] }}
              transition={{ duration: 2 + i * 0.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
            />
          </div>
          <svg width="6" height="6" viewBox="0 0 6 6">
            <path d="M0 3 L6 3 L4 1 M6 3 L4 5"
              stroke={isLeft ? `${color}4D` : 'rgba(52,211,153,0.3)'} strokeWidth="1" fill="none" />
          </svg>
        </div>
      ))}
    </div>
  )
}

// ─── SLIDESHOW TAB SELECTOR ─────────────────────────────────────────────────

function TestTabs({ active, onSelect }) {
  return (
    <div className="flex items-center justify-center gap-1 mb-6">
      <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#D1D5DB] mr-3">
        Score Optimization Engine · Live
      </span>
      <div className="flex gap-1 p-1 rounded-lg bg-white border border-[#E5E7EB]">
        {testProfiles.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelect(t.id)}
            className={`
              px-3 py-1.5 rounded-md text-[10px] font-bold tracking-wider uppercase cursor-pointer
              transition-all duration-300
              ${active === t.id
                ? 'text-[#111827] shadow-lg'
                : 'text-[#9CA3AF] hover:text-[#4B5563] bg-transparent'
              }
            `}
            style={active === t.id ? { backgroundColor: `${t.color}33`, boxShadow: `0 0 12px ${t.color}20` } : {}}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── PROGRESS BAR (auto-advance timer) ──────────────────────────────────────

function SlideProgress({ duration, color, isActive }) {
  return (
    <div className="h-[2px] rounded-full bg-white overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: `${color}66` }}
        initial={{ width: '0%' }}
        animate={{ width: isActive ? '100%' : '0%' }}
        transition={isActive ? { duration, ease: 'linear' } : { duration: 0.3 }}
        key={isActive ? 'active' : 'reset'}
      />
    </div>
  )
}

// ─── HERO SECTION ───────────────────────────────────────────────────────────

const SLIDE_DURATION = 8 // seconds per test

export default function HeroSection() {
  const [activeId, setActiveId] = useState('sat')
  const [timerKey, setTimerKey] = useState(0)
  const profile = testProfiles.find((t) => t.id === activeId)

  const advanceSlide = useCallback(() => {
    setActiveId((prev) => {
      const idx = testProfiles.findIndex((t) => t.id === prev)
      return testProfiles[(idx + 1) % testProfiles.length].id
    })
    setTimerKey((k) => k + 1)
  }, [])

  // Auto-advance
  useEffect(() => {
    const timer = setInterval(advanceSlide, SLIDE_DURATION * 1000)
    return () => clearInterval(timer)
  }, [advanceSlide, timerKey])

  const handleSelect = (id) => {
    setActiveId(id)
    setTimerKey((k) => k + 1)
  }

  return (
    <section className="relative min-h-screen bg-[#F8F9FB] overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] rounded-full blur-[120px]"
          animate={{ backgroundColor: `${profile.color}08` }}
          transition={{ duration: 1 }}
        />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] rounded-full bg-[#1740A9]/[0.02] blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `radial-gradient(${profile.color}4D 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        }} />
      </div>

      {/* TOP — Headline */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
        <motion.div {...fadeUp(0)}>
          <span className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white backdrop-blur-sm">
            <img src={logo} alt="TestPrep" className="h-4 opacity-90" />
            <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-[#1740A9] to-[#4B7BF5] text-white text-[9px] font-bold tracking-wider leading-none">
              2.0
            </span>
          </span>
        </motion.div>

        <motion.h1
          className="mt-6 text-[2.2rem] sm:text-5xl lg:text-6xl xl:text-[4.2rem] font-900 text-[#111827] leading-[1.05] tracking-[-2.5px] max-w-3xl"
          {...fadeUp(0.1)}
        >
          We don't teach the test.
          <br />
          <span className="bg-gradient-to-r from-[#1740A9] via-[#4B7BF5] to-[#1740A9] bg-clip-text text-transparent">
            We engineer your score.
          </span>
        </motion.h1>

        <motion.p className="mt-4 text-sm sm:text-base text-[#6B7280] max-w-lg leading-relaxed" {...fadeUp(0.2)}>
          Every question analyzed. Every weakness mapped. Every minute optimized.
          A living system that computes your fastest path to your target score.
        </motion.p>

        <motion.div className="mt-7 flex flex-wrap items-center gap-3" {...fadeUp(0.3)}>
          <motion.button
            className="px-6 py-3 bg-[#1740A9] text-white font-semibold text-sm rounded-lg cursor-pointer shadow-lg shadow-[#1740A9]/20"
            whileHover={{ scale: 1.03, backgroundColor: '#12358A' }} whileTap={{ scale: 0.98 }}
          >Start Optimization</motion.button>
          <motion.button
            className="px-6 py-3 border border-[#E5E7EB] text-[#374151] font-semibold text-sm rounded-lg cursor-pointer bg-white/80"
            whileHover={{ scale: 1.03, backgroundColor: 'rgba(0,0,0,0.03)' }} whileTap={{ scale: 0.98 }}
          >See How It Works</motion.button>

          <div className="hidden sm:flex items-center gap-5 ml-4 pl-4 border-l border-[#E5E7EB]">
            {[
              { value: '20K+', label: 'Students' },
              { value: '40+', label: 'Partners' },
              { value: '12yr', label: 'Track Record' },
            ].map((s) => (
              <div key={s.label} className="flex flex-col">
                <span className="text-sm font-800 text-[#111827] tracking-tight">{s.value}</span>
                <span className="text-[9px] text-[#9CA3AF] font-semibold tracking-widest uppercase">{s.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* BOTTOM — Engine Graphic (Slideshow) */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 mt-12 sm:mt-16 pb-16">
        <motion.div
          className="relative rounded-2xl border border-[#E5E7EB] bg-white/80 backdrop-blur-sm p-6 sm:p-8 overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {/* Top accent line — color matches active test */}
          <motion.div className="absolute top-0 left-12 right-12 h-px"
            animate={{ backgroundImage: `linear-gradient(to right, transparent, ${profile.color}33, transparent)` }}
            transition={{ duration: 0.8 }}
          />

          {/* Tabs + timer */}
          <TestTabs active={activeId} onSelect={handleSelect} />

          {/* Timer progress bars */}
          <div className="flex gap-2 mb-6 px-4">
            {testProfiles.map((t) => (
              <div key={t.id} className="flex-1">
                <SlideProgress
                  duration={SLIDE_DURATION}
                  color={t.color}
                  isActive={t.id === activeId}
                />
              </div>
            ))}
          </div>

          {/* Animated content swap */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              className="grid grid-cols-1 lg:grid-cols-[1fr_auto_280px_auto_1fr] items-center gap-6 lg:gap-0"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
            >
              <InputPanel profile={profile} />
              <DataFlow direction="left" color={profile.color} />
              <EngineCore profile={profile} />
              <DataFlow direction="right" color={profile.color} />
              <OutputPanel profile={profile} />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
