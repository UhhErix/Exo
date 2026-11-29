// Reads tokens/tokens.json (W3C design tokens: $type, $value, $extensions) and resolves it: references become values,
// {value, unit} dimensions and durations become numbers. Also the colour maths the contrast tests use. No dependencies.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
export const TOKENS_FILE = path.resolve(here, '../../tokens/tokens.json')

export function loadTokens(file = TOKENS_FILE) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

// Every leaf (an object with $value), by dotted path.
export function flatten(tree, prefix = [], out = new Map()) {
  for (const [key, node] of Object.entries(tree)) {
    if (key.startsWith('$') || !node || typeof node !== 'object') continue
    const at = [...prefix, key]
    if ('$value' in node) out.set(at.join('.'), node)
    else flatten(node, at, out)
  }
  return out
}

const REF = /^\{([^}]+)\}$/

// The dotted paths a value refers to, anywhere inside it.
export function refsIn(value, out = []) {
  if (typeof value === 'string') {
    const m = REF.exec(value)
    if (m) out.push(m[1])
  } else if (Array.isArray(value)) {
    for (const v of value) refsIn(v, out)
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) refsIn(v, out)
  }
  return out
}

// Resolved tokens: Map path -> { type, value, ext, description }. A {value, unit} object collapses to its number.
export function resolve(tree) {
  const leaves = flatten(tree)
  const done = new Map()
  const busy = new Set()

  const token = (p) => {
    if (done.has(p)) return done.get(p).value
    if (busy.has(p)) throw new Error(`reference cycle through ${p}`)
    const leaf = leaves.get(p)
    if (!leaf) throw new Error(`no token at ${p}`)
    busy.add(p)
    let value = subst(leaf.$value)
    // A curve keeps its kind, so a motion's channel says whether it is a cubic-bezier or a spring.
    if (leaf.$type === 'cubicBezier') value = { type: 'cubicBezier', value }
    if (leaf.$type === 'spring') value = { type: 'spring', value }
    busy.delete(p)
    done.set(p, { type: leaf.$type, value, ext: leaf.$extensions?.exo ?? {}, description: leaf.$description ?? '' })
    return value
  }

  const subst = (x) => {
    if (typeof x === 'string') {
      const m = REF.exec(x)
      return m ? token(m[1]) : x
    }
    if (Array.isArray(x)) return x.map(subst)
    if (x && typeof x === 'object') {
      if (typeof x.value === 'number' && typeof x.unit === 'string') return x.value
      const o = {}
      for (const [k, v] of Object.entries(x)) o[k] = subst(v)
      return o
    }
    return x
  }

  for (const p of leaves.keys()) token(p)
  return done
}

export function hexOf(components) {
  return '#' + components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')
}

// WCAG 2.x relative luminance of an opaque sRGB colour with components in [0,1].
export function luminance({ r, g, b }) {
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

// Source-over: fg (alpha a, default 1) over an opaque bg.
export function compositeOver(fg, bg) {
  const a = fg.a ?? 1
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) }
}

export function contrastRatio(fg, bg) {
  const top = compositeOver(fg, bg)
  const l1 = luminance(top)
  const l2 = luminance(bg)
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

// What a glass tone shows of an opaque backdrop: its black tint laid over it. A flat backdrop looks the same blurred,
// and the backdrops here are neutral greys, so frost and saturation change nothing and are not applied. Rune's lens
// (refraction, bevel, specular) and any adaptive dimming are not modelled, so this is the plainest case.
export function backdropThroughGlass(backdrop, glass) {
  const tint = glass.tint
  return compositeOver({ r: tint.components[0], g: tint.components[1], b: tint.components[2], a: tint.alpha }, backdrop)
}

// A spring as Rune defines it (rune-motion Spring::new(duration, bounce), SwiftUI's mapping): mass 1, omega = 2 pi /
// duration, zeta = 1 - bounce (bounce >= 0) or 1 / (1 + bounce). duration is in ms here, as the tokens hold it.
export function springParts({ duration, bounce }) {
  const omega = (2 * Math.PI) / (duration / 1000)
  const zeta = bounce >= 0 ? 1 - bounce : 1 / (1 + bounce)
  return { omega, zeta }
}

// The unit step from rest: position and velocity t seconds after it starts.
export function springAt(spring, t) {
  const { omega: w, zeta: z } = springParts(spring)
  if (Math.abs(z - 1) < 1e-9) {
    const e = Math.exp(-w * t)
    return { x: 1 - (1 + w * t) * e, v: w * w * t * e }
  }
  if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z)
    const e = Math.exp(-z * w * t)
    const c = Math.cos(wd * t)
    const s = Math.sin(wd * t)
    return { x: 1 - e * (c + ((z * w) / wd) * s), v: e * ((z * w) * (c + ((z * w) / wd) * s) - (-wd * s + z * w * c)) }
  }
  const q = w * Math.sqrt(z * z - 1)
  const r1 = -z * w + q
  const r2 = -z * w - q
  const e1 = Math.exp(r1 * t)
  const e2 = Math.exp(r2 * t)
  return { x: 1 - (r2 * e1 - r1 * e2) / (r2 - r1), v: -(r2 * r1 * e1 - r1 * r2 * e2) / (r2 - r1) }
}

// Seconds until the step stays within eps of its target and its speed under 10 eps per second (Rune's
// settling_duration), found on a 0.1ms grid.
export function springSettle(spring, eps = 0.002) {
  const dt = 0.0001
  let last = 0
  for (let t = 0; t < 10; t += dt) {
    const { x, v } = springAt(spring, t)
    if (Math.abs(1 - x) > eps || Math.abs(v) > eps * 10) last = t + dt
  }
  return last
}

// The spring baked into a CSS linear() easing and its duration, as Rune's Spring::css_linear does it: sampled at
// 60 per second over the settling time (eps 0.002), values to three decimals.
export function springCss(spring) {
  const total = Math.max(springSettle(spring, 0.002), 1 / 60)
  const n = Math.min(240, Math.max(2, Math.ceil(total * 60)))
  const values = [0]
  for (let i = 1; i < n; i++) values.push(Math.round(springAt(spring, (total * i) / n).x * 1000) / 1000)
  values.push(1)
  return { values, ms: Math.round(total * 1000) }
}
