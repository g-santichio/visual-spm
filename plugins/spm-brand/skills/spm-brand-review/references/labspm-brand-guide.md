# LabSPM: Brand Guide

LabSPM is the technology lab of Supermercados Pague Menos. This guide documents its visual identity as found in the department's own files (logo set, color schema, backgrounds, decorative elements and PowerPoint template). Machine-readable values live in `tokens.json` in this folder.

Items marked **(proposed)** are not defined in any source file. They are sensible defaults that the team should confirm or replace.

## 1. The brand

LabSPM is a sub-brand. It shares the orange family with the parent company and adds what the parent does not have: a bright yellow accent, an angular technical style, and a set of decorative elements borrowed from interface design (grid dots, crosshairs, corner brackets). It should feel like a lab: energetic, precise and a little playful.

## 2. Name in text

Write **LabSPM**: capital L, lowercase "ab", capital SPM, no space. Not "Lab SPM", "LABSPM" or "Labspm".

## 3. When LabSPM appears, and when it does not

| Situation | Identity to use |
|---|---|
| By the team, for the team: retrospectives, tech talks, planning, onboarding | **LabSPM** |
| LabSPM presenting to other Pague Menos areas or to the board | **Hybrid**: Pague Menos look, LabSPM credited |
| Anything shown to customers, the press, suppliers or the general public | **Pague Menos** only. LabSPM does not appear. |

### Hybrid rules

In hybrid material the audience must see a Pague Menos document first.

- Colors, typeface and layouts are Pague Menos. No yellow, no LabSPM backgrounds or decorative elements.
- The Pague Menos logo is the only logo in the footer and at the top of the cover.
- LabSPM appears in three places only: the label "Desenvolvido por" with the LabSPM logo at the bottom right of the cover and of the closing slide; the word "LabSPM" in the footer text; and as the author's team on the cover.
- The LabSPM logo used here is the one-color version (white on black, black on white). It is always smaller than the Pague Menos logo and outside its clear space.
- The two logos are never joined into a single lockup or placed side by side at the same size.

## 4. Logo

The logo combines a flask icon holding two circular arrows, the word "Lab", the letters "spm" in a heavy angular style, and an underline stroke.

### Versions

All files are in `assets/logo/` as PNG with transparent background, trimmed to the artwork.

| File | Colors | Use it on |
|---|---|---|
| `horizontal-orange`, `vertical-orange` | Orange flask and "Lab", black "spm" | White and light backgrounds. **Preferred on light.** |
| `horizontal-yellow`, `vertical-yellow` | Yellow flask, white "Lab", black "spm" | The brand orange. **Preferred on orange.** |
| `horizontal-white`, `vertical-white` | All white | Black and dark backgrounds |
| `horizontal-black`, `vertical-black` | All black | One-color printing, and hybrid material on white |
| `icon-yellow` | Flask icon alone | Avatars and small marks on orange or black |

### Clear space and minimum size (proposed)

- Clear space: the height of the flask's neck on all sides.
- Minimum width: 120 px horizontal, 90 px vertical.

### Do not

- Recolor the logo outside the four versions above.
- Stretch, rotate, outline or add effects.
- Place the orange version on the brand orange, or the yellow version on white.
- Rebuild the logo with a typeface. Always use the files.

## 5. Color

### Primary

| Name | Hex | Use |
|---|---|---|
| Vibrant orange | `#FF4800` | Main brand color. Covers, section slides, highlights. |
| Bright yellow | `#F9FF00` | Accents and small decorative elements. **Only on orange or black.** |
| Black | `#1E1E1E` | Text, dark surfaces |
| White | `#F6F6F6` | Page background, text on dark |

### Secondary and neutral

| Name | Hex | Use |
|---|---|---|
| Dark orange | `#E65100` | Shadows and borders |
| Light yellow | `#FFF9C4` | Background of highlighted sections |
| Dark gray | `#212121` | Background of text-heavy dark sections |
| Gray | `#CFCFCF` | Borders |
| Light gray | `#F5F5F5` | Cards and containers |

### Status

| State | Fill | Border or text |
|---|---|---|
| Error | `#F44336` | `#D32F2F` |
| Warning | `#FFEB3B` | `#FBC02D` |
| Success | `#4CAF50` | `#388E3C` |

### Note on the source files

The department files disagree about the orange and the yellow. The primary color list and every image asset use `#FF4800` and `#F9FF00`. The CSS sample in the same file and the PowerPoint template theme use `#FF6C00` and `#FFEB3B`. This guide follows the image assets, because a logo and a background cannot be recolored. The team should confirm, and the old PowerPoint theme should be retired.

### The yellow rule

Yellow on white or on light gray is unreadable (contrast about 1.1:1). Never use it for text, lines or icons on a light page. It belongs on orange and on black, in small amounts.

## 6. Typography (to confirm)

No typeface is defined in the department files. The existing PowerPoint template uses **Aptos** (the Microsoft 365 default), so that is what the tokens use, with Arial as fallback. If the team adopts a brand typeface, change `font.family` in `tokens.json` and rebuild.

## 7. Backgrounds and decorative elements

| File | What it is | Use |
|---|---|---|
| `backgrounds/cover-orange.png` | Orange field with grid dots, crosshairs and corner marks | Covers and section slides |
| `backgrounds/cover-orange-logo.png` | Same, with the logo centered | Waiting screens, video call backgrounds |
| `backgrounds/pattern-overlay.png` | The grid pattern alone, transparent | Over a solid brand color |
| `elements/element-1.png` to `element-4.png` | Bracket with cross, stepped squares, bars, underline stroke | Small accents on orange or black |

Rules: at most two decorative elements per slide; never behind body text; never on content slides with tables or charts. The cover background already contains elements at the four corners, so keep text out of the corners.

## 8. Presentations and documents

Every presentation and report must show the **author** (full name), the **date** (written in full in Portuguese) and the **classification**. Author and date appear on the cover and in the footer of every content slide. The builders refuse to generate a file without them.

All presentation content is written in Brazilian Portuguese. Technical terms that the team uses in English (deploy, pipeline, pull request) may stay in English.
