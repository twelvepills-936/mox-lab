import { motion, type MotionValue, useTransform } from 'motion/react'

interface CoreVisualizerProps {
  scrollYProgress: MotionValue<number>
  activeStage: number
}

/**
 * Persistent composite geometric artifact in the background of the pinned 100dvh stage.
 * Its rings, crosshairs, and core scale/rotate/assemble continuously as the user scrolls.
 */
export function CoreVisualizer({ scrollYProgress, activeStage }: CoreVisualizerProps) {
  const outerRotate = useTransform(scrollYProgress, [0, 1], [0, 270])
  const innerRotate = useTransform(scrollYProgress, [0, 1], [0, -180])
  const coreScale = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], [1.15, 0.85, 1.25, 0.9, 1.05])
  const coreOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.22, 0.14, 0.28])

  return (
    <motion.div
      style={{ scale: coreScale, opacity: coreOpacity }}
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="relative h-[520px] w-[520px] sm:h-[720px] sm:w-[720px]">
        {/* Outer Composite Ring */}
        <motion.svg
          style={{ rotate: outerRotate }}
          viewBox="0 0 400 400"
          className="absolute inset-0 h-full w-full"
        >
          <circle
            cx="200"
            cy="200"
            r="185"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1"
            strokeDasharray="10 14"
          />
          <circle
            cx="200"
            cy="200"
            r="145"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeDasharray={activeStage >= 3 ? '900 0' : '90 45'}
          />
        </motion.svg>

        {/* Inner Counter-Rotating Geometric Frame */}
        <motion.svg
          style={{ rotate: innerRotate }}
          viewBox="0 0 400 400"
          className="absolute inset-0 h-full w-full"
        >
          <rect
            x="105"
            y="105"
            width="190"
            height="190"
            rx={activeStage >= 2 ? '95' : '12'}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1"
            className="transition-all duration-700"
          />
          <line x1="200" y1="10" x2="200" y2="55" stroke="var(--text-muted)" strokeWidth="1" />
          <line x1="200" y1="345" x2="200" y2="390" stroke="var(--text-muted)" strokeWidth="1" />
          <line x1="10" y1="200" x2="55" y2="200" stroke="var(--text-muted)" strokeWidth="1" />
          <line x1="345" y1="200" x2="390" y2="200" stroke="var(--text-muted)" strokeWidth="1" />
        </motion.svg>
      </div>
    </motion.div>
  )
}
