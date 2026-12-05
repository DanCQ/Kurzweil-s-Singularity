import { ERAS, STATUSES, type Era, type Prediction, type Status } from './types.ts'

function readString(row: Record<string, unknown>, key: string, id: string): string {
  const value = row[key]
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${id}: "${key}" must be a non-empty string`)
  }
  return value.trim()
}

export function parsePredictions(input: unknown): Prediction[] {
  if (!Array.isArray(input)) {
    throw new Error('predictions.json must be a JSON array of prediction objects.')
  }

  const ids = new Set<string>()
  const items: Prediction[] = []

  input.forEach((row, index) => {
    if (!row || typeof row !== 'object') {
      throw new Error(`Entry ${index + 1} is not an object.`)
    }
    const record = row as Record<string, unknown>
    const roughId = typeof record.id === 'string' ? record.id : `entry ${index + 1}`
    const id = readString(record, 'id', roughId)
    if (ids.has(id)) throw new Error(`Duplicate id "${id}".`)
    ids.add(id)

    if (typeof record.year !== 'number' || !Number.isInteger(record.year)) {
      throw new Error(`${id}: "year" must be an integer.`)
    }

    const era = readString(record, 'era', id) as Era
    if (!ERAS.includes(era)) {
      throw new Error(`${id}: era must be pre, singularity, or post.`)
    }
    const expected: Era = record.year < 2045 ? 'pre' : record.year === 2045 ? 'singularity' : 'post'
    if (era !== expected) {
      throw new Error(`${id}: year ${record.year} belongs in "${expected}", not "${era}".`)
    }

    const status = readString(record, 'status', id) as Status
    if (!STATUSES.includes(status)) {
      throw new Error(
        `${id}: status must be one of ${STATUSES.join(', ')}. Received "${status}".`,
      )
    }

    items.push({
      id,
      year: record.year,
      yearLabel: readString(record, 'yearLabel', id),
      era,
      title: readString(record, 'title', id),
      source: readString(record, 'source', id),
      description: readString(record, 'description', id),
      outcome: readString(record, 'outcome', id),
      status,
      milestone: Boolean(record.milestone),
    })
  })

  return items
    .map((prediction, index) => ({ prediction, index }))
    .sort((a, b) => a.prediction.year - b.prediction.year || a.index - b.index)
    .map(({ prediction }) => prediction)
}

export interface Summary {
  total: number
  counts: Record<Status, number>
  judged: number
  accurateRate: number
  directionalRate: number
}

export function summarize(items: Prediction[]): Summary {
  const counts = Object.fromEntries(STATUSES.map((status) => [status, 0])) as Record<Status, number>
  for (const item of items) counts[item.status] += 1
  const judged = items.length - counts.Pending - counts['On Track']
  const directional = counts.Accurate + counts.Partial + counts.Late
  return {
    total: items.length,
    counts,
    judged,
    accurateRate: judged === 0 ? 0 : counts.Accurate / judged,
    directionalRate: judged === 0 ? 0 : directional / judged,
  }
}
