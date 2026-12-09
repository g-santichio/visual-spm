---
name: spm-presentation
description: Build a slide deck (PowerPoint and HTML) in the correct visual identity of Supermercados Pague Menos or LabSPM. Use whenever someone asks for a presentation, deck, slides, apresentação, pitch or tech talk for Pague Menos, for LabSPM, or from LabSPM to other Pague Menos areas, even if they do not mention branding. Picks one of three modes (pague-menos, labspm, hybrid), requires author and date, and writes all slide content in Brazilian Portuguese.
---

# SPM Presentation

Builds a branded deck from a JSON spec. One build produces a `.pptx` and a self-contained `.html` with the same layout. Paths below are relative to this skill's folder.

## Hard rules

These come from company policy. Do not relax them, even if asked to be quick.

1. **Slide content is in Brazilian Portuguese**, whatever language the request is written in. Talk to the user in their language; write the deck in pt-BR. English technical terms the team already uses (deploy, pipeline) may stay.
2. **Author and date are mandatory.** The author is a person's full name, not a team. If either is missing, ask. Never invent an author. The builder rejects a spec without them.
3. **The brand is not adjustable.** Do not change colors, fonts, logo files or layout geometry, and do not edit files under `assets/brands/` to satisfy a request. If the user wants a different look, explain that the identity is fixed and offer a different layout type instead.
4. **Never invent data.** Use the numbers and facts the user provided. If a slide needs a number that was not given, ask or leave it out. Put the origin of every number in the slide's `source`.

## Step 1: choose the mode

The mode decides the look. Decide from who is speaking and who is listening:

| Mode | When |
|---|---|
| `pague-menos` | The audience is only Pague Menos people, or the company is speaking to the outside world. Also any internal deck by an area that is not LabSPM. |
| `labspm` | By the LabSPM team, for the LabSPM team. |
| `hybrid` | LabSPM presenting to other Pague Menos areas or leadership. Pague Menos look, with LabSPM credited. |

If the request does not make the audience clear, ask one question: "Quem vai assistir?" Do not guess; this is the one choice the content cannot tell you. Tell the user which mode you chose and why in one sentence. Details and examples: `references/mode-selection.md`.

## Step 2: collect what is missing

Before writing, make sure you have:

- **Author** (full name) and **date** of the presentation. Required.
- **Audience** and **goal**: what should the audience decide or do afterwards?
- **Classification**: `public`, `internal` (default), `confidential`, `restricted`.
- **Source material**: notes, data, documents. Read all of it before outlining.

Ask for missing required items in a single message. Do not ask about things you can decide yourself (number of slides, which layouts).

## Step 3: outline, then write the spec

1. Find the single main message. It goes on the first content slide and again on the closing slide.
2. Outline the slides as a list of titles. **Each title is a full sentence that states the slide's conclusion** ("A perda caiu nas três categorias"), not a topic label ("Resultados"). Read the titles alone: they should tell the whole story.
3. Pick a layout for each slide from `references/deck-spec.md`. Match the layout to the content: numbers go in `stat`, a process in `flow`, before and after in `comparison`, structured comparison in `table`. Avoid three `content` slides in a row.
4. Write the spec as JSON. Start from `assets/templates/deck-template.json` if useful. Keep within the limits in the spec reference (six bullets, eight table rows, and so on); split a slide rather than shrink it.

For a deck longer than about eight slides, add an `agenda` and `section` dividers. For longer or sensitive decks, show the user the outline of titles before building.

## Step 4: build

The first time, install the PowerPoint library (needs Node.js 18 or newer):

```bash
npm install --prefix scripts
```

Then build, writing the output to the user's working folder, not into this skill:

```bash
node scripts/build-deck.mjs <path/to/deck.json> --mode <mode> --out <output-folder>
```

- Exit code 1 means the spec is invalid; the message says exactly what to fix.
- Exit code 2 means the HTML was written but the PPTX was skipped because `pptxgenjs` is missing. Run the install command and build again. If Node packages cannot be installed, deliver the HTML and say that the PPTX needs the install.
- `warning:` lines mean a slide will probably overflow or break a guideline. Fix every warning and rebuild, except the brand-font warning, which you pass on to the user.

## Step 5: check and deliver

Check before you hand over:

- [ ] Mode matches the audience.
- [ ] Author, date and classification are on the cover and in the footers.
- [ ] All slide text is in Portuguese, with correct accents.
- [ ] Every title is a conclusion; the first content slide and the closing carry the main message.
- [ ] Every number has a unit and a source; nothing was invented.
- [ ] The build printed no content warnings.
- [ ] If you can render the HTML (browser tool), look at it and fix anything that overflows.

Tell the user: the mode used and why, where the `.pptx` and `.html` files are, and any font warning. If the Pague Menos font (DIN Pro) is not installed, the file uses Arial; say so plainly.

## References

- `references/mode-selection.md`: how to choose the mode, with examples.
- `references/deck-spec.md`: every field and slide type of the spec.
- `references/pague-menos-brand-guide.md`, `references/pague-menos-design-system.md`: the Pague Menos identity.
- `references/labspm-brand-guide.md`, `references/labspm-design-system.md`: the LabSPM identity and the hybrid rules.
- `assets/brands/<brand>/tokens.json`: design tokens. Read-only.
