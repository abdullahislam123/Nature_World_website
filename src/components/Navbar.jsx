import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { playDip, playPop, say, setSound } from '../utils/sound'
import NavMessage from './ui/NavMessage'
import Shine from './ui/Shine'
import SideMenu from './ui/SideMenu'
import SoundToggle from './ui/SoundToggle'

// Give an item a `to` once its page and route exist; until then it shows as "coming soon".
const links = [
  { label: 'Worlds', icon: '🌍', to: '/worlds' },
  { label: 'Leaderboard', icon: '🏆' },
  { label: 'Streaks', icon: '🔥' },
  { label: 'Impact', icon: '🌱' },
  { label: 'Thread', icon: '💬' },
]

// Sample data from the Figma design; replace with real user data later.
const player = { name: 'Abdullah', id: '#NW-8492', level: 4, xp: 340, xpGoal: 500, gems: 120, streak: 5 }

// What Pip or Luna says when a link is pressed.
const speeches = {
  Worlds: ['Pip', "Let's explore! Pick a world and start a quest! 🌍"],
  Leaderboard: ['Luna', 'Hoo! The leaderboard is coming soon. Earn XP now to climb it! 🏆'],
  Streaks: ['Pip', `You are on a ${player.streak}-day streak! Play a quest today to keep the fire going! 🔥`],
  Impact: ['Luna', "Hoo! Soon you'll see how your learning helps nature 🌱"],
  Thread: ['Pip', "The explorers' chat is coming soon. Get your stories ready! 💬"],
  Home: ['Pip', 'Home sweet home! Pick a world whenever you are ready. 🏡'],
  Settings: ['Luna', 'Hoo! Settings are coming soon. Then you can make this place yours ⚙️'],
  Logout: ['Pip', 'Leaving already? Logout is coming soon, so you can stay and play! 👋'],
}

const focusRing = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink'

// A soft dip when the mouse reaches something, a pop on a press. Silent while sound is off.
const dipOnArrival = ({ target, relatedTarget, pointerType, currentTarget }) => {
  if (pointerType !== 'mouse') return
  const item = target.closest('[data-dip], button')
  if (!item || item.contains(relatedTarget)) return
  playDip([...currentTarget.querySelectorAll('[data-dip], button')].indexOf(item))
}
const popOnPress = ({ target }) => {
  if (target.closest('button, a')) playPop()
}

// A smiling sprout: two leaves on a round green face.
function Sprout() {
  return (
    <svg viewBox="0 0 48 48" className="size-11 shrink-0 overflow-visible max-sm:size-9 motion-safe:group-hover:animate-jiggle" aria-hidden="true">
      <g className="stroke-leaf-deep" strokeWidth="2" strokeLinejoin="round">
        <path d="M24 16C22 6 14 1 5 3c1 9 9 14 19 13z" className="fill-leaf" />
        <path d="M24 16C25 7 33 3 42 6c-2 8-9 12-18 10z" className="fill-meadow" />
        <circle cx="24" cy="30" r="16" className="fill-leaf" />
      </g>
      <ellipse cx="19" cy="21.5" rx="7" ry="3.5" transform="rotate(-18 19 21.5)" className="fill-white/50" />
      <g className="origin-[24px_29px] fill-ink motion-safe:animate-blink">
        <ellipse cx="18" cy="29" rx="2.6" ry="3.4" />
        <ellipse cx="30" cy="29" rx="2.6" ry="3.4" />
        <circle cx="19" cy="27.7" r="1" className="fill-white" />
        <circle cx="31" cy="27.7" r="1" className="fill-white" />
      </g>
      <circle cx="13.5" cy="34" r="2.6" className="fill-blossom/80" />
      <circle cx="34.5" cy="34" r="2.6" className="fill-blossom/80" />
      <path d="M19.5 34.5q4.5 5.5 9 0z" className="fill-white stroke-ink" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

function Logo({ onNavigate }) {
  const candy = '[paint-order:stroke_fill] [-webkit-text-stroke-width:.2em]'
  return (
    <Link data-dip to="/" onClick={onNavigate} aria-label="NatureWorlds home" className={`group flex items-center gap-2.5 rounded-xl ${focusRing}`}>
      <Sprout />
      <span className="font-display md:max-[53rem]:hidden text-[1.5rem] max-sm:text-[1.1875rem] max-[22.5rem]:text-[1.0625rem]! leading-none font-extrabold tracking-[.02em] drop-shadow-[0_0.125rem_0_rgb(31_42_68/.15)] motion-safe:group-hover:animate-jelly" aria-hidden="true">
        <span className={`text-meadow [-webkit-text-stroke-color:var(--color-leaf-deep)] ${candy}`}>Nature</span>
        <span className={`text-candy-orange [-webkit-text-stroke-color:var(--color-candy-orange-edge)] ${candy}`}>Worlds</span>
      </span>
    </Link>
  )
}

// An item's icon peeks out from above on hover.
function NavItem({ label, icon, to, onSelect }) {
  const { pathname } = useLocation()
  // The design shows Worlds as active on the home page too.
  const active = to && (pathname === to || (to === '/worlds' && pathname === '/'))
  const className = `group relative isolate flex h-11 items-center gap-2 rounded-2xl px-3.5 font-display text-[1.0625rem] font-bold whitespace-nowrap transition motion-safe:hover:animate-jelly ${active ? 'bg-leaf text-white shadow-[0_0.25rem_0_var(--color-leaf-edge)]' : 'text-ink-mid hover:bg-leaf-tint hover:text-leaf-deep'}`
  const content = (
    <>
      {active && <Shine />}
      <span className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 translate-y-5 scale-0 text-xl transition duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover:translate-y-0 group-hover:scale-100" aria-hidden="true">{icon}</span>
      {label}
    </>
  )
  const select = () => onSelect(label)
  if (!to) return <button type="button" onClick={select} className={`${className} cursor-pointer ${focusRing}`}>{content}</button>
  return <Link data-dip to={to} onClick={select} aria-current={active ? 'page' : undefined} className={`${className} ${focusRing}`}>{content}</Link>
}

function CopyId({ onNote }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async (click) => {
    const event = { currentTarget: click.currentTarget }
    try {
      await navigator.clipboard.writeText(player.id)
      setCopied(true)
      onNote(event, `ID ${player.id} copied! 📋`)
    } catch {
      onNote(event, 'Could not copy. Please write your ID down.')
    }
  }

  const Icon = copied ? Check : Copy
  return (
    <button type="button" onClick={copy} aria-label={copied ? 'ID copied' : `Copy ID ${player.id}`} className={`flex h-[1.4063rem] cursor-pointer items-center gap-[0.3125rem] rounded-md border border-sand bg-white/80 px-[0.375rem] text-[0.6875rem] font-semibold whitespace-nowrap text-ink-dim ${focusRing}`}>
      {player.id}
      <Icon className="size-[0.6875rem] text-ink-muted" aria-hidden="true" />
    </button>
  )
}

function PlayerCard({ onNote }) {
  const chip = 'relative flex h-[1.625rem] items-center justify-center gap-[0.125rem] rounded-full border border-sand bg-white/80 font-display text-[0.75rem] font-bold'
  return (
    <div className="hidden h-12 w-[22.5rem] items-center rounded-[1.125rem] border border-white/80 bg-white/55 pl-[0.375rem] md:flex">
      <button type="button" onClick={(event) => onNote(event, `That's you, ${player.name} the explorer! 🦊`)} aria-label="Your avatar" className="cursor-pointer mb-[0.0625rem] grid size-[2.25rem] shrink-0 place-items-center rounded-full border-[0.1563rem] border-leaf bg-white text-[1.0625rem] shadow-[0_0.1875rem_0_var(--color-leaf-edge)]" >🦊</button>
      {/* Fixed width as in the design: the XP label runs on underneath the gems chip. */}
      <div className="ml-[0.875rem] w-[9.5rem] shrink-0">
        <div className="flex items-center gap-[0.375rem]">
          <span className="pt-0.5 font-display text-[0.875rem] leading-[1.3125rem] font-bold">{player.name}</span>
          <CopyId onNote={onNote} />
        </div>
        <div className="mt-[0.125rem] flex items-center gap-2">
          <span className="shrink-0 rounded-md bg-leaf/12 px-[0.3937rem] font-display text-[0.6875rem] leading-[1.0625rem] font-extrabold text-leaf-deep">LVL {player.level}</span>
          <div className="h-1.5 w-[6rem] shrink-0 overflow-hidden rounded-full bg-xp-track" role="progressbar" aria-label="XP" aria-valuenow={player.xp} aria-valuemin={0} aria-valuemax={player.xpGoal}>
            <div className="h-full rounded-full bg-leaf shadow-[inset_0_0.125rem_0_rgb(255_255_255/.35)]" style={{ width: `${(player.xp / player.xpGoal) * 100}%` }} />
          </div>
          <span className="text-[0.6875rem] font-semibold whitespace-nowrap text-ink-faint">{player.xp} / {player.xpGoal} XP</span>
        </div>
      </div>
      <span className="ml-[0.875rem] h-[1.625rem] w-px shrink-0 bg-sand" />
      <button type="button" onClick={(event) => onNote(event, `${player.gems} gems! Finish quests to collect more 🌿`)} aria-label={`${player.gems} gems`} className={`${chip} ml-[0.625rem] w-[3.2875rem] cursor-pointer`}><span className="w-[0.9375rem] text-[0.6875rem]" aria-hidden="true">🌿</span>{player.gems}</button>
      <button type="button" onClick={(event) => onNote(event, `${player.streak} days in a row. Keep it up! 🔥`)} aria-label={`${player.streak}-day streak`} className={`${chip} ml-2 w-[2.975rem] cursor-pointer`}><span className="w-[0.9375rem] text-[0.6875rem]" aria-hidden="true">🔥</span>{player.streak}d</button>
    </div>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Once the page scrolls, the floating bar docks against the top edge and stays there.
  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 8)
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])
  const [note, setNote] = useState(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    if (!note) return
    const timer = setTimeout(() => setNote(null), note.who ? 6000 : 2500)
    return () => clearTimeout(timer)
  }, [note])

  const close = () => setOpen(false)
  // A link: a character says it and it shows in a speech box. The click also switches sound on.
  const speak = (label) => {
    const [who, text] = speeches[label]
    close()
    setNote({ id: Date.now(), who, text })
    setSound(true)
    say([[who, text]])
  }
  // Any other button: just a short message under it.
  const showNote = ({ currentTarget }, text) => {
    const header = currentTarget.closest('header').getBoundingClientRect()
    close()
    setNote({ id: Date.now(), text, right: Math.max(0, header.right - currentTarget.getBoundingClientRect().right) })
  }

  return (
    <>
    <header onPointerOver={dipOnArrival} onClick={popOnPress} data-scrolled={scrolled} className="transition-all duration-300 data-[scrolled=true]:inset-x-0 data-[scrolled=true]:top-0 data-[scrolled=true]:max-w-none data-[scrolled=true]:rounded-t-none data-[scrolled=true]:border-t-0 data-[scrolled=true]:bg-white fixed inset-x-3 top-4 z-50 mx-auto flex h-[4.75rem] max-w-[87rem] items-center justify-between rounded-[1.75rem] border-2 border-white bg-white/85 pr-3 pl-4 font-body text-ink shadow-[0_0.375rem_0_rgb(31_42_68/.08),var(--shadow-nav)] backdrop-blur-xl sm:inset-x-6 max-sm:inset-x-0 max-sm:top-0 max-sm:h-16 max-sm:rounded-t-none max-sm:rounded-b-3xl max-sm:border-t-0 max-sm:bg-white max-sm:pr-2.5 max-sm:pl-3">
      <Logo onNavigate={close} />

      <nav className="hidden gap-1 xl:flex" aria-label="Main">
        {links.map((link) => <NavItem key={link.label} {...link} onSelect={speak} />)}
      </nav>

      <div className="flex items-center gap-3">
        <PlayerCard onNote={showNote} />
        <SoundToggle className="max-sm:size-11" />
        <button type="button" onClick={() => { setNote(null); setOpen(!open) }} aria-expanded={open} aria-controls="nav-menu" aria-label="Menu" className={`grid size-[3.25rem] max-sm:size-11 max-sm:rounded-2xl cursor-pointer place-items-center rounded-[1.125rem] bg-leaf shadow-[0_0.25rem_0_var(--color-leaf-edge)] transition hover:brightness-105 ${focusRing}`}>
          <svg viewBox="0 0 28 24" className="h-6 w-7 -translate-x-[0.1437rem] stroke-white" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
            <path d="M12 3h14M2 12h24M12 21h14" />
          </svg>
        </button>
      </div>

      {note && !open && <NavMessage key={note.id} {...note} />}
    </header>
    {open && <SideMenu onSelect={speak} onClose={() => { close(); document.querySelector('[aria-controls=nav-menu]').focus() }} />}
    </>
  )
}
