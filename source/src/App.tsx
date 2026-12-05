import { useEffect, useMemo, useState } from 'react'
import { AccuracyPanel } from './components/AccuracyPanel.tsx'
import { BrainMark } from './components/BrainMark.tsx'
import { Countdown } from './components/Countdown.tsx'
import { NeuralField } from './components/NeuralField.tsx'
import { Sources } from './components/Sources.tsx'
import { Timeline } from './components/Timeline.tsx'
import { Button } from './components/ui/button.tsx'
import { Input } from './components/ui/input.tsx'
import { parsePredictions, summarize } from './data/parse.ts'
import { ERA_META, ERAS, STATUSES, STATUS_HELP, type Era, type Prediction, type Status } from './data/types.ts'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; items: Prediction[] }

export default function App() {
  const [load, setLoad] = useState<LoadState>({ kind: 'loading' })
  const [query, setQuery] = useState('')
  const [statuses, setStatuses] = useState<Status[]>([])
  const [eras, setEras] = useState<Era[]>([])
  const [open, setOpen] = useState<Set<string>>(() => new Set())
  const [offline, setOffline] = useState(() => !navigator.onLine)
  const [install, setInstall] = useState<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault()
      setInstall(event as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadRecord() {
      setLoad({ kind: 'loading' })
      try {
        const response = await fetch('./data/predictions.json')
        if (!response.ok) throw new Error(`The record returned HTTP ${response.status}.`)
        const json: unknown = await response.json()
        const items = parsePredictions(json)
        if (!cancelled) setLoad({ kind: 'ready', items })
      } catch (error) {
        const message = error instanceof Error ? error.message : 'The predictions file could not be read.'
        if (!cancelled) setLoad({ kind: 'error', message })
      }
    }
    void loadRecord()
    return () => {
      cancelled = true
    }
  }, [])

  const items = useMemo(() => (load.kind === 'ready' ? load.items : []), [load])
  const summary = useMemo(() => summarize(items), [items])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return items.filter((item) => {
      if (statuses.length > 0 && !statuses.includes(item.status)) return false
      if (eras.length > 0 && !eras.includes(item.era)) return false
      if (!needle) return true
      const haystack = [item.title, item.source, item.description, item.outcome, item.yearLabel, item.status, item.id]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [eras, items, query, statuses])

  function toggleStatus(status: Status) {
    setStatuses((current) =>
      current.includes(status) ? current.filter((item) => item !== status) : [...current, status],
    )
  }

  function toggleEra(era: Era) {
    setEras((current) => (current.includes(era) ? current.filter((item) => item !== era) : [...current, era]))
  }

  function toggleCard(id: string) {
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function setAll(expanded: boolean) {
    setOpen(expanded ? new Set(visible.map((item) => item.id)) : new Set())
  }

  async function reload() {
    setLoad({ kind: 'loading' })
    try {
      const response = await fetch('./data/predictions.json', { cache: 'no-cache' })
      if (!response.ok) throw new Error(`The record returned HTTP ${response.status}.`)
      const json: unknown = await response.json()
      setLoad({ kind: 'ready', items: parsePredictions(json) })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The predictions file could not be read.'
      setLoad({ kind: 'error', message })
    }
  }

  return (
    <>
      <NeuralField />
      <a className="skip" href="#timeline">
        Skip to timeline
      </a>
      <div className="scrim" aria-hidden="true" />
      <div className="page mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:gap-6 sm:px-6 sm:py-8 lg:px-8">
        <header className="masthead">
          <BrainMark />
          <div>
            <p className="eyebrow">Prediction observatory · record through December 2026</p>
            <h1>
              Kurzweil
              <span> Singularity</span>
            </h1>
            <p className="deck">
              What Ray Kurzweil said would happen, the year he said it, and what the world actually
              did — from the chess match through the 2045 merger, and the scenarios he puts after it.
            </p>
          </div>
        </header>

        {offline ? (
          <p className="offline" role="status">
            You are offline. After the first successful load, the cached timeline stays readable.
          </p>
        ) : null}

        {load.kind === 'loading' ? <Loading /> : null}
        {load.kind === 'error' ? <ErrorState message={load.message} onRetry={() => void reload()} /> : null}

        {load.kind === 'ready' ? (
          <>
            <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
              <Countdown />
              <AccuracyPanel summary={summary} />
            </div>

            <div className="statbar" role="group" aria-label="Counts by status. Activate a count to filter.">
              {STATUSES.map((status) => {
                const pressed = statuses.includes(status)
                return (
                  <button
                    key={status}
                    type="button"
                    className={`stat stat-${status.toLowerCase().replace(/\s+/g, '-')}`}
                    aria-pressed={pressed}
                    onClick={() => toggleStatus(status)}
                  >
                    <span className="stat-count">{summary.counts[status]}</span>
                    <span className="stat-label">{status}</span>
                  </button>
                )
              })}
            </div>

            <section className="filters" aria-labelledby="filter-title">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full sm:max-w-md">
                  <label htmlFor="search" id="filter-title" className="field-label">
                    Search predictions
                  </label>
                  <Input
                    id="search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Chess, Turing, nanobots, 2045…"
                    autoComplete="off"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setAll(true)}>
                    Expand shown
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setAll(false)}>
                    Collapse
                  </Button>
                  {install ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        void install.prompt()
                        setInstall(null)
                      }}
                    >
                      Install app
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="filter-row" role="group" aria-label="Filter by era">
                {ERAS.map((era) => (
                  <Button
                    key={era}
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-pressed={eras.includes(era)}
                    onClick={() => toggleEra(era)}
                  >
                    {ERA_META[era].title}
                  </Button>
                ))}
              </div>

              <ul className="legend">
                {STATUSES.map((status) => (
                  <li key={status}>
                    <span className={`badge badge-${status.toLowerCase().replace(/\s+/g, '-')}`}>{status}</span>
                    {STATUS_HELP[status]}
                  </li>
                ))}
              </ul>

              <p className="result-count" aria-live="polite">
                Showing {visible.length} of {items.length} predictions
                {statuses.length === 0 && eras.length === 0 && query.trim() === ''
                  ? '. All statuses and eras are included.'
                  : '.'}
              </p>
            </section>

            <Timeline items={visible} open={open} onToggle={toggleCard} />
            <Sources />
          </>
        ) : null}

        <footer className="colophon">
          <p>
            An independent reading of the public record. Not affiliated with Ray Kurzweil. Install
            it from the browser menu: Add to Home screen, or Install app. It then opens full screen,
            without the browser chrome, and keeps working offline.
          </p>
        </footer>
      </div>
    </>
  )
}

function Loading() {
  return (
    <section className="panel" role="status" aria-live="polite">
      <p className="eyebrow">Loading</p>
      <h2>Opening the record</h2>
      <p>Fetching the prediction file. The first load needs a network. After that, the copy is cached.</p>
      <div className="skeletons" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </section>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section className="panel error-panel" role="alert">
      <p className="eyebrow">Could not read the record</p>
      <h2>The timeline did not load</h2>
      <p>{message}</p>
      <p>
        If you are offline and this device has never opened the app while online, reconnect once.
        A broken edit in <code>predictions.json</code> also lands here; the message above names the
        field.
      </p>
      <Button type="button" onClick={onRetry}>
        Try again
      </Button>
    </section>
  )
}
