// Converte os 9 docs de docs/game-politica/ para Markdown em docs/pesquisa/.
// Sem dependência npm: usa `unzip` e `pdftotext` do sistema. Só roda localmente (originais fora do Git).
// Fórmulas dos .docx são imagens: cada uma vira o LaTeX de equacoes/imagens.tsv no lugar exato.
// Imagem sem transcrição vira o marcador [IMG:docN/imageNNN.png].
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = 'docs/game-politica';
const OUT = 'docs/pesquisa';
const MAX = 256 * 1024 * 1024;

if (!existsSync(SRC)) {
  console.error(`Pasta ${SRC}/ não encontrada: os originais não estão no Git.`);
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });
const TEX = new Map(
  readFileSync(join(OUT, 'equacoes/imagens.tsv'), 'utf8')
    .split('\n')
    .filter((l) => /^\d/.test(l))
    .map((l) => l.split('\t')),
);

const sh = (cmd, args) => execFileSync(cmd, args, { maxBuffer: MAX }).toString('utf8');
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
const slug = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Fórmula transcrita, título da figura ou marcador da imagem. */
function image(n, file) {
  const id = file.match(/^image(\d+)/)?.[1];
  const tex = TEX.get(`${n}/${id}`);
  if (!tex) return `[IMG:doc${n}/${file}]`;
  if (tex.startsWith('FIG ')) return `[Figura doc${n}/image${id}: ${tex.slice(4)}]`;
  return tex.startsWith('TXT ') ? tex.slice(4) : `$${tex}$`;
}
/** Número de citação vai entre colchetes: "55%[157]", e não "55%157". */
const cite = (s) => s.replace(/\d+/g, '[$&]');

/** Elementos de nível superior com as tags dadas, em ordem, respeitando aninhamento. */
function blocks(xml, tags) {
  const re = new RegExp(`<(/?)w:(${tags})(?=[\\s>/])([^>]*?)(/?)>`, 'g');
  const out = [];
  let depth = 0, start = 0, kind = '', m;
  while ((m = re.exec(xml))) {
    const [all, close, tag, , self] = m;
    if (self) {
      if (depth === 0) out.push({ tag, xml: all });
    } else if (!close) {
      if (depth++ === 0) (start = m.index), (kind = tag);
    } else if (--depth === 0) out.push({ tag: kind, xml: xml.slice(start, m.index + all.length) });
  }
  return out;
}

function convertDocx(file, n) {
  const xml = sh('unzip', ['-p', file, 'word/document.xml']);
  const relsXml = sh('unzip', ['-p', file, 'word/_rels/document.xml.rels']);
  const rels = new Map();
  for (const [, attrs] of relsXml.matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = attrs.match(/\bId="([^"]+)"/)?.[1];
    const target = attrs.match(/\bTarget="([^"]+)"/)?.[1];
    if (id && target) rels.set(id, decode(target));
  }
  let markers = 0;

  /** Texto de um parágrafo, com hyperlinks e marcadores de imagem na posição em que aparecem. */
  function inline(p) {
    let text = '', link = null, raised = false;
    const re = /<w:r[ >]|<w:vertAlign w:val="superscript"\/>|<w:hyperlink\b([^>]*)>|<\/w:hyperlink>|<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\/>|<a:blip\b[^>]*?r:embed="([^"]+)"/g;
    for (const [all, hAttrs, t, blip] of p.matchAll(re)) {
      if (/^<w:r[ >]/.test(all)) raised = false;
      else if (all.startsWith('<w:vertAlign')) raised = true;
      else if (hAttrs !== undefined) {
        const id = hAttrs.match(/r:id="([^"]+)"/)?.[1];
        const url = id && rels.get(id);
        link = url && /^https?:/.test(url) ? { url, start: text.length } : null;
      } else if (all === '</w:hyperlink>') {
        if (link && text.length > link.start) text = `${text.slice(0, link.start)}[${text.slice(link.start)}](${link.url})`;
        link = null;
      } else if (t !== undefined) text += raised ? cite(decode(t)) : decode(t);
      else if (all === '<w:tab/>') text += ' ';
      else if (all === '<w:br/>') text += '  \n';
      else if (blip) {
        markers++;
        text += image(n, (rels.get(blip) ?? blip).split('/').pop());
      }
    }
    return text.trim();
  }

  function paragraph(p) {
    const text = inline(p);
    if (!text) return '';
    const style = p.match(/<w:pStyle w:val="([^"]+)"/)?.[1] ?? '';
    const h = style.match(/^Heading(\d)$/)?.[1] ?? (style === 'Title' ? '1' : null);
    if (h) return `${'#'.repeat(Number(h))} ${text}`;
    if (p.includes('<w:numPr>')) {
      const lvl = Number(p.match(/<w:ilvl w:val="(\d+)"/)?.[1] ?? 0);
      return `${'  '.repeat(lvl)}- ${text}`;
    }
    return text;
  }

  function table(t) {
    const rows = blocks(t, 'tr').map((r) =>
      blocks(r.xml, 'tc').map((c) =>
        blocks(c.xml, 'p|tbl')
          .map((b) => inline(b.xml)) // tabela aninhada vira texto corrido
          .filter(Boolean)
          .join(' ')
          .replace(/\|/g, '\\|')
          .replace(/\s*\n\s*/g, ' '),
      ),
    );
    if (!rows.length) return '';
    const cols = Math.max(...rows.map((r) => r.length));
    const line = (r) => `| ${Array.from({ length: cols }, (_, i) => r[i] ?? '').join(' | ')} |`;
    return [line(rows[0]), `|${' --- |'.repeat(cols)}`, ...rows.slice(1).map(line)].join('\n');
  }

  const body = xml.slice(xml.indexOf('<w:body'));
  const md = blocks(body, 'p|tbl')
    .map((b) => (b.tag === 'p' ? paragraph(b.xml) : table(b.xml)))
    .filter(Boolean)
    .join('\n\n');

  const expected = (xml.match(/<a:blip /g) ?? []).length;
  if (markers !== expected) {
    console.error(`doc${n}: ${markers} marcadores, mas o XML tem ${expected} <a:blip>.`);
    process.exit(1);
  }
  const media = join(SRC, 'media', `doc${n}`);
  mkdirSync(media, { recursive: true });
  execFileSync('unzip', ['-o', '-q', '-j', file, 'word/media/*', '-d', media]);
  return { md, markers };
}

function convertPdf(file) {
  const text = sh('pdftotext', ['-enc', 'UTF-8', file, '-']);
  const md = text
    .split(/\n\s*\n|\f/)
    .map((p) => p.split('\n').map((l) => l.trim()).filter(Boolean).join(' '))
    .filter(Boolean)
    .join('\n\n');
  return { md, markers: 0 };
}

for (const name of readdirSync(SRC).sort()) {
  const m = name.match(/^(\d+)-\s*(.+)\.(docx|pdf)$/);
  if (!m) continue;
  const [, n, title, ext] = m;
  const file = join(SRC, name);
  const { md, markers } = ext === 'docx' ? convertDocx(file, n) : convertPdf(file);
  const out = join(OUT, `doc${n}-${slug(title)}.md`);
  const header =
    `<!-- Gerado por tools/convert-docs.mjs a partir de "${name}". Não editar à mão. -->\n` +
    (ext === 'docx' ? `<!-- Fórmulas transcritas das imagens (equacoes/imagens.tsv); "\\dots" no fim: cortada no original. [123] é citação. -->\n\n` : '\n');
  writeFileSync(out, header + md + '\n');
  console.log(`doc${n}: ${out} (${markers} marcadores de imagem)`);
}
