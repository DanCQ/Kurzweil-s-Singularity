import { readFileSync } from 'node:fs'

const STATUSES = ['Accurate', 'Partial', 'Late', 'Inaccurate', 'Pending', 'On Track']
const data = JSON.parse(readFileSync(new URL('../public/data/predictions.json', import.meta.url), 'utf8'))

if (!Array.isArray(data)) {
  throw new Error('predictions.json must be an array')
}
if (data.length < 40 || data.length > 70) {
  throw new Error(`Expected 40–70 predictions, found ${data.length}`)
}

const ids = new Set()
let previousYear = -Infinity
for (const [index, prediction] of data.entries()) {
  for (const key of ['id', 'yearLabel', 'era', 'title', 'source', 'description', 'outcome', 'status']) {
    if (typeof prediction[key] !== 'string' || prediction[key].trim() === '') {
      throw new Error(`Entry ${index} missing ${key}`)
    }
  }
  if (!Number.isInteger(prediction.year)) throw new Error(`${prediction.id} year`)
  if (prediction.year < previousYear) throw new Error(`${prediction.id} is out of year order`)
  previousYear = prediction.year
  if (ids.has(prediction.id)) throw new Error(`Duplicate ${prediction.id}`)
  ids.add(prediction.id)
  if (!STATUSES.includes(prediction.status)) throw new Error(`${prediction.id} status ${prediction.status}`)
  const expected = prediction.year < 2045 ? 'pre' : prediction.year === 2045 ? 'singularity' : 'post'
  if (prediction.era !== expected) throw new Error(`${prediction.id} era should be ${expected}`)
  if (typeof prediction.milestone !== 'boolean') throw new Error(`${prediction.id} milestone`)
  if (prediction.description.length < 80 || prediction.outcome.length < 80) {
    throw new Error(`${prediction.id} description or outcome is too thin`)
  }
}

const required = [
  'chess-1998',
  'wireless-net-2009',
  'cloud-home-2009',
  'self-driving-2019',
  'turing-test-2029',
  'agi-2029',
  'lev-2029',
  'nanobots-2030s',
  'brain-cloud-2030s',
  'singularity-2045',
  'intelligence-scale-2045',
  'rebuilt-bodies-2055',
  'universe-2100',
]
for (const id of required) {
  if (!ids.has(id)) throw new Error(`Missing required milestone ${id}`)
}

console.log(`Validated ${data.length} predictions.`)
