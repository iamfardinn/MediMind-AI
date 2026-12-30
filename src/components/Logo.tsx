const ROWS = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']

/** A heart in halftone dots */
export default function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 24" className={className} fill="currentColor" aria-hidden="true">
      {ROWS.flatMap((row, y) =>
        [...row].map((on, x) => on === '1' && <circle key={`${x}${y}`} cx={2 + x * 4} cy={2 + y * 4} r={1.85 - (x + y) * 0.09} />),
      )}
    </svg>
  )
}
