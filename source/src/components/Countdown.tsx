import { useEffect, useState } from 'react'

const TARGET = Date.UTC(2045, 0, 1, 0, 0, 0)
const START = Date.UTC(1990, 0, 1)

interface Parts {
  years: number
  months: number
  days: number
  hours: number
  minutes: number
  seconds: number
  past: boolean
}

function diff(nowMs: number): Parts {
  if (nowMs >= TARGET) {
    return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, past: true }
  }
  const now = new Date(nowMs)
  const target = new Date(TARGET)
  let years = target.getUTCFullYear() - now.getUTCFullYear()
  let months = target.getUTCMonth() - now.getUTCMonth()
  let days = target.getUTCDate() - now.getUTCDate()
  let hours = target.getUTCHours() - now.getUTCHours()
  let minutes = target.getUTCMinutes() - now.getUTCMinutes()
  let seconds = target.getUTCSeconds() - now.getUTCSeconds()

  if (seconds < 0) {
    seconds += 60
    minutes -= 1
  }
  if (minutes < 0) {
    minutes += 60
    hours -= 1
  }
  if (hours < 0) {
    hours += 24
    days -= 1
  }
  if (days < 0) {
    const previous = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), 0))
    days += previous.getUTCDate()
    months -= 1
  }
  if (months < 0) {
    months += 12
    years -= 1
  }

  return { years, months, days, hours, minutes, seconds, past: false }
}

function pad(value: number) {
  return value.toString().padStart(2, '0')
}

export function Countdown() {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const parts = diff(now)
  const progress = Math.min(100, Math.max(0, ((now - START) / (TARGET - START)) * 100))
  const spoken = parts.past
    ? '1 January 2045 has passed.'
    : `${parts.years} years, ${parts.months} months, and ${parts.days} days until 1 January 2045, Coordinated Universal Time.`

  return (
    <section className="panel countdown" aria-labelledby="countdown-title">
      <p className="eyebrow" id="countdown-title">
        Countdown to the Singularity
      </p>
      <p className="panel-kicker">1 January 2045, 00:00 UTC</p>
      {parts.past ? (
        <p className="countdown-done">The target year has begun.</p>
      ) : (
        <>
          <div className="digits" aria-hidden="true">
            <Digit value={String(parts.years)} label="years" />
            <Digit value={String(parts.months)} label="months" />
            <Digit value={String(parts.days)} label="days" />
            <Digit value={`${pad(parts.hours)}:${pad(parts.minutes)}:${pad(parts.seconds)}`} label="h:m:s" />
          </div>
          <p className="sr-only" aria-live="polite">
            {spoken}
          </p>
        </>
      )}
      <div className="track" aria-hidden="true">
        <div className="track-fill" style={{ width: `${progress}%` }} />
        <span className="track-now" style={{ left: `${progress}%` }} />
      </div>
      <p className="track-caption">
        <span>1990</span>
        <span>You are here · {Math.round(progress)}%</span>
        <span>2045</span>
      </p>
    </section>
  )
}

function Digit({ value, label }: { value: string; label: string }) {
  return (
    <div className="digit">
      <span className="digit-value">{value}</span>
      <span className="digit-label">{label}</span>
    </div>
  )
}
