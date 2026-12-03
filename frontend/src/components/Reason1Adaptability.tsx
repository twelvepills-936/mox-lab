import { useRef } from 'react'
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react'
import { ArrowRight, CheckCircle2, Compass, Plug, RefreshCw } from 'lucide-react'
import type { Reason1Challenge } from '@/types/lab'
import { XRayNote } from '@/components/XRayNote'

interface Reason1AdaptabilityProps {
  challenge: Reason1Challenge
  onChange: (c: Reason1Challenge) => void
  xrayMode: boolean
}

const CHALLENGES: Record<
  Reason1Challenge,
  {
    label: string
    icon: typeof RefreshCw
    brief: string
    punchline: string
    steps: Array<{ title: string; detail: string; time: string }>
  }
> = {
  migration: {
    label: 'Экстренный перенос бэкенда',
    icon: RefreshCw,
    brief: '«Старый сервис на Python падает под нагрузкой. Нужно перенести ядро на Go до конца недели!»',
    punchline: 'Паника: 0% · Контракты сохранены · Задержка упала в 12×',
    steps: [
      { title: 'Срез контрактов', detail: 'Фиксирую все JSON-схемы и скрытые edge-cases.', time: '2ч' },
      { title: 'Каркас на Go', detail: 'Поднимаю чистый роутер + pgxpool рядом со старым.', time: '4ч' },
      { title: 'Теневой прогон', detail: 'Сверяю ответы старого и нового API на живых данных.', time: '3ч' },
      { title: 'Плавный свитч', detail: 'Переключаю трафик с откатом в 1 клик.', time: '15м' },
    ],
  },
  api: {
    label: 'Сложное API без доки',
    icon: Plug,
    brief: '«Платёжный шлюз прислал PDF 2019 года и 40 вебхуков, половина полей не совпадает.»',
    punchline: 'Паника: 0% · Вебхуки идемпотентны · Ошибки ловятся сразу',
    steps: [
      { title: 'Разведка боем', detail: 'Снимаю реальные пейлоады в песочнице вместо веры PDF.', time: '1ч' },
      { title: 'Анти-хрупкий адаптер', detail: 'Изолирую внешний хаос за строгими типами внутри.', time: '3ч' },
      { title: 'Ретраи и подписи', detail: 'Добавляю проверку HMAC, таймауты и backoff.', time: '2ч' },
      { title: 'Алерты в логах', detail: 'Любой сбой шлюза виден за 5 секунд.', time: '1ч' },
    ],
  },
  new_stack: {
    label: 'Уход в новый стек',
    icon: Compass,
    brief: '«Проекту нужен инструмент, с которым раньше никто в команде не работал. Инструкций нет.»',
    punchline: 'Паника: 0% · Освоено на бою · Код не выглядит «учебным»',
    steps: [
      { title: 'Карта ядра (20/80)', detail: 'Вычленяю ключевые концепции нового стека за вечер.', time: '2ч' },
      { title: 'Сквозной спайк', detail: 'Собираю минимальный путь от кнопки до записи в БД.', time: '3ч' },
      { title: 'AI + ручной ревью', detail: 'Ускоряю рутину через AI, но сверяю паттерны по докам.', time: '2ч' },
      { title: 'Продакшен-полировка', detail: 'Убираю костыли, настраиваю Docker и мониторинг.', time: '2ч' },
    ],
  },
}

export function Reason1Adaptability({ challenge, onChange, xrayMode }: Reason1AdaptabilityProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  })

  const numY = useTransform(scrollYProgress, [0, 1], [120, -20])
  const titleX = useTransform(scrollYProgress, [0, 1], [-50, 0])
  const titleOpacity = useTransform(scrollYProgress, [0, 0.55], [0, 1])
  const gridY = useTransform(scrollYProgress, [0.15, 1], [90, 0])
  const gridOpacity = useTransform(scrollYProgress, [0.15, 0.85], [0, 1])

  const current = CHALLENGES[challenge]

  return (
    <section
      ref={sectionRef}
      id="act-1"
      className="relative overflow-hidden border-b border-[var(--border)] py-24 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 relative">
        {/* Giant Parallax Chapter Number */}
        <motion.div
          style={{ y: numY }}
          aria-hidden="true"
          className="pointer-events-none select-none font-display text-[140px] sm:text-[220px] font-bold leading-none text-[var(--text)] opacity-[0.04] absolute -top-10 right-4 sm:right-12"
        >
          01
        </motion.div>

        <motion.div style={{ x: titleX, opacity: titleOpacity }} className="max-w-3xl">
          <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            Глава 01 // Пятница, 18:15 · Незнакомый вызов
          </span>
          <h2 className="font-display mt-4 text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.02]">
            Нулевое трение при старте
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
            Для меня нет понятия «я этого никогда не делал, поэтому не смогу». Выбери горящий вызов — и
            посмотри, как хаос собирается в чёткий путь до продакшена.
          </p>
        </motion.div>

        <motion.div style={{ y: gridY, opacity: gridOpacity }} className="mt-10">
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Выбор нестандартного вызова">
            {(Object.keys(CHALLENGES) as Reason1Challenge[]).map((key) => {
              const item = CHALLENGES[key]
              const Icon = item.icon
              const active = key === challenge
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange(key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'border-[var(--border)] text-[var(--text)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={challenge}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="mt-8 border-t border-[var(--border)] pt-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
                <p className="max-w-2xl font-display text-lg sm:text-2xl font-medium text-[var(--text)]">
                  {current.brief}
                </p>
                <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-[var(--accent)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {current.punchline}
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {current.steps.map((step, idx) => (
                  <motion.div
                    key={step.title}
                    initial={{ opacity: 0, y: 24, rotate: idx % 2 === 0 ? -2 : 2 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22, delay: idx * 0.06 }}
                    className="border-t border-[var(--border-strong)] pt-4"
                  >
                    <div className="flex items-center justify-between font-mono-tech text-xs">
                      <span className="text-[var(--accent)]">0{idx + 1}</span>
                      <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                        {step.time}
                        {idx < current.steps.length - 1 && (
                          <ArrowRight className="hidden lg:inline h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                        )}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-lg font-bold text-[var(--text)]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">{step.detail}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        <XRayNote
          visible={xrayMode}
          label="Глава 01 // Scrubbed Entrance"
          tech="useScroll + useTransform (titleX, gridY, numY)"
          detail="Заголовок въезжает слева, гигантский номер плывёт с параллаксом, а сетка шагов поднимается синхронно со скроллом."
        />
      </div>
    </section>
  )
}
