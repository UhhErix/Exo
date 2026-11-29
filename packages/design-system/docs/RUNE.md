# The tokens and Rune

Exo Launcher's UI is native Rust on Rune, Exo's fork `UhhErix/rune` (wgpu, DX12 on Windows). Its kit is the crate
`exo-kit` in the launcher's `native-ui/crates/`, and its tokens are `exo-kit/src/tokens.rs` and `exo-kit/src/glass.rs`.
That code is the source of truth. This package mirrors it: `tokens/tokens.json` holds the same values, and
`dist/exo_tokens.rs` writes them out as plain Rust.

## What `dist/exo_tokens.rs` is

A Rust file with no dependencies. It is not a drop-in for `tokens.rs`: exo-kit builds `rune::Color` and
`rune::TextStyle`, which a file with no dependencies cannot. It is the same values under the same names, so the two
can be compared line by line.

- A const in `tokens.rs` keeps its name and type here: `GAP: f32`, `RADIUS_CARD: f32`, `SPRING_BASE: Spring`,
  `STAGGER_STEP: f32` (seconds), `EXO_MAX_BACKDROP_BLURS: usize`, `FONT_FAMILIES: (&str, &str)`.
- A colour or type function there is the same name in capitals: `hover_fill()` is `HOVER_FILL`, `fg_muted()` is
  `FG_MUTED`, `type_body()` is `TYPE_BODY`.
- Colours are `Srgba`, sRGB-encoded, written as exo-kit writes them: `hex(0xb4b4b4, 1.0)`, `white(0.07)` for
  `Color::WHITE.alpha(0.07)`, `black(0.6)` for `BG.alpha(0.6)`. exo-kit's `hex()` decodes sRGB to linear light through
  `rune::color::srgb_decode`; do the same when using these values with Rune.
- Type styles are `TypeStyle { size, weight, line_height }` at text scale 1. exo-kit multiplies the size by the
  player's text size (clamped to 0.75 to 1.5).
- Springs are `Spring { duration, bounce }`, Rune's `Spring::new(duration, bounce)` (SwiftUI's mapping: omega is 2 pi over
  the duration, damping is 1 minus the bounce). Every Exo spring has bounce 0, so it never overshoots.
- Each `ExoGlass` surface in `glass.rs` is a `GlassTone` with Rune's `LiquidGlass` settings: frost, saturation,
  refraction, bevel, dispersion, rim, sheen, specular, tint, still fill, cursor light and shadow. `ExoGlass::Tinted`
  takes its colour at the call site (tint at 55%, still at 84%) and is not a token.

What `tokens.rs` has that is code, not a token, is left out: the embedded font bytes, the text scale functions, the
folder colour and avatar helpers (`normalize_folder_color`, `folder_color_mix_black`, `avatar_palette_fill`) and the
id lists they use. The eight folder colours themselves are tokens (`FOLDER_GRAY` to `FOLDER_PINK`).

## Keeping the two in step

A change to the look lands in exo-kit first, because that is what ships. Then change `tokens/tokens.json` to match and
run `npm run build`. `tests/rust.test.mjs` fails if a name exo-kit exports is missing from the module or has another
type, or if a spring differs from the launcher's.

The named motions in `dist/exo_tokens.rs` (`named::*`) are data read from exo-kit's transitions
(`popover_transition_from`, `modal_card_transition`, `modal_scrim_transition`, `progress_bar_fill`,
`progress_bar_indeterminate`) and Rune's press (`press_scale`). exo-kit does not read them; they describe what it does
so the CSS and the style page can do the same. See `docs/MOTION.md`.

## Glass

Glass is Rune's `LiquidGlass`, set per surface in `glass.rs` and turned on for the whole app by
`EXO_GLASS_POLICY = GlassPolicy::Glass`. It goes only on what floats and on the controls (the launcher's decision of
2026-11-14): the Bar's capsules (`GLASS_BAR`), every control (`GLASS_CONTROL`), menus and popovers (`GLASS_MENU`),
panels, sheets and notices (`GLASS_PANEL`), and controls over art and video (`GLASS_CLEAR_MEDIA`). The page and its
panels stay black. Rows repeated down a scrolling list take no backdrop. Under Windows' more contrast setting or a
contrast theme Rune draws each surface's still fill instead. One frame draws at most 16 backdrop blurs
(`EXO_MAX_BACKDROP_BLURS`).

## Icons and type

Icons are Keyline Icons v3.0.0 Rounded (MIT), compiled into `exo-kit/src/icons.rs` as SVG bodies on a 24 grid: a 1.3
line under 24px and 1.5 from 24px, round caps and joins. Type is Geist and Geist Mono from vercel/geist-font v1.8.1,
embedded from `exo-kit/assets/fonts`.

## Test it

`npm test` compiles `dist/exo_tokens.rs` with `rustc --test -D warnings` and runs its own tests: every Exo spring is
critically damped and never overshoots, springs are listed from quickest to slowest, reduced motion only fades, glass
that floats is never faded in, rows rise 40ms apart, and the type scale is 10/12/13/15/20/28/32.

Not done here: the module is not built into exo-kit, and nothing in the launcher reads it.
