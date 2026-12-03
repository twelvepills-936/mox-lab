import { useRef, useState, type PointerEvent } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Check, MoveHorizontal, Sparkles } from 'lucide-react'
import type { Reason2UXMode } from '@/types/lab'
import { XRayNote } from '@/components/XRayNote'

interface Reason2ProductUxProps {
  uxMode: Reason2UXMode
  density: 1 | 2 | 3
  onChangeMode: (m: Reason2UXMode) => void
  onChangeDensity: (d: 1 | 2 | 3) => void
  xrayMode: boolean
}

export function Reason2ProductUx({
  uxMode,
  density,
  onChangeMode,
  onChangeDensity,
  xrayMode,
}: Reason2ProductUxProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  })

  const lensScale = useTransform(scrollYProgress, [0, 1], [0.88, 1])
  const lensY = useTransform(scrollYProgress, [0, 1], [70, 0])
  const headX = useTransform(scrollYProgress, [0, 1], [50, 0])

  const [splitPercent, setSplitPercent] = useState(52)
  const [liked, setLiked] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  function updateFromClientX(clientX: number) {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setSplitPercent(Math.max(12, Math.min(88, Math.round(pct))))
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromClientX(e.clientX)
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return
    updateFromClientX(e.clientX)
  }

  function handlePointerUp() {
    dragging.current = false
  }

  const paddingClass = density === 1 ? 'p-4' : density === 2 ? 'p-6 sm:p-8' : 'p-8 sm:p-12'

  return (
    <section
      ref={sectionRef}
      id="act-2"
      className="relative overflow-hidden border-b border-[var(--border)] py-24 sm:py-36"
      style={{ backgroundColor: 'var(--paper)', color: 'var(--paper-ink)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <motion.div style={{ x: headX }} className="max-w-2xl">
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] opacity-65">
              Глава 02 // Глазами пользователя vs Глазами робота
            </span>
            <h2 className="font-display mt-4 text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.02]">
              Код и дизайн — единое целое
            </h2>
            <p className="mt-4 text-base sm:text-lg opacity-75 leading-relaxed">
              Потяни шторку: слева — «сделано строго по ТЗ», справа — подход, где чувствуется ритм,
              типографика, воздух и живой отклик.
            </p>
          </motion.div>

          <div className="flex items-center gap-1.5 rounded-full border border-current/20 p-1">
            {([
              { val: 1, label: 'Плотно' },
              { val: 2, label: '8px' },
              { val: 3, label: 'Воздух' },
            ] as const).map((item) => (
              <button
                key={item.val}
                type="button"
                onClick={() => onChangeDensity(item.val)}
                aria-pressed={density === item.val}
                className={`rounded-full px-3.5 py-1.5 font-mono-tech text-xs transition-colors cursor-pointer ${
                  density === item.val
                    ? 'bg-current/15 font-bold'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrubbed Scaling Split-Screen Lens */}
        <motion.div style={{ scale: lensScale, y: lensY }} className="mt-12">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative h-[320px] sm:h-[300px] select-none overflow-hidden rounded-3xl border border-current/20 touch-pan-y cursor-ew-resize shadow-2xl"
            role="slider"
            aria-label="Сравнение подхода по ТЗ и с чувством UX"
            aria-valuemin={12}
            aria-valuemax={88}
            aria-valuenow={splitPercent}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') setSplitPercent((p) => Math.max(12, p - 5))
              if (e.key === 'ArrowRight') setSplitPercent((p) => Math.min(88, p + 5))
            }}
          >
            {/* RIGHT: Studio UX-First */}
            <div
              className={`absolute inset-0 flex flex-col justify-between bg-[#0a0a0c] text-[#f5f5f3] ${paddingClass}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#c8ff00]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Код + Дизайн (MOX Standard)
                  </span>
                  <h3 className="font-display mt-3 text-xl sm:text-3xl font-bold">
                    Живой бренд-портал с характером
                  </h3>
                  <p className="mt-2 max-w-lg text-xs sm:text-sm text-[#a1a1aa] leading-relaxed">
                    Выверенная типографика, контраст ≥ 4.5:1, понятный статус действия и тактильный отклик.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    setLiked((v) => !v)
                    onChangeMode('product')
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#c8ff00] px-5 py-2.5 text-xs font-bold text-[#070708] cursor-pointer"
                >
                  {liked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{liked ? 'Утверждено в прод' : 'Проверить микро-отклик'}</span>
                </motion.button>
                <span className="font-mono-tech text-[11px] text-[#a1a1aa]">
                  WCAG AA · 8px Grid · Spring
                </span>
              </div>
            </div>

            {/* LEFT: Raw Spec */}
            <div
              className="absolute inset-0 bg-[#e4e4e7] text-[#27272a] p-4 flex flex-col justify-between"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            >
              <div>
                <span className="inline-block border border-[#a1a1aa] px-1.5 py-0.5 font-mono text-[10px]">
                  СТРОГО ПО ТЗ
                </span>
                <div className="mt-3 text-base font-normal">
                  Форма отправки данных портала (версия 1)
                </div>
                <p className="mt-1 text-xs text-[#52525b] max-w-md">
                  Функционал выполнен согласно пункту 3.2 технического задания. Без анимаций и визуальных акцентов.
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-[#d4d4d8] pt-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onChangeMode('tz')
                  }}
                  className="border border-[#71717a] bg-white px-3 py-1 text-xs cursor-pointer"
                >
                  Отправить
                </button>
                <span className="font-mono text-[10px]">status: ok</span>
              </div>
            </div>

            {/* Handle */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-[#c8ff00]"
              style={{ left: `${splitPercent}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#c8ff00] bg-[#0a0a0c] text-[#c8ff00] shadow-xl">
                <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-xs opacity-70">
            <span>Тяни шторку мышкой, пальцем или клавишами ← / →</span>
            <span>
              Профиль: {uxMode === 'product' ? 'Продуктовый UX' : 'Формально по ТЗ'} ({splitPercent}%)
            </span>
          </div>
        </motion.div>

        <XRayNote
          visible={xrayMode}
          label="Глава 02 // Contrast Flip + Scrubbed Scale"
          tech="useScroll scale(0.88 -> 1) + GPU clip-path"
          detail="Секция меняет фон на светлую бумагу для ритма, а интерактивная линза плавно увеличивается в размере по мере скролла."
        />
      </div>
    </section>
  )
}
