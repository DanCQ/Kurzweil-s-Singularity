export const STATUSES = ['Accurate', 'Partial', 'Late', 'Inaccurate', 'Pending', 'On Track'] as const

export type Status = (typeof STATUSES)[number]

export const ERAS = ['pre', 'singularity', 'post'] as const

export type Era = (typeof ERAS)[number]

export interface Prediction {
  id: string
  year: number
  yearLabel: string
  era: Era
  title: string
  source: string
  description: string
  outcome: string
  status: Status
  milestone: boolean
}

export const ERA_META: Record<
  Era,
  { title: string; range: string; lede: string }
> = {
  pre: {
    title: 'Pre-Singularity',
    range: '1990–2044',
    lede: 'What he dated before 2045. Past items are scored against the record. Items still ahead of December 2026 stay Pending or On Track.',
  },
  singularity: {
    title: 'The Singularity',
    range: '~2045',
    lede: 'The year he has kept since 2005: a human–AI merger, and an expansion of intelligence he has described both as a millionfold jump and as a billion times all human brains.',
  },
  post: {
    title: 'Post-Singularity',
    range: 'After 2045',
    lede: 'Scenarios, not product launches. Rebuilt bodies, minds running as software, and intelligence spreading through matter until the speed of light sets the pace.',
  },
}

export const STATUS_HELP: Record<Status, string> = {
  Accurate: 'The stated claim was true by the date he gave.',
  Partial: 'A substantial part was true by that date, and a substantial part was not.',
  Late: 'The thing he described showed up, or is clearly showing up, after the date.',
  Inaccurate: 'The specific claim was wrong.',
  'On Track': 'The date is still ahead, and public evidence is consistent with reaching it.',
  Pending: 'The date is still ahead. It is too early, or the evidence is too thin, to call it on track.',
}
