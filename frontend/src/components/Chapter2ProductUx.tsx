import { useRef, useState, type PointerEvent } from 'react'
import { motion } from 'motion/react'
import { Check, Eye, MoveHorizontal, Sparkles } from 'lucide-react'
import { StickyChapter, StoryBeat } from '@/components/StickyChapter'
import { XRayNote } from '@/components/XRayNote'
import type { Reason2UXMode } from '@/types/lab'

interface Chapter2Props {
  uxMode: Reason2UXMode
  onChangeMode: (m: Reason2UXMode) => void
  xrayMode: boolean
}

export function Chapter2ProductUx({ uxMode, onChangeMode, xrayMode }: Chapter2Props) {
  const [beat, setBeat] = useState(0)
  const [splitPercent, setSplitPercent] = useState(52)
  const [liked, setLiked] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  function updateFromX(clientX: number) {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setSplitPercent(Math.max(12, Math.min(88, Math.round(pct))))
  }

  function onDown(e: PointerEvent<HTMLDivElement>) {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromX(e.clientX)
  }

  return (
    <StickyChapter
      id="act-2"
      timecode="14:00 // Квест 02 · Продуктовый UX"
      title="Код и дизайн — единое целое"
      leftContent={
        <>
          <StoryBeat stepIndex={0} isActive={beat === 0} onActivate={() => setBeat(0)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 01 // ГЛАЗАМИ ПОЛЬЗОВАТЕЛЯ</span>
            <h3 className="font-display text-xl font-bold">Не просто «закрыть тикет по ТЗ»</h3>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Смотрю на интерфейс глазами пользователя и бизнеса. Тонко чувствую отступы, логику UX
              и микровзаимодействия.
            </p>
          </StoryBeat>

          <StoryBeat stepIndex={1} isActive={beat === 1} onActivate={() => setBeat(1)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 02 // ВЫБОР В ИГРЕ</span>
            <h3 className="font-display text-xl font-bold">Сравни два подхода на линзе</h3>
            <p className="mt-2 text-sm text-[var(--text-muted)] mb-4">
              Потяни шторку справа или выбери стандарт качества для релиза в MOX:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onChangeMode('tz')
                  setSplitPercent(82)
                }}
                aria-pressed={uxMode === 'tz'}
                className={`rounded-full border px-4 py-2 text-xs font-medium cursor-pointer ${
                  uxMode === 'tz'
                    ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)]'
                }`}
              >
                Формально по ТЗ
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeMode('product')
                  setSplitPercent(18)
                }}
                aria-pressed={uxMode === 'product'}
                className={`rounded-full border px-4 py-2 text-xs font-bold cursor-pointer ${
                  uxMode === 'product'
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text)]'
                }`}
              >
                С чувством UX
              </button>
            </div>
          </StoryBeat>
        </>
      }
      stickyVisual={
        <div>
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 mb-4">
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)]">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              ОПТИЧЕСКАЯ ЛИНЗА // {splitPercent}%
            </span>
            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
              {uxMode === 'product' ? 'UX: 100%' : 'UX: 45%'}
            </span>
          </div>

          <div
            ref={containerRef}
            onPointerDown={onDown}
            onPointerMove={(e) => dragging.current && updateFromX(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            className="relative h-[250px] sm:h-[270px] select-none overflow-hidden rounded-2xl border border-[var(--border-strong)] touch-pan-y cursor-ew-resize"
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
            {/* RIGHT: Studio UX */}
            <div className="absolute inset-0 flex flex-col justify-between bg-[#09090b] p-5 sm:p-6 text-[#f4f4f5]">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#c8ff00]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  КОД + ДИЗАЙН (MOX-СТАНДАРТ)
                </span>
                <h3 className="font-display mt-2.5 text-lg sm:text-2xl font-bold">
                  Живой бренд-портал с характером
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#a1a1aa]">
                  Выверенный 8px-ритм, контраст ≥ 4.5:1 и пружинный отклик.
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-white/15 pt-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation()
                    setLiked((v) => !v)
                    onChangeMode('product')
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#c8ff00] px-4 py-2 text-xs font-bold text-[#09090b] cursor-pointer"
                >
                  {liked && <Check className="h-3.5 w-3.5" />}
                  <span>{liked ? 'Утверждено в прод' : 'Проверить отклик'}</span>
                </motion.button>
                <span className="font-mono-tech text-[11px] text-[#a1a1aa]">WCAG AA</span>
              </div>
            </div>

            {/* LEFT: Raw Spec */}
            <div
              className="absolute inset-0 flex flex-col justify-between bg-[#e4e4e7] p-4 text-[#27272a]"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            >
              <div>
                <span className="border border-[#a1a1aa] px-1.5 py-0.5 font-mono text-[10px]">СТРОГО ПО ТЗ</span>
                <div className="mt-2.5 text-sm sm:text-base">Форма отправки данных (версия 1)</div>
                <p className="mt-1 text-xs text-[#52525b]">
                  Выполнено согласно пункту 3.2 ТЗ. Анимации и акценты не запрашивались.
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
            <div className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-[#c8ff00]" style={{ left: `${splitPercent}%` }}>
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#c8ff00] bg-[#09090b] text-[#c8ff00] shadow-xl">
                <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
          </div>

          <XRayNote
            visible={xrayMode}
            label="Глава 02 // Sticky Before/After Lens"
            tech="GPU clip-path: inset() + Pointer Capture"
            detail="Сравнительная линза остаётся приклеенной при скролле и реагирует на мышь, тач и стрелки клавиатуры."
          />
        </div>
      }
    />
  )
}
