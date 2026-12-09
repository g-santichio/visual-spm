# Supermercados Pague Menos: Brand Guide

This guide is the English working version of the official brand manual (document 0012_23). When the two disagree, the official manual wins. Machine-readable values live in `tokens.json` in this folder.

## 1. The brand

Supermercados Pague Menos is a supermarket chain in the interior of the state of São Paulo. Its stated purpose is to improve people's lives by offering memorable shopping experiences every day. Presentations and documents carry that purpose through clarity: plain language, a clean page, and one strong color.

## 2. Name in text

| Write | Never write |
|---|---|
| Supermercados Pague Menos (first mention, formal) | paguemenos, PagueMenos, Pague-Menos |
| Pague Menos (later mentions) | PM, SPM in text meant for outside readers |

The logo is never used inside a sentence. In running text, always write the name.

## 3. Logo

### Versions

All files are in `assets/logo/`, each as SVG and PNG.

| File | What it is | Use it on |
|---|---|---|
| `horizontal-color` | Orange icon, black wordmark. **Preferred version.** | White or very light backgrounds |
| `horizontal-white` | Negative version, all white | Black, the brand orange, or dark photos |
| `horizontal-black` | One-color black | Light backgrounds when color printing is not possible (for example screen printing) |
| `vertical-color`, `vertical-white`, `vertical-black` | Stacked versions with the same rules | Narrow or square spaces |
| `horizontal-box-orange`, `vertical-box-orange` | White logo inside an orange box | Busy backgrounds where the logo needs its own field |
| `horizontal-box-white`, `vertical-box-white` | Color logo inside a white box | Dark or busy backgrounds where the color version is required |

Choose the version that gives the best legibility and contrast. Use the horizontal color version whenever the background allows it.

### Clear space

Keep an empty margin around the logo equal to the letter "o" of the wordmark, on all four sides. No text, image, line or other logo enters that area.

### Minimum size

| Version | Print | Screen |
|---|---|---|
| Horizontal | 40 mm wide | 200 px wide |
| Vertical | 28 mm wide | 140 px wide |

On a 16:9 slide (13.33 in wide), 40 mm is 1.57 in. The slide templates use 1.65 in in the footer and 2.6 in on the cover.

### Do not

- Change the typeface of the wordmark.
- Change the colors.
- Move the parts or change the spacing between them.
- Add visual effects: 3D, glow, shadow, gradient or patterns.
- Change the shape or content of the icon, stretch or distort it.
- Rotate the logo or change its axis.
- Add complements such as slogans, department names or other words attached to the logo.
- Use old versions of the brand.
- Change the opacity (no watermarks or transparency).
- Use the logo in sentences or phrases.

## 4. Color

| Role | Color | Codes |
|---|---|---|
| Brand orange | `#F37021` | Pantone 165 C · C0 M70 Y100 K0 · R243 G112 B33 |
| Brand black | `#000000` | Pantone Process Black C · C0 M0 Y0 K100 |
| Facade orange | `#FF6A13` | Pantone 1585 C. **Store facades and porticos only.** Not for slides or documents. |

Logo colors must follow these codes exactly in every application, physical or digital.

The presentation system adds neutral grays (`#F3F3F3`, `#E2E2E2`, `#6B6B6B`, `#4A4A4A`) for cards, borders and secondary text, and three status colors for charts and tables. They are not part of the official manual; they come from decks already in use at the company. See `design-system.md`.

### Proportion

A Pague Menos page is mostly white, with black text and orange used as the single accent: about 70% white, 20% black, 10% orange. Full black is used for covers and closing slides. Full orange is used for section dividers and for one highlighted element per slide.

## 5. Typography

The brand typeface is **DIN Pro**, in the weights Light, Regular, Medium, Bold and Black, plus the Condensed family (Medium, Bold, Black), each with italics.

| Use | Weight |
|---|---|
| Titles and numbers | Bold |
| Subtitles, table headers | Medium or Bold |
| Body text | Regular |
| Captions and footers | Regular |

DIN Pro is a licensed typeface. It is not distributed with this repository. When it is not installed, use **Arial**; the builders do this automatically and say so.

## 6. Presentations and documents

Every presentation and report must show:

1. **Author**: the person responsible for the content, by full name.
2. **Date**: written in full in Portuguese (for example, 9 de dezembro de 2026).
3. **Classification**: Público, Uso interno, Confidencial or Restrito.

Author and date appear on the cover and in the footer of every content slide. The builders refuse to generate a file without them.

All presentation content is written in Brazilian Portuguese.
