import { memo, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Fox, Owl } from '../components/ui/Mascots'
import Shine from '../components/ui/Shine'
import { playDip, setSound, useSound } from '../utils/sound'

const RUN_MS = 3750
const FONT_WAIT_MS = 11000
const CHEER_MS = 400 // Pip celebrates at the flag
const COVER_MS = 360 // the splash fills the screen
const DRAIN_MS = 750 // the water runs off and shows the landing page

// Progress is also distance: a badge waits every STRIDE percent, and Pip leaps just before it.
const FIRST = 12
const STRIDE = 15
const LEAP_LEAD = 4.2
const badgeAt = (i) => FIRST + i * STRIDE

// The run passes through each world in turn. Props are [emoji, place in the zone 0-1, size in rem].
const zones = [
  { icon: '💧', name: 'Water', ring: 'border-river', sky: 'from-water-sky to-water-haze', ground: 'bg-water-ground border-water-meadow', props: [['⛵', 0.1, 5], ['🦆', 0.42, 2.5], ['🌴', 0.72, 6.5]], who: 'Pip', line: 'Splish, splash! 💦' },
  { icon: '🌳', name: 'Forest', ring: 'border-leaf', sky: 'from-forest-sky to-forest-haze', ground: 'bg-forest-ground border-forest-meadow', props: [['🌲', 0.14, 8], ['🍄', 0.4, 2.75], ['🌳', 0.68, 7.5], ['🦔', 0.92, 2.5]], who: 'Luna', line: 'Hoo! This is my home! 🌲' },
  { icon: '❄️', name: 'Sky & Ice', ring: 'border-owl', sky: 'from-ice-sky to-ice-haze', ground: 'bg-ice-shade border-ice-ground', props: [['⛄', 0.18, 5.5], ['🐧', 0.5, 3.25], ['🏔️', 0.78, 8]], who: 'Pip', line: 'Brrr! So slippery! ⛸️' },
  { icon: '🏔️', name: 'Earth', ring: 'border-clay', sky: 'from-earth-sky to-earth-haze', ground: 'bg-earth-ground border-soil', props: [['🌵', 0.16, 5.5], ['🦎', 0.45, 2.75], ['🌋', 0.76, 8]], who: 'Luna', line: 'Hoo! Mind the rocks! 🪨' },
  { icon: '🌻', name: 'Garden', ring: 'border-rose', sky: 'from-garden-sky to-garden-haze', ground: 'bg-lawn border-garden-meadow', props: [['🌻', 0.12, 6], ['🌷', 0.34, 4], ['🐞', 0.52, 2.25], ['🌻', 0.8, 7]], who: 'Pip', line: 'Mmm, smell the flowers! 🌷' },
  { icon: '🪸', name: 'Coral Reef', ring: 'border-reef', sky: 'from-reef-sky to-reef-tint', ground: 'bg-reef-ground border-shore', props: [['🪸', 0.16, 5.5], ['🐢', 0.46, 3.5], ['🐚', 0.7, 2.5]], who: 'Luna', line: 'Hoo! Almost there! 🐢' },
]

const stars = Array.from({ length: 9 }, (_, i) => {
  const angle = (i / 9) * Math.PI * 2
  return { '--x': `${(Math.cos(angle) * 6.5).toFixed(1)}rem`, '--y': `${(Math.sin(angle) * 6.5).toFixed(1)}rem` }
})

/** One world's ground, scenery and floating badge. `--zone` is the width of a world. */
const Zone = memo(function Zone({ index, caught }) {
  const { icon, ring, ground, props } = zones[index]
  // Badges sit mid-zone, so each ground starts half a stride before its badge.
  const start = badgeAt(index) / STRIDE - 0.5
  const first = index === 0
  const last = index === zones.length - 1
  return (
    <>
      <div className={`absolute top-[70%] bottom-0 border-t-[1.125rem] ${ground} ${first ? '' : 'rounded-tl-[14rem_100%]'}`} style={{ left: first ? '-100vw' : `calc(var(--zone) * ${start} - 8rem)`, width: first || last ? '400vw' : 'calc(var(--zone) * 1.4)' }} />
      {props.map(([emoji, place, size]) => (
        <span key={`${emoji}${place}`} className="absolute bottom-[29.5%] leading-none" style={{ left: `calc(var(--zone) * ${start + place})`, fontSize: `${size}rem` }}>{emoji}</span>
      ))}
      {last && (
        <svg viewBox="0 0 90 130" className="absolute bottom-[29.5%] h-44" style={{ left: `calc(var(--zone) * ${100 / STRIDE} + 5rem)` }}>
          <rect x="4" y="4" width="7" height="126" rx="3.5" className="fill-bark" />
          <g className="origin-[8px_30px] motion-safe:animate-lean">
            <rect x="11" y="8" width="72" height="48" rx="3" className="fill-white" />
            {Array.from({ length: 24 }, (_, i) => (i + Math.floor(i / 6)) % 2 === 0 && <rect key={i} x={11 + (i % 6) * 12} y={8 + Math.floor(i / 6) * 12} width="12" height="12" className="fill-ink" />)}
          </g>
        </svg>
      )}
      <span className="absolute bottom-[calc(30%+10.5rem)] -translate-x-1/2 motion-reduce:hidden" style={{ left: `calc(var(--zone) * ${badgeAt(index) / STRIDE})` }}>
        <span className="block motion-safe:animate-bob motion-safe:[animation-duration:1.4s]">
          <span className={`grid size-18 place-items-center rounded-full border-6 bg-white text-[2.25rem] shadow-[0_0.5rem_1.25rem_rgb(31_42_68/.25)] transition duration-300 ${ring} ${caught ? 'scale-150 opacity-0' : ''}`}>{icon}</span>
        </span>
      </span>
    </>
  )
})

function Cloud({ className }) {
  return (
    <svg viewBox="0 0 100 66" className={`absolute fill-white/85 motion-safe:animate-drift ${className}`}>
      <ellipse cx="50" cy="48" rx="44" ry="17" />
      <circle cx="26" cy="36" r="19" />
      <circle cx="58" cy="25" r="26" />
      <circle cx="83" cy="42" r="17" />
    </svg>
  )
}

function Bubble({ who, line }) {
  return (
    <span key={line} className={`absolute bottom-full left-1/2 mb-2 rounded-2xl bg-white px-4 py-2 font-bubble text-[1.0625rem] font-extrabold whitespace-nowrap shadow-[0_0.5rem_1.25rem_rgb(31_42_68/.2)] motion-safe:animate-pop ${who === 'Pip' ? 'origin-bottom-left -translate-x-8 text-clay-deep' : 'origin-bottom -translate-x-1/3 text-owl-deep sm:-translate-x-2/3'}`}>{line}</span>
  )
}

const blobs = Array.from({ length: 13 }, (_, i) => {
  const angle = (i / 13) * Math.PI * 2
  const reach = 58 + ((i * 7) % 4) * 8
  return { cx: Math.cos(angle) * reach, cy: Math.sin(angle) * reach, r: 13 + ((i * 5) % 3) * 5 }
})
const drops = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2
  const reach = 16 + ((i * 7) % 5) * 5
  return { size: `${1.25 + (i % 4) * 0.6}rem`, '--x': `${(Math.cos(angle) * reach).toFixed(1)}rem`, '--y': `${(Math.sin(angle) * reach).toFixed(1)}rem` }
})

// Bursts out from Pip until the screen is all water, then runs off the bottom.
function Splash({ draining }) {
  if (draining) {
    return ['fill-river-light bg-river-light', 'fill-river bg-river motion-safe:[animation-duration:.65s]'].map((color) => (
      <div key={color} className={`absolute inset-0 motion-safe:animate-drain motion-reduce:hidden ${color}`} aria-hidden="true">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute bottom-[calc(100%-1px)] h-28 w-full fill-inherit">
          <path d="M0 120V60C80 0 170 0 250 60S400 110 480 50 640 10 720 65 880 115 960 55 1130 5 1200 60V120z" />
        </svg>
      </div>
    ))
  }
  return (
    <div className="absolute bottom-[38%] left-[42%] grid place-items-center motion-reduce:hidden" aria-hidden="true">
      {['fill-river-light', 'fill-river motion-safe:[animation-delay:.08s]'].map((color) => (
        <svg key={color} viewBox="-100 -100 200 200" className={`col-start-1 row-start-1 m-[-30vmax] size-[60vmax] animate-splat ${color}`}>
          <circle r="64" />
          {blobs.map((blob) => <circle key={blob.cx} {...blob} />)}
        </svg>
      ))}
      {drops.map(({ size, ...style }, i) => <span key={i} className="col-start-1 row-start-1 animate-burst rounded-full bg-river-tint" style={{ ...style, width: size, height: size }} />)}
    </div>
  )
}

/**
 * Full-screen opening: Pip and Luna race through the six worlds and collect a badge from each.
 * Tapping makes Pip jump and switches sound on (browsers need a tap before audio).
 * At the finish a splash covers the screen: onEnter(withSound) runs while it hides the swap, onDone when it has drained.
 */
export default function LoadingPage({ onEnter, onDone }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState('run') // run, cover, drain
  const [taps, setTaps] = useState(0)
  const { on: soundOn } = useSound()
  const dialog = useRef(null)

  const ready = progress >= 100
  const caught = zones.filter((_, i) => progress >= badgeAt(i)).length
  const leaps = zones.filter((_, i) => progress >= badgeAt(i) - LEAP_LEAD).length + (ready ? 1 : 0)
  const zone = Math.min(zones.length - 1, Math.max(0, Math.floor((progress - FIRST) / STRIDE + 0.5)))
  const talk = ready ? { who: 'Pip', line: 'We did it! High five! 🎉' } : progress < 6 ? { who: 'Pip', line: 'Race you, Luna! 🏁' } : zones[zone]

  useEffect(() => {
    let frame
    let fontsReady = false
    const start = performance.now()
    document.fonts.ready.then(() => { fontsReady = true })
    const tick = (now) => {
      const elapsed = Math.max(0, now - start)
      // The finish line waits for the fonts, so the page never flashes unstyled text.
      const limit = fontsReady || elapsed > FONT_WAIT_MS ? 100 : 96
      const value = Math.min(limit, (elapsed / RUN_MS) * 100)
      setProgress(value)
      if (value < 100) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  // Each badge rings a higher note.
  useEffect(() => {
  }, [caught])

  // The page underneath cannot be scrolled or focused until the visitor enters.
  useEffect(() => {
    if (phase === 'drain') return
    const root = document.getElementById('root')
    const { style } = document.documentElement
    root.inert = true
    style.overflow = 'hidden'
    dialog.current.focus()
    return () => {
      root.inert = false
      style.overflow = ''
    }
  }, [phase])

  const splash = () => {
    if (phase !== 'run') return
    setPhase('cover')
  }
  // Effects below read the newest callbacks without restarting their timers.
  const latest = useRef(null)
  useEffect(() => {
    latest.current = { splash, open: () => onEnter(soundOn), onDone }
  })
  useEffect(() => {
    if (!ready) return
    const timer = setTimeout(() => latest.current.splash(), CHEER_MS)
    return () => clearTimeout(timer)
  }, [ready])
  useEffect(() => {
    if (phase === 'run') return
    const timer = setTimeout(() => {
      if (phase === 'drain') return latest.current.onDone()
      setPhase('drain')
      latest.current.open()
    }, phase === 'cover' ? COVER_MS : DRAIN_MS)
    return () => clearTimeout(timer)
  }, [phase])
  const jump = () => {
    setSound(true)
    playDip(taps % 6)
    setTaps((count) => count + 1)
  }
  const jumpOnTap = ({ target }) => {
    if (phase === 'run' && !target.closest('button')) jump()
  }
  const jumpOnSpace = (event) => {
    if (phase !== 'run' || event.key !== ' ' || event.repeat || event.target.closest('button')) return
    event.preventDefault()
    jump()
  }

  const distance = progress / STRIDE
  const slide = (speed) => ({ transform: `translateX(calc(var(--zone) * ${-distance * speed}))` })

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="NatureWorlds is loading"
      tabIndex={-1}
      onClick={jumpOnTap}
      onKeyDown={jumpOnSpace}
      className={`fixed inset-0 z-100 cursor-pointer touch-manipulation overflow-hidden font-body text-ink outline-none select-none [--zone:min(36rem,125vw)] ${phase === 'drain' ? 'pointer-events-none' : 'bg-water-sky'}`}
    >
      {phase !== 'drain' && <>
      <div aria-hidden="true">
        {zones.map(({ name, sky }, i) => <div key={name} className={`absolute inset-0 bg-linear-to-b transition-opacity duration-700 ${sky} ${i <= zone ? 'opacity-100' : 'opacity-0'}`} />)}

        <div className="absolute top-[18%] right-[8%] size-[clamp(6rem,13vw,11rem)] sm:top-[7%]"><div className="absolute -inset-3/4 rounded-full bg-radial from-white via-cream/60 via-35% to-transparent to-70% motion-safe:animate-glow" /></div>
        <svg viewBox="-80 -80 160 160" className="absolute top-[18%] right-[8%] sm:top-[7%] size-[clamp(6rem,13vw,11rem)]">
          <g className="fill-gold motion-safe:animate-[spin_30s_linear_infinite]">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => <rect key={angle} x="50" y="-6" width="24" height="12" rx="6" transform={`rotate(${angle})`} />)}
          </g>
          <circle r="44" className="fill-sunny" />
          <g className="fill-cocoa"><circle cx="-15" cy="-5" r="5" /><circle cx="15" cy="-5" r="5" /></g>
          <path d="M-15 12q15 14 30 0" className="fill-none stroke-cocoa" strokeWidth="5" strokeLinecap="round" />
        </svg>

        {/* Far things slide slower than the ground, which gives the run its depth. */}
        <div className="absolute inset-0 motion-reduce:transform-none!" style={slide(0.12)}>
          <Cloud className="top-[9%] left-[4%] w-36" />
          <Cloud className="top-[30%] left-[52%] w-28" />
          <Cloud className="top-[14%] left-[96%] w-40" />
          <Cloud className="top-[27%] left-[140%] w-32" />
        </div>
        <svg className="absolute top-[calc(70%-9rem)] left-0 h-44 w-[calc(100vw+var(--zone)*3)] motion-reduce:transform-none!" style={slide(0.4)}>
          <defs>
            <pattern id="far-hills" width="560" height="180" patternUnits="userSpaceOnUse">
              <path d="M0 110C70 20 150 10 230 80 300 10 400 0 470 70 505 95 535 118 560 110V180H0z" className="fill-white/45" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#far-hills)" />
        </svg>

        <div className="absolute inset-y-0 left-[42%] motion-reduce:transform-none!" style={slide(1)}>
          {zones.map(({ name }, i) => <Zone key={name} index={i} caught={i < caught} />)}
        </div>

        <div className="absolute bottom-[calc(30%+5.5rem)] left-[calc(42%-5.5rem)] w-24 -translate-x-1/2">
          {talk.who === 'Luna' && <Bubble {...talk} />}
          <div className="motion-safe:animate-bob motion-safe:[animation-duration:.7s]">
            <svg viewBox="797 382 150 164" className="w-full -rotate-6 overflow-visible"><Owl talking={talk.who === 'Luna'} /></svg>
          </div>
        </div>

        <div className="absolute bottom-[29%] left-[42%] w-31 -translate-x-1/2">
          <div key={`${leaps}-${taps}`} className={leaps + taps ? 'motion-safe:animate-leap' : ''}>
            {talk.who === 'Pip' && <Bubble {...talk} />}
            <div className={ready ? '' : 'motion-safe:animate-run'}>
              <svg viewBox="558 332 190 202" className="w-full overflow-visible"><Fox running={!ready} talking={talk.who === 'Pip'} /></svg>
            </div>
          </div>
          {caught > 0 && (
            <span key={caught} className="absolute -top-12 left-1/2 grid place-items-center motion-reduce:hidden">
              {stars.map((style, i) => <span key={i} className="col-start-1 row-start-1 animate-burst text-2xl" style={style}>⭐</span>)}
            </span>
          )}
        </div>
      </div>

      <div className="absolute inset-x-4 top-[max(5rem,11%)] text-center">
        <h1 className="font-display text-[clamp(2rem,6vw,3.75rem)] leading-none font-extrabold text-white [-webkit-text-stroke:.16em_var(--color-leaf-deep)] [paint-order:stroke_fill]">{ready ? 'All six worlds found!' : 'Catch the six worlds!'}</h1>
      </div>

      <div className="absolute inset-x-4 bottom-[max(1.5rem,7%)] mx-auto flex h-30 max-w-160 flex-col items-center justify-center rounded-4xl border-2 border-white bg-white/90 px-4 sm:px-6 shadow-[0_0.375rem_0_rgb(31_42_68/.12)]">
        <div className="h-5 w-full rounded-full bg-sand" role="progressbar" aria-label="Loading" aria-valuenow={Math.floor(progress)} aria-valuemin={0} aria-valuemax={100}>
          <div className="relative isolate h-full rounded-full bg-linear-to-r from-leaf to-gold" style={{ width: `${progress}%` }}><Shine /></div>
        </div>
        <p className="mt-4 text-center text-[1.0625rem] leading-6 font-bold text-ink-soft">{ready ? 'Here we go! 💦' : soundOn ? '👆 Tap to make Pip jump!' : '👆 Tap to jump, with sound!'}</p>
      </div>

      
      </>}
      {phase !== 'run' && <Splash draining={phase === 'drain'} />}
    </div>,
    document.body,
  )
}
