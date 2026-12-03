import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { AlertCircle, Bot, Clock, Wrench } from 'lucide-react'
import { WORKFLOW_STAGES, WORKFLOW_TOOLS } from '@/data/workflowData'

export function WorkflowSection() {
  const [activeId, setActiveId] = useState(WORKFLOW_STAGES[0].id)
  const activeStage = WORKFLOW_STAGES.find((s) => s.id === activeId) ?? WORKFLOW_STAGES[0]

  return (
    <motion.section
      id="ai-workflow"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55 }}
      className="border-b border-[var(--border)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="max-w-2xl mb-12">
          <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            Прозрачный процесс // Обязательный раздел
          </span>
          <h2 className="font-display mt-3 text-3xl sm:text-5xl font-bold tracking-tight">
            AI Workflow
          </h2>
          <p className="mt-3 text-base text-[var(--text-muted)]">
            Реальный процесс разработки: модели, MCP, ключевые промпты, ошибки AI и ручные правки.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 border-y border-[var(--border)] py-8 mb-10">
          {WORKFLOW_TOOLS.map((group) => (
            <div key={group.category}>
              <div className="flex items-center gap-2 font-mono-tech text-xs uppercase text-[var(--accent)] mb-3">
                <Bot className="h-4 w-4" aria-hidden="true" />
                <span>{group.category}</span>
              </div>
              <ul className="space-y-1.5 text-sm text-[var(--text-muted)]">
                {group.items.map((item) => (
                  <li key={item}>• <span className="text-[var(--text)]">{item}</span></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pb-6 border-b border-[var(--border)]" role="tablist" aria-label="Этапы AI Workflow">
          {WORKFLOW_STAGES.map((stage) => {
            const selected = stage.id === activeId
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(stage.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                  selected
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <span>{stage.title}</span>
                <span className="font-mono-tech opacity-75">{stage.duration}</span>
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeStage.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="mt-8 grid gap-8 md:grid-cols-2"
          >
            <div className="space-y-4">
              <div>
                <span className="font-mono-tech text-[11px] uppercase text-[var(--accent)]">
                  Что делал AI
                </span>
                <p className="mt-2 text-sm sm:text-base text-[var(--text)] leading-relaxed">
                  {activeStage.aiRole}
                </p>
              </div>
              <div className="border-t border-[var(--border)] pt-4">
                <span className="font-mono-tech text-[11px] uppercase text-[var(--text-muted)]">
                  Ключевой промпт
                </span>
                <p className="mt-2 font-mono-tech text-xs text-[var(--text-muted)] leading-relaxed">
                  «{activeStage.promptSample}»
                </p>
              </div>
            </div>

            <div className="space-y-4 border-t md:border-t-0 md:border-l border-[var(--border)] pt-4 md:pt-0 md:pl-8">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase text-[var(--text-muted)]">
                  <Clock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Решения разработчика
                </span>
                <p className="mt-2 text-sm sm:text-base text-[var(--text)] leading-relaxed">
                  {activeStage.humanRole}
                </p>
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase text-amber-400">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Ошибка AI и исправление
                </span>
                <p className="mt-2 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  {activeStage.aiMistake}
                </p>
                <div className="mt-2 flex items-start gap-1.5 text-xs sm:text-sm text-[var(--text)]">
                  <Wrench className="h-3.5 w-3.5 shrink-0 text-[var(--accent)] mt-0.5" aria-hidden="true" />
                  <span>{activeStage.humanFix}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.section>
  )
}
