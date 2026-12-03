import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionConfig } from 'motion/react'
import { Preloader } from '@/components/Preloader'
import { LusionCanvas } from '@/components/LusionCanvas'
import { ScrollProgress } from '@/components/ScrollProgress'
import { HudOverlay } from '@/components/HudOverlay'
import { LusionStage } from '@/components/LusionStage'
import { fetchHealth, fetchSessionById, fetchStats } from '@/lib/api'
import type { LabState, SessionRecord, StatsResponse } from '@/types/lab'

gsap.registerPlugin(ScrollTrigger)

const DEFAULT_STATE: LabState = {
  studioMode: 'brand',
  themeMode: 'dark',
  xrayMode: false,
  reason1Challenge: 'migration',
  reason2UxMode: 'product',
  reason2Density: 2,
  reason3ArchChoice: 'refactor',
  reason4CommChoice: 'negotiate',
}

export function App() {
  const [state, setState] = useState<LabState>(DEFAULT_STATE)
  const [storageStatus, setStorageStatus] = useState<string>('loading')
  const [stats, setStats] = useState<StatsResponse | null>(null)
  const [loadedSession, setLoadedSession] = useState<SessionRecord | null>(null)
  const [introReady, setIntroReady] = useState(false)

  const scrollProgressRef = useRef(0)
  const pulseRef = useRef(0)

  const handleIntroComplete = useCallback(() => {
    setIntroReady(true)
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const ticker = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(ticker)
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    fetchHealth()
      .then((h) => setStorageStatus(h.storage))
      .catch(() => setStorageStatus('offline'))

    fetchStats()
      .then((s) => setStats(s))
      .catch(() => null)

    const match = window.location.pathname.match(/^\/s\/([a-zA-Z0-9_-]+)$/)
    if (match) {
      fetchSessionById(match[1])
        .then((record) => {
          setLoadedSession(record)
          setState((prev) => ({
            ...prev,
            studioMode: record.studioMode,
            themeMode: record.themeMode,
            reason1Challenge: record.reason1Challenge,
            reason2UxMode: record.reason2UxMode,
            reason2Density: (record.reason2Density === 1 || record.reason2Density === 3
              ? record.reason2Density
              : 2) as 1 | 2 | 3,
            reason3ArchChoice: record.reason3ArchChoice,
            reason4CommChoice: record.reason4CommChoice,
          }))
        })
        .catch(() => null)
    }
  }, [])

  function handleSaved() {
    fetchStats()
      .then((s) => setStats(s))
      .catch(() => null)
  }

  function triggerPulse() {
    pulseRef.current = 1
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[#eef0f7]">
        <Preloader onComplete={handleIntroComplete} />

        <LusionCanvas
          scrollProgressRef={scrollProgressRef}
          pulseRef={pulseRef}
          studioMode={state.studioMode}
        />

        <ScrollProgress />

        <HudOverlay storageStatus={storageStatus} />

        <main>
          <LusionStage
            state={state}
            setState={setState}
            stats={stats}
            loadedSession={loadedSession}
            onSaved={handleSaved}
            scrollProgressRef={scrollProgressRef}
            onPulse={triggerPulse}
            introReady={introReady}
          />
        </main>
      </div>
    </MotionConfig>
  )
}

export default App
