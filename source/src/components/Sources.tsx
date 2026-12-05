const BOOKS = [
  {
    title: 'The Age of Intelligent Machines',
    year: '1990',
    note: 'The chess forecast, and the early claim that continuous speech recognition would become a practical interface.',
  },
  {
    title: 'The Age of Spiritual Machines',
    year: '1999',
    note: 'Dated chapters for 2009, 2019, 2029, and 2099. Most of the scored cards on this timeline come from the first two of those chapters.',
  },
  {
    title: 'The Singularity Is Near',
    year: '2005',
    note: 'The 2045 date, the hardware schedule for brain-level machines, nanobots, and the epochs that run out to a waking universe.',
  },
  {
    title: 'How My Predictions Are Faring',
    year: '2010',
    note: 'His October 2010 self-score of the 2009 list: 86 percent correct or essentially correct. The essay also states the Long Now bet with Mitch Kapor.',
  },
  {
    title: 'The Singularity Is Nearer',
    year: '2024',
    note: 'The year 2029 for a Turing-test pass and for AGI, longevity escape velocity around 2029, nanotechnology in the 2030s, and 2045 again. He also restated these in interviews and talks around the book.',
  },
]

export function Sources() {
  return (
    <section className="sources" id="sources" aria-labelledby="sources-title">
      <p className="eyebrow">Sources</p>
      <h2 id="sources-title">Where the claims come from</h2>
      <p className="sources-intro">
        Wording on the cards is a paraphrase, not a quotation of the books. Outcome years are
        limited to events that are part of the public record. Where a 2025 or 2026 detail is not
        settled in that record, the card stops at the last well-documented point and says so.
      </p>
      <ul className="source-list">
        {BOOKS.map((book) => (
          <li key={book.title}>
            <h3>
              {book.title} <span>({book.year})</span>
            </h3>
            <p>{book.note}</p>
          </li>
        ))}
      </ul>
      <div className="source-note">
        <h3>Outside assessments</h3>
        <p>
          The 40–55 percent and roughly 70 percent figures in the accuracy panel are approximate
          independent assessments of his specific predictions: stricter readers, working through
          the dated sentences, have consistently scored fewer of them fully right than his 2010
          self-assessment, while still finding most of them pointed in the right direction. This
          page does not treat any one of those scorecards as definitive, and it does not invent a
          citation for a single combined percentage. The status on each card is this reading of
          the claim against the record, using the six labels defined above.
        </p>
      </div>
      <p className="source-foot">
        Outcomes and statuses live in <code>data/predictions.json</code> in the built site, and in{' '}
        <code>public/data/predictions.json</code> in the source. See the README to change one.
      </p>
    </section>
  )
}
