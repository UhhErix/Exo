// WCAG contrast for the text colours on the surfaces they are drawn on. Glass is measured in its plainest model, its
// black tint over the backdrop (scripts/lib/tokens.mjs › backdropThroughGlass); the worst backdrop is pure white art
// (color.backdrop.worstArt). Rune's lens and any adaptive dimming are left out, so on screen it can only be darker.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadTokens, resolve, contrastRatio, compositeOver, backdropThroughGlass } from '../scripts/lib/tokens.mjs'

const t = resolve(loadTokens())
const get = (p) => {
  const v = t.get(p)
  assert.ok(v, `missing token ${p}`)
  return v.value
}
const ink = (p) => {
  const c = get(p)
  return { r: c.components[0], g: c.components[1], b: c.components[2], a: c.alpha }
}
const VOID = { r: 0, g: 0, b: 0 }
const WORST = ink('color.backdrop.worstArt')
const fg = ink('color.fg')
const muted = ink('color.text.muted')
const faint = ink('color.text.faint')

// Exo Launcher's own thresholds (its E2E rooms and appearance suites): under 3:1 fails, under 4.5:1 warns.
const AA = 4.5
const FAIL_BELOW = 3

test('page text on Void black: white, muted and faint all pass AA (muted 10.1:1, faint 7.5:1)', () => {
  for (const [name, c, want] of [['fg', fg, 21], ['muted', muted, 10.1], ['faint', faint, 7.5]]) {
    const ratio = contrastRatio(c, VOID)
    assert.ok(ratio >= AA, `${name} on Void is ${ratio.toFixed(2)}:1`)
    assert.ok(Math.abs(ratio - want) < 0.1, `${name} on Void is ${ratio.toFixed(2)}:1, the launcher says ${want}:1`)
  }
})

test('menus and panels over the worst art: white words pass AA', () => {
  for (const tone of ['glass.menu', 'glass.panel']) {
    const under = backdropThroughGlass(WORST, get(tone))
    const ratio = contrastRatio(fg, under)
    assert.ok(ratio >= AA, `white on ${tone} over white art is ${ratio.toFixed(2)}:1`)
  }
})

test('controls and the Bar over the worst art: white words clear the fail line (they warn, at 3.5:1)', () => {
  for (const tone of ['glass.control', 'glass.bar']) {
    const ratio = contrastRatio(fg, backdropThroughGlass(WORST, get(tone)))
    assert.ok(ratio >= FAIL_BELOW, `white on ${tone} over white art is ${ratio.toFixed(2)}:1`)
  }
})

test('glass over Void black stays black enough for every text colour', () => {
  for (const tone of ['glass.bar', 'glass.control', 'glass.menu', 'glass.panel', 'glass.clearMedia']) {
    const under = backdropThroughGlass(VOID, get(tone))
    for (const [name, c] of [['fg', fg], ['muted', muted], ['faint', faint]]) {
      assert.ok(contrastRatio(c, under) >= AA, `${name} on ${tone} over Void`)
    }
  }
})

test('glass off (still fills) over the worst art: white words pass AA', () => {
  for (const tone of ['glass.control', 'glass.menu']) {
    const still = get(tone).still
    const under = compositeOver({ r: still.components[0], g: still.components[1], b: still.components[2], a: still.alpha }, WORST)
    assert.ok(contrastRatio(fg, under) >= AA, tone)
  }
})

test('compositing helper: opaque over opaque is the top colour; 50% over black halves it', () => {
  assert.deepEqual(compositeOver({ r: 1, g: 1, b: 1, a: 1 }, VOID), { r: 1, g: 1, b: 1 })
  const half = compositeOver({ r: 1, g: 1, b: 1, a: 0.5 }, VOID)
  assert.ok(Math.abs(half.r - 0.5) < 1e-9)
})

test('the contrast function matches WCAG: white on black is 21:1', () => {
  assert.ok(Math.abs(contrastRatio({ r: 1, g: 1, b: 1, a: 1 }, VOID) - 21) < 1e-9)
})
