// Converte as lições (HTML autocontido gerado pela skill `lesson`, tema claro) em conteúdo que
// roda dentro do layout do site: CSS com escopo em `.lesson`, cada cor da paleta trocada por uma
// variável (`--lc-<hex>`) que vale a cor escura do site no tema escuro e a cor original no claro,
// e as fontes do site no lugar das do Google Fonts.
//
// Entrada: content/lessons/<slug>.<pt|en>.html — Saída: src/data/lessons-content.ts (gerado, não editar)
// Roda sozinho antes de `npm run dev` e `npm run build`.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SRC = "content/lessons";
const OUT = "src/data/lessons-content.ts";

// Paleta das lições (STYLE.md da skill `lesson`) → paleta escura do site (src/app/globals.css).
const DARK = {
  "#FFFFFF": "#1D1F2B", // fundo → surface
  "#F5F7F9": "#24273A", // fundo sutil
  "#E3E8ED": "#2B2E40", // linha
  "#CBD3DB": "#40455F", // linha forte
  "#1B2632": "#FAFAFA", // texto forte
  "#263444": "#D7DAE6", // texto
  "#4A5D72": "#A4A9C0", // texto atenuado
  "#677A8E": "#8A8FAE", // texto sutil
  "#3767A8": "#5DBAEF", // azul (ida / foco)
  "#E8EEF6": "#1C2B40", // fundo azul claro
  "#C9A96E": "#D9B77A", // areia (volta)
  "#8A6A3F": "#E0C08A",
  "#5B4630": "#ECD3A6",
  "#FCFAF7": "#252219",
  "#E6D5C1": "#5A4A33",
  "#B83A31": "#FF7B72", // erro
  "#FBE6E3": "#3A1F25",
  "#F0A39C": "#FF9D96",
  "#2F8A5B": "#6EE7A8", // certo
  "#246B47": "#6EE7A8",
  "#E3F3EA": "#17332A",
  "#5A4BD1": "#A47BFF", // termos
  "#ECEAFB": "#2A2347",
  "#0E7C86": "#4FD1C5",
  "#B87A12": "#F0B35A",
  "#94600C": "#F0B35A",
  "#946108": "#F0B35A",
  "#0F161E": "#111219", // bloco de código
  "#D9DFE5": "#D9DFE5",
  "#8C9AA9": "#8A8FAE", // comentário no bloco de código
  "#E2C58F": "#E2C58F",
  "#8FB4E8": "#8FB4E8",
  "#8FB4E3": "#8FB4E3",
  "#7E8C9A": "#7E8C9A",
  "#9FD6B4": "#9FD6B4", // destaque verde no bloco de código
  "#8E2B24": "#FF7B72", // rótulo de erro escuro
  "#22683F": "#6EE7A8", // rótulo de acerto escuro
};

const unmapped = new Set();
const used = new Set();
const varName = (hex) => `--lc-${hex.slice(1)}`;

/** Troca cada cor da paleta por `var(--lc-<hex>)` (cores iguais nos dois temas ficam literais). */
function themeColors(text) {
  return text.replace(/#(?:[0-9a-fA-F]{6}\b|fff\b|FFF\b)/g, (hex) => {
    const key = hex.length === 4 ? "#FFFFFF" : hex.toUpperCase();
    if (!DARK[key]) {
      unmapped.add(key);
      return hex;
    }
    if (DARK[key] === key) return hex;
    used.add(key);
    return `var(${varName(key)})`;
  });
}

/** Valores das variáveis: escuro por padrão, a cor original da lição com `.light` no <html>. */
function colorVarsCss() {
  const keys = [...used].sort();
  const decl = (pick) => keys.map((k) => `${varName(k)}:${pick(k)}`).join(";");
  return `.lesson{${decl((k) => DARK[k])}}:root.light .lesson{${decl((k) => k)}}`;
}

const FONTS = [
  [/"JetBrains Mono"|JetBrains Mono|\bOxanium\b/g, "var(--font-fira-code)"],
  [/\bOnest\b/g, "var(--font-geist-sans)"],
];

// ── CSS com escopo ─────────────────────────────────────────

function scopeSelector(sel) {
  const s = sel.trim();
  if (!s) return s;
  const root = s.match(/^(:root|html|body)\b(.*)$/);
  if (root) return `.lesson${root[2]}`;
  const main = s.match(/^main\b(.*)$/);
  if (main) return `.lesson .lesson-main${main[1]}`;
  return `.lesson ${s}`;
}

function scopeCss(css) {
  let out = "";
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf("{", i);
    if (open === -1) break;
    const prelude = css.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth > 0) {
      if (css[j] === "{") depth++;
      else if (css[j] === "}") depth--;
      j++;
    }
    const body = css.slice(open + 1, j - 1);
    if (/^@(media|supports|container)/.test(prelude)) out += `${prelude}{${scopeCss(body)}}`;
    else if (prelude.startsWith("@")) out += `${prelude}{${body}}`;
    else out += `${prelude.split(",").map(scopeSelector).join(",")}{${body}}`;
    i = j;
  }
  return out;
}

// O preflight do Tailwind zera listas, links e títulos; e o site tem cabeçalho próprio.
const SITE_CSS = `
.lesson{background:transparent}
.lesson .lesson-main{padding-top:8px}
.lesson ul{list-style:disc}
.lesson ol{list-style:decimal}
.lesson a{text-decoration:underline;text-underline-offset:3px}
.lesson svg text{font-family:var(--font-geist-sans),system-ui,sans-serif}
.lesson h2{letter-spacing:-0.015em}
.lesson :is(p,ul,ol,dl,.key,.q,.promise):not(:is(.key,.q) *){max-width:58ch}
.lesson h1{font-family:var(--font-fira-code),ui-monospace,monospace;font-weight:500}
`;

function convert(file) {
  const html = readFileSync(file, "utf8");
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/);
  if (!main) throw new Error(`${file}: sem <main>`);
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1].trim());

  let scoped = scopeCss(css.replace(/\/\*[\s\S]*?\*\//g, ""));
  for (const [re, to] of FONTS) scoped = scoped.replace(re, to);
  // O color-scheme vem do tema do site (globals.css).
  scoped = scoped.replace(/color-scheme:\s*light;?/g, "");

  return {
    css: themeColors(scoped) + SITE_CSS,
    html: themeColors(`<div class="lesson-main">${main[1]}</div>`),
    scripts: scripts.map(themeColors),
  };
}

const content = {};
for (const name of readdirSync(SRC).sort()) {
  const m = name.match(/^(.+)\.(pt|en)\.html$/);
  if (!m) throw new Error(`${SRC}/${name}: use <slug>.pt.html ou <slug>.en.html`);
  (content[m[1]] ??= {})[m[2]] = convert(join(SRC, name));
}

const lessonColors = colorVarsCss();
for (const langs of Object.values(content)) for (const c of Object.values(langs)) c.css = lessonColors + c.css;

writeFileSync(
  OUT,
  `// Gerado por scripts/build-lessons.mjs a partir de content/lessons/*.html. Não editar à mão.\n\n` +
    `export type LessonContent = { css: string; html: string; scripts: string[] };\n\n` +
    `export const lessonContent: Record<string, Partial<Record<"pt" | "en", LessonContent>>> = ${JSON.stringify(content, null, 2)};\n`,
);

console.log(`lessons: ${Object.entries(content).map(([s, l]) => `${s} (${Object.keys(l).join("/")})`).join(", ")} → ${OUT}`);
if (unmapped.size) {
  console.warn(`lessons: cores sem par escuro em scripts/build-lessons.mjs (DARK): ${[...unmapped].join(", ")}`);
}
