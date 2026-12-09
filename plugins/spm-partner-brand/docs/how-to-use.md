# How to Use the Pague Menos Partner Brand Plugin

This guide is for suppliers and partners preparing a presentation for Supermercados Pague Menos. The plugin helps Claude build or check your deck so that the Pague Menos brand is used correctly.

Your presentation stays yours: your logo, your colors, your typeface. Pague Menos appears as the company you are presenting to.

## 1. Requirements

| You need | Why |
|---|---|
| Claude Code or Claude Cowork | Runs the plugin |
| Node.js 18 or newer | Builds the files. Check with `node --version`. |
| Internet access on first use | Installs the PowerPoint library once |
| Your logo as a PNG file | Goes on the cover and in the footer |
| Your primary brand color as a hex code | Used for highlights, for example `#0B5FA5` |
| PowerPoint, Keynote or Google Slides | Opens the `.pptx`. The `.html` version opens in any browser. |

## 2. Install

Use the address or folder you received from Pague Menos:

```
/plugin marketplace add <address or folder you received>
/plugin install spm-partner-brand@visual-spm
```

## 3. Two ways to use it

**Build a new deck.** Claude writes the slides from your material in a neutral layout with your color and logo, and adds "Preparado para" with the Pague Menos logo on the cover and closing slide.

> Monte nossa proposta comercial para o Pague Menos. Empresa: Fornecedor Exemplo Ltda. Autor: Daniel Rocha, Gerência de Contas. Data: 12 de janeiro de 2027. Nosso logo está em `logo.png` e nossa cor é #0B5FA5. Segue o material da proposta.

**Check a deck you already have.** Claude reviews your own template against the guidelines and lists what to fix, slide by slide.

> Revise o arquivo `proposta.pptx` e diga se o uso da marca Pague Menos está correto.

You can write in Portuguese or English. **The slides always come out in Brazilian Portuguese.**

## 4. Give Claude good context

| Tell Claude | Why it matters |
|---|---|
| **Your company name, the author's full name and the date** | Mandatory. Claude asks if they are missing. |
| **Your logo file and brand color** | Without them the deck is built with a placeholder and a neutral gray |
| **Who at Pague Menos will watch** | Sets the tone and the level of detail |
| **What you are proposing and what you ask of Pague Menos** | Becomes the first slide and the closing |
| **The proposal itself** | Attach the document, price list or notes. Claude does not invent data. |
| **Length** | "No máximo 8 slides" |
| **Whether it is confidential** | Sets the classification on every slide |

Briefing template:

```text
Empresa: 
Autor (nome completo e cargo): 
Data da apresentação: 
Logo (arquivo PNG) e cor principal (hex): 
Quem do Pague Menos vai assistir: 
O que propomos: 
O que pedimos ao Pague Menos: 
Tamanho: 
É confidencial? 
Material de apoio (anexo ou abaixo): 
```

## 5. The rules in short

The full text is in the skill's `references/partner-guidelines.md`.

- Use the Pague Menos logo only from the official files in this plugin, unmodified.
- Show it on the cover and closing slide only, with a label such as "Preparado para". Not on every slide.
- Keep it at 200 px (40 mm) wide or more, with clear space around it.
- Do not combine it with your logo into one mark.
- Do not use the Pague Menos orange or typeface as your deck's style.
- Write "Supermercados Pague Menos" or "Pague Menos" in text.
- Do not state endorsement or partnership that has not been confirmed.
- Every presentation shows your company, the author and the date.

## 6. Troubleshooting

| What you see | What to do |
|---|---|
| "partner.logo is not set: a placeholder box is used" | Give Claude the path to your logo PNG and ask for a rebuild |
| Claude asks for the author or the date | Give them. The build fails without them. |
| "PPTX skipped: the pptxgenjs package is missing" | Ask Claude to run the install step. You still get the HTML. |
| "partner.primaryColor ... is too light" | Give a darker brand color; light colors are unreadable as text on white |
| Your logo is a JPG or SVG | Export it as PNG |

Questions about the brand rules go to your contact at Supermercados Pague Menos.
