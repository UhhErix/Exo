# What the design needs from Rune

Exo Launcher's native UI is drawn by Rune, Exo's fork `UhhErix/rune` (Rust, wgpu, DX12 on Windows), pinned by the
launcher in `native-ui/Cargo.toml`. This is what the look in this package asks of the renderer, and where the launcher
gets it today. Where a line says "not checked here", nobody has measured it for this file.

## What the design uses constantly

1. **Liquid Glass on what floats and on the controls.** Rune's `LiquidGlass`: frost (a backdrop blur), saturation, a
   lens at the edge (refraction, bevel, dispersion), a rim lit along the top, a sheen, a specular light, a tint, and a
   still fill for when glass is off. exo-kit sets one per surface in `glass.rs`. Glass shapes in one container merge
   (`glass_container`, `GLASS_CONTAINER_SPACING`). Under more contrast or a contrast theme Rune draws the still fill;
   reduced transparency keeps the glass (`glass.rs` tests). One frame draws at most 16 backdrop blurs
   (`EXO_MAX_BACKDROP_BLURS`). Rows repeated down a scrolling list take no backdrop, so scrolling stays cheap.
2. **Springs and transitions.** `Spring::new(duration, bounce)`, `SpringPair` for enter and leave, `Transition` with
   separate insertion and removal effects (scale about an anchor, offset, opacity), `press_scale`, `hover_motion`,
   `enter_delay` for a stagger, `LoopSpec` for loops (rotation, slide), and `matched(..).motion(..)` for art flying
   between two places.
3. **Reduce motion.** Rune turns a short spring into a fade under Reduce motion, and a press does not give way.
4. **Rounded shapes and hairlines.** Radii 8, 14, 18, 24 and pills, continuous corners, rounded clips for art, one
   hairline (white 6.5%), a 2px focus ring 2px outside (`focus_ring`).
5. **Gradients.** Linear and radial gradients and a gradient border (the app icon plate in `icons.rs`). Large dark
   gradients over art band on 8-bit and OLED panels unless dithered: not checked here.
6. **Text.** Geist and Geist Mono from vercel/geist-font v1.8.1, embedded (`rune::text::with_fonts`), variable weight
   300 to 700, italic, sizes scaled by the player's text size (0.75 to 1.5), tabular figures where numbers line up.
7. **Icons.** Keyline Icons v3 Rounded as SVG bodies on a 24 grid (`rune::Icon`, `icon()`), a 1.3 line under 24px and
   1.5 from 24px.
8. **Long lists and many images.** Only mounted rows are built (`virtual_rows`), and every image cache is bounded by
   decoded bytes (Rune's own rules). The launcher's memory on its Library is measured by `tools/measure-memory.ps1`.
9. **Video and shared textures** (clips, Discord calls, screen share) inside rounded tiles: `rune-media` (D3D shared
   textures on Windows).
10. **Nothing at rest.** An idle window draws nothing; a loop stops asking for frames when its work ends, and loops
    pause while Exo is not focused.

## What stays outside Rune

- **Web pages.** Store sign-in, the music services' engines and payment pages stay in WebView2, in the .NET host,
  which spawns `exo-ui.exe` and talks to it over a named pipe (`host-v1.json`).
- **The host's own surfaces.** The FPS counter, the capture add-on's windows, native dialogs and the installer draw
  with GDI and take `Geist-Variable.ttf`.

## The design does not use

Glass on content (rows, cards, lists) or glass on glass, light or dark themes, a switch to turn glass off.
