import { useId } from 'react'
import { Solid, VolumeDefs } from './Volume'

// Pip the fox and Luna the owl, drawn on the landing scene's grid.
// Pip fills about x 560-745, y 338-530; Luna about x 799-937, y 385-540.

// Thick rounded outline that gives both of them their cartoon-sticker look.
const ink = 'stroke-ink/80 [stroke-width:13] [stroke-linejoin:round]'

// hops counts clicks: a new value replays the jump. talking opens and closes the mouth; running swings the legs.
export function Fox({ hops = 0, talking = false, running = false }) {
  const id = useId()
  const ball = `${id}-ball`
  const leg = `origin-[585px_840px] ${running ? 'motion-safe:animate-step' : ''}`
  const otherLeg = `origin-[709px_840px] ${running ? 'motion-safe:animate-step motion-safe:[animation-direction:alternate-reverse]' : ''}`
  return (
    <g transform="translate(540 330) scale(.2)">
      <VolumeDefs id={id} strength={0.55} />
      <ellipse cx="647" cy="985" rx="232" ry="42" className="fill-black/15" />
      <g key={hops} className={`origin-[647px_985px] ${hops ? 'motion-safe:animate-hop' : ''}`}>
      <g className="origin-[647px_985px] motion-safe:animate-breathe">
      {/* Puffy tail with a white tip */}
      <Solid fill={ball}><path d="M540 860C420 960 190 930 120 770 50 610 110 450 250 390c40-15 60 10 45 45-20 60 20 110 85 165 70 60 140 100 190 150z" className={`fill-fox ${ink}`} /></Solid>
      <Solid fill={ball}><path d="M250 390C150 430 90 525 95 635q40-5 55-30 8 45 45 40 22-5 28-35 15 42 55 30 25-10 20-55c-55-55-78-105-48-195z" className={`fill-white ${ink}`} /></Solid>

      <Solid fill={ball} shade={leg}><path d="M545 850h80v70q45 5 45 38 0 30-65 30t-65-40z" className={`fill-fox-boot ${ink} ${leg}`} /></Solid>
      <Solid fill={ball} shade={otherLeg}><path d="M749 850h-80v70q-45 5-45 38 0 30 65 30t65-40z" className={`fill-fox-boot ${ink} ${otherLeg}`} /></Solid>
      {/* Small round body under a big head */}
      <Solid fill={ball}><path d="M647 550c100 0 160 140 160 240 0 80-70 115-160 115s-160-35-160-115c0-100 60-240 160-240z" className={`fill-fox ${ink}`} /></Solid>
      <Solid fill={ball}><ellipse cx="647" cy="765" rx="98" ry="120" className="fill-fox-belly" /></Solid>
      <g className="origin-[765px_690px] motion-safe:animate-wave">
        <path d="M765 695q120-20 175-150" className="fill-none stroke-ink/80" strokeWidth="92" strokeLinecap="round" />
        <path d="M765 695q120-20 175-150" className="fill-none stroke-fox" strokeWidth="66" strokeLinecap="round" />
        <Solid fill={ball}><circle cx="945" cy="535" r="52" className={`fill-fox-boot ${ink}`} /></Solid>
      </g>
      <path d="M540 600q107 60 214 0l10 45q-117 70-234 0z" className={`fill-river ${ink}`} />
      <path d="M690 655l68 100-98-30z" className={`fill-river-edge ${ink}`} />

      {/* Big soft-tipped ears */}
      <Solid fill={ball}><path d="M405 350Q345 160 370 65q12-45 55-22 105 60 165 178zM889 350q60-190 35-285-12-45-55-22-105 60-165 178z" className={`fill-fox ${ink}`} /></Solid>
      <path d="M430 270q-28-90-20-160 70 40 108 112zM864 270q28-90 20-160-70 40-108 112z" className="fill-fox-cheek" />

      {/* Chubby head with cheek tufts */}
      <Solid fill={ball}><path d="M647 190c155 0 270 95 276 225l62 62-64 12 30 52c-80 70-190 89-304 89s-224-19-304-89l30-52-64-12 62-62c6-130 121-225 276-225z" className={`fill-fox ${ink}`} /></Solid>
      <Solid fill={ball}><path d="M309 477l64 12-30 52c80 70 190 89 304 89s224-19 304-89l-30-52 64-12c-70-55-165-70-235-35-48 25-75 10-103-45-28 55-55 70-103 45-70-35-165-20-235 35z" className="fill-white" /></Solid>

      {/* Explorer hat */}
      <g transform="rotate(-6 647 215)">
        <Solid fill={ball}><path d="M545 222a102 100 0 0 1 204 0z" className={`fill-hat ${ink}`} /></Solid>
        <rect x="548" y="190" width="198" height="30" className="fill-hat-band" />
        <Solid fill={ball}><ellipse cx="647" cy="224" rx="158" ry="30" className={`fill-hat-brim ${ink}`} /></Solid>
      </g>

      <ellipse cx="420" cy="490" rx="45" ry="28" className="fill-fox-cheek/70" />
      <ellipse cx="874" cy="490" rx="45" ry="28" className="fill-fox-cheek/70" />
      {/* Huge glossy eyes */}
      <g className="origin-[647px_385px] motion-safe:animate-blink">
        <ellipse cx="527" cy="385" rx="58" ry="74" className="fill-ink" />
        <ellipse cx="767" cy="385" rx="58" ry="74" className="fill-ink" />
        <circle cx="548" cy="355" r="24" className="fill-white" />
        <circle cx="788" cy="355" r="24" className="fill-white" />
        <circle cx="510" cy="418" r="11" className="fill-white" />
        <circle cx="750" cy="418" r="11" className="fill-white" />
      </g>
      <path d="M470 282q48-34 100-8M824 282q-48-34-100-8" className="fill-none stroke-ink" strokeWidth="15" strokeLinecap="round" />
      <Solid fill={ball}><path d="M610 466q37-20 74 0 4 16-18 34-19 17-38 0-22-18-18-34z" className="fill-ink" /></Solid>
      {/* Open happy mouth with a tongue; it flaps while talking */}
      <g className={`origin-[647px_522px] ${talking ? 'motion-safe:animate-talk' : ''}`}>
        <path d="M580 522q67 22 134 0 0 88-67 88t-67-88z" className={`fill-ink ${ink}`} />
        <path d="M606 582q41-40 82 0-18 24-41 24t-41-24z" className="fill-fox-cheek" />
      </g>
      </g>
      </g>
    </g>
  )
}

export function Owl({ hops = 0, talking = false }) {
  const id = useId()
  const ball = `${id}-ball`
  return (
    <g transform="translate(740 340) scale(.2)">
      <VolumeDefs id={id} strength={0.55} />
      <ellipse cx="553" cy="985" rx="208" ry="30" className="fill-black/15" />
      <g key={hops} className={`origin-[553px_985px] ${hops ? 'motion-safe:animate-hop' : ''}`}>
      <g className="origin-[553px_985px] motion-safe:animate-breathe">
      <g transform="translate(0 60)">
      {/* Stubby waving wing */}
      <Solid fill={ball} shade="origin-[790px_620px] motion-safe:animate-wave">
        <path d="M780 560c90-10 170-80 195-185q-30 18-48 12 2-25-6-40-22 40-48 48-4-22-18-32-20 85-105 130z" className={`origin-[790px_620px] fill-owl-wing motion-safe:animate-wave ${ink}`} />
      </Solid>
      {/* Ear tufts */}
      <Solid fill={ball}><path d="M345 440q-50-110-35-230 45 50 125 70zM761 440q50-110 35-230-45 50-125 70z" className={`fill-owl-wing ${ink}`} /></Solid>
      {/* One big round ball of owl */}
      <Solid fill={ball}><path d="M553 275c185 0 290 135 290 325 0 205-125 305-290 305S263 805 263 600c0-190 105-325 290-325z" className={`fill-owl ${ink}`} /></Solid>
      <Solid fill={ball}><path d="M300 590c-75 65-80 175-5 265q8-28 28-32 4 24 26 36 40-130-49-269z" className={`fill-owl-wing ${ink}`} /></Solid>
      <Solid fill={ball}><ellipse cx="553" cy="765" rx="160" ry="115" className="fill-owl-belly" /></Solid>
      <path d="M478 750q25 30 50 0m50 0q25 30 50 0m-100 58q25 30 50 0" className="fill-none stroke-owl-feather" strokeWidth="13" strokeLinecap="round" />

      {/* Face patches and giant eyes */}
      <Solid fill={ball}><path d="M553 400c60-85 265-75 265 90 0 120-105 160-180 150q-55-5-85-35-30 30-85 35c-75 10-180-30-180-150 0-165 205-175 265-90z" className="fill-owl-belly" /></Solid>
      <g className="fill-white stroke-ink" strokeWidth="13">
        <circle cx="434" cy="480" r="112" />
        <circle cx="672" cy="480" r="112" />
      </g>
      <g className="transition-transform duration-300 ease-out [transform:translate(calc(var(--px,0)*18px),calc(var(--py,0)*18px))]">
      <g className="origin-[553px_485px] motion-safe:animate-blink motion-safe:[animation-delay:-2s]">
        <circle cx="448" cy="485" r="76" className="fill-gold" />
        <circle cx="658" cy="485" r="76" className="fill-gold" />
        <circle cx="452" cy="487" r="56" className="fill-ink" />
        <circle cx="654" cy="487" r="56" className="fill-ink" />
        <circle cx="474" cy="460" r="25" className="fill-white" />
        <circle cx="676" cy="460" r="25" className="fill-white" />
        <circle cx="434" cy="516" r="11" className="fill-white" />
        <circle cx="636" cy="516" r="11" className="fill-white" />
      </g>
      </g>
      <ellipse cx="345" cy="620" rx="42" ry="25" className="fill-fox-cheek/60" />
      <ellipse cx="761" cy="620" rx="42" ry="25" className="fill-fox-cheek/60" />
      {/* Little button beak */}
      <g className={`origin-[553px_580px] ${talking ? 'motion-safe:animate-talk' : ''}`}>
        <Solid fill={ball}><path d="M513 582q40-34 80 0 0 40-40 72-40-32-40-72z" className={`fill-beak ${ink}`} /></Solid>
      </g>
      {/* Chunky toes */}
      <g className={`fill-beak ${ink}`}>
        <path d="M425 920q5-42 30-30 12-28 36-8 28-22 34 10 26 0 20 30-60 20-120-2zM561 920q-6-30 20-30 6-32 34-10 24-20 36 8 25-12 30 30-60 24-120 2z" />
      </g>
      </g>
      </g>
      </g>
    </g>
  )
}
