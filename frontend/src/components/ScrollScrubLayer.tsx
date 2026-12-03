import { type ReactNode } from 'react'
import { motion, type MotionValue, useTransform } from 'motion/react'

interface ScrollScrubLayerProps {
  scrollYProgress: MotionValue<number>
  range: [number, number, number, number]
  isActive: boolean
  children: ReactNode
}

/**
 * Continuously scrubs opacity, scale, Y-translation, and subtle tilt
 * directly from scrollYProgress so every scene's elements morph in real time.
 */
export function ScrollScrubLayer({
  scrollYProgress,
  range,
  isActive,
  children,
}: ScrollScrubLayerProps) {
  const [start, peakIn, peakOut, end] = range
  const isFirst = start === 0 && peakIn === 0
  const isLast = peakOut === 1 && end === 1

  const opacity = useTransform(
    scrollYProgress,
    [start, peakIn, peakOut, end],
    [isFirst ? 1 : 0, 1, 1, isLast ? 1 : 0],
  )
  const y = useTransform(
    scrollYProgress,
    [start, peakIn, peakOut, end],
    [isFirst ? 0 : 85, 0, 0, isLast ? 0 : -85],
  )
  const scale = useTransform(
    scrollYProgress,
    [start, peakIn, peakOut, end],
    [isFirst ? 1 : 0.91, 1, 1, isLast ? 1 : 0.91],
  )
  const rotate = useTransform(
    scrollYProgress,
    [start, peakIn, peakOut, end],
    [isFirst ? 0 : -1.5, 0, 0, isLast ? 0 : 1.5],
  )

  return (
    <motion.div
      style={{ opacity, y, scale, rotate }}
      className={`absolute inset-0 flex items-center justify-center ${
        isActive ? 'pointer-events-auto z-20' : 'pointer-events-none z-10'
      }`}
      aria-hidden={!isActive}
    >
      {children}
    </motion.div>
  )
}
