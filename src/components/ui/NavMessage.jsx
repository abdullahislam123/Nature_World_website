import { useSound } from '../../utils/sound'
import { Fox, Owl } from './Mascots'

const characters = {
  Pip: { Art: Fox, viewBox: '575 340 170 192', ring: 'border-fox', name: 'text-fox' },
  Luna: { Art: Owl, viewBox: '797 370 176 172', ring: 'border-owl', name: 'text-owl' },
}

/**
 * The note under the navbar. With `who`, that character shows and says it in a speech box;
 * without, it is a small pill under the button, `right` pixels in from the navbar's edge.
 */
export default function NavMessage({ who, text, right }) {
  const { speaker } = useSound()

  if (!who) {
    return (
      <p role="status" style={{ right }} className="absolute top-full mt-2 w-max max-w-64 origin-top-right rounded-2xl border-2 border-white bg-ink px-3.5 py-2 text-[0.8125rem] font-bold text-white shadow-nav motion-safe:animate-pop">{text}</p>
    )
  }

  const { Art, viewBox, ring, name } = characters[who]
  return (
    <div role="status" className={`absolute inset-x-0 top-full mx-auto mt-3 flex w-[min(26rem,100%)] origin-top items-center gap-3 rounded-[1.5rem] border-3 bg-white py-3 pr-4 pl-3 shadow-nav motion-safe:animate-pop ${ring}`}>
      <svg viewBox={viewBox} className="size-20 shrink-0 overflow-visible" aria-hidden="true"><Art talking={speaker === who} /></svg>
      <div>
        <p className={`font-display text-xs font-extrabold tracking-[.12em] uppercase ${name}`}>{who}</p>
        <p className="font-bubble text-[0.9375rem] leading-snug font-bold text-ink">{text}</p>
      </div>
    </div>
  )
}
