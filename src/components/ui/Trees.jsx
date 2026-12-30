import { Solid } from './Volume'

// Trees for the landing scenery. Leaf colours come from --color-pine (dark) and --color-canopy (light),
// so every world repaints them. Each is drawn around a crown centre at 0,0 with radius 50.
// The shading gradients (`hero-ball`, `hero-round`) live in the hero drawing.

const ball = (cx, cy, r, className) => (
  <Solid key={`${cx} ${cy}`} fill="hero-ball"><circle cx={cx} cy={cy} r={r} className={className} /></Solid>
)

// A tapering trunk that flares out at the roots.
const trunk = (foot, className = 'fill-bark') => (
  <Solid fill="hero-round">
    <path d={`M-6 0h12l4 ${foot - 10}q2 8 12 10H-22q10-2 12-10z`} className={className} />
  </Solid>
)

const branches = <path d="M0 45L-24 12M0 34L22 4M0 20L-4-10" className="fill-none stroke-bark" strokeWidth="6" strokeLinecap="round" />

// Little leaf flecks break up the smooth balls so the crown reads as foliage.
const flecks = (className, spots) => spots.map(([x, y, turn]) => (
  <ellipse key={`${x} ${y}`} cx={x} cy={y} rx="7" ry="3.5" transform={`rotate(${turn} ${x} ${y})`} className={className} />
))

const leafSpots = [[-52, 8, -30], [-34, -26, 20], [-12, -44, -15], [18, -38, 35], [44, -12, -40], [54, 18, 25], [-22, 4, 40], [10, -8, -25], [30, 20, 10], [-40, 28, -10], [4, 26, 30]]

function Leafy({ foot, main, accent }) {
  return (
    <>
      {trunk(foot)}
      {branches}
      {[[-36, 16, 28], [36, 14, 30], [0, 22, 32], [-22, -16, 32]].map(([x, y, r]) => ball(x, y, r, main))}
      {[[20, -18, 33], [-2, -34, 26], [-40, 0, 20], [40, -2, 20]].map(([x, y, r]) => ball(x, y, r, accent))}
      {flecks('fill-tree-shine opacity-60', leafSpots)}
    </>
  )
}

function Pine({ foot, main, snow = false }) {
  const tiers = [[20, 46, 46], [-12, 38, 44], [-44, 29, 40]]
  return (
    <>
      {trunk(foot)}
      {tiers.map(([top, half, height]) => (
        <g key={top}>
          <Solid fill="hero-round">
            <path d={`M0 ${top - 24}L${half} ${top + height - 18}q${-half / 6} 8 ${-half / 3}-2 ${-half / 6} 12 ${-half / 3} 4 ${-half / 6} 10 ${-half / 3} 0 ${-half / 6} 10 ${-half / 3} 0 ${-half / 6} 8 ${-half / 3}-4 ${-half / 6} 10 ${-half / 3} 2z`} className={main} />
          </Solid>
          {snow && <path d={`M0 ${top - 24}l${half * 0.5} ${height * 0.5}q-6 6-10-2-5 9-10 1-6 8-11-1-5 8-11-2-4 6-8 2z`} className="fill-white" />}
        </g>
      ))}
    </>
  )
}

function Birch({ foot, main, accent }) {
  return (
    <>
      {trunk(foot, 'fill-white')}
      <path d={`M-6 20h7M1 38h6M-7 ${foot - 22}h8M0 ${foot - 36}h8`} className="fill-none stroke-ink/70" strokeWidth="4" strokeLinecap="round" />
      {[[-24, 8, 24], [24, 6, 24], [0, -12, 30]].map(([x, y, r]) => ball(x, y, r, accent))}
      {[[-10, -36, 20], [14, 18, 18]].map(([x, y, r]) => ball(x, y, r, main))}
      {flecks('fill-tree-shine opacity-70', leafSpots)}
    </>
  )
}

function Willow({ foot, accent }) {
  return (
    <>
      {trunk(foot)}
      {branches}
      {[[-28, -6, 30], [28, -6, 30], [0, -22, 36]].map(([x, y, r]) => ball(x, y, r, accent))}
      {/* Long weeping strands */}
      {[-54, -40, -27, -13, 13, 27, 40, 54].map((x, i) => (
        <path key={x} d={`M${x * 0.6}-20Q${x * 1.15}-6 ${x} ${34 + (i % 3) * 14}`} className={`fill-none ${i % 2 ? 'stroke-pine' : 'stroke-canopy'}`} strokeWidth="9" strokeLinecap="round" strokeDasharray="14 2" />
      ))}
    </>
  )
}

function Palm({ foot }) {
  return (
    <>
      <path d={`M10 ${foot}Q-10 ${foot * 0.5} 0-4`} className="fill-none stroke-bark" strokeWidth="14" strokeLinecap="round" />
      <path d={`M10 ${foot}Q-10 ${foot * 0.5} 0-4`} className="fill-none stroke-black/20" strokeWidth="14" strokeDasharray="3 9" />
      {[[-150, 'fill-pine'], [-30, 'fill-pine'], [185, 'fill-canopy'], [-5, 'fill-canopy'], [-112, 'fill-canopy'], [-68, 'fill-pine']].map(([turn, colour]) => (
        <Solid key={turn} fill="hero-fall">
          <path d="M0-4Q30-30 68 4L54 0l-2 8-10-9-4 8-10-9-4 7-10-8z" transform={`rotate(${turn > 90 || turn < -90 ? turn + 12 : turn} 0 -4)`} className={colour} />
        </Solid>
      ))}
      {ball(-7, 4, 8, 'fill-bark')}
      {ball(8, 5, 8, 'fill-bark')}
    </>
  )
}

// The flat-topped tree of dry, rocky country.
function Acacia({ foot, main, accent }) {
  return (
    <>
      {trunk(foot)}
      <path d="M0 40Q-8 10-40-8M0 30Q10 6 40-8M0 20V-10" className="fill-none stroke-bark" strokeWidth="7" strokeLinecap="round" />
      {[[-38, -8, 34, main], [38, -10, 36, main], [0, -20, 42, accent]].map(([x, y, rx, colour]) => (
        <Solid key={x} fill="hero-ball"><ellipse cx={x} cy={y} rx={rx} ry="17" className={colour} /></Solid>
      ))}
    </>
  )
}

function Cactus({ foot, main }) {
  const arms = `M0 ${foot - 8}V-30M0 24h-24v-28M0 8h24v-26`
  return (
    <>
      <path d={arms} className="fill-none stroke-pine" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
      <path d={arms} className="fill-none stroke-white/25" strokeWidth="5" strokeLinecap="round" strokeDasharray="4 8" />
      {ball(0, -40, 7, main === 'fill-pine' ? 'fill-blossom' : 'fill-sunny')}
    </>
  )
}

// Garden plants. Their greens are fixed tokens, because the garden theme turns the leaf colours pink.
const around = (count) => Array.from({ length: count }, (_, i) => (360 / count) * i)

const leaf = (x, y, turn) => (
  <Solid key={`${x} ${y} ${turn}`} fill="hero-ball"><ellipse cx={x} cy={y} rx="17" ry="7" transform={`rotate(${turn} ${x} ${y})`} className="fill-forest-tree-light" /></Solid>
)

const stem = (x, top, foot) => (
  <path key={`${x} ${top}`} d={`M${x * 0.3} ${foot}Q${x * 0.4} ${(foot + top) / 2} ${x} ${top}`} className="fill-none stroke-forest-tree-light" strokeWidth="5" strokeLinecap="round" />
)

const daisy = (x, y, size, petal, heart) => (
  <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
    {around(size > 14 ? 14 : 8).map((turn) => <ellipse key={turn} cy={-size * 0.65} rx={size * 0.24} ry={size * 0.55} transform={`rotate(${turn})`} className={petal} />)}
    {ball(0, 0, size * 0.45, heart)}
  </g>
)

const tuft = (foot) => [[-30, -40], [-16, -68], [16, 68], [30, 40], [0, 90]].map(([x, turn]) => leaf(x, foot - 10, turn))

function Sunflower({ foot }) {
  const heads = [[-26, 4, 20], [4, -36, 27], [30, 14, 18]]
  // Kept shorter than the trees it stands in for.
  return (
    <g transform={`translate(0 ${foot}) scale(.65) translate(0 ${-foot})`}>
      {heads.map(([x, y]) => stem(x, y, foot))}
      {leaf(-16, 42, 30)}
      {leaf(18, 34, -30)}
      {tuft(foot)}
      {heads.map(([x, y, size]) => daisy(x, y, size, 'fill-sunny', 'fill-bark'))}
    </g>
  )
}

function Tulips({ foot }) {
  const heads = [[-34, 24, 'fill-reef-red'], [-12, -8, 'fill-owl'], [14, 8, 'fill-fox'], [36, 30, 'fill-blossom']]
  return (
    <>
      {heads.map(([x, y]) => stem(x, y, foot))}
      {tuft(foot)}
      {heads.map(([x, y, colour]) => (
        <Solid key={x} fill="hero-ball">
          <path d={`M${x - 13} ${y - 22}l7 9 6-13 6 13 7-9q6 34-13 34t-13-34z`} className={colour} />
        </Solid>
      ))}
    </>
  )
}

function RoseBush({ foot }) {
  return (
    <>
      {stem(0, 30, foot)}
      {[[-24, foot - 24, 25], [24, foot - 24, 25], [0, foot - 44, 30]].map(([x, y, r]) => ball(x, y, r, 'fill-forest-tree-light'))}
      {[[-30, foot - 34], [-6, foot - 62], [24, foot - 46], [6, foot - 28], [34, foot - 16]].map(([x, y]) => (
        <g key={`${x} ${y}`}>
          {ball(x, y, 10, 'fill-reef-red')}
          <path d={`M${x - 4} ${y}q4-7 8-1t-5 5`} className="fill-none stroke-white/60" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
    </>
  )
}

function Daisies({ foot }) {
  const heads = [[-32, 26, 'fill-white'], [-6, 0, 'fill-blossom'], [24, 20, 'fill-owl'], [40, 46, 'fill-white'], [-16, 48, 'fill-blossom']]
  return (
    <>
      {heads.map(([x, y]) => stem(x, y, foot))}
      {tuft(foot)}
      {heads.map(([x, y, petal]) => daisy(x, y, 13, petal, 'fill-gold'))}
    </>
  )
}

function Coral() {
  return (
    <>
      {[['M0 90V30Q-4 0-34-14M-4 40Q-30 34-44 46M-14 8V-24M0 34Q28 20 30-22M24 4l26-10M0 30V-40', 'stroke-pine', 15],
        ['M6 90V60Q20 44 46 40M26 46V22', 'stroke-canopy', 12]].map(([d, colour, width]) => (
        <g key={d} className="fill-none" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} className={colour} strokeWidth={width} />
          <path d={d} className="stroke-white/35" strokeWidth={width / 4} />
        </g>
      ))}
    </>
  )
}

function Kelp({ foot }) {
  return (
    <>
      {[[-22, -30], [4, -60], [26, -18]].map(([x, top]) => (
        <path key={x} d={`M${x} ${foot}q-22-22 0-${(foot - top) / 3}t0-${(foot - top) / 3}t0-${(foot - top) / 3}`} className="fill-none stroke-reef-edge" strokeWidth="13" strokeLinecap="round" />
      ))}
    </>
  )
}

const kinds = { oak: Leafy, pine: Pine, birch: Birch, willow: Willow, palm: Palm, acacia: Acacia, cactus: Cactus, sunflower: Sunflower, tulips: Tulips, roses: RoseBush, daisies: Daisies, coral: Coral, kelp: Kelp }

export default function Tree({ kind = 'oak', x, y, r, trunkBottom, crown }) {
  const snow = kind === 'snowPine'
  const Shape = snow ? Pine : kinds[kind]
  const foot = ((trunkBottom - y) * 50) / r
  return (
    <g className="motion-safe:animate-lean" style={{ transformOrigin: `${x}px ${trunkBottom}px`, animationDelay: `${-x / 90}s` }}>
      <ellipse cx={x + r * 0.25} cy={trunkBottom} rx={r * 0.9} ry={r * 0.18} className="fill-black/20" />
      <g transform={`translate(${x} ${y}) scale(${r / 50})`}>
        <Shape foot={foot} snow={snow} main={crown} accent={crown === 'fill-pine' ? 'fill-canopy' : 'fill-pine'} />
      </g>
    </g>
  )
}
