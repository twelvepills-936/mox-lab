import { motion } from 'motion/react'
import { STACK_ITEMS } from '@/data/workflowData'

export function StackSection() {
  return (
    <motion.section
      id="stack"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55 }}
      className="py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-12">
          <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
            Инженерная база // Обязательный раздел
          </span>
          <h2 className="font-display mt-3 text-3xl sm:text-5xl font-bold tracking-tight">
            Стек и почему выбран именно он
          </h2>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {STACK_ITEMS.map((item) => (
            <article key={item.name} className="border-t border-[var(--border-strong)] pt-5">
              <span className="font-mono-tech text-[11px] uppercase text-[var(--accent)]">
                {item.role}
              </span>
              <h3 className="font-display mt-2 text-xl font-bold text-[var(--text)]">
                {item.name}
              </h3>
              <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                {item.why}
              </p>
            </article>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
