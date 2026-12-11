# Design System — Yet Another NLP Notes

Visual contract for `Fu22210/yet-another-nlp-notes` (academic single-page lecture monograph).

## Ground & Palette
- **Ground:** `#ffffff` (pure white across entire viewport, no tinted surfaces or dark-mode chrome)
- **Primary ink:** `#141414` (headings, primary emphasis)
- **Body ink:** `#262425` (warm-neutral charcoal for long-form math reading)
- **Muted ink:** `#595557` (dates, secondary metadata — WCAG AAA 7.3:1 on white)
- **Hairline rules:** `#e6e3e4` (quiet 1px dividers)
- **Code surface:** `#f7f6f6` with `1px solid #e8e5e6`
- **Accent (deep burgundy):** `#6b1d2f` (hover `#4a111f`, selection `#f4e3e7`) — used sparingly for the top book-spine bar, chapter markers, active navigation state, and links.

## Typography
- **Primary face:** `Libre Franklin` (weights 400, 500, 600) — strict neo-grotesque for headings, UI, and prose.
- **Code face:** `IBM Plex Mono` (weights 400, 500) — strictly for code blocks and inline identifiers, never for labels or navigation.
- **Math:** KaTeX rendered at build time, floating unboxed on `#ffffff`.
- **Numbering:** Real textbook hierarchy (`Chapter 1`, `1.1`, `1.2`, `Chapter 2`, `2.1`). Never zero-padded decorative `01`/`02` numerals.

## Restraint Rules
- No gradients, shadows, rounded pills, cards, or decorative icons/arrows.
- No ALL-CAPS tracked eyebrows, middle-dot metadata strings, or colored single words/periods in headlines.
- All spacing on a 4px rhythm; body measure constrained to ~66ch (`680px`).
