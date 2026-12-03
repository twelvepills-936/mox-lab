import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, Volume2, VolumeX, Wrench, X } from 'lucide-react'
import { STACK_ITEMS, WORKFLOW_STAGES, WORKFLOW_TOOLS } from '@/data/workflowData'

interface HudOverlayProps {
  storageStatus: string
  soundEnabled: boolean
  onToggleSound: () => void
}

export function HudOverlay({ storageStatus, soundEnabled, onToggleSound }: HudOverlayProps) {
  const [drawer, setDrawer] = useState<'workflow' | 'stack' | null>(null)
  const [activeStageId, setActiveStageId] = useState(WORKFLOW_STAGES[0].id)
  const activeStage = WORKFLOW_STAGES.find((s) => s.id === activeStageId) ?? WORKFLOW_STAGES[0]

  return (
    <>
      {/* Minimal Lusion-style adaptive HUD */}
      <header className="fixed top-0 left-0 right-0 z-40 px-5 py-5 sm:px-10 pointer-events-none mix-blend-difference text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="pointer-events-auto flex items-center gap-3">
            <span className="font-display text-xs sm:text-sm font-bold tracking-tight uppercase">
              MOX · LAB
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest opacity-70">
              <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
              {storageStatus === 'postgres' ? 'PG' : 'LIVE'}
            </span>
          </div>

          <nav aria-label="Разделы" className="pointer-events-auto flex items-center gap-4 sm:gap-7">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.15em] opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 opacity-60" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Звук' : 'Тихо'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDrawer('workflow')}
              className="font-mono-tech text-xs uppercase tracking-[0.15em] opacity-85 hover:opacity-100 transition-opacity cursor-pointer border-b border-transparent hover:border-white pb-0.5"
            >
              AI Workflow
            </button>

            <button
              type="button"
              onClick={() => setDrawer('stack')}
              className="font-mono-tech text-xs uppercase tracking-[0.15em] opacity-85 hover:opacity-100 transition-opacity cursor-pointer border-b border-transparent hover:border-white pb-0.5"
            >
              Стек
            </button>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {drawer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawer(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-8 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={drawer === 'workflow' ? 'AI Workflow' : 'Стек технологий'}
          >
            {/* data-lenis-prevent stops Lenis from hijacking wheel scroll inside the modal */}
            <motion.div
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="relative max-h-[85dvh] w-full max-w-5xl overflow-y-auto overscroll-contain bg-[#0c0d12] p-6 sm:p-12 text-[#eef0f7] border border-white/15 shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-white/15 pb-6 mb-8">
                <div>
                  <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#f5e663]">
                    {drawer === 'workflow' ? '01 // ПРОЗРАЧНЫЙ ПРОЦЕСС' : '02 // АРХИТЕКТУРА'}
                  </span>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold mt-2 tracking-tight">
                    {drawer === 'workflow' ? 'AI Workflow' : 'Стек и выбор'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawer(null)}
                  aria-label="Закрыть окно"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 hover:border-[#f5e663] hover:text-[#f5e663] transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {drawer === 'workflow' ? (
                <div className="space-y-10">
                  <div className="grid gap-8 sm:grid-cols-2">
                    {WORKFLOW_TOOLS.map((g) => (
                      <div key={g.category} className="border-t border-white/15 pt-4">
                        <div className="font-mono-tech text-xs uppercase tracking-wider text-[#f5e663] mb-3">
                          {g.category}
                        </div>
                        <ul className="space-y-2 text-sm text-white/75">
                          {g.items.map((item) => (
                            <li key={item}>— <span className="text-white">{item}</span></li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="flex flex-wrap gap-2 border-b border-white/15 pb-4 mb-6">
                      {WORKFLOW_STAGES.map((st) => {
                        const active = st.id === activeStageId
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setActiveStageId(st.id)}
                            className={`rounded-full px-4 py-2 font-mono-tech text-xs transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#f5e663] text-[#0c0d12] font-bold'
                                : 'border border-white/20 text-white/75 hover:border-white'
                            }`}
                          >
                            {st.title} ({st.duration})
                          </button>
                        )
                      })}
                    </div>

                    <div className="grid gap-8 md:grid-cols-2">
                      <div className="space-y-4">
                        <div>
                          <span className="font-mono-tech text-xs uppercase text-[#f5e663]">Что делал AI</span>
                          <p className="mt-2 text-base text-white/90 leading-relaxed">{activeStage.aiRole}</p>
                        </div>
                        <div className="border-t border-white/15 pt-4">
                          <span className="font-mono-tech text-xs uppercase text-white/50">Ключевой промпт</span>
                          <p className="mt-2 font-mono-tech text-xs text-white/75 leading-relaxed">
                            «{activeStage.promptSample}»
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/15 pt-4 md:pt-0 md:pl-8">
                        <div>
                          <span className="font-mono-tech text-xs uppercase text-white/50">Решения человека</span>
                          <p className="mt-2 text-base text-white/90 leading-relaxed">{activeStage.humanRole}</p>
                        </div>
                        <div className="border-t border-white/15 pt-4 space-y-2 text-sm">
                          <div className="flex items-start gap-2 text-[#ff8787]">
                            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>{activeStage.aiMistake}</span>
                          </div>
                          <div className="flex items-start gap-2 text-[#f5e663]">
                            <Wrench className="h-4 w-4 shrink-0 mt-0.5" />
                            <span>{activeStage.humanFix}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid gap-8 sm:grid-cols-2">
                  {STACK_ITEMS.map((item, idx) => (
                    <div key={item.name} className="border-t border-white/15 pt-5">
                      <span className="font-mono-tech text-xs uppercase text-[#f5e663]">
                        0{idx + 1} // {item.role}
                      </span>
                      <h3 className="font-display mt-2 text-xl font-bold">{item.name}</h3>
                      <p className="mt-2 text-sm text-white/75 leading-relaxed">{item.why}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
