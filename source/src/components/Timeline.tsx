import { ERA_META, type Era, type Prediction } from '../data/types.ts'

interface TimelineProps {
  items: Prediction[]
  open: ReadonlySet<string>
  onToggle: (id: string) => void
}

export function Timeline({ items, open, onToggle }: TimelineProps) {
  const eras: Era[] = ['pre', 'singularity', 'post']
  const groups = eras
    .map((era) => ({ era, meta: ERA_META[era], items: items.filter((item) => item.era === era) }))
    .filter((group) => group.items.length > 0)

  if (groups.length === 0) {
    return (
      <p className="empty" role="status">
        No predictions match that search. Try a year, a book title, or a word from an outcome such
        as Deep Blue, Waymo, or nanobot.
      </p>
    )
  }

  return (
    <div className="timeline" id="timeline">
      {groups.map((group) => (
        <section key={group.era} className={`era era-${group.era}`} aria-labelledby={`era-${group.era}`}>
          <header className="era-head">
            <p className="eyebrow">{group.meta.range}</p>
            <h2 id={`era-${group.era}`}>{group.meta.title}</h2>
            <p>{group.meta.lede}</p>
          </header>
          <ol className="era-list">
            {group.items.map((item) => {
              const expanded = open.has(item.id)
              const panelId = `${item.id}-panel`
              return (
                <li key={item.id} id={item.id} className="card-wrap">
                  <article className={`card status-${slug(item.status)}`} data-status={item.status}>
                    <h3>
                      <button
                        type="button"
                        className="card-toggle"
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        onClick={() => onToggle(item.id)}
                      >
                        <span className="card-year">{item.yearLabel}</span>
                        <span className={`badge badge-${slug(item.status)}`}>{item.status}</span>
                        {item.milestone ? <span className="milestone">Milestone</span> : null}
                        <span className="card-title">{item.title}</span>
                        <span className="card-source">{item.source}</span>
                        <span className="chevron" aria-hidden="true">
                          {expanded ? '−' : '+'}
                        </span>
                      </button>
                    </h3>
                    {expanded ? (
                      <div className="card-body" id={panelId}>
                        <div>
                          <h4>What was predicted</h4>
                          <p>{item.description}</p>
                        </div>
                        <div>
                          <h4>What happened</h4>
                          <p>{item.outcome}</p>
                        </div>
                      </div>
                    ) : null}
                  </article>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}

function slug(status: string) {
  return status.toLowerCase().replace(/\s+/g, '-')
}
