# Decisions

Every value in `tokens/tokens.json` is Exo Launcher's, from its native kit `exo-kit`
(`native-ui/crates/exo-kit/src/tokens.rs` and `glass.rs`, at Launcher 4.0.0), or is named below. The launcher's code
is the source of truth: where this package and the launcher disagree, the launcher wins. Newest entry first; the
entries below the first are history and say what was true then.

## Scope

- **Source: exo-kit.** The launcher's UI is native Rust on Rune (`UhhErix/rune`, wgpu DX12). `dist/exo_tokens.rs` is
  the same values under exo-kit's names, as plain Rust with no dependencies (`docs/RUNE.md`).
- **CSS for the website and HTML prototypes.** `dist/exo.css` and the style page (`dist/index.html`) are generated.
- **Website: no glass.** Owner decision: grey translucent panels look fake to him. `dist/exo.css` has no glass classes,
  no `backdrop-filter` and no glass custom properties. Glass lives in `dist/exo-glass.css`, which only the style page
  and prototypes load, and in `exo_tokens.rs`.
- **Void only.** One appearance: the page and its panels pure black, Liquid Glass only on what floats and on the
  controls.

## 2026-11-28: the app's UI is Rune; the tokens follow exo-kit

The launcher moved its native UI from GPUI to Rune (its decision of 2026-11-20, `docs/decisions/2026-11-20-native-ui-rune.md`),
and 4.0.0 starts the native Rune UI by default. Liquid Glass came back on what floats and on the controls (its decision
of 2026-11-14). The drop-in for exo-ui-kit's `exo-design/src/tokens.rs` and the GPUI adoption plan are retired; the
tokens now hold exo-kit's values, checked const by const against `tokens.rs` and `glass.rs`.

| Token | Was | Now (exo-kit) |
| --- | --- | --- |
| Muted text | `#9d9d9d` | `#b4b4b4` (`fg_muted`, 10.1:1 on black) |
| Faint text | `#868686` | `#9a9a9a` (`fg_faint`, 7.5:1) |
| Hover | white 10% | white 7% (`hover_fill`). Native is the single source: the shipped app is native only, and classic React (10%, `--hover-fill`) runs only in a Debug build (owner, 2026-11-28). |
| Pressed | white 13.3% | white 10% (`pressed_fill`) |
| Selected | white 15% | white 10.5% (`selected_fill`) |
| Track | white 17% | white 15% (`track_fill`) |
| Lines | `#1f1f1f`, `#222`, `#161616`, `#2a2a2a` (solid greys) | white 6.5% (`hairline`), 8% on a card (`card_border`), 5.5% inside what floats (`float_line`) |
| Primary hover | `#e8e8e8` | black 10% laid over the white (`primary_hover_fill`), black 18% pressed |
| Void steps, solid, tile | `#080808` to `#2a2a2a` | gone. A card is white 2.5% with its line (`surface_card`); the one near-black step is `#0a0a0a` (`surface_elevated_hi`). |
| Words on glass | `#e4e4e4`, `#dcdcdc` | gone: exo-kit draws white and muted on glass |
| Added | | danger fills and line, glass fills and rims, still fills, the Discord message colours (`md_*`), the art ring, the app icon plate, the eight folder colours, `DISABLED_ALPHA` 0.4 |
| Glass | small, large, menu, pane, plate as blur, brightness, contrast and saturation over a black overlay | one tone per `ExoGlass` surface: bar, control, menu (and popover), panel (and sheet and notice), clear media. Rune's `LiquidGlass`: frost, saturation, refraction, bevel, dispersion, rim, sheen, specular, black tint, still fill. |
| Radius | xs 4, row 8, card 14, panel 18, sheet 24, pill 999 | small 8, card 14, panel 18, sheet 24, pill 999, progress 2. xs is gone. |
| Spacing | a scale 4 to 32 | gone; exo-kit's named spacings (`GAP` 10, `PAGE_GUTTER` 24, `CARD_PAD_X` 20 and the rest) |
| Sizes | control 32, compact 28, primary 44, capsule 36, band 52, menu row 34, row 42, settings row 62, knob 14, progress 3, 4, 6 | `BTN_H` 32, `BTN_H_COMPACT` 28, `TITLEBAR_HEIGHT` 52, `MENU_ROW_MIN_H` 34, `ROW_MIN_H` 56, `SWITCH_KNOB` 20, `PROGRESS_H` 4 and the rest of exo-kit's; 44, 36, 42, 62, 240 and progress 3 and 6 are gone |
| Type | sizes 10, 12, 13, 15, 20, 28, 32; titles 600 | the same sizes as nine `type_*` styles; page titles 650, first run 700 (Geist is variable) |
| Motion | cubic curves (out, in-out), a spring damped at 0.85 (0.63% overshoot), durations 90 to 300ms, stagger 24ms | nine springs, `Spring::new(duration, 0.0)`, 90 to 320ms, that never overshoot; stagger 40ms; activity period 1.2s. Linear only for loops. |
| Named motions | press, hover lift, page enter, card morph, list stagger, sheet, toast, progress | press, row press, popover, sheet, rise, progress, spin, read from exo-kit (`docs/MOTION.md`). A sheet settles from 0.965, not 0.98. |
| Icons | Tabler outline, 1.875 line; ten Tabler glyphs in `icons/` | Keyline Icons v3 Rounded (1.3 line under 24px, 1.5 from 24px). The Tabler glyphs and their licence are deleted; `icons/` holds the same ten names exported from exo-kit's `icons.rs`, with Keyline's MIT licence. |
| Fonts | Geist upright only; Geist Mono not bundled; Exoline (a modified Geist) in `fonts/` for the website | Geist, Geist italic and Geist Mono from vercel/geist-font v1.8.1, the launcher's own files. Geist everywhere is the product rule (owner, 2026-11-28): Exoline, its build script, licence and specimen are deleted, and the website loads Geist. |
| Gone | | z-index scale, breakpoints, the 1920 by 1080 design size, shadows, glass grain: none is in exo-kit |

### Where the launcher disagrees with itself

The code was followed. Recorded so the launcher's documents can be fixed.

- **Glass fills against glass tones.** `tokens.rs` has `glass_control_fill` black 54%, `glass_panel_fill` 76%,
  `glass_plate_fill` 72% and rims of white 11%, 7.5% and 3%; the tones in `glass.rs` tint at 46% (bar, control), 66%
  (menu), 70% (panel) and 41% (clear media) with rims of 34% to 46% along the top. Both sets are tokens here, as they
  are in code.
- **The launcher's long design text against `glass.rs`.** It gives a control frost 4, saturation 1.7, refraction 2,
  bevel 13, and menus tint 0.76, panels frost 16 and tint 0.82; `glass.rs` has 5.5, 1.45, 1.85, 9.5, 0.66, 17 and 0.70.
- **No bounce anywhere.** The launcher's design text says nothing bounces. Exo's springs do not, but Rune springs a
  press back on its own release spring (rune-motion `POP`, 0.25s, bounce 0.15). It is in the `press` motion as Rune's,
  not as an Exo token.

### Open for the launcher: clear media contrast

In the plainest model (the glass's black tint over pure white art, `tests/contrast.test.mjs`), white words measure 7.3:1
on menu glass and 8.5:1 on panel glass, 3.5:1 on control and Bar glass (under the launcher's 4.5:1 warning line, over
its 3:1 failure line), and 2.9:1 on clear media glass (under the failure line). Rune's lens and any adaptive dimming are
not modelled, so on screen it can only be darker; clear media sits over art and video by design. Not checked on screen.
The package keeps the launcher's value, as it follows the launcher (owner, 2026-11-28). Whether to raise the tint is
for the launcher to decide.

## Other decisions

- **Type:** label 10/500, small 12/400, body 13/400, control 13/500, section 13/600 (the only bold), read 15/400 at line
  height 1.375 (chat, embeds, the composer), title 20/600, page 28/650, first run 32/700. No letter-spacing, no
  uppercase. Sizes scale with the player's text size, 0.75 to 1.5.
- **Springs in CSS:** each spring is baked into a `linear()` easing over its settling time, as Rune's
  `Spring::css_linear` does (60 samples a second, within 0.2%).
- **Glass in CSS:** frost as `blur()`, saturation, the black tint, the rim as three inset lines and the sheen as a
  gradient. Refraction, bevel, dispersion, specular and the adaptive shadow have no CSS form and are left out. Under
  more contrast and forced colours each glass draws its still fill, as Rune does.
- **Reduced motion:** every named motion has a reduced variant that only fades or lands at once. Nothing slides, grows
  or loops.

## Not done

- The style page is checked as a still in headless Chromium; its motions are not played and glass is not measured on
  real art.
- `dist/exo_tokens.rs` is not built into exo-kit; nothing in the launcher reads it.

## Before 2026-11-28: the first audit (GPUI era)

The first audit, when the target was GPUI and exo-ui-kit. Where its values differ from the entry above, they are
superseded.

Where the audited sources disagreed, the majority of the CSS (Launcher, Cinema, Browser, ExoOS, the site) and
exo-ui-kit's `exo-design` decided, unless the code itself contradicted the doc.

### Conflicts found in the audit, and the value chosen

| # | Token | Sources disagree | Chosen | Why |
| --- | --- | --- | --- | --- |
| 1 | Muted text | exo-ui-kit `MUTED` `#b4b4b4`; Launcher, Cinema, ExoOS, site `#9d9d9d` | `#9d9d9d` | Majority of CSS; the crate's own doc says it follows `tokens.css`. |
| 2 | Faint text | exo-ui-kit `FAINT` `#9a9a9a`; Launcher, Cinema, ExoOS `#868686` | `#868686` | Majority; Launcher's table says faint is 5.7:1 and never for words you must read. |
| 3 | Menu row height | exo-ui-kit `MENU_ROW` 38; Launcher CSS 34px (five declarations) and DESIGN.md's "34px rows" | 34 | Spec and most code agree. |
| 4 | Menu glass | exo-ui-kit `MENU_GLASS` blur 16 (its comment: "as the shipped page computes it"); DESIGN.md: large glass is 20px | large glass, 20px | One large-glass tone; menus, popovers and sheets float the same way. `MENU_GLASS` is kept as an alias. |
| 5 | Spring | exo-ui-kit `Ease::Spring` overshoots about 6% (its test asserts > 1.0); Launcher `tokens.css` `linear()` table and DESIGN.md: never overshoots (0.15%) | the `linear()` table, damped at 0.85: large surfaces only, settles in 260ms, overshoots 0.63% (the cap is 1%). Small controls ease out and never overshoot. | Revised by the owner: the old "no bounce anywhere" rule is obsolete. Tests fail any overshoot above 1% and any spring on a small control. **exo-ui-kit's `Ease::Spring` needs replacing** (in the GPUI adoption plan, retired on 2026-11-28). |
| 6 | Typeface | Launcher, ExoOS, ExoBrowser: Inter; Cinema, site, exo-ui-kit: Geist | Geist | Owner's brief; exo-ui-kit already ships Geist. Inter's features (ss01, cv05, ss07) do not apply to Geist and are dropped. Launcher would need a re-check of its numerals. |
| 7 | Geist Mono | Not in any repo | token defined, falls back to `ui-monospace` | Downloading a font needs owner permission. See "Not done". |
| 8 | Title weight | Launcher DESIGN.md: 650 in Inter's Display cut | 600 (semibold) | Geist ships static cuts 300 to 700 in exo-ui-kit; no 650. |
| 9 | Bad | ExoOS `glass.css` `#ff6b6b`; Launcher, Cinema `#ff5c5c` | `#ff5c5c` | Majority. |
| 10 | Large glass overlay | Launcher DESIGN.md: `rgb(44 44 46 / 0.78)`; Launcher `tokens.css`, exo-ui-kit, Cinema, ExoOS: black 36% | black 36% | Code agrees with itself; the doc text is out of date. |
| 11 | Glass grain | Owner's brief asks for noise; Launcher's `glass.css` removed its grain on purpose ("read as film grain over clear glass") | none | Launcher's removal is the shipped decision. No token. |
| 12 | Glass glow | Owner's brief asks for glow; DESIGN.md: "no glow, no tint" on the page; "no lit top, shaded foot, inner glow or top sheen" on glass | none | DESIGN.md rules. |
| 13 | Glass sheen / highlight | Launcher `--glassy-sheen: none` on Void; DESIGN.md none | none | Same. |
| 14 | Window gutter | ExoOS `base.css` 24px; Launcher and Cinema 10px | 10px (`space.inset`) | Launcher's DESIGN.md is the spec; ExoOS is not in the new scope. |
| 15 | Bar height | Launcher `--exo-bar-h` 52px (band); exo-ui-kit `BAR_HEIGHT` 36 (capsule) | both: `size.band` 52, `size.capsule` 36 | Different things: the band the capsules float in, and the capsule. |
| 16 | Profile and collectibles curves | Launcher `profile.css` and ExoOS, Cinema profile: `cubic-bezier(0.16, 1, 0.3, 1)`; Launcher `discord-collectibles.css`: `(0.44, 0.29, 0.48, 1)` | not adopted | DESIGN.md: the profile is exempt from Exo's motion times and curves by design. The collectibles curve is not in DESIGN.md; left as is for its owner to decide. |
| 17 | Site enter curve | exo-site `site.css`: `cubic-bezier(.3, .6, .5, 1)` on its page entrance | not adopted | Site's own; a site decision. It should move to `motion.curve.out` when the site adopts the system. |
| 18 | Contrast of secondary text on large glass | Launcher DESIGN.md: `#dcdcdc` is 4.1:1 over white art | measured 3.85:1 | Computed here with WCAG on the worst backdrop (pure white through brightness 0.66 and the 36% overlay). `#e4e4e4` (glass-secondary, small glass) measures 4.15:1. Under Launcher's own thresholds (under 3:1 fails, under 4.5:1 warns) `#dcdcdc` warns and does not fail. Not changed; recorded. |
| 19 | Radius | CSS uses 8, 14, 10, 6, 12, 18, 4 (counts 222, 150, 100, 93, 59, 34, 84); DESIGN.md names 8 rows, 14 cards and menus, 18 panels, 24 sheets, 999 pills | DESIGN.md's five plus `xs` 4 | 10, 6 and 12 are one-off values outside the named scale. |
| 20 | Z-index | Launcher CSS uses 1 to 6, 20, 30, 40 | scale 0, 10, 20, 30, 40, 50 | 20, 30 and 40 are the ones used for overlays. 10 (the Bar) and 50 (notices) are added so each layer has a name. |
| 21 | Hover lift brightness | DESIGN.md: "takes a little light" with no value | `brightness(1.06)` over 120ms | A value had to be picked; it is small enough not to read as white. Review by eye. |
| 22 | Toast enter | DESIGN.md: notices are "there at once" under glass, and "leave by fading" | enter is a rise of 8px; leave is a fade on the quick time | Glass that fades whole loses its backdrop (DESIGN.md › Appear). |
| 23 | Sheet close | DESIGN.md gives the open motion only | scale 1 to 0.98 on the quick time | Closing is not specified. A sheet's glass is never faded whole, so it shrinks instead of fading. Mirrored, not invented. |
| 24 | Popover | DESIGN.md: 0.96 to 1 on the base time from the trigger | a variant of the sheet motion (see `docs/MOTION.md`) | Eight motions, as the brief asks. |
| 25 | Done hold | DESIGN.md: about 2.4s before the art eases back; `tokens.css` `--dur-hold` is 3000ms for notices | `motion.duration.doneHold` 2400 and `hold` 3000 | Two different holds in the spec. |
| 26 | Stagger cap | DESIGN.md: "24ms apart, the eighth and later together" | cap at index 7 (`staggerCap` 7) | Index 7 is the eighth item, zero-based. |
| 27 | Reading size | Chat bodies and embeds at 13px read too small; the Launcher's UI labels share 13 | `type.size.read` 15px at line height 1.375 (`--text-read`) for long-form reading only: chat message bodies, embed descriptions, the composer. 13 stays for UI labels. Owner session decision, 2026-11-07. | Names in lists stay 13/500. |
| 28 | Container-only motion (owner, 2026-11-07) | Owner's design tip: menus, dropdowns, popovers, context menus and tooltips animate the container only; their children do not animate on their own | The container alone fades and scales from 0.96 to 1 on the base time, from the trigger's side (`transform-origin`), as row 24. Rows, icons and text of those surfaces do not animate on their own: no stagger, no per-item fade or slide. Staggers stay for large page-level entrances only (a room's first load, onboarding). Sheets are not part of this rule: they keep row 23 (scale only, the glass never faded whole). | Applied in the Launcher: `exo-menu-in` on the menu containers; the origin comes from the shared positioning helper as `data-origin`. Sheets' parts no longer stagger. |
