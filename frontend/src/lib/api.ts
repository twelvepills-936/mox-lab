import type { HealthResponse, LabState, SessionRecord, StatsResponse } from '@/types/lab'

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch('/api/health')
  if (!res.ok) throw new Error('Health check failed')
  return res.json()
}

export async function createSession(
  state: LabState,
  visitorName: string,
  verdictNote: string,
): Promise<SessionRecord> {
  const res = await fetch('/api/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studioMode: state.studioMode,
      themeMode: state.themeMode,
      reason1Challenge: state.reason1Challenge,
      reason2UxMode: state.reason2UxMode,
      reason2Density: state.reason2Density,
      reason3ArchChoice: state.reason3ArchChoice,
      reason4CommChoice: state.reason4CommChoice,
      visitorName,
      verdictNote,
    }),
  })
  if (!res.ok) throw new Error('Не удалось сохранить сессию')
  return res.json()
}

export async function fetchSessionById(id: string): Promise<SessionRecord> {
  const res = await fetch(`/api/sessions/${encodeURIComponent(id)}`)
  if (!res.ok) throw new Error('Карточка не найдена')
  return res.json()
}

export async function fetchStats(): Promise<StatsResponse> {
  const res = await fetch('/api/stats')
  if (!res.ok) throw new Error('Не удалось загрузить статистику')
  return res.json()
}
