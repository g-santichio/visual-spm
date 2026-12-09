---
name: pague-menos-partner-branding
description: For suppliers and partners of Supermercados Pague Menos. Apply the Pague Menos co-branding rules to a presentation made for the company. Use when an external company is preparing, adapting or checking a deck, proposal, pitch or apresentação that will be shown to Pague Menos or that displays the Pague Menos name or logo, including requests such as "check if our deck follows the Pague Menos guidelines" or "build our proposal for Pague Menos".
---

# Pague Menos Partner Branding

Helps an external company present to Supermercados Pague Menos with the Pague Menos brand used correctly. Paths below are relative to this skill's folder.

The principle: **the deck is the partner's, not Pague Menos's.** The partner keeps its own logo, colors and typeface. Pague Menos appears as the named audience, with its logo used exactly as its brand manual requires. The deck must never look as if Pague Menos produced it.

Read `references/partner-guidelines.md` before doing anything else. It is short and it is the rulebook.

## Hard rules

1. **Slide content is in Brazilian Portuguese.** Talk to the user in their language; write the deck in pt-BR.
2. **Author, date and partner company name are mandatory.** The author is a person's full name. Ask if missing; never invent. The builder rejects a spec without them.
3. **The Pague Menos logo is used only from `assets/brands/pague-menos/assets/logo/`**, unmodified, and only where the guidelines allow (cover and closing).
4. **Do not dress the deck in the Pague Menos identity.** No Pague Menos orange as the deck's accent color, no DIN Pro, no imitation of Pague Menos layouts. If the partner's own brand color is an orange close to `#F37021`, keep it (it is theirs) and tell the user that the similarity may cause confusion.
5. **Never invent data**, and never state or imply endorsement, exclusivity or partnership status that the user did not give you.

## Choose the task

### A. Build a new deck for Pague Menos

1. Collect: partner company name, author (full name), date, the partner's logo as PNG, the partner's primary brand color as hex, the goal of the meeting, and the source material. Ask for missing required items in one message. If the user has no logo file at hand, build with the placeholder and say that it must be replaced.
2. Outline the slides as full-sentence titles that state each slide's conclusion. Lead with what the partner proposes and what it asks of Pague Menos.
3. Write the spec following `references/deck-spec.md`, starting from `assets/templates/partner-deck-template.json`. Set:
   ```json
   "mode": "partner",
   "partner": { "name": "Company Name", "logo": "path/to/logo.png", "primaryColor": "#0B5FA5" }
   ```
   `logo` is relative to the spec file. `logoOnDark` is optional, for a light version of the logo.
4. Build, writing the output to the user's working folder:
   ```bash
   npm install --prefix scripts        # first time only; needs Node.js 18 or newer
   node scripts/build-deck.mjs <deck.json> --mode partner --out <output-folder>
   ```
   Exit code 1: the spec is invalid and the message says what to fix. Exit code 2: the HTML was written but the PPTX needs the install step. Fix every `warning:` about content and rebuild.
5. Run the checklist in the guidelines and deliver the `.pptx` and `.html`.

The result uses a neutral layout with the partner's color and logo, and the label "Preparado para" with the Pague Menos logo on the cover and closing slide.

### B. Adapt or review the partner's existing deck

Use this when the partner already has a deck in its own template.

1. Read every slide. For a `.pptx`, inspect text, images and theme; for a PDF, look at each page. If you can only extract text, say that logo placement and size could not be verified.
2. Check each item of the checklist in `references/partner-guidelines.md`.
3. Report, in the user's language: a one-sentence verdict; then findings, most serious first, each with the slide number, what is wrong, the rule, and the exact fix (which logo file, what size, what wording).
4. If asked to fix the file, change only what the rules require: replace an incorrect Pague Menos logo with the right file from `assets/`, correct its size and clear space, correct the company name in text, add the missing author and date. Leave the partner's own design alone.

Severity: a modified, recolored, stretched or outdated Pague Menos logo is a blocker; so is a missing author or date, or a claim of endorsement. Wrong size, missing clear space, the logo on every slide, or the name misspelled are major. Everything else is minor.

## References

- `references/partner-guidelines.md`: the co-branding rules and the checklist.
- `references/pague-menos-brand-guide.md`: the Pague Menos logo, color and naming rules.
- `references/deck-spec.md`: every field and slide type of the deck spec.
- `assets/brands/pague-menos/assets/logo/`: the official logo files.
