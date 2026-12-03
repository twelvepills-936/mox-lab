import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import {
  AlertTriangle,
  ArrowDown,
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Handshake,
  MoveHorizontal,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react'
import { createSession } from '@/lib/api'
import { playBranchSwitch, playSuccessChime, playUiClick } from '@/lib/sound'
import type {
  LabState,
  Reason1Challenge,
  SessionRecord,
  StatsResponse,
} from '@/types/lab'

gsap.registerPlugin(ScrollTrigger)

interface LusionStageProps {
  state: LabState
  setState: React.Dispatch<React.SetStateAction<LabState>>
  stats: StatsResponse | null
  loadedSession: SessionRecord | null
  onSaved: (r: SessionRecord) => void
  scrollProgressRef: React.MutableRefObject<number>
  onPulse: () => void
  introReady: boolean
  soundEnabled: boolean
  onSceneChange: (sceneIdx: number) => void
  trackRef: React.RefObject<HTMLDivElement | null>
}

const C1_BRANCHES: Record<
  Reason1Challenge,
  { label: string; headline: string; body: string; nextContext: string }
> = {
  migration: {
    label: 'С наскока в бой',
    headline: 'Беру незнакомую задачу и сразу пробую руками',
    body: 'Не боюсь того, с чем раньше не сталкивался. Не сижу в ожидании подробных инструкций — быстро нащупываю суть, собираю рабочий вариант и довожу его до конца.',
    nextContext: 'Ты быстро собрал рабочий черновик за вечер — теперь вопрос, как довести его до интерфейса.',
  },
  api: {
    label: 'Разобрать суть с командой',
    headline: 'Задаю правильные вопросы и быстро вникаю в детали',
    body: 'Если тема совсем новая, не стесняюсь уточнить у дизайнера или бэкенда, как всё устроено на самом деле. За пару часов складываю цельную картину и делаю без лишних переделок.',
    nextContext: 'Вы обсудили идею с командой — теперь пора перенести её в живой интерфейс.',
  },
  new_stack: {
    label: 'Проверить на прототипе',
    headline: 'Собираю минимальный рабочий путь от начала до конца',
    body: 'Вместо недели теории сразу проверяю гипотезу на живом примере. Так сразу видно, где подводные камни и как сделать надёжно.',
    nextContext: 'Прототип уже работает в руках — как оформишь экран для живого человека?',
  },
}

export function LusionStage({
  state,
  setState,
  stats,
  loadedSession,
  onSaved,
  scrollProgressRef,
  onPulse,
  introReady,
  soundEnabled,
  onSceneChange,
  trackRef,
}: LusionStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const activeSceneRef = useRef(0)

  const rawSplit = useMotionValue(30)
  const smoothSplit = useSpring(rawSplit, { stiffness: 280, damping: 30, mass: 0.6 })
  const leftClip = useTransform(smoothSplit, (v) => `inset(0 ${100 - v}% 0 0)`)
  const handleLeft = useTransform(smoothSplit, (v) => `${v}%`)
  const [splitDisplay, setSplitDisplay] = useState(30)
  const [liked, setLiked] = useState(false)
  const lensRef = useRef<HTMLDivElement>(null)
  const draggingLens = useRef(false)

  const [loadFactor, setLoadFactor] = useState(6)
  const [isRefactored, setIsRefactored] = useState(state.reason3ArchChoice === 'refactor')
  const [urgentTasks, setUrgentTasks] = useState(5)

  const [visitorName, setVisitorName] = useState('')
  const [verdictNote, setVerdictNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedRecord, setSavedRecord] = useState<SessionRecord | null>(loadedSession)
  const [copied, setCopied] = useState(false)

  const activeRecord = savedRecord ?? loadedSession
  const c1Data = C1_BRANCHES[state.reason1Challenge]
  const isHumanUx = state.reason2UxMode === 'product'
  const isNegotiate = state.reason4CommChoice === 'negotiate'

  useEffect(() => {
    if (activeSceneRef.current !== 2 || !stageRef.current) return
    const t = splitDisplay / 100
    const bg = gsap.utils.interpolate('#1b1438', '#d6d8e0', t)
    const fg = gsap.utils.interpolate('#ffd166', '#272932', t)
    gsap.to(stageRef.current, { backgroundColor: bg, color: fg, duration: 0.2, overwrite: 'auto' })
  }, [splitDisplay])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px)', () => {
        gsap.set(['.scene-1', '.scene-2', '.scene-3', '.scene-4', '.scene-5'], {
          autoAlpha: 0,
          pointerEvents: 'none',
        })

        gsap.set('.scene-1', { scale: 0.68, borderRadius: '44px', overflow: 'hidden' })
        gsap.set('.s1-head', { y: 40, autoAlpha: 0 })
        gsap.set('.s1-pills', { y: 40, autoAlpha: 0 })
        gsap.set('.s1-body', { y: 50, autoAlpha: 0 })

        gsap.set('.s2-wrap', { rotateX: -30, scale: 0.84, y: 60, transformOrigin: 'top center', autoAlpha: 0 })

        gsap.set('.s3-wrap', { x: 200, skewX: 8, autoAlpha: 0 })
        gsap.set('.s3-stat', { y: 80, autoAlpha: 0 })

        gsap.set('.s4-left', { y: 160, autoAlpha: 0 })
        gsap.set('.s4-right', { y: -160, autoAlpha: 0 })

        gsap.set('.s5-left', { rotateY: 22, x: -70, scale: 0.88, transformOrigin: 'left center', autoAlpha: 0 })
        gsap.set('.s5-right', { rotateY: -22, x: 70, scale: 0.88, transformOrigin: 'right center', autoAlpha: 0 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: trackRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress
              const p = self.progress
              const idx = p < 0.11 ? 0 : p < 0.32 ? 1 : p < 0.54 ? 2 : p < 0.74 ? 3 : p < 0.90 ? 4 : 5
              if (idx !== activeSceneRef.current) {
                activeSceneRef.current = idx
                onSceneChange(idx)
              }
            },
          },
        })

        tl.to('.s0-w1', { x: -220, autoAlpha: 0, duration: 0.08 }, 0.04)
          .to('.s0-w2', { scale: 1.3, autoAlpha: 0, duration: 0.08 }, 0.04)
          .to('.s0-w3', { x: 220, autoAlpha: 0, duration: 0.08 }, 0.04)
          .to('.s0-foot', { y: 70, autoAlpha: 0, duration: 0.07 }, 0.04)
          .to('.scene-0', { pointerEvents: 'none', duration: 0.01 }, 0.10)

          .to(stageRef.current, { backgroundColor: '#0d1b16', color: '#d8f3dc', duration: 0.07 }, 0.06)
          .to('.scene-1', { autoAlpha: 1, scale: 1, borderRadius: '0px', pointerEvents: 'auto', duration: 0.09 }, 0.07)
          .to('.s1-head', { y: 0, autoAlpha: 1, duration: 0.07 }, 0.09)
          .to('.s1-pills', { y: 0, autoAlpha: 1, duration: 0.07 }, 0.10)
          .to('.s1-body', { y: 0, autoAlpha: 1, duration: 0.07 }, 0.11)

          .to('.s1-head', { y: -100, autoAlpha: 0, duration: 0.06 }, 0.27)
          .to('.s1-pills', { y: -100, autoAlpha: 0, duration: 0.06 }, 0.27)
          .to('.s1-body', { y: 100, autoAlpha: 0, duration: 0.06 }, 0.27)
          .to('.scene-1', { autoAlpha: 0, pointerEvents: 'none', duration: 0.01 }, 0.33)

          .to(stageRef.current, { backgroundColor: '#1b1438', color: '#ffd166', duration: 0.07 }, 0.31)
          .to('.scene-2', { autoAlpha: 1, pointerEvents: 'auto', duration: 0.02 }, 0.32)
          .to('.s2-wrap', { rotateX: 0, scale: 1, y: 0, autoAlpha: 1, duration: 0.09 }, 0.32)

          .to('.s2-wrap', { x: -180, skewX: -6, autoAlpha: 0, duration: 0.07 }, 0.49)
          .to('.scene-2', { autoAlpha: 0, pointerEvents: 'none', duration: 0.01 }, 0.56)

          .to(stageRef.current, { backgroundColor: '#1423b5', color: '#f5e663', duration: 0.07 }, 0.52)
          .to('.scene-3', { autoAlpha: 1, pointerEvents: 'auto', duration: 0.02 }, 0.53)
          .to('.s3-wrap', { x: 0, skewX: 0, autoAlpha: 1, duration: 0.08 }, 0.53)
          .to('.s3-stat', { y: 0, autoAlpha: 1, stagger: 0.02, duration: 0.07 }, 0.55)

          .to('.s3-wrap', { scale: 1.18, autoAlpha: 0, duration: 0.07 }, 0.70)
          .to('.scene-3', { autoAlpha: 0, pointerEvents: 'none', duration: 0.01 }, 0.77)

          .to(stageRef.current, { backgroundColor: '#1e1216', color: '#f4d8cd', duration: 0.07 }, 0.73)
          .to('.scene-4', { autoAlpha: 1, pointerEvents: 'auto', duration: 0.02 }, 0.74)
          .to('.s4-left', { y: 0, autoAlpha: 1, duration: 0.08 }, 0.74)
          .to('.s4-right', { y: 0, autoAlpha: 1, duration: 0.08 }, 0.74)

          .to('.s4-left', { x: -100, autoAlpha: 0, duration: 0.05 }, 0.88)
          .to('.s4-right', { x: 100, autoAlpha: 0, duration: 0.05 }, 0.88)
          .to('.scene-4', { autoAlpha: 0, pointerEvents: 'none', duration: 0.01 }, 0.93)

          .to(stageRef.current, { backgroundColor: '#eef0f7', color: '#111216', duration: 0.06 }, 0.90)
          .to('.scene-5', { autoAlpha: 1, pointerEvents: 'auto', duration: 0.02 }, 0.91)
          .to('.s5-left', { rotateY: 0, x: 0, scale: 1, autoAlpha: 1, duration: 0.08 }, 0.91)
          .to('.s5-right', { rotateY: 0, x: 0, scale: 1, autoAlpha: 1, duration: 0.08 }, 0.91)
      })
    },
    { scope: trackRef },
  )

  function setLensPercent(pct: number) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)))
    rawSplit.set(clamped)
    setSplitDisplay(clamped)
  }

  function updateLensFromX(clientX: number) {
    if (!lensRef.current) return
    const rect = lensRef.current.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setLensPercent(pct)
  }

  function onLensDown(e: PointerEvent<HTMLDivElement>) {
    draggingLens.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateLensFromX(e.clientX)
    onPulse()
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    onPulse()
    try {
      const rec = await createSession(state, visitorName, verdictNote)
      setSavedRecord(rec)
      onSaved(rec)
      playSuccessChime(soundEnabled)
      window.history.replaceState(null, '', `/s/${rec.id}`)
    } finally {
      setSaving(false)
    }
  }

  function scrollToProgress(pct: number) {
    onPulse()
    playUiClick(soundEnabled)
    if (!trackRef.current) return
    const total = trackRef.current.scrollHeight - window.innerHeight
    window.scrollTo({ top: total * pct, behavior: 'smooth' })
  }

  const trustScore = isNegotiate ? Math.max(82, 98 - urgentTasks) : Math.max(15, 45 - urgentTasks * 3)
  const teamScore = isNegotiate ? Math.max(80, 96 - urgentTasks) : Math.max(10, 35 - urgentTasks * 2)
  const speedScore = isRefactored ? Math.max(88, 100 - loadFactor) : Math.max(12, 65 - loadFactor * 5)

  const mindNodes = [
    { idx: 1, title: '01 Адаптация', choice: c1Data.label },
    { idx: 2, title: '02 Интерфейс', choice: isHumanUx ? 'Глазами человека' : 'Формально по ТЗ' },
    { idx: 3, title: '03 Основа', choice: isRefactored ? 'Пересобрать на лету' : 'Оставить костыли' },
    { idx: 4, title: '04 Диалог', choice: isNegotiate ? 'Честный компромисс' : 'Согласиться молча' },
  ]

  return (
    <div ref={trackRef} className="relative z-10 md:h-[760vh]">
      <div
        ref={stageRef}
        style={{ perspective: '1200px' }}
        className="md:sticky md:top-0 md:h-[100dvh] w-full md:overflow-hidden bg-[#eef0f7] text-[#111216] flex flex-col md:block pb-16 md:pb-0"
      >
        <Plus className="pointer-events-none fixed left-6 bottom-12 z-20 hidden md:block h-4 w-4 opacity-30" aria-hidden="true" />
        <Plus className="pointer-events-none fixed right-6 bottom-12 z-20 hidden md:block h-4 w-4 opacity-30" aria-hidden="true" />

        {/* SCENE 0: INTRO */}
        <section className="scene-0 md:absolute md:inset-0 flex items-center justify-center px-5 py-24 md:py-0">
          <div className="mx-auto max-w-6xl w-full">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={introReady ? { opacity: 0.65, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="s0-foot block font-mono-tech text-xs uppercase tracking-[0.22em]"
            >
              MOX STUDIO // ПРО МЕНЯ И ПОДХОД К РАБОТЕ
            </motion.span>

            <h1 className="font-display mt-5 text-4xl sm:text-7xl lg:text-[6.2rem] font-extrabold uppercase leading-[0.94] tracking-[-0.03em]">
              <motion.span
                initial={{ opacity: 0, y: 36 }}
                animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }}
                transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="s0-w1 block"
              >
                ПОЧЕМУ
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 36 }}
                animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }}
                transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="s0-w2 block text-[#1423b5]"
              >
                СО МНОЙ
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 36 }}
                animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }}
                transition={{ duration: 0.65, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="s0-w3 block"
              >
                СТОИТ РАБОТАТЬ
              </motion.span>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={introReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="s0-foot mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between border-t border-current/15 pt-7"
            >
              <p className="max-w-xl text-sm sm:text-lg opacity-80 leading-relaxed">
                Четыре честных факта о том, как я работаю. Выбирай развилки по ходу истории — каждый
                твой шаг меняет следующую главу и собирает карту нашего подхода.
              </p>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => scrollToProgress(0.21)}
                className="inline-flex items-center gap-3 rounded-full bg-[#111216] px-8 py-4 font-mono-tech text-xs font-bold uppercase tracking-wider text-white cursor-pointer shadow-xl shrink-0"
              >
                <span>Начать путь</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* SCENE 1: REASON 01 (Simple honest first-person + branching choice) */}
        <section className="scene-1 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#0d1b16] text-[#d8f3dc] md:bg-transparent md:text-inherit">
          <div className="mx-auto max-w-6xl w-full space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="s1-head max-w-2xl">
                <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#e9c46a]">
                  01 // КОГДА ЗАДАЧА СОВСЕМ НОВАЯ
                </span>
                <h2 className="font-display mt-2 text-3xl sm:text-6xl font-bold leading-[0.98] tracking-tight">
                  Не боюсь незнакомого
                </h2>
              </div>

              <div className="s1-pills flex flex-wrap gap-2">
                {(Object.keys(C1_BRANCHES) as Reason1Challenge[]).map((k) => {
                  const active = k === state.reason1Challenge
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setState((p) => ({ ...p, reason1Challenge: k }))
                        onPulse()
                        playBranchSwitch(soundEnabled)
                      }}
                      aria-pressed={active}
                      className={`rounded-full border px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#e9c46a] bg-[#e9c46a] text-[#0d1b16]'
                          : 'border-current/25 opacity-75 hover:opacity-100'
                      }`}
                    >
                      {C1_BRANCHES[k].label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="s1-body border-y border-current/20 py-7 space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={state.reason1Challenge}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="font-display text-2xl sm:text-4xl font-bold text-[#e9c46a] leading-tight">
                    {c1Data.headline}
                  </div>
                  <p className="mt-3 max-w-3xl text-sm sm:text-lg opacity-85 leading-relaxed">
                    {c1Data.body}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="pt-2 flex items-center gap-2 font-mono-tech text-xs text-[#e9c46a]">
                <GitBranch className="h-4 w-4 shrink-0" />
                <span>Что изменилось для Глава 02: {c1Data.nextContext}</span>
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 2: REASON 02 (Inherits branch from C1 + Full-page color lens) */}
        <section className="scene-2 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#1b1438] text-[#ffd166] md:bg-transparent md:text-inherit">
          <div className="s2-wrap mx-auto max-w-6xl w-full">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
              <div className="max-w-2xl">
                <span className="font-mono-tech text-xs uppercase tracking-[0.22em] opacity-80">
                  02 // ИЗ ПРОШЛОЙ ВЕТКИ: «{c1Data.label}»
                </span>
                <h2 className="font-display mt-2 text-3xl sm:text-6xl font-bold tracking-tight">
                  Смотрю глазами человека
                </h2>
                <p className="mt-2 text-sm sm:text-base opacity-85 leading-relaxed">
                  {c1Data.nextContext} Мне не всё равно, как этим будут пользоваться — всегда проверяю
                  логику и ощущения живого человека.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, reason2UxMode: 'tz' }))
                    setLensPercent(100)
                    onPulse()
                    playBranchSwitch(soundEnabled)
                  }}
                  className="rounded-full border border-current/35 px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer hover:bg-current/10"
                >
                  Сделать по ТЗ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, reason2UxMode: 'product' }))
                    setLensPercent(0)
                    onPulse()
                    playBranchSwitch(soundEnabled)
                  }}
                  className="rounded-full border border-current/35 px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer hover:bg-current/10"
                >
                  Глазами человека
                </button>
              </div>
            </div>

            <div
              ref={lensRef}
              onPointerDown={onLensDown}
              onPointerMove={(e) => draggingLens.current && updateLensFromX(e.clientX)}
              onPointerUp={() => (draggingLens.current = false)}
              className="relative h-[240px] sm:h-[280px] select-none overflow-hidden border-y border-current/25 touch-pan-y cursor-ew-resize"
              role="slider"
              aria-label="Сравнение подхода по ТЗ и глазами человека"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={splitDisplay}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') setLensPercent(splitDisplay - 8)
                if (e.key === 'ArrowRight') setLensPercent(splitDisplay + 8)
              }}
            >
              <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 bg-[#120d26] text-[#ffd166]">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs opacity-80">
                    <Sparkles className="h-4 w-4" />
                    МОЙ ПОДХОД
                  </span>
                  <h3 className="font-display mt-2 text-2xl sm:text-3xl font-bold">
                    Код и дизайн — одно целое
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm opacity-85 leading-relaxed">
                    Не закрываю задачу просто «лишь бы работало». Выверяю отступы, понятность кнопок и
                    отклик — чтобы дизайнеру не приходилось переделывать за мной.
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-current/20 pt-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setLiked((v) => !v)
                      setState((p) => ({ ...p, reason2UxMode: 'product' }))
                      onPulse()
                      playUiClick(soundEnabled)
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#ffd166] px-6 py-2.5 text-xs sm:text-sm font-bold text-[#120d26] cursor-pointer"
                  >
                    {liked && <Check className="h-4 w-4" />}
                    <span>{liked ? 'Приятно нажимать' : 'Проверить отклик'}</span>
                  </button>
                  <span className="font-mono-tech text-xs opacity-75">
                    Ветка 03: {isHumanUx ? 'Люди пришли — нужна скорость' : 'Сдано быстро, но костыли'}
                  </span>
                </div>
              </div>

              <motion.div
                className="absolute inset-0 flex flex-col justify-between bg-[#c9ccd6] p-6 sm:p-10 text-[#272932]"
                style={{ clipPath: leftClip }}
              >
                <div>
                  <span className="font-mono text-xs opacity-60">«ЛИШЬ БЫ ПО ТЗ»</span>
                  <div className="mt-2 text-xl sm:text-2xl font-normal">Формально всё работает</div>
                  <p className="mt-2 max-w-xl text-sm opacity-75 leading-relaxed">
                    Кнопка нажимается, но всё криво, неудобно и без души. После показа команде придётся
                    переделывать с нуля.
                  </p>
                </div>
                <div className="border-t border-black/15 pt-3 font-mono text-xs opacity-65">
                  Ветка 03: придётся чинить впопыхах
                </div>
              </motion.div>

              <motion.div
                className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-current"
                style={{ left: handleLeft }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full bg-[#ffd166] text-[#120d26] shadow-2xl">
                  <MoveHorizontal className="h-5 w-5" />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* SCENE 3: REASON 03 (Branching context from C2! Cobalt #1423b5 + Yellow #f5e663) */}
        <section className="scene-3 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#1423b5] text-[#f5e663] md:bg-transparent md:text-inherit">
          <div className="s3-wrap mx-auto max-w-6xl w-full">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] opacity-80">
              03 // ИЗ ВЕТКИ 02: «{isHumanUx ? 'ЛЮДЯМ ПОНРАВИЛОСЬ, НАГРУЗКА РАСТЁТ' : 'СДАНО НА СКОРУЮ РУКУ'}»
            </span>
            <h2 className="font-display mt-2 text-3xl sm:text-6xl font-bold leading-[0.98] tracking-tight">
              Не закрываю глаза на тормоза
            </h2>
            <p className="mt-3 max-w-3xl text-sm sm:text-lg opacity-85 leading-relaxed">
              {isHumanUx
                ? 'Интерфейс зашёл людям, трафик вырос — и старая основа начала скрипеть. Я не делаю вид, что всё нормально: беру ответственность и пересобираю базу без паузы в работе.'
                : 'Код закрыли по ТЗ, но через неделю всё начало тормозить. Можно подпереть костылями, а можно честно всё пересобрать на лету — я выбираю второе.'}
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-12 items-center border-y border-current/25 py-5">
              <div className="md:col-span-6 space-y-2.5">
                <div className="flex justify-between font-mono-tech text-xs uppercase">
                  <span>Сколько людей пришло на сайт</span>
                  <span className="font-bold">в {loadFactor}× больше</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={loadFactor}
                  onChange={(e) => {
                    setLoadFactor(Number(e.target.value))
                    onPulse()
                    playUiClick(soundEnabled, 420 + Number(e.target.value) * 30)
                  }}
                  aria-label="Нагрузка от пользователей"
                  className="w-full accent-[#f5e663] cursor-pointer h-2"
                />
              </div>

              <div className="md:col-span-6 flex flex-wrap gap-3 md:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsRefactored(false)
                    setState((p) => ({ ...p, reason3ArchChoice: 'legacy' }))
                    onPulse()
                    playBranchSwitch(soundEnabled)
                  }}
                  aria-pressed={!isRefactored}
                  className={`rounded-full border px-6 py-3 text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                    !isRefactored ? 'border-[#f5e663] bg-[#f5e663] text-[#1423b5]' : 'border-current/35 opacity-85'
                  }`}
                >
                  Оставить как есть
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRefactored(true)
                    setState((p) => ({ ...p, reason3ArchChoice: 'refactor' }))
                    onPulse()
                    playBranchSwitch(soundEnabled)
                  }}
                  aria-pressed={isRefactored}
                  className={`rounded-full border px-6 py-3 text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                    isRefactored ? 'border-[#f5e663] bg-[#f5e663] text-[#1423b5]' : 'border-current/35 opacity-85'
                  }`}
                >
                  Пересобрать основу
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Запас прочности</span>
                <div className="font-display mt-1 text-3xl sm:text-5xl font-bold">{speedScore}%</div>
              </div>
              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Пауза при замене</span>
                <div className="font-display mt-1 text-3xl sm:text-5xl font-bold">
                  {isRefactored ? '0 сек' : 'Стоп-кран'}
                </div>
              </div>
              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Что в итоге</span>
                <div className="font-display mt-1 text-2xl sm:text-4xl font-bold">
                  {isRefactored ? 'Всё летает' : loadFactor > 5 ? 'Тормозит' : 'На грани'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 4: REASON 04 (Inherits crisis from C3!) */}
        <section className="scene-4 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#1e1216] text-[#f4d8cd] md:bg-transparent md:text-inherit">
          <div className="mx-auto max-w-6xl w-full grid gap-10 md:grid-cols-12 items-center">
            <div className="s4-left md:col-span-7 space-y-5">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#f28482]">
                04 // ИЗ ВЕТКИ 03: «{isRefactored ? 'СЕРВИС СТАБИЛЕН, НО ПРОСЯТ ЕЩЁ' : 'ВСЁ СЫПЕТСЯ, А СРОКИ ГОРЯТ'}»
              </span>
              <h2 className="font-display text-3xl sm:text-6xl font-bold leading-[0.98] tracking-tight">
                Честный диалог вместо срыва сроков
              </h2>
              <p className="text-sm sm:text-base opacity-85 leading-relaxed">
                {isRefactored
                  ? 'Когда основа стабильна, часто прилетают срочные «хотелки» к завтрашнему утру. Я не киваю молча — спокойно показываю реальную картину и договариваюсь так, чтобы команда не выгорела.'
                  : 'Если на старых костылях просят ещё и срочный релиз — я тем более не буду обещать невозможного. Честно покажу риски и предложу рабочий компромисс.'}
              </p>

              <div className="space-y-2 pt-1">
                <div className="flex justify-between font-mono-tech text-xs">
                  <span className="opacity-75">Срочных задач на завтра:</span>
                  <span className="font-bold text-[#f28482]">{urgentTasks} из 10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={urgentTasks}
                  onChange={(e) => {
                    setUrgentTasks(Number(e.target.value))
                    onPulse()
                    playUiClick(soundEnabled, 400 + Number(e.target.value) * 25)
                  }}
                  aria-label="Срочные задачи"
                  className="w-full accent-[#f28482] cursor-pointer h-2"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, reason4CommChoice: 'silent' }))
                    onPulse()
                    playBranchSwitch(soundEnabled)
                  }}
                  aria-pressed={!isNegotiate}
                  className={`inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold cursor-pointer ${
                    !isNegotiate ? 'border-[#f28482] bg-[#f28482] text-[#1e1216]' : 'border-current/25 opacity-75'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4" />
                  <span>Согласиться молча</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, reason4CommChoice: 'negotiate' }))
                    onPulse()
                    playBranchSwitch(soundEnabled)
                  }}
                  aria-pressed={isNegotiate}
                  className={`inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold cursor-pointer ${
                    isNegotiate ? 'border-[#f4d8cd] bg-[#f4d8cd] text-[#1e1216]' : 'border-current/25 opacity-75'
                  }`}
                >
                  <Handshake className="h-4 w-4" />
                  <span>Договориться по делу</span>
                </button>
              </div>
            </div>

            <div className="s4-right md:col-span-5 space-y-6 border-t md:border-t-0 md:border-l border-current/20 pt-6 md:pt-0 md:pl-8">
              {[
                { label: 'Доверие ко мне', val: trustScore },
                { label: 'Силы команды', val: teamScore },
                { label: 'Надёжность релиза', val: isNegotiate ? 96 : 38 },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="opacity-75">{m.label}</span>
                    <span className="font-mono-tech font-bold">{m.val}%</span>
                  </div>
                  <div className="h-2 w-full bg-current/15 overflow-hidden rounded-full">
                    <motion.div
                      animate={{ width: `${m.val}%` }}
                      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                      className="h-full"
                      style={{ backgroundColor: isNegotiate ? '#f4d8cd' : '#f28482' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SCENE 5: FINALE WITH INTERACTIVE MIND-MAP TREE + POSTGRESQL */}
        <section className="scene-5 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#eef0f7] text-[#111216] md:bg-transparent md:text-inherit">
          <div className="mx-auto max-w-6xl w-full grid gap-10 md:grid-cols-12 items-start">
            <div className="s5-left md:col-span-6">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#1423b5]">
                ФИНАЛ // ТВОЯ КАРТА ПУТИ
              </span>
              <h2 className="font-display mt-3 text-3xl sm:text-5xl font-bold tracking-tight">
                Итог собран
              </h2>

              {/* Interactive clickable Mind-Map summary */}
              <div className="mt-5 space-y-2.5 border-y border-current/15 py-4">
                {mindNodes.map((n) => (
                  <button
                    key={n.idx}
                    type="button"
                    onClick={() => scrollToProgress(n.idx === 1 ? 0.21 : n.idx === 2 ? 0.43 : n.idx === 3 ? 0.64 : 0.83)}
                    className="flex w-full items-center justify-between text-left text-xs sm:text-sm py-1 hover:text-[#1423b5] transition-colors cursor-pointer"
                  >
                    <span className="font-mono-tech opacity-60">{n.title}</span>
                    <span className="font-semibold underline underline-offset-4">{n.choice}</span>
                  </button>
                ))}
              </div>

              <form onSubmit={handleSave} className="mt-5 space-y-3">
                <input
                  type="text"
                  maxLength={60}
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Имя или роль в MOX (необязательно)"
                  aria-label="Имя или роль"
                  className="w-full border-b border-current/30 bg-transparent py-2.5 text-base placeholder:opacity-50 focus:border-[#1423b5] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={280}
                  value={verdictNote}
                  onChange={(e) => setVerdictNote(e.target.value)}
                  placeholder="Впечатление или вопрос на созвон"
                  aria-label="Комментарий"
                  className="w-full border-b border-current/30 bg-transparent py-2.5 text-base placeholder:opacity-50 focus:border-[#1423b5] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#111216] px-8 py-4 font-mono-tech text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{saving ? 'Сохраняю...' : 'Сохранить путь в базу'}</span>
                </button>
              </form>

              {activeRecord && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-l-2 border-[#1423b5] pl-4 py-1 text-xs">
                  <span className="font-mono-tech font-bold text-[#1423b5]">ID #{activeRecord.id}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`${window.location.origin}/s/${activeRecord.id}`)
                      setCopied(true)
                      onPulse()
                      setTimeout(() => setCopied(false), 1800)
                    }}
                    className="inline-flex items-center gap-1.5 font-mono-tech cursor-pointer"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#1423b5]" /> : <Copy className="h-4 w-4" />}
                    <span>{copied ? 'Скопировано' : `Копировать /s/${activeRecord.id}`}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="s5-right md:col-span-6 border-t md:border-t-0 md:border-l border-current/15 pt-6 md:pt-0 md:pl-8 space-y-4">
              <span className="font-mono-tech text-xs uppercase text-[#1423b5]">
                {isHumanUx && isRefactored && isNegotiate ? 'ИДЕАЛЬНАЯ СБОРКА' : 'АЛЬТЕРНАТИВНАЯ ВЕТКА'}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
                {isHumanUx && isRefactored && isNegotiate
                  ? 'Быстро учусь, думаю о людях, чиню основу и говорю честно.'
                  : 'Ты проверил, что бывает при компромиссах в качестве — нажми на любой шаг слева, чтобы поменять ветку.'}
              </h3>
              <p className="text-sm opacity-75 leading-relaxed">
                Разделы <strong>AI Workflow</strong> и <strong>Стек</strong> открываются сверху.
                Всего сохранено прохождений: <strong>{stats?.totalSessions ?? 0}</strong>.
              </p>

              {stats && stats.recentVerdicts.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {stats.recentVerdicts.slice(0, 3).map((item) => (
                    <a
                      key={item.id}
                      href={`/s/${item.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-current/25 px-4 py-2 font-mono-tech text-xs hover:border-[#1423b5]"
                    >
                      <span>{item.visitorName || 'Гость'}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
