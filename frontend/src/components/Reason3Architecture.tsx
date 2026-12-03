import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Activity, Database, Gauge, Server, ShieldCheck } from 'lucide-react'
import type { Reason3ArchChoice } from '@/types/lab'
import { XRayNote } from '@/components/XRayNote'

interface Reason3ArchitectureProps {
  choice: Reason3ArchChoice
  onChange: (c: Reason3ArchChoice) => void
  xrayMode: boolean
}

export function Reason3Architecture({ choice, onChange, xrayMode }: Reason3ArchitectureProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  })

  const pathLength = useTransform(scrollYProgress, [0.1, 0.9], [0, 1])
  const contentY = useTransform(scrollYProgress, [0, 1], [80, 0])

  const [step, setStep] = useState<number>(choice === 'refactor' ? 3 : 0)

  function applyStep(nextStep: number) {
    setStep(nextStep)
    onChange(nextStep >= 2 ? 'refactor' : 'legacy')
  }

  const isFast = step >= 2
  const latency = step === 0 ? 840 : step === 1 ? 390 : step === 2 ? 42 : 16
  const rps = step === 0 ? 120 : step === 1 ? 650 : step === 2 ? 2800 : 4200

  const switches = [
    { id: 1, title: '01. Поднять Go-воркер', desc: 'Параллельный инстанс без остановки старого' },
    { id: 2, title: '02. Dual-Write в PostgreSQL', desc: 'Миграция схемы на лету (Expand & Contract)' },
    { id: 3, title: '03. Переключить 100% трафика', desc: 'Отключаем тормозящий legacy-контур' },
  ]

  return (
    <section
      ref={sectionRef}
      id="act-3"
      className="relative overflow-hidden border-b border-[var(--border)] py-24 sm:py-36"
    >
      <motion.div style={{ y: contentY }} className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Глава 03 // Трафик вырос в 10×
            </span>
            <h2 className="font-display mt-4 text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.02]">
              Переезд без даунтайма
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
              Если текущая реализация тормозит продукт, я не закрываю глаза: переписываю узкое место на
              быстрый стек и пересобираю базу данных прямо под нагрузкой.
            </p>
          </div>

          <div className="text-right">
            <span className="block font-mono-tech text-[11px] uppercase text-[var(--text-muted)]">
              Простой сервиса
            </span>
            <span className="font-display text-4xl sm:text-5xl font-bold text-[var(--accent)]">
              0.00s
            </span>
          </div>
        </div>

        {/* Scrubbed SVG Architectural Line + Live Packet Stream */}
        <div className="mt-14 relative">
          <svg
            className="w-full h-12 mb-4"
            viewBox="0 0 1000 40"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              d="M 0 20 Q 250 2 500 20 T 1000 20"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
              style={{ pathLength }}
            />
          </svg>

          <div className="grid gap-6 md:grid-cols-12 items-center border-y border-[var(--border)] py-8">
            <div className="md:col-span-3">
              <span className="font-mono-tech text-[11px] uppercase text-[var(--text-muted)]">
                Нагрузка
              </span>
              <div className="font-display mt-1 text-3xl font-bold">{rps} RPS</div>
            </div>

            <div className="md:col-span-6 relative h-10 flex items-center">
              <div className="h-1 w-full bg-[var(--border)] overflow-hidden relative">
                {[0, 1, 2, 3].map((dot) => (
                  <motion.span
                    key={`${dot}-${isFast ? 'fast' : 'slow'}`}
                    className="absolute top-0 bottom-0 w-10"
                    style={{ backgroundColor: isFast ? 'var(--accent)' : '#f59e0b' }}
                    animate={{ x: ['-40px', '560px'] }}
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

            <div className="md:col-span-3 md:text-right">
              <span className="font-mono-tech text-[11px] uppercase text-[var(--text-muted)]">
                P95 Отклик
              </span>
              <div
                className="font-display mt-1 text-3xl font-bold"
                style={{ color: isFast ? 'var(--accent)' : '#f59e0b' }}
              >
                {latency} мс
              </div>
            </div>
          </div>
        </div>

        {/* 3 Sequential Switches */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {switches.map((sw) => {
            const active = step >= sw.id
            return (
              <button
                key={sw.id}
                type="button"
                onClick={() => applyStep(active && step === sw.id ? sw.id - 1 : sw.id)}
                aria-pressed={active}
                className={`flex flex-col items-start border-t-2 pt-4 pb-2 text-left transition-colors cursor-pointer ${
                  active ? 'border-[var(--accent)]' : 'border-[var(--border)] opacity-65 hover:opacity-100'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono-tech text-xs font-bold">
                    {sw.id === 1 && <Server className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />}
                    {sw.id === 2 && <Database className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />}
                    {sw.id === 3 && <Gauge className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />}
                    {sw.title}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
                    }`}
                  />
                </div>
                <span className="mt-2 text-xs sm:text-sm text-[var(--text-muted)]">{sw.desc}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 font-mono-tech text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            Нажимай тумблеры, чтобы переключить поток на лету
          </span>
          <button
            type="button"
            onClick={() => applyStep(step === 3 ? 0 : 3)}
            className="text-[var(--accent)] hover:underline cursor-pointer"
          >
            {step === 3 ? 'Откатить в Legacy' : 'Выполнить все 3 шага →'}
          </button>
        </div>

        <XRayNote
          visible={xrayMode}
          label="Глава 03 // Scroll-Drawn SVG + Live Stream"
          tech="useTransform pathLength (0 -> 1) + Infinite Packet Stream"
          detail="Волна SVG рисуется ровно по мере скролла, а пакеты меняют скорость при переключении этапов миграции."
        />
      </motion.div>
    </section>
  )
}
