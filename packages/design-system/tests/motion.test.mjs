// The named motions are how Exo Launcher's native kit moves (exo-kit/src/components.rs and the Rune primitives it
// calls). Everything moves on the launcher's springs, which never overshoot; each motion has a reduced variant that
// only fades or lands at once.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadTokens, resolve, springAt, springCss } from '../scripts/lib/tokens.mjs'

const t = resolve(loadTokens())
const motions = new Map([...t].filter(([, v]) => v.type === 'motion').map(([p, v]) => [p.replace(/^motion\.named\./, ''), v.value]))
const spring = (n) => t.get(`motion.spring.${n}`).value.value
const SPATIAL = new Set(['scale', 'scaleX', 'translateX', 'translateY', 'translateXPercent', 'rotate'])
const all = (m) => [...m.channels, ...m.leave, ...(m.scrim ?? [])]
const same = (c, n) => c.curve.type === 'spring' && JSON.stringify(c.curve.value) === JSON.stringify(spring(n))

test('the named motions, in order', () => {
  assert.deepEqual([...motions.keys()], ['press', 'row-press', 'popover', 'sheet', 'rise', 'progress', 'spin'])
})

test('the springs are the launcher\'s: press 90 to intro 320ms, all bounce 0', () => {
  const want = { press: 90, quick: 120, base: 160, snappy: 180, popover: 190, move: 220, smooth: 260, flight: 300, intro: 320 }
  for (const [n, d] of Object.entries(want)) assert.deepEqual(spring(n), { duration: d, bounce: 0 }, n)
})

test('a critically damped spring never overshoots and never turns back', () => {
  for (const n of ['press', 'quick', 'base', 'snappy', 'popover', 'move', 'smooth', 'flight', 'intro']) {
    let prev = 0
    for (let i = 0; i <= 2000; i++) {
      const { x } = springAt(spring(n), (i / 2000) * 0.6)
      assert.ok(x <= 1 + 1e-9, `${n} overshoots at ${x}`)
      assert.ok(x >= prev - 1e-12, `${n} turns back`)
      prev = x
    }
  }
})

test('the CSS table of a spring starts at 0, ends at 1 and runs over its settling time', () => {
  const { values, ms } = springCss(spring('base'))
  assert.equal(values[0], 0)
  assert.equal(values.at(-1), 1)
  assert.ok(ms > 160 && ms < 400, `base settles in ${ms}ms`)
  assert.ok(values.every((v, i) => i === 0 || v >= values[i - 1]), 'table turns back')
})

test('stagger is 40ms and a spinner turns every 1.2s', () => {
  assert.equal(t.get('motion.stagger').value, 40)
  assert.equal(t.get('motion.activityPeriod').value, 1200)
  assert.equal(motions.get('rise').stagger, 40)
  assert.deepEqual(motions.get('spin').loops.map((l) => [l.prop, l.duration]), [['rotate', 1200]])
})

test('a press gives way at once to 0.97 (a row to 0.985) and not at all under reduced motion', () => {
  for (const [name, to] of [['press', 0.97], ['row-press', 0.985]]) {
    const m = motions.get(name)
    assert.equal(m.kind, 'state')
    assert.equal(m.trigger, 'active')
    assert.deepEqual(m.channels.map((c) => [c.prop, c.to, c.duration]), [['scale', to, 0]])
    assert.deepEqual(m.reduced.channels, [])
  }
})

test('glass that floats is there from its first frame and fades only as it leaves', () => {
  for (const name of ['popover', 'sheet']) {
    const m = motions.get(name)
    assert.ok(m.channels.every((c) => c.prop !== 'opacity'), `${name} fades its glass in`)
    assert.ok(m.leave.some((c) => c.prop === 'opacity'), `${name} does not fade out`)
    assert.ok(m.leave.every((c) => same(c, 'quick')), `${name} leaves on the quick spring`)
  }
  assert.ok(motions.get('popover').channels.every((c) => same(c, 'base')))
  assert.ok(motions.get('sheet').channels.every((c) => same(c, 'smooth')))
  assert.ok(motions.get('sheet').scrim.every((c) => same(c, 'base')))
})

test('reduced motion never slides, grows or loops', () => {
  for (const [name, m] of motions) {
    for (const c of [...m.reduced.channels, ...m.reduced.leave, ...(m.reduced.scrim ?? [])]) {
      if (c.curve.type !== 'spring' && c.duration === 0) continue
      assert.ok(!SPATIAL.has(c.prop), `${name}: reduced ${c.prop} moves`)
    }
    assert.equal((m.reduced.loops ?? []).length, 0, `${name}: reduced variant loops`)
  }
})

test('every channel but a loop or an instant change rides an Exo spring', () => {
  const exo = new Set(['press', 'quick', 'base', 'snappy', 'popover', 'move', 'smooth', 'flight', 'intro'].map((n) => JSON.stringify(spring(n))))
  for (const [name, m] of motions) {
    if (m.kind === 'state') continue
    for (const c of all(m)) {
      if (c.curve.type !== 'spring') { assert.equal(c.duration, 0, `${name}: ${c.prop} is neither sprung nor instant`); continue }
      assert.ok(exo.has(JSON.stringify(c.curve.value)), `${name}: ${c.prop} on a spring that is not Exo's`)
    }
  }
})

test('loops pause while the window is not focused', () => {
  for (const name of ['progress', 'spin']) assert.equal(motions.get(name).pauseWhenInactive, true, name)
})
