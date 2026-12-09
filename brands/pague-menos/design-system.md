# Supermercados Pague Menos: Design System for Presentations and Documents

How the brand in `brand-guide.md` becomes slides and reports. Every value named here is a token in `tokens.json`; `tokens.css` is generated from it. Change the token, not the template.

## 1. Principles

1. **White page, black text, one orange.** Orange marks what matters on the slide. If everything is orange, nothing is.
2. **The conclusion is the title.** Each slide says one thing, and the title says it.
3. **Quiet frame.** Logo, author, date and classification are always present and always small.

## 2. Color tokens

| Token | Value | Use |
|---|---|---|
| `color.brand.primary` | `#F37021` | The accent: badges, highlight card, section slides, numbers |
| `color.brand.black` | `#000000` | Text, cover, closing, table header, callout |
| `color.surface.page` | `#FFFFFF` | Slide and page background |
| `color.surface.card` | `#F3F3F3` | Cards, zebra rows |
| `color.surface.inverse` | `#000000` | Cover and closing background |
| `color.surface.brand` | `#F37021` | Section slides, highlight card |
| `color.text.primary` | `#000000` | Titles and body |
| `color.text.secondary` | `#4A4A4A` | Supporting text |
| `color.text.muted` | `#6B6B6B` | Footer, sources, captions |
| `color.text.accent` | `#F37021` | Numbers, labels, slide number |
| `color.border.default` | `#E2E2E2` | Table lines |
| `color.status.success` / `warning` / `error` | `#2E7D32` / `#B26A00` / `#C62828` | Status words in tables and charts |
| `color.chart.1` to `5` | orange, black, gray, light orange, light gray | Chart series, in this order |

### Contrast

Measured with `node scripts/build-tokens.mjs`.

| Pair | Ratio | Rule |
|---|---|---|
| Black on white | 21:1 | Any size |
| Secondary gray on white / on card | 8.9:1 / 8.0:1 | Any size |
| Muted gray on white / on card |  5.3:1 / 4.8:1 | Any size |
| Black on orange | 7.2:1 | Any size. **Body text on orange is black.** |
| Orange on black | 7.2:1 | Any size |
| White on orange | 2.9:1 | Below the 3:1 minimum for large text. Use only for bold text of 24 pt or more, as the official logo box does. |
| Orange on white | 2.9:1 | Same limit. Numbers, labels and large display text only, never body copy. |

The last two rows are a property of the official orange and cannot be fixed without changing the brand color. The layouts respect the limit: on orange, headings are white and bold, and running text is black.

## 3. Typography tokens

| Token | Value | Use |
|---|---|---|
| `font.family.heading` | DIN Pro, DIN 2014, Barlow, Arial | Titles, numbers, table headers |
| `font.family.body` | DIN Pro, DIN 2014, Arial | Everything else |
| `font.family.office` / `office-safe` | DIN Pro / Arial | Font written into the PowerPoint file |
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
| Cover | Black | White horizontal, top left, 2.6 in | Title white, subtitle orange, author and date white |
| Section | Orange | None | Title white bold, subtitle black |
| Closing | Black | White horizontal, top left | Title white, contact orange |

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

- Card corners: `radius.card` = 0.06 in (slightly rounded).
- Gaps between cards: 0.3 in. Padding inside cards: 0.3 in.
- No shadows, no gradients, no outlines on cards.
- Photos, when used, are rectangular with the same corner radius and never sit under text.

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
