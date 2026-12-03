import { useEffect, useRef } from 'react'

/**
 * Cohesive, organically morphing & iridescent liquid wave for Scene 5.
 * Uses Canvas 2D so the wave shape and color stops continuously shimmer
 * instead of rigidly translating static SVG paths.
 */
export function FinaleWave() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const start = performance.now()

    const draw = (now: number) => {
      const t = (now - start) * 0.001
      ctx.clearRect(0, 0, width, height)

      // Morphing upper and lower contours for a single unified ribbon
      const step = Math.max(6, Math.floor(width / 140))
      const topPoints: Array<[number, number]> = []
      const bottomPoints: Array<[number, number]> = []

      for (let x = 0; x <= width + step; x += step) {
        const nx = x / Math.max(width, 1)
        // Edge envelope so the ribbon tapers smoothly without touching side frames
        const envelope = Math.sin(Math.min(1, Math.max(0, nx)) * Math.PI)

        const w1 = Math.sin(nx * 5.2 + t * 0.95) * 11
        const w2 = Math.cos(nx * 9.1 - t * 0.65) * 6.5
        const w3 = Math.sin(nx * 14.5 + t * 1.45) * 3

        const centerY = height * 0.54 + (w1 + w2 + w3) * (0.35 + 0.65 * envelope)
        const thickness =
          (14 + 9 * Math.sin(nx * 4.0 - t * 0.8) + 5 * Math.cos(nx * 7.5 + t * 1.1)) *
          (0.25 + 0.75 * envelope)

        topPoints.push([x, centerY - thickness * 0.55])
        bottomPoints.push([x, centerY + thickness * 0.55])
      }

      // Animated iridescent gradient shifting across the whole wave
      const shift = (Math.sin(t * 0.45) + 1) * 0.5
      const grad = ctx.createLinearGradient(0, 0, width, 0)
      grad.addColorStop(0, 'rgba(76, 110, 245, 0.05)')
      grad.addColorStop(0.18 + shift * 0.08, 'rgba(116, 143, 252, 0.48)')
      grad.addColorStop(0.42 + shift * 0.08, 'rgba(94, 234, 212, 0.42)')
      grad.addColorStop(0.65 - shift * 0.08, 'rgba(233, 196, 106, 0.52)')
      grad.addColorStop(0.84 - shift * 0.05, 'rgba(167, 139, 250, 0.44)')
      grad.addColorStop(1, 'rgba(76, 110, 245, 0.05)')

      ctx.save()
      ctx.beginPath()
      topPoints.forEach(([x, y], idx) => {
        if (idx === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      for (let i = bottomPoints.length - 1; i >= 0; i--) {
        ctx.lineTo(bottomPoints[i][0], bottomPoints[i][1])
      }
      ctx.closePath()

      ctx.shadowColor = 'rgba(116, 143, 252, 0.35)'
      ctx.shadowBlur = 18
      ctx.fillStyle = grad
      ctx.fill()

      // Soft luminous crest highlight along the top edge of the unified wave
      ctx.shadowBlur = 10
      ctx.shadowColor = 'rgba(242, 229, 198, 0.32)'
      ctx.beginPath()
      topPoints.forEach(([x, y], idx) => {
        if (idx === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.lineWidth = 1.5
      ctx.strokeStyle = 'rgba(242, 229, 198, 0.42)'
      ctx.stroke()
      ctx.restore()

      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-[68px] md:bottom-[76px] h-20 md:h-24 overflow-hidden"
      aria-hidden="true"
      style={{
        maskImage:
          'linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)',
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
