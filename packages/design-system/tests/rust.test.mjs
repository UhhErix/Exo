// dist/exo_tokens.rs compiles as plain Rust with no dependencies and its own unit tests pass. It also declares every
// token Exo Launcher's native kit exports (native-ui/crates/exo-kit/src/tokens.rs: its consts by name, its colour and
// type functions in capitals), with the type the launcher gives it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rustFile = path.join(root, 'dist/exo_tokens.rs')
const src = fs.readFileSync(rustFile, 'utf8')

// exo-kit/src/tokens.rs at Exo Launcher 4.0.0. Left out: the embedded font bytes, the folder and avatar id lists, and
// the helpers (text scale, hex, the folder colour and avatar functions), which are code, not tokens.
const REQUIRED = {
  Srgba: ['BG', 'FG', 'PRIMARY_FG', 'TRANSPARENT', 'FG_MUTED', 'FG_FAINT', 'GOOD', 'WARN', 'BAD', 'STATUS_OFFLINE',
    'MD_CODE_BG', 'MD_CODE_BLOCK_BG', 'MD_CODE_FG', 'MD_MENTION_BG', 'MD_MENTION_FG', 'MD_LINK_FG', 'MD_SPOILER_HIDDEN_BG',
    'MD_QUOTE_BAR', 'GLASS_CONTROL_FILL', 'GLASS_PANEL_FILL', 'GLASS_PLATE_FILL', 'GLASS_STILL_CONTROL_FILL',
    'GLASS_STILL_PANEL_FILL', 'GLASS_RIM_TOP', 'GLASS_RIM_BOTTOM', 'GLASS_RIM', 'CARD_BORDER', 'HAIRLINE', 'FLOAT_LINE',
    'HOVER_FILL', 'PRESSED_FILL', 'SELECTED_FILL', 'TRACK_FILL', 'SCRIM_FILL', 'SURFACE_CARD', 'SURFACE_ELEVATED',
    'SURFACE_ELEVATED_HI', 'SURFACE_SIDEBAR', 'ART_SURFACE_FILL', 'SUBTLE_FILL', 'PRIMARY_HOVER_FILL', 'PRIMARY_PRESS_FILL',
    'DANGER_FILL', 'DANGER_HOVER_FILL', 'DANGER_PRESS_FILL', 'DANGER_BORDER', 'DANGER_ARMED_HOVER_FILL',
    'DANGER_ARMED_PRESS_FILL', 'FOCUS_RING_COLOR', 'ART_RING', 'APP_ICON_TOP', 'APP_ICON_MID', 'APP_ICON_BOTTOM'],
  f32: ['FOCUS_RING_WIDTH', 'FOCUS_RING_OFFSET', 'BTN_H', 'BTN_H_COMPACT', 'BTN_PAD_X', 'BTN_PAD_X_COMPACT', 'BTN_GAP',
    'ICON_BTN_SIZE', 'ICON_BTN_SIZE_COMPACT', 'SEARCH_FIELD_H', 'SWITCH_W', 'SWITCH_H', 'SWITCH_KNOB', 'SWITCH_COMPACT_W',
    'SWITCH_COMPACT_H', 'SWITCH_COMPACT_HIT_H', 'SWITCH_COMPACT_KNOB', 'PROGRESS_H', 'PROGRESS_RADIUS', 'MODAL_DEFAULT_MAX_W',
    'CHIP_H', 'CHIP_PAD_X', 'CHIP_GAP', 'CHIP_MIN_W', 'CARD_PAD_X', 'CARD_PAD_Y', 'CARD_GAP', 'SECTION_HEAD_MIN_H',
    'SECTION_HEAD_GAP', 'ROW_MIN_H', 'ROW_INNER_MIN_H', 'ROW_PAD_X', 'ROW_PAD_Y', 'ROW_GAP', 'ROW_CONTROL_GAP',
    'ROW_PRESS_SCALE', 'PAGE_TOP', 'PAGE_BOTTOM', 'PAGE_GAP', 'PAGE_TITLE_GAP', 'PAGE_SCROLL_FADE_TOP',
    'PAGE_SCROLL_FADE_BOTTOM', 'PANEL_GUTTER', 'MENU_ROW_MIN_H', 'MENU_ROW_PAD_X', 'MENU_ROW_GAP', 'MENU_SURFACE_PAD',
    'MENU_SURFACE_GAP', 'RADIUS_SMALL', 'RADIUS_CARD', 'RADIUS_PANEL', 'RADIUS_SHEET', 'RADIUS_PILL', 'GAP', 'PAGE_GUTTER',
    'TITLEBAR_HEIGHT', 'SETTINGS_SIDEBAR_W', 'SETTINGS_ROW_MIN_H', 'SETTINGS_ROW_PAD_X', 'SETTINGS_ROW_PAD_Y',
    'SETTINGS_CONTENT_PAD_X', 'SETTINGS_COLUMN_MAX_W', 'SETTINGS_SHEET_W', 'SETTINGS_SHEET_H', 'SETTINGS_SLIDER_W',
    'GLASS_CONTAINER_SPACING', 'PRESS_SCALE', 'DISABLED_ALPHA', 'SLIDER_TRACK', 'SLIDER_THUMB', 'SLIDER_HIT',
    'SLIDER_THUMB_REST_SCALE', 'STAGGER_STEP', 'ACTIVITY_PERIOD'],
  usize: ['EXO_MAX_BACKDROP_BLURS'],
  Spring: ['SPRING_PRESS', 'SPRING_QUICK', 'SPRING_BASE', 'SPRING_SNAPPY', 'SPRING_POPOVER', 'SPRING_MOVE', 'SPRING_SMOOTH',
    'SPRING_FLIGHT', 'SPRING_INTRO'],
  TypeStyle: ['TYPE_LABEL', 'TYPE_SMALL', 'TYPE_BODY', 'TYPE_CONTROL', 'TYPE_SECTION', 'TYPE_READ', 'TYPE_TITLE', 'TYPE_PAGE',
    'TYPE_FIRST_RUN'],
  '\\(&str, &str\\)': ['FONT_FAMILIES'],
  // glass.rs ExoGlass, one const per surface (Tinted takes its colour at the call site and is not a token).
  GlassTone: ['GLASS_BAR', 'GLASS_CONTROL', 'GLASS_MENU', 'GLASS_PANEL', 'GLASS_CLEAR_MEDIA'],
}

test('exo_tokens.rs declares every token exo-kit exports, with the launcher\'s type', () => {
  for (const [type, names] of Object.entries(REQUIRED)) {
    for (const name of names) assert.match(src, new RegExp(`pub const ${name}: ${type}( |;|=)`), `${name}: ${type}`)
  }
})

test('the springs are the launcher\'s: Spring::new(seconds, 0.0)', () => {
  const want = { PRESS: 0.09, QUICK: 0.12, BASE: 0.16, SNAPPY: 0.18, POPOVER: 0.19, MOVE: 0.22, SMOOTH: 0.26, FLIGHT: 0.3, INTRO: 0.32 }
  for (const [n, d] of Object.entries(want)) assert.ok(src.includes(`pub const SPRING_${n}: Spring = Spring::new(${d}, 0.0);`), n)
})

test('rustc compiles the module with no dependencies and its unit tests pass', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'exo-tokens-'))
  const harness = path.join(dir, 'harness.rs')
  fs.writeFileSync(harness, `#[path = ${JSON.stringify(rustFile)}] pub mod exo_tokens;\n`)
  const bin = path.join(dir, process.platform === 'win32' ? 'harness.exe' : 'harness')
  execFileSync('rustc', ['--edition', '2021', '--test', '-D', 'warnings', harness, '-o', bin], { stdio: 'pipe' })
  const result = execFileSync(bin, [], { encoding: 'utf8' })
  assert.match(result, /test result: ok\./)
})
