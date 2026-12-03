import { useState } from 'react'
import { motion } from 'motion/react'
import { Activity, Database, Gauge, Server } from 'lucide-react'
import { StickyChapter, StoryBeat } from '@/components/StickyChapter'
import { XRayNote } from '@/components/XRayNote'
import type { Reason3ArchChoice } from '@/types/lab'

interface Chapter3Props {
  choice: Reason3ArchChoice
  onChange: (c: Reason3ArchChoice) => void
  xrayMode: boolean
}

export function Chapter3Architecture({ choice, onChange, xrayMode }: Chapter3Props) {
  const [beat, setBeat] = useState(0)
  const [step, setStep] = useState(choice === 'refactor' ? 3 : 0)

  function applyStep(n: number) {
    setStep(n)
    onChange(n >= 2 ? 'refactor' : 'legacy')
  }

  const isFast = step >= 2
  const latency = step === 0 ? 840 : step === 1 ? 390 : step === 2 ? 42 : 16
  const rps = step === 0 ? 120 : step === 1 ? 650 : step === 2 ? 2800 : 4200

  const switches = [
    { id: 1, title: '01. Go-воркер', icon: Server },
    { id: 2, title: '02. Dual-Write БД', icon: Database },
    { id: 3, title: '03. 100% трафика', icon: Gauge },
  ]

  return (
    <StickyChapter
      id="act-3"
      timecode="16:20 // Квест 03 · Трафик ×10"
      title="Переезд без даунтайма"
      leftContent={
        <>
          <StoryBeat stepIndex={0} isActive={beat === 0} onActivate={() => setBeat(0)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 01 // КРИЗИС НА ПРОДЕ</span>
            <h3 className="font-display text-xl font-bold">Старый бэкенд задыхается</h3>
            <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Если текущая реализация тормозит проект, я не закрываю глаза: могу переписать узкое
              место на быстрый стек и пересобрать БД «на лету» без остановки сервиса.
            </p>
          </StoryBeat>

          <StoryBeat stepIndex={1} isActive={beat === 1} onActivate={() => setBeat(1)}>
            <span className="font-mono-tech text-xs text-[var(--accent)] mb-2">КАДР 02 // ПЕРЕКЛЮЧЕНИЕ</span>
            <h3 className="font-display text-xl font-bold">Управляй миграцией на пульте</h3>
            <p className="mt-2 text-sm text-[var(--text-muted)] mb-4">
              Включай шаги по очереди на правом экране или сбрось в Legacy, чтобы увидеть разницу в отклике.
            </p>
            <button
              type="button"
              onClick={() => applyStep(step === 3 ? 0 : 3)}
              className="rounded-full border border-[var(--accent)] bg-[var(--accent)]/15 px-4 py-2 font-mono-tech text-xs text-[var(--accent)] cursor-pointer"
            >
              {step === 3 ? 'Откатить в Legacy (840 мс)' : 'Запустить миграцию на Go (16 мс)'}
            </button>
          </StoryBeat>
        </>
      }
      stickyVisual={
        <div>
          <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 mb-5">
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)]">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              ПУЛЬТ МИГРАЦИИ
            </span>
            <span className="font-mono-tech text-xs text-[var(--accent)]">DOWNTIME: 0.00s</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-12 items-center rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-4 mb-4">
            <div className="sm:col-span-3">
              <span className="font-mono-tech text-[10px] uppercase text-[var(--text-muted)]">Поток</span>
              <div className="font-display text-xl font-bold">{rps} RPS</div>
            </div>
            <div className="sm:col-span-6 relative h-6 flex items-center">
              <div className="h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden relative">
                {[0, 1, 2, 3].map((dot) => (
                  <motion.span
                    key={`${dot}-${isFast ? 'f' : 's'}`}
                    className="absolute top-0 bottom-0 w-8 rounded-full"
                    style={{ backgroundColor: isFast ? 'var(--accent)' : '#f59e0b' }}
                    animate={{ x: ['-32px', '320px'] }}
                    transition={{
                      repeat: Infinity,
                      duration: isFast ? 0.85 : 2.5,
                      delay: dot * (isFast ? 0.2 : 0.62),
                      ease: 'linear',
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="sm:col-span-3 sm:text-right">
              <span className="font-mono-tech text-[10px] uppercase text-[var(--text-muted)]">Отклик</span>
              <div
                className="font-display text-xl font-bold"
                style={{ color: isFast ? 'var(--accent)' : '#f59e0b' }}
              >
                {latency} мс
              </div>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            {switches.map((sw) => {
              const Icon = sw.icon
              const active = step >= sw.id
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => applyStep(active && step === sw.id ? sw.id - 1 : sw.id)}
                  aria-pressed={active}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)]/15'
                      : 'border-[var(--border)] bg-[var(--bg-card)] opacity-75'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold">
                    <Icon className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {sw.title}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
                    }`}
                  />
                </button>
              )
            })}
          </div>

          <XRayNote
            visible={xrayMode}
            label="Глава 03 // Sticky Zero-Downtime Console"
            tech="Sequential Switch State + Live Packet Stream"
            detail="Тумблеры управляют потоком пакетов и метриками в реальном времени."
          />
        </div>
      }
    />
  )
}
