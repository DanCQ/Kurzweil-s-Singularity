import type { Summary } from '../data/parse.ts'

function percent(value: number) {
  return `${Math.round(value * 100)}%`
}

export function AccuracyPanel({ summary }: { summary: Summary }) {
  return (
    <section className="panel accuracy" aria-labelledby="accuracy-title">
      <p className="eyebrow" id="accuracy-title">
        How accurate was he?
      </p>
      <p className="accuracy-lead">
        Two different scores are in circulation, and they do not measure the same thing.
      </p>
      <dl className="score-grid">
        <div>
          <dt>His own tally</dt>
          <dd>86%</dd>
          <p>
            In <cite>How My Predictions Are Faring</cite> (October 2010) he scored 147 predictions
            for 2009 from <cite>The Age of Spiritual Machines</cite>. He counted 115 entirely
            correct and 12 “essentially correct” — 127 of 147 — plus 17 partially correct and 3
            wrong. A miss of a few years still counted as essentially correct. The predictions had
            been specified by decade.
          </p>
        </div>
        <div>
          <dt>Stricter outside readings</dt>
          <dd>40–55%</dd>
          <p>
            Independent assessments of the specific, dated claims land nearer 40 to 55 percent
            fully accurate. A larger share, about 70 percent, is described as directionally right:
            the technology arrived, but later, narrower, or only in part. Those ranges are an
            approximate synthesis of outside scorecards, not a figure he endorses and not one
            official audit.
          </p>
        </div>
      </dl>
      <p className="accuracy-set">
        This page is a third number, on purpose. Of the {summary.judged} entries here whose dates
        have already passed, {summary.counts.Accurate} are scored Accurate (
        {percent(summary.accurateRate)}). Counting Partial and Late as directionally right raises
        that to {percent(summary.directionalRate)}. Pending and On Track are left out of both
        rates. The set leans toward predictions people still argue about, including the misses, so
        it is not a re-score of all 147.
      </p>
    </section>
  )
}
