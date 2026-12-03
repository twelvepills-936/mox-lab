import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import type { StudioMode } from '@/types/lab'
import BlurText from '@/components/reactbits/BlurText'
import DecryptedText from '@/components/reactbits/DecryptedText'
import Magnet from '@/components/reactbits/Magnet'
import { XRayNote } from '@/components/XRayNote'

interface HeroCalibrationProps {
  studioMode: StudioMode
  onSelectMode: (mode: StudioMode) => void
  xrayMode: boolean
}

const MODES: Array<{ id: StudioMode; label: string }> = [
  { id: 'brand', label: '01 / Бренд-запуск' },
  { id: 'product', label: '02 / Сложный продукт' },
  { id: 'experiment', label: '03 / AI-эксперимент' },
]

export function HeroCalibration({ studioMode, onSelectMode, xrayMode }: HeroCalibrationProps) {
  const containerRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })

  // Scrubbed scroll choreography: lines split apart, badge rotates, objects drift
  const leftX = useTransform(scrollYProgress, [0, 1], [0, -140])
  const rightX = useTransform(scrollYProgress, [0, 1], [0, 140])
  const centerScale = useTransform(scrollYProgress, [0, 0.7], [1, 1.12])
  const heroOpacity = useTransform(scrollYProgress, [0.45, 1], [1, 0.1])
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 120])
  const floatCardY = useTransform(scrollYProgress, [0, 1], [0, -110])

  return (
    <section
      ref={containerRef}
      id="lab-start"
      className="relative min-h-[125dvh] border-b border-[var(--border)]"
    >
      <motion.div
        style={{ opacity: heroOpacity }}
        className="sticky top-14 flex min-h-[calc(100dvh-3.5rem)] flex-col justify-between px-4 py-10 sm:px-8 sm:py-14 mx-auto max-w-7xl"
      >
        {/* Top Editorial Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <DecryptedText
            text="ТЕСТОВОЕ ЗАДАНИЕ // AI-FIRST DEVELOPER ДЛЯ MOX STUDIO"
            animateOn="view"
            speed={40}
            className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]"
            encryptedClassName="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--accent)]"
          />

          <div className="flex items-center gap-2" role="group" aria-label="Акцент студии">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                aria-pressed={studioMode === m.id}
                className={`rounded-full border px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                  studioMode === m.id
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Massive Kinetic Editorial Typography (splits on scroll) */}
        <div className="relative my-auto py-8">
          {/* Floating Scrubbed Reticle */}
          <motion.div
            style={{ rotate: ringRotate }}
            className="pointer-events-none absolute right-2 top-2 hidden md:flex h-28 w-28 items-center justify-center rounded-full border border-dashed border-[var(--border-strong)]"
            aria-hidden="true"
          >
            <span className="font-mono-tech text-[9px] uppercase tracking-widest text-[var(--text-muted)]">
              SCROLL
            </span>
          </motion.div>

          <h1 className="font-display text-[13vw] sm:text-[9.5vw] lg:text-[7.2rem] font-bold uppercase leading-[0.9] tracking-[-0.04em]">
            <motion.span style={{ x: leftX }} className="block">
              <BlurText
                text="ПОЧЕМУ"
                delay={50}
                animateBy="letters"
                direction="top"
                className="text-[var(--text)]"
              />
            </motion.span>

            <motion.span
              style={{ scale: centerScale, color: 'var(--accent)', transformOrigin: 'left center' }}
              className="block my-1"
            >
              СО МНОЙ
            </motion.span>

            <motion.span style={{ x: rightX }} className="block text-right text-[var(--text)]">
              В MOX STUDIO
            </motion.span>
          </h1>

          {/* Floating Parallax Sub-Block */}
          <motion.div
            style={{ y: floatCardY }}
            className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          >
            <p className="max-w-md text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Скролль вниз — объекты, сцены и интерактивы будут появляться и собираться прямо по ходу
              движения. Внутри 4 реальные причины и живой бэкенд на{' '}
              <span className="text-[var(--text)] font-medium">Go + React + PostgreSQL</span>.
            </p>

            <Magnet magnetStrength={3.5} padding={36}>
              <a
                href="#act-1"
                className="inline-flex items-center gap-3 rounded-full px-6 py-3.5 font-mono-tech text-xs font-bold uppercase tracking-wider transition-transform active:scale-[0.97]"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
              >
                <span>Скроллить в смену</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </Magnet>
          </motion.div>
        </div>

        {/* Bottom Hairline Info */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 font-mono-tech text-[11px] text-[var(--text-muted)]">
          <span>SCROLL-DRIVEN STORYTELLING</span>
          <span>4 ИНТЕРАКТИВНЫЕ СЦЕНЫ · GO + REACT + POSTGRESQL</span>
        </div>

        <XRayNote
          visible={xrayMode}
          label="Hero // Scrubbed Scroll Typography"
          tech="useScroll + useTransform (leftX, rightX, centerScale, ringRotate)"
          detail="Три строки заголовка разъезжаются в разные стороны синхронно со скроллом, пока секция приклеена через sticky top-14."
        />
      </motion.div>
    </section>
  )
}
