import { useEffect, useRef } from 'react'
import { ChartNoAxesCombined, Flame, House, Leaf, LogOut, MessageSquareText, Podium, Settings, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { playPop } from '../../utils/sound'

// `topic` picks what Pip or Luna says; `to` also changes the page.
const items = [
  { label: 'Home', topic: 'Home', icon: House, to: '/' },
  { label: 'Leader Board', topic: 'Leaderboard', icon: Podium },
  { label: 'Streaks', topic: 'Streaks', icon: Flame },
  { label: 'Impact Tracker', topic: 'Impact', icon: ChartNoAxesCombined },
  { label: 'Thread', topic: 'Thread', icon: MessageSquareText },
  { label: 'Settings', topic: 'Settings', icon: Settings },
  { label: 'Logout', topic: 'Logout', icon: LogOut },
]

const focusRing = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white'

// Faint nature line drawings on the glass.
function Doodles() {
  return (
    <svg className="pointer-events-none absolute inset-0 -z-1 size-full" aria-hidden="true">
      <defs>
        <pattern id="drawer-doodles" width="180" height="230" patternUnits="userSpaceOnUse">
          <g className="fill-none stroke-white/15" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 52c-2-22 18-30 36-28 0 20-14 32-36 28zm0 0l24-19" />
            <path d="M128 40c8 11 13 17 13 24a13 13 0 01-26 0c0-7 5-13 13-24z" />
            <path d="M92 118v32m-14-24l28 16m0-16l-28 16" />
            <path d="M14 180q14-10 28 0t28 0" />
            <circle cx="140" cy="178" r="8" /><circle cx="128" cy="166" r="3" /><circle cx="137" cy="161" r="3" /><circle cx="147" cy="162" r="3" /><circle cx="154" cy="169" r="3" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#drawer-doodles)" />
    </svg>
  )
}

/** The menu that slides in from the right. */
export default function SideMenu({ onSelect, onClose }) {
  const { pathname } = useLocation()
  const closeButton = useRef(null)

  useEffect(() => closeButton.current.focus(), [])

  return (
    <>
      <div className="fixed inset-0 z-55" onClick={onClose} aria-hidden="true" />
      <aside id="nav-menu" aria-label="Menu" onClick={(event) => event.target.closest('button, a') && playPop()} className="fixed inset-y-0 right-0 z-55 isolate flex w-72 flex-col overflow-y-auto border-l border-white/35 bg-drawer px-4 pt-5 pb-6 font-display shadow-drawer backdrop-blur-[2.25rem] motion-safe:animate-slide-in max-sm:w-full max-sm:border-l-0 max-sm:bg-linear-to-b max-sm:from-leaf-edge max-sm:to-leaf-deep max-sm:px-5">
        <Doodles />
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5 text-white">
            <span className="grid size-9 place-items-center rounded-xl border border-white/40 bg-white/15"><Leaf className="size-5" aria-hidden="true" /></span>
            <span className="text-[1.125rem] font-extrabold">NatureWorlds</span>
          </div>
          <button ref={closeButton} type="button" onClick={onClose} aria-label="Close menu" className={`grid size-9 cursor-pointer place-items-center rounded-xl border border-white/35 bg-white/10 text-white transition hover:bg-white/25 ${focusRing}`}>
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-5 flex flex-col gap-2 max-sm:mt-7 max-sm:gap-3">
          {items.map(({ label, topic, icon: Icon, to }) => {
            const active = to === pathname
            const className = `flex h-13 shrink-0 cursor-pointer items-center gap-3.5 rounded-2xl border px-4.5 text-[0.875rem] font-bold tracking-[.08em] uppercase transition active:translate-y-0.5 last:mt-1 ${focusRing} ${active ? 'border-white bg-white/95 text-leaf-deep shadow-[0_0.25rem_0_rgb(31_42_68/.14)]' : 'border-white/20 bg-white/12 text-white shadow-[0_0.25rem_0_rgb(0_0_0/.1)] hover:bg-white/25'}`
            const content = (
              <>
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {label}
              </>
            )
            return to
              ? <Link key={label} to={to} onClick={() => onSelect(topic)} aria-current={active ? 'page' : undefined} className={className}>{content}</Link>
              : <button key={label} type="button" onClick={() => onSelect(topic)} className={className}>{content}</button>
          })}
        </nav>
      </aside>
    </>
  )
}
