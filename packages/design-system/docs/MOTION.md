# Motion

Exo Launcher's native UI moves on springs. The values are exo-kit's (`native-ui/crates/exo-kit/src/tokens.rs`); in this
package they are `motion.*` in `tokens/tokens.json`, `SPRING_*` and `named::*` in `dist/exo_tokens.rs`, and
`--exo-spring-*` with the `.exo-motion-*` classes in `dist/exo.css`.

## Springs

Every Exo spring is Rune's `Spring::new(duration, bounce)` with bounce 0: critically damped, so it never overshoots and
never turns back. The duration is the perceptual one (the undamped period); a spring settles later than that. The CSS
bakes each one into a `linear()` easing over its settling time, the way Rune's `Spring::css_linear` does (sampled at 60
per second until it stays within 0.2% of its target).

| Spring | Duration | Settles (CSS) | Used for |
| --- | --- | --- | --- |
| `SPRING_PRESS` | 90ms | 151ms | a press, the smallest state changes |
| `SPRING_QUICK` | 120ms | 195ms | letting go, a hover leaving, anything closing |
| `SPRING_BASE` | 160ms | 251ms | menus and popovers appearing, a choice, a scrim |
| `SPRING_SNAPPY` | 180ms | 279ms | a quick travel |
| `SPRING_POPOVER` | 190ms | 293ms | a popover settling |
| `SPRING_MOVE` | 220ms | 333ms | a selection or knob travelling, a progress fill |
| `SPRING_SMOOTH` | 260ms | 386ms | a sheet or card settling, rows rising in |
| `SPRING_FLIGHT` | 300ms | 438ms | art flying between two places |
| `SPRING_INTRO` | 320ms | 463ms | the first arrival (boot) |

Also: `STAGGER_STEP` 40ms between items rising in turn, `ACTIVITY_PERIOD` 1.2s for one turn of a spinner or one pass of
a bar that does not know its amount, `PRESS_SCALE` 0.97, `ROW_PRESS_SCALE` 0.985, and `SLIDER_THUMB_REST_SCALE` 0.6.

A hover's fill comes up on the quick spring and goes on the base one (`hover_motion(SPRING_QUICK, SPRING_BASE)`).

## The named motions

Read from exo-kit's transitions. Each has a reduced variant: under Reduce motion nothing slides, grows or loops, and
what is left is a fade on the same spring or a change that lands at once.

| Motion | Where in exo-kit | Enter | Leave | Reduced |
| --- | --- | --- | --- | --- |
| `press` | Rune's `press_scale(PRESS_SCALE)` | scale to 0.97 at once while held | back to 1 on Rune's release spring (0.25s, bounce 0.15) | does not give way |
| `row-press` | `press_scale(ROW_PRESS_SCALE)` | scale to 0.985 at once | as `press` | does not give way |
| `popover` | `popover_transition_from` | scale 0.965 to 1 and a 4px slide from the trigger's side, base spring; no fade | scale to 0.965, fade and slide back, quick spring | fades in on base, out on quick |
| `sheet` | `modal_card_transition`, `modal_scrim_transition` | scale 0.965 to 1 and 10px up, smooth spring; no fade. Scrim fades in on base | scale to 0.965, 6px down and fade, quick spring | sheet fades in on smooth, out on quick; scrim fades |
| `rise` | `enter_delay(STAGGER_STEP * step)` with a rise | 10px up and fade in, smooth spring, 40ms apart | fade, quick spring | fades in, no stagger |
| `progress` | `progress_bar_fill`, `progress_bar_indeterminate` | the fill moves on the move spring; an unknown bar slides a 30% segment across every 1.2s | none | the fill lands at once; no loop |
| `spin` | the spinner in `button.rs` | turns once every 1.2s | none | still |

Glass that floats (a popover, a sheet) is there from its first frame: it grows into place and only fades as it leaves.
Loops pause while Exo is not focused.

The popover's slide depends on which side of its trigger it opens: `(0.5 - anchor.x) * 4` across and
`(0.5 - anchor.y) * 8` down, in px. The data holds the common case, a popover under its trigger: 4px.

## In CSS

```css
.exo-motion-sheet { animation: exo-sheet-0 var(--exo-spring-smooth-dur) var(--exo-spring-smooth) both, ...; }
.exo-motion-rise { ...; animation-delay: calc(var(--exo-index, 0) * var(--exo-stagger)); }
```

Set `--exo-index` on each item that rises in turn. The reduced variants are under `@media (prefers-reduced-motion:
reduce)` and `:root[data-exo-motion="reduce"]`; loops pause under `html[data-exo-inactive="true"]`.

## In Rust

```rust
use exo_tokens::{named, stagger_delay, Curve, SPRING_SMOOTH};

let ch = named::SHEET.channels[0]; // Prop::Scale, 0.965 to 1.0, Curve::Spring(SPRING_SMOOTH)
let delay = stagger_delay(&named::RISE, 3); // 0.12 seconds
let x = SPRING_SMOOTH.at(0.1); // where a unit step is 0.1s in
```
