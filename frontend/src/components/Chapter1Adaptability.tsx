import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, Compass, Flame, Plug, RefreshCw } from 'lucide-react'
import { StickyChapter, StoryBeat } from '@/components/StickyChapter'
import { XRayNote } from '@/components/XRayNote'
import type { Reason1Challenge } from '@/types/lab'

interface Chapter1Props {
  challenge: Reason1Challenge
  onChange: (c: Reason1Challenge) => void
  xrayMode: boolean
}

const CHALLENGES: Record<
  Reason1Challenge,
  { label: string; icon: typeof RefreshCw; brief: string; steps: string[] }
> = {
  migration: {
    label: 'Экстренный перенос бэкенда',
    icon: RefreshCw,
    brief: '«Старый сервис падает под нагрузкой — нужно перенести ядро на Go до конца дня.»',
    steps: ['Срез контрактов', 'Каркас на Go', 'Теневой прогон', 'Плавный свитч'],
  },
  api: {
    label: 'Сложное API без доки',
    icon: Plug,
    brief: '«Платёжный шлюз прислал PDF 2019 года и 40 вебхуков, половина полей не совпадает.»',
    steps: ['Разведка боем', 'Анти-хрупкий адаптер', 'HMAC + ретраи', 'Алерты в логах'],
  },
  new_stack: {
    label: 'Уход в новый стек',
    icon: Compass,
    brief: '«Проекту нужен инструмент, с которым раньше никто в команде не работал.»',
    steps: ['Карта ядра 20/80', 'Сквозной спайк', 'AI + ручной ревью', 'Чистый прод'],
  },
}

export function Chapter1Adaptability({ challenge, onChange, xrayMode }: Chapter1Props) {
  const [beat, setBeat] = useState(0)
  const current = CHALLENGES[challenge]

  return (
    <StickyChapter
      id="act-1"
      timecode="11:15 // Квест 01 · Адаптивность без границ"
      title="Нулевое трение при старте"
      leftContent={
        <>
          <StoryBeat stepIndex={0} isActive={beat === 0} onActivate={() => setBeat(0)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 01 // СИТУАЦИЯ</span>
            <h3 className="font-display text-xl font-bold">Прилетает незнакомая задача</h3>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Для меня нет понятия «я этого никогда не делал, поэтому не смогу». Не жду готовых
              инструкций — сразу ныряю в архитектуру задачи.
            </p>
          </StoryBeat>

          <StoryBeat stepIndex={1} isActive={beat === 1} onActivate={() => setBeat(1)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 02 // ВЫБОР В ИГРЕ</span>
            <h3 className="font-display text-xl font-bold">Выбери вызов для симуляции</h3>
            <p className="mt-2 text-sm text-[var(--text-muted)] mb-4">
              Кликни на любой сценарий — посмотри, как хаос раскладывается в 4 шага до продакшена:
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(CHALLENGES) as Reason1Challenge[]).map((k) => {
                const item = CHALLENGES[k]
                const Icon = item.icon
                const active = k === challenge
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => onChange(k)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-bold'
                        : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </div>
          </StoryBeat>

          <StoryBeat stepIndex={2} isActive={beat === 2} onActivate={() => setBeat(2)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 03 // РЕЗУЛЬТАТ</span>
            <h3 className="font-display text-xl font-bold">Выведено в продакшен</h3>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Адаптация и скорость погружения в новые области — мой главный навык, который не раз
              выручал на реальных проектах.
            </p>
          </StoryBeat>
        </>
      }
      stickyVisual={
        <div>
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 mb-5">
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)]">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              STICKY-ЭКРАН // КАДР 0{beat + 1}
            </span>
            <span className="font-mono-tech text-xs text-[var(--text-muted)]">ПАНИКА: 0%</span>
          </div>

          <AnimatePresence mode="wait">
            {beat === 0 && (
              <motion.div
                key="b0"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="space-y-4 py-4"
              >
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
                  <span className="font-mono-tech text-[11px] uppercase text-amber-400">Входящий бриф</span>
                  <p className="font-display mt-2 text-lg sm:text-xl font-medium">{current.brief}</p>
                </div>
                <p className="font-mono-tech text-xs text-[var(--text-muted)]">
                  ↓ Скролль дальше, чтобы разобрать задачу
                </p>
              </motion.div>
            )}

            {beat >= 1 && (
              <motion.div
                key={`b1-${challenge}-${beat}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.28 }}
                className="space-y-4"
              >
                <p className="text-sm font-medium text-[var(--text)]">{current.brief}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {current.steps.map((st, idx) => (
                    <motion.div
                      key={st}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4"
                    >
                      <div className="flex items-center justify-between font-mono-tech text-[11px] text-[var(--accent)]">
                        <span>ШАГ 0{idx + 1}</span>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                      <div className="font-display mt-2 text-sm font-bold">{st}</div>
                    </motion.div>
                  ))}
                </div>
                {beat === 2 && (
                  <div className="rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/40 px-4 py-2.5 font-mono-tech text-xs text-[var(--accent)]">
                    ✓ Квест 01 выполнен · Скорость команды: 100%
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <XRayNote
            visible={xrayMode}
            label="Глава 01 // Sticky Scrollytelling"
            tech="position: sticky + useInView StoryBeat"
            detail="Левая колонка скроллится через 3 сюжетных кадра, а правая остаётся приклеенной и плавно меняет состояние."
          />
        </div>
      }
    />
  )
}
