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
  Handshake,
  MoveHorizontal,
  Plus,
  Send,
  Sparkles,
} from 'lucide-react'
import { createSession } from '@/lib/api'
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
}

const CHALLENGES: Record<
  Reason1Challenge,
  {
    label: string
    stages: Array<{ tag: string; headline: string; sub: string }>
  }
> = {
  migration: {
    label: 'Смена основы',
    stages: [
      {
        tag: '01 / СУТЬ',
        headline: 'Вижу корень проблемы за 15 минут',
        sub: 'Когда старый фундамент тормозит рост, я не трачу недели на раскачку. Сразу разбираю узкие места архитектуры и намечаю безопасный маршрут переезда.',
      },
      {
        tag: '02 / КАРКАС',
        headline: 'Собираю новую основу параллельно',
        sub: 'Выстраиваю чистую и предсказуемую структуру рядом с действующим проектом — команда продолжает работать без пауз и блокировок.',
      },
      {
        tag: '03 / ПРОВЕРКА',
        headline: 'Сверяю каждый сценарий на деле',
        sub: 'Проверяю граничные случаи и реальные данные до запуска, чтобы переключение прошло незаметно для пользователей и бизнеса.',
      },
      {
        tag: '04 / ПРОДАКШЕН',
        headline: 'Довожу до результата без потери темпа',
        sub: 'Перевожу продукт на новую основу и оставляю понятную, поддерживаемую систему, с которой легко двигаться дальше.',
      },
    ],
  },
  api: {
    label: 'Сложная интеграция',
    stages: [
      {
        tag: '01 / РАЗВЕДКА',
        headline: 'Проверяю реальность, а не сухие доки',
        sub: 'Если у внешнего сервиса слабая документация или нестандартные ответы — быстро снимаю реальное поведение в песочнице и не торможу процесс.',
      },
      {
        tag: '02 / ГРАНИЦА',
        headline: 'Изолирую внешний хаос от продукта',
        sub: 'Прячу сложную интеграцию за чистым внутренним контрактом, чтобы остальной код и интерфейс оставались простыми и надёжными.',
      },
      {
        tag: '03 / НАДЁЖНОСТЬ',
        headline: 'Готов к сбоям до первого инцидента',
        sub: 'Закладываю повторные попытки, валидацию и понятные ошибки заранее — пользователь даже не заметит, если внешний партнёр моргнёт.',
      },
      {
        tag: '04 / ЗАПУСК',
        headline: 'Продукт получает новую силу',
        sub: 'Сложная внешняя интеграция превращается в стабильную фичу, которая приносит деньги и экономит время команды.',
      },
    ],
  },
  new_stack: {
    label: 'Незнакомая область',
    stages: [
      {
        tag: '01 / ПРИНЦИПЫ',
        headline: 'Нет понятия «я этого никогда не делал»',
        sub: 'Адаптация и скорость погружения — мой главный навык. Нахожу 20% ключевых принципов новой технологии, которые дают 80% результата.',
      },
      {
        tag: '02 / ПРОТОТИП',
        headline: 'Проверяю гипотезу в руках, а не в теории',
        sub: 'Быстро собираю сквозной рабочий сценарий, чтобы увидеть архитектуру целиком и вовремя заметить скрытые риски.',
      },
      {
        tag: '03 / AI-СИНТЕЗ',
        headline: 'Ускоряюсь через AI, но отвечаю сам',
        sub: 'Использую AI как мощный рычаг для скорости, но критически проверяю каждое решение и переписываю слабые места вручную.',
      },
      {
        tag: '04 / РЕЗУЛЬТАТ',
        headline: 'Уровень боевого продакшена с первого раза',
        sub: 'Итоговый продукт не выглядит как «учебный эксперимент» — он чистый, быстрый и готов к реальной нагрузке.',
      },
    ],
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
}: LusionStageProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const activeSceneRef = useRef(0)

  const [immersion, setImmersion] = useState(25)
  const stepIdx = immersion < 25 ? 0 : immersion < 50 ? 1 : immersion < 75 ? 2 : 3

  const rawSplit = useMotionValue(35)
  const smoothSplit = useSpring(rawSplit, { stiffness: 280, damping: 30, mass: 0.6 })
  const leftClip = useTransform(smoothSplit, (v) => `inset(0 ${100 - v}% 0 0)`)
  const handleLeft = useTransform(smoothSplit, (v) => `${v}%`)
  const [splitDisplay, setSplitDisplay] = useState(35)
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
  const currentChallenge = CHALLENGES[state.reason1Challenge]
  const activeStepData = currentChallenge.stages[stepIdx]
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

        // Scene 1: Lusion rounded-frame expansion
        gsap.set('.scene-1', { scale: 0.65, borderRadius: '48px', overflow: 'hidden' })
        gsap.set('.s1-head', { y: 40, autoAlpha: 0 })
        gsap.set('.s1-pills', { y: 40, autoAlpha: 0 })
        gsap.set('.s1-bar', { scaleX: 0.25, autoAlpha: 0 })
        gsap.set('.s1-body', { y: 50, autoAlpha: 0 })

        // Scene 2: 3D hinged perspective swing from top center
        gsap.set('.s2-wrap', { rotateX: -32, scale: 0.82, y: 60, transformOrigin: 'top center', autoAlpha: 0 })

        // Scene 3: Horizontal skewed velocity sweep from right
        gsap.set('.s3-wrap', { x: 220, skewX: 10, autoAlpha: 0 })
        gsap.set('.s3-stat', { y: 90, autoAlpha: 0 })

        // Scene 4: Opposing vertical column counter-parallax
        gsap.set('.s4-left', { y: 180, autoAlpha: 0 })
        gsap.set('.s4-right', { y: -180, autoAlpha: 0 })

        // Scene 5: 3D architectural book-fold convergence
        gsap.set('.s5-left', { rotateY: 26, x: -90, scale: 0.86, transformOrigin: 'left center', autoAlpha: 0 })
        gsap.set('.s5-right', { rotateY: -26, x: 90, scale: 0.86, transformOrigin: 'right center', autoAlpha: 0 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: trackRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
            onUpdate: (self) => {
              scrollProgressRef.current = self.progress
              const p = self.progress
              activeSceneRef.current =
                p < 0.12 ? 0 : p < 0.34 ? 1 : p < 0.56 ? 2 : p < 0.76 ? 3 : p < 0.90 ? 4 : 5
            },
          },
        })

        // === TRANSITION 0 -> 1 (0.04 .. 0.14) | PLATEAU 1: 0.14 .. 0.26 ===
        tl.to('.s0-w1', { x: -240, autoAlpha: 0, duration: 0.08 }, 0.04)
          .to('.s0-w2', { scale: 1.35, autoAlpha: 0, duration: 0.08 }, 0.04)
          .to('.s0-w3', { x: 240, autoAlpha: 0, duration: 0.08 }, 0.04)
          .to('.s0-foot', { y: 70, autoAlpha: 0, duration: 0.07 }, 0.04)
          .to('.scene-0', { pointerEvents: 'none', duration: 0.01 }, 0.10)

          .to(stageRef.current, { backgroundColor: '#0d1b16', color: '#d8f3dc', duration: 0.07 }, 0.06)
          .to('.scene-1', { autoAlpha: 1, scale: 1, borderRadius: '0px', pointerEvents: 'auto', duration: 0.09 }, 0.07)
          .to('.s1-head', { y: 0, autoAlpha: 1, duration: 0.07 }, 0.09)
          .to('.s1-pills', { y: 0, autoAlpha: 1, duration: 0.07 }, 0.10)
          .to('.s1-bar', { scaleX: 1, autoAlpha: 1, duration: 0.07 }, 0.11)
          .to('.s1-body', { y: 0, autoAlpha: 1, duration: 0.07 }, 0.12)
          // (Plateau 0.19 .. 0.27: Scene 1 rests completely still!)

        // === TRANSITION 1 -> 2 (0.27 .. 0.36) | PLATEAU 2: 0.36 .. 0.47 ===
          .to('.s1-head', { y: -110, autoAlpha: 0, duration: 0.06 }, 0.27)
          .to('.s1-pills', { y: -110, autoAlpha: 0, duration: 0.06 }, 0.27)
          .to('.s1-bar', { y: 110, autoAlpha: 0, duration: 0.06 }, 0.27)
          .to('.s1-body', { y: 110, autoAlpha: 0, duration: 0.06 }, 0.27)
          .to('.scene-1', { autoAlpha: 0, pointerEvents: 'none', duration: 0.01 }, 0.33)

          .to(stageRef.current, { backgroundColor: '#1b1438', color: '#ffd166', duration: 0.07 }, 0.31)
          .to('.scene-2', { autoAlpha: 1, pointerEvents: 'auto', duration: 0.02 }, 0.32)
          .to('.s2-wrap', { rotateX: 0, scale: 1, y: 0, autoAlpha: 1, duration: 0.09 }, 0.32)
          // (Plateau 0.41 .. 0.49: Scene 2 rests completely still!)

        // === TRANSITION 2 -> 3 (0.49 .. 0.58) | PLATEAU 3: 0.58 .. 0.68 ===
          .to('.s2-wrap', { x: -200, skewX: -8, autoAlpha: 0, duration: 0.07 }, 0.49)
          .to('.scene-2', { autoAlpha: 0, pointerEvents: 'none', duration: 0.01 }, 0.56)

          .to(stageRef.current, { backgroundColor: '#1423b5', color: '#f5e663', duration: 0.07 }, 0.52)
          .to('.scene-3', { autoAlpha: 1, pointerEvents: 'auto', duration: 0.02 }, 0.53)
          .to('.s3-wrap', { x: 0, skewX: 0, autoAlpha: 1, duration: 0.08 }, 0.53)
          .to('.s3-stat', { y: 0, autoAlpha: 1, stagger: 0.02, duration: 0.07 }, 0.55)
          // (Plateau 0.62 .. 0.70: Scene 3 rests completely still!)

        // === TRANSITION 3 -> 4 (0.70 .. 0.78) | PLATEAU 4: 0.78 .. 0.86 ===
          .to('.s3-wrap', { scale: 1.22, autoAlpha: 0, duration: 0.07 }, 0.70)
          .to('.scene-3', { autoAlpha: 0, pointerEvents: 'none', duration: 0.01 }, 0.77)

          .to(stageRef.current, { backgroundColor: '#1e1216', color: '#f4d8cd', duration: 0.07 }, 0.73)
          .to('.scene-4', { autoAlpha: 1, pointerEvents: 'auto', duration: 0.02 }, 0.74)
          .to('.s4-left', { y: 0, autoAlpha: 1, duration: 0.08 }, 0.74)
          .to('.s4-right', { y: 0, autoAlpha: 1, duration: 0.08 }, 0.74)
          // (Plateau 0.82 .. 0.88: Scene 4 rests completely still!)

        // === TRANSITION 4 -> 5 (0.88 .. 0.96) | PLATEAU 5: 0.96 .. 1.00 ===
          .to('.s4-left', { x: -120, autoAlpha: 0, duration: 0.05 }, 0.88)
          .to('.s4-right', { x: 120, autoAlpha: 0, duration: 0.05 }, 0.88)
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
      window.history.replaceState(null, '', `/s/${rec.id}`)
    } finally {
      setSaving(false)
    }
  }

  function scrollToProgress(pct: number) {
    onPulse()
    if (!trackRef.current) return
    const total = trackRef.current.scrollHeight - window.innerHeight
    window.scrollTo({ top: total * pct, behavior: 'smooth' })
  }

  const isIdeal =
    state.reason2UxMode === 'product' &&
    state.reason3ArchChoice === 'refactor' &&
    state.reason4CommChoice === 'negotiate'

  const trustScore = isNegotiate ? Math.max(82, 98 - urgentTasks) : Math.max(15, 45 - urgentTasks * 3)
  const teamScore = isNegotiate ? Math.max(80, 96 - urgentTasks) : Math.max(10, 35 - urgentTasks * 2)
  const speedScore = isRefactored ? Math.max(88, 100 - loadFactor) : Math.max(12, 65 - loadFactor * 5)

  return (
    <div ref={trackRef} className="relative z-10 md:h-[760vh]">
      <div
        ref={stageRef}
        style={{ perspective: '1200px' }}
        className="md:sticky md:top-0 md:h-[100dvh] w-full md:overflow-hidden bg-[#eef0f7] text-[#111216] flex flex-col md:block"
      >
        <Plus className="pointer-events-none fixed left-6 bottom-6 z-30 hidden md:block h-4 w-4 opacity-35" aria-hidden="true" />
        <Plus className="pointer-events-none fixed right-6 bottom-6 z-30 hidden md:block h-4 w-4 opacity-35" aria-hidden="true" />

        {/* SCENE 0: INTRO */}
        <section className="scene-0 md:absolute md:inset-0 flex items-center justify-center px-5 py-24 md:py-0">
          <div className="mx-auto max-w-6xl w-full">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={introReady ? { opacity: 0.65, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="s0-foot block font-mono-tech text-xs uppercase tracking-[0.22em]"
            >
              MOX STUDIO // AI-FIRST DEVELOPER
            </motion.span>

            <h1 className="font-display mt-5 text-5xl sm:text-7xl lg:text-[6.2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.03em]">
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
                Четыре реальных принципа работы — без шаблонных резюме и сухой теории. Каждый экран
                раскрывает подход к задачам, вкусу, архитектуре и людям.
              </p>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => scrollToProgress(0.22)}
                className="inline-flex items-center gap-3 rounded-full bg-[#111216] px-8 py-4 font-mono-tech text-xs font-bold uppercase tracking-wider text-white cursor-pointer shadow-xl shrink-0"
              >
                <span>К первой причине</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* SCENE 1: ASSEMBLES FROM 4 MOVING PARTS */}
        <section className="scene-1 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#0d1b16] text-[#d8f3dc] md:bg-transparent md:text-inherit">
          <div className="mx-auto max-w-6xl w-full space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="s1-head max-w-2xl">
                <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#e9c46a]">
                  ПРИЧИНА 01 // АДАПТИВНОСТЬ И СКОРОСТЬ ПОГРУЖЕНИЯ
                </span>
                <h2 className="font-display mt-2 text-4xl sm:text-6xl font-bold leading-[0.98] tracking-tight">
                  Нет слова «не умею»
                </h2>
                <p className="mt-3 text-sm sm:text-base opacity-80 leading-relaxed">
                  Если бизнес требует нового формата, сложной интеграции или смены основы — я не жду
                  готовых инструкций. Скорость моего погружения в незнакомые области не раз спасала проекты.
                </p>
              </div>

              <div className="s1-pills flex flex-wrap gap-2">
                {(Object.keys(CHALLENGES) as Reason1Challenge[]).map((k) => {
                  const active = k === state.reason1Challenge
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setState((p) => ({ ...p, reason1Challenge: k }))
                        setImmersion(0)
                        onPulse()
                      }}
                      aria-pressed={active}
                      className={`rounded-full border px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#e9c46a] bg-[#e9c46a] text-[#0d1b16]'
                          : 'border-current/25 opacity-75 hover:opacity-100'
                      }`}
                    >
                      {CHALLENGES[k].label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="s1-bar border-y border-current/20 py-7 space-y-5 origin-center">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-4 sm:gap-8">
                  {currentChallenge.stages.map((st, idx) => {
                    const active = idx === stepIdx
                    return (
                      <button
                        key={st.tag}
                        type="button"
                        onClick={() => {
                          setImmersion(idx * 30 + 5)
                          onPulse()
                        }}
                        className={`font-mono-tech text-xs uppercase tracking-wider transition-opacity cursor-pointer ${
                          active ? 'text-[#e9c46a] font-bold opacity-100' : 'opacity-45 hover:opacity-90'
                        }`}
                      >
                        {st.tag}
                      </button>
                    )
                  })}
                </div>
                <span className="font-mono-tech text-xs text-[#e9c46a]">Этап разбора: {immersion}%</span>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={immersion}
                onChange={(e) => {
                  setImmersion(Number(e.target.value))
                  onPulse()
                }}
                aria-label="Этап погружения в задачу"
                className="w-full accent-[#e9c46a] cursor-pointer h-2"
              />

              <div className="s1-body">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${state.reason1Challenge}-${stepIdx}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="pt-1"
                  >
                    <div className="font-display text-2xl sm:text-4xl font-bold text-[#e9c46a] leading-tight">
                      {activeStepData.headline}
                    </div>
                    <p className="mt-3 max-w-3xl text-sm sm:text-lg opacity-85 leading-relaxed">
                      {activeStepData.sub}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 2: 3D HINGED PERSPECTIVE SWING */}
        <section className="scene-2 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#1b1438] text-[#ffd166] md:bg-transparent md:text-inherit">
          <div className="s2-wrap mx-auto max-w-6xl w-full">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div className="s2-head max-w-2xl">
                <span className="font-mono-tech text-xs uppercase tracking-[0.22em] opacity-80">
                  ПРИЧИНА 02 // ВЗГЛЯД ГЛАЗАМИ ПОЛЬЗОВАТЕЛЯ И БИЗНЕСА
                </span>
                <h2 className="font-display mt-2 text-4xl sm:text-6xl font-bold tracking-tight">
                  Код и дизайн — одно целое
                </h2>
                <p className="mt-3 text-sm sm:text-base opacity-80 leading-relaxed">
                  Я не закрываю задачи «для галочки по ТЗ». Чувствую интерфейс, логику сценария и
                  визуальный ритм — для меня важна каждая деталь взаимодействия.
                </p>
              </div>

              <div className="s2-btns flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, reason2UxMode: 'tz' }))
                    setLensPercent(100)
                    onPulse()
                  }}
                  className="rounded-full border border-current/35 px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer hover:bg-current/10"
                >
                  Формально по ТЗ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, reason2UxMode: 'product' }))
                    setLensPercent(0)
                    onPulse()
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
              className="s2-lens relative h-[260px] sm:h-[300px] select-none overflow-hidden border-y border-current/25 touch-pan-y cursor-ew-resize"
              role="slider"
              aria-label="Сравнение формального подхода и продуктового UX"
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
                    ПРОДУКТОВЫЙ ПОДХОД
                  </span>
                  <h3 className="font-display mt-3 text-2xl sm:text-4xl font-bold">
                    Важна каждая деталь взаимодействия
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm opacity-85 leading-relaxed">
                    Выверенная иерархия, понятный путь пользователя, живая обратная связь на действие и
                    экономия десятков часов арт-директора на правках.
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-current/20 pt-4">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setLiked((v) => !v)
                      setState((p) => ({ ...p, reason2UxMode: 'product' }))
                      onPulse()
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#ffd166] px-6 py-2.5 text-xs sm:text-sm font-bold text-[#120d26] cursor-pointer"
                  >
                    {liked && <Check className="h-4 w-4" />}
                    <span>{liked ? 'Утверждено в прод' : 'Проверить отклик'}</span>
                  </button>
                  <span className="font-mono-tech text-xs opacity-75">
                    {splitDisplay < 50 ? 'Приоритет: Продукт и UX' : 'Приоритет: Сухое ТЗ'}
                  </span>
                </div>
              </div>

              <motion.div
                className="absolute inset-0 flex flex-col justify-between bg-[#c9ccd6] p-6 sm:p-10 text-[#272932]"
                style={{ clipPath: leftClip }}
              >
                <div>
                  <span className="font-mono text-xs opacity-60">ДЛЯ ГАЛОЧКИ ПО ТЗ</span>
                  <div className="mt-3 text-xl sm:text-2xl font-normal">Задача закрыта по пункту 3.2</div>
                  <p className="mt-2 max-w-xl text-sm opacity-75 leading-relaxed">
                    Формально всё работает, но неудобный сценарий, слабый контраст и ноль заботы о том,
                    кто этим будет пользоваться.
                  </p>
                </div>
                <div className="border-t border-black/15 pt-4 font-mono text-xs opacity-65">
                  Результат: «переделать после ревью»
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

        {/* SCENE 3: HORIZONTAL VELOCITY SKEW SWEEP */}
        <section className="scene-3 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#1423b5] text-[#f5e663] md:bg-transparent md:text-inherit">
          <div className="s3-wrap mx-auto max-w-6xl w-full">
            <div className="s3-head">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] opacity-80">
                ПРИЧИНА 03 // ПОЛНАЯ ОТВЕТСТВЕННОСТЬ ЗА ПРОДУКТ
              </span>
              <h2 className="font-display mt-3 text-4xl sm:text-6xl font-bold leading-[0.98] tracking-tight">
                Смелость менять то, что тормозит
              </h2>
              <p className="mt-4 max-w-3xl text-sm sm:text-lg opacity-85 leading-relaxed">
                Не закрываю глаза на слабые места, даже если решение кажется непопулярным. Если текущая
                реализация душит продукт — могу пересобрать основу, ускорить отклик в разы и обновить
                структуру данных без остановки работающего сервиса.
              </p>
            </div>

            <div className="s3-bar mt-7 grid gap-6 md:grid-cols-12 items-center border-y border-current/25 py-6">
              <div className="md:col-span-6 space-y-3">
                <div className="flex justify-between font-mono-tech text-xs uppercase">
                  <span>Рост нагрузки и требований</span>
                  <span className="font-bold">{loadFactor}×</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={loadFactor}
                  onChange={(e) => {
                    setLoadFactor(Number(e.target.value))
                    onPulse()
                  }}
                  aria-label="Уровень нагрузки на продукт"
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
                  }}
                  aria-pressed={!isRefactored}
                  className={`rounded-full border px-6 py-3 text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                    !isRefactored ? 'border-[#f5e663] bg-[#f5e663] text-[#1423b5]' : 'border-current/35 opacity-85'
                  }`}
                >
                  Оставить костыли
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRefactored(true)
                    setState((p) => ({ ...p, reason3ArchChoice: 'refactor' }))
                    onPulse()
                  }}
                  aria-pressed={isRefactored}
                  className={`rounded-full border px-6 py-3 text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                    isRefactored ? 'border-[#f5e663] bg-[#f5e663] text-[#1423b5]' : 'border-current/35 opacity-85'
                  }`}
                >
                  Пересобрать основу на лету
                </button>
              </div>
            </div>

            <div className="mt-7 grid gap-8 sm:grid-cols-3">
              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Запас прочности</span>
                <motion.div
                  key={`${speedScore}-${isRefactored}`}
                  initial={{ scale: 1.15 }}
                  animate={{ scale: 1 }}
                  className="font-display mt-2 text-4xl sm:text-5xl font-bold"
                >
                  {speedScore}%
                </motion.div>
              </div>
              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Остановка сервиса</span>
                <div className="font-display mt-2 text-4xl sm:text-5xl font-bold">
                  {isRefactored ? '0 сек' : 'Техработы'}
                </div>
              </div>
              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Эффект для бизнеса</span>
                <div className="font-display mt-2 text-3xl sm:text-4xl font-bold">
                  {isRefactored ? 'Растёт без боли' : loadFactor > 5 ? 'Теряет людей' : 'На пределе'}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 4: LEFT & RIGHT HALVES LOCK TOGETHER IN 3D */}
        <section className="scene-4 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#1e1216] text-[#f4d8cd] md:bg-transparent md:text-inherit">
          <div className="mx-auto max-w-6xl w-full grid gap-10 md:grid-cols-12 items-center">
            <div className="s4-left md:col-span-7 space-y-5">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#f28482]">
                ПРИЧИНА 04 // ЗРЕЛОЕ ПАРТНЁРСТВО С РУКОВОДСТВОМ
              </span>
              <h2 className="font-display text-4xl sm:text-6xl font-bold leading-[0.98] tracking-tight">
                Честный диалог вместо срыва сроков
              </h2>
              <p className="text-sm sm:text-base opacity-80 leading-relaxed">
                Если ставят нереалистичный дедлайн или засыпают срочными задачами, я не соглашаюсь
                молча ради вида. Аргументированно показываю реальную картину и предлагаю компромисс,
                чтобы команда не выгорала, а продукт стабильно развивался.
              </p>

              <div className="space-y-2 pt-1">
                <div className="flex justify-between font-mono-tech text-xs">
                  <span className="opacity-75">Давление срочных задач:</span>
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
                  }}
                  aria-label="Уровень срочных задач"
                  className="w-full accent-[#f28482] cursor-pointer h-2"
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={state.reason4CommChoice}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="font-display text-base sm:text-xl leading-relaxed border-l-2 border-current/30 pl-4"
                >
                  {isNegotiate
                    ? '«Весь объём за выходные надёжно не собрать. Предлагаю запустить ключевой сценарий в срок, а второстепенное довести через два дня без багов и аврала».'
                    : '«Ок, постараемся успеть всё!» — бессонная ночь, сырой релиз, срыв сроков и усталость всей команды.'}
                </motion.p>
              </AnimatePresence>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, reason4CommChoice: 'silent' }))
                    onPulse()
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
                { label: 'Доверие руководства', val: trustScore },
                { label: 'Здоровье команды', val: teamScore },
                { label: 'Стабильность продукта', val: isNegotiate ? 96 : 38 },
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

        {/* SCENE 5: FINALE HALVES MEET IN CENTER */}
        <section className="scene-5 md:absolute md:inset-0 flex items-center justify-center px-5 py-20 md:py-0 bg-[#eef0f7] text-[#111216] md:bg-transparent md:text-inherit">
          <div className="mx-auto max-w-6xl w-full grid gap-10 md:grid-cols-12 items-start">
            <div className="s5-left md:col-span-6">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#1423b5]">
                ФИНАЛ // СОХРАНИТЬ РЕЗУЛЬТАТ
              </span>
              <h2 className="font-display mt-3 text-4xl sm:text-6xl font-bold tracking-tight">
                Готов к работе в MOX
              </h2>
              <p className="mt-3 text-sm sm:text-base opacity-75">
                Зафиксируй собранный профиль — он сохранится в PostgreSQL через Go API, и ты получишь
                постоянную ссылку для команды.
              </p>

              <form onSubmit={handleSave} className="mt-6 space-y-4">
                <input
                  type="text"
                  maxLength={60}
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Имя или роль в MOX (необязательно)"
                  aria-label="Имя или роль"
                  className="w-full border-b border-current/30 bg-transparent py-3 text-base placeholder:opacity-50 focus:border-[#1423b5] focus:outline-none"
                />
                <input
                  type="text"
                  maxLength={280}
                  value={verdictNote}
                  onChange={(e) => setVerdictNote(e.target.value)}
                  placeholder="Впечатление или вопрос на созвон"
                  aria-label="Комментарий"
                  className="w-full border-b border-current/30 bg-transparent py-3 text-base placeholder:opacity-50 focus:border-[#1423b5] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#111216] px-8 py-4 font-mono-tech text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>{saving ? 'Сохраняю...' : 'Сохранить в PostgreSQL'}</span>
                </button>
              </form>

              {activeRecord && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-l-2 border-[#1423b5] pl-4 py-1 text-xs">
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

            <div className="s5-right md:col-span-6 border-t md:border-t-0 md:border-l border-current/15 pt-6 md:pt-0 md:pl-8 space-y-5">
              <span className="font-mono-tech text-xs uppercase text-[#1423b5]">
                {isIdeal ? '100% МЭТЧ С MOX STUDIO' : 'КАСТОМНЫЙ СЦЕНАРИЙ'}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold">
                {isIdeal
                  ? 'Адаптивность + Вкус + Ответственность + Диалог'
                  : 'Баланс качества, скорости и живого общения'}
              </h3>
              <p className="text-sm opacity-75 leading-relaxed">
                Подробный разбор процесса разработки и использованных инструментов доступен в разделах{' '}
                <strong>AI Workflow</strong> и <strong>Стек</strong> наверху. Всего сессий в базе:{' '}
                <strong>{stats?.totalSessions ?? 0}</strong>.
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
