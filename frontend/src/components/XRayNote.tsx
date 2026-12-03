import { AnimatePresence, motion } from 'motion/react'
import { ScanEye } from 'lucide-react'

interface XRayNoteProps {
  visible: boolean
  label: string
  detail: string
  tech: string
}

export function XRayNote({ visible, label, detail, tech }: XRayNoteProps) {
  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.aside
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="mt-4 rounded-xl border border-dashed border-[var(--accent)] bg-[var(--bg-elevated)]/90 p-3.5 text-xs"
          aria-label={`X-Ray: ${label}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono-tech font-semibold text-[var(--accent)]">
              <ScanEye className="h-3.5 w-3.5" aria-hidden="true" />
              X-RAY // {label}
            </span>
            <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">{tech}</span>
          </div>
          <p className="text-[var(--text-muted)] leading-relaxed">{detail}</p>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
