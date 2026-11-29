// Token schema: every leaf is typed, every reference resolves, values are in range, and every Exo spring is critically
// damped, as the launcher's are.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadTokens, flatten, refsIn, resolve, hexOf } from '../scripts/lib/tokens.mjs'

const raw = loadTokens()
const leaves = flatten(raw)
const TYPES = new Set(['color', 'dimension', 'duration', 'cubicBezier', 'fontFamily', 'fontWeight', 'number', 'typography', 'glass', 'spring', 'motion'])
const SCREAMING = /^[A-Z][A-Z0-9_]*$/
const CSS_VAR = /^--exo-[a-z0-9-]+$/

test('every leaf has a known $type and a $value', () => {
  assert.ok(leaves.size > 150, `only ${leaves.size} tokens`)
  for (const [p, leaf] of leaves) {
    assert.ok(TYPES.has(leaf.$type), `${p}: unknown $type ${leaf.$type}`)
    assert.ok('$value' in leaf, `${p}: no $value`)
  }
})

test('every reference points at a token that exists', () => {
  for (const [p, leaf] of leaves) {
    for (const ref of refsIn(leaf.$value)) assert.ok(leaves.has(ref), `${p} refers to {${ref}}, which does not exist`)
  }
})

test('references resolve without a cycle', () => {
  assert.doesNotThrow(() => resolve(raw))
})

test('colors: sRGB components in [0,1], alpha in [0,1], hex matches the components', () => {
  const resolved = resolve(raw)
  for (const [p, t] of resolved) {
    const list = t.type === 'color' ? [t.value] : t.type === 'glass' ? [t.value.tint, t.value.still] : []
    for (const c of list) {
      assert.equal(c.colorSpace, 'srgb', p)
      assert.equal(c.components.length, 3, p)
      for (const v of c.components) assert.ok(v >= 0 && v <= 1, `${p} component ${v}`)
      assert.ok(c.alpha >= 0 && c.alpha <= 1, `${p} alpha ${c.alpha}`)
      if (c.hex) assert.equal(c.hex, hexOf(c.components), p)
    }
  }
})

test('durations are non-negative milliseconds, dimensions are px', () => {
  for (const [p, leaf] of leaves) {
    if (leaf.$type === 'duration') assert.equal(leaf.$value.unit, 'ms', p)
    if (leaf.$type === 'duration') assert.ok(leaf.$value.value >= 0, p)
    if (leaf.$type === 'dimension') assert.equal(leaf.$value.unit, 'px', p)
  }
})

test('cubic-bezier: four numbers, x between 0 and 1 (CSS requires it)', () => {
  for (const [p, leaf] of leaves) {
    if (leaf.$type !== 'cubicBezier') continue
    const [x1, y1, x2, y2] = leaf.$value
    assert.equal(leaf.$value.length, 4, p)
    assert.ok(x1 >= 0 && x1 <= 1 && x2 >= 0 && x2 <= 1, `${p}: x out of [0,1]`)
    assert.ok([y1, y2].every(Number.isFinite), p)
  }
})

test('springs: a positive duration in ms and a bounce in (-1, 1); every Exo spring has bounce 0', () => {
  let exo = 0
  for (const [p, leaf] of leaves) {
    if (leaf.$type !== 'spring') continue
    const { duration, bounce } = leaf.$value
    assert.equal(duration.unit, 'ms', p)
    assert.ok(duration.value > 0, p)
    assert.ok(bounce > -1 && bounce < 1, p)
    if (leaf.$extensions?.exo?.rust) {
      exo++
      assert.equal(bounce, 0, `${p} bounces`)
    }
  }
  assert.equal(exo, 9)
})

test('typography: a family, a size from the scale, a weight', () => {
  const resolved = resolve(raw)
  const sizes = new Set([10, 12, 13, 15, 20, 28, 32])
  for (const [p, t] of resolved) {
    if (t.type !== 'typography') continue
    assert.equal(t.value.fontFamily[0], 'Geist', p)
    assert.ok(sizes.has(t.value.fontSize), `${p}: ${t.value.fontSize}px is not on the scale`)
    assert.ok(t.value.fontWeight >= 100 && t.value.fontWeight <= 900, p)
  }
})

test('extension names are unique and well formed (Rust consts, CSS custom properties)', () => {
  const rust = new Map()
  const css = new Map()
  for (const [p, leaf] of leaves) {
    const ext = leaf.$extensions?.exo ?? {}
    if (ext.rust) {
      assert.match(ext.rust, SCREAMING, `${p}: rust name ${ext.rust}`)
      assert.ok(!rust.has(ext.rust), `${p}: rust name ${ext.rust} also on ${rust.get(ext.rust)}`)
      rust.set(ext.rust, p)
    }
    if (ext.css) {
      assert.match(ext.css, CSS_VAR, `${p}: css name ${ext.css}`)
      assert.ok(!css.has(ext.css), `${p}: css name ${ext.css} also on ${css.get(ext.css)}`)
      css.set(ext.css, p)
    }
  }
  assert.ok(rust.size >= 140, `only ${rust.size} rust names`)
})

test('every motion is typed: kind, channels or loops, and a reduced variant with both lists', () => {
  const resolved = resolve(raw)
  for (const [p, t] of resolved) {
    if (t.type !== 'motion') continue
    const m = t.value
    assert.ok(['enter', 'state'].includes(m.kind), `${p}: kind ${m.kind}`)
    assert.ok(m.channels.length + (m.loops ?? []).length > 0, `${p}: nothing moves`)
    assert.ok(Array.isArray(m.leave), `${p}: no leave channels`)
    assert.ok(m.reduced && Array.isArray(m.reduced.channels) && Array.isArray(m.reduced.leave), `${p}: no reduced variant`)
    if (m.kind === 'state') assert.ok(['hover', 'active'].includes(m.trigger), `${p}: state needs a trigger`)
    for (const c of [...m.channels, ...m.leave, ...(m.scrim ?? []), ...(m.loops ?? [])]) {
      assert.ok(c.curve && (c.curve.type === 'cubicBezier' || c.curve.type === 'spring'), `${p}: curve`)
      if (c.curve.type === 'cubicBezier') assert.ok(Number.isFinite(c.duration) && c.duration >= 0, `${p}: a linear channel needs a duration`)
    }
  }
})
