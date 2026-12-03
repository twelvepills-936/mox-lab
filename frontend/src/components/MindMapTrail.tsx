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
  { idx: 0, short: 'Старт', num: '00' },
  { idx: 1, short: 'Адаптация', num: '01' },
  { idx: 2, short: 'Вкус', num: '02' },
  { idx: 3, short: 'Основа', num: '03' },
  { idx: 4, short: 'Диалог', num: '04' },
  { idx: 5, short: 'Финал', num: '05' },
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
      className="pointer-events-none fixed bottom-4 left-0 right-0 z-30 flex justify-center px-3"
      aria-label="Навигация по сюжету"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-[#0d0e13]/75 p-1.5 text-white backdrop-blur-xl shadow-2xl overflow-x-auto max-w-full">
        {NODES.map((node) => {
          const isCurrent = activeScene === node.idx
          const isPassed = activeScene > node.idx
          const branch = branchLabels[node.idx]

          return (
            <button
              key={node.idx}
              type="button"
              onClick={() => onJump(node.idx)}
              className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono-tech text-[11px] transition-colors cursor-pointer shrink-0 ${
                isCurrent ? 'text-[#0c0d12] font-bold' : isPassed ? 'text-white/90' : 'text-white/50 hover:text-white/85'
              }`}
            >
              {isCurrent && (
                <motion.span
                  layoutId="mindmap-active-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-full bg-[#f2efe9]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <span className="opacity-65">{node.num}</span>
                <span className="hidden sm:inline">{node.short}</span>
                {branch && isCurrent && (
                  <span className="hidden md:inline opacity-75">· {branch}</span>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
