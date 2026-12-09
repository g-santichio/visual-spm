# How to Use the SPM Brand Plugin

This guide is for people at Supermercados Pague Menos who want Claude to build presentations and reports in the company's visual identity. Suppliers and partners have their own guide in `plugins/spm-partner-brand/docs/how-to-use.md`.

## 1. Requirements

| You need | Why | Notes |
|---|---|---|
| Claude Code (terminal, desktop app or IDE extension) or Claude Cowork | Runs the plugin | Any plan that supports plugins |
| Node.js 18 or newer | Runs the builders | Check with `node --version` |
| Internet access on first use | Installs the PowerPoint library once | `npm install`, about 10 seconds |
| PowerPoint, Keynote or Google Slides | Opens the `.pptx` | The `.html` version opens in any browser |
| DIN Pro font installed | Exact Pague Menos typography | Optional. Without it, decks use Arial and Claude tells you. |
| Chrome or Edge | Turns a report into PDF | Print, then "Save as PDF" |

Aptos, the LabSPM typeface, comes with Microsoft 365.

## 2. Install

Add this repository as a plugin marketplace, then install the plugin. In Claude Code:

```
/plugin marketplace add <path or git URL of this repository>
/plugin install spm-brand@visual-spm
```

Or from a terminal:

```bash
claude plugin marketplace add <path or git URL of this repository>
```

```bash
claude plugin install spm-brand@visual-spm
```

| Plugin | Who installs it |
|---|---|
| `spm-brand` | Pague Menos employees. Contains the Pague Menos, LabSPM and hybrid identities. |
| `spm-partner-brand` | Suppliers and partners. Contains only the Pague Menos co-branding rules. **Send this one, never `spm-brand`, to people outside the company.** |

## 3. What the plugin does

| Skill | Ask for it like this | You get |
|---|---|---|
| `spm-presentation` | "Monte uma apresentação sobre..." | A `.pptx` and an `.html` deck |
| `spm-report` | "Escreva um relatório sobre..." | An A4 `.html` that prints to PDF |
| `spm-brand-review` | "Revise se este deck segue a marca" | A list of what to fix, by slide |

You do not need to name the skill. Claude picks it from the request. You can write in Portuguese or English; **the slides and reports always come out in Brazilian Portuguese.**

## 4. The three modes

Claude chooses the look from who is speaking and who is listening.

| Mode | Use when | Look |
|---|---|---|
| **Pague Menos** | The audience is only Pague Menos people, or the company is speaking to the outside world | Pague Menos |
| **LabSPM** | By the LabSPM team, for the LabSPM team | LabSPM |
| **Hybrid** | LabSPM presenting to other areas or to leadership | Pague Menos look, with "Desenvolvido por LabSPM" |

If your request does not say who the audience is, Claude asks. You can also state the mode directly: "use o modo híbrido".

## 5. Give Claude good context

The result is as good as the briefing. Claude cannot know your audience, your goal or your numbers unless you say them. These are the things that change the output most, in order of impact:

| Tell Claude | Why it matters | Example |
|---|---|---|
| **Who will watch, and who is presenting** | Decides the mode, the tone and the level of detail | "Vou apresentar para a diretoria comercial. Sou do LabSPM." |
| **What you want from the audience** | Becomes the first slide and the closing | "Preciso que aprovem a expansão para todas as lojas." |
| **Author and date** | Mandatory. Claude asks if they are missing. | "Autora: Carla Mendes. Data: 15 de janeiro de 2027." |
| **The source material itself** | Claude writes from facts, not from guesses | Attach the spreadsheet, the meeting notes, the previous deck |
| **The numbers, with their sources** | Claude does not invent data; a number you do not give does not appear | "Ruptura caiu de 8,1% para 6,3% no piloto (fonte: painel de ruptura, out/2026)" |
| **Length and time** | Sets the number of slides | "Tenho 15 minutos, no máximo 8 slides." |
| **Confidentiality** | Sets the classification on every slide | "É confidencial." |
| **What to leave out** | Avoids slides you would delete | "Não entre em detalhes técnicos da arquitetura." |

### Weak and strong requests

A weak request forces Claude to guess, and you get a generic deck:

> Faça uma apresentação sobre o projeto de ruptura.

A strong request gives the audience, the goal, the facts and the limits:

> Monte uma apresentação para a diretoria comercial sobre o painel de ruptura de gôndola. Sou a Carla Mendes, do LabSPM, e apresento no dia 15 de janeiro de 2027. Tenho 15 minutos, então no máximo 8 slides.
>
> O que eu preciso: aprovação para expandir o painel das 6 lojas do piloto para toda a rede no primeiro trimestre.
>
> Os fatos estão no arquivo `piloto-ruptura.xlsx` e nas notas abaixo. Não entre em detalhes técnicos. É de uso interno.
>
> [notas e números]

### Briefing template

Copy, fill in and paste:

```text
Quero [uma apresentação | um relatório] sobre: 
Quem vai assistir ou ler: 
Quem apresenta (nome completo e área): 
Data: 
O que eu preciso que o público decida ou faça: 
Tempo ou tamanho: 
Confidencialidade (público, uso interno, confidencial, restrito): 
Material de apoio (arquivos anexos ou texto abaixo): 
Números importantes e de onde vêm: 
O que deixar de fora: 
```

### Tips

- **Attach the raw material** instead of summarizing it. A summary loses the numbers and the nuance that make a slide convincing.
- **Ask for the outline first** on important decks: "Me mostre só os títulos dos slides antes de montar." Titles are full sentences, so reading them tells you whether the story works.
- **Iterate by slide number**: "No slide 4, troque a tabela por três números em destaque." Claude rebuilds both files.
- **Edit the PowerPoint afterwards if you want.** The footer, logo and slide number live in the slide master, so slides you add keep the brand frame.

## 6. Worked examples

**Pague Menos mode**

> Preciso de uma apresentação institucional de 6 slides para a feira de fornecedores de março. Autor: Ana Souza, Marketing. Data: 10 de março de 2027. Conteúdo: quem somos, números da rede, como ser fornecedor. Os dados estão no arquivo anexo. É pública.

**LabSPM mode**

> Monte os slides da retrospectiva do trimestre do time. Autor: Bruno Lima. Data: hoje. Público: só o time do Lab. Seguem as notas da retro e a lista de entregas.

**Hybrid mode**

> Sou do LabSPM e vou apresentar o resultado do piloto de etiqueta eletrônica para a diretoria de operações na sexta. Autor: Carla Mendes. Quero pedir aprovação para a fase 2. Seguem os resultados.

**Report**

> Transforme esta apresentação em um relatório de apoio à decisão para a presidência, com resumo executivo na primeira página.

**Review**

> Revise o arquivo `proposta-fornecedor.pptx` e me diga o que não segue a marca Pague Menos.

## 7. Troubleshooting

| What you see | What to do |
|---|---|
| Claude asks for the author or the date | Give them. They are mandatory in every presentation and the build fails without them. |
| "DIN Pro is not installed ... uses Arial" | Install DIN Pro (ask Marketing for the licensed files) and ask Claude to rebuild, or accept Arial. |
| "PPTX skipped: the pptxgenjs package is missing" | Ask Claude to run the install step, or run `npm install` in the skill's `scripts` folder. You still get the HTML. |
| The deck came out in the wrong mode | Say who the audience is, or name the mode: "refaça no modo híbrido". |
| A slide looks crowded | Ask Claude to split it. The limits are six bullets, eight table rows, six cards. |
| The text has a wrong fact | Claude writes only from what you provided. Correct the fact in the chat and ask for a rebuild. |
| The fonts look different in the PDF of a report | Print from Chrome or Edge with "Background graphics" on. |
| You want different colors or a different logo | The identity is fixed. Brand changes are made in `brands/<brand>/tokens.json` by the repository owners, for everyone. |

## 8. Using the builders without Claude

The builders are plain Node scripts. From the repository root:

```bash
npm install --prefix scripts
```

```bash
node scripts/build-deck.mjs examples/hybrid/deck.json --out out
```

```bash
node scripts/build-report.mjs examples/pague-menos/report.json --out out
```

Spec formats are documented in `docs/deck-spec.md` and `docs/report-spec.md`. Ready-made starting points are in `templates/`.
