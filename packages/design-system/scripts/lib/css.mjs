// dist/exo.css: the website's CSS (Void black, hairlines, type, motion, icons). No glass: the owner's call
// (DECISIONS.md). dist/exo-glass.css: Liquid Glass for HTML prototypes and the style page, separate so the site never
// loads it. The CSS is a reading of the native kit's values; Rune's lens (refraction, bevel, dispersion, specular) and
// its adaptive shadow have no CSS form and are left out.
import { resolve, springCss } from './tokens.mjs'

const fmt = (n) => String(Number(n.toFixed(6)))
const CSS_PROP = { opacity: 'opacity', scale: 'scale', scaleX: 'scale', translateX: 'translate', translateXPercent: 'translate', translateY: 'translate', rotate: 'rotate' }
// Custom properties only glass uses: they go to exo-glass.css, never the site.
const GLASS_CSS = new Set([
  '--exo-glass-control-fill', '--exo-glass-panel-fill', '--exo-glass-plate-fill', '--exo-glass-still-control',
  '--exo-glass-still-panel', '--exo-glass-rim-top', '--exo-glass-rim-bottom', '--exo-glass-rim',
  '--exo-glass-container-spacing',
])

const cssColor = (c) => (c.alpha === 1 ? c.hex : `rgb(${c.components.map((v) => Math.round(v * 255)).join(' ')} / ${fmt(c.alpha)})`)
const cssLinear = (values) => `linear(${values.map(fmt).join(', ')})`
const family = (list) => list.map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(', ')
const kebab = (s) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)

// The custom properties a token writes, by its type.
function vars(t) {
  const name = t.ext.css
  switch (t.type) {
    case 'color': return [[name, cssColor(t.value)]]
    case 'dimension': return [[name, `${fmt(t.value)}px`]]
    case 'duration': return [[name, `${fmt(t.value)}ms`]]
    case 'number': case 'fontWeight': return [[name, fmt(t.value)]]
    case 'fontFamily': return [[name, family(t.value)]]
    case 'cubicBezier': return [[name, `cubic-bezier(${t.value.value.map(fmt).join(', ')})`]]
    case 'spring': {
      const { values, ms } = springCss(t.value.value)
      return [[name, cssLinear(values)], [`${name}-dur`, `${ms}ms`]]
    }
    case 'glass': {
      const g = t.value
      return [
        [name, `blur(${fmt(g.frost)}px) saturate(${fmt(g.saturation)})`],
        [`${name}-tint`, cssColor(g.tint)],
        [`${name}-rim-top`, `rgb(255 255 255 / ${fmt(g.rim.top)})`],
        [`${name}-rim-side`, `rgb(255 255 255 / ${fmt(g.rim.side)})`],
        [`${name}-rim-bottom`, `rgb(255 255 255 / ${fmt(g.rim.bottom)})`],
        [`${name}-sheen`, `linear-gradient(rgb(255 255 255 / ${fmt(g.sheen.alpha)}), transparent ${fmt(g.sheen.stop * 100)}%)`],
        [`${name}-still`, cssColor(g.still)],
      ]
    }
    default: return []
  }
}

// A channel's declaration at one value, for a keyframe.
function keyDecl(c, v) {
  switch (c.prop) {
    case 'opacity': return `opacity: ${fmt(v)}`
    case 'scale': return `scale: ${fmt(v)}`
    case 'scaleX': return `scale: ${fmt(v)} 1`
    case 'translateX': return `translate: ${fmt(v)}px 0px`
    case 'translateXPercent': return `translate: ${fmt(v)}% 0px`
    case 'translateY': return `translate: 0px ${fmt(v)}px`
    case 'rotate': return `rotate: ${fmt(v)}deg`
    default: throw new Error(`no CSS for channel ${c.prop}`)
  }
}

// The values a state motion holds at rest (`which` = from) or at its trigger (`to`), by CSS property.
function stateValues(list, which) {
  const out = {}
  for (const c of list) {
    if (c.prop === 'opacity') out.opacity = fmt(c[which])
    else if (c.prop === 'scale') out.scale = fmt(c[which])
    else throw new Error(`a state motion cannot animate ${c.prop}`)
  }
  return out
}

const RESET = { scale: '1', translate: '0px 0px', opacity: '1', rotate: '0deg' }
const decl = (o) => Object.entries(o).map(([k, v]) => `${k}: ${v}`).join('; ')

function motionRules(t) {
  const durations = new Map()
  const springs = new Map()
  let linear = 'linear'
  for (const [, tok] of t) {
    if (tok.type === 'duration' && tok.ext.css) durations.set(tok.value, `var(${tok.ext.css})`)
    if (tok.type === 'spring' && tok.ext.css) springs.set(JSON.stringify(tok.value.value), tok.ext.css)
    if (tok.type === 'cubicBezier' && tok.ext.css && JSON.stringify(tok.value.value) === '[0,0,1,1]') linear = `var(${tok.ext.css})`
  }
  // Duration and easing of one channel: a spring runs over its settling time on its linear() table.
  const timing = (c) => {
    if (c.curve.type === 'spring') {
      const name = springs.get(JSON.stringify(c.curve.value))
      if (name) return `var(${name}-dur) var(${name})`
      const { values, ms } = springCss(c.curve.value)
      return `${ms}ms ${cssLinear(values)}`
    }
    return `${durations.get(c.duration) ?? `${fmt(c.duration)}ms`} ${linear}`
  }
  const transitionOf = (list) => {
    const seen = new Map()
    for (const c of list) if (!seen.has(CSS_PROP[c.prop])) seen.set(CSS_PROP[c.prop], `${CSS_PROP[c.prop]} ${timing(c)}`)
    return seen.size ? [...seen.values()].join(', ') : 'none'
  }
  const animationOf = (names, list) => list.map((c, i) => `${names}-${i} ${timing(c)} both`).join(', ')
  const keyframes = (name, list) => list.map((c, i) => `@keyframes ${name}-${i} { from { ${keyDecl(c, c.from)} } to { ${keyDecl(c, c.to)} } }`)

  const keyframeBlocks = []
  const baseRules = []
  const reduced = []
  const motionNames = [...t.keys()].filter((p) => t.get(p).type === 'motion')

  for (const path of motionNames) {
    const name = path.split('.').pop()
    const m = t.get(path).value
    const cls = `.exo-motion-${name}`

    if (m.kind === 'state') {
      const trig = m.trigger === 'hover' ? 'hover' : 'active'
      baseRules.push(`${cls} { ${decl(stateValues(m.channels, 'from'))}; transition: ${transitionOf(m.leave)}; }`)
      baseRules.push(`${cls}:${trig} { ${decl(stateValues(m.channels, 'to'))}; transition: ${transitionOf(m.channels)}; }`)
      const resetFor = (list) => {
        const props = new Set(list.map((c) => CSS_PROP[c.prop]))
        const all = [...m.channels, ...m.leave].map((c) => CSS_PROP[c.prop])
        return Object.fromEntries([...new Set(all)].filter((p) => !props.has(p)).map((p) => [p, RESET[p]]))
      }
      const rr = m.reduced
      reduced.push([cls, `${decl({ ...stateValues(rr.channels, 'from'), ...resetFor(rr.channels) })}; transition: ${transitionOf(rr.leave)}`])
      reduced.push([`${cls}:${trig}`, `${decl({ ...stateValues(rr.channels, 'to'), ...resetFor(rr.channels) })}; transition: ${transitionOf(rr.channels)}`])
      continue
    }

    // An enter motion: keyframes per channel, the class plays them on mount, the leave class plays the leave.
    const enter = (prefix, v) => {
      const names = `exo-${name}${prefix}`
      const props = v.channels.map((c) => CSS_PROP[c.prop])
      if (new Set(props).size !== props.length) throw new Error(`${name}: two channels animate the same CSS property`)
      const out = { keys: [], anim: v.channels.length ? animationOf(names, v.channels) : 'none', leave: null, scrim: null }
      if (v.channels.length) out.keys.push(...keyframes(names, v.channels))
      if (v.leave.length) { out.keys.push(...keyframes(`${names}-leave`, v.leave)); out.leave = animationOf(`${names}-leave`, v.leave) }
      if (v.scrim?.length) { out.keys.push(...keyframes(`${names}-scrim`, v.scrim)); out.scrim = animationOf(`${names}-scrim`, v.scrim) }
      return out
    }
    const full = enter('', m)
    keyframeBlocks.push(...full.keys)
    const stagger = m.stagger !== undefined ? `; animation-delay: calc(var(--exo-index, 0) * ${durations.get(m.stagger) ?? `${fmt(m.stagger)}ms`})` : ''
    if (m.channels.length) baseRules.push(`${cls} { animation: ${full.anim}${stagger}; }`)
    if (full.leave) baseRules.push(`${cls}-leave { animation: ${full.leave}; }`)
    if (full.scrim) baseRules.push(`${cls}-scrim { animation: ${full.scrim}; }`)
    m.loops?.forEach((c, i) => {
      const loopName = `exo-${name}-loop-${i}`
      keyframeBlocks.push(...keyframes(loopName, [c]))
      baseRules.push(`${cls}-loop-${i} { animation: ${loopName}-0 ${timing(c)} infinite; }`)
      if (m.pauseWhenInactive) baseRules.push(`html[data-exo-inactive="true"] ${cls}-loop-${i} { animation-play-state: paused; }`)
    })

    const r = enter('-r', m.reduced)
    keyframeBlocks.push(...r.keys)
    if (m.channels.length) reduced.push([cls, `animation: ${r.anim}${m.stagger !== undefined ? '; animation-delay: 0ms' : ''}`])
    if (r.leave) reduced.push([`${cls}-leave`, `animation: ${r.leave}`])
    else if (full.leave) reduced.push([`${cls}-leave`, 'animation: none'])
    if (r.scrim) reduced.push([`${cls}-scrim`, `animation: ${r.scrim}`])
    else if (full.scrim) reduced.push([`${cls}-scrim`, 'animation: none'])
    m.loops?.forEach((_, i) => reduced.push([`${cls}-loop-${i}`, 'animation: none']))
  }

  const reducedRules = reduced.map(([sel, body]) => `${sel} { ${body}; }`)
  const reducedBlock = [
    '@media (prefers-reduced-motion: reduce) {',
    ...reducedRules.map((r) => `  ${r}`),
    '}',
    ...reducedRules.map((r) => `:root[data-exo-motion="reduce"] ${r}`),
  ]
  return [...keyframeBlocks, ...baseRules, '', ...reducedBlock]
}

function header(what) {
  return [`/* Exo design system: ${what}. Generated from tokens/tokens.json by scripts/build.mjs. Do not edit. */`]
}

const FONTS = [
  ['Geist', 'Geist-Variable.woff2', 'normal'],
  ['Geist', 'Geist-Italic-Variable.woff2', 'italic'],
  ['Geist Mono', 'GeistMono-Variable.woff2', 'normal'],
]

export function renderCss(tree) {
  const t = resolve(tree)
  const siteVars = []
  const glassVars = []
  for (const [, tok] of t) {
    if (!tok.ext.css) continue
    for (const [name, value] of vars(tok)) {
      const line = `  ${name}: ${value};`
      if (tok.type === 'glass' || GLASS_CSS.has(tok.ext.css)) glassVars.push(line)
      else siteVars.push(line)
    }
  }
  const styles = [...t].filter(([, tok]) => tok.type === 'typography')
  const glasses = [...t].filter(([, tok]) => tok.type === 'glass')

  const site = [
    ...header('the website (no glass)'),
    ...FONTS.flatMap(([fam, file, style]) => [
      '@font-face {',
      `  font-family: "${fam}";`,
      `  src: url("fonts/${file}") format("woff2");`,
      `  font-style: ${style};`,
      '  font-weight: 100 900;',
      '  font-display: swap;',
      '}',
    ]),
    '',
    ':root {',
    '  color-scheme: dark;',
    '  --exo-scale: 1;',
    ...siteVars,
    '}',
    '',
    '/* Void black, hairlines, white for the one action. */',
    '.exo-page { background: var(--exo-void); color: var(--exo-text); font-family: var(--exo-font-sans); letter-spacing: var(--exo-tracking); }',
    ':focus-visible { outline: var(--exo-focus-ring-width) solid var(--exo-focus-ring); outline-offset: var(--exo-focus-ring-offset); }',
    ...[...t].filter(([p, tok]) => p.startsWith('radius.') && tok.ext.css).map(([p, tok]) => `.exo-radius-${kebab(p.split('.')[1])} { border-radius: var(${tok.ext.css}); }`),
    ...styles.map(([p, tok]) => {
      const v = tok.value
      const lh = v.lineHeight === undefined ? 'normal' : fmt(v.lineHeight)
      return `.exo-type-${kebab(p.split('.').pop())} { font-size: calc(${fmt(v.fontSize)}px * var(--exo-scale, 1)); font-weight: ${fmt(v.fontWeight)}; line-height: ${lh}; }`
    }),
    '.exo-font-sans { font-family: var(--exo-font-sans); }',
    '.exo-font-mono { font-family: var(--exo-font-mono); }',
    '.exo-tabular { font-variant-numeric: tabular-nums; }',
    '.exo-icon {',
    '  width: 16px;',
    '  height: 16px;',
    '  fill: none;',
    '  stroke: currentColor;',
    '  stroke-width: var(--exo-icon-stroke);',
    '  stroke-linecap: round;',
    '  stroke-linejoin: round;',
    '}',
    '.exo-icon--large { width: var(--exo-icon-large-from); height: var(--exo-icon-large-from); stroke-width: var(--exo-icon-stroke-large); }',
    '',
    '/* Motion: state motions transition, enter motions play their keyframes. Each spring runs over its settling time. */',
    ...motionRules(t),
    '',
  ].join('\n')

  const glassRule = (sel, n) => [
    `${sel} {`,
    '  position: relative;',
    `  background-color: var(${n}-tint);`,
    `  background-image: var(${n}-sheen);`,
    `  backdrop-filter: var(${n});`,
    `  box-shadow: inset 0 1px 0 0 var(${n}-rim-top), inset 0 -1px 0 0 var(${n}-rim-bottom), inset 0 0 0 1px var(${n}-rim-side);`,
    '}',
  ]
  const glass = [
    ...header('Liquid Glass (HTML prototypes and the style page only; the website never loads it)'),
    ':root {',
    ...glassVars,
    '}',
    '',
    '/* Glass only on what floats and on the controls; the page and its panels stay black. `.exo-glass` is a control. */',
    ...glassRule('.exo-glass', '--exo-glass-control'),
    ...glasses.flatMap(([p, tok]) => glassRule(`.exo-glass--${kebab(p.split('.').pop())}`, tok.ext.css)),
    '/* More contrast and forced colours: glass goes solid, as Rune does. */',
    '@media (prefers-contrast: more), (forced-colors: active) {',
    '  .exo-glass { backdrop-filter: none; background-image: none; background-color: var(--exo-glass-control-still); }',
    ...glasses.map(([p, tok]) => `  .exo-glass--${kebab(p.split('.').pop())} { backdrop-filter: none; background-image: none; background-color: var(${tok.ext.css}-still); }`),
    '}',
    '',
  ].join('\n')

  return { site, glass }
}
