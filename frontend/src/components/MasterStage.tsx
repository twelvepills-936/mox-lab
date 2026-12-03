import { useMotionValueEvent, useScroll } from 'motion/react'
import { CoreVisualizer } from '@/components/CoreVisualizer'
import { KineticSwissGrid } from '@/components/KineticSwissGrid'
import { ScrollScrubLayer } from '@/components/ScrollScrubLayer'
import {
  Stage0Hero,
  Stage1Chaos,
  Stage2Lens,
  Stage3Migration,
  Stage4Dialogue,
  Stage5Pass,
} from '@/components/stages/StagePanels'
import { XRayNote } from '@/components/XRayNote'
import type { LabState, SessionRecord, StatsResponse } from '@/types/lab'

interface MasterStageProps {
  state: LabState
  setState: React.Dispatch<React.SetStateAction<LabState>>
  activeStage: number
  onStageChange: (idx: number) => void
  onInteract: (moduleIdx: number) => void
  stats: StatsResponse | null
  loadedSession: SessionRecord | null
  onSaved: (r: SessionRecord) => void
  trackRef: React.RefObject<HTMLDivElement | null>
}

export function MasterStage({
  state,
  setState,
  activeStage,
  onStageChange,
  onInteract,
  stats,
  loadedSession,
  onSaved,
  trackRef,
}: MasterStageProps) {
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const idx =
      v < 0.14 ? 0 : v < 0.32 ? 1 : v < 0.50 ? 2 : v < 0.68 ? 3 : v < 0.84 ? 4 : 5
    if (idx !== activeStage) {
      onStageChange(idx)
    }
  })

  function jumpTo(idx: number) {
    if (!trackRef.current) return
    const total = trackRef.current.scrollHeight - window.innerHeight
    const targets = [0, 0.22, 0.40, 0.58, 0.75, 0.95]
    window.scrollTo({ top: total * targets[idx], behavior: 'smooth' })
  }

  return (
    <div ref={trackRef} className="relative h-[650dvh]">
      <div className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden pt-12 pb-14">
        {/* Layer 1: Continuous Kinetic Swiss Grid (Variant V) + Composite Core */}
        <KineticSwissGrid
          scrollYProgress={scrollYProgress}
          activeStage={activeStage}
          density={state.reason2Density}
        />
        <CoreVisualizer scrollYProgress={scrollYProgress} activeStage={activeStage} />

        {/* Layer 2: Continuously Scrubbed Stages (Variant A + B + V) */}
        <div className="relative z-10 h-full w-full">
          <ScrollScrubLayer
            scrollYProgress={scrollYProgress}
            range={[0, 0, 0.10, 0.15]}
            isActive={activeStage === 0}
          >
            <Stage0Hero
              studioMode={state.studioMode}
              density={state.reason2Density}
              onSelectMode={(studioMode) => {
                onInteract(0)
                setState((p) => ({ ...p, studioMode }))
              }}
              onSelectDensity={(reason2Density) => {
                onInteract(0)
                setState((p) => ({ ...p, reason2Density }))
              }}
              onNext={() => jumpTo(1)}
            />
          </ScrollScrubLayer>

          <ScrollScrubLayer
            scrollYProgress={scrollYProgress}
            range={[0.12, 0.18, 0.28, 0.34]}
            isActive={activeStage === 1}
          >
            <Stage1Chaos
              challenge={state.reason1Challenge}
              onChange={(reason1Challenge) => {
                onInteract(1)
                setState((p) => ({ ...p, reason1Challenge }))
              }}
              onNext={() => jumpTo(2)}
            />
          </ScrollScrubLayer>

          <ScrollScrubLayer
            scrollYProgress={scrollYProgress}
            range={[0.30, 0.36, 0.46, 0.52]}
            isActive={activeStage === 2}
          >
            <Stage2Lens
              uxMode={state.reason2UxMode}
              onChangeMode={(reason2UxMode) => {
                onInteract(2)
                setState((p) => ({ ...p, reason2UxMode }))
              }}
              onNext={() => jumpTo(3)}
            />
          </ScrollScrubLayer>

          <ScrollScrubLayer
            scrollYProgress={scrollYProgress}
            range={[0.48, 0.54, 0.64, 0.70]}
            isActive={activeStage === 3}
          >
            <Stage3Migration
              choice={state.reason3ArchChoice}
              onChange={(reason3ArchChoice) => {
                onInteract(3)
                setState((p) => ({ ...p, reason3ArchChoice }))
              }}
              onNext={() => jumpTo(4)}
            />
          </ScrollScrubLayer>

          <ScrollScrubLayer
            scrollYProgress={scrollYProgress}
            range={[0.66, 0.72, 0.80, 0.86]}
            isActive={activeStage === 4}
          >
            <Stage4Dialogue
              choice={state.reason4CommChoice}
              onChange={(reason4CommChoice) => {
                onInteract(4)
                setState((p) => ({ ...p, reason4CommChoice }))
              }}
              onNext={() => jumpTo(5)}
            />
          </ScrollScrubLayer>

          <ScrollScrubLayer
            scrollYProgress={scrollYProgress}
            range={[0.82, 0.88, 1, 1]}
            isActive={activeStage === 5}
          >
            <Stage5Pass
              labState={state}
              stats={stats}
              loadedSession={loadedSession}
              onSaved={onSaved}
            />
          </ScrollScrubLayer>

          {state.xrayMode && (
            <div className="pointer-events-none fixed bottom-16 left-0 right-0 z-30 mx-auto max-w-4xl px-4 sm:px-8">
              <XRayNote
                visible
                label={`День 1 // Сцена 0${activeStage} · Continuous Scrub`}
                tech="KineticSwissGrid + ScrollScrubLayer (useTransform)"
                detail="Швейцарская сетка, композитное Ядро и сами элементы сцены непрерывно трансформируются от scrollYProgress."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
