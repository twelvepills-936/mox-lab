let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => null)
  }
  return audioCtx
}

export function playUiClick(enabled: boolean, pitch = 520) {
  if (!enabled) return
  const ctx = getCtx()
  if (!ctx) return

  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(pitch, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.65, ctx.currentTime + 0.045)

    gain.gain.setValueAtTime(0.04, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.055)
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

export function playBranchSwitch(enabled: boolean) {
  playUiClick(enabled, 660)
}

export function playSuccessChime(enabled: boolean) {
  if (!enabled) return
  playUiClick(enabled, 523.25)
  setTimeout(() => playUiClick(enabled, 659.25), 75)
}
