# Report Spec Reference

A report is an A4 document described in one JSON file and built with:

```bash
node scripts/build-report.mjs report.json --mode <mode> --out <folder>
```

The builder writes one self-contained `<name>.html`. To get a PDF, open it in Chrome or Edge and print to PDF with paper size A4, default margins and "Background graphics" turned on. The page footer (page number, classification, author, date, logo) is added by the print layout.

## Top-level fields

| Field | Required | Description |
|---|---|---|
| `mode` | yes, here or with `--mode` | Brand mode id |
| `title` | **yes** | Report title |
| `author` | **yes** | Full name of the person responsible for the content |
| `date` | **yes** | ISO date `YYYY-MM-DD`, rendered in Portuguese |
| `kicker` | no | Document type above the title, for example "Relatório de apoio à decisão" |
| `subtitle` | no | One line under the title |
| `team` | no | Team or department of the author |
| `classification` | no | `public`, `internal` (default), `confidential` or `restricted` |
| `audience` | no | Appended to the classification |
| `summary` | recommended | `{ "label": "Decisão pedida", "text": "..." }`. Shown in a box on the cover. |
| `sections` | **yes** | List of `{ "heading", "blocks" }`. Headings are numbered automatically. |

The build stops with an error when `title`, `author` or `date` is missing.

All text values are written in Brazilian Portuguese. `**double asterisks**` make bold.

## Blocks

| `type` | Fields | Result |
|---|---|---|
| `p` | `text` | Paragraph |
| `subheading` | `text` | Second-level heading |
| `bullets` | `items` | Bulleted list |
| `numbered` | `items` | Numbered list |
| `table` | `columns`, `rows`, `highlightColumn`, `caption` | Table with dark header |
| `callout` | `label`, `text` | Dark box for the decision or key reading |
| `stats` | `items`: 1 to 4 of `{ "value", "label" }` | Row of key numbers; the first is highlighted |
| `note` | `text` | Small gray note |

## Recommended shape of a report

1. **Resumo executivo**: recommendation, decision asked for, three supporting points.
2. Context: how the question came up.
3. Evidence: numbers, tables, comparisons.
4. Plan: what happens next, with dates and owners.
5. Risks and mitigation.
