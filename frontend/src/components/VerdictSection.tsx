import { useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Award, Check, Copy, Database, ExternalLink, Send, Sparkles } from 'lucide-react'
import { createSession } from '@/lib/api'
import type { LabState, SessionRecord, StatsResponse } from '@/types/lab'
import Magnet from '@/components/reactbits/Magnet'

interface VerdictSectionProps {
  labState: LabState
  stats: StatsResponse | null
  loadedSession: SessionRecord | null
  onSaved: (record: SessionRecord) => void
}

function computeArchetype(state: LabState) {
  const isUx = state.reason2UxMode === 'product'
  const isFast = state.reason3ArchChoice === 'refactor'
  const isDialog = state.reason4CommChoice === 'negotiate'

  if (isUx && isFast && isDialog) {
    return {
      title: 'Арт-директор с железными нервами',
      badge: '100% MATCH С MOX',
      desc: 'Ценишь визуал, не терпишь костылей в архитектуре и умеешь договариваться без ночных авралов.',
    }
  }
  if (!isDialog) {
    return {
      title: 'Мастер пятничных авралов',
      badge: 'DANGER MODE',
      desc: 'Готов соглашаться на любые дедлайны — но нам точно пригодится честный диалог по срокам.',
    }
  }
  if (!isFast) {
    return {
      title: 'Хранитель Legacy-кода',
      badge: '840 MS CLUB',
      desc: 'Предпочитаешь не трогать то, что работает. Когда трафик вырастет в 10× — переедем без даунтайма.',
    }
  }
  return {
    title: 'Системный продуктовый лидер',
    badge: 'STRONG FIT',
    desc: 'Баланс между скоростью, надёжностью и здравым смыслом. Отличный мэтч для команды.',
  }
}

export function VerdictSection({
  labState,
  stats,
  loadedSession,
  onSaved,
}: VerdictSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  })
  const cardScale = useTransform(scrollYProgress, [0, 1], [0.92, 1])

  const [visitorName, setVisitorName] = useState('')
  const [verdictNote, setVerdictNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedRecord, setSavedRecord] = useState<SessionRecord | null>(loadedSession)
  const [copied, setCopied] = useState(false)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })

  const activeRecord = savedRecord ?? loadedSession
  const archetype = computeArchetype(labState)

  function handleTiltMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -py * 10, ry: px * 12 })
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const record = await createSession(labState, visitorName, verdictNote)
      setSavedRecord(record)
      onSaved(record)
      window.history.replaceState(null, '', `/s/${record.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  async function copyLink(id: string) {
    const url = `${window.location.origin}/s/${id}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <section
      ref={sectionRef}
      id="verdict"
      className="relative overflow-hidden border-b border-[var(--border)] py-24 sm:py-36"
    >
      <motion.div style={{ scale: cardScale }} className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7">
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
              Глава 05 // Финал смены и PostgreSQL
            </span>
            <h2 className="font-display mt-4 text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.02]">
              Зафиксируй вердикт
            </h2>
            <p className="mt-4 max-w-xl text-base text-[var(--text-muted)] leading-relaxed">
              Сохрани собранный профиль в PostgreSQL через Go API — получишь постоянную ссылку{' '}
              <code className="font-mono-tech text-[var(--text)]">/s/:id</code> и попадёшь в живую ленту гостей.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5 max-w-xl">
              <div>
                <label htmlFor="visitor-name" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Имя или роль в MOX (необязательно)
                </label>
                <input
                  id="visitor-name"
                  type="text"
                  maxLength={60}
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Арт-директор / Тимлид"
                  className="w-full border-b border-[var(--border-strong)] bg-transparent py-2.5 text-base text-[var(--text)] placeholder:text-[var(--text-muted)]/50 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="verdict-note" className="block font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Короткий комментарий (необязательно)
                </label>
                <textarea
                  id="verdict-note"
                  rows={2}
                  maxLength={280}
                  value={verdictNote}
                  onChange={(e) => setVerdictNote(e.target.value)}
                  placeholder="Что зацепило больше всего?"
                  className="w-full border-b border-[var(--border-strong)] bg-transparent py-2.5 text-base text-[var(--text)] placeholder:text-[var(--text-muted)]/50 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-rose-400">
                  {error}
                </p>
              )}

              <div className="pt-2">
                <Magnet magnetStrength={3} padding={30}>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-mono-tech text-xs font-bold uppercase tracking-wider transition-transform active:scale-[0.97] disabled:opacity-60 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{saving ? 'Сохраняю...' : 'Сохранить и получить ссылку'}</span>
                  </button>
                </Magnet>
              </div>
            </form>

            {activeRecord && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 max-w-xl border-l-2 border-[var(--accent)] pl-4 py-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold text-[var(--accent)]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Сохранено · ID #{activeRecord.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyLink(activeRecord.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1 font-mono-tech text-[11px] text-[var(--text)] cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[var(--accent)]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Скопировано' : 'Копировать'}</span>
                  </button>
                </div>
                <p className="mt-1.5 font-mono-tech text-xs text-[var(--text-muted)] break-all">
                  {`${window.location.origin}/s/${activeRecord.id}`}
                </p>
              </motion.div>
            )}
          </div>

          {/* Right: 3D-Tilt Pass + Live DB Stats */}
          <div className="lg:col-span-5 space-y-6" style={{ perspective: '900px' }}>
            <motion.div
              onMouseMove={handleTiltMove}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
              animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="rounded-3xl border border-[var(--accent)]/60 bg-[var(--bg-elevated)] p-7 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-[var(--accent)]">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {archetype.badge}
                </span>
                <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">MOX PASS</span>
              </div>
              <h3 className="font-display mt-5 text-2xl font-bold text-[var(--text)]">
                {archetype.title}
              </h3>
              <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                {archetype.desc}
              </p>
              <div className="mt-6 pt-4 border-t border-[var(--border)] flex flex-wrap gap-2 font-mono-tech text-[10px] uppercase text-[var(--text-muted)]">
                <span>{labState.reason2UxMode === 'product' ? 'UX-First' : 'Raw Spec'}</span>
                <span>·</span>
                <span>{labState.reason3ArchChoice === 'refactor' ? 'Go 0-Downtime' : 'Legacy'}</span>
                <span>·</span>
                <span>{labState.reason4CommChoice === 'negotiate' ? 'Честный диалог' : 'Аврал'}</span>
              </div>
            </motion.div>

            <div className="border-t border-[var(--border)] pt-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase text-[var(--text-muted)]">
                  <Database className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Live из БД
                </span>
                <span className="font-mono-tech text-xs text-[var(--text)]">
                  Сессий: {stats?.totalSessions ?? 0}
                </span>
              </div>

              {stats && stats.recentVerdicts.length > 0 ? (
                <ul className="space-y-2">
                  {stats.recentVerdicts.slice(0, 3).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between border-b border-[var(--border)] py-2 text-xs"
                    >
                      <span className="truncate font-medium text-[var(--text)]">
                        {item.visitorName || 'Гость студии'}
                      </span>
                      <a
                        href={`/s/${item.id}`}
                        className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[var(--accent)] hover:underline shrink-0 ml-2"
                      >
                        <span>#{item.id}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  Сохрани первую карточку — здесь появятся ссылки и статистика гостей.
                </p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
