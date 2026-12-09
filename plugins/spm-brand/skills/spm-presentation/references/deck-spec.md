# Deck Spec Reference

A deck is described in one JSON file and built with:

```bash
node scripts/build-deck.mjs deck.json --mode <mode> --out <folder>
```

The builder writes `<name>.pptx` and `<name>.html` with the same layout. Run `node scripts/build-deck.mjs --list-modes` to see the modes installed.

| Option | Meaning |
|---|---|
| `--mode <id>` | Brand mode. Overrides `"mode"` in the spec. |
| `--out <dir>` | Output folder. Default: the folder of the spec. |
| `--name <base>` | Output file name without extension. Default: the spec file name. |
| `--format pptx,html` | Which files to write. Default: both. |
| `--safe-fonts` | Write the fallback font into the PPTX instead of the brand font. |
| `--brand-fonts` | Keep the brand font even when it is not installed on this machine. |

Exit codes: `0` success, `1` invalid spec (the message says what to fix), `2` HTML written but PPTX skipped because the `pptxgenjs` package is missing.

## Top-level fields

| Field | Required | Description |
|---|---|---|
| `mode` | yes, here or with `--mode` | Brand mode id |
| `title` | **yes** | Deck title. Up to about 70 characters. |
| `author` | **yes** | Full name of the person responsible for the content |
| `date` | **yes** | ISO date `YYYY-MM-DD`. Rendered in Portuguese: `2026-12-09` becomes "9 de dezembro de 2026". |
| `subtitle` | no | One line under the title |
| `team` | no | Team or department of the author, shown next to the name on the cover |
| `classification` | no | `public`, `internal` (default), `confidential` or `restricted` |
| `audience` | no | Who the deck is for, appended to the classification: "Uso interno · Diretoria" |
| `partner` | partner mode only | `{ "name", "logo", "logoOnDark", "primaryColor" }`. See the partner guidelines. |
| `slides` | **yes** | List of slides, in order |

The build stops with an error when `title`, `author` or `date` is missing or when the date is not a real date. This is intentional: no deck leaves without an author and a date.

All text values are written in Brazilian Portuguese. Wrap words in `**double asterisks**` for bold; it works in bullets, leads, card text and callouts.

## Fields shared by body slides

| Field | Description |
|---|---|
| `title` | **Required.** A full sentence that states the conclusion of the slide. |
| `callout` | `{ "label": "Decisão pedida", "text": "..." }`. Dark bar at the bottom of the body. |
| `source` | Text after "Fontes:" above the footer |
| `notes` | Speaker notes (PPTX only) |

## Slide types

### `agenda`
```json
{ "type": "agenda", "items": ["Contexto", "Resultados", "Próximos passos"] }
```
`title` defaults to "Agenda". Up to 10 items; more than 5 are split into two columns.

### `section`
```json
{ "type": "section", "number": "01", "title": "Resultados do piloto", "subtitle": "Doze semanas em quatro lojas" }
```

### `content`
```json
{ "type": "content", "title": "...", "lead": "Uma frase de abertura.", "bullets": ["...", "..."], "image": "grafico.png" }
```
Needs `lead`, `bullets` or both. Up to 6 bullets. `image` is an optional PNG path relative to the spec file, shown on the right half.

### `two-column`
```json
{ "type": "two-column", "title": "...",
  "left":  { "heading": "Cronograma", "bullets": ["..."] },
  "right": { "heading": "Requisitos", "text": "Parágrafo opcional.", "bullets": ["..."] } }
```

### `cards`
```json
{ "type": "cards", "title": "...", "lead": "optional", "cards": [ { "title": "...", "text": "..." } ] }
```
2 to 6 cards. Five or six cards are laid out in two rows. Cards are numbered automatically; set `"badge": "A"` on a card to change the mark.

### `stat`
```json
{ "type": "stat", "title": "...", "stats": [ { "value": "-18%", "label": "de perda em perecíveis", "highlight": true } ] }
```
1 to 4 numbers. Keep each `value` under 9 characters. At most one `highlight`.

### `table`
```json
{ "type": "table", "title": "...", "columns": ["Categoria", "Antes", "Depois"],
  "rows": [["Padaria", "8,4%", "6,8%"]], "highlightColumn": 2, "widths": [2, 1, 1] }
```
Up to 8 rows and 6 columns. The first column is bold. `highlightColumn` is zero-based. `widths` are relative.

### `comparison`
```json
{ "type": "comparison", "title": "...",
  "left":  { "label": "Antes", "items": ["..."] },
  "right": { "label": "Depois", "items": ["..."] } }
```
The right side is filled with the brand color: put the recommended or future state there.

### `flow`
```json
{ "type": "flow", "title": "...", "lead": "optional",
  "steps": [ { "title": "Leitura", "text": "...", "highlight": false } ], "note": "optional line under the steps" }
```
2 to 5 steps, drawn left to right with arrows.

### `quote`
```json
{ "type": "quote", "title": "...", "quote": "...", "attribution": "Who said it",
  "points": [ { "title": "...", "text": "..." } ] }
```
Quote under 160 characters. Up to 3 supporting points.

### `closing`
```json
{ "type": "closing", "title": "Obrigado", "message": "Decisão pedida: ...", "contact": "nome@empresa.com.br" }
```
Always the last slide. `title` defaults to "Obrigado".

## Warnings

The builder prints `warning:` lines for content that is likely to overflow or break a guideline (too many bullets, long titles, missing closing slide, missing brand font). Fix them before delivering; a warning means the slide probably looks wrong.

## Recommended shape of a deck

1. Cover (automatic)
2. Recommendation or main conclusion, as `cards` or `content` with a `callout`
3. Evidence: `stat`, `table`, `comparison`, `flow`
4. Plan and risks: `two-column`, `content`
5. `closing` with the decision asked for

Use `agenda` and `section` only in decks with more than about eight slides.
