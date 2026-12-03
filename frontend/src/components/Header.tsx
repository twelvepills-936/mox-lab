import { Moon, ScanEye, Sun } from 'lucide-react'
import type { ThemeMode } from '@/types/lab'

interface HeaderProps {
  themeMode: ThemeMode
  onToggleTheme: () => void
  xrayMode: boolean
  onToggleXray: () => void
  storageStatus: string
}

const NAV_LINKS = [
  { href: '#act-1', label: '01 / Адаптация' },
  { href: '#act-2', label: '02 / Дизайн' },
  { href: '#act-3', label: '03 / Архитектура' },
  { href: '#act-4', label: '04 / Диалог' },
  { href: '#verdict', label: 'Вердикт' },
  { href: '#ai-workflow', label: 'AI Workflow' },
]

export function Header({
  themeMode,
  onToggleTheme,
  xrayMode,
  onToggleXray,
  storageStatus,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <a
          href="#lab-start"
          className="flex items-center gap-3 text-sm font-bold tracking-tight text-[var(--text)] no-underline"
        >
          <span className="font-display text-base tracking-tighter">MOX × LAB</span>
          <span className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: storageStatus === 'postgres' ? 'var(--accent)' : '#fbbf24' }}
              aria-hidden="true"
            />
            {storageStatus === 'postgres' ? 'PG LIVE' : 'GO API'}
          </span>
        </a>

        <nav aria-label="Навигация по главам" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleXray}
            aria-pressed={xrayMode}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
              xrayMode
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <ScanEye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>X-Ray</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeMode === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            {themeMode === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
