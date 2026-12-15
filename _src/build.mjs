// Static site generator for ЖК «Бетховен».  Usage: node _src/build.mjs [rawDir]
// rawDir (optional): folder with original PDFs (<id>.pdf) to copy into docs/assets/docs.
import fs from 'node:fs';
import path from 'node:path';
import { site, apartments, news, documents, reportCovers } from './data/site.mjs';
import { SRC, OUT, IMAGES, usedImages, setPage, layout, imgUrl, u } from './lib/components.mjs';
import { homePage } from './pages/home.mjs';
import * as P from './pages/inner.mjs';

const RAW = process.argv.slice(2).find((a) => !a.startsWith('--'));
const extracted = JSON.parse(fs.readFileSync(path.join(SRC, 'data/extracted.json'), 'utf8'));

const toIso = (d) => d.split('.').reverse().join('-');
const construction = extracted.construction
  .map((m) => ({ ...m, iso: toIso(m.date) }))
  .sort((a, b) => (a.iso < b.iso ? 1 : -1));

/* ---------- documents ---------- */
const DOCS_DIR = path.join(OUT, 'assets/docs');
fs.mkdirSync(DOCS_DIR, { recursive: true });
function docFile(id, name) {
  const srcPdf = RAW && path.join(RAW, `${id}.pdf`);
  // signed containers (PKCS#7) keep .p7s extension
  let ext = 'pdf';
  if (srcPdf && fs.existsSync(srcPdf)) {
    const head = fs.readFileSync(srcPdf).subarray(0, 4).toString('latin1');
    if (!head.startsWith('%PDF')) ext = 'p7s';
    fs.copyFileSync(srcPdf, path.join(DOCS_DIR, `${name}.${ext}`));
  } else {
    const existing = fs.readdirSync(DOCS_DIR).find((f) => f.startsWith(name + '.'));
    if (existing) ext = existing.split('.').pop();
  }
  const file = path.join(DOCS_DIR, `${name}.${ext}`);
  const size = fs.existsSync(file) ? fs.statSync(file).size : 0;
  return { path: `assets/docs/${name}.${ext}`, ext: ext.toUpperCase(), size };
}
const sizeLabel = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1).replace('.', ',')} МБ` : `${Math.max(1, Math.round(b / 1e3))} КБ`);
const docsData = documents.map((g) => ({
  group: g.group,
  items: g.items.map((d) => { const f = docFile(d.id, d.file); return { ...d, file: f }; }),
}));
apartments.forEach((a) => { if (a.pdf) docFile(a.pdf, `planuvannia-${a.slug}`); });

/* ---------- copy static assets ---------- */
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from)) {
    const s = path.join(from, f), d = path.join(to, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
copyDir(path.join(SRC, 'assets/css'), path.join(OUT, 'assets/css'));
copyDir(path.join(SRC, 'assets/js'), path.join(OUT, 'assets/js'));
fs.copyFileSync(path.join(SRC, 'assets/brand/favicon.png'), path.join(OUT, 'favicon.png'));

/* ---------- pages ---------- */
const pages = [];
function page(p, meta, render) { pages.push({ p, meta, render }); }

function ctxFor() {
  const docsResolved = docsData.map((g) => ({ group: g.group, items: g.items.map((d) => ({ title: d.title, href: u(d.file.path), ext: d.file.ext, meta: `${d.file.ext === 'P7S' ? 'PDF з КЕП, .p7s' : 'PDF'} · ${sizeLabel(d.file.size)}` })) }));
  return {
    construction,
    imgUrl,
    docs: docsResolved,
    docsPreview: [docsResolved[0].items[0], docsResolved[0].items[1], docsResolved[1].items[2], docsResolved[2].items[0]],
  };
}

page('', { title: 'ЖК «Бетховен» — квартири комфорт-класу у Львові від «Креатор-Буд»', description: 'ЖК «Бетховен» у Шевченківському районі Львова: 1- та 2-кімнатні квартири від 3 003 720 грн, знижки до 10% при 100% оплаті, розтермінування від 30%. Будинки №6 і №7 введено в експлуатацію.', overlay: true }, (c) => homePage(c));
page('apartments/', { title: 'Квартири у продажу — ціни та планування', description: 'Актуальні 1- та 2-кімнатні квартири у ЖК «Бетховен» з цінами, плануваннями та фільтрами. Знижки до 10% при 100% оплаті, розтермінування від 30%.' }, () => P.apartmentsPage());
for (const a of apartments) page(`apartments/${a.slug}/`, {}, () => P.apartmentPage(a));
page('about/', { title: 'Про комплекс — концепція, переваги, технології', description: 'ЖК «Бетховен» — 4 будинки 14–16 поверхів, двір без авто, закрита територія з охороною, автономне опалення, підземний паркінг на 166 місць, монолітно-каркасна технологія.', overlay: true, ogImage: '1216' }, () => P.aboutPage());
page('infrastructure/', { title: 'Локація та інфраструктура', description: 'ЖК «Бетховен» між вулицями Липинського, Городницької та Бетховена: 6 хв на авто до центру Львова, 2 хв пішки до зупинки, 15 хв пішки до Високого замку. Школи, ТЦ, медицина, парки поруч.', overlay: true, ogImage: '1199' }, () => P.infrastructurePage());
page('purchase-terms/', { title: 'Умови купівлі — 100% оплата та розтермінування', description: 'Умови придбання квартир у ЖК «Бетховен»: знижки до 10% при 100% оплаті, розтермінування з першим внеском від 30%, акційні знижки до 6%.', overlay: true, ogImage: '1217' }, () => P.termsPage());
page('construction-progresses/', { title: 'Хід будівництва — фотозвіти', description: 'Щомісячні фотозвіти з будівництва ЖК «Бетховен» у Львові. Будинки №6 і №7 введено в експлуатацію, будинки №8 і №9 будуються.', ogImage: reportCovers[construction[0].slug] }, (c) => P.constructionPage(c));
for (const r of construction) page(`construction-progresses/${r.slug}/`, {}, (c) => P.reportPage(r, c));
page('gallery/', { title: 'Галерея — візуалізації, фото, відео', description: 'Візуалізації будинків і двору ЖК «Бетховен», лобі, фото місць загального користування та відео про будівництво.', ogImage: '1198' }, () => P.galleryPage());
page('developer/', { title: 'Про забудовника «Креатор-Буд»', description: '«Креатор-Буд» — девелопер з 2006 року: 55+ реалізованих проєктів, 600 000 м² побудовано, філії у Києві, Львові та Тернополі. Юридична інформація.', ogImage: '1075' }, () => P.developerPage());
page('documents/', { title: 'Документи — дозволи, сертифікати, договори', description: 'Дозволи на будівельні роботи, сертифікати готовності 6-ї та 7-ї черг, ліцензія та зразки договорів ЖК «Бетховен».' }, (c) => P.documentsPage(c));
page('news/', { title: 'Новини та акції', description: 'Актуальні акції, новини будівництва та оголошення відділу продажу ЖК «Бетховен».' }, () => P.newsPage());
for (const n of news.filter((x) => x.body)) page(`news/${n.slug}/`, {}, () => P.articlePage(n));
page('contacts/', { title: 'Контакти відділу продажу', description: `Відділ продажу ЖК «Бетховен»: ${site.phoneLabel}, ${site.salesOffice}. Пн–Пт 09:00–18:00.` }, () => P.contactsPage());
page('policy/', { title: 'Політика конфіденційності', description: 'Політика конфіденційності сайту ЖК «Бетховен»: які дані ми збираємо через форми заявок, як їх використовуємо та захищаємо.' }, () => P.policyPage());

for (const pg of pages) {
  setPage(pg.p);
  const r = pg.render(ctxFor());
  const html = layout({
    path: pg.p,
    title: r.title || pg.meta.title,
    description: r.description || pg.meta.description,
    body: r.body,
    overlay: pg.meta.overlay,
    ogImage: r.ogImage || pg.meta.ogImage,
    jsonld: r.jsonld,
  });
  const file = path.join(OUT, pg.p, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

/* ---------- 404 (served at any depth → base resolved at runtime) ---------- */
setPage('');
{
  const r = P.notFoundPage();
  let html = layout({ path: '404', title: 'Сторінку не знайдено', description: 'Сторінку не знайдено.', body: r.body, noindex: true });
  html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script>(function(){var m=location.pathname.match(/^\\/[^/]+\\//);var b=(m&&/github\\.io$/.test(location.hostname))?m[0]:"/";document.write(\'<base href="\'+b+\'">\');})();</script>');
  fs.writeFileSync(path.join(OUT, '404.html'), html);
}

/* ---------- redirects from legacy URLs ---------- */
const redirects = {
  'technology/': 'about/#technology',
  'confidential/': 'policy/',
};
for (const n of news.filter((x) => x.kind === 'report')) redirects[`news/${n.slug}/`] = `construction-progresses/${n.report}/`;
for (const [from, to] of Object.entries(redirects)) {
  setPage(from);
  const target = u(to);
  const html = `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>Переадресація…</title><link rel="canonical" href="${site.domain}/${to.replace(/#.*/, '').replace(/\/$/, '')}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${target}"><script>location.replace(${JSON.stringify(target)})</script></head><body><p>Сторінка переїхала: <a href="${target}">перейти</a>.</p></body></html>`;
  const file = path.join(OUT, from, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

/* ---------- sitemap / robots ---------- */
const urls = pages.map((p) => `${site.domain}/${p.p}`.replace(/\/$/, ''));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((l) => `  <url><loc>${l}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.domain}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

/* ---------- prune unused images ---------- */
const imgDir = path.join(OUT, 'assets/img');
let removed = 0;
if (process.argv.includes('--prune')) for (const f of fs.readdirSync(imgDir)) {
  const key = f.replace(/\.webp$/, '');
  if (!usedImages.has(key)) { fs.unlinkSync(path.join(imgDir, f)); removed++; }
}
console.log(`Built ${pages.length} pages, ${Object.keys(redirects).length} redirects; images used: ${usedImages.size}, pruned: ${removed}`);
