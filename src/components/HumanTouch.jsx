import { motion } from 'framer-motion'

const BLUE = '#1740A9'
const BLUE_LIGHT = '#4B7BF5'

const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] },
})

// ─── Placeholder image helper ───────────────────────────────────────────────

function ImgPlaceholder({ label, className = '', aspect = 'aspect-video', icon = 'image' }) {
  return (
    <div className={`relative ${aspect} rounded-xl bg-[#E5E7EB]/50 border border-[#E5E7EB] flex flex-col items-center justify-center overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB]/30" />
      <div className="relative flex flex-col items-center gap-2">
        {icon === 'video' ? (
          <div className="w-12 h-12 rounded-full bg-white shadow-md flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7 5L16 10L7 15V5Z" fill={BLUE_LIGHT} />
            </svg>
          </div>
        ) : icon === 'person' ? (
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="11" r="5" stroke="#9CA3AF" strokeWidth="1.5" />
            <path d="M6 28C6 22 10 19 16 19C22 19 26 22 26 28" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect x="3" y="5" width="22" height="18" rx="2" stroke="#9CA3AF" strokeWidth="1.5" />
            <circle cx="10" cy="13" r="2.5" stroke="#9CA3AF" strokeWidth="1" />
            <path d="M3 20L9 15L14 18L20 12L25 16" stroke="#9CA3AF" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <span className="text-[10px] font-semibold text-[#9CA3AF] tracking-wide">{label}</span>
      </div>
    </div>
  )
}

// ─── 1. CEO KEYNOTE — After Hero ────────────────────────────────────────────

export function KeynoteSection() {
  return (
    <section className="relative bg-[#F8F9FB] overflow-hidden py-16 sm:py-24">
      <div className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8">
        <motion.div className="text-center mb-8" {...reveal(0)}>
          <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#9CA3AF]">
            A Message From Our Founder
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-900 text-[#111827] tracking-tight leading-[1.1]">
            "We built what we wished existed
            <br />
            <span style={{ color: BLUE_LIGHT }}>when we were students."</span>
          </h2>
        </motion.div>

        {/* Video placeholder */}
        <motion.div {...reveal(0.15)}>
          <ImgPlaceholder
            label="CEO Keynote Video — 2:30 min"
            aspect="aspect-video"
            icon="video"
            className="max-w-4xl mx-auto shadow-lg shadow-black/5"
          />
        </motion.div>

        {/* Speaker info */}
        <motion.div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4" {...reveal(0.25)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E5E7EB] border border-[#D1D5DB] flex items-center justify-center overflow-hidden">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="6.5" r="3" stroke="#9CA3AF" strokeWidth="1.2" />
                <path d="M3 16C3 13 5.5 11 9 11C12.5 11 15 13 15 16" stroke="#9CA3AF" strokeWidth="1.2" />
              </svg>
            </div>
            <div>
              <span className="text-sm font-bold text-[#111827]">CEO Name</span>
              <span className="text-[11px] text-[#9CA3AF] block">Founder & CEO, TestPrep 2.0</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── 2. FACES GRID — After Bento (Students + Tutors in Action) ──────────────

export function FacesSection() {
  return (
    <section className="relative bg-white overflow-hidden py-16 sm:py-24">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div className="flex flex-col lg:flex-row lg:items-center gap-10 lg:gap-16" {...reveal(0)}>
          {/* Left — quote */}
          <div className="lg:w-[40%] shrink-0">
            <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#9CA3AF]">
              The People Behind the System
            </span>
            <h2 className="mt-4 text-2xl sm:text-3xl font-900 text-[#111827] tracking-tight leading-[1.15]">
              Real tutors.{' '}
              <span style={{ color: BLUE_LIGHT }}>Real students.</span>
              <br />
              Real transformations.
            </h2>
            <p className="mt-4 text-sm text-[#6B7280] leading-relaxed max-w-sm">
              Behind every score improvement is a dedicated mentor and a student
              who chose to trust the process. These are their faces.
            </p>

            {/* Quick stats */}
            <div className="mt-6 flex gap-6">
              {[
                { value: '120+', label: 'Expert Tutors' },
                { value: '15:1', label: 'Student Ratio' },
              ].map((s) => (
                <div key={s.label} className="flex flex-col">
                  <span className="text-xl font-800 text-[#111827]">{s.value}</span>
                  <span className="text-[10px] text-[#9CA3AF] font-semibold tracking-wide uppercase">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right — photo grid */}
          <div className="flex-1 grid grid-cols-3 gap-3">
            <motion.div className="col-span-2 row-span-2" {...reveal(0.1)}>
              <ImgPlaceholder label="Tutoring session" aspect="aspect-[4/3]" className="h-full" />
            </motion.div>
            <motion.div {...reveal(0.15)}>
              <ImgPlaceholder label="Tutor portrait" aspect="aspect-square" icon="person" />
            </motion.div>
            <motion.div {...reveal(0.2)}>
              <ImgPlaceholder label="Student portrait" aspect="aspect-square" icon="person" />
            </motion.div>
            <motion.div {...reveal(0.25)}>
              <ImgPlaceholder label="Study group" aspect="aspect-[3/2]" />
            </motion.div>
            <motion.div className="col-span-2" {...reveal(0.3)}>
              <ImgPlaceholder label="Workshop / classroom" aspect="aspect-[3/2]" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── 3. STUDENT TESTIMONIALS — Inside/after Proof ───────────────────────────

export function TestimonialsSection() {
  const testimonials = [
    {
      quote: "I went from 1080 to 1390 in 8 weeks. The system knew my weaknesses before I did.",
      name: 'Student Name',
      test: 'SAT',
      gain: '+310 pts',
    },
    {
      quote: "My MCAT tutor didn't just teach — she helped me think like a doctor. The score followed.",
      name: 'Student Name',
      test: 'MCAT',
      gain: '+12 pts',
    },
    {
      quote: "I'd been stuck at 650 for months. TestPrep found the three things holding me back and fixed them in 4 weeks.",
      name: 'Student Name',
      test: 'GMAT',
      gain: '+70 pts',
    },
  ]

  return (
    <section className="relative bg-[#F8F9FB] overflow-hidden py-16 sm:py-24">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div className="text-center mb-12" {...reveal(0)}>
          <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#9CA3AF]">
            Student Stories
          </span>
          <h2 className="mt-3 text-2xl sm:text-3xl font-900 text-[#111827] tracking-tight">
            The numbers are real.{' '}
            <span style={{ color: BLUE_LIGHT }}>So are the people.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              className="relative rounded-2xl border border-[#E5E7EB] bg-white p-6 flex flex-col"
              {...reveal(0.1 + i * 0.1)}
              whileHover={{ y: -3, borderColor: `${BLUE}20` }}
              transition={{ duration: 0.3 }}
            >
              {/* Quote mark */}
              <svg width="24" height="18" viewBox="0 0 24 18" fill="none" className="mb-3 opacity-15">
                <path d="M0 18V10.8C0 4.32 3.84 0.96 9.6 0L10.56 2.4C7.68 3.12 5.76 5.04 5.28 7.2H9.6V18H0ZM13.44 18V10.8C13.44 4.32 17.28 0.96 23.04 0L24 2.4C21.12 3.12 19.2 5.04 18.72 7.2H23.04V18H13.44Z" fill="#111827" />
              </svg>

              <p className="text-sm text-[#374151] leading-relaxed flex-1">"{t.quote}"</p>

              <div className="mt-5 flex items-center justify-between pt-4 border-t border-[#F3F4F6]">
                <div className="flex items-center gap-3">
                  {/* Avatar placeholder */}
                  <div className="w-9 h-9 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] flex items-center justify-center">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <circle cx="7" cy="5" r="2.5" stroke="#9CA3AF" strokeWidth="1" />
                      <path d="M2 13C2 10 4 8.5 7 8.5C10 8.5 12 10 12 13" stroke="#9CA3AF" strokeWidth="1" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#111827]">{t.name}</span>
                    <span className="text-[10px] text-[#9CA3AF] block">{t.test} Student</span>
                  </div>
                </div>
                <span className="text-xs font-800 text-emerald-500">{t.gain}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── 4. COO CLOSING + COMMUNITY MOSAIC ──────────────────────────────────────

export function ClosingSection() {
  return (
    <section className="relative bg-white overflow-hidden py-16 sm:py-24">
      <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left — COO message */}
          <motion.div {...reveal(0)}>
            <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#9CA3AF]">
              From Our COO
            </span>
            <h2 className="mt-4 text-2xl sm:text-3xl font-900 text-[#111827] tracking-tight leading-[1.15]">
              "Technology without empathy
              <br />
              <span style={{ color: BLUE_LIGHT }}>is just software."</span>
            </h2>
            <p className="mt-4 text-sm text-[#6B7280] leading-relaxed max-w-md">
              Every algorithm we build, every model we train — it exists to serve one student
              at a time. The system scales. The care doesn't.
            </p>

            {/* COO info */}
            <div className="mt-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="7" r="3.5" stroke="#9CA3AF" strokeWidth="1.3" />
                  <path d="M3 18C3 14 6 12 10 12C14 12 17 14 17 18" stroke="#9CA3AF" strokeWidth="1.3" />
                </svg>
              </div>
              <div>
                <span className="text-sm font-bold text-[#111827]">COO Name</span>
                <span className="text-[11px] text-[#9CA3AF] block">Chief Operating Officer, TestPrep 2.0</span>
              </div>
            </div>

            {/* Video placeholder */}
            <motion.div className="mt-6" {...reveal(0.15)}>
              <ImgPlaceholder
                label="COO Video Message — 1:45 min"
                aspect="aspect-video"
                icon="video"
                className="max-w-md shadow-md shadow-black/5"
              />
            </motion.div>
          </motion.div>

          {/* Right — Community photo mosaic */}
          <motion.div className="space-y-3" {...reveal(0.1)}>
            <div className="grid grid-cols-2 gap-3">
              <ImgPlaceholder label="Team photo" aspect="aspect-[4/3]" />
              <ImgPlaceholder label="Student celebration" aspect="aspect-[4/3]" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <ImgPlaceholder label="Tutor" aspect="aspect-square" icon="person" />
              <ImgPlaceholder label="Student" aspect="aspect-square" icon="person" />
              <ImgPlaceholder label="Tutor" aspect="aspect-square" icon="person" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ImgPlaceholder label="Office / HQ" aspect="aspect-[3/2]" />
              <ImgPlaceholder label="Event / workshop" aspect="aspect-[3/2]" />
            </div>

            <div className="text-center pt-2">
              <span className="text-[10px] text-[#9CA3AF] font-mono">20,000+ students · 40+ partners · 12 countries</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
