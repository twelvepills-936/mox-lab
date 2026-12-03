import { motion, type MotionValue, useTransform } from 'motion/react'

interface KineticSwissGridProps {
  scrollYProgress: MotionValue<number>
  activeStage: number
  density: 1 | 2 | 3
}

const TIMECODES = ['09:30 // БРИФ', '11:15 // ХАОС', '14:00 // РЕВЬЮ', '16:20 // ПРОД', '17:45 // ЧАТ', '18:30 // РЕЛИЗ']

/**
 * Continuous Swiss-editorial kinetic layer (Variant V) that shifts grid lines,
 * rotates geometric brand blocks, and morphs typography along scrollYProgress.
 */
export function KineticSwissGrid({ scrollYProgress, activeStage, density }: KineticSwissGridProps) {
  const vLine1X = useTransform(scrollYProgress, [0, 0.5, 1], ['18%', '32%', '14%'])
  const vLine2X = useTransform(scrollYProgress, [0, 0.5, 1], ['82%', '68%', '86%'])
  const hLine1Y = useTransform(scrollYProgress, [0, 0.5, 1], ['22%', '16%', '26%'])
  const hLine2Y = useTransform(scrollYProgress, [0, 0.5, 1], ['78%', '84%', '74%'])

  const blockRotate = useTransform(scrollYProgress, [0, 1], [0, 180])
  const blockX = useTransform(scrollYProgress, [0, 0.5, 1], ['-6vw', '8vw', '-4vw'])
  const blockY = useTransform(scrollYProgress, [0, 0.5, 1], ['8vh', '-10vh', '6vh'])
  const wmScale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.18, 0.95])
  const wmX = useTransform(scrollYProgress, [0, 1], ['4vw', '-8vw'])

  const gridOpacity = density === 1 ? 0.25 : density === 2 ? 0.16 : 0.1

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Dynamic Swiss Hairline Grid */}
      <motion.div
        style={{ left: vLine1X, opacity: gridOpacity }}
        className="absolute top-0 bottom-0 w-px bg-[var(--text)]"
      />
      <motion.div
        style={{ left: vLine2X, opacity: gridOpacity }}
        className="absolute top-0 bottom-0 w-px bg-[var(--text)]"
      />
      <motion.div
        style={{ top: hLine1Y, opacity: gridOpacity }}
        className="absolute left-0 right-0 h-px bg-[var(--text)]"
      />
      <motion.div
        style={{ top: hLine2Y, opacity: gridOpacity }}
        className="absolute left-0 right-0 h-px bg-[var(--text)]"
      />

      {/* Kinetic Brand Accent Block */}
      <motion.div
        style={{ rotate: blockRotate, x: blockX, y: blockY }}
        className="absolute right-[10%] top-[18%] h-24 w-24 sm:h-36 sm:w-36 border border-[var(--accent)] opacity-25"
      >
        <div
          className="h-3 w-3"
          style={{ backgroundColor: 'var(--accent)' }}
        />
      </motion.div>

      {/* Giant Scrubbed Watermark */}
      <motion.div
        style={{ scale: wmScale, x: wmX }}
        className="absolute bottom-[12%] left-[4%] select-none font-display text-[16vw] font-bold leading-none tracking-tighter text-[var(--text)] opacity-[0.035]"
      >
        DAY 01 · 0{activeStage}
      </motion.div>

      {/* Live Story Timecode Stamp */}
      <div className="absolute left-4 top-16 sm:left-8 sm:top-20 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[var(--accent)] opacity-80">
        {TIMECODES[activeStage] ?? TIMECODES[0]}
      </div>
    </div>
  )
}
