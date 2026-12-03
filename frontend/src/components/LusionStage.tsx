import { useEffect, useRef, useState, type PointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import {
  AlertTriangle,
  ArrowDown,
  Check,
  GitBranch,
  Handshake,
  MoveHorizontal,
  Plus,
  Sparkles,
} from 'lucide-react'
import type { LabState, Reason1Challenge } from '@/types/lab'
import { FinaleWave } from './FinaleWave'

gsap.registerPlugin(ScrollTrigger)

interface LusionStageProps {
  state: LabState
  setState: React.Dispatch<React.SetStateAction<LabState>>
  scrollProgressRef: React.MutableRefObject<number>
  onPulse: () => void
  introReady: boolean
  onSceneChange: (sceneIdx: number) => void
  trackRef: React.RefObject<HTMLDivElement | null>
}

function AnimatedNumber({ value }: { value: number }) {
  const mv = useMotionValue(value)
  const spring = useSpring(mv, { stiffness: 120, damping: 20 })
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    mv.set(value)
  }, [value, mv])

  useEffect(() => {
    return spring.on('change', (latest) => {
      setDisplay(Math.round(latest))
    })
  }, [spring])

  return <>{display}</>
}

const C1_BRANCHES: Record<
  Reason1Challenge,
  {
    label: string
    headline: string
    body: string
    c2Dilemma: string
    c2BtnTz: string
    c2BtnHuman: string
    causalNote: string
  }
> = {
  migration: {
    label: 'С наскока в бой',
    headline: 'Беру незнакомую задачу и сразу пробую руками',
    body: 'Не сижу в ожидании подробных инструкций. Быстро нащупываю суть, собираю рабочий вариант за вечер и довожу до результата.',
    c2Dilemma: 'Ты собрал рабочий прототип за один вечер, но интерфейс пока сырой. Что будешь с ним делать перед показом?',
    c2BtnTz: 'Отдать как есть — ведь работает',
    c2BtnHuman: 'Докрутить под живого человека',
    causalNote: 'Ты начал с быстрого прототипа с наскока',
  },
  api: {
    label: 'Разобрать суть с командой',
    headline: 'Задаю правильные вопросы и быстро вникаю в детали',
    body: 'Если тема новая — сразу иду к дизайнеру или бэкенду, уточняю суть. За пару часов складываю цельную картину и делаю без переделок.',
    c2Dilemma: 'Вы с дизайнером придумали смелый интерфейс, но реализовать его ровно так же — сложно. Как поступишь?',
    c2BtnTz: 'Упростить до сухого ТЗ',
    c2BtnHuman: 'Сделать с любовью к деталям',
    causalNote: 'Ты сначала выровнял понимание с командой',
  },
  new_stack: {
    label: 'Проверить на прототипе',
    headline: 'Собираю минимальный путь от начала до конца',
    body: 'Вместо недели теории сразу проверяю гипотезу на живом примере. Так сразу видно, где подводные камни и как сделать надёжно.',
    c2Dilemma: 'Гипотеза подтвердилась, завтра показ руководству. На что сделаешь главную ставку в экране?',
    c2BtnTz: 'На сухую функциональность',
    c2BtnHuman: 'На живые ощущения пользователя',
    causalNote: 'Ты проверил идею на живом сквозном прототипе',
  },
}

export function LusionStage({
  state,
  setState,
  scrollProgressRef,
  onPulse,
  introReady,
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

        gsap.set('.s5-left', { rotateY: 20, x: -60, scale: 0.9, transformOrigin: 'left center', autoAlpha: 0 })
        gsap.set('.s5-right', { rotateY: -20, x: 60, scale: 0.9, transformOrigin: 'right center', autoAlpha: 0 })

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

          // Finale: Deep Archival Slate (#0f111a) + Warm Champagne (#f2e5c6)
          .to(stageRef.current, { backgroundColor: '#0f111a', color: '#f2e5c6', duration: 0.06 }, 0.90)
          .to('.scene-5', { autoAlpha: 1, pointerEvents: 'auto', duration: 0.02 }, 0.91)
          .to('.s5-left', { rotateY: 0, x: 0, scale: 1, autoAlpha: 1, duration: 0.08 }, 0.91)
          .to('.s5-right', { rotateY: 0, x: 0, scale: 1, autoAlpha: 1, duration: 0.08 }, 0.91)
      })

      mm.add('(max-width: 767px)', () => {
        const sceneSelectors = ['.scene-0', '.scene-1', '.scene-2', '.scene-3', '.scene-4', '.scene-5']
        sceneSelectors.forEach((selector, idx) => {
          ScrollTrigger.create({
            trigger: selector,
            start: 'top 55%',
            end: 'bottom 45%',
            onEnter: () => {
              if (activeSceneRef.current !== idx) {
                activeSceneRef.current = idx
                onSceneChange(idx)
              }
            },
            onEnterBack: () => {
              if (activeSceneRef.current !== idx) {
                activeSceneRef.current = idx
                onSceneChange(idx)
              }
            },
          })
        })

        gsap.from(['.s1-head', '.s1-pills', '.s1-body'], {
          y: 36,
          autoAlpha: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.scene-1',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })

        gsap.from('.s2-wrap', {
          y: 40,
          scale: 0.94,
          autoAlpha: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.scene-2',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })

        gsap.from('.s3-wrap', {
          x: 40,
          autoAlpha: 0,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.scene-3',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })

        gsap.from('.s3-stat', {
          y: 32,
          autoAlpha: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.scene-3',
            start: 'top 72%',
            toggleActions: 'play none none reverse',
          },
        })

        gsap.from('.s4-left', {
          y: 40,
          autoAlpha: 0,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.scene-4',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })

        gsap.from('.s4-right', {
          y: 40,
          autoAlpha: 0,
          duration: 0.65,
          delay: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.scene-4',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })

        gsap.from(['.s5-left', '.s5-right'], {
          y: 36,
          scale: 0.96,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.scene-5',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        })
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
    e.stopPropagation()
    draggingLens.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateLensFromX(e.clientX)
    onPulse()
  }

  function scrollToProgress(pct: number) {
    onPulse()
    if (window.innerWidth < 768) {
      const idx = pct < 0.11 ? 0 : pct < 0.32 ? 1 : pct < 0.54 ? 2 : pct < 0.74 ? 3 : pct < 0.90 ? 4 : 5
      document.querySelector(`.scene-${idx}`)?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    if (!trackRef.current) return
    const total = trackRef.current.scrollHeight - window.innerHeight
    window.scrollTo({ top: total * pct, behavior: 'smooth' })
  }

  const trustScore = isNegotiate ? Math.max(82, 98 - urgentTasks) : Math.max(15, 45 - urgentTasks * 3)
  const teamScore = isNegotiate ? Math.max(80, 96 - urgentTasks) : Math.max(10, 35 - urgentTasks * 2)
  const speedScore = isRefactored ? Math.max(88, 100 - loadFactor) : Math.max(12, 65 - loadFactor * 5)

  function getEndingSummary() {
    const step1 = c1Data.causalNote
    const step2 = isHumanUx
      ? 'докрутил интерфейс глазами живого человека — людям продукт зашёл'
      : 'сдал экран строго по сухому ТЗ — дизайн оказался сырым'
    const step3 = isRefactored
      ? 'когда пошла нагрузка, не стал терпеть костыли и пересобрал основу без паузы'
      : 'когда начались тормоза, оставил старые костыли на месте'
    const step4 = isNegotiate
      ? 'в финале честно разложил риски руководству и выбил разумный компромисс без выгорания.'
      : 'в финале молча согласился на нереальный дедлайн.'

    let title = 'Живой баланс скорости, вкуса и ответственности'
    let result = 'Продукт развивается стабильно, команда не выгорает, а пользователи получают продуманный интерфейс.'

    if (isHumanUx && isRefactored && isNegotiate) {
      title = 'Идеальный сценарий: продукт летает, команда в ресурсе'
      result = 'Именно так я работаю в реальности: не боюсь нового, думаю о людях, вовремя чиню основу и всегда говорю честно.'
    } else if (!isRefactored && !isNegotiate) {
      title = 'Итог ветки: ночной аврал на старых костылях'
      result = 'Продукт еле держится, сроки горят, команда устала. Этот путь наглядно показывает, почему я никогда не замалчиваю проблемы.'
    } else if (!isHumanUx) {
      title = 'Итог ветки: формально работает, но без души'
      result = 'Функционал сдан по пунктам, но после показа всё равно придётся переделывать. Поэтому я всегда смотрю на задачу глазами пользователя.'
    } else if (!isRefactored) {
      title = 'Итог ветки: хороший UX упёрся в слабую основу'
      result = 'Интерфейс людям нравится, но без смелости пересобрать фундамент рост быстро упирается в тормоза.'
    } else if (!isNegotiate) {
      title = 'Итог ветки: сильный продукт ценой выгорания'
      result = 'Технически всё круто, но молчаливое согласие на любой дедлайн выматывает людей. Поэтому честный диалог для меня обязателен.'
    }

    return {
      title,
      story: `${step1}, затем ${step2}. После этого ${step3}, и ${step4}`,
      result,
    }
  }

  const ending = getEndingSummary()

  const mindNodes = [
    { idx: 1, title: '01 Старт', choice: c1Data.label, pct: 0.21 },
    { idx: 2, title: '02 Интерфейс', choice: isHumanUx ? 'Глазами человека' : 'По ТЗ', pct: 0.43 },
    { idx: 3, title: '03 Основа', choice: isRefactored ? 'Пересобрать' : 'Оставить', pct: 0.64 },
    { idx: 4, title: '04 Диалог', choice: isNegotiate ? 'Честный компромисс' : 'Молча', pct: 0.83 },
  ]

  return (
    <div ref={trackRef} className="relative z-10 md:h-[760vh]">
      <div
        ref={stageRef}
        style={{ perspective: '1200px' }}
        className="md:sticky md:top-0 md:h-[100dvh] w-full md:overflow-hidden bg-[#eef0f7] text-[#111216] flex flex-col md:block pb-0"
      >
        <Plus className="pointer-events-none fixed left-6 bottom-14 z-20 hidden md:block h-4 w-4 opacity-30" aria-hidden="true" />
        <Plus className="pointer-events-none fixed right-6 bottom-14 z-20 hidden md:block h-4 w-4 opacity-30" aria-hidden="true" />

        {/* SCENE 0: INTRO */}
        <section className="scene-0 md:absolute md:inset-0 flex items-center justify-center px-5 py-28 md:py-0">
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
                твой выбор меняет сюжет следующей главы.
              </p>

              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => scrollToProgress(0.21)}
                className="inline-flex items-center gap-3 rounded-full bg-[#111216] px-8 py-4 font-mono-tech text-xs font-bold uppercase tracking-wider text-white cursor-pointer shadow-xl shrink-0"
              >
                <span>Начать историю</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* SCENE 1: REASON 01 */}
        <section className="scene-1 md:absolute md:inset-0 flex items-center justify-center px-5 py-28 md:py-0 bg-[#0d1b16] text-[#d8f3dc] md:bg-transparent md:text-inherit">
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
                  transition={{ duration: 0.24 }}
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
                <span>Сюжет дальше: {c1Data.c2Dilemma}</span>
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 2: REASON 02 */}
        <section className="scene-2 md:absolute md:inset-0 flex items-center justify-center px-5 py-28 md:py-0 bg-[#1b1438] text-[#ffd166] md:bg-transparent md:text-inherit">
          <div className="s2-wrap mx-auto max-w-6xl w-full">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
              <div className="max-w-2xl">
                <span className="font-mono-tech text-xs uppercase tracking-[0.22em] opacity-80">
                  02 // ПОСЛЕ ВЕТКИ «{c1Data.label}»
                </span>
                <h2 className="font-display mt-2 text-3xl sm:text-6xl font-bold tracking-tight">
                  Смотрю глазами человека
                </h2>
                <p className="mt-2 text-sm sm:text-base opacity-90 leading-relaxed">
                  {c1Data.c2Dilemma}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setState((p) => ({ ...p, reason2UxMode: 'tz' }))
                    setLensPercent(100)
                    onPulse()
                  }}
                  className="rounded-full border border-current/35 px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer hover:bg-current/10"
                >
                  {c1Data.c2BtnTz}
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
                  {c1Data.c2BtnHuman}
                </button>
              </div>
            </div>

            <div
              ref={lensRef}
              onPointerDown={onLensDown}
              onPointerMove={(e) => {
                if (!draggingLens.current) return
                e.stopPropagation()
                updateLensFromX(e.clientX)
              }}
              onPointerUp={() => (draggingLens.current = false)}
              onPointerCancel={() => (draggingLens.current = false)}
              className="relative h-[340px] sm:h-[290px] select-none overflow-hidden border-y border-current/25 touch-none cursor-ew-resize"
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
              <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-10 bg-[#120d26] text-[#ffd166]">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs opacity-80">
                    <Sparkles className="h-4 w-4" />
                    МОЙ ПОДХОД
                  </span>
                  <h3 className="font-display mt-2 text-xl sm:text-3xl font-bold">
                    Код и дизайн — одно целое
                  </h3>
                  <p className="mt-2 max-w-2xl text-xs sm:text-sm opacity-85 leading-relaxed">
                    Мне самому неприятно сдавать неудобный интерфейс. Всегда проверяю отступы, логику
                    и отклик — чтобы дизайнеру не приходилось краснеть за реализацию.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-current/20 pt-3">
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
                    <span>{liked ? 'Приятно нажимать' : 'Проверить отклик'}</span>
                  </button>
                  <span className="font-mono-tech text-xs opacity-75">
                    Дальше в 03: {isHumanUx ? 'Наплыв людей' : 'Сырой код тормозит'}
                  </span>
                </div>
              </div>

              <motion.div
                className="absolute inset-0 flex flex-col justify-between bg-[#c9ccd6] p-5 sm:p-10 text-[#272932]"
                style={{ clipPath: leftClip }}
              >
                <div>
                  <span className="font-mono text-xs opacity-60">«ЛИШЬ БЫ ПО ТЗ»</span>
                  <div className="mt-2 text-xl sm:text-2xl font-normal">Формально всё работает</div>
                  <p className="mt-2 max-w-xl text-sm opacity-75 leading-relaxed">
                    Кнопка нажимается, но всё криво и неудобно. После показа команде придётся переделывать с нуля.
                  </p>
                </div>
                <div className="border-t border-black/15 pt-3 font-mono text-xs opacity-65">
                  Дальше в 03: срочно чинить тормоза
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

        {/* SCENE 3: REASON 03 */}
        <section className="scene-3 md:absolute md:inset-0 flex items-center justify-center px-5 py-28 md:py-0 bg-[#1423b5] text-[#f5e663] md:bg-transparent md:text-inherit">
          <div className="s3-wrap mx-auto max-w-6xl w-full">
            <span className="font-mono-tech text-xs uppercase tracking-[0.22em] opacity-80">
              03 // ИЗ ВЕТКИ 02: «{isHumanUx ? 'ИНТЕРФЕЙС ЗАШЁЛ ЛЮДЯМ' : 'СДАНО НА СКОРУЮ РУКУ'}»
            </span>
            <h2 className="font-display mt-2 text-3xl sm:text-6xl font-bold leading-[0.98] tracking-tight">
              Не закрываю глаза на тормоза
            </h2>
            <p className="mt-3 max-w-3xl text-sm sm:text-lg opacity-85 leading-relaxed">
              {isHumanUx
                ? 'Людям понравился продукт, поток вырос — и старая основа начала скрипеть. Я честно говорю об этом, беру ответственность и пересобираю базу без паузы в работе.'
                : 'Сдали по ТЗ быстро, но через неделю всё начало тормозить и сыпаться. Можно подпереть костылём, а можно пересобрать основу на лету — я выбираю второе.'}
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
                  onPointerDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    setLoadFactor(Number(e.target.value))
                    onPulse()
                  }}
                  aria-label="Нагрузка от пользователей"
                  className="w-full accent-[#f5e663] cursor-pointer touch-none py-3 min-h-[44px]"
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
                  Оставить как есть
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
                  Пересобрать основу
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Запас прочности</span>
                <div className="font-display mt-1 text-4xl sm:text-5xl font-bold tabular-nums">
                  <AnimatedNumber value={speedScore} />%
                </div>
              </div>

              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Пауза при замене</span>
                <div className="overflow-hidden mt-1 h-12 sm:h-14 flex items-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isRefactored ? 'zero' : 'stop'}
                      initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="font-display text-3xl sm:text-5xl font-bold"
                    >
                      {isRefactored ? '0 сек' : 'Стоп-кран'}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="s3-stat">
                <span className="font-mono-tech text-xs uppercase opacity-75">Что в итоге</span>
                <div className="overflow-hidden mt-1 h-12 sm:h-14 flex items-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${isRefactored}-${loadFactor > 5}`}
                      initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="font-display text-2xl sm:text-4xl font-bold"
                    >
                      {isRefactored ? 'Всё летает' : loadFactor > 5 ? 'Тормозит' : 'На грани'}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 4: REASON 04 */}
        <section className="scene-4 md:absolute md:inset-0 flex items-center justify-center px-5 py-28 md:py-0 bg-[#1e1216] text-[#f4d8cd] md:bg-transparent md:text-inherit">
          <div className="mx-auto max-w-6xl w-full grid gap-10 md:grid-cols-12 items-center">
            <div className="s4-left md:col-span-7 space-y-5">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#f28482]">
                04 // ИЗ ВЕТКИ 03: «{isRefactored ? 'ОСНОВА СТАБИЛЬНА, НО ПРОСЯТ ЕЩЁ' : 'КОСТЫЛИ СЫПЯТСЯ ПЕРЕД РЕЛИЗОМ'}»
              </span>
              <h2 className="font-display text-3xl sm:text-6xl font-bold leading-[0.98] tracking-tight">
                Честный диалог вместо срыва сроков
              </h2>
              <p className="text-sm sm:text-base opacity-85 leading-relaxed">
                {isRefactored
                  ? 'Сервис летает, и вдохновлённое руководство просит докинуть ещё 5 фич к утру. Я не киваю молча — спокойно раскладываю риски и предлагаю честный компромисс.'
                  : 'На старых костылях и так всё держится на честном слове, а сверху прилетает срочный дедлайн. Я не буду обещать невозможного — покажу реальную картину и предложу рабочий план.'}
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
                  onPointerDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    setUrgentTasks(Number(e.target.value))
                    onPulse()
                  }}
                  aria-label="Срочные задачи"
                  className="w-full accent-[#f28482] cursor-pointer touch-none py-3 min-h-[44px]"
                />
              </div>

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
                { label: 'Доверие ко мне', val: trustScore },
                { label: 'Силы команды', val: teamScore },
                { label: 'Надёжность релиза', val: isNegotiate ? 96 : 38 },
              ].map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="opacity-75">{m.label}</span>
                    <span className="font-mono-tech font-bold tabular-nums">
                      <AnimatedNumber value={m.val} />%
                    </span>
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

        {/* SCENE 5: FINALE (#0f111a + #f2e5c6, cohesive morphing iridescent wave above bottom nav) */}
        <section className="scene-5 relative md:absolute md:inset-0 flex items-center justify-center px-5 pt-28 pb-40 md:pt-16 md:pb-32 bg-[#0f111a] text-[#f2e5c6] md:bg-transparent md:text-inherit overflow-hidden">
          <FinaleWave />

          <div className="relative z-10 mx-auto max-w-6xl w-full grid gap-8 md:gap-10 md:grid-cols-12 items-start">
            {/* Left: Causal Branch Breakdown */}
            <div className="s5-left md:col-span-6 space-y-5">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#748ffc]">
                ФИНАЛ // ЧТО ПОЛУЧИЛОСЬ ПО ТВОЕЙ ВЕТКЕ
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold leading-[1.04] tracking-tight">
                {ending.title}
              </h2>
              <p className="text-sm sm:text-base opacity-85 leading-relaxed">
                {ending.story}
              </p>
              <div className="border-l-2 border-[#748ffc] pl-4 py-1 text-sm sm:text-base font-medium text-[#f2e5c6]">
                {ending.result}
              </div>

              <div className="pt-2 space-y-2 border-t border-white/15">
                <span className="block font-mono-tech text-[11px] uppercase opacity-55">
                  Нажми на любой шаг, чтобы изменить ветку:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {mindNodes.map((n) => (
                    <button
                      key={n.idx}
                      type="button"
                      onClick={() => scrollToProgress(n.pct)}
                      className="flex flex-col items-start rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-left hover:border-[#748ffc] transition-colors cursor-pointer"
                    >
                      <span className="font-mono-tech text-[10px] opacity-60">{n.title}</span>
                      <span className="text-xs sm:text-sm font-semibold text-[#f2e5c6]">{n.choice}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Overall Picture About Me */}
            <div className="s5-right md:col-span-6 border-t md:border-t-0 md:border-l border-white/15 pt-6 md:pt-0 md:pl-10 space-y-5">
              <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#e9c46a]">
                ОБЩАЯ КАРТИНА // ЗАЧЕМ ЭТО ПРИЛОЖЕНИЕ
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold leading-snug">
                Зачем я собрал этот интерактив
              </h3>
              <p className="text-sm sm:text-base opacity-85 leading-relaxed">
                Обычное резюме плохо передаёт, как человек мыслит в реальных задачах. Поэтому вместо
                сухого списка технологий я решил показать свой подход на практике: как я разбираюсь
                в незнакомом, на что смотрю в интерфейсе и как строю диалог, когда нужно принять
                техническое решение.
              </p>
              <p className="text-sm sm:text-base opacity-85 leading-relaxed">
                Мне интересно расти именно в такой команде, как{' '}
                <strong className="text-[#f2e5c6]">MOX</strong> — где важны не только код и сроки,
                но и внимание к деталям. Если такой формат знакомства и подход к работе вам близки,
                буду рад пообщаться подробнее.
              </p>
              <div className="pt-3 border-t border-white/15 font-mono-tech text-xs opacity-60">
                Подробнее о процессе и инструментах — в разделах AI Workflow и Стек наверху.
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
