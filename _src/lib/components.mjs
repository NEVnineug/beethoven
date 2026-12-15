import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, promo } from '../data/site.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SRC = path.resolve(__dirname, '..');
export const ROOT = path.resolve(SRC, '..');
export const OUT = path.join(ROOT, 'docs');

export const IMAGES = JSON.parse(fs.readFileSync(path.join(SRC, 'data/images.json'), 'utf8'));
export const usedImages = new Set();

/* ---------- page context (for relative URLs) ---------- */
let depth = 0;
let currentPath = '';
export function setPage(p) { currentPath = p; depth = p ? p.split('/').filter(Boolean).length : 0; }
export function getPath() { return currentPath; }
/** relative url to a site path like "apartments/" or "assets/css/main.css" */
export function u(p = '') {
  const prefix = depth ? '../'.repeat(depth) : './';
  if (!p) return prefix;
  return prefix + p.replace(/^\//, '');
}
export function abs(p = '') { return `${site.domain}/${p.replace(/\/$/, '')}`.replace(/\/$/, '') || site.domain; }
/** expand {{path}} placeholders inside rich text */
export function links(html) { return html.replace(/\{\{([^}]*)\}\}/g, (_, p) => u(p)); }

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const area = (n) => n.toFixed(2).replace('.', ',');
export const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);

/* ---------- images ---------- */
export function hasImg(id) { return !!IMAGES[id]; }
export function imgUrl(id, want = 1280) {
  const m = IMAGES[id];
  if (!m) throw new Error('Missing image ' + id);
  usedImages.add(`${id}-${pick(m, want)}`);
  return u(`assets/img/${id}-${pick(m, want)}.webp`);
}
export function imgAbs(id, want = 1280) {
  const m = IMAGES[id];
  usedImages.add(`${id}-${pick(m, want)}`);
  return `${site.domain}/assets/img/${id}-${pick(m, want)}.webp`;
}
function pick(m, want) {
  const ws = m.widths;
  return ws.find((w) => w >= want) || ws[ws.length - 1];
}
/**
 * Responsive <img>.
 * opts: alt, sizes, cls, eager, max (largest width to offer), fetch (high)
 */
export function img(id, opts = {}) {
  const m = IMAGES[id];
  if (!m) { console.warn('  ! missing image', id); return ''; }
  const ws = m.widths.filter((w) => !opts.max || w <= opts.max);
  const list = ws.length ? ws : [m.widths[0]];
  list.forEach((w) => usedImages.add(`${id}-${w}`));
  const srcset = list.map((w) => `${u(`assets/img/${id}-${w}.webp`)} ${w}w`).join(', ');
  const src = u(`assets/img/${id}-${list[Math.min(1, list.length - 1)]}.webp`);
  const attrs = [
    `src="${src}"`,
    `srcset="${srcset}"`,
    `sizes="${opts.sizes || '100vw'}"`,
    `width="${m.w}" height="${m.h}"`,
    `alt="${esc(opts.alt || '')}"`,
    opts.eager ? 'fetchpriority="high"' : 'loading="lazy"',
    'decoding="async"',
    opts.cls ? `class="${opts.cls}"` : '',
  ];
  return `<img ${attrs.filter(Boolean).join(' ')}>`;
}

/* ---------- icons (24px, stroke) ---------- */
const P = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowUR: '<path d="M7 17L17 7M8 7h9v9"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  sofa: '<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M5 18v2M19 18v2"/>',
  flame: '<path d="M12 21c-3.9 0-7-2.7-7-6.5 0-3 2-5 3.5-6.5.3 2 1.3 3 2.5 3.5C11 8 12 5 14 3c.5 3 5 5.5 5 11 0 4-3.1 7-7 7z"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3zM6 19v2M18 19v2M7 13h.01M17 13h.01"/>',
  window: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M4 12h16"/>',
  facade: '<path d="M4 21V5l8-2 8 2v16"/><path d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h2M14 16h2"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  tree: '<path d="M12 21v-6"/><path d="M12 15c-4 0-6-2.5-6-5.5S8.5 3 12 3s6 3.5 6 6.5S16 15 12 15z"/>',
  noCar: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8M8 15v-3l1-3h6"/>',
  play2: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/>',
  run: '<circle cx="14" cy="4.5" r="1.8"/><path d="M8 21l3-6 3 2v5M6 11l3-3 4 1 2 3 3 1"/>',
  shop: '<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  wallet: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l12-3v3M16 13.5h2"/>',
  percent: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  building: '<path d="M4 21V4h10v17M14 9h6v12M8 8h2M8 12h2M8 16h2M17 13h.01M17 17h.01"/>',
  telegram: '<path d="M21 4L3 11l6 2.2M21 4l-3 16-7.5-5.5M21 4L9 13.2v5.3l3-3.5"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  facebook: '<path d="M14 21v-8h3l.5-3.5H14V7.8c0-1 .3-1.8 1.8-1.8H18V3a22 22 0 0 0-2.8-.2C12.6 2.8 11 4.4 11 7.3v2.2H8V13h3v8"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9v6l5-3z"/>',
  ruler: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  stairs: '<path d="M3 20h5v-5h5v-5h5V5h3"/>',
};
export function icon(name, cls = '') {
  const filled = name === 'play';
  return `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"${filled ? ' style="fill:currentColor;stroke:none"' : ''}>${P[name] || ''}</svg>`;
}

export const keys = '<span class="keys" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
export function eyebrow(text) { return `<span class="eyebrow">${keys}${text}</span>`; }

/* ---------- logo ---------- */
const logoSvg = fs.readFileSync(path.join(SRC, 'assets/brand/logo.svg'), 'utf8')
  .replace(/fill="#313131"/g, 'fill="currentColor"')
  .replace('<svg ', '<svg role="img" aria-label="Бетховен — симфонія кращого життя" ')
  .replace(/\n/g, '');
export const logo = logoSvg;

/* ---------- navigation ---------- */
export const NAV = [
  { href: 'apartments/', label: 'Квартири' },
  { href: 'about/', label: 'Про комплекс' },
  { href: 'infrastructure/', label: 'Локація' },
  { href: 'purchase-terms/', label: 'Умови купівлі' },
  { href: 'construction-progresses/', label: 'Хід будівництва' },
  { href: 'gallery/', label: 'Галерея' },
];
export const NAV_MORE = [
  { href: 'developer/', label: 'Про забудовника' },
  { href: 'documents/', label: 'Документи' },
  { href: 'news/', label: 'Новини та акції' },
  { href: 'contacts/', label: 'Контакти' },
];

function isCurrent(href) {
  const p = getPath();
  return p === href || (href !== '' && p.startsWith(href));
}
const cur = (href) => (isCurrent(href) ? ' aria-current="page"' : '');

export function leadAttrs({ title, text, context } = {}) {
  return `data-lead${title ? ` data-title="${esc(title)}"` : ''}${text ? ` data-text="${esc(text)}"` : ''}${context ? ` data-context="${esc(context)}"` : ''}`;
}

export function header({ overlay = false } = {}) {
  return `<header class="site-header${overlay ? ' site-header--overlay' : ''}">
  <div class="container site-header__inner">
    <a class="logo" href="${u('')}" aria-label="ЖК «Бетховен» — на головну">${logo}</a>
    <nav class="nav" aria-label="Основна навігація">
      <ul class="nav__list">
        ${NAV.map((n) => `<li class="nav__item"><a class="nav__link" href="${u(n.href)}"${cur(n.href)}>${n.label}</a></li>`).join('')}
        <li class="nav__item nav__item--drop">
          <button class="nav__link" type="button" aria-expanded="false" aria-haspopup="true">Ще ${icon('chevron')}</button>
          <div class="nav__drop">${NAV_MORE.map((n) => `<a href="${u(n.href)}"${cur(n.href)}>${n.label}</a>`).join('')}</div>
        </li>
      </ul>
    </nav>
    <div class="header-actions">
      <a class="header-phone" href="tel:${site.phone}" aria-label="Подзвонити ${site.phoneLabel}">${icon('phone')}<span>${site.phoneLabel}<small>Пн–Пт 09:00–18:00</small></span></a>
      <button class="btn btn--sm" type="button" ${leadAttrs({ title: 'Підібрати квартиру', context: 'Шапка: Підібрати квартиру' })}>Підібрати квартиру</button>
      <button class="burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="menu" id="menu" hidden role="dialog" aria-modal="true" aria-label="Меню">
  <div class="container">
    <div class="menu__top">
      <a class="logo" href="${u('')}" aria-label="На головну">${logo}</a>
      <button class="menu__close" type="button" aria-label="Закрити меню">${icon('close')}</button>
    </div>
    <div class="menu__body">
      <ul class="menu__list">
        <li><a href="${u('')}"${getPath() === '' ? ' aria-current="page"' : ''}>Головна <small>00</small></a></li>
        ${NAV.map((n, i) => `<li><a href="${u(n.href)}"${cur(n.href)}>${n.label} <small>0${i + 1}</small></a></li>`).join('')}
      </ul>
      <div class="menu__contacts">
        <div class="menu__sub">${NAV_MORE.map((n) => `<a href="${u(n.href)}">${n.label}</a>`).join('')}</div>
        <div class="contact-lines">
          <a class="contact-line" href="tel:${site.phone}"><span class="contact-line__ico">${icon('phone')}</span><span><small>Відділ продажу</small><b>${site.phoneLabel}</b></span></a>
          <a class="contact-line" href="${site.telegramBot}" target="_blank" rel="noopener"><span class="contact-line__ico">${icon('telegram')}</span><span><small>Telegram-бот</small><b>Написати в Telegram</b></span></a>
          <div class="contact-line"><span class="contact-line__ico">${icon('pin')}</span><span><small>Відділ продажу</small><b>${site.salesOffice}</b></span></div>
        </div>
        <button class="btn btn--lg" type="button" ${leadAttrs({ title: 'Підібрати квартиру', context: 'Меню: Підібрати квартиру' })}>Підібрати квартиру ${icon('arrow', 'ico--arrow')}</button>
      </div>
    </div>
  </div>
</div>`;
}

export function footer() {
  return `<footer class="site-footer dark" role="contentinfo">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <a class="logo" href="${u('')}" aria-label="ЖК «Бетховен» — на головну">${logo}</a>
        <p>Житловий комплекс комфорт-класу від девелопера ${site.developer} у Шевченківському районі Львова.</p>
        <div class="socials">${site.socials.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id)}</a>`).join('')}</div>
      </div>
      <div class="footer__col">
        <h2>Комплекс</h2>
        <ul>${[{ href: 'apartments/', label: 'Квартири' }, { href: 'about/', label: 'Про комплекс' }, { href: 'about/#technology', label: 'Технології будівництва' }, { href: 'infrastructure/', label: 'Локація та інфраструктура' }, { href: 'gallery/', label: 'Галерея' }].map((n) => `<li><a href="${u(n.href)}">${n.label}</a></li>`).join('')}</ul>
      </div>
      <div class="footer__col">
        <h2>Покупцям</h2>
        <ul>${[{ href: 'purchase-terms/', label: 'Умови купівлі' }, { href: 'construction-progresses/', label: 'Хід будівництва' }, { href: 'news/', label: 'Новини та акції' }, { href: 'documents/', label: 'Документи' }, { href: 'developer/', label: 'Про забудовника' }, { href: 'contacts/', label: 'Контакти' }].map((n) => `<li><a href="${u(n.href)}">${n.label}</a></li>`).join('')}</ul>
      </div>
      <div class="footer__col">
        <h2>Відділ продажу</h2>
        <div class="footer__contacts">
          <div><small>Телефон</small><a href="tel:${site.phone}">${site.phoneLabel}</a></div>
          <div><small>Email</small><a href="mailto:${site.email}">${site.email}</a></div>
          <div><small>Відділ продажу</small>${site.salesOffice}</div>
          <div><small>Адреса ЖК</small>${site.address.replace('Україна, ', '')}</div>
          <div><small>Графік</small>${site.schedule.map((s) => s.join(' ')).join(' · ')}</div>
        </div>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© <span data-year>2026</span> ЖК «Бетховен» · ${site.developer}</span>
      <span><a href="${u('policy/')}">Політика конфіденційності</a></span>
    </div>
  </div>
  <div class="footer__word" aria-hidden="true">Бетховен</div>
</footer>`;
}

/* ---------- lead form ---------- */
let formSeq = 0;
export function leadForm({ context = 'Заявка з сайту', button = 'Отримати консультацію', interests = false, dark = false, id } = {}) {
  const n = id || `f${++formSeq}`;
  return `<form class="form" data-lead-form data-context="${esc(context)}" novalidate>
  <div class="field"><input id="${n}-name" name="name" type="text" autocomplete="name" placeholder=" " required minlength="2"><label for="${n}-name">Ваше ім’я</label><span class="field__err">Вкажіть, будь ласка, ім’я</span></div>
  <div class="field"><input id="${n}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder=" " required><label for="${n}-phone">Номер телефону</label><span class="field__err">Вкажіть номер у форматі +380 (XX) XXX-XX-XX</span></div>
  ${interests ? `<fieldset style="border:0;padding:0;margin:4px 0 0"><legend class="form__label">Що вас цікавить?</legend><div class="chip-group">
    ${['1-кімнатна', '2-кімнатна', 'Розтермінування', '100% оплата'].map((t) => `<label class="chip"><input type="checkbox" name="interest" value="${t}"><span>${t}</span></label>`).join('')}
  </div></fieldset>` : ''}
  <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
  <button class="btn btn--lg btn--block${dark ? '' : ''}" type="submit">${button} ${icon('arrow', 'ico--arrow')}</button>
  <p class="form__legal">Натискаючи кнопку, ви погоджуєтесь з <a href="${u('policy/')}">політикою конфіденційності</a>. Ми не передаємо ваші дані третім особам.</p>
  <div class="form-status form-status--ok" role="status">
    ${icon('checkCircle', 'ico-lg')}
    <h3>Дякуємо! Заявку отримано</h3>
    <p>Менеджер відділу продажу зателефонує вам найближчим часом у робочі години (Пн–Пт 09:00–18:00).</p>
    <p class="small">Не хочете чекати? <a href="tel:${site.phone}"><b>${site.phoneLabel}</b></a> або <a href="${site.telegramBot}" target="_blank" rel="noopener"><b>Telegram-бот</b></a></p>
  </div>
  <div class="form-status form-status--err" role="alert">
    <h3>Не вдалося надіслати заявку</h3>
    <p>Будь ласка, зателефонуйте нам: <a href="tel:${site.phone}"><b>${site.phoneLabel}</b></a> або напишіть у <a href="${site.telegramBot}" target="_blank" rel="noopener"><b>Telegram</b></a>.</p>
  </div>
</form>`;
}

export function modal() {
  return `<div class="modal" id="lead-modal" hidden role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">
  <div class="modal__backdrop" data-close></div>
  <div class="modal__dialog">
    <button class="modal__close" type="button" data-close aria-label="Закрити">${icon('close')}</button>
    <div class="modal__aside on-dark">
      ${img('1081', { alt: '', sizes: '440px', max: 640 })}
      <span class="script">Симфонія щасливого життя</span>
      <ul>
        <li>${icon('check')}Актуальні ціни та наявність квартир</li>
        <li>${icon('check')}Знижки до 10% при 100% оплаті</li>
        <li>${icon('check')}Розтермінування — перший внесок від 30%</li>
        <li>${icon('check')}Візит до відділу продажу та на будівництво</li>
      </ul>
    </div>
    <div class="modal__body">
      ${eyebrow('Відділ продажу')}
      <h2 id="lead-modal-title">Отримайте ціни та планування</h2>
      <p id="lead-modal-text">Менеджер відділу продажу зателефонує, підбере квартиру під ваш бюджет і розповість про актуальні акції.</p>
      ${leadForm({ context: 'Модальна форма', button: 'Надіслати заявку', id: 'modal' })}
    </div>
  </div>
</div>`;
}

export function stickyCta() {
  return `<div class="sticky-cta" aria-label="Швидкий зв’язок">
  <a class="round" href="tel:${site.phone}" aria-label="Подзвонити">${icon('phone')}</a>
  <a class="round" href="${site.telegramBot}" target="_blank" rel="noopener" aria-label="Написати в Telegram">${icon('telegram')}</a>
  <button class="btn" type="button" ${leadAttrs({ title: 'Підібрати квартиру', context: 'Мобільна панель: Підібрати квартиру' })}>Підібрати квартиру</button>
</div>`;
}

export function breadcrumbs(items) {
  const all = [{ href: '', label: 'Головна' }, ...items];
  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: all.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, item: `${site.domain}/${it.href || ''}`.replace(/\/$/, '') })),
  };
  return `<nav aria-label="Хлібні крихти"><ol class="breadcrumbs">${all.map((it, i) => (i === all.length - 1 ? `<li aria-current="page">${it.label}</li>` : `<li><a href="${u(it.href)}">${it.label}</a></li>`)).join('')}</ol></nav>
<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
}

export function pageHero({ crumbs, title, script, lead, image, extra = '', mod = '' }) {
  if (image) {
    return `<section class="page-hero page-hero--image">
  <div class="page-hero__media">${img(image, { alt: '', eager: true, sizes: '100vw' })}</div>
  <div class="container page-hero__inner">
    ${breadcrumbs(crumbs)}
    <h1>${script ? `<span class="script">${script}</span>` : ''}${title}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
    ${extra}
  </div>
</section>`;
  }
  return `<section class="page-hero${mod ? ` page-hero--${mod}` : ''}">
  <div class="container page-hero__inner">
    ${breadcrumbs(crumbs)}
    <h1>${script ? `<span class="script">${script}</span>` : ''}${title}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ''}
    ${extra}
  </div>
</section>`;
}

export function ctaBand({ title, text, context, bg = '1214', secondary = true }) {
  return `<section class="section section--tight">
  <div class="container">
    <div class="cta-band reveal">
      <div class="cta-band__bg">${img(bg, { alt: '', sizes: '100vw', max: 1280 })}</div>
      <div>
        <h2>${title}</h2>
        ${text ? `<p>${text}</p>` : ''}
      </div>
      <div class="cta-band__ctas">
        <button class="btn btn--lg" type="button" ${leadAttrs({ title: 'Отримати консультацію', context })}>Отримати консультацію ${icon('arrow', 'ico--arrow')}</button>
        ${secondary ? `<a class="btn btn--lg btn--ghost" href="tel:${site.phone}">${icon('phone')} ${site.phoneLabel}</a>` : ''}
      </div>
    </div>
  </div>
</section>`;
}

/* ---------- offer (promo) block ---------- */
export function offerBlock({ compact = false } = {}) {
  return `<section class="section dark offer" id="offer" aria-labelledby="offer-title">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>
        ${eyebrow('Акції до ' + promo.deadlineLabel)}
        <h2 id="offer-title" class="mt-2">Вигідніше — зараз: до −10% на квартири</h2>
      </div>
      <div>
        <p class="lead">Обирайте зручний спосіб оплати — знижка діє і при 100% оплаті, і при акційному розтермінуванні.</p>
        <div class="countdown mt-3" data-deadline="${promo.deadline}"><span class="dot"></span><span>Акція діє ${promo.periodLabel}<span data-days></span></span></div>
      </div>
    </div>
    <div class="offer__grid reveal">
      <div class="offer__cell offer__cell--head">
        <span class="eyebrow">100% оплата</span>
        <div class="offer__big">10<sup>%</sup></div>
        <p class="muted">Максимальна знижка на 2- та 3-кімнатні квартири при повній оплаті вартості житла.</p>
        <button class="btn" type="button" ${leadAttrs({ title: 'Розрахувати ціну зі знижкою', text: 'Менеджер розрахує вартість обраної квартири з урахуванням актуальної знижки та способу оплати.', context: 'Акція: розрахунок ціни зі знижкою' })}>Розрахувати ціну зі знижкою ${icon('arrow', 'ico--arrow')}</button>
      </div>
      <div class="offer__cell">
        <h3 class="h4">Знижки при 100% оплаті</h3>
        <ul class="offer__list">${promo.full.map(([t, v]) => `<li><span>${t}</span><b>−${v}</b></li>`).join('')}</ul>
        <p class="offer__fine mt-1">Оплата протягом 4 банківських днів з дати укладення договору.</p>
      </div>
      <div class="offer__cell">
        <h3 class="h4">Акційне розтермінування</h3>
        ${promo.installment.map((g) => `<div><p class="xsmall muted mb-2" style="letter-spacing:.08em;text-transform:uppercase;font-weight:600">${g.title}</p><ul class="offer__list">${g.rows.map(([t, v]) => `<li><span>${t}</span><b>−${v}</b></li>`).join('')}</ul></div>`).join('')}
      </div>
    </div>
    <p class="offer__fine mt-3">${promo.disclaimer}</p>
  </div>
</section>`;
}

/* ---------- apartment card (server-side) ---------- */
export function roomsLabel(r) { return r === 1 ? '1-кімнатна' : `${r}-кімнатна`; }
export function aptCard(a) {
  return `<article class="apt-card">
  <div class="apt-card__media"><div class="apt-card__tags">${a.discount ? `<span class="tag tag--sale">−${a.discount}%</span>` : ''}<span class="tag tag--dark">Будинок ${a.house}</span></div>
    ${img(a.preview, { alt: `Планування: ${roomsLabel(a.rooms)} квартира ${area(a.area)} м²`, sizes: '(min-width: 1100px) 30vw, (min-width: 700px) 45vw, 90vw', max: 1200 })}
  </div>
  <div class="apt-card__body">
    <div class="apt-card__title"><h3><a class="apt-card__link" href="${u(`apartments/${a.slug}/`)}">${roomsLabel(a.rooms)}</a></h3><span>${a.title}</span></div>
    <dl class="apt-card__specs"><div><dt>Площа</dt><dd>${area(a.area)} м²</dd></div><div><dt>Поверх</dt><dd>${a.floor}</dd></div><div><dt>Будинок</dt><dd>№${a.house}</dd></div></dl>
    <div class="apt-card__price">
      <div>${a.priceOld ? `<div class="price-old">${fmt(a.priceOld)} грн</div>` : ''}<div class="price-new">${fmt(a.price)} грн</div><div class="price-m2">${fmt(a.priceM2)} грн/м²</div></div>
      <span class="apt-card__go" aria-hidden="true">${icon('arrow')}</span>
    </div>
  </div>
</article>`;
}

/* ---------- layout ---------- */
export function layout({ path: p, title, description, body, overlay = false, ogImage = '1211', jsonld = [], noindex = false }) {
  const canonical = `${site.domain}/${p}`.replace(/\/$/, '');
  const fullTitle = title.includes('Бетховен') ? title : `${title} — ЖК «Бетховен», Львів`;
  const org = {
    '@context': 'https://schema.org',
    '@type': 'ApartmentComplex',
    name: 'ЖК «Бетховен»',
    description: site.description,
    url: site.domain,
    telephone: site.phone,
    email: site.email,
    image: imgAbs('1211', 1280),
    address: { '@type': 'PostalAddress', streetAddress: 'вул. Городницька, 47', addressLocality: 'Львів', addressCountry: 'UA' },
    numberOfAccommodationUnits: undefined,
  };
  const ld = [p === '' ? org : null, ...jsonld].filter(Boolean);
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#313131">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="ЖК «Бетховен»">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${imgAbs(ogImage, 1280)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${u('favicon.png')}" type="image/png">
<link rel="apple-touch-icon" href="${u('favicon.png')}">
<link rel="preload" href="${u('assets/fonts/montserrat-cyrillic.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u('assets/css/main.css')}?v=${BUILD}">
${ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body>
<a class="skip-link" href="#main">Перейти до змісту</a>
${header({ overlay })}
<main id="main">
${body}
</main>
${footer()}
${modal()}
${stickyCta()}
<script>window.SITE_CONFIG={leadEndpoint:"/api/feedback",liveHosts:["jk-beethoven.com.ua"]};</script>
<script src="${u('assets/js/main.js')}?v=${BUILD}" defer></script>
</body>
</html>`;
}
export const BUILD = Date.now().toString(36);
