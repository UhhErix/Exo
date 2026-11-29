# Exo design system

How Exo looks and moves, in one file: `tokens/tokens.json` (W3C design tokens). Exo Launcher's native UI is Rust on
Rune (`UhhErix/rune`, wgpu DX12), and its kit, `exo-kit` (`native-ui/crates/exo-kit/src/tokens.rs` and `glass.rs`), is
the source of truth. The tokens here hold the same values under the same names. They render a Rust module, the CSS
for the website and HTML prototypes, and a style page. The website uses no glass.

```
npm run build   # render dist/ from tokens/tokens.json
npm run check   # fail if dist/ is out of date
npm test        # schema, contrast, motion, generator snapshots, and the Rust module compiled and tested
```

No dependencies: Node 22 or newer, and `rustc` for the Rust test (CI runs every test but that one).

| Output | For | Notes |
| --- | --- | --- |
| `dist/exo_tokens.rs` | reading against exo-kit, and Rust that wants the values | Plain consts, no dependencies, named as exo-kit names them. |
| `dist/exo.css` | the website and HTML prototypes | No glass. Colours, type, layout, springs as `linear()`, the named motions. |
| `dist/exo-glass.css` | the style page and HTML prototypes of the app | Never loaded by the site. |
| `dist/index.html` | a person reading the system | Generated from the same tokens; every motion is playable. |
| `dist/fonts/` | the CSS | Geist, Geist italic and Geist Mono from vercel/geist-font v1.8.1 (OFL, licence included), the same files the launcher ships. |
| `icons/` | the style page | Ten Keyline Icons v3 Rounded glyphs (MIT, `icons/LICENSE-Keyline-Icons.txt`), exported from exo-kit's `icons.rs` (Keyline commit `bff62150`). |

Documents: `DECISIONS.md` (every value and why), `docs/RUNE.md` (how the module maps to exo-kit), `docs/MOTION.md`
(the springs and the named motions), `LANGUAGE-v3.md` (the rules behind the look), `RENDERER-NEEDS.md` (what the
design asks of Rune).

## The look, in short

- The page and its panels are Void black, `#000`. Every colour is a token.
- Liquid Glass only on what floats and on the controls. Each glass blurs what is behind it and nothing else.
- Geist everywhere. Type sizes 10, 12, 13, 15, 20, 28 and 32, scaled by the player's text size.
- Hover is white at 7% (`HOVER_FILL`): native is the single source, since the shipped app is native only and classic React (10%) runs only in a Debug build.
- Everything moves on springs that never overshoot; Reduce motion only fades.
- Sentence case. No emoji in chrome.

## Changing a value

Change it in exo-kit first; that is what ships. Then change `tokens/tokens.json`, run `npm run build`, `npm run check`
and `npm test`, and record why in `DECISIONS.md`.
