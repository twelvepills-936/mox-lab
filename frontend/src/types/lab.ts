export type StudioMode = 'brand' | 'product' | 'experiment'
export type ThemeMode = 'dark' | 'light'
export type Reason1Challenge = 'migration' | 'api' | 'new_stack'
export type Reason2UXMode = 'tz' | 'product'
export type Reason3ArchChoice = 'legacy' | 'refactor'
export type Reason4CommChoice = 'silent' | 'negotiate'

export interface LabState {
  studioMode: StudioMode
  themeMode: ThemeMode
  xrayMode: boolean
  reason1Challenge: Reason1Challenge
  reason2UxMode: Reason2UXMode
  reason2Density: 1 | 2 | 3
  reason3ArchChoice: Reason3ArchChoice
  reason4CommChoice: Reason4CommChoice
}

export interface SessionRecord {
  id: string
  studioMode: StudioMode
  themeMode: ThemeMode
  reason1Challenge: Reason1Challenge
  reason2UxMode: Reason2UXMode
  reason2Density: number
  reason3ArchChoice: Reason3ArchChoice
  reason4CommChoice: Reason4CommChoice
  visitorName: string
  verdictNote: string
  createdAt: string
}

export interface StatsResponse {
  totalSessions: number
  storage: string
  studioModes: Record<string, number>
  archChoices: Record<string, number>
  commChoices: Record<string, number>
  recentVerdicts: SessionRecord[]
}

export interface HealthResponse {
  status: string
  storage: string
  time: string
}
