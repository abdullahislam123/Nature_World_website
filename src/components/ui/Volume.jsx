import { cloneElement } from 'react'

// Light from the top left: see-through shading laid over flat SVG shapes, so it works on any theme colour.
/** `strength` turns the whole 3D effect up or down; 1 is what the scenery uses. */
export function VolumeDefs({ id, strength = 1 }) {
  return (
    <defs>
      <radialGradient id={`${id}-ball`} cx=".36" cy=".3" r=".78">
        <stop offset="0" stopColor="white" stopOpacity={.55 * strength} />
        <stop offset=".35" stopColor="white" stopOpacity={.1 * strength} />
        <stop offset=".65" stopColor="black" stopOpacity="0" />
        <stop offset="1" stopColor="black" stopOpacity={.38 * strength} />
      </radialGradient>
      <linearGradient id={`${id}-round`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="black" stopOpacity={.12 * strength} />
        <stop offset=".3" stopColor="white" stopOpacity={.35 * strength} />
        <stop offset=".6" stopColor="black" stopOpacity="0" />
        <stop offset="1" stopColor="black" stopOpacity={.4 * strength} />
      </linearGradient>
      <linearGradient id={`${id}-fall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="white" stopOpacity={.32 * strength} />
        <stop offset=".4" stopColor="white" stopOpacity="0" />
        <stop offset="1" stopColor="black" stopOpacity={.3 * strength} />
      </linearGradient>
    </defs>
  )
}

/** Draws a shape and then its shading: `fill` is one of the gradients above. */
export function Solid({ fill, shade, children }) {
  return (
    <>
      {children}
      {cloneElement(children, { className: shade, fill: `url(#${fill})` })}
    </>
  )
}
