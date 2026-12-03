import { type ReactNode, useEffect, useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'motion/react'

interface StoryBeatProps {
  stepIndex: number
  isActive: boolean
  onActivate: () => void
  children: ReactNode
}

export function StoryBeat({ isActive, onActivate, children }: StoryBeatProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '-40% 0px -40% 0px' })

  useEffect(() => {
    if (inView && !isActive) {
      onActivate()
    }
  }, [inView, isActive, onActivate])

  return (
    <div
      ref={ref}
      className={`min-h-[38vh] md:min-h-[55vh] flex flex-col justify-center transition-opacity duration-500 ${
        isActive ? 'opacity-100' : 'opacity-40'
      }`}
    >
      {children}
    </div>
  )
}

interface StickyChapterProps {
  id: string
  timecode: string
  title: string
  leftContent: ReactNode
  stickyVisual: ReactNode
}

/**
 * True Sticky Scrollytelling Chapter:
 * - On desktop (md+): Left column scrolls through story beats & choices,
 *   while Right column stays pinned (`position: sticky`) and smoothly scales/transforms.
 * - On mobile (<768px): Clean, readable vertical flow with zero overlap.
 */
export function StickyChapter({
  id,
  timecode,
  title,
  leftContent,
  stickyVisual,
}: StickyChapterProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const visualScale = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [0.92, 1, 1, 0.94])
  const visualY = useTransform(scrollYProgress, [0, 0.25, 0.75, 1], [30, 0, 0, -24])

  return (
    <section
      ref={sectionRef}
      id={id}
      className="border-b border-[var(--border)] py-16 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 md:mb-14">
          <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            {timecode}
          </span>
          <h2 className="font-display mt-2 text-3xl sm:text-5xl font-bold tracking-tight">
            {title}
          </h2>
        </div>

        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          {/* Left: Scrolling Story Beats & Game Choices */}
          <div className="md:col-span-5 space-y-8 md:space-y-0">
            {leftContent}
          </div>

          {/* Right: Sticky Scrollytelling Visual Stage */}
          <div className="md:col-span-7 md:sticky md:top-24">
            <motion.div
              style={{ scale: visualScale, y: visualY }}
              className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 sm:p-7 shadow-2xl"
            >
              {stickyVisual}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
