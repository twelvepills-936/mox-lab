import { motion } from 'motion/react'
import { ArrowDown } from 'lucide-react'
import BlurText from '@/components/reactbits/BlurText'
import DecryptedText from '@/components/reactbits/DecryptedText'
import Magnet from '@/components/reactbits/Magnet'
import type { StudioMode } from '@/types/lab'

interface GameHeroProps {
  studioMode: StudioMode
  onSelectMode: (m: StudioMode) => void
}

const MODES: Array<{ id: StudioMode; label: string }> = [
  { id: 'brand', label: '01 / Бренд-запуск' },
  { id: 'product', label: '02 / Сложный продукт' },
  { id: 'experiment', label: '03 / AI-эксперимент' },
]

export function GameHero({ studioMode, onSelectMode }: GameHeroProps) {
  return (
    <section className="border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <DecryptedText
          text="09:30 // ИНТЕРАКТИВНАЯ ИГРА · ДЕНЬ 1 В MOX STUDIO"
          animateOn="view"
          speed={40}
          className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]"
          encryptedClassName="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]"
        />

        <h1 className="font-display mt-5 text-4xl sm:text-6xl lg:text-8xl font-bold uppercase leading-[0.94] tracking-[-0.03em]">
          <BlurText text="ДЕНЬ 1 В MOX:" delay={45} animateBy="words" direction="top" className="block" />
          <motion.span
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="block mt-1"
            style={{ color: 'var(--accent)' }}
          >
            ПОЧЕМУ СО МНОЙ
          </motion.span>
        </h1>

        <p className="mt-6 max-w-2xl text-sm sm:text-lg text-[var(--text-muted)] leading-relaxed">
          Проживи один рабочий день в студии через скролл и игровые решения. В каждой главе слева
          крутится сюжет, а справа приклеен интерактивный экран. Твои выборы определят финал дня и
          сохранятся в <span className="text-[var(--text)] font-medium">PostgreSQL</span>.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectMode(m.id)}
              aria-pressed={studioMode === m.id}
              className={`rounded-full border px-4 py-2 font-mono-tech text-xs uppercase transition-colors cursor-pointer ${
                studioMode === m.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-bold'
                  : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          <Magnet magnetStrength={3.5} padding={32}>
            <a
              href="#act-1"
              className="inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 font-mono-tech text-xs font-bold uppercase tracking-wider shadow-lg"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
            >
              <span>Начать смену (11:15)</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </Magnet>
        </div>
      </div>
    </section>
  )
}
