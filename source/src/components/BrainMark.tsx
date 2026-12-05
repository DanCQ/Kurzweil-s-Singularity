export function BrainMark() {
  return (
    <svg className="brain" viewBox="0 0 120 96" aria-hidden="true">
      <defs>
        <linearGradient id="lobe" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7ef6ff" />
          <stop offset="55%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#ff77d8" />
        </linearGradient>
        <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g fill="none" stroke="url(#lobe)" strokeWidth="1.7" filter="url(#soft)" strokeLinecap="round">
        <path d="M58 14c-12 1-22 8-26 18-9 2-16 10-16 20 0 12 9 21 20 24 1 8 8 16 18 16" />
        <path d="M62 14c12 1 22 8 26 18 9 2 16 10 16 20 0 12-9 21-20 24-1 8-8 16-18 16" />
        <path d="M40 30c6 2 8 8 4 12" />
        <path d="M34 44c8 1 12 6 8 12" />
        <path d="M80 30c-6 2-8 8-4 12" />
        <path d="M86 44c-8 1-12 6-8 12" />
        <path d="M60 18v48" strokeDasharray="2 3" opacity="0.8" />
        <path d="M46 78c6 6 22 6 28 0" />
        <path d="M18 36c-8-2-12 6-8 12" />
        <path d="M102 36c8-2 12 6 8 12" />
      </g>
      {[
        [32, 32],
        [46, 26],
        [60, 22],
        [74, 26],
        [88, 32],
        [28, 48],
        [46, 46],
        [60, 42],
        [74, 46],
        [92, 48],
        [40, 64],
        [60, 66],
        [80, 64],
        [60, 80],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" fill="#e8fbff" stroke="none" />
      ))}
    </svg>
  )
}
