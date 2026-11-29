// dist/index.html: the living style page. Every token table is rendered from tokens/tokens.json; the samples use only
// dist/exo.css's and dist/exo-glass.css's classes and custom properties. Each named motion is playable and honours
// Reduce motion through CSS.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolve, springCss } from './tokens.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const ICONS = path.resolve(here, '../../icons')
const ICON_NAMES = ['check', 'play', 'search', 'settings', 'bell', 'heart', 'plus', 'download', 'chevron-right', 'music']

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const fmt = (n) => String(Number(n.toFixed(6)))
const hexOf = (c) => (c.alpha === 1 ? c.hex : `rgb(${c.components.map((v) => Math.round(v * 255)).join(' ')} / ${fmt(c.alpha)})`)
const kebab = (s) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)

function icon(name, cls = '') {
  const svg = fs.readFileSync(path.join(ICONS, `${name}.svg`), 'utf8')
  return svg.replace('<svg ', `<svg class="exo-icon ${cls}" aria-hidden="true" `).replace(/\s+stroke="#000"/, '')
}

const springWords = (s) => `spring ${fmt(s.duration)}ms, bounce ${fmt(s.bounce)}, settles in ${springCss(s).ms}ms`

function describe(tok) {
  switch (tok.type) {
    case 'color': return hexOf(tok.value)
    case 'dimension': return `${fmt(tok.value)}px`
    case 'duration': return `${fmt(tok.value)}ms`
    case 'number': case 'fontWeight': return fmt(tok.value)
    case 'fontFamily': return tok.value.join(', ')
    case 'cubicBezier': return `cubic-bezier(${tok.value.value.map(fmt).join(', ')})`
    case 'spring': return springWords(tok.value.value)
    case 'glass': return `frost ${fmt(tok.value.frost)}, saturation ${fmt(tok.value.saturation)}, black tint ${fmt(tok.value.tint.alpha)}, refraction ${fmt(tok.value.refraction)}, bevel ${fmt(tok.value.bevel)}${tok.value.shadow ? ', shadow' : ''}`
    case 'typography': return `${fmt(tok.value.fontSize)}px, ${fmt(tok.value.fontWeight)}${tok.value.lineHeight ? `, line ${fmt(tok.value.lineHeight)}` : ''}`
    default: return ''
  }
}

function tokenTable(t, prefix, title) {
  const rows = [...t].filter(([p]) => p.startsWith(prefix + '.') && !p.includes('.named.'))
  if (!rows.length) return ''
  return `<section><h2>${esc(title)}</h2><table class="tbl"><thead><tr><th>Token</th><th>Value</th><th>CSS</th><th>Rust</th></tr></thead><tbody>${rows
    .map(([p, tok]) => `<tr><td><code>${esc(p)}</code></td><td>${esc(describe(tok))}</td><td><code>${esc(tok.ext.css ?? '')}</code></td><td><code>${esc(tok.ext.rust ?? '')}</code></td></tr>`)
    .join('')}</tbody></table></section>`
}

function swatches(t) {
  const colors = [...t].filter(([, tok]) => tok.type === 'color' && tok.ext.css)
  return `<section><h2>Colour</h2><p class="lede">Void black is the page and its panels. Lines and fills are white or black at an alpha, so one value holds on any backdrop. Every colour is one of these.</p><div class="swatches">${colors
    .map(([p, tok]) => `<div class="swatch"><div class="chip" style="background: var(${tok.ext.css})"></div><div><code>${esc(p)}</code><br>${esc(hexOf(tok.value))}</div></div>`)
    .join('')}</div></section>`
}

function glassSamples(t) {
  const backdrop = 'background: linear-gradient(120deg, #ff6b4a 0%, #3b5bdb 40%, #20c997 70%, #f8f9fa 100%)'
  const glasses = [...t].filter(([, tok]) => tok.type === 'glass')
  return `<section><h2>Liquid Glass</h2><p class="lede">Only on what floats and on the controls; the page and its panels stay black. Each glass blurs what is behind it and nothing else. Each sits on the same bright backdrop here. The CSS leaves out Rune's lens (refraction, bevel, specular) and its shadow.</p>
  <div class="glass-grid" style="${backdrop}">
${glasses.map(([p, tok]) => `    <div class="glass-sample exo-glass--${kebab(p.split('.').pop())}" style="border-radius: var(--exo-radius-card)"><b>${esc(p.split('.').pop())}</b><span>${esc(tok.description)}</span></div>`).join('\n')}
  </div></section>`
}

function typeScale(t) {
  const styles = [...t].filter(([, tok]) => tok.type === 'typography')
  return `<section><h2>Type</h2><p class="lede">Geist everywhere. Nine styles, nothing in between: 10, 12, 13, 15, 20, 28 and 32, scaled by the text size. Sentence case; section names are the only bold.</p>
  <div class="type">
${styles.map(([p, tok]) => `    <div class="exo-type-${kebab(p.split('.').pop())}">${esc(p.split('.').pop())} ${esc(describe(tok))}</div>`).join('\n')}
    <div class="exo-type-body exo-tabular">Tabular 0123456789 111 111</div>
  </div></section>`
}

function controls() {
  return `<section><h2>Controls</h2><p class="lede">Buttons, a field, a switch, and a card on the page: a card is black with its line, never glass.</p>
  <div class="controls">
    <button class="btn btn--primary exo-motion-press" type="button">Primary</button>
    <button class="btn exo-glass exo-motion-press" type="button">Secondary</button>
    <button class="btn btn--quiet exo-motion-press" type="button">Quiet</button>
    <button class="btn btn--danger exo-motion-press" type="button">Delete</button>
    <label class="field exo-glass"><span class="exo-icon">${icon('search')}</span><input type="text" placeholder="Search" aria-label="Search sample"></label>
    <button class="switch" role="switch" aria-checked="true" type="button" aria-label="Sample switch"><span class="switch__thumb"></span></button>
  </div>
  <div class="cards">
    <article class="card">
      <h3>Card</h3><p>A card is 14px, black with a breath of white and its line.</p>
      <div class="rows"><div class="row exo-motion-row-press"><span>Row</span><span class="exo-icon">${icon('chevron-right')}</span></div><div class="row exo-motion-row-press"><span>Second row</span><span class="exo-icon">${icon('download')}</span></div></div>
    </article>
  </div></section>`
}

function icons() {
  return `<section><h2>Icons</h2><p class="lede">Exo Launcher draws Keyline Icons v3 Rounded in its native UI (a 1.3 line on the 24 grid under 24px, 1.5 from 24px) and Lucide in classic React. The samples here are the Tabler outlines kept in <code>icons/</code>, drawn at Keyline's line.</p>
  <div class="icons">${ICON_NAMES.map((n) => `<figure>${icon(n, 'exo-icon--large')}<figcaption>${esc(n)}</figcaption></figure>`).join('')}</div></section>`
}

function motionSpecs(t) {
  const words = (c) => (c.curve.type === 'spring' ? springWords(c.curve.value) : c.duration ? `${fmt(c.duration)}ms linear` : 'at once')
  const rows = [...t].filter(([, tok]) => tok.type === 'motion').map(([p, tok]) => {
    const m = tok.value
    const chans = [...m.channels, ...(m.loops ?? [])].map((c) => `${c.prop} ${fmt(c.from)}→${fmt(c.to)} · ${words(c)}`).join('; ')
    const red = [...m.reduced.channels, ...m.reduced.leave].length ? [...m.reduced.channels, ...m.reduced.leave].map((c) => `${c.prop} (${words(c)})`).join(', ') : 'no motion, the change lands at once'
    return `<tr><td><code>${esc(p.split('.').pop())}</code></td><td>${esc(m.kind)}${m.trigger ? ` · on ${esc(m.trigger)}` : ''}</td><td>${esc(chans)}</td><td>${esc(red)}</td></tr>`
  })
  return `<section><h2>Motion</h2><p class="lede">Everything moves on springs that never overshoot (bounce 0), from press 90ms to intro 320ms. Glass that floats is there from its first frame and only fades as it leaves. Under Reduce motion nothing slides, grows or loops.</p>
  <table class="tbl"><thead><tr><th>Motion</th><th>Kind</th><th>Channels (property, from→to, curve)</th><th>Reduced</th></tr></thead><tbody>${rows.join('')}</tbody></table>
  <div class="demos">
    <div class="demo"><h3>Popover</h3><div class="demo__stage"><div id="pop" class="pop exo-glass--menu" hidden><b>A menu</b><span>Grows from its trigger.</span></div></div><button class="btn btn--quiet" id="pop-btn" type="button">Open</button></div>
    <div class="demo"><h3>Sheet</h3><div class="demo__stage"><div id="scrim" class="scrim" hidden></div><div id="sheet" class="sheet exo-glass--panel" hidden><b>A sheet</b><span>Settles from 0.965 and 10px low.</span></div></div><button class="btn btn--quiet" id="sheet-btn" type="button">Open</button></div>
    <div class="demo"><h3>Rise</h3><div class="demo__stage"><ul id="list" class="list">${[1, 2, 3, 4, 5, 6].map((i) => `<li class="row">Item ${i}</li>`).join('')}</ul></div><button class="btn btn--quiet" data-replay-list="list" type="button">Replay</button></div>
    <div class="demo"><h3>Progress</h3><div class="demo__stage"><div class="bars"><div class="bar"><div id="bar-fill" class="bar__fill"></div></div><div class="bar"><div class="bar__seg exo-motion-progress-loop-0"></div></div></div></div><button class="btn btn--quiet" id="bar-btn" type="button">Run</button></div>
    <div class="demo"><h3>Spin</h3><div class="demo__stage"><span class="spinner exo-motion-spin-loop-0"></span></div><span class="hint">One turn every 1.2s.</span></div>
    <div class="demo"><h3>Press</h3><div class="demo__stage"><button class="btn btn--primary exo-motion-press" type="button">Press and hold</button></div><span class="hint">0.97 while held, sprung back on release.</span></div>
  </div></section>`
}

const SCRIPT = `
const root = document.documentElement
const cssVar = (n) => getComputedStyle(root).getPropertyValue(n).trim()
const ms = (v) => parseFloat(v) || 0
const play = (el, add, ...remove) => { el.classList.remove(...remove); void el.offsetWidth; el.classList.add(add) }
document.querySelectorAll('[data-replay-list]').forEach((b) => b.addEventListener('click', () => {
  const list = document.getElementById(b.dataset.replayList)
  ;[...list.children].forEach((li, i) => { li.style.setProperty('--exo-index', i); play(li, 'exo-motion-rise', 'exo-motion-rise') })
}))
const toggle = (btnId, elId, cls, scrimId) => {
  const btn = document.getElementById(btnId), el = document.getElementById(elId), scrim = scrimId && document.getElementById(scrimId)
  let open = false
  btn.addEventListener('click', () => {
    open = !open
    if (open) {
      el.hidden = false; play(el, cls, cls + '-leave')
      if (scrim) { scrim.hidden = false; play(scrim, cls + '-scrim') }
      btn.textContent = 'Close'
    } else {
      play(el, cls + '-leave', cls)
      if (scrim) scrim.hidden = true
      btn.textContent = 'Open'
      setTimeout(() => { if (!open) el.hidden = true }, ms(cssVar('--exo-spring-quick-dur')))
    }
  })
}
toggle('pop-btn', 'pop', 'exo-motion-popover')
toggle('sheet-btn', 'sheet', 'exo-motion-sheet', 'scrim')
const fill = document.getElementById('bar-fill')
document.getElementById('bar-btn').addEventListener('click', () => play(fill, 'exo-motion-progress', 'exo-motion-progress'))
`

export function renderHtml(tree) {
  const t = resolve(tree)
  return `<!doctype html>
<html lang="en" data-exo-motion="">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Exo design system</title>
<link rel="stylesheet" href="exo.css">
<link rel="stylesheet" href="exo-glass.css">
<style>
  [hidden] { display: none !important; }
  body { margin: 0; min-height: 100vh; padding: 0 var(--exo-page-gutter) var(--exo-page-gutter); }
  main { max-width: 1200px; margin: 0 auto; }
  h1 { font-size: var(--exo-size-first-run); font-weight: var(--exo-weight-bold); margin: 48px 0 8px; }
  h2 { font-size: var(--exo-size-title); font-weight: var(--exo-weight-semibold); margin: 56px 0 12px; border-top: 1px solid var(--exo-hairline); padding-top: 24px; }
  h3 { font-size: var(--exo-size-body); font-weight: var(--exo-weight-semibold); margin: 0 0 12px; }
  .lede { color: var(--exo-text-muted); font-size: var(--exo-size-body); max-width: 70ch; margin: 0 0 20px; }
  code { font-family: var(--exo-font-mono); font-size: var(--exo-size-small); color: var(--exo-text-muted); }
  .tbl { width: 100%; border-collapse: collapse; font-size: var(--exo-size-small); }
  .tbl th, .tbl td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--exo-hairline); vertical-align: top; }
  .tbl th { color: var(--exo-text-muted); font-weight: var(--exo-weight-medium); }
  .swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
  .swatch { display: flex; gap: 12px; align-items: center; font-size: var(--exo-size-small); }
  .chip { width: 44px; height: 44px; border-radius: var(--exo-radius-card); box-shadow: inset 0 0 0 1px var(--exo-hairline); flex: none; }
  .glass-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; padding: 24px; border-radius: var(--exo-radius-panel); }
  .glass-sample { padding: 20px; display: grid; gap: 6px; min-height: 120px; align-content: start; }
  .glass-sample span { font-size: var(--exo-size-small); }
  .glass-sample b { font-weight: var(--exo-weight-medium); }
  .type { display: grid; gap: 14px; }
  .controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .btn { height: var(--exo-btn-h); padding: 0 var(--exo-btn-pad-x); border: 0; border-radius: var(--exo-radius-pill); color: var(--exo-text); font: inherit; font-size: var(--exo-size-body); font-weight: var(--exo-weight-medium); cursor: pointer; }
  .btn--primary { background-color: var(--exo-text); color: var(--exo-text-on-primary); }
  .btn--primary:hover { background-image: linear-gradient(var(--exo-primary-hover), var(--exo-primary-hover)); }
  .btn--primary:active { background-image: linear-gradient(var(--exo-primary-press), var(--exo-primary-press)); }
  .btn--quiet { background-color: transparent; }
  .btn--quiet:hover { background-color: var(--exo-hover); }
  .btn--quiet:active { background-color: var(--exo-pressed); }
  .btn--danger { background-color: var(--exo-danger); color: var(--exo-bad); box-shadow: inset 0 0 0 1px var(--exo-danger-border); }
  .btn--danger:hover { background-color: var(--exo-danger-hover); }
  .btn--danger:active { background-color: var(--exo-danger-press); }
  .field { display: inline-flex; align-items: center; gap: 8px; height: var(--exo-search-field-h); padding: 0 12px; border-radius: var(--exo-radius-pill); color: var(--exo-text-muted); }
  .field input { background: transparent; border: 0; color: var(--exo-text); font: inherit; font-size: var(--exo-size-body); outline: none; width: 180px; }
  .switch { position: relative; width: var(--exo-switch-w); height: var(--exo-switch-h); border: 0; border-radius: var(--exo-radius-pill); background: var(--exo-track); padding: 0; cursor: pointer; }
  .switch[aria-checked="true"] { background: var(--exo-good); }
  .switch__thumb { position: absolute; top: 2px; left: 2px; width: var(--exo-switch-knob); height: var(--exo-switch-knob); border-radius: 50%; background: var(--exo-text); transition: translate var(--exo-spring-move-dur) var(--exo-spring-move); }
  .switch[aria-checked="true"] .switch__thumb { translate: 16px 0; }
  .cards { display: flex; flex-wrap: wrap; gap: 20px; margin-top: 24px; align-items: flex-start; }
  .card { width: 300px; padding: var(--exo-card-pad-y) var(--exo-card-pad-x); border-radius: var(--exo-radius-card); background: var(--exo-surface-card); box-shadow: inset 0 0 0 1px var(--exo-card-border); }
  .card p { color: var(--exo-text-muted); font-size: var(--exo-size-small); margin: 0 0 12px; }
  .rows .row { display: flex; justify-content: space-between; align-items: center; min-height: var(--exo-menu-row-min-h); border-top: 1px solid var(--exo-hairline); font-size: var(--exo-size-body); }
  .rows .row:hover { background: var(--exo-hover); }
  .icons { display: flex; flex-wrap: wrap; gap: 20px; }
  .icons figure { margin: 0; display: grid; justify-items: center; gap: 6px; color: var(--exo-text-muted); font-size: var(--exo-size-small); }
  .icons .exo-icon { color: var(--exo-text); }
  .demos { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; margin-top: 24px; }
  .demo { display: grid; gap: 12px; align-content: start; }
  .demo__stage { position: relative; height: 160px; border-radius: var(--exo-radius-card); background: linear-gradient(160deg, #3b5bdb, #111); overflow: hidden; display: grid; place-items: center; }
  .pop { position: absolute; right: 12px; top: 12px; width: 180px; padding: var(--exo-menu-surface-pad) var(--exo-menu-row-pad-x); border-radius: var(--exo-radius-card); display: grid; gap: 4px; transform-origin: top right; }
  .pop span, .sheet span { font-size: var(--exo-size-small); color: var(--exo-text-muted); }
  .list { list-style: none; margin: 0; padding: 0 12px; display: grid; gap: 2px; width: 100%; box-sizing: border-box; }
  .list .row { padding: 4px 12px; border-radius: var(--exo-radius-small); font-size: var(--exo-size-body); background: var(--exo-void); }
  .scrim { position: absolute; inset: 0; background: var(--exo-scrim); }
  .sheet { position: absolute; left: 12px; right: 12px; top: 12px; padding: 16px; border-radius: var(--exo-radius-sheet); display: grid; gap: 4px; }
  .bars { display: grid; gap: 16px; width: 80%; }
  .bar { position: relative; height: var(--exo-progress-h); border-radius: var(--exo-radius-progress); background: var(--exo-track); overflow: hidden; }
  .bar__fill { position: absolute; inset: 0; border-radius: inherit; background: var(--exo-text); transform-origin: left center; }
  .bar__seg { position: absolute; top: 0; bottom: 0; left: 0; width: 30%; border-radius: inherit; background: var(--exo-text); }
  .spinner { width: 20px; height: 20px; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--exo-track); background: conic-gradient(var(--exo-text) 0 25%, transparent 0); -webkit-mask: radial-gradient(circle, transparent 7px, #000 8px); mask: radial-gradient(circle, transparent 7px, #000 8px); }
  .hint { font-size: var(--exo-size-small); color: var(--exo-text-muted); }
</style>
</head>
<body class="exo-page">
<main>
  <h1>Exo design system</h1>
  <p class="lede">The look of Exo Launcher's native UI, drawn by Rune: <code>tokens/tokens.json</code> renders <code>exo_tokens.rs</code> (plain Rust consts, named as the launcher's kit names them) and <code>exo.css</code> for the web. This page is generated from the same tokens.</p>
  ${swatches(t)}
  ${glassSamples(t)}
  ${typeScale(t)}
  ${controls()}
  ${icons()}
  ${motionSpecs(t)}
  ${tokenTable(t, 'radius', 'Radius')}
  ${tokenTable(t, 'space', 'Spacing')}
  ${tokenTable(t, 'size', 'Sizes')}
  ${tokenTable(t, 'type.style', 'Type styles')}
  ${tokenTable(t, 'glass', 'Glass')}
  ${tokenTable(t, 'motion', 'Motion')}
  ${tokenTable(t, 'opacity', 'Opacity')}
  ${tokenTable(t, 'icon', 'Icon')}
</main>
<script>
${SCRIPT}
</script>
</body>
</html>
`
}
