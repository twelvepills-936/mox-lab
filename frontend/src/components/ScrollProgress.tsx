import { motion, useScroll, useSpring } from 'motion/react'

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0% 50%', backgroundColor: 'var(--accent)' }}
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] pointer-events-none"
      aria-hidden="true"
    />
  )
}
