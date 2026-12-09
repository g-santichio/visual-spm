---
name: spm-brand-review
description: Review an existing presentation or document against the Supermercados Pague Menos and LabSPM brand guides and report what to fix. Use when someone asks to check, review, audit or validate the branding, visual identity, logo use, colors or fonts of a deck, slide, PDF or report, or asks whether a presentation is "on brand" or follows the company standard.
---

# SPM Brand Review

Checks a deck or document against the brand guides and returns a list of findings. It does not rebuild the file; to produce a compliant version, use the presentation or report skill afterwards.

## Step 1: read the material

Read the whole file, not a sample.

- `.pptx`: extract the text, theme colors, fonts and images of every slide (use the PowerPoint skill or unzip the file and read `ppt/slides/*.xml`, `ppt/theme/theme1.xml`, `ppt/media/`).
- `.pdf` or images: look at every page.
- `.html`: read the source and, if a browser tool is available, look at the rendered page.

If you cannot see how the slides look (text extraction only), say so in the report: logo placement, clear space and contrast cannot be confirmed from text alone.

## Step 2: determine the mode it should be in

Work out who is speaking and who is listening, from the content or by asking, and decide which mode applies using `references/mode-selection.md`. A file in the wrong mode is the most serious finding, because it means the wrong identity for the audience (for example, LabSPM colors in a deck for the board).

## Step 3: check

Go through `references/review-checklist.md` item by item, against the guide of the applicable brand:

- Pague Menos and hybrid: `references/pague-menos-brand-guide.md`, `references/pague-menos-design-system.md`
- LabSPM and the hybrid rules: `references/labspm-brand-guide.md`, `references/labspm-design-system.md`

Check actual values. Compare the hex codes you find with the tokens; compare logo width with the minimum size; look for the don'ts listed in the guide.

## Step 4: report

Reply in the user's language. Structure:

1. **Verdict** in one sentence: compliant, compliant with minor fixes, or not compliant.
2. **Mode**: the mode the file should use, and whether it does.
3. **Findings**, most serious first. For each: the slide or page number, what is wrong, the rule it breaks, and the exact fix (the correct hex code, file name, size or wording).
4. **What could not be checked**, if anything.

Severity:

| Level | Meaning | Examples |
|---|---|---|
| Blocker | Must be fixed before the file is shown | Wrong mode; missing author or date; altered, stretched or recolored logo; logo of an old version |
| Major | Clearly off brand | Colors outside the palette; wrong typeface; yellow on white; LabSPM elements in a hybrid deck; logo below minimum size or without clear space |
| Minor | Polish | Topic-label titles; more than six bullets; missing source line; inconsistent footer |

Only report what you verified. If a slide is fine, do not invent a finding for it. Do not rewrite the content unless asked.
