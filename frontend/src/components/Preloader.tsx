import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

interface PreloaderProps {
  onComplete: () => void
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDone(true)
      onComplete()
      return
    }

    let frame = 0
    const start = performance.now()
    const duration = 900

    function tick(now: number) {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setProgress(Math.round(eased * 100))

      if (t < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        setTimeout(() => {
          setDone(true)
          onComplete()
        }, 180)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [onComplete])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.75, ease: [0.77, 0, 0.175, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0c0d12] px-6 py-8 text-[#eef0f7] sm:px-12 sm:py-10"
          aria-hidden="true"
        >
          <div className="flex items-center justify-between font-mono-tech text-xs uppercase tracking-[0.2em] opacity-60">
            <span>MOX STUDIO // TEST TASK</span>
            <span>GO + REACT + PG</span>
          </div>

          <div className="my-auto">
            <div className="font-display text-4xl sm:text-7xl font-bold tracking-tight">
              ЗАГРУЗКА СЦЕНЫ
            </div>
            <div className="mt-6 h-px w-full bg-white/15 overflow-hidden">
              <motion.div
                className="h-full bg-[#748ffc]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-end justify-between">
            <span className="font-mono-tech text-xs opacity-50">LUSION-STYLE EXPERIENCE</span>
            <span className="font-display text-4xl sm:text-6xl font-bold tabular-nums text-[#748ffc]">
              {progress}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
