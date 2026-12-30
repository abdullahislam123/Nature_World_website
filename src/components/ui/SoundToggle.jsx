import { Volume2, VolumeX } from 'lucide-react'
import { toggleSound, useSound } from '../../utils/sound'

/** Round speaker button; rings ripple out of it while sound is on. */
export default function SoundToggle({ onClick, className = '' }) {
  const { on } = useSound()
  const Icon = on ? Volume2 : VolumeX
  return (
    <button type="button" onClick={(event) => {
      toggleSound()
      onClick?.(event)
    }} aria-label={on ? 'Turn sound off' : 'Turn sound on'} className={`relative grid size-12 shrink-0 cursor-pointer place-items-center rounded-full border-2 transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink active:translate-y-0.5 motion-safe:hover:animate-jelly ${on ? 'border-gold-edge bg-gold text-gold-ink shadow-[0_0.25rem_0_var(--color-gold-edge)]' : 'border-sand bg-white text-ink-muted shadow-[0_0.25rem_0_var(--color-sand-edge)]'} ${className}`}>
      {on && <span className="absolute inset-0 rounded-full border-3 border-gold motion-safe:animate-ping motion-safe:[animation-duration:2s] motion-reduce:hidden" aria-hidden="true" />}
      <Icon className="size-5.5" aria-hidden="true" />
    </button>
  )
}
