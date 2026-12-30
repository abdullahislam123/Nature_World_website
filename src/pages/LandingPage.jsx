import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Fox, Owl } from '../components/ui/Mascots'
import Shine from '../components/ui/Shine'
import Tree from '../components/ui/Trees'
import { Solid, VolumeDefs } from '../components/ui/Volume'
import { playDip, hush, playPop, say, setSound, setSoundscape, soundUnlessMuted, useSound } from '../utils/sound'
import LoadingPage from './LoadingPage'

// Sample data from the Figma design; replace with real user data later.
const player = {
  name: 'Abdullah',
  rank: 'Forest Ranger',
  level: 4,
  questsDone: 4,
  questsTotal: 17,
  gems: 120,
  streak: 5,
}

const worlds = [
  { name: 'Default', icon: '🌿' },
  { name: 'Water', icon: '💧' },
  { name: 'Forest', icon: '🌳' },
  { name: 'Sky & Ice', icon: '❄️' },
  { name: 'Earth', icon: '🏔️' },
  { name: 'Garden', icon: '🌻' },
  { name: 'Coral Reef', icon: '🪸' },
]

function Flower({ x, y, petal }) {
  return (
    <g className="motion-safe:animate-bob" style={{ animationDelay: `${-x / 70}s` }}>
      <circle cx={x} cy={y} r="8" className={petal} />
      <circle cx={x} cy={y} r="3.4" className="fill-gold" />
    </g>
  )
}

// Hides a piece of the scene until the page opens, then pops it up from the ground.
function Pop({ at, open, children }) {
  return <g className={`origin-bottom transform-fill ${open ? 'motion-safe:animate-enter' : 'opacity-0'}`} style={{ animationDelay: `${at}s` }}>{children}</g>
}

const sparkles = [[505, 175, 7], [560, 330, 9], [655, 160, 8], [735, 95, 10], [770, 270, 8], [845, 330, 11], [880, 235, 7], [930, 40, 9], [560, 470, 7], [765, 505, 9], [700, 560, 7]]

function Sparkles() {
  return sparkles.map(([x, y, r], i) => (
    <g key={i} transform={`translate(${x} ${y}) scale(${r / 10})`} className="motion-reduce:hidden">
      <path d="M0-12Q1.5-1.5 12 0 1.5 1.5 0 12-1.5 1.5-12 0-1.5-1.5 0-12z" className={`motion-safe:animate-sparkle ${i % 3 ? 'fill-white' : 'fill-sunny'}`} style={{ animationDelay: `${i * -0.53}s` }} />
    </g>
  ))
}

// Drawn on the design's own grid. Sky and hills run past the viewBox so wide screens stay filled.
// Where the hero's trees stand, far ones first, and which kind grows there in each world.
const trees = [
  { at: 0.9, x: 735, y: 392, r: 24, trunkBottom: 436, crown: 'fill-pine' },
  { at: 1.0, x: 505, y: 452, r: 24, trunkBottom: 498, crown: 'fill-canopy' },
  { at: 1.1, x: 587.6, y: 481.6, r: 34, trunkBottom: 545, crown: 'fill-pine' },
  { at: 1.2, x: 785.6, y: 391.4, r: 40, trunkBottom: 461.6, crown: 'fill-canopy' },
  { at: 1.3, x: 960, y: 442.4, r: 38, trunkBottom: 508.5, crown: 'fill-canopy' },
  { at: 1.35, x: 1068, y: 488, r: 33, trunkBottom: 548, crown: 'fill-pine' },
]
const treeKinds = {
  Default: ['pine', 'birch', 'pine', 'oak', 'oak', 'birch'],
  Water: ['willow', 'palm', 'willow', 'palm', 'willow', 'palm'],
  Forest: ['pine', 'pine', 'oak', 'pine', 'oak', 'pine'],
  'Sky & Ice': ['snowPine', 'snowPine', 'snowPine', 'snowPine', 'snowPine', 'snowPine'],
  Earth: ['acacia', 'cactus', 'cactus', 'acacia', 'acacia', 'cactus'],
  Garden: ['tulips', 'roses', 'daisies', 'sunflower', 'sunflower', 'tulips'],
  'Coral Reef': ['kelp', 'coral', 'coral', 'kelp', 'coral', 'kelp'],
}

const SPEECH_DELAY = 1200 // ms: the new world gets a moment to appear first

function Scene({ hops, speaker, world, open }) {
  // --px and --py follow the pointer (-1 to 1); far layers slide a little for depth.
  const layer = 'transition-transform duration-500 ease-out'
  return (
    <svg viewBox="0 0 965 602" style={atmospheres[world].scene} className="absolute inset-0 size-full overflow-visible [&_:is(path,circle,ellipse,rect)]:transition-[fill] [&_:is(path,circle,ellipse,rect)]:duration-1000 [&_stop]:transition-[stop-color] [&_stop]:duration-1000" aria-hidden="true">
      <defs>
        <linearGradient id="hero-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="452">
          <stop offset="0" className="[stop-color:var(--color-sky-top)]" />
          <stop offset=".33" className="[stop-color:var(--color-sky-mid)]" />
          <stop offset=".77" className="[stop-color:var(--color-sky-low)]" />
          <stop offset="1" className="[stop-color:var(--color-sky-base)]" />
        </linearGradient>
        <radialGradient id="sun-glow">
          <stop offset="0" stopColor="white" stopOpacity=".95" />
          <stop offset=".45" className="[stop-color:var(--color-sunny)]" stopOpacity=".45" />
          <stop offset="1" className="[stop-color:var(--color-sunny)]" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="550" y2="0">
          <stop offset="0" stopColor="white" stopOpacity=".94" />
          <stop offset=".55" stopColor="white" stopOpacity=".69" />
          <stop offset=".87" stopColor="white" stopOpacity=".19" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      <VolumeDefs id="hero" />

      <rect x="-2000" y="-400" width="5000" height="1010" fill="url(#hero-sky)" />

      <g className={`${layer} transform-[translate(calc(var(--px,0)*-14px),calc(var(--py,0)*-8px))]`}>
      <Pop at={0.4} open={open}>
      <circle cx="1004" cy="120" r="210" fill="url(#sun-glow)" className="origin-[1004px_120px] motion-safe:animate-glow" />
      <g transform="translate(0 1.4)">
      <g className="fill-sun-edge">
        <g className="origin-[1004px_119px] motion-safe:animate-[spin_40s_linear_infinite]">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <rect key={angle} x="889" y="110.5" width="31" height="17" rx="8.5" transform={`rotate(${angle} 1004 119)`} />
          ))}
        </g>
        <circle cx="1004" cy="119" r="74" />
      </g>
      <circle cx="1004" cy="119" r="65.5" className="fill-sun" />
      <circle cx="966" cy="135" r="8" className="fill-sun-cheek" />
      <circle cx="1042" cy="135" r="8" className="fill-sun-cheek" />
      <circle cx="984" cy="115" r="5" className="fill-ink" />
      <circle cx="1024" cy="115" r="5" className="fill-ink" />
      <path d="M990 134q14 14 28 0" className="fill-none stroke-ink" strokeWidth="4" strokeLinecap="round" />
      </g>

      </Pop>

      <g className="fill-cloud motion-safe:animate-drift">
        <Pop at={0.5} open={open}>
        <ellipse cx="600" cy="116" rx="63" ry="25" />
        <circle cx="575" cy="103.5" r="27" />
        <circle cx="616.5" cy="91.5" r="35" />
        <circle cx="649.5" cy="109.5" r="21" />
        </Pop>
        <Pop at={0.65} open={open}>
        <g className="fill-cloud-mid">
          <ellipse cx="438.5" cy="224.4" rx="39.5" ry="18" />
          <circle cx="422.3" cy="219.5" r="16.6" />
          <circle cx="447.3" cy="212.8" r="22.6" />
          <circle cx="467.3" cy="223.3" r="13.2" />
        </g>
        </Pop>
        <Pop at={0.8} open={open}>
        <g className="fill-cloud-low">
          <circle cx="820.5" cy="187.4" r="26" />
          <ellipse cx="820.5" cy="203" rx="45" ry="15" />
        </g>
        </Pop>
      </g>

      </g>

      <g className={`${layer} transform-[translateX(calc(var(--px,0)*-7px))]`}>
      <Pop at={0.65} open={open}>
      <Solid fill="hero-fall"><path d="M669 219L508 439h322z" className="fill-peak" /></Solid>
      <path d="M669 219L830 439H699z" className="fill-black/12" />
      <path d="M669 219l-69 220h99z" className="fill-peak-shade" />
      <path d="M669 219L508 439h40z M669 219l-40 220h22z" className="fill-white/25" />
      <Solid fill="hero-round"><path d="M669 219l-28 38 14-6 14 14 12-14 16 6z" className="fill-snow" /></Solid>
      </Pop>
      <Pop at={0.8} open={open}>
      <Solid fill="hero-fall"><path d="M926 195L739 439h374z" className="fill-peak-near" /></Solid>
      <path d="M926 195l187 244H959z" className="fill-black/15" />
      <path d="M926 195l-94 244h127z" className="fill-peak-near-shade" />
      <path d="M926 195L739 439h46z M926 195l-52 244h26z" className="fill-white/25" />
      <Solid fill="hero-round"><path d="M926 195l-33 43 15-10 15.5 20.5 14.5-19.7 19.5 13.2z" className="fill-snow" /></Solid>
      </Pop>
      </g>

      <Solid fill="hero-fall"><path d="M-2000 487H0q215-22 437 4.4C502 452 590 419 693 420 783 420 868 450 968 468 1268 523 1668 527 3000 527v84H-2000z" className="fill-meadow" /></Solid>
      <path d="M437 491C502 452 590 419 693 420 783 420 868 450 968 468 1268 523 1668 527 3000 527" className="fill-none stroke-white/45" strokeWidth="6" strokeLinecap="round" />
      <path d="M848 532c32-22 64-32 82-54 6-8 12-13 20-16l42 9c-17 20-32 34-80 69z" className="fill-river" />
      <g className="fill-river-light motion-safe:animate-twinkle">
        <rect x="898" y="508" width="30" height="12" rx="6" transform="rotate(-30 913 514)" />
        <rect x="931" y="480" width="30" height="12" rx="6" transform="rotate(-55 946 486)" />
        <rect x="869" y="527" width="22" height="12" rx="6" transform="rotate(-20 880 533)" />
      </g>
      {trees.map(({ at, ...tree }, i) => (
        // The key holds the kind, so a new world's trees grow in afresh.
        <Pop key={`${i}-${treeKinds[world][i]}`} at={at} open={open}><Tree kind={treeKinds[world][i]} {...tree} /></Pop>
      ))}
      <path d="M0 560C200 540 400 540 560 532 660 521 800 514 965 539 1265 577 1765 578 3000 578" className="fill-none stroke-black/10" strokeWidth="14" />
      <Solid fill="hero-fall"><path d="M-2000 553H0C200 545 400 547 560 539 660 528.5 800 521 965 546 1265 584 1765 585 3000 585v140H-2000z" className="fill-leaf" /></Solid>
      <path d="M0 553C200 545 400 547 560 539 660 528.5 800 521 965 546 1265 584 1765 585 3000 585" className="fill-none stroke-white/45" strokeWidth="5" strokeLinecap="round" />

      <Pop at={1.4} open={open}><Flower x={535} y={564} petal="fill-petal" /></Pop>
      <Pop at={1.5} open={open}><Flower x={623} y={585} petal="fill-white" /></Pop>
      <Pop at={1.6} open={open}><Flower x={832} y={564.5} petal="fill-owl" /></Pop>
      <Pop at={1.7} open={open}><Flower x={925} y={578} petal="fill-petal" /></Pop>
      <Sparkles />
      <g className="origin-[669px_527px] scale-[.85] wide:-translate-x-9.5 wide:scale-[1.05]"><Pop at={1.3} open={open}><Fox hops={hops.Pip} talking={speaker === 'Pip'} /></Pop></g>
      {/* Wide screens: Luna sits higher, on a branch of the far tree. */}
      <g className="hidden wide:block">
        <Pop at={1.4} open={open}>
          <path d="M838 428q100-14 250 10" className="fill-none stroke-bark" strokeWidth="13" strokeLinecap="round" />
          <ellipse cx="848" cy="415" rx="17" ry="8" transform="rotate(-28 848 415)" className="fill-canopy" />
          <ellipse cx="1052" cy="449" rx="17" ry="8" transform="rotate(30 1052 449)" className="fill-canopy" />
        </Pop>
      </g>
      <g className="origin-[851px_537px] scale-[.85] wide:translate-x-18 wide:-translate-y-25.5"><Pop at={1.5} open={open}><Owl hops={hops.Luna} talking={speaker === 'Luna'} /></Pop></g>

      <rect x="-2000" y="-400" width="5000" height="1200" fill="url(#hero-fade)" />
    </svg>
  )
}

// The words pop in one after another, roughly at speaking pace.
function SpeechBubble({ name, nameColor, className, tail, talking, open, at, children }) {
  return (
    <div style={{ animationDelay: `${at}s` }} className={`origin-bottom ${open ? 'motion-safe:animate-pop' : 'opacity-0'} absolute w-[19.9%] rounded-2xl bg-white px-2.5 py-2 shadow-[0_0.375rem_0_rgb(31_42_68/.08),0_1.125rem_2rem_-0.125rem_rgb(20_20_20/.55)] sm:px-4 sm:py-3 xl:rounded-[1.25rem] xl:px-[1.1687rem] xl:pt-[0.9688rem] xl:pb-[0.9063rem] ${className}`}>
      <p className={`font-display text-[0.625rem] leading-4 font-extrabold tracking-[.12em] uppercase xl:text-[0.8rem] xl:leading-5 ${nameColor}`}>
        {name}
        {talking && (
          <span className="ml-2 inline-flex h-3 items-center gap-0.5" aria-hidden="true">
            {[0, 1, 2, 3].map((bar) => <span key={bar} className="h-full w-0.75 rounded-full bg-current motion-safe:animate-talk" style={{ animationDelay: `${bar * -0.09}s` }} />)}
          </span>
        )}
      </p>
      <p className="font-bubble text-xs leading-[1.35] font-bold text-ink sm:text-sm xl:mt-[0.1125rem] xl:text-[1.0625rem] xl:leading-[1.475rem]">
        {children.split(' ').map((word, i) => <span key={i} className={`inline-block whitespace-pre ${open ? 'motion-safe:animate-pop' : ''}`} style={{ animationDelay: `${at + 0.3 + i * 0.13}s` }}>{`${word} `}</span>)}
      </p>
      <span className={`absolute -bottom-1.5 size-4 -translate-x-1/2 rotate-45 rounded-[0.1875rem] bg-white shadow-[0.25rem_0.25rem_0_rgb(31_42_68/.14)] xl:size-5.25 ${tail}`} />
    </div>
  )
}

function ProgressCard({ open }) {
  const percent = Math.round((player.questsDone / player.questsTotal) * 100)
  return (
    <div className="flex w-full max-w-[34.4688rem] items-center gap-3.5 rounded-[1.25rem] border-2 border-white bg-white/75 px-4 py-2.5 shadow-[0_0.25rem_0_rgb(31_42_68/.08)] xl:h-24">
      <div className="grid size-14.5 shrink-0 place-items-center rounded-[1.0625rem] border-3 border-leaf bg-leaf-tint text-[1.75rem] shadow-[0_0.3125rem_0_var(--color-leaf-edge)]" aria-hidden="true">🌲</div>
      <div className="-mt-0.5 min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5">
          <p className="font-display text-[1.125rem] leading-6 font-extrabold text-ink">{player.rank}</p>
          <span className="relative isolate rounded-full bg-leaf px-3 py-[0.2188rem] font-display text-xs leading-4 font-extrabold text-white shadow-[0_0.1563rem_0_var(--color-leaf-edge)]"><Shine delay={2} />LVL {player.level}</span>
          <p className="ml-auto pt-0.5 font-display text-[0.875rem] leading-5 font-extrabold text-leaf-deep">
            {percent}% ({player.questsDone}/{player.questsTotal} Quests)
          </p>
        </div>
        <div className="mt-1.75 h-[0.8375rem] rounded-full bg-sand p-[0.1688rem]" role="progressbar" aria-label="Quest progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className={`relative isolate h-full rounded-full bg-leaf shadow-[inset_0_0.1875rem_0_rgb(255_255_255/.35)] ${open ? 'motion-safe:animate-fill' : ''}`} style={{ width: `${percent}%` }}><Shine delay={1} /></div>
        </div>
        <ul className="mt-1.75 flex flex-wrap gap-x-4.25 text-[0.875rem] leading-5 font-bold text-ink-faint">
          <li><span className="inline-block w-[1.0875rem] text-[0.8125rem]" aria-hidden="true">⭐</span>{player.questsDone}/{player.questsTotal} quests</li>
          <li><span className="inline-block w-[1.0875rem] text-[0.8125rem]" aria-hidden="true">🌿</span>{player.gems} gems</li>
          <li><span className="inline-block w-[1.0875rem] text-[0.8125rem]" aria-hidden="true">🔥</span>{player.streak}-day streak</li>
        </ul>
      </div>
    </div>
  )
}

// The Figma card data; replace with real quest progress later.
const worldCards = [
  {
    name: 'Water World', icon: '💧', topic: 'Rivers, Rain & Ocean Cycles', done: 2, total: 3, guide: 'Pip', Scene: WaterScene,
    text: 'Discover how rivers, rain clouds, and oceans keep our planet hydrated and alive.',
    sky: 'from-water-sky to-water-haze', fill: 'bg-river', ring: 'shadow-[0_0_0_0.1875rem_var(--color-river),0_0.25rem_0_0.1875rem_var(--color-river-edge)]',
    button: 'bg-river shadow-[0_0.25rem_0_var(--color-river-edge)]', chip: 'bg-river-tint text-river-deep', accent: 'text-river-deep',
  },
  {
    name: 'Forest World', icon: '🌳', topic: 'Ancient Trees & Woodland Life', done: 1, total: 2, guide: 'Luna', Scene: ForestScene,
    text: 'Step beneath towering canopies to learn how trees breathe, grow, and shelter wildlife.',
    sky: 'from-forest-sky to-forest-haze', fill: 'bg-leaf', ring: 'shadow-[0_0_0_0.1875rem_var(--color-leaf),0_0.25rem_0_0.1875rem_var(--color-canopy)]',
    button: 'bg-leaf shadow-[0_0.25rem_0_var(--color-canopy)]', chip: 'bg-leaf-wash text-leaf-deep', accent: 'text-leaf-deep',
  },
  {
    name: 'Sky & Ice World', icon: '❄️', topic: 'Clouds, Ice Crystals & Weather', done: 0, total: 3, Scene: SkyScene,
    text: 'Understand floating cloud shapes, icy snowflakes, rainbows, and crisp high-altitude weather.',
    sky: 'from-ice-sky to-ice-haze', fill: 'bg-owl', ring: 'shadow-[0_0_0_0.1875rem_var(--color-owl),0_0.25rem_0_0.1875rem_var(--color-owl-wing)]',
    button: 'bg-owl shadow-[0_0.25rem_0_var(--color-owl-wing)]', chip: 'bg-owl-tint text-owl-deep', accent: 'text-owl-deep',
  },
  {
    name: 'Earth World', icon: '🏔️', topic: 'Mountains, Soil & Minerals', done: 1, total: 3, guide: 'Pip', Scene: EarthScene,
    text: 'Explore towering mountain ranges, rich garden soil, and fascinating natural minerals.',
    sky: 'from-earth-sky to-earth-haze', fill: 'bg-clay', ring: 'shadow-[0_0_0_0.1875rem_var(--color-clay),0_0.25rem_0_0.1875rem_var(--color-clay-edge)]',
    button: 'bg-clay shadow-[0_0.25rem_0_var(--color-clay-edge)]', chip: 'bg-clay-tint text-clay-deep', accent: 'text-clay-deep',
  },
  {
    name: 'Garden World', icon: '🌻', topic: 'Bees, Flowers & Pollination', done: 0, total: 3, Scene: GardenScene,
    text: 'Follow busy honeybees, butterflies, and blooming flowers to see how seeds grow.',
    sky: 'from-garden-sky to-garden-haze', fill: 'bg-rose', ring: 'shadow-[0_0_0_0.1875rem_var(--color-rose),0_0.25rem_0_0.1875rem_var(--color-rose-edge)]',
    button: 'bg-rose shadow-[0_0.25rem_0_var(--color-rose-edge)]', chip: 'bg-rose-tint text-rose-deep', accent: 'text-rose-deep',
  },
  {
    name: 'Ocean Reef World', icon: '🪸', topic: 'Coral Cities & Marine Life', done: 0, total: 3, Scene: ReefScene,
    text: 'Dive into vibrant coral gardens to meet sea turtles, octopuses, and reef fish.',
    sky: 'from-reef-sky to-reef', fill: 'bg-reef', ring: 'shadow-[0_0_0_0.1875rem_var(--color-reef),0_0.25rem_0_0.1875rem_var(--color-reef-edge)]',
    button: 'bg-reef shadow-[0_0.25rem_0_var(--color-reef-edge)]', chip: 'bg-reef-tint text-reef-deep', accent: 'text-reef-deep',
  },
]

// The card scenes below are drawn at twice the card's size, on the grid "32 31 754 320".
function CardSun({ x, y, r }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 40})`}>
      <g className="motion-safe:animate-[spin_30s_linear_infinite]">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <rect key={angle} x="47" y="-5.5" width="21" height="11" rx="5.5" transform={`rotate(${angle})`} className="fill-gold" />
      ))}
      </g>
      <circle r="41" className="fill-gold" />
      <circle r="36" className="fill-sunny" />
      <circle cx="-20" cy="8" r="5" className="fill-blush" />
      <circle cx="21" cy="8" r="5" className="fill-blush" />
      <ellipse cx="-12" cy="-5" rx="3.5" ry="5.5" className="fill-cocoa" />
      <ellipse cx="12" cy="-5" rx="3.5" ry="5.5" className="fill-cocoa" />
      <path d="M-13 9q13 13 26 0" className="fill-none stroke-cocoa" strokeWidth="4" strokeLinecap="round" />
    </g>
  )
}

function CardCloud({ x, y, w, className = 'fill-white' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${w / 100})`} className={className}>
      <g className="motion-safe:animate-drift">
      <ellipse cx="50" cy="48" rx="44" ry="17" />
      <circle cx="26" cy="36" r="19" />
      <circle cx="58" cy="25" r="26" />
      <circle cx="83" cy="42" r="17" />
      </g>
    </g>
  )
}

function Fish({ x, y, scale = 1, flip = false, body, fin }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g className="motion-safe:animate-swim" style={{ animationDelay: `${-x / 100}s` }}>
      <path d="M-51-16l24 17-24 16zM-4-14q12-15 20-1z" className={fin} />
      <path d="M-31 0C-15-24 24-26 31 0 24 25-15 24-31 0z" className={body} />
      <circle cx="15" cy="-4" r="7.5" className="fill-white" />
      <circle cx="16" cy="-4" r="4" className="fill-ink" />
      </g>
    </g>
  )
}

function WaterScene() {
  return (
    <>
      <CardCloud x={133} y={63} w={108} />
      <CardCloud x={379} y={49} w={85} className="fill-white opacity-85" />
      <CardSun x={654} y={110} r={40} />
      <path d="M32 211C52 204 74 200 95 200 140 200 170 222 215 222S300 200 345 200 435 222 480 222 550 200 595 200 685 222 730 222C750 222 770 218 786 212V371H32z" className="fill-river-light motion-safe:animate-bob" />
      <path d="M32 241C58 234 84 230 110 230 160 230 195 253 245 253S325 230 375 230 460 253 510 253 580 230 630 230 700 253 750 253C764 253 776 250 786 246V371H32z" className="fill-river motion-safe:animate-bob motion-safe:[animation-delay:-1.4s]" />
      <path d="M32 290C66 284 100 281 135 281 225 281 290 300 380 300S520 281 610 281C670 281 730 286 786 293V371H32z" className="fill-river-edge motion-safe:animate-bob motion-safe:[animation-delay:-2.6s]" />
      <g className="fill-none stroke-white motion-safe:animate-bob motion-safe:[animation-delay:-1.4s]" strokeLinecap="round">
        <path d="M66 227q16-9 31 0M503 257q16-9 31 0" strokeWidth="5" />
        <circle cx="307" cy="249" r="8" strokeWidth="4" />
        <circle cx="322" cy="227" r="5.5" strokeWidth="3" />
      </g>
      <Fish x={260} y={279} body="fill-clay" fin="fill-clay-hot" />
    </>
  )
}

function ForestScene() {
  return (
    <>
      <CardSun x={149} y={102} r={35} />
      <CardCloud x={456} y={58} w={102} />
      <path d="M32 265C120 235 230 218 350 238S560 285 640 285 750 262 786 249V351H32z" className="fill-meadow" />
      <Tree x={108} y={242} r={38} trunkBottom={300} crown="fill-canopy" />
      <Tree x={240} y={205} r={47} trunkBottom={295} crown="fill-pine" shine="fill-canopy" />
      <Tree x={598} y={216} r={43.5} trunkBottom={290} crown="fill-canopy" />
      <Tree x={711} y={246} r={36} trunkBottom={300} crown="fill-pine" shine="fill-canopy" />
      <path d="M32 295C150 278 280 276 400 288S600 325 786 314V351H32z" className="fill-leaf" />
      <rect x="230" y="270" width="19" height="25" rx="3" className="fill-bark" />
      <rect x="401.5" y="284" width="19" height="37" rx="7" className="fill-cream" />
      <path d="M380 295q10-23 31-23t32 23z" className="fill-coral" />
      <circle cx="400" cy="279.5" r="6" className="fill-white" />
      <circle cx="422.5" cy="276" r="4.5" className="fill-white" />
      <Flower x={315} y={325} petal="fill-white" />
      <Flower x={526} y={332} petal="fill-blossom" />
    </>
  )
}

function SkyScene() {
  return (
    <>
      {[[108, 105], [239, 76], [503, 87], [710, 144]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y - 11}v22m-10-16.5 20 11m0-11-20 11`} style={{ transformOrigin: `${x}px ${y}px` }} className="fill-none stroke-white motion-safe:animate-[spin_9s_linear_infinite]" strokeWidth="4" strokeLinecap="round" />
      ))}
      <g className="fill-none" strokeWidth="13.7">
        {['stroke-reef-red', 'stroke-clay', 'stroke-gold', 'stroke-leaf', 'stroke-river', 'stroke-owl'].map((color, i) => (
          <circle key={color} cx="371" cy="351" r={226.4 - i * 13.2} pathLength="1" strokeDasharray="1" transform="rotate(180 371 351)" className={`${color} motion-safe:group-hover:animate-paint`} />
        ))}
      </g>
      <CardCloud x={100} y={224} w={135} />
      <path d="M598 186L428 351h340z" className="fill-white" />
      <path d="M598 186l-76 165h113z" className="fill-ice-shade" />
      <path d="M598 186l-33 32 20-6 13 15 11-15 20 6z" className="fill-ice" />
    </>
  )
}

function EarthScene() {
  const puff = 'origin-center [transform-box:fill-box] motion-safe:animate-puff'
  return (
    <>
      <CardCloud x={102} y={72} w={90} />
      <CardSun x={669} y={106} r={36} />
      <path d="M277 140L98 322h358z" className="fill-clay" />
      <path d="M277 140l-77 180h126z" className="fill-clay-edge" />
      <path d="M277 140l-36 35 23-7 13 18 14-18 22 9z" className="fill-white" />
      <path d="M513 197L390 316h330L598 205z" className="fill-volcano" />
      <path d="M513 197l85 8-18 30-53-4z" className="fill-crater" />
      <circle cx="537" cy="170" r="19" className={`fill-smoke-dark ${puff}`} />
      <circle cx="598" cy="121" r="17" className={`fill-smoke-dark motion-safe:[animation-delay:-2.6s] ${puff}`} />
      <circle cx="564" cy="147" r="25" className={`fill-smoke motion-safe:[animation-delay:-1.3s] ${puff}`} />
      <path d="M32 325Q400 295 786 325v26H32z" className="fill-soil" />
      <path d="M184 287l18 26-18 23-18-23z" className="fill-owl motion-safe:animate-twinkle" />
      <path d="M184 287l18 26h-36z" className="fill-lilac" />
      <path d="M653 318h33l-17 22z" className="fill-river-edge" />
    </>
  )
}

function GardenFlower({ x, y, r, petal, stem, leaf }) {
  return (
    <g className="motion-safe:animate-lean" style={{ transformOrigin: `${stem[0]}px ${stem[1]}px`, animationDelay: `${-x / 110}s` }}>
      <path d={`M${x} ${y}Q${stem[0] - 1} ${(y + stem[1]) / 2} ${stem[0]} ${stem[1]}`} className="fill-none stroke-canopy" strokeWidth="8" />
      <ellipse cx={leaf[0]} cy={leaf[1]} rx="17" ry="9" transform={`rotate(-28 ${leaf[0]} ${leaf[1]})`} className="fill-leaf" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle key={angle} cx={x} cy={y - r * 0.54} r={r * 0.46} transform={`rotate(${angle} ${x} ${y})`} className={petal} />
      ))}
      <circle cx={x} cy={y} r={r * 0.36} className="fill-gold" />
    </g>
  )
}

function GardenScene() {
  return (
    <>
      <CardSun x={130} y={99} r={35} />
      <CardCloud x={273} y={55} w={90} />
      <path d="M32 293Q400 255 786 293v58H32z" className="fill-lawn" />
      <path d="M32 325Q400 315 786 331v20H32z" className="fill-leaf" />
      <GardenFlower x={183} y={227} r={37} petal="fill-rose" stem={[179, 325]} leaf={[200, 279]} />
      <GardenFlower x={315} y={204} r={43} petal="fill-white" stem={[312, 322]} leaf={[332, 257]} />
      <GardenFlower x={503} y={219} r={40} petal="fill-owl" stem={[500, 321]} leaf={[520, 272]} />
      <GardenFlower x={635} y={201} r={47} petal="fill-clay" stem={[633, 325]} leaf={[652, 253]} />
      <GardenFlower x={739} y={249} r={30} petal="fill-blossom" stem={[735, 328]} leaf={[756, 302]} />
      <g className="motion-safe:animate-buzz">
      <g className="origin-[431px_126px] fill-white motion-safe:animate-flap motion-safe:[animation-duration:.12s]">
        <ellipse cx="424" cy="117" rx="11" ry="9" />
        <ellipse cx="438" cy="118" rx="11" ry="9" />
      </g>
      <ellipse cx="428" cy="140" rx="23" ry="17.5" className="fill-gold" />
      <path d="M422.5 124h7.5v33h-7.5zM437.5 125h7.5v28q-4 3-7.5 4z" className="fill-ink" />
      <circle cx="413" cy="136" r="3.5" className="fill-ink" />
      </g>
      <g className="motion-safe:animate-buzz motion-safe:[animation-duration:9s]">
      <g transform="translate(0 5) rotate(10 655 117)">
        <ellipse cx="640" cy="106" rx="16" ry="10" transform="rotate(12 640 106)" className="fill-owl" />
        <ellipse cx="670" cy="106" rx="16" ry="10" transform="rotate(-12 670 106)" className="fill-owl" />
        <ellipse cx="644" cy="126" rx="10" ry="8" className="fill-lilac" />
        <ellipse cx="666" cy="126" rx="10" ry="8" className="fill-lilac" />
        <path d="M655 104v26" className="stroke-ink" strokeWidth="5" strokeLinecap="round" />
      </g>
      </g>
    </>
  )
}

function ReefScene() {
  return (
    <>
      <path d="M89 31h56l92 320h-56zM316 31h56l92 320h-56zM542 31h56l92 320h-56z" className="fill-white/12 motion-safe:animate-twinkle motion-safe:[animation-duration:6s]" />
      <g className="fill-white/30 motion-safe:animate-bob">
        <circle cx="145" cy="118" r="11" />
        <circle cx="447" cy="106" r="9" />
        <circle cx="696" cy="125" r="11" />
      </g>
      <path d="M32 308C150 292 300 295 420 310S650 328 786 305v46H32z" className="fill-shore" />
      <g className="fill-none" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
        <path d="M183 333v-95m0 32l-34-28m34 22l38-37" className="stroke-rose motion-safe:animate-lean" style={{ transformOrigin: '183px 333px' }} />
        <path d="M371 336v-83m0 32l-30-24m30 13l35-32" className="stroke-clay motion-safe:animate-lean" style={{ transformOrigin: '371px 336px' }} strokeWidth="15" />
        <path d="M654 333v-33c0-24-15-28-15-66m15 63c10-24 38-26 38-63" className="stroke-owl motion-safe:animate-lean" style={{ transformOrigin: '654px 333px' }} strokeWidth="15" />
      </g>
      <circle cx="277" cy="317" r="15" className="fill-gold" />
      <circle cx="748" cy="321" r="13" className="fill-blossom" />
      <Fish x={297} y={162} scale={0.9} body="fill-gold" fin="fill-clay" />
      <Fish x={711} y={204} scale={0.74} flip body="fill-reef-red" fin="fill-reef-red-edge" />
      <g className="motion-safe:animate-swim motion-safe:[animation-duration:11s]">
      <ellipse cx="504" cy="163" rx="42" ry="28.5" className="fill-leaf" />
      <ellipse cx="503" cy="162" rx="29" ry="19" className="fill-canopy" />
      <g className="fill-meadow">
        <ellipse cx="477" cy="140" rx="15" ry="8" />
        <ellipse cx="526" cy="138" rx="15" ry="8" />
        <ellipse cx="481" cy="189" rx="15" ry="8" />
        <ellipse cx="526" cy="189" rx="15" ry="8" />
        <circle cx="550" cy="157" r="15.5" />
      </g>
      <circle cx="554" cy="154" r="4" className="fill-ink" />
      </g>
    </>
  )
}

// Faint line drawings behind the cards, on a tile that repeats every 360px.
function NatureBackdrop() {
  return (
    <>
      <div className="absolute top-0 left-[max(calc(100%-22rem),50%)] h-136 w-152 bg-[radial-gradient(closest-side,var(--color-leaf),transparent)] opacity-[.16]" aria-hidden="true" />
      <svg className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <pattern id="nature-doodles" width="360" height="360" patternUnits="userSpaceOnUse">
            <g className="fill-none stroke-leaf" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity=".1">
              <path d="M24 46c15-12 24-4 33 3s14 6 24-3M30 56c15-12 24-4 33 3s14 6 24-3" />
              <path d="M42 248c-1-22 16-36 45-37 0 24-18 44-45 37zm0 0l45-37M55 236l-2-11M66 227l9 3" />
              <path d="M18 317v11l8-6zM26 322c9-8 21-7 26 1-6 8-18 7-26-1z" />
              <path d="M279 110c5-12 15-24 26-28M305 82c-14 8-13-19 0-23 8 10 2 17 0 23zm0 0c8-6 19-3 20 11-10 5-18-3-20-11z" />
              <path d="M221 283q10-13 18 0 9-13 19 1" />
              <g className="fill-leaf/30">
                <path d="M212 52c-3-12-14-7-11 0 2 5 6 5 9 5-6 1-7 11 0 11 4 0 5-6 6-9 1 4 2 9 6 8 6-2 3-10-3-9 5-1 9-5 6-9-4-5-11-2-13 3z" />
                <ellipse cx="117" cy="330" rx="8" ry="7" />
                <circle cx="107" cy="325" r="3" /><circle cx="111" cy="320" r="3" /><circle cx="117" cy="318" r="3" /><circle cx="123" cy="321" r="3" />
              </g>
            </g>
            <g className="fill-none stroke-leaf" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity=".06">
              {[0, 72, 144, 216, 288].map((angle) => <circle key={angle} cx="323.5" cy="24" r="4.5" transform={`rotate(${angle} 323.5 31)`} />)}
              <circle cx="323.5" cy="31" r="3" />
              <path d="M109 99l16-23 17 23M131 99l13-17 14 17" />
              <circle cx="147.5" cy="72" r="4.5" />
              <path d="M86 111v27M74 117.5l24 13.5M98 117.5L74 131" />
              <circle cx="86" cy="124.5" r="3.5" />
              <path d="M180 116l-8 17h16zM180 122l-10 24h20zM180 146v5" />
              <path d="M251 137c-3 2-6-1-4-4 4-5 11-1 10 5-1 8-13 9-16 1-3-9 7-16 16-10" />
              <path d="M294 216v43M275 226.5l38 21.5M313 226.5L275 248M289 220l5 5 5-5M289 255l5-5 5 5M277 233l6-2-1-6M311 242l-6 2 1 6M311 233l-6-2 1-6M277 242l6 2-1 6" />
              <circle cx="287" cy="313.5" r="3" /><circle cx="311.5" cy="315" r="4.5" /><circle cx="297" cy="327" r="7.5" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#nature-doodles)" />
      </svg>
    </>
  )
}

// Little world icons that jump up out of a card when it is pointed at.
const cardSparks = [[-1, -5], [2, -7], [5, -6], [8, -4.5], [11, -6], [14, -3]].map(([x, y], i) => ({ '--x': `${x}rem`, '--y': `${y}rem`, animationDelay: `${i * 0.05}s` }))

function WorldCard({ world, number }) {
  const { name, icon, topic, text, done, total, guide, Scene: CardScene, sky, fill, ring, button, chip, accent } = world
  const percent = Math.round((done / total) * 100)
  // Asking a card to speak also switches sound on.
  const readAloud = () => {
    setSound(true)
    say([[guide ?? 'Pip', `${name}. ${text}`]])
  }
  return (
    <article className="group [content-visibility:auto] [contain-intrinsic-size:auto_30rem] flex flex-col overflow-hidden rounded-[1.75rem] border-[0.0938rem] border-sand bg-white shadow-[0_0.375rem_0_var(--color-sand-edge),0_1.25rem_2.5rem_-0.5rem_rgb(120_90_40/.4)] transition-transform duration-400 ease-[cubic-bezier(.34,1.56,.64,1)] motion-safe:animate-reveal motion-safe:[animation-range:entry_0%_entry_45%] motion-safe:[animation-timeline:view()] motion-safe:hover:-translate-y-3 motion-safe:odd:hover:rotate-[-1.5deg] motion-safe:even:hover:rotate-[1.5deg]">
      <div className={`relative h-40 shrink-0 bg-linear-to-b ${sky}`}>
        <div className="absolute inset-0 overflow-hidden"><svg viewBox="32 31 754 320" preserveAspectRatio="xMidYMax slice" className="absolute -left-px h-[calc(100%+1px)] w-[calc(100%+2px)] origin-bottom transition-transform duration-500 ease-out motion-safe:group-hover:scale-106" aria-hidden="true"><CardScene /></svg>
          <span className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-18 bg-linear-to-r from-transparent via-white/60 to-transparent transition-[left] duration-900 motion-safe:group-hover:left-[130%]" /></div>

        <div role="img" aria-label={`${done} of ${total} stars`} className="absolute top-3 left-3 flex h-7.25 items-center rounded-full bg-white px-3 shadow-[0_0.1875rem_0_rgb(31_42_68/.14)]">
          {Array.from({ length: total }, (_, i) => (
            <svg key={i} viewBox="0 0 24 24" className={`mx-0.5 size-3.25 stroke-star motion-safe:group-hover:animate-jiggle ${i < done ? 'fill-star' : 'fill-none'}`} strokeWidth="2.6" style={{ animationDelay: `${i * 0.1}s` }} aria-hidden="true">
              <path d="M12 2.5l2.7 6.4 6.9.6-5.2 4.6 1.5 6.8L12 17.3l-5.9 3.6 1.5-6.8-5.2-4.6 6.9-.6z" />
            </svg>
          ))}
        </div>

        {done === 0 && (
          <span className="absolute isolate top-4 right-3 flex h-6 w-14.75 rotate-6 items-center justify-center rounded-xl bg-gold text-[0.8rem] font-extrabold text-gold-dark shadow-[0_0.1875rem_0_var(--color-gold-shade)] motion-safe:group-hover:animate-jiggle"><Shine delay={number * 0.4} />NEW!</span>
        )}
        {guide && (
          <span className="absolute right-2.5 bottom-2.5 flex h-8.25 items-center gap-1.75 rounded-full bg-white pr-3 pl-1.5 text-[0.8156rem] font-bold shadow-[0_0.1875rem_0_rgb(31_42_68/.14)]">
            {guide === 'Pip'
              ? <svg viewBox="560 335 188 198" className="h-5 w-4.75" aria-hidden="true"><Fox /></svg>
              : <svg viewBox="797 385 142 160" className="h-5.25 w-4.75" aria-hidden="true"><Owl /></svg>}
            with {guide}
          </span>
        )}
        <span className="pointer-events-none absolute bottom-0 left-8 grid place-items-center motion-reduce:hidden" aria-hidden="true">
          {cardSparks.map((style) => <span key={style['--x']} className="col-start-1 row-start-1 text-lg opacity-0 group-hover:animate-burst" style={style}>{icon}</span>)}
        </span>
        <button type="button" onClick={readAloud} title="Listen" aria-label={`Listen to ${name}`} className={`absolute -bottom-5.75 left-5 grid size-13 cursor-pointer place-items-center rounded-[1.125rem] bg-white text-[1.625rem] transition-transform focus-visible:outline-3 focus-visible:outline-offset-6 focus-visible:outline-ink motion-safe:group-hover:animate-jelly motion-safe:hover:scale-110 motion-safe:hover:-rotate-6 ${ring}`}>{icon}</button>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-8.75 pb-5.25">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-[1.365rem] leading-7.5 font-extrabold">{name}</h3>
          <span className="shrink-0 font-display text-xs font-bold text-ink-faint">World {String(number).padStart(2, '0')}</span>
        </div>
        <p className={`mt-2.5 flex h-5.25 items-center self-start rounded-full px-3 text-xs font-bold whitespace-nowrap ${chip}`}>{topic}</p>
        <p className="mt-3.25 mb-4.5 text-[0.929rem] leading-6 font-normal text-ink-dim">{text}</p>

        <div className="mt-auto flex items-center justify-between leading-5">
          <span className="text-[0.765rem] font-bold text-ink-faint">{done}/{total} quests</span>
          <span className={`font-display text-[0.8656rem] font-extrabold ${accent}`}>{percent}%</span>
        </div>
        <div className="mt-3 flex h-[1.2188rem] gap-1.5 rounded-full bg-sand p-1" role="progressbar" aria-label={`${name} progress`} aria-valuenow={done} aria-valuemin={0} aria-valuemax={total}>
          {Array.from({ length: total }, (_, i) => (
            <div key={i} className={`flex-1 rounded-full ${i < done ? `${fill} shadow-[inset_0_0.1875rem_0_rgb(255_255_255/.4)]` : 'bg-white'}`} />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-[0.8719rem] font-bold text-ink-faint">+60 XP · +15 <span className="text-[0.75rem]" aria-label="gems">🌿</span></p>
          <Link to="/worlds" aria-label={`${done ? 'Continue' : 'Play'} ${name}`} className={`relative isolate flex h-9 items-center gap-1.25 overflow-hidden rounded-[0.875rem] px-4.25 text-[0.9375rem] font-extrabold text-white transition hover:brightness-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-0.5 motion-safe:hover:animate-jelly motion-safe:active:scale-95 ${button}`}>
            <Shine delay={number * 0.35} />
            {done ? 'Continue' : 'Play'}
            <svg viewBox="0 0 13 14" className="h-3.5 w-3.25 fill-white motion-safe:group-hover:animate-nudge" aria-hidden="true"><path d="M0 0v14l13-7z" /></svg>
          </Link>
        </div>
      </div>
    </article>
  )
}

function WorldPicker() {
  return (
    <section className="relative overflow-hidden bg-parchment font-body text-ink" aria-labelledby="pick-a-world">
      <NatureBackdrop />
      <div className="relative mx-auto max-w-307.5 px-5 pt-14 sm:px-10 xl:px-5 pb-19.25">
        <div className="mb-5.25 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="pick-a-world" className="font-display text-[1.41rem] leading-7.5 font-extrabold">Pick a World to Play</h2>
            <p className="mt-0.1875rem text-[0.996rem] leading-6 font-normal text-ink-dim">Tap any world to play its quests. Each world paints the whole portal in its own colours!</p>
          </div>
          <p className="flex h-10 items-center gap-2 rounded-[0.875rem] border-[0.0938rem] border-sand bg-white px-3.5 font-display">
            <span className="text-xs font-bold text-ink-dim">Stars:</span>
            <span className="text-[0.8556rem] font-extrabold text-amber">★ {player.questsDone} / {player.questsTotal}</span>
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {worldCards.map((world, i) => <WorldCard key={world.name} world={world} number={i + 1} />)}
        </div>
      </div>
    </section>
  )
}

// How each world repaints the hero. ui recolours buttons and headings, scene the drawing.
// Default changes nothing, so it stays exactly as designed.
const paintUi = (main, edge, deep, tint) => ({ '--color-leaf': main, '--color-leaf-edge': edge, '--color-leaf-deep': deep, '--color-leaf-tint': tint })
const paintScene = ({ sky, haze, meadow, ground, tree, treeLight, shine = treeLight, ...rest }) => ({
  '--color-sky-top': sky,
  '--color-sky-mid': `color-mix(in oklab, ${sky} 65%, ${haze})`,
  '--color-sky-low': haze,
  '--color-sky-base': haze,
  '--color-cloud': 'white',
  '--color-cloud-mid': 'white',
  '--color-cloud-low': 'white',
  '--color-meadow': meadow,
  '--color-leaf': ground,
  '--color-pine': tree,
  '--color-canopy': treeLight,
  '--color-tree-shine': shine,
  ...rest,
})

const atmospheres = {
  Default: {
    weather: 'seeds',
    Pip: 'Welcome back, explorer! Which world are we visiting today? 🗺️',
    Luna: 'Hoo! Water World is only one quest away from 3 stars ⭐',
  },
  Water: {
    ui: paintUi('var(--color-river)', 'var(--color-river-edge)', 'var(--color-river-deep)', 'var(--color-river-tint)'),
    scene: paintScene({ sky: 'var(--color-water-sky)', haze: 'var(--color-water-haze)', meadow: 'var(--color-water-meadow)', ground: 'var(--color-water-ground)', tree: 'var(--color-water-tree)', treeLight: 'var(--color-water-tree-light)' }),
    weather: 'rain',
    Pip: 'Save water, friend! Turn off the tap while you brush your teeth 💧',
    Luna: 'Hoo! Keep rivers clean. Put your rubbish in the bin, never in water 🐟',
  },
  Forest: {
    ui: paintUi('var(--color-canopy)', 'var(--color-leaf-deep)', 'var(--color-forest-tree)', 'var(--color-leaf-wash)'),
    scene: paintScene({ sky: 'var(--color-forest-sky)', haze: 'var(--color-forest-haze)', meadow: 'var(--color-forest-meadow)', ground: 'var(--color-forest-ground)', tree: 'var(--color-forest-tree)', treeLight: 'var(--color-forest-tree-light)' }),
    weather: 'leaves',
    Pip: 'Forests are home to many animals. Plant a tree and help it grow 🌳',
    Luna: 'Hoo! Save paper by using both sides. It saves trees too 📄',
  },
  'Sky & Ice': {
    ui: paintUi('var(--color-owl)', 'var(--color-owl-wing)', 'var(--color-owl-deep)', 'var(--color-owl-tint)'),
    scene: paintScene({ sky: 'var(--color-ice-sky)', haze: 'var(--color-ice-haze)', meadow: 'var(--color-ice)', ground: 'var(--color-ice-ground)', tree: 'var(--color-ice-tree)', treeLight: 'var(--color-ice-tree-light)', shine: 'white' }),
    weather: 'snow',
    Pip: 'Keep our air clean! Walk or ride a bicycle for short trips 🚲',
    Luna: 'Hoo! Switch off lights you do not need. It helps keep the ice cold ❄️',
  },
  Earth: {
    ui: paintUi('var(--color-clay)', 'var(--color-clay-edge)', 'var(--color-clay-deep)', 'var(--color-clay-tint)'),
    scene: paintScene({ sky: 'var(--color-earth-sky)', haze: 'var(--color-earth-haze)', meadow: 'var(--color-soil)', ground: 'var(--color-earth-ground)', tree: 'var(--color-earth-tree)', treeLight: 'var(--color-earth-tree-light)', '--color-peak': 'var(--color-volcano)', '--color-peak-shade': 'var(--color-crater)', '--color-peak-near': 'var(--color-clay)', '--color-peak-near-shade': 'var(--color-clay-edge)' }),
    weather: 'dust',
    Pip: 'Our soil feeds us. Never throw plastic on the ground 🌍',
    Luna: 'Hoo! Reuse bags and bottles, so there is less rubbish on Earth ♻️',
  },
  Garden: {
    ui: paintUi('var(--color-rose)', 'var(--color-rose-edge)', 'var(--color-rose-deep)', 'var(--color-rose-tint)'),
    scene: paintScene({ sky: 'var(--color-garden-sky)', haze: 'var(--color-garden-haze)', meadow: 'var(--color-garden-meadow)', ground: 'var(--color-lawn)', tree: 'var(--color-blossom)', treeLight: 'var(--color-garden-tree-light)', shine: 'var(--color-garden-tree-shine)' }),
    weather: 'petals',
    Pip: 'Grow flowers! They give bees and butterflies their food 🌻',
    Luna: 'Hoo! Look, but do not pick. Let flowers bloom for everyone 🌸',
  },
  'Coral Reef': {
    ui: paintUi('var(--color-reef)', 'var(--color-reef-edge)', 'var(--color-reef-deep)', 'var(--color-reef-tint)'),
    scene: paintScene({ sky: 'var(--color-reef-sky)', haze: 'var(--color-reef-tint)', meadow: 'var(--color-shore)', ground: 'var(--color-reef-ground)', tree: 'var(--color-reef-red)', treeLight: 'var(--color-blossom)', shine: 'var(--color-garden-tree-shine)', '--color-peak': 'var(--color-reef)', '--color-peak-shade': 'var(--color-reef-edge)', '--color-peak-near': 'var(--color-reef)', '--color-peak-near-shade': 'var(--color-reef-edge)' }),
    weather: 'bubbles',
    Pip: 'Say no to plastic straws. They can hurt sea turtles 🐢',
    Luna: 'Hoo! Corals are living animals. Never touch or take them 🪸',
  },
}

const weathers = {
  seeds: { count: 16, seconds: 18, className: 'size-4 rounded-full bg-radial from-white via-sunny/70 via-40% to-transparent to-70%' },
  rain: { count: 40, seconds: 1.5, className: 'h-7 w-0.75 rounded-full bg-river/45' },
  leaves: { count: 18, seconds: 11, className: 'h-3 w-5 rounded-[100%_0] bg-canopy', tumble: true },
  snow: { count: 34, seconds: 12, className: 'size-2.5 rounded-full bg-white shadow-[0_0_0.25rem_var(--color-ice-tree-light)]' },
  dust: { count: 20, seconds: 14, className: 'size-2 rounded-full bg-clay/50', rises: true },
  petals: { count: 24, seconds: 12, className: 'h-3 w-3.5 rounded-[100%_0] bg-blossom', tumble: true },
  bubbles: { count: 20, seconds: 11, className: 'size-5 rounded-full border-2 border-white bg-white/25', rises: true },
}

function Weather({ type }) {
  const { count, seconds, className, rises, tumble } = weathers[type]
  return (
    <div className="pointer-events-none absolute inset-0 motion-safe:animate-[enter_1.5s] motion-reduce:hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const duration = seconds * (0.75 + ((i * 7) % 10) / 20)
        return (
          <div key={i} className={`absolute inset-y-0 ${rises ? 'animate-rise' : 'animate-fall'}`} style={{ left: `${(i * 61.8 + 5) % 100}%`, animationDuration: `${duration}s`, animationDelay: `${-((i * 0.37) % 1) * duration}s` }}>
            <div className={`${className} ${tumble ? 'animate-[spin_5s_linear_infinite]' : ''}`} style={{ scale: 0.6 + (i % 4) * 0.2 }} />
          </div>
        )
      })}
    </div>
  )
}

const sparks = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2
  const reach = 5 + (i % 3) * 1.75
  return { icon: worlds[1 + (i % 6)].icon, style: { '--x': `${(Math.cos(angle) * reach).toFixed(2)}rem`, '--y': `${(Math.sin(angle) * reach).toFixed(2)}rem` } }
})

const confettiColors = ['bg-river', 'bg-gold', 'bg-rose', 'bg-leaf', 'bg-owl', 'bg-clay']
const confetti = Array.from({ length: 44 }, (_, i) => {
  const angle = Math.PI * (1.08 + ((i * 0.618) % 1) * 0.84)
  const reach = 14 + ((i * 7) % 20)
  return {
    color: confettiColors[i % 6],
    style: { '--x': `${(Math.cos(angle) * reach * 1.5).toFixed(1)}rem`, '--y': `${(Math.sin(angle) * reach).toFixed(1)}rem`, animationDelay: `${(i % 5) * 0.04}s`, animationDuration: `${1.2 + (i % 4) * 0.2}s` },
  }
})

const headline = [
  [
    { word: 'Explore.', className: 'text-candy-orange [-webkit-text-stroke-color:var(--color-candy-orange-edge)]' },
    { word: 'Play.', className: 'text-candy-violet [-webkit-text-stroke-color:var(--color-candy-violet-edge)]' },
  ],
  [{ word: 'Master Nature.', className: 'text-leaf [-webkit-text-stroke-color:var(--color-leaf-deep)]' }],
]

// Candy letters that drop in, then play like a xylophone when the mouse runs over them.
function Headline({ open }) {
  let count = 0
  return (
    <h1 className="mt-5.5 font-display text-[clamp(2.6rem,12vw,5.3125rem)] leading-[.949] font-extrabold">
      <span className="sr-only">Explore. Play. Master Nature.</span>
      {headline.map((line) => (
        <span key={line[0].word} className="block whitespace-nowrap" aria-hidden="true">
          {line.map(({ word, className }, w) => (
            <span key={word} className={`${className} ${w ? 'ml-[.22em]' : ''} transition-colors duration-1000 [-webkit-text-stroke-width:.11em] [paint-order:stroke_fill]`}>
              {[...word].map((letter, i) => {
                const step = count++
                return (
                  <span key={i} className={`inline-block whitespace-pre ${open ? 'motion-safe:animate-letter' : 'opacity-0'}`} style={{ animationDelay: `${0.75 + step * 0.045}s` }}>
                    <span className="inline-block cursor-default drop-shadow-[0_.05em_0_rgb(31_42_68/.18)] motion-safe:hover:animate-jelly">{letter}</span>
                  </span>
                )
              })}
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}

// Where each character stands in the scene, for its click area.
const characters = [
  { name: 'Pip', area: 'top-[58%] left-[60%] h-[30%] w-[16.5%] origin-bottom scale-[.85] wide:left-[56.1%] wide:scale-[1.05]' },
  { name: 'Luna', area: 'top-[62%] left-[82.8%] h-[27%] w-[14%] origin-bottom scale-[.85] wide:top-[45%] wide:left-[90.3%]' },
]

// Kept outside the component: the loading page shows once per visit, not on every return to this page.
let entered = false

export default function LandingPage() {
  const [activeWorld, setActiveWorld] = useState('Default')
  const [loading, setLoading] = useState(!entered)
  const [hops, setHops] = useState({ Pip: 0, Luna: 0 })
  const [open, setOpen] = useState(entered) // true once the loading page starts to leave
  const [rolls, setRolls] = useState(0)
  const [spot, setSpot] = useState(null) // world the Surprise Me roulette is passing over
  const roulette = useRef(0)
  const speech = useRef(0) // the pause before Pip answers a world click
  const hero = useRef(null)
  const { ui, weather, Luna } = atmospheres[activeWorld]
  const { Pip } = atmospheres[activeWorld]
  const cardName = activeWorld === 'Default' ? 'Water World' : activeWorld === 'Coral Reef' ? 'Ocean Reef World' : `${activeWorld} World`
  const nextCard = worldCards.find(({ name }) => name === cardName)
  // Hero content rises in one piece after another once the page opens.
  const arrived = hops.Pip + hops.Luna > 0 // bubbles are quicker once the opening is over
  const enterClass = open ? 'motion-safe:animate-enter' : 'opacity-0'
  // Pip goes first; Luna's bubble waits until Pip's last word has popped in.
  const lunaTurn = activeWorld === 'Default' ? (arrived ? 0.7 : 2.1) : 0.9 + Pip.split(' ').length * 0.13
  const after = (seconds) => ({ animationDelay: `${seconds}s` })
  const { speaker } = useSound()

  // Leaving the page stops its sounds.
  // Leaving the page brings back the everyday sounds; the navbar can still speak and mute.
  useEffect(() => () => {
    setSoundscape('Default')
    clearTimeout(roulette.current)
    clearTimeout(speech.current)
  }, [])
  useEffect(() => setSoundscape(activeWorld), [activeWorld])

  const enter = (withSound) => {
    entered = true
    setOpen(true)
    if (!withSound) return setSound(false)
    setSound(true)
  }
  const poke = (name) => {
    setHops((current) => ({ ...current, [name]: current[name] + 1 }))
    clearTimeout(speech.current)
    setSound(true) // a tap on a character is a request to hear it
    say([[name, name === 'Luna' ? Luna : Pip]])
  }
  const pickWorld = (name) => {
    // Pip reads out the world's message, then Luna; picking the same world again repeats it.
    soundUnlessMuted()
    hush()
    clearTimeout(speech.current)
    speech.current = setTimeout(() => say([['Pip', atmospheres[name].Pip], ['Luna', atmospheres[name].Luna]]), SPEECH_DELAY)
    if (name === activeWorld) return
    setActiveWorld(name)
    setHops((current) => ({ Pip: current.Pip + 1, Luna: current.Luna + 1 }))
  }
  // One listener for every button, link and card on the page: a dip when the mouse arrives, a pop on a press.
  const dipOnArrival = ({ target, relatedTarget, pointerType, currentTarget }) => {
    if (pointerType !== 'mouse') return
    const item = target.closest('button, a, article')
    if (!item || item.contains(relatedTarget)) return
    playDip([...currentTarget.querySelectorAll('article')].indexOf(item.closest('article')) + 1)
  }
  const popOnPress = ({ target }) => {
    if (target.closest('[aria-label="Choose a world"]')) return // the world bar is silent
    if (target.closest('button, a')) playPop()
    else if (target.closest('article')) playDip(3)
  }
  const followPointer = ({ clientX, clientY }) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    hero.current.style.setProperty('--px', ((clientX / window.innerWidth) * 2 - 1).toFixed(2))
    hero.current.style.setProperty('--py', ((clientY / window.innerHeight) * 2 - 1).toFixed(2))
  }
  const finishLoading = useCallback(() => setLoading(false), [])

  const pickRandomWorld = () => {
    if (spot) return
    const others = worlds.filter(({ name }) => name !== 'Default' && name !== activeWorld)
    const winner = others[Math.floor(Math.random() * others.length)].name
    const land = () => {
      setSpot(null)
      pickWorld(winner)
      setRolls((count) => count + 1)
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return land()
    // Two laps of the world bar, slowing down until it stops on the winner.
    const stops = 2 * worlds.length + worlds.findIndex(({ name }) => name === winner)
    const step = (i) => {
      setSpot(worlds[i % worlds.length].name)
      playDip(i % worlds.length)
      roulette.current = setTimeout(() => (i === stops ? land() : step(i + 1)), 55 + 330 * (i / stops) ** 4)
    }
    step(0)
  }

  return (
    <div onPointerOver={dipOnArrival} onClick={popOnPress}>
      {loading && <LoadingPage onEnter={enter} onDone={finishLoading} />}
      <section ref={hero} onPointerMove={followPointer} style={ui} className="relative overflow-clip bg-[linear-gradient(to_bottom,white,var(--color-sky-low))] font-body text-ink xl:h-225 xl:zoom-[clamp(0.62,tan(atan2(100svh,56.25rem)),1)]">
        <div className="relative z-10 px-5 pt-28 max-sm:pt-26 sm:px-10 xl:absolute xl:top-50 xl:left-[max(2.5rem,calc(50%-37.2313rem))] xl:p-0 wide:top-35 wide:left-36 wide:origin-top-left wide:scale-[1.18]">
          <div className={`flex flex-wrap gap-x-[0.5313rem] gap-y-3 text-[0.8125rem] font-bold max-sm:gap-y-2 max-sm:text-xs ${enterClass}`} style={after(0.5)}>
            <span className="relative isolate flex h-8 items-center rounded-full border-[0.0938rem] border-gold-edge bg-gold px-3.75 pt-0.5 text-gold-ink shadow-[0_0.1875rem_0_var(--color-gold-edge)]"><Shine delay={3} /><span className="w-4 text-[0.8125rem]" aria-hidden="true">🎉</span>Season 1 · Wild Worlds</span>
            <span className="flex h-8 items-center rounded-full border-[0.0938rem] border-sand bg-white px-[0.9063rem] pt-0.5 shadow-[0_0.1875rem_0_var(--color-sand-edge)]">Interactive Nature Academy • All Ages</span>
          </div>

          <p className={`mt-5.5 text-xl leading-8 max-sm:mt-3 max-sm:text-lg font-extrabold text-ink-mid xl:text-[1.365rem] ${enterClass}`} style={after(0.6)}>
            Welcome back, <span className="text-leaf-deep">{player.name}</span><span className="ml-0.5 inline-block origin-bottom-right motion-safe:animate-wave">👋</span>
          </p>
          <Headline open={open} />
          <p className={`mt-3.25 max-w-135 text-lg leading-8 max-sm:text-[0.9375rem] max-sm:leading-6 font-semibold text-ink-soft xl:text-[1.3063rem] ${enterClass}`} style={after(1.3)}>
            Six living worlds, quick quests and two companions at your side. Made for curious minds of every age.
          </p>

          <div className={`mt-5.75 flex flex-wrap items-center gap-4 font-extrabold max-sm:mt-4 max-sm:flex-nowrap max-sm:gap-2 ${enterClass}`} style={after(1.45)}>
            <Link to="/worlds" className="group relative isolate flex h-13.5 items-center gap-4.25 rounded-[1.125rem] bg-leaf pr-[1.95rem] pl-[1.7813rem] text-lg text-white max-sm:shrink max-sm:gap-2 max-sm:px-3.5 max-sm:text-sm max-sm:leading-4 shadow-[0_0.375rem_0_var(--color-leaf-edge)] xl:text-[1.1875rem] transition hover:brightness-105 motion-safe:hover:animate-jelly motion-safe:active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-0.5">
              <Shine />
              {nextCard.done ? 'Continue' : 'Play'} {nextCard.name}
              <svg viewBox="0 0 14 16" className="h-4 w-3.5 fill-white stroke-white motion-safe:animate-nudge" strokeLinejoin="round" aria-hidden="true"><path d="M1 1.2v13.6L13 8z" /></svg>
            </Link>
            <button type="button" onClick={pickRandomWorld} className="relative isolate flex h-13 cursor-pointer items-center gap-1.75 rounded-[1.125rem] border-2 border-sand bg-white pt-0.5 pr-[1.4063rem] pl-[1.1625rem] text-[1.0625rem] max-sm:shrink-0 max-sm:gap-1 max-sm:px-3 max-sm:text-sm shadow-[0_0.375rem_0_var(--color-sand-edge)] transition hover:brightness-[.98] motion-safe:hover:animate-jelly motion-safe:active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-0.5">
              <Shine delay={0.6} />
              <span key={rolls} className={`inline-block ${rolls ? 'motion-safe:animate-[spin_.5s_ease-out]' : ''}`} aria-hidden="true">🎲</span> Surprise Me
              {rolls > 0 && (
                <span key={`sparks-${rolls}`} className="pointer-events-none absolute inset-0 grid place-items-center motion-reduce:hidden" aria-hidden="true">
                  {sparks.map(({ icon, style }, i) => <span key={i} className="col-start-1 row-start-1 animate-burst text-xl" style={style}>{icon}</span>)}
                </span>
              )}
            </button>
          </div>

          <div className={`mt-6 max-sm:hidden ${enterClass}`} style={after(1.65)}><ProgressCard open={open} /></div>
        </div>

        {/* Below xl the scene is its own block showing the right half; from xl it fills the hero. */}
        <div className="relative aspect-475/620 max-sm:aspect-475/540 max-sm:mask-[linear-gradient(to_bottom,transparent,black_6%)]! [content-visibility:auto] overflow-clip max-xl:mask-[linear-gradient(to_bottom,transparent,black_12%)] xl:absolute xl:inset-0 xl:aspect-auto">
          <div className="absolute right-0 bottom-16 max-sm:bottom-4 aspect-965/602 w-[203%] xl:right-[max(0.125rem,calc(50%-44.875rem))] xl:bottom-10 xl:w-360 wide:right-[calc(50%-48rem)] wide:origin-bottom-right wide:scale-[1.12]">
            <Scene hops={hops} speaker={speaker} world={activeWorld} open={open} />
            <Weather key={weather} type={weather} />
            {characters.map(({ name, area }) => (
              <button key={name} type="button" onClick={() => poke(name)} aria-label={`Talk to ${name}`} className={`absolute cursor-pointer rounded-3xl focus-visible:outline-3 focus-visible:outline-ink ${area}`} />
            ))}
            <SpeechBubble key={Pip} open={open} talking={speaker === 'Pip'} name="Pip" nameColor="text-fox" className={`bottom-[41%] left-[57.4%] wide:bottom-[47.5%] wide:left-[53.5%] wide:origin-bottom wide:scale-[1.1]`} at={arrived ? 0.4 : 1.8} tail="left-[56.5%]">
              {Pip}
            </SpeechBubble>
            <SpeechBubble key={Luna} open={open} talking={speaker === 'Luna'} name="Luna" nameColor="text-owl" className={`bottom-[57%] left-[76.42%] max-sm:bottom-[54%] wide:bottom-[53%] wide:left-[83.9%] wide:origin-bottom wide:scale-[1.1]`} at={lunaTurn} tail="left-[45.3%]">
              {Luna}
            </SpeechBubble>
          </div>
        </div>

        {rolls > 0 && (
          <div key={`confetti-${rolls}`} className="pointer-events-none absolute bottom-20 left-1/2 z-20 motion-reduce:hidden" aria-hidden="true">
            {confetti.map(({ color, style }, i) => <span key={i} className={`absolute h-3.5 w-2.5 animate-burst rounded-xs ${color}`} style={style} />)}
          </div>
        )}

        <div className={`absolute inset-x-3 bottom-4 z-10 flex max-sm:relative max-sm:inset-x-0 max-sm:bottom-0 max-sm:bg-(--ground) max-sm:px-3 max-sm:pb-3 xl:bottom-7 ${enterClass}`} style={{ ...after(1.9), '--ground': atmospheres[activeWorld].scene?.['--color-leaf'] ?? 'var(--color-leaf)' }}>
          <div role="group" aria-label="Choose a world" className="wide:origin-bottom wide:scale-[1.28] mx-auto flex max-w-full gap-1 overflow-x-auto max-sm:grid max-sm:w-full max-sm:grid-cols-4 max-sm:gap-2 max-sm:bg-white/80 rounded-3xl border border-white/85 bg-white/55 p-2 shadow-[0_0.75rem_2.5rem_-0.75rem_rgb(20_60_100/.45)] backdrop-blur-xl scrollbar-none">
            {worlds.map(({ name, icon }) => {
              const active = name === (spot ?? activeWorld)
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => pickWorld(name)}
                  className={`group relative isolate flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-[1.125rem] px-4.25 text-[0.9375rem] font-extrabold whitespace-nowrap max-sm:h-16 max-sm:flex-col max-sm:justify-center max-sm:gap-1 max-sm:px-1 max-sm:text-xs max-sm:first:col-span-2 transition motion-safe:hover:animate-jelly motion-safe:active:scale-95 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ink ${active ? 'bg-leaf text-white shadow-[0_0.25rem_0_var(--color-leaf-edge)]' : 'text-ink-mid hover:bg-white/50 max-sm:bg-white max-sm:shadow-[0_0.1875rem_0_var(--color-sand)]'}`}
                >
                  {active && <Shine delay={1.2} />}
                  <span className={`w-4.5 text-[1rem] max-sm:flex max-sm:w-auto max-sm:justify-center max-sm:text-xl max-sm:leading-6 ${active ? 'motion-safe:animate-jiggle' : 'motion-safe:group-hover:animate-jiggle'}`} aria-hidden="true">{icon}</span>
                  {name}
                </button>
              )
            })}
          </div>
        </div>
        <div className={`px-3 pt-3 pb-4 sm:hidden ${enterClass}`} style={after(2)}><ProgressCard open={open} /></div>
      </section>
      <WorldPicker />
    </div>
  )
}
