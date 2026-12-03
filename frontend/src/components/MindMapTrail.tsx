import { motion } from 'motion/react'

interface MindMapTrailProps {
  activeScene: number
  branches: {
    c1: string
    c2: string
    c3: string
    c4: string
  }
  onJump: (sceneIdx: number) => void
}

const NODES = [
  { idx: 0, short: 'Старт' },
  { idx: 1, short: '01' },
  { idx: 2, short: '02' },
  { idx: 3, short: '03' },
  { idx: 4, short: '04' },
  { idx: 5, short: 'Финал' },
]

export function MindMapTrail({ activeScene, branches, onJump }: MindMapTrailProps) {
  const branchLabels: Record<number, string> = {
    1: branches.c1,
    2: branches.c2,
    3: branches.c3,
    4: branches.c4,
  }

  return (
    <div
      className="pointer-events-none fixed bottom-4 left-0 right-0 z-30 flex justify-center px-3 mix-blend-difference text-white"
      aria-label="Карта пути"
    >
      <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 overflow-x-auto max-w-full py-1">
        {NODES.map((node, i) => {
          const isCurrent = activeScene === node.idx
          const isPassed = activeScene > node.idx
          const label = branchLabels[node.idx]
          return (
            <div key={node.idx} className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onJump(node.idx)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-white text-black font-bold'
                    : isPassed
                      ? 'opacity-90 hover:opacity-100 underline underline-offset-4'
                      : 'opacity-45 hover:opacity-80'
                }`}
              >
                <span>{node.short}</span>
                {label && isCurrent && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    className="hidden sm:inline font-normal opacity-80"
                  >
                    · {label}
                  </motion.span>
                )}
              </button>
              {i < NODES.length - 1 && (
                <span
                  className={`h-px w-3 sm:w-5 transition-opacity ${
                    isPassed ? 'bg-white opacity-90' : 'bg-white opacity-25'
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
