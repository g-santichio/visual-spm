// HTML backend: draws the layout primitives as absolutely positioned elements on 1280x720 slides.
// The result is one self-contained file (images are embedded) that also prints to PDF, one slide per page.
import { esc, dataUri, tokensToCss } from './core.mjs';
import { W, H } from './deck-layout.mjs';

const PX = 96;
const px = (inches) => `${(inches * PX).toFixed(1)}px`;
const box = (o) => `left:${px(o.x)};top:${px(o.y)};width:${px(o.w)};height:${px(o.h)};`;
const stack = (fam) => (Array.isArray(fam) ? fam : [fam]).map((f) => (/\s/.test(f) ? `'${f}'` : f)).join(', ');

export function renderHtml(deck, ctx) {
  const { T, meta, L } = ctx;
  const fonts = { heading: stack(T['font.family.heading']), body: stack(T['font.family.body']) };
  const cache = new Map();
  const uri = (file) => { if (!cache.has(file)) cache.set(file, dataUri(file)); return cache.get(file); };

  const runs = (rs) => rs.map((r) => {
    let s = esc(r.t);
    if (r.b) s = `<strong>${s}</strong>`;
    if (r.c) s = `<span style="color:${r.c}">${s}</span>`;
    return s;
  }).join('');

  const draw = (it, n) => {
    switch (it.k) {
      case 'rect':
        return `<div class="abs" style="${box(it)}background:${it.fill};border-radius:${px(it.radius)};${it.line ? `border:1px solid ${it.line};` : ''}"></div>`;
      case 'ellipse':
        return `<div class="abs" style="${box(it)}background:${it.fill};border-radius:50%;"></div>`;
      case 'image':
        return `<img class="abs" alt="" style="${box(it)}" src="${uri(it.file)}">`;
      case 'pagenum':
        return `<div class="abs txt v-middle" style="${box(it)}font-size:${it.size}pt;color:${it.color};font-weight:700;"><p>${n}</p></div>`;
      case 'text': {
        const ps = it.paras.map((p) => `<p class="${p.bullet ? 'b' : ''}" style="${p.gap ? `margin-bottom:${p.gap}pt;` : ''}">${runs(p.runs)}</p>`).join('');
        return `<div class="abs txt v-${it.valign}" style="${box(it)}font-size:${it.size}pt;color:${it.color};text-align:${it.align};font-family:${it.heading ? fonts.heading : fonts.body};${it.bold ? 'font-weight:700;' : ''}${it.italic ? 'font-style:italic;' : ''}">${ps}</div>`;
      }
      case 'table': {
        const cols = it.colW.map((w) => `<col style="width:${px(w)}">`).join('');
        const head = it.head.map((h) => `<th style="background:${h.fill};color:${h.color}">${esc(h.t)}</th>`).join('');
        const body = it.rows.map((r) => `<tr>${r.map((cell) => `<td style="background:${cell.fill};color:${cell.color};${cell.bold ? 'font-weight:700;' : ''}">${esc(cell.t)}</td>`).join('')}</tr>`).join('');
        return `<table class="abs tbl" style="left:${px(it.x)};top:${px(it.y)};width:${px(it.w)};font-size:${it.size}pt;--b:${it.border}"><colgroup>${cols}</colgroup><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
      }
      default:
        return '';
    }
  };

  const slides = deck.slides.map((s, i) => {
    const bg = s.bg.image ? `background:${s.bg.color} url(${uri(s.bg.image)}) center/cover no-repeat;` : `background:${s.bg.color};`;
    const items = [...s.items, ...(s.footer ? deck.footer : [])].map((it) => draw(it, i + 1)).join('\n');
    return `<section class="slide" data-type="${s.name}" aria-label="Slide ${i + 1}"><div class="canvas" style="${bg}">\n${items}\n</div></section>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="${L.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="author" content="${esc(meta.author)}">
<meta name="date" content="${esc(ctx.spec.date)}">
<meta name="generator" content="visual-spm deck builder (mode: ${esc(ctx.mode.id)})">
<title>${esc(meta.title)}</title>
<style>
${tokensToCss(T)}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { background: #2a2a2a; }
body { font-family: ${fonts.body}; padding: 24px 0; }
.slide { width: calc(${W * PX}px * var(--s, 1)); height: calc(${H * PX}px * var(--s, 1)); margin: 0 auto 24px; overflow: hidden; box-shadow: 0 2px 16px rgba(0,0,0,.45); }
.canvas { position: relative; width: ${W * PX}px; height: ${H * PX}px; transform: scale(var(--s, 1)); transform-origin: top left; overflow: hidden; }
.abs { position: absolute; }
.txt { display: flex; flex-direction: column; line-height: 1.22; overflow: visible; }
.txt.v-middle { justify-content: center; }
.txt.v-bottom { justify-content: flex-end; }
.txt p:last-child { margin-bottom: 0 !important; }
.txt p.b { padding-left: 1.15em; position: relative; }
.txt p.b::before { content: "•"; position: absolute; left: .15em; }
img.abs { object-fit: contain; }
.tbl { border-collapse: collapse; table-layout: fixed; line-height: 1.25; }
.tbl th, .tbl td { padding: 9px 11px; text-align: left; vertical-align: middle; border-bottom: 1px solid var(--b); }
.tbl th { font-family: ${fonts.heading}; font-weight: 700; }
@page { size: ${W}in ${H}in; margin: 0; }
@media print {
  html { background: none; }
  body { padding: 0; }
  .slide { --s: 1 !important; margin: 0; box-shadow: none; break-after: page; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
</style>
</head>
<body>
${slides}
<script>
(function () {
  function fit() {
    var s = Math.min(1, (document.documentElement.clientWidth - 32) / ${W * PX});
    document.documentElement.style.setProperty('--s', s);
  }
  window.addEventListener('resize', fit); fit();
})();
</script>
</body>
</html>
`;
}
