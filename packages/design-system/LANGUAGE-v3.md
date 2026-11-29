# Exo design language

The rules behind Exo's look, as Exo Launcher ships it (4.0.0, the native UI on Rune). The values are in
`tokens/tokens.json` and come from the launcher's kit (`docs/RUNE.md`); the motion is in `docs/MOTION.md`; what the
renderer has to do is in `RENDERER-NEEDS.md`. Where this file and the launcher's code disagree, the code wins.

## The brief (owner, 2026-11-09)

- "A consistent ecosystem feel. Modern, clean, minimal, simple, ease of use, comfortable to look at but stunning
  craftsmanship and perfect UX."
- "amoled black or void is the only thing I want."
- "One thing I hate that I keep seeing is all these tiny notes everywhere and stuff. The avg user doesn't know nor care
  about this. They just want their stuff to work, stay updated, be the best it can be with everything working
  perfectly together."
- References for principles only: Apple, Tesla, SpaceX, X, Cursor. "Obv I want our own direction."

## In one line

Black is space. Content is the only light. The interface is quiet and monochrome, and Exo does things for you instead
of telling you about them.

## Rules

1. **Content is the only colour.** Covers, video and album art carry the colour. Chrome is black, white and greys.
2. **White is the action. Green means live.** One white primary action per view. Green only for what is on or running.
   Amber means it needs you, red means something is wrong.
3. **A label stands alone.** No taglines, hints or how-it-works sentences. A detail line under a row only when its name
   alone does not say what it does, and then one short plain line. Facts people come for (hours, size, a price) stay.
4. **Hairlines, not boxes.** Structure comes from position, size, one hairline and a shared right-aligned column of
   controls. No nested cards.
5. **One bar, one search, one settings page.** Moving between rooms should feel like changing rooms, not apps.
6. **Exo does it.** Updates, tuning and backups run on their own. Exo asks only before what it cannot take back or what
   costs, in place, in a few words.

## Surfaces and glass

- The page and its panels are Void black, `#000`. A card on the page is black with a breath of white and its line.
- Liquid Glass only on what floats and on the controls (owner, 2026-11-14). A control is clear glass with its edge; a
  label over art sits on glass with a deeper dim; what floats (menus, sheets, Ctrl+K, notices, the player) is black
  glass over the frost. Each glass blurs what is behind it and nothing else. Never glass on content or on other glass.
- Rows repeated down a scrolling list take no backdrop.
- Hover is a fill, white at 7% in native (10% in classic), never a wash over art. What is chosen is a white pill with
  black words or a selected fill, never an outline.

## Type

Geist everywhere Exo draws text. Nine styles, 10 to 32px, scaled by the player's text size: labels 10, small 12, body
and controls 13, long reading 15, titles 20, page titles 28, first run 32. Controls are medium; section names are the
only bold. Sentence case everywhere, no tracked capitals, no uppercase labels, no letter-spacing.

## Icons

Keyline Icons v3 Rounded in the native UI; Lucide in classic React. Each icon says plainly what its control does, in
the fewest strokes. Brand marks (stores, Discord, music services) stay their own. No emoji in chrome.

## Motion

Everything moves on springs that never overshoot, from a press (90ms) to a first arrival (320ms). Glass that floats is
there from its first frame and fades only as it leaves. Nothing moves at rest. Under Reduce motion nothing slides,
grows or loops; what is left fades.

## Words

- One status, not many notes. "Everything else is up to date", not a list of versions.
- A problem is one line plus its button: "Drive D is failing", then Back up now.
- Detail lives one deliberate click away, never more than two levels deep.
- Keep text where the user decides or loses something (replace data, uninstall, what is sent). One plain sentence.
- Don't hide frequent actions in menus in the name of minimalism.

## Review checklist (on a screenshot)

1. The page and its panels are `#000`; glass is only on what floats and on the controls.
2. At most one white-filled button per view.
3. Green appears only on something live or on.
4. No tagline or helper sentence; a detail line only where a name alone is not enough.
5. Words are white; secondary words muted (`#b4b4b4`); faint (`#9a9a9a`) never for words you must read.
6. Lines are the one hairline; no grey card on black, no ring inside a ring.
7. Corners come only from 8, 14, 18, 24 and pills.
8. Type sizes come only from the nine styles.
9. Words over art sit on a plate; under 3:1 fails, under 4.5:1 warns (the launcher's E2E thresholds).
10. Focus is a 2px white ring 2px outside, on everything focusable.
11. Nothing animates at rest; nothing overshoots.
12. A warning is one line with its action as a button.
13. Sentence case; no emoji in chrome.
