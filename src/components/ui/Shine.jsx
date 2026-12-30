/**
 * Candy gloss with a streak of light that sweeps across now and then.
 * Put it first inside a `relative isolate` element: it sits above the background and below the text.
 */
export default function Shine({ delay = 0 }) {
  return (
    <span className="pointer-events-none absolute inset-0 -z-1 overflow-hidden rounded-[inherit]" aria-hidden="true">
      <span className="absolute inset-x-[2%] top-[6%] h-[46%] rounded-[inherit] bg-linear-to-b from-white/55 to-white/5" />
      <span className="absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/65 to-transparent motion-safe:animate-sweep motion-reduce:hidden" style={{ animationDelay: `${delay}s` }} />
    </span>
  )
}
