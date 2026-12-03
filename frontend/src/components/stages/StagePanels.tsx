import { useRef, useState, type FormEvent, type MouseEvent, type PointerEvent } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Database,
  ExternalLink,
  Gauge,
  Handshake,
  MoveHorizontal,
  Plug,
  RefreshCw,
  Send,
  Server,
  Sparkles,
} from 'lucide-react'
import BlurText from '@/components/reactbits/BlurText'
import DecryptedText from '@/components/reactbits/DecryptedText'
import Magnet from '@/components/reactbits/Magnet'
import { createSession } from '@/lib/api'
import type {
  LabState,
  Reason1Challenge,
  Reason2UXMode,
  Reason3ArchChoice,
  Reason4CommChoice,
  SessionRecord,
  StatsResponse,
  StudioMode,
} from '@/types/lab'

export function Stage0Hero({
  studioMode,
  density,
  onSelectMode,
  onSelectDensity,
  onNext,
}: {
  studioMode: StudioMode
  density: 1 | 2 | 3
  onSelectMode: (m: StudioMode) => void
  onSelectDensity: (d: 1 | 2 | 3) => void
  onNext: () => void
}) {
  const modes: Array<{ id: StudioMode; label: string }> = [
    { id: 'brand', label: 'Бренд-запуск' },
    { id: 'product', label: 'Сложный продукт' },
    { id: 'experiment', label: 'AI-эксперимент' },
  ]

  return (
    <div className="mx-auto max-w-5xl w-full px-4 sm:px-8 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)]/60 px-3.5 py-1 backdrop-blur-sm">
        <DecryptedText
          text="09:30 // ДЕНЬ 1 В MOX STUDIO · КИНЕТИЧЕСКАЯ ЛАБОРАТОРИЯ"
          animateOn="view"
          speed={40}
          className="font-mono-tech text-[10px] sm:text-xs uppercase tracking-widest text-[var(--text-muted)]"
          encryptedClassName="font-mono-tech text-[10px] sm:text-xs text-[var(--accent)]"
        />
      </div>

      <h1 className="font-display mt-5 text-[11vw] sm:text-7xl lg:text-8xl font-bold uppercase leading-[0.9] tracking-[-0.04em]">
        <BlurText text="ПОЧЕМУ" delay={45} animateBy="letters" direction="top" className="block" />
        <span className="block my-1" style={{ color: 'var(--accent)' }}>
          СО МНОЙ
        </span>
        <span className="block">В MOX STUDIO</span>
      </h1>

      <p className="mx-auto mt-4 max-w-xl text-xs sm:text-base text-[var(--text-muted)] leading-relaxed">
        Симулятор первого рабочего дня в студии (09:30 → 18:30). Скролль: швейцарская сетка, ядро и
        сцены будут пересобираться прямо на экране, а твои решения сохранятся в PostgreSQL.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectMode(m.id)}
            aria-pressed={studioMode === m.id}
            className={`rounded-full border px-3.5 py-1.5 font-mono-tech text-[11px] uppercase transition-colors cursor-pointer ${
              studioMode === m.id
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-bold'
                : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {m.label}
          </button>
        ))}

        <span className="hidden sm:inline text-[var(--border-strong)] mx-1">|</span>

        {([
          { val: 1, label: 'Сетка: Плотно' },
          { val: 2, label: 'Сетка: 8px' },
          { val: 3, label: 'Сетка: Воздух' },
        ] as const).map((d) => (
          <button
            key={d.val}
            type="button"
            onClick={() => onSelectDensity(d.val)}
            aria-pressed={density === d.val}
            className={`rounded-full border px-3 py-1.5 font-mono-tech text-[10px] uppercase transition-colors cursor-pointer ${
              density === d.val
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="mt-6 flex justify-center">
        <Magnet magnetStrength={3.5} padding={32}>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2.5 rounded-full px-6 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider cursor-pointer shadow-lg"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            <span>Начать День 1</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </Magnet>
      </div>
    </div>
  )
}

const CHALLENGES: Record<
  Reason1Challenge,
  { label: string; icon: typeof RefreshCw; brief: string; steps: string[] }
> = {
  migration: {
    label: 'Перенос бэкенда',
    icon: RefreshCw,
    brief: '«Старый сервис падает под нагрузкой — переносим ядро на Go до конца недели.»',
    steps: ['Срез контрактов', 'Каркас на Go', 'Теневой прогон', 'Плавный свитч'],
  },
  api: {
    label: 'Сложное API',
    icon: Plug,
    brief: '«Платёжный шлюз прислал PDF 2019 года и 40 вебхуков без доки.»',
    steps: ['Разведка боем', 'Анти-хрупкий адаптер', 'HMAC + ретраи', 'Алерты в логах'],
  },
  new_stack: {
    label: 'Новый стек',
    icon: Compass,
    brief: '«Проекту нужен инструмент, с которым раньше никто не работал.»',
    steps: ['Карта ядра 20/80', 'Сквозной спайк', 'AI + ручной ревью', 'Чистый прод'],
  },
}

export function Stage1Chaos({
  challenge,
  onChange,
  onNext,
}: {
  challenge: Reason1Challenge
  onChange: (c: Reason1Challenge) => void
  onNext: () => void
}) {
  const current = CHALLENGES[challenge]

  return (
    <div className="mx-auto max-w-5xl w-full px-4 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
            Модуль 01 // Адаптация без границ
          </span>
          <h2 className="font-display mt-2 text-3xl sm:text-5xl font-bold tracking-tight">
            Нулевое трение при старте
          </h2>
        </div>
        <span className="font-mono-tech text-xs text-[var(--accent)]">ПАНИКА: 0%</span>
      </div>

      <p className="mt-3 max-w-2xl text-xs sm:text-base text-[var(--text-muted)]">
        Нет понятия «я этого никогда не делал». Нажми на любой горящий вызов — и хаос соберётся в
        чёткий пайплайн до продакшена.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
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
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-bold'
                  : 'border-[var(--border)] bg-[var(--bg)]/60 text-[var(--text)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={challenge}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mt-6 border-t border-[var(--border)] pt-5"
        >
          <p className="font-display text-base sm:text-xl text-[var(--text)] mb-5">{current.brief}</p>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            {current.steps.map((st, idx) => (
              <motion.div
                key={st}
                initial={{ opacity: 0, y: 16, rotate: idx % 2 === 0 ? -3 : 3 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20, delay: idx * 0.06 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-3.5 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between font-mono-tech text-[10px] text-[var(--accent)]">
                  <span>0{idx + 1}</span>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <div className="font-display mt-2 text-sm font-bold">{st}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase text-[var(--accent)] hover:underline cursor-pointer"
        >
          <span>К модулю 02</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export function Stage2Lens({
  uxMode,
  onChangeMode,
  onNext,
}: {
  uxMode: Reason2UXMode
  onChangeMode: (m: Reason2UXMode) => void
  onNext: () => void
}) {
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
    <div className="mx-auto max-w-5xl w-full px-4 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
            Модуль 02 // Оптическая линза
          </span>
          <h2 className="font-display mt-2 text-3xl sm:text-5xl font-bold tracking-tight">
            Код и дизайн — единое целое
          </h2>
        </div>
        <span className="font-mono-tech text-xs text-[var(--text-muted)]">
          Профиль: {uxMode === 'product' ? 'UX-First' : 'По ТЗ'}
        </span>
      </div>

      <p className="mt-2 text-xs sm:text-base text-[var(--text-muted)]">
        Потяни шторку: слева — формально по ТЗ, справа — внимание к деталям, отступам и живому отклику.
      </p>

      <div
        ref={containerRef}
        onPointerDown={onDown}
        onPointerMove={(e) => dragging.current && updateFromX(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        className="relative mt-5 h-[260px] sm:h-[290px] select-none overflow-hidden rounded-3xl border border-[var(--border-strong)] touch-pan-y cursor-ew-resize shadow-2xl"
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
        <div className="absolute inset-0 flex flex-col justify-between bg-[#0a0a0c] p-6 sm:p-8 text-[#f5f5f3]">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#c8ff00]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              КОД + ДИЗАЙН (MOX-СТАНДАРТ)
            </span>
            <h3 className="font-display mt-3 text-xl sm:text-3xl font-bold">
              Живой бренд-портал с характером
            </h3>
            <p className="mt-2 max-w-lg text-xs sm:text-sm text-[#a1a1aa]">
              Выверенный 8px-ритм, контраст ≥ 4.5:1 и пружинный отклик на каждое действие.
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-white/15 pt-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation()
                setLiked((v) => !v)
                onChangeMode('product')
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#c8ff00] px-4 py-2 text-xs font-bold text-[#070708] cursor-pointer"
            >
              {liked && <Check className="h-3.5 w-3.5" />}
              <span>{liked ? 'Утверждено в прод' : 'Проверить отклик'}</span>
            </motion.button>
            <span className="font-mono-tech text-[11px] text-[#a1a1aa]">WCAG AA · Spring</span>
          </div>
        </div>

        {/* LEFT: Raw Spec */}
        <div
          className="absolute inset-0 flex flex-col justify-between bg-[#e4e4e7] p-4 text-[#27272a]"
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
        >
          <div>
            <span className="border border-[#a1a1aa] px-1.5 py-0.5 font-mono text-[10px]">СТРОГО ПО ТЗ</span>
            <div className="mt-3 text-sm sm:text-base">Форма отправки данных (версия 1)</div>
            <p className="mt-1 text-xs text-[#52525b] max-w-md">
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
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#c8ff00] bg-[#0a0a0c] text-[#c8ff00] shadow-xl">
            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase text-[var(--accent)] hover:underline cursor-pointer"
        >
          <span>К модулю 03</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export function Stage3Migration({
  choice,
  onChange,
  onNext,
}: {
  choice: Reason3ArchChoice
  onChange: (c: Reason3ArchChoice) => void
  onNext: () => void
}) {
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
    <div className="mx-auto max-w-5xl w-full px-4 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
            Модуль 03 // Трафик ×10
          </span>
          <h2 className="font-display mt-2 text-3xl sm:text-5xl font-bold tracking-tight">
            Переезд без даунтайма
          </h2>
        </div>
        <span className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent)]">0.00s простоя</span>
      </div>

      <p className="mt-2 max-w-2xl text-xs sm:text-base text-[var(--text-muted)]">
        Если бэкенд тормозит — переписываю его на быстрый стек и пересобираю БД на лету. Нажимай тумблеры:
      </p>

      {/* Live Stream */}
      <div className="mt-6 grid gap-4 md:grid-cols-12 items-center rounded-2xl border border-[var(--border)] bg-[var(--bg)]/70 p-4 sm:p-5 backdrop-blur-sm">
        <div className="md:col-span-3">
          <span className="font-mono-tech text-[10px] uppercase text-[var(--text-muted)]">Поток</span>
          <div className="font-display text-2xl font-bold">{rps} RPS</div>
        </div>
        <div className="md:col-span-6 relative h-8 flex items-center">
          <div className="h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden relative">
            {[0, 1, 2, 3].map((dot) => (
              <motion.span
                key={`${dot}-${isFast ? 'f' : 's'}`}
                className="absolute top-0 bottom-0 w-9 rounded-full"
                style={{ backgroundColor: isFast ? 'var(--accent)' : '#f59e0b' }}
                animate={{ x: ['-40px', '420px'] }}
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
          <span className="font-mono-tech text-[10px] uppercase text-[var(--text-muted)]">P95 Отклик</span>
          <div className="font-display text-2xl font-bold" style={{ color: isFast ? 'var(--accent)' : '#f59e0b' }}>
            {latency} мс
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {switches.map((sw) => {
          const Icon = sw.icon
          const active = step >= sw.id
          return (
            <button
              key={sw.id}
              type="button"
              onClick={() => applyStep(active && step === sw.id ? sw.id - 1 : sw.id)}
              aria-pressed={active}
              className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15'
                  : 'border-[var(--border)] bg-[var(--bg)]/60 opacity-75'
              }`}
            >
              <span className="inline-flex items-center gap-2 font-mono-tech text-xs font-bold">
                <Icon className="h-4 w-4 text-[var(--accent)]" />
                {sw.title}
              </span>
              <span className={`h-2.5 w-2.5 rounded-full ${active ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'}`} />
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => applyStep(step === 3 ? 0 : 3)}
          className="font-mono-tech text-xs text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
        >
          {step === 3 ? 'Сбросить в Legacy' : 'Включить все тумблеры'}
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase text-[var(--accent)] hover:underline cursor-pointer"
        >
          <span>К модулю 04</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export function Stage4Dialogue({
  choice,
  onChange,
  onNext,
}: {
  choice: Reason4CommChoice
  onChange: (c: Reason4CommChoice) => void
  onNext: () => void
}) {
  const isNegotiate = choice === 'negotiate'

  return (
    <div className="mx-auto max-w-5xl w-full px-4 sm:px-8">
      <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
        Модуль 04 // Фильтр дедлайнов
      </span>
      <h2 className="font-display mt-2 text-3xl sm:text-5xl font-bold tracking-tight">
        Честный диалог вместо срыва сроков
      </h2>

      <div className="mt-6 grid gap-6 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--bg)]/75 p-5 backdrop-blur-md">
          <div className="border-l-2 border-[var(--border-strong)] pl-3 text-xs sm:text-sm">
            <span className="block font-mono-tech text-[10px] text-[var(--text-muted)]">РУКОВОДИТЕЛЬ · 16:30</span>
            «Нужно к понедельнику ещё личный кабинет, оплату и редизайн. Успеем?»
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
                color: isNegotiate ? 'var(--accent-contrast)' : '#070708',
              }}
            >
              {isNegotiate
                ? '«Три блока за выходные надёжно не собрать. В понедельник выкатим шапку и заявки, а оплату — в среду без багов».'
                : '«Ок, постараемся успеть всё к утру!» (ушёл пить третий эспрессо...)'}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => onChange('silent')}
              aria-pressed={!isNegotiate}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs cursor-pointer ${
                !isNegotiate ? 'border-amber-500 bg-amber-500/20 text-amber-400' : 'border-[var(--border)] text-[var(--text-muted)]'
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
                isNegotiate ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]' : 'border-[var(--border)]'
              }`}
            >
              <Handshake className="h-3.5 w-3.5" />
              <span>Предложить компромисс</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {[
            { label: 'Доверие руководства', val: isNegotiate ? 95 : 34 },
            { label: 'Здоровье команды', val: isNegotiate ? 92 : 22 },
            { label: 'Качество релиза', val: isNegotiate ? 94 : 40 },
          ].map((m) => (
            <div key={m.label}>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[var(--text-muted)]">{m.label}</span>
                <span className="font-mono-tech font-bold">{m.val}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--border)] overflow-hidden">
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
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase text-[var(--accent)] hover:underline cursor-pointer"
        >
          <span>Собрать MOX Pass</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export function Stage5Pass({
  labState,
  stats,
  loadedSession,
  onSaved,
}: {
  labState: LabState
  stats: StatsResponse | null
  loadedSession: SessionRecord | null
  onSaved: (r: SessionRecord) => void
}) {
  const [visitorName, setVisitorName] = useState('')
  const [verdictNote, setVerdictNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedRecord, setSavedRecord] = useState<SessionRecord | null>(loadedSession)
  const [copied, setCopied] = useState(false)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const activeRecord = savedRecord ?? loadedSession
  const isIdeal =
    labState.reason2UxMode === 'product' &&
    labState.reason3ArchChoice === 'refactor' &&
    labState.reason4CommChoice === 'negotiate'

  function handleTilt(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    setTilt({
      rx: -((e.clientY - r.top) / r.height - 0.5) * 10,
      ry: ((e.clientX - r.left) / r.width - 0.5) * 12,
    })
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const rec = await createSession(labState, visitorName, verdictNote)
      setSavedRecord(rec)
      onSaved(rec)
      window.history.replaceState(null, '', `/s/${rec.id}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl w-full px-4 sm:px-8">
      <div className="grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent)]">
            Финал // Ядро собрано · PostgreSQL
          </span>
          <h2 className="font-display mt-2 text-3xl sm:text-5xl font-bold tracking-tight">
            Твой MOX Pass готов
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <input
              type="text"
              maxLength={60}
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="Твоё имя или роль в MOX"
              aria-label="Имя или роль в MOX"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 px-4 py-2.5 text-sm text-[var(--text)]"
            />
            <input
              type="text"
              maxLength={280}
              value={verdictNote}
              onChange={(e) => setVerdictNote(e.target.value)}
              placeholder="Короткий комментарий (необязательно)"
              aria-label="Комментарий"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)]/80 px-4 py-2.5 text-sm text-[var(--text)]"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-mono-tech text-xs font-bold uppercase tracking-wider cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
            >
              <Send className="h-3.5 w-3.5" />
              <span>{saving ? 'Сохраняю...' : 'Записать в PostgreSQL'}</span>
            </button>
          </form>

          {activeRecord && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-4 py-2.5 text-xs">
              <span className="font-mono-tech text-[var(--accent)]">ID #{activeRecord.id}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`${window.location.origin}/s/${activeRecord.id}`)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1800)
                }}
                className="inline-flex items-center gap-1 font-mono-tech text-[var(--text)] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Скопировано' : 'Копировать /s/' + activeRecord.id}</span>
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-4" style={{ perspective: '900px' }}>
          <motion.div
            onMouseMove={handleTilt}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="rounded-3xl border-2 border-[var(--accent)]/70 bg-[var(--bg-elevated)]/90 p-6 backdrop-blur-md shadow-2xl"
          >
            <div className="flex items-center justify-between font-mono-tech text-[11px] text-[var(--accent)]">
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4" />
                {isIdeal ? '100% MATCH С MOX' : 'CUSTOM BUILD'}
              </span>
              <span>MOX PASS</span>
            </div>
            <h3 className="font-display mt-4 text-2xl font-bold">
              {isIdeal ? 'Арт-директор с железными нервами' : 'Исследователь сценария MOX'}
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[var(--text-muted)]">
              {isIdeal
                ? 'Ценишь визуал, не терпишь костылей и умеешь договариваться без ночных авралов.'
                : 'Ты протестировал альтернативные ветки — в реальном проекте мы всегда выбираем баланс качества и сроков.'}
            </p>
            <div className="mt-4 pt-3 border-t border-[var(--border)] flex justify-between font-mono-tech text-[10px] text-[var(--text-muted)]">
              <span>GO + REACT + PG</span>
              <span>СЕССИЙ В БД: {stats?.totalSessions ?? 0}</span>
            </div>
          </motion.div>

          {stats && stats.recentVerdicts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {stats.recentVerdicts.slice(0, 3).map((item) => (
                <a
                  key={item.id}
                  href={`/s/${item.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)]/70 px-3 py-1 font-mono-tech text-[10px] text-[var(--text-muted)] hover:text-[var(--accent)]"
                >
                  <span>{item.visitorName || 'Гость'}</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
