---
name: spm-report
description: Build an A4 report or written document (HTML that prints to PDF) in the visual identity of Supermercados Pague Menos or LabSPM. Use when someone asks for a report, relatório, decision memo, written proposal, one-pager or a document version of a presentation for Pague Menos or LabSPM. Picks one of three modes (pague-menos, labspm, hybrid), requires author and date, and writes all content in Brazilian Portuguese.
---

# SPM Report

Builds a branded A4 report from a JSON spec. The output is one self-contained `.html` that prints to PDF. Paths below are relative to this skill's folder.

Use this skill for material that will be **read**. For material that will be **presented**, use the presentation skill.

## Hard rules

1. **Content is in Brazilian Portuguese**, whatever language the request is written in.
2. **Author and date are mandatory.** The author is a person's full name. If either is missing, ask. Never invent an author. The builder rejects a spec without them.
3. **The brand is not adjustable.** Do not change colors, fonts or logo files, and do not edit files under `assets/brands/`.
4. **Never invent data.** Use only the facts and numbers provided, and say where each number comes from (table `caption`, or in the text).

## Step 1: choose the mode

| Mode | When |
|---|---|
| `pague-menos` | The readers are only Pague Menos people, or the document goes to the outside world. Also any internal document by an area that is not LabSPM. |
| `labspm` | By the LabSPM team, for the LabSPM team. |
| `hybrid` | LabSPM writing to other Pague Menos areas or leadership. |

If the readers are not clear from the request, ask. Details: `references/mode-selection.md`.

## Step 2: collect what is missing

Author (full name), date, readers, the decision or conclusion the document supports, classification (`internal` by default), and the source material. Ask for missing required items in one message.

## Step 3: write the spec

Follow `references/report-spec.md`. A good report:

- Opens with the answer. The cover `summary` and the first section ("Resumo executivo") state the recommendation and the decision asked for. A reader who stops after page one still knows what is being asked.
- Uses full sentences and paragraphs for reasoning. Bullets are for lists of parallel items, not for arguments.
- Puts numbers in `stats` or `table` blocks with a caption naming the source.
- Ends with what happens next: actions, owners, dates, risks.

Start from `assets/templates/report-template.json` if useful.

## Step 4: build

```bash
node scripts/build-report.mjs <path/to/report.json> --mode <mode> --out <output-folder>
```

Needs Node.js 18 or newer and no other package. Write the output to the user's working folder, not into this skill. Exit code 1 means the spec is invalid; the message says what to fix.

## Step 5: check and deliver

- [ ] Mode matches the readers.
- [ ] Author, date and classification are on the cover.
- [ ] All text is in Portuguese, with correct accents.
- [ ] The first page states the recommendation and the decision asked for.
- [ ] Every number has a unit and a source; nothing was invented.

Tell the user where the file is and how to get a PDF: open it in Chrome or Edge, print, choose "Save as PDF", paper A4, default margins, and turn on "Background graphics". The page footer with page number, author, date and logo is added by the print layout.

## References

- `references/mode-selection.md`, `references/report-spec.md`
- `references/pague-menos-brand-guide.md`, `references/pague-menos-design-system.md`
- `references/labspm-brand-guide.md`, `references/labspm-design-system.md`
