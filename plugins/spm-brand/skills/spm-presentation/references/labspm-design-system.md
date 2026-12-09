# LabSPM: Design System for Presentations and Documents

How the brand in `brand-guide.md` becomes slides and reports. Every value named here is a token in `tokens.json`; `tokens.css` is generated from it. Change the token, not the template.

## 1. Principles

1. **Orange field, light workbench.** Covers and section slides are full orange with the technical grid. Content slides are a calm light gray so that code, tables and diagrams stay readable.
2. **Yellow is a spark.** It appears on orange and on black, in small amounts: a label, an icon, a decorative mark.
3. **Square and precise.** No rounded corners, no shadows. The identity is angular.
4. **The conclusion is the title.** Each slide says one thing, and the title says it.

## 2. Color tokens

| Token | Value | Use |
|---|---|---|
| `color.brand.primary` | `#FF4800` | Covers, section slides, badges, highlight card, numbers |
| `color.brand.accent` | `#F9FF00` | Callout labels, links on black, decorative elements. Only on orange or black. |
| `color.brand.black` | `#1E1E1E` | Text, closing slide, table header, callout |
| `color.brand.white` | `#F6F6F6` | Page background, text on dark |
| `color.brand.primary-dark` | `#E65100` | Borders on orange, fourth chart series |
| `color.brand.accent-soft` | `#FFF9C4` | Background of a highlighted passage |
| `color.surface.page` | `#F6F6F6` | Slide and page background |
| `color.surface.card` | `#FFFFFF` | Cards (white on the light gray page) |
| `color.surface.inverse` | `#1E1E1E` | Closing slide, callout |
| `color.text.primary` / `secondary` / `muted` | `#1E1E1E` / `#444444` / `#6E6E6E` | Text levels |
| `color.text.accent` | `#FF4800` | Numbers, labels, slide number |
| `color.text.inverse-accent` | `#F9FF00` | Accent text on black |
| `color.status.*` | see `brand-guide.md` | Error, warning, success |
| `color.chart.1` to `5` | orange, black, gray, dark orange, light gray | Chart series, in this order |

### Contrast

Measured with `node scripts/build-tokens.mjs`.

| Pair | Ratio | Rule |
|---|---|---|
| Black on page | 15.4:1 | Any size |
| Secondary / muted gray on page | 9.0:1 / 4.7:1 | Any size |
| White on black, yellow on black | 15.4:1 / 15.4:1 | Any size |
| Black on orange | 4.9:1 | Any size. **Body text on orange is black.** |
| White on orange | 3.4:1 | Large bold text only (24 pt or more) |
| Orange on page | 3.1:1 | Numbers, labels and large display text only |
| Yellow on page | 1.1:1 | **Never.** |

## 3. Typography tokens

The typeface is still to be confirmed by the team (see the brand guide).

| Token | Value | Use |
|---|---|---|
| `font.family.heading` | Aptos Display, Aptos, Arial | Titles, numbers, table headers |
| `font.family.body` | Aptos, Arial | Everything else |
| `font.family.mono` | Consolas, Menlo | Code |
| `font.family.office` / `office-safe` | Aptos / Arial | Font written into the PowerPoint file |
| `font.size.slide.cover-title` | 40 pt | Cover and closing title |
| `font.size.slide.title` | 26 pt | Slide title |
| `font.size.slide.stat` | 48 pt | Key numbers |
| `font.size.slide.lead` | 18 pt | Lead sentence, agenda items |
| `font.size.slide.body` / `body-dense` | 16 pt / 14 pt | Bullets; dense when there are more than four |
| `font.size.slide.small` | 12 pt | Text inside flow steps and tables |
| `font.size.slide.caption` | 9 pt | Footer and sources |

## 4. Slide layouts

Slides are 16:9 (13.333 x 7.5 in). Side margins are 0.65 in. The title sits at the top left; the body runs from 1.55 in to about 6.4 in; the footer occupies the last 0.6 in.

| Layout | Spec `type` | Purpose | Limits |
|---|---|---|---|
| Cover | automatic | Title, subtitle, author, team, date, classification | Title up to 70 characters |
| Agenda | `agenda` | Numbered list of the parts of the talk | Up to 10 items |
| Section | `section` | Divider between parts | Short title, optional number and subtitle |
| Content | `content` | One idea: lead sentence plus bullets, optional image on the right | Up to 6 bullets |
| Two columns | `two-column` | Two parallel lists, such as plan and requirements | Up to 6 bullets per column |
| Cards | `cards` | Two to six parallel points with a short explanation | 2 to 6 cards |
| Key numbers | `stat` | One to four numbers that carry the message | 1 to 4 numbers |
| Table | `table` | Structured comparison | Up to 8 rows, 6 columns |
| Comparison | `comparison` | Before and after, or option A and option B | Up to 6 items per side |
| Flow | `flow` | A process in sequence | 2 to 5 steps |
| Quote | `quote` | One statement, with up to three supporting points | Quote under 160 characters |
| Closing | `closing` | Thanks, the decision asked for, contact | One per deck, last slide |

Any body layout accepts a `callout` (a dark bar with a bold label, for the decision or the key reading) and a `source` line.

### Writing rules that the layouts assume

- The slide title is a full sentence that states the conclusion, not a topic label. "A perda caiu nas três categorias", not "Resultados".
- One message per slide. If a slide needs more than six bullets, it is two slides.
- Numbers always carry their unit and, when they come from somewhere, a source line.
- The first content slide states the recommendation or the main conclusion. The closing slide repeats the decision asked for.

### Full-bleed slides in this brand

| Slide | Background | Logo | Text |
|---|---|---|---|
| Cover | `backgrounds/cover-orange.png` | Yellow version, left, below the corner mark | Title white bold, subtitle and author black |
| Section | `backgrounds/cover-orange.png` | None | Title white bold, number and subtitle black |
| Closing | Black `#1E1E1E` | White version, top left | Title white, contact yellow |

The cover background has decorative marks in all four corners. Text and logo stay inside the safe area: 1.7 in from the top and 1.0 in from the bottom.

## 5. Components

| Component | Description | Tokens |
|---|---|---|
| Title | Bold, 26 pt, top left, one or two lines | `font.size.slide.title`, `color.text.primary` |
| Lead | One sentence under the title, 18 pt | `font.size.slide.lead`, `color.text.secondary` |
| Card | Rectangle that groups one point | `color.surface.card`, `radius.card` |
| Badge | Circle with a number, marks order | `color.surface.brand`, `color.text.on-brand-heading` |
| Callout | Dark bar across the slide, bold colored label then text | `color.callout.*` |
| Table | Dark header, zebra rows, one optional highlighted column | `color.table.*` |
| Highlight card | A card filled with the brand color. **One per slide.** | `color.surface.brand`, `color.text.on-brand-*` |
| Source line | 9 pt, above the footer, starts with "Fontes:" | `font.size.slide.caption`, `color.text.muted` |
| Footer | Slide number, classification, author, date, logo at the right | `color.text.accent`, `color.text.muted`, `slide.footer-logo-width` |

### Footer (mandatory)

Every content slide carries, left to right: the slide number, then `classification · author · date`, and the logo at the right edge. In the PowerPoint file the footer lives in the slide master, so new slides inherit it.

## 6. Shape and spacing

- Card corners: `radius.card` = 0 (square).
- Gaps between cards: 0.3 in. Padding inside cards: 0.3 in.
- No shadows, no gradients.
- Decorative elements (`assets/elements/`): at most two per slide, only on orange or black, never behind text.

## 7. Documents (A4 reports)

Reports use the same tokens with the `font.size.document.*` scale.

- **Cover**: full-page color field, logo at the top, kicker (document type), title, subtitle, author and date, and a box with the decision or the main conclusion.
- **Body**: numbered section headings with the number in the accent color; body text 10 pt with 1.55 line height; tables, callouts and number rows as on slides.
- **Running footer**: page number, classification, author, date, and the logo at the right.
- Blocks available in the report spec: `p`, `subheading`, `bullets`, `numbered`, `table`, `callout`, `stats`, `note`.

## 8. Accessibility

- Body text never goes below 12 pt on slides or 8.5 pt in documents. Captions are 9 pt and are never the only place where essential information appears.
- Do not rely on color alone: a highlighted column also has a header label, and status is written in words.
- Charts use the `color.chart.*` sequence in order and label series directly when possible.
- Tables have a header row; images that carry information need a sentence in the slide that says the same thing.
