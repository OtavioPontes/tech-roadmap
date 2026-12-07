# Lesson style

This is the author's style, shipped as the default. Edit it to make lessons look like yours.

The look is a **clean technical document**: white page, navy ink, sand as the one warm highlight.

## File
- One HTML file: inline CSS, inline SVG, a few lines of vanilla JS for the Check answers. No build, no framework. Opens offline and prints well (`@media print`: answers shown).
- Fonts from Google Fonts with a system fallback so it still reads offline: `family=Onest:wght@400;500;600;700&family=Oxanium:wght@600&family=JetBrains+Mono:wght@400;500`.
  - Onest for text and titles (h1 700, h2 600, `letter-spacing:-0.03em`, `text-wrap:balance`). Small titles: h1 `clamp(24px,3.4vw,30px)`, h2 ~20px.
  - Oxanium only for section headings: 12px, 600, uppercase, `letter-spacing:.08em`.
  - JetBrains Mono for code, numbers and data (`tabular-nums`).
- `color-scheme: light` and an explicit `body` background. Light only.

## Layout
- One reading column, max 760px, 16px side gutter on phones.
- Title + one-sentence promise, then the ladder sections, then Deep dive, FAQ, Terms, Check, Sources.
- Section heading = Oxanium heading with a 26px icon in a square tinted with the section colour (`color-mix` 12%, radius 4px).
- Hierarchy comes from thin 1px borders, section colour and type, never from shadows.

## Markup
`publish-lesson` converts the file for the site, which relies on this structure:
- Everything inside one `<main>`: `<h1>`, `<p class="promise">`, the map in a `<figure>`, then the sections.
- Each section is a bare `<section>` whose first child is `<div class="sh">` holding the icon and the section heading: the site builds its table of contents from it.
- Scripts attach events with `addEventListener`, because the site runs them inside a function and inline `onclick="fn()"` can't see `fn`.
- CSS selectors are plain lists: a comma inside `:is()` or `:where()` breaks the site's scoping.
- Colours come from the tokens below, which the site keeps in its light theme and maps to its dark palette in the dark one.

## Tokens
| Role | Value |
|---|---|
| Background / subtle | `#FFFFFF` / `#F5F7F9` |
| Ink strong / body / muted / subtle | `#1B2632` / `#263444` / `#4A5D72` / `#677A8E` |
| Line / strong line | `#E3E8ED` / `#CBD3DB` |
| Sand highlight | bg `#FCFAF7`, border `#E6D5C1`, text `#5B4630` |
| Terms accent | `#5A4BD1` on `#ECEAFB` |
| Right / wrong | `#2F8A5B` on `#E3F3EA` · `#B83A31` on `#FBE6E3` |
| Focus | `#3767A8` |
| Radius | `4px` on everything |

Section colours (icon and heading): blue `#3767A8`, amber `#B87A12`, purple `#5A4BD1`, green `#2F8A5B`, teal `#0E7C86`, sand `#8A6A3F`.

## Components
- **Key idea:** the one sand box of the lesson, heading in sand ink.
- **Deep dive:** one section, an `<h3>` per topic (17px, 600, ink strong). Wide tables and code scroll inside their own box on phones.
- **FAQ:** `<dl class="faq">`, one `<div>` per question with a 1px line on top; question in ink strong 500, answer below, always visible.
- **Terms:** term in the purple accent, then the definition.
- **Check:** each option is a full-width button with a 1px strong-line border; the pick turns right/wrong and the reason appears below.
- **Code:** dark block `#0F161E`, text `#D9DFE5`.
- **Bold sparingly:** buttons and labels 500, UI titles 500–600; 700 only on the page title.
- Text only where the visual can't say it: no eyebrows, captions or helper notes the drawing already makes obvious.
- Colour marks a whole element (tinted background, full 1px border, coloured text or icon), never a single coloured side.

## Diagrams
- Inline SVG, drawn for this lesson's example (its names and values), labels inside boxes, arrows that never cross a box.
- Blue `#3767A8` = request/data going out, sand `#C9A96E` = result coming back, red `#B83A31` = attack/error. Same meaning in every diagram.
- Real logos (Simple Icons path inline, brand colour) when the subject is a product; small Lucide icons for generic ideas.
