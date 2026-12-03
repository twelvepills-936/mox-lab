import { useRef } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react'
import { AlertTriangle, Handshake, MessageCircle } from 'lucide-react'
import type { Reason4CommChoice } from '@/types/lab'
import { XRayNote } from '@/components/XRayNote'

interface Reason4CommunicationProps {
  choice: Reason4CommChoice
  onChange: (c: Reason4CommChoice) => void
  xrayMode: boolean
}

export function Reason4Communication({ choice, onChange, xrayMode }: Reason4CommunicationProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  })

  const chatY = useTransform(scrollYProgress, [0, 1], [70, 0])
  const chatOpacity = useTransform(scrollYProgress, [0, 0.7], [0, 1])

  const isNegotiate = choice === 'negotiate'

  const scales = isNegotiate
    ? [
        { label: 'Доверие руководства', score: 95 },
        { label: 'Здоровье команды', score: 92 },
        { label: 'Качество релиза в срок', score: 94 },
      ]
    : [
        { label: 'Доверие руководства', score: 34 },
        { label: 'Здоровье команды', score: 22 },
        { label: 'Качество релиза в срок', score: 40 },
      ]

  return (
    <section
      ref={sectionRef}
      id="act-4"
      className="relative overflow-hidden border-b border-[var(--border)] py-24 sm:py-36"
    >
      <motion.div style={{ y: chatY, opacity: chatOpacity }} className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Глава 04 // Рабочий чат · Пятница, 16:30
          </span>
          <h2 className="font-display mt-4 text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.02]">
            Честный диалог вместо срыва сроков
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
            Если прилетает нереалистичный дедлайн, я не соглашаюсь молча. Выбери ответ в чате и
            посмотри, что будет с командой и релизом.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 items-start">
          {/* Dialogue Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="max-w-[90%] border-l-2 border-[var(--border-strong)] pl-4 py-1">
              <span className="block font-mono-tech text-[10px] uppercase text-[var(--text-muted)] mb-1">
                Руководитель · 16:30
              </span>
              <p className="text-base sm:text-lg text-[var(--text)]">
                «Слушай, клиент просит к понедельнику ещё личный кабинет, оплату и редизайн шапки. Успеем же?»
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={choice}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="ml-auto max-w-[90%] rounded-2xl p-4 sm:p-5 text-sm sm:text-base"
                style={{
                  backgroundColor: isNegotiate ? 'var(--accent)' : '#f59e0b',
                  color: isNegotiate ? 'var(--accent-contrast)' : '#070708',
                }}
              >
                <span className="block font-mono-tech text-[10px] uppercase opacity-75 mb-1">
                  Ты · 16:32
                </span>
                {isNegotiate
                  ? '«Три блока за выходные качественно не собрать — слишком высокий риск в оплате. Давай в понедельник выкатим шапку и сбор заявок (100% надёжно), а кабинет и оплату — в среду без багов».'
                  : '«Ок, постараемся всё успеть к утру понедельника!» (ушёл пить третий эспрессо...)'}
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`reply-${choice}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="max-w-[85%] border-l-2 border-[var(--accent)] pl-4 py-1 text-sm text-[var(--text-muted)]"
              >
                <span className="block font-mono-tech text-[10px] uppercase text-[var(--accent)] mb-1">
                  Руководитель · 16:33
                </span>
                {isNegotiate
                  ? '«Отличный план, спасибо за честный расклад. Согласую с клиентом релиз в два этапа!»'
                  : '«Ок...» (в понедельник оплата падает на проде, релиз переносят на нервах).'}
              </motion.div>
            </AnimatePresence>

            <div className="pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onChange('silent')}
                aria-pressed={!isNegotiate}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                  !isNegotiate
                    ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                    : 'border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Кивнуть молча</span>
              </button>

              <button
                type="button"
                onClick={() => onChange('negotiate')}
                aria-pressed={isNegotiate}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                  isNegotiate
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border)] text-[var(--text)]'
                }`}
              >
                <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Предложить компромисс</span>
              </button>
            </div>
          </div>

          {/* Outcome Scales */}
          <div className="lg:col-span-5 space-y-6 border-t lg:border-t-0 lg:border-l border-[var(--border)] pt-6 lg:pt-0 lg:pl-8">
            <span className="font-mono-tech text-xs uppercase tracking-wider text-[var(--text-muted)]">
              Результат для команды
            </span>
            {scales.map((s) => (
              <div key={s.label}>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-[var(--text-muted)]">{s.label}</span>
                  <span className="font-mono-tech font-bold text-[var(--text)]">{s.score}%</span>
                </div>
                <div className="h-1.5 w-full bg-[var(--border)] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${s.score}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    className="h-full"
                    style={{ backgroundColor: isNegotiate ? 'var(--accent)' : '#f59e0b' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <XRayNote
          visible={xrayMode}
          label="Глава 04 // Editorial Chat"
          tech="useScroll + AnimatePresence"
          detail="Сцена появляется с подъёмом по скроллу; выбор реплики сразу пересчитывает шкалы доверия и здоровья команды."
        />
      </motion.div>
    </section>
  )
}
