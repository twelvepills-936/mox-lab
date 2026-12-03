import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, Handshake, MessageCircle } from 'lucide-react'
import { StickyChapter, StoryBeat } from '@/components/StickyChapter'
import { XRayNote } from '@/components/XRayNote'
import type { Reason4CommChoice } from '@/types/lab'

interface Chapter4Props {
  choice: Reason4CommChoice
  onChange: (c: Reason4CommChoice) => void
  xrayMode: boolean
}

export function Chapter4Communication({ choice, onChange, xrayMode }: Chapter4Props) {
  const [beat, setBeat] = useState(0)
  const isNegotiate = choice === 'negotiate'

  return (
    <StickyChapter
      id="act-4"
      timecode="17:45 // Квест 04 · Пятничный дедлайн"
      title="Честный диалог вместо срыва сроков"
      leftContent={
        <>
          <StoryBeat stepIndex={0} isActive={beat === 0} onActivate={() => setBeat(0)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 01 // ВХОДЯЩИЙ ЗАПРОС</span>
            <h3 className="font-display text-xl font-bold">Нереалистичный дедлайн</h3>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Если засыпают срочными задачами, я не соглашаюсь молча, чтобы потом сорвать сроки.
            </p>
          </StoryBeat>

          <StoryBeat stepIndex={1} isActive={beat === 1} onActivate={() => setBeat(1)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 02 // ВЫБОР ОТВЕТА</span>
            <h3 className="font-display text-xl font-bold">Как ответишь в чате?</h3>
            <p className="mt-2 text-sm text-[var(--text-muted)] mb-4">
              Выбери стратегию — она повлияет на доверие и здоровье команды в финале дня:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChange('silent')}
                aria-pressed={!isNegotiate}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs cursor-pointer ${
                  !isNegotiate
                    ? 'border-amber-500 bg-amber-500/20 text-amber-400'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)]'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Кивнуть молча</span>
              </button>
              <button
                type="button"
                onClick={() => onChange('negotiate')}
                aria-pressed={isNegotiate}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  isNegotiate
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text)]'
                }`}
              >
                <Handshake className="h-3.5 w-3.5" />
                <span>Предложить компромисс</span>
              </button>
            </div>
          </StoryBeat>
        </>
      }
      stickyVisual={
        <div>
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 mb-4">
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)]">
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              РАБОЧИЙ ЧАТ · 17:45
            </span>
            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
              ДОВЕРИЕ: {isNegotiate ? '95%' : '34%'}
            </span>
          </div>

          <div className="space-y-3 mb-5">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-3.5 text-xs sm:text-sm">
              <span className="block font-mono-tech text-[10px] text-[var(--text-muted)] mb-1">
                Руководитель
              </span>
              «Нужно к понедельнику ещё личный кабинет, оплату и редизайн шапки. Успеем?»
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={choice}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="ml-auto max-w-[92%] rounded-2xl p-3.5 text-xs sm:text-sm"
                style={{
                  backgroundColor: isNegotiate ? 'var(--accent)' : '#f59e0b',
                  color: isNegotiate ? 'var(--accent-contrast)' : '#09090b',
                }}
              >
                {isNegotiate
                  ? '«Три блока за выходные надёжно не собрать. В понедельник выкатим шапку и заявки, а оплату — в среду без багов».'
                  : '«Ок, постараемся всё успеть!» (ночной аврал и падение оплаты в понедельник)'}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 border-t border-[var(--border)] pt-4">
            {[
              { label: 'Доверие', val: isNegotiate ? 95 : 34 },
              { label: 'Команда', val: isNegotiate ? 92 : 22 },
              { label: 'Релиз', val: isNegotiate ? 94 : 40 },
            ].map((m) => (
              <div key={m.label}>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[var(--text-muted)]">{m.label}</span>
                  <span className="font-mono-tech font-bold">{m.val}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
                  <motion.div
                    animate={{ width: `${m.val}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    className="h-full"
                    style={{ backgroundColor: isNegotiate ? 'var(--accent)' : '#f59e0b' }}
                  />
                </div>
              </div>
            ))}
          </div>

          <XRayNote
            visible={xrayMode}
            label="Глава 04 // Sticky Messenger"
            tech="AnimatePresence + Spring Gauges"
            detail="Выбор реплики в левой колонке сразу обновляет диалог и шкалы на приклеенном правом экране."
          />
        </div>
      }
    />
  )
}
