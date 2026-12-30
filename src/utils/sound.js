import { useSyncExternalStore } from 'react'

// Every sound is made in the browser: Web Audio for nature sounds, speech synthesis for voices.
// Browsers only allow audio after a click, so call setSound(true) from a click handler.

let ctx
let master
let ambience
let stopSoundscape = null
let world = 'Default'
let speechId = 0
let muted = false // set once someone switches sound off with the speaker button
let utterance // held so the browser does not drop it before onend fires

let state = { on: false, speaker: null }
const listeners = new Set()

function update(patch) {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Current sound state: `on`, and `speaker` ('Pip', 'Luna' or null). */
export const useSound = () => useSyncExternalStore(subscribe, () => state)

const random = (min, max) => min + Math.random() * (max - min)

function setUp() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  ambience = ctx.createGain()
  ambience.connect(master)

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hush()
      ctx.suspend()
    } else if (state.on) {
      ctx.resume()
    }
  })
}

function tone(out, { freq, to = freq, at = 0, length = 0.2, volume = 0.1, type = 'sine', attack = 0.01 }) {
  const start = ctx.currentTime + at
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  osc.frequency.exponentialRampToValueAtTime(to, start + length)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(out)
  osc.start(start)
  osc.stop(start + length + 0.05)
}

function bee(out) {
  const freq = random(170, 230)
  tone(out, { freq, to: freq * 1.15, length: 2.2, volume: 0.018, type: 'sawtooth', attack: 1 })
}

const pebble = (out) => tone(out, { freq: random(120, 200), to: 60, length: 0.22, volume: 0.12 })

// Gentle calls only, with no background hiss: [sound, shortest gap, longest gap] in seconds.
const soundscapes = {
  Default: [],
  Water: [],
  Forest: [],
  'Sky & Ice': [],
  Earth: [[pebble, 1.5, 4.5]],
  Garden: [[bee, 2, 5]],
  'Coral Reef': [],
}

function startSoundscape() {
  const calls = soundscapes[world]
  const out = ctx.createGain()
  out.gain.setValueAtTime(0, ctx.currentTime)
  out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5)
  out.connect(ambience)

  const timers = calls.map(() => 0)
  const schedule = (i) => {
    const [play, min, max] = calls[i]
    timers[i] = setTimeout(() => {
      if (ctx.state === 'running') play(out)
      schedule(i)
    }, random(min, max) * 1000)
  }
  calls.forEach((_, i) => schedule(i))

  return () => {
    timers.forEach(clearTimeout)
    out.gain.cancelScheduledValues(ctx.currentTime)
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.3)
    setTimeout(() => out.disconnect(), 3000)
  }
}

/** Choose which world's background sounds play while sound is on. */
export function setSoundscape(name) {
  if (name === world) return
  world = name
  if (!state.on) return
  stopSoundscape?.()
  stopSoundscape = startSoundscape()
}

export function setSound(on) {
  if (on === state.on) return
  if (on && !ctx) setUp()
  update({ on })
  if (on) ctx.resume()
  else hush()
  master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.08)
  stopSoundscape?.()
  stopSoundscape = on ? startSoundscape() : null
}

export function toggleSound() {
  muted = state.on
  setSound(!state.on)
}

/** Turns sound on for something that should be heard, unless the speaker button switched it off. */
export function soundUnlessMuted() {
  if (!muted) setSound(true)
}

/** Soft water "dip" for pointing at something; a higher step is a higher dip. */
export function playDip(step = 0) {
  if (!state.on) return
  const freq = 300 * 2 ** ((step * 2) / 12)
  tone(master, { freq, to: freq * 2.1, length: 0.12, volume: 0.13 })
}

/** Bubble pop for a press. */
export function playPop() {
  if (!state.on) return
  tone(master, { freq: 760, to: 210, length: 0.1, volume: 0.18 })
  tone(master, { freq: 420, to: 1150, at: 0.06, length: 0.09, volume: 0.1 })
}

const voices = {
  Pip: { pitch: 1.55, rate: 1.05, prefer: /jenny|aria|zira|samantha|google us english/i },
  Luna: { pitch: 0.85, rate: 0.88, prefer: /sonia|libby|hazel|google uk english female|david|daniel/i },
}

// Browsers load the voice list lazily; asking early means it is ready when Pip speaks.
window.speechSynthesis?.getVoices()

function findVoice(who) {
  const english = window.speechSynthesis.getVoices().filter(({ lang }) => lang.startsWith('en'))
  return english.find(({ name }) => voices[who].prefer.test(name)) ?? english[0] ?? null
}

/** Stop talking. */
export function hush() {
  speechId++
  window.speechSynthesis?.cancel()
  if (ambience) ambience.gain.setTargetAtTime(1, ctx.currentTime, 0.4)
  if (state.speaker) update({ speaker: null })
}

/** Speak lines in order, as [['Pip', 'Hello'], ['Luna', 'Hoo']]. Replaces anything being said. */
export function say(lines) {
  hush()
  if (!state.on || !window.speechSynthesis) return
  const id = speechId
  ambience.gain.setTargetAtTime(0.3, ctx.currentTime, 0.2)

  const next = (i) => {
    if (id !== speechId) return
    if (i === lines.length) return hush()
    const [who, text] = lines[i]
    utterance = new SpeechSynthesisUtterance(text.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim())
    utterance.voice = findVoice(who)
    utterance.lang = utterance.voice?.lang ?? 'en-US'
    utterance.pitch = voices[who].pitch
    utterance.rate = voices[who].rate
    utterance.onstart = () => id === speechId && update({ speaker: who })
    utterance.onend = () => next(i + 1)
    utterance.onerror = () => next(i + 1)
    window.speechSynthesis.speak(utterance)
  }
  next(0)
}
