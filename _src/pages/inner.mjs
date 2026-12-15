import { site, promo, terms, complex, location, developer, houses, apartments, gallery, news, documents, reportCovers, monthTitle, monthGen } from '../data/site.mjs';
import { img, icon, eyebrow, u, esc, fmt, area, plural, leadAttrs, leadForm, offerBlock, aptCard, pageHero, ctaBand, links, roomsLabel, hasImg, imgUrl } from '../lib/components.mjs';
import { leadSection } from './home.mjs';

/* ================= Apartments catalog ================= */
export function apartmentsPage() {
  const houses = [...new Set(apartments.map((a) => a.house))].sort();
  const floors = [...new Set(apartments.map((a) => a.floor))].sort((a, b) => a - b);
  const maxPrice = Math.ceil(Math.max(...apartments.map((a) => a.price)) / 10000) * 10000;
  const minPrice = Math.floor(Math.min(...apartments.map((a) => a.price)) / 10000) * 10000;
  const minArea = Math.floor(Math.min(...apartments.map((a) => a.area)));
  const maxArea = Math.floor(Math.max(...apartments.map((a) => a.area)));
  const json = apartments.map((a) => ({
    url: u(`apartments/${a.slug}/`), title: a.title, rooms: a.rooms, roomsLabel: roomsLabel(a.rooms), house: a.house, floor: a.floor,
    area: a.area, price: a.price, priceOld: a.priceOld, priceM2: a.priceM2, discount: a.discount,
    img: imgUrl(a.preview, 640), imgW: 1920, imgH: 1080,
  }));
  const body = `
${pageHero({
    crumbs: [{ href: 'apartments/', label: 'Квартири' }],
    script: 'Оберіть свою мрію',
    title: 'Квартири у ЖК «Бетховен»',
    lead: 'Актуальні квартири у продажу з цінами та плануваннями. Ціни вказані з урахуванням знижки при 100% оплаті — акція діє до ' + promo.deadlineLabel + '.',
  })}
<section class="section" style="padding-top:0" data-catalog>
  <div class="container">
    <div class="catalog">
      <div>
        <button class="btn btn--ghost btn--block filters-toggle mb-3" type="button" aria-expanded="false" aria-controls="filters">${icon('filter')} Фільтри</button>
        <form class="filters" id="filters" data-filters aria-label="Фільтр квартир">
          <fieldset><legend>Кількість кімнат</legend><div class="chip-group">
            <label class="chip"><input type="radio" name="rooms" value="all" checked><span>Усі</span></label>
            <label class="chip"><input type="radio" name="rooms" value="1"><span>1-кімнатні</span></label>
            <label class="chip"><input type="radio" name="rooms" value="2"><span>2-кімнатні</span></label>
          </div></fieldset>
          <fieldset><legend>Будинок</legend><div class="chip-group">
            <label class="chip"><input type="radio" name="house" value="all" checked><span>Усі</span></label>
            ${houses.map((h) => `<label class="chip"><input type="radio" name="house" value="${h}"><span>№${h}</span></label>`).join('')}
          </div></fieldset>
          <fieldset><legend>Поверх</legend><div class="chip-group">
            <label class="chip"><input type="radio" name="floor" value="all" checked><span>Усі</span></label>
            ${floors.map((f) => `<label class="chip"><input type="radio" name="floor" value="${f}"><span>${f}</span></label>`).join('')}
          </div></fieldset>
          <fieldset class="range"><legend>Ціна</legend>
            <div class="range__vals"><span data-price-out>до ${fmt(maxPrice)} грн</span></div>
            <input type="range" name="price" min="${minPrice}" max="${maxPrice}" step="10000" value="${maxPrice}" aria-label="Максимальна ціна, грн">
          </fieldset>
          <fieldset class="range"><legend>Площа</legend>
            <div class="range__vals"><span data-area-out>від ${minArea} м²</span></div>
            <input type="range" name="area" min="${minArea}" max="${maxArea}" step="1" value="${minArea}" aria-label="Мінімальна площа, м²">
          </fieldset>
          <button class="btn btn--ghost btn--sm" type="reset">Скинути фільтри</button>
        </form>
      </div>
      <div>
        <div class="catalog__bar">
          <span class="catalog__count" data-count aria-live="polite">Знайдено ${apartments.length} ${plural(apartments.length, 'квартира', 'квартири', 'квартир')}</span>
          <label class="select"><span class="sr-only">Сортування</span><select data-sort>
            <option value="price-asc">Спочатку дешевші</option>
            <option value="price-desc">Спочатку дорожчі</option>
            <option value="area-asc">Площа: за зростанням</option>
            <option value="area-desc">Площа: за спаданням</option>
            <option value="m2-asc">Ціна за м²</option>
          </select></label>
        </div>
        <div class="apt-grid" data-results>${apartments.map(aptCard).join('')}</div>
        <div class="empty" data-empty hidden>
          <h2 class="h3">За цими параметрами квартир зараз немає</h2>
          <p class="muted">Змініть фільтри або залиште заявку — менеджер підбере схожі варіанти та повідомить про нові квартири у продажу.</p>
          <div class="flex wrap gap-2"><button class="btn" type="button" ${leadAttrs({ title: 'Підберемо квартиру для вас', context: 'Каталог: порожній результат' })}>Підібрати квартиру</button><button class="btn btn--ghost" type="reset" form="filters">Скинути фільтри</button></div>
        </div>
        <div class="cta-band mt-5" style="padding:clamp(24px,3vw,40px)">
          <div><h2 class="h3">Не знайшли свій варіант?</h2><p>Розкажіть, що шукаєте — менеджер підбере квартиру та надішле планування з цінами.</p></div>
          <div class="cta-band__ctas"><button class="btn" type="button" ${leadAttrs({ title: 'Підберемо квартиру для вас', context: 'Каталог: не знайшли варіант' })}>Підібрати квартиру ${icon('arrow', 'ico--arrow')}</button></div>
        </div>
      </div>
    </div>
  </div>
  <script type="application/json" id="apartments-data">${JSON.stringify(json).replace(/</g, '\\u003c')}</script>
</section>
${offerBlock()}
`;
  return { body };
}

/* ================= Apartment detail ================= */
export function apartmentPage(a) {
  const others = apartments.filter((x) => x !== a).sort((x, y) => (x.rooms === a.rooms ? -1 : 1) - (y.rooms === a.rooms ? -1 : 1)).slice(0, 3);
  const title = `${roomsLabel(a.rooms)} квартира ${area(a.area)} м²`;
  const ctxLabel = `${a.title}, будинок ${a.house}, поверх ${a.floor}, ${area(a.area)} м²`;
  const pdfHref = a.pdf ? u(`assets/docs/planuvannia-${a.slug}.pdf`) : null;
  const body = `
${pageHero({
    crumbs: [{ href: 'apartments/', label: 'Квартири' }, { href: `apartments/${a.slug}/`, label: a.title }],
    title,
    mod: 'compact',
    lead: `${a.title} · Будинок №${a.house} · ${a.floor} поверх`,
    extra: `<div class="page-hero__meta">${a.discount ? `<span class="tag tag--sale">−${a.discount}% при 100% оплаті</span>` : ''}<span class="tag tag--line">У продажу</span></div>`,
  })}
<section class="section" style="padding-top:0">
  <div class="container">
    <div class="apt">
      <div class="apt-main">
        <div class="apt-viewer" data-lb-scope>
          <div class="apt-viewer__bar">
            <div class="chip-group" role="tablist" aria-label="Режим перегляду">
              <button class="chip" type="button" role="tab" id="t-plan" aria-controls="p-plan" aria-selected="true" tabindex="0">Планування</button>
              <button class="chip" type="button" role="tab" id="t-floor" aria-controls="p-floor" aria-selected="false" tabindex="-1">На поверсі</button>
            </div>
            ${pdfHref ? `<a class="link-arrow" href="${pdfHref}" download>${icon('download')} Планування PDF</a>` : ''}
          </div>
          <div role="tabpanel" id="p-plan" aria-labelledby="t-plan"><a class="apt-viewer__stage" href="${imgUrl(a.plan, 1920)}" data-lb="plan" data-caption="${esc(title)} — планування">${img(a.plan, { alt: `Планування: ${title}`, eager: true, sizes: '(min-width: 1080px) 60vw, 100vw' })}</a></div>
          <div role="tabpanel" id="p-floor" aria-labelledby="t-floor" hidden><a class="apt-viewer__stage" href="${imgUrl(a.floorPlan, 1920)}" data-lb="plan" data-caption="${esc(title)} — розташування на поверсі">${img(a.floorPlan, { alt: `Розташування квартири на поверсі`, sizes: '(min-width: 1080px) 60vw, 100vw' })}</a></div>
        </div>
        <div class="apt-details">
        <h2 class="h3 mt-5 mb-3">Експлікація приміщень</h2>
        <ul class="rooms-list">${a.rooms_list.map(([n, s]) => `<li><span>${n}</span><b>${s} м²</b></li>`).join('')}</ul>
        <h2 class="h3 mt-5 mb-3">Характеристики</h2>
        <table class="spec-table"><tbody>
          <tr><th scope="row">Загальна площа</th><td>${area(a.area)} м²</td></tr>
          <tr><th scope="row">Житлова площа</th><td>${a.living} м²</td></tr>
          <tr><th scope="row">Кількість кімнат</th><td>${a.rooms}</td></tr>
          <tr><th scope="row">Поверх</th><td>${a.floor}</td></tr>
          <tr><th scope="row">Будинок</th><td>№${a.house}</td></tr>
          <tr><th scope="row">Висота стелі</th><td>2,7 м</td></tr>
          <tr><th scope="row">Опалення</th><td>автономне, власна котельня</td></tr>
        </tbody></table>
        </div>
      </div>
      <aside class="apt-side" aria-label="Вартість">
        <div class="price-card">
          <div class="price-card__row"><span class="eyebrow">Вартість</span>${a.discount ? `<span class="tag tag--sale">−${a.discount}%</span>` : ''}</div>
          <div>
            ${a.priceOld ? `<div class="price-old">${fmt(a.priceOld)} грн</div>` : ''}
            <div class="price-new">${fmt(a.price)} грн</div>
            <div class="price-m2 mt-1">${fmt(a.priceM2)} грн за м²</div>
          </div>
          <p class="price-card__note">Ціна зі знижкою ${a.discount}% при 100% оплаті. Акція діє ${promo.periodLabel}. Доступне також акційне розтермінування з першим внеском від 30%.</p>
          <button class="btn btn--lg btn--block" type="button" ${leadAttrs({ title: 'Забронювати консультацію щодо квартири', text: `${ctxLabel}. Менеджер підтвердить наявність, розрахує вартість та запросить на перегляд.`, context: `Квартира: ${ctxLabel}` })}>Отримати консультацію ${icon('arrow', 'ico--arrow')}</button>
          <button class="btn btn--block btn--ghost" type="button" ${leadAttrs({ title: 'Розрахувати розтермінування', text: `${ctxLabel}. Розрахуємо графік платежів з першим внеском від 30%.`, context: `Розтермінування: ${ctxLabel}` })}>Розрахувати розтермінування</button>
          <a class="link-arrow" href="tel:${site.phone}" style="justify-self:center">${icon('phone')} ${site.phoneLabel}</a>
        </div>
        <div class="tile" style="min-height:0">
          <h3 class="h4">Як оплатити</h3>
          <ul class="checklist">
            <li>${icon('percent')}<div><b>100% оплата</b><span>Знижка −8% на 1-кімнатні та смарт, −10% на 2- та 3-кімнатні</span></div></li>
            <li>${icon('calendar')}<div><b>Розтермінування</b><span>Перший внесок від 30%, далі щомісячно рівними частинами</span></div></li>
          </ul>
          <a class="link-arrow" href="${u('purchase-terms/')}">Умови купівлі ${icon('arrow')}</a>
        </div>
      </aside>
    </div>
  </div>
</section>
<section class="section tone">
  <div class="container">
    <div class="section-head section-head--split">
      <div>${eyebrow('Схожі планування')}<h2 class="mt-2">Інші квартири у продажу</h2></div>
      <a class="link-arrow" href="${u('apartments/')}">Усі квартири ${icon('arrow')}</a>
    </div>
    <div class="apt-grid">${others.map(aptCard).join('')}</div>
  </div>
</section>
${ctaBand({ title: 'Хочете побачити квартиру наживо?', text: `Чекаємо вас у відділі продажу: ${site.salesOffice}. Залиште заявку — узгодимо зручний час.`, context: `Перегляд: ${ctxLabel}`, bg: '1081' })}
`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: `${title} — ЖК «Бетховен»`,
    description: `${a.title}, будинок №${a.house}, ${a.floor} поверх, ${area(a.area)} м²`,
    offers: { '@type': 'Offer', price: a.price, priceCurrency: 'UAH', availability: 'https://schema.org/InStock' },
  };
  return { body, title: `${title}, ${a.title}`, description: `${title} у ЖК «Бетховен», будинок №${a.house}, ${a.floor} поверх. Ціна ${fmt(a.price)} грн зі знижкою ${a.discount}% при 100% оплаті. Планування, експлікація, консультація.`, jsonld: [ld], ogImage: a.preview };
}

/* ================= About ================= */
export function aboutPage() {
  const icons = { lobby: 'sofa', heat: 'flame', parking: 'car', windows: 'window', facade: 'facade', tech: 'layers' };
  const body = `
${pageHero({ crumbs: [{ href: 'about/', label: 'Про комплекс' }], image: '1216', script: 'Симфонія щасливого життя', title: 'Про комплекс', lead: complex.about[0] })}
<section class="section">
  <div class="container">
    <div class="split">
      <div class="reveal">
        ${eyebrow('Концепція')}
        <h2 class="mt-2">Двір без авто, закрита територія і все потрібне поруч</h2>
        <p class="lead mt-3">${complex.about[1]}</p>
      </div>
      <ul class="checklist reveal">
        ${complex.yard.map(([t, d], i) => `<li>${icon(['noCar', 'shield', 'run', 'tree', 'shop'][i])}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}
      </ul>
    </div>
    <div class="stats mt-6 reveal">
      <div class="stat"><div class="stat__num">4</div><div class="stat__label">будинки</div></div>
      <div class="stat"><div class="stat__num">14–16</div><div class="stat__label">поверхів</div></div>
      <div class="stat"><div class="stat__num">166</div><div class="stat__label">місць у підземному паркінгу</div></div>
      <div class="stat"><div class="stat__num">24/7</div><div class="stat__label">охорона та відеоспостереження</div></div>
    </div>
  </div>
</section>
<section class="section tone">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>${eyebrow('Переваги')}<h2 class="mt-2">Що робить життя тут комфортним</h2></div>
      <p class="lead">Інженерні рішення та сервіси, закладені в проєкт від початку.</p>
    </div>
    <div class="bento">
      ${complex.features.map((f, i) => `<article class="tile ${i === 1 ? 'tile--dark ' : ''}b-2 reveal" style="--d:${(i % 3) * 0.06}s"><span class="tile__num">0${i + 1}</span>${icon(icons[f.key], 'ico-lg')}<h3>${f.title}</h3><p>${f.text}</p></article>`).join('')}
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="split split--reverse">
      <div class="media-frame media-frame--tall reveal-img">${img('1062', { alt: 'Лобі будинку ЖК «Бетховен» з дизайнерським оздобленням', sizes: '(min-width: 980px) 50vw, 100vw' })}<div class="media-caption"><span>Лобі</span><span>візуалізація</span></div></div>
      <div class="reveal">
        ${eyebrow('Місця загального користування')}
        <h2 class="mt-2">Лобі, у яке приємно повертатися</h2>
        <p class="lead mt-3">${complex.features[0].text} Дерев’яні панелі, м’які меблі та продумане освітлення задають тон усьому будинку.</p>
        <div class="flex wrap gap-2 mt-4"><a class="btn btn--dark" href="${u('gallery/')}">Дивитися галерею</a></div>
      </div>
    </div>
  </div>
</section>
<section class="section dark" id="technology" aria-labelledby="tech-title">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>${eyebrow('Технології будівництва')}<h2 id="tech-title" class="mt-2">Кращі матеріали — тепло, тихо, надовго</h2></div>
      <p class="lead">${complex.technology}</p>
    </div>
    <div class="bento reveal">
      ${complex.specs.map(([k, v]) => `<div class="tile tile--dark b-2" style="min-height:0;background:var(--ink-800);border-color:var(--line-light)"><p class="xsmall" style="letter-spacing:.14em;text-transform:uppercase;font-weight:600">${k}</p><div class="h4" style="color:var(--paper)">${v}</div></div>`).join('')}
    </div>
  </div>
</section>
${ctaBand({ title: 'Хочете дізнатися більше про квартири?', text: 'Надішлемо планування, актуальні ціни та розповімо про акції.', context: 'Про комплекс: консультація', bg: '1198' })}
`;
  return { body };
}

/* ================= Infrastructure ================= */
export function infrastructurePage() {
  const body = `
${pageHero({ crumbs: [{ href: 'infrastructure/', label: 'Локація' }], image: '1199', script: 'Місце сили', title: 'Локація та інфраструктура', lead: location.intro })}
<section class="section">
  <div class="container">
    <div class="split">
      <div class="reveal">${eyebrow('Район')}<h2 class="mt-2">Усе необхідне — у пішій досяжності</h2></div>
      <p class="lead reveal">${location.text}</p>
    </div>
    <div class="stats mt-5 reveal">
      ${location.highlights.map(([n, unit, label]) => `<div class="stat"><div class="stat__num">${n}<small>${unit}</small></div><div class="stat__label">${label}</div></div>`).join('')}
    </div>
  </div>
</section>
<section class="section tone">
  <div class="container">
    <div class="loc">
      <div class="reveal">
        ${eyebrow('Що поруч')}
        <h2 class="mt-2 mb-4">Інфраструктура за категоріями</h2>
        <div class="loc__tabs" role="tablist" aria-label="Категорії інфраструктури">
          ${location.categories.map((c, i) => `<button class="chip" role="tab" id="itab-${c.id}" aria-controls="ipanel-${c.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" type="button">${c.label}</button>`).join('')}
        </div>
        ${location.categories.map((c, i) => `<div role="tabpanel" id="ipanel-${c.id}" aria-labelledby="itab-${c.id}"${i ? ' hidden' : ''}>
          <ul class="dist-list">${c.items.map(([t, n, unit], k) => `<li><span class="t"><span class="muted">${k + 1}.</span> ${t}</span><span class="v"><b>${n}</b><span>${unit}</span></span></li>`).join('')}</ul>
          <div class="media-frame mt-3" style="aspect-ratio:1280/856;background:#eee">${img(c.img, { alt: `Схема: ${c.label} поруч з ЖК «Бетховен» (номери відповідають списку)`, sizes: '(min-width: 1100px) 40vw, 100vw' })}</div>
        </div>`).join('')}
      </div>
      <div class="reveal">
        <div class="map" style="min-height:560px;height:100%" data-map="${site.mapEmbed}" data-title="ЖК «Бетховен» на карті">
          <div class="map__placeholder">${img('1072', { alt: 'Схема розташування ЖК «Бетховен»', sizes: '(min-width: 1100px) 55vw, 100vw' })}<button class="btn btn--dark" type="button">${icon('pin')} Показати інтерактивну карту</button></div>
          <div class="map__pin"><b>ЖК «Бетховен»</b>${site.addressShort}, Львів</div>
        </div>
        <div class="flex wrap gap-2 mt-3"><a class="btn btn--dark" href="${site.routeUrl}" target="_blank" rel="noopener">${icon('pin')} Прокласти маршрут</a></div>
      </div>
    </div>
  </div>
</section>
${leadSection({ id: 'visit', title: 'Приїжджайте подивитися район і будинки', text: `Відділ продажу чекає вас за адресою ${site.salesOffice}. Залиште номер — узгодимо час візиту.`, context: 'Локація: запис на візит' })}
`;
  return { body };
}

/* ================= Purchase terms ================= */
export function termsPage() {
  const body = `
${pageHero({ crumbs: [{ href: 'purchase-terms/', label: 'Умови купівлі' }], image: '1217', script: 'На твій варіант', title: 'Умови придбання', lead: terms.intro })}
<section class="section">
  <div class="container">
    <div class="pay">
      <article class="pay-card pay-card--accent reveal">
        <div class="pay-card__top"><h2 class="h3">Повна оплата</h2><span class="tag tag--sale">до −10%</span></div>
        <p class="muted">${terms.full}</p>
        <ul>${promo.full.map(([t, v]) => `<li><span>${t}</span><b>−${v}</b></li>`).join('')}<li><span>Акція діє</span><b>${promo.periodLabel}</b></li></ul>
        <button class="btn" type="button" ${leadAttrs({ title: 'Розрахувати вартість при 100% оплаті', context: 'Умови: 100% оплата' })}>Розрахувати вартість ${icon('arrow', 'ico--arrow')}</button>
      </article>
      <article class="pay-card reveal" style="--d:.1s">
        <div class="pay-card__top"><h2 class="h3">Розтермінування</h2><span class="tag">до −6%</span></div>
        <p class="muted">${terms.installment}</p>
        <ul>
          ${promo.installment.map((g) => g.rows.map(([t, v]) => `<li><span>${g.title}: ${t}</span><b>−${v}</b></li>`).join('')).join('')}
        </ul>
        <button class="btn btn--dark" type="button" ${leadAttrs({ title: 'Розрахувати графік платежів', context: 'Умови: розтермінування' })}>Розрахувати платежі ${icon('arrow', 'ico--arrow')}</button>
      </article>
    </div>
    <p class="small muted mt-3">${promo.disclaimer}</p>
  </div>
</section>
<section class="section tone">
  <div class="container">
    <div class="section-head reveal">${eyebrow('Як придбати')}<h2 class="mt-2">Від вибору до ключів — чотири кроки</h2></div>
    <ol class="steps reveal">
      <li class="step"><h3>Оберіть квартиру</h3><p>Перегляньте <a class="accent" href="${u('apartments/')}">актуальні квартири</a> з цінами та плануваннями або залиште заявку на підбір.</p></li>
      <li class="step"><h3>Отримайте консультацію</h3><p>Телефоном ${site.phoneLabel} або у відділі продажу: ${site.salesOffice}.</p></li>
      <li class="step"><h3>Ознайомтеся з документами</h3><p>Дозволи, сертифікати готовності та <a class="accent" href="${u('documents/')}">приклад договору</a> — у відкритому доступі.</p></li>
      <li class="step"><h3>Оплатіть зручним способом</h3><p>100% протягом 4 банківських днів або перший внесок від 30% з розтермінуванням.</p></li>
    </ol>
  </div>
</section>
${leadSection({ id: 'calc', title: 'Розрахуємо вартість обраної квартири', text: 'Залиште номер — менеджер порахує ціну з урахуванням акції та запропонує графік платежів.', context: 'Умови купівлі: розрахунок' })}
`;
  return { body };
}

/* ================= Construction ================= */
export function constructionPage(ctx) {
  const list = ctx.construction;
  const body = `
${pageHero({ crumbs: [{ href: 'construction-progresses/', label: 'Хід будівництва' }], script: 'Наш прогрес', title: 'Хід будівництва', lead: 'Щомісячні фотозвіти з будівельного майданчика ЖК «Бетховен». Будинки №6 і №7 введено в експлуатацію, у будинках №8 і №9 триває будівництво.' })}
<section class="section dark" style="padding-block:clamp(48px,6vw,88px)">
  <div class="container">
    <div class="houses">
      ${houses.map((h) => `<div class="house"><div class="house__n"><small>Будинок</small>№${h.n}</div><span class="house__status${h.status === 'done' ? ' house__status--done' : ''}">${h.label}</span><p>${h.note}</p></div>`).join('')}
    </div>
    <p class="small muted mt-3">Статус станом на липень 2026: у будинку №8 закінчено влаштування зовнішніх і внутрішніх стін та перегородок, монтуються фасадні вікна, влаштовується монолітний каркас паркінгу. У будинку №9 закінчено стіни й перегородки, завершується монтаж вікон, розпочато влаштування фасадів. <a class="accent" href="${u('news/xid_budivnictva_zk_betxoven_vid_kreator_bud_stanom_na_lipen_2026/')}">Детальніше</a></p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head section-head--split">
      <div>${eyebrow('Фотозвіти 2026')}<h2 class="mt-2">Будівництво місяць за місяцем</h2></div>
      <p class="lead">${list.reduce((s, r) => s + r.photos.length, 0)} фото за ${list.length} ${plural(list.length, 'місяць', 'місяці', 'місяців')}. Відкрийте звіт, щоб переглянути всі фото.</p>
    </div>
    <div class="report-grid">
      ${list.map((r, i) => `<article class="report${i === 0 ? ' report--featured' : ''} reveal" style="--d:${(i % 3) * 0.06}s">
        <div class="report__media">${img(reportCovers[r.slug], { alt: `Фотозвіт: ${monthTitle(r.slug)}`, sizes: i === 0 ? '(min-width: 900px) 60vw, 100vw' : '(min-width: 900px) 30vw, 90vw', max: 1080 })}<span class="report__count">${icon('camera')}${r.photos.length} фото</span></div>
        <div class="report__meta"><h3><a href="${u(`construction-progresses/${r.slug}/`)}">${monthTitle(r.slug)}${i === 0 ? ' — останній звіт' : ''}</a></h3><time datetime="${r.iso}">${r.date}</time></div>
      </article>`).join('')}
    </div>
  </div>
</section>
${ctaBand({ title: 'Подивіться будівництво на власні очі', text: `Чекаємо вас у відділі продажу: ${site.salesOffice}. Залиште заявку — узгодимо зручний час.`, context: 'Хід будівництва: запис на перегляд', bg: '1201' })}
`;
  return { body };
}

export function reportPage(r, ctx) {
  const list = ctx.construction;
  const idx = list.indexOf(r);
  const newer = list[idx - 1];
  const older = list[idx + 1];
  const photos = r.photos.filter(hasImg);
  const title = `Хід будівництва: ${monthTitle(r.slug).toLowerCase()}`;
  const body = `
${pageHero({ crumbs: [{ href: 'construction-progresses/', label: 'Хід будівництва' }, { href: `construction-progresses/${r.slug}/`, label: monthTitle(r.slug) }], title: monthTitle(r.slug), lead: `Актуальний статус будівництва ЖК «Бетховен» станом на ${monthGen(r.slug)} року.`, extra: `<div class="page-hero__meta"><span class="tag tag--line">${icon('calendar')} ${r.date}</span><span class="tag tag--line">${icon('camera')} ${photos.length} фото</span></div>` })}
<section class="section" style="padding-top:0">
  <div class="container">
    <div class="photo-grid" data-lb-scope>
      ${photos.map((id, i) => `<a class="ph" href="${imgUrl(id, 1080)}" data-lb="report" data-caption="${monthTitle(r.slug)} — фото ${i + 1} з ${photos.length}">${img(id, { alt: `Будівництво ЖК «Бетховен», ${monthGen(r.slug)}: фото ${i + 1}`, sizes: '(min-width: 1000px) 33vw, (min-width: 600px) 50vw, 100vw', max: 480 })}</a>`).join('')}
    </div>
    <nav class="flex wrap gap-2 justify-between mt-5" aria-label="Інші фотозвіти">
      ${older ? `<a class="btn btn--ghost" href="${u(`construction-progresses/${older.slug}/`)}">← ${monthTitle(older.slug)}</a>` : '<span></span>'}
      <a class="btn btn--ghost" href="${u('construction-progresses/')}">Усі фотозвіти</a>
      ${newer ? `<a class="btn btn--ghost" href="${u(`construction-progresses/${newer.slug}/`)}">${monthTitle(newer.slug)} →</a>` : '<span></span>'}
    </nav>
  </div>
</section>
${ctaBand({ title: 'Хочете приїхати на будівництво?', text: `Щоб побачити будівництво на власні очі, чекаємо вас у відділі продажу: ${site.salesOffice}.`, context: `Фотозвіт ${monthTitle(r.slug)}: запис на перегляд`, bg: reportCovers[r.slug] })}
`;
  return { body, title, description: `Фотозвіт з будівництва ЖК «Бетховен» за ${monthGen(r.slug)} року: ${photos.length} фото з будівельного майданчика у Львові.`, ogImage: reportCovers[r.slug] };
}

/* ================= Gallery ================= */
export function galleryPage() {
  const tabs = [
    { id: 'exterior', label: 'Екстер’єр', items: gallery.exterior.map((id) => ({ id, cap: 'Екстер’єр — візуалізація' })) },
    { id: 'interior', label: 'Інтер’єр', items: gallery.interior.map((id) => ({ id, cap: 'Лобі — візуалізація' })).concat(gallery.photos.map((id) => ({ id, cap: 'Місця загального користування — фото' }))) },
    { id: 'video', label: 'Відео', items: gallery.videos.map((yt) => ({ yt })) },
  ];
  const body = `
${pageHero({ crumbs: [{ href: 'gallery/', label: 'Галерея' }], script: 'Станьте на крок ближче', title: 'Галерея', lead: 'Візуалізації будинків, двору та лобі, фото місць загального користування і відео про будівництво.' })}
<section class="section" style="padding-top:0">
  <div class="container">
    <div class="tabs-bar" role="tablist" aria-label="Розділи галереї">
      ${tabs.map((t, i) => `<button class="chip" type="button" role="tab" id="g-${t.id}" aria-controls="gp-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.label} <span class="chip__count">${t.items.length}</span></button>`).join('')}
    </div>
    ${tabs.map((t, i) => `<div role="tabpanel" id="gp-${t.id}" aria-labelledby="g-${t.id}"${i ? ' hidden' : ''} data-lb-scope>
      <div class="photo-grid">
        ${t.items.map((it, k) => it.yt
          ? `<a class="ph ph--video" href="https://www.youtube.com/watch?v=${it.yt}" data-lb="g-${t.id}" data-yt="${it.yt}" data-caption="Відео ЖК «Бетховен»" aria-label="Переглянути відео ${k + 1}"><img src="https://i.ytimg.com/vi/${it.yt}/hqdefault.jpg" alt="Відео ${k + 1} про ЖК «Бетховен»" loading="lazy" width="480" height="360"><span class="play">${icon('play')}</span></a>`
          : `<a class="ph" href="${imgUrl(it.id, 1920)}" data-lb="g-${t.id}" data-caption="${it.cap}">${img(it.id, { alt: `ЖК «Бетховен»: ${it.cap.toLowerCase()}`, sizes: '(min-width: 1000px) 33vw, (min-width: 600px) 50vw, 100vw', max: 1280, eager: k < 2 && i === 0 })}</a>`).join('')}
      </div>
    </div>`).join('')}
  </div>
</section>
${ctaBand({ title: 'Сподобалось? Подивіться квартири', text: 'Актуальні планування та ціни з урахуванням акцій.', context: 'Галерея: консультація', bg: '1197' })}
`;
  return { body };
}

/* ================= Developer ================= */
export function developerPage() {
  const body = `
${pageHero({ crumbs: [{ href: 'developer/', label: 'Про забудовника' }], script: 'Для вас будує', title: '«Креатор-Буд»', lead: developer.intro })}
<section class="section" style="padding-top:0">
  <div class="container">
    <div class="stats reveal">${developer.stats.map(([n, s, l]) => `<div class="stat"><div class="stat__num">${n}${s ? `<small>${s}</small>` : ''}</div><div class="stat__label">${l}</div></div>`).join('')}</div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="split">
      <div class="reveal">${eyebrow('Створюємо досконале житло')}<h2 class="mt-2">Житлова та комерційна нерухомість у трьох містах</h2><p class="lead mt-3">${developer.text}</p><a class="btn btn--dark mt-4" href="${developer.site}" target="_blank" rel="noopener">Сайт компанії ${icon('arrowUR')}</a></div>
      <div class="media-frame media-frame--wide reveal-img">${img('102', { alt: 'Роботи на об’єкті «Креатор-Буд»', sizes: '(min-width: 980px) 50vw, 100vw' })}</div>
    </div>
    <div class="projects mt-6">
      ${developer.branches.map(([c, id]) => `<div class="project reveal"><div class="project__media">${img(id, { alt: `Філія «Креатор-Буд»: ${c}`, sizes: '(min-width: 900px) 30vw, 90vw' })}</div><h3>${c}</h3><p>Філія компанії</p></div>`).join('')}
    </div>
  </div>
</section>
<section class="section tone">
  <div class="container">
    <div class="section-head reveal">${eyebrow('Проєкти компанії')}<h2 class="mt-2">Інші проєкти «Креатор-Буд»</h2></div>
    <div class="projects">
      ${developer.projects.map((p) => `<article class="project reveal"><div class="project__media">${img(p.img, { alt: p.name, sizes: '(min-width: 900px) 25vw, 90vw' })}</div><h3><a href="${p.url}" target="_blank" rel="noopener">${p.name}</a>${icon('arrowUR')}</h3><p>${p.city}</p></article>`).join('')}
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="split" style="align-items:start">
      <div class="reveal">${eyebrow('Благодійність')}<h2 class="mt-2">Благодійність та гуманітарна діяльність</h2><p class="lead mt-3">${developer.charity}</p></div>
      <div class="reveal">${eyebrow('Юридична інформація')}<dl class="legal mt-3">${developer.legal.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><a class="link-arrow mt-3" href="${u('documents/')}">Документи ЖК ${icon('arrow')}</a></div>
    </div>
  </div>
</section>
${ctaBand({ title: 'Купуйте житло у надійного забудовника', text: 'Отримайте консультацію щодо квартир у ЖК «Бетховен».', context: 'Забудовник: консультація', bg: '1214' })}
`;
  return { body };
}

/* ================= Documents ================= */
export function documentsPage(ctx) {
  const body = `
${pageHero({ crumbs: [{ href: 'documents/', label: 'Документи' }], script: 'Наші дозволи', title: 'Документи', lead: 'Дозвільна документація, сертифікати готовності та зразки договорів ЖК «Бетховен» — у відкритому доступі.' })}
<section class="section" style="padding-top:0">
  <div class="container container--narrow">
    ${ctx.docs.map((g) => `<h2 class="h4 mt-5 mb-3">${g.group}</h2><div class="doc-list">${g.items.map((d) => `<a class="doc" href="${d.href}" download><span class="doc__ico">${d.ext}</span><span><span class="doc__title">${d.title}</span><span class="doc__meta">${d.meta}</span></span><span class="doc__dl">${icon('download')}<span>Завантажити</span></span></a>`).join('')}</div>`).join('')}
    <p class="small muted mt-4">Сертифікати готовності надані у форматі .p7s — PDF-документ з кваліфікованим електронним підписом. Відкрити його можна, наприклад, через сервіс перевірки підпису на сайті id.gov.ua.</p>
  </div>
</section>
${ctaBand({ title: 'Маєте питання щодо документів?', text: 'Юристи та менеджери відділу продажу дадуть відповіді на всі запитання.', context: 'Документи: консультація', bg: '1214' })}
`;
  return { body };
}

/* ================= News ================= */
function newsHref(n) { return n.kind === 'report' ? u(`construction-progresses/${n.report}/`) : u(`news/${n.slug}/`); }
function isExpired(n) { return n.until && new Date(n.until + 'T23:59:59') < new Date(); }
function newsCard(n) {
  const cat = n.kind === 'promo' ? 'Акція' : n.kind === 'report' ? 'Фотозвіт' : 'Новина';
  const expired = isExpired(n);
  return `<article class="news-card${expired ? ' is-expired' : ''}" data-cat="${n.kind}">
  <div class="news-card__media">${img(n.img, { alt: '', sizes: '(min-width: 1000px) 30vw, 90vw' })}</div>
  <div class="news-card__meta"><span class="tag${n.kind === 'promo' && !expired ? ' tag--sale' : ''}">${cat}</span>${expired ? '<span class="tag tag--line">Завершена</span>' : ''}<time>${n.date}</time></div>
  <h3><a href="${newsHref(n)}">${n.title}</a></h3>
  <p>${n.excerpt}</p>
</article>`;
}
export function newsPage() {
  const body = `
${pageHero({ crumbs: [{ href: 'news/', label: 'Новини та акції' }], script: 'Завжди в курсі подій', title: 'Новини та акції', lead: 'Актуальні акції, новини будівництва та оголошення відділу продажу ЖК «Бетховен».' })}
<section class="section" style="padding-top:0">
  <div class="container">
    <div class="tabs-bar" data-news-filter aria-label="Фільтр новин">
      <button class="chip" type="button" aria-pressed="true" data-value="all">Усі</button>
      <button class="chip" type="button" aria-pressed="false" data-value="promo">Акції</button>
      <button class="chip" type="button" aria-pressed="false" data-value="news">Новини</button>
      <button class="chip" type="button" aria-pressed="false" data-value="report">Фотозвіти</button>
    </div>
    <div class="news-grid">${news.map(newsCard).join('')}</div>
    <div class="cta-band mt-6" style="padding:clamp(24px,3vw,40px)">
      <div><h2 class="h3">Лише корисні новини</h2><p>Актуальні новини та акції від забудовника — у нашому каналі в Telegram.</p></div>
      <div class="cta-band__ctas"><a class="btn" href="${site.telegram}" target="_blank" rel="noopener">${icon('telegram')} Підписатися в Telegram</a></div>
    </div>
  </div>
</section>`;
  return { body };
}
export function articlePage(n) {
  const related = news.filter((x) => x !== n && x.kind !== 'report').slice(0, 3);
  const expired = isExpired(n);
  const body = `
${pageHero({ crumbs: [{ href: 'news/', label: 'Новини та акції' }, { href: `news/${n.slug}/`, label: n.kind === 'promo' ? 'Акція' : 'Новина' }], title: n.title, extra: `<div class="page-hero__meta"><span class="tag${n.kind === 'promo' && !expired ? ' tag--sale' : ''}">${n.kind === 'promo' ? 'Акція' : 'Новина'}</span>${expired ? '<span class="tag tag--line">Акція завершена</span>' : ''}<span class="tag tag--line">${icon('calendar')} ${n.date}</span></div>` })}
<section class="section" style="padding-top:0">
  <div class="container">
    <div class="article">
      <div>
        <div class="article__cover">${img(n.img, { alt: '', sizes: '(min-width: 1000px) 60vw, 100vw', eager: true })}</div>
        <div class="prose">${links(n.body)}</div>
      </div>
      <aside class="aside-card">
        ${eyebrow('Відділ продажу')}
        <h3>${n.kind === 'promo' && !expired ? 'Зафіксуйте ціну зі знижкою' : 'Отримайте консультацію'}</h3>
        <p>Менеджер розповість про квартири у продажу, актуальні ціни та умови.</p>
        <button class="btn btn--block" type="button" ${leadAttrs({ title: 'Отримати консультацію', context: `Новина: ${n.title}` })}>Залишити заявку ${icon('arrow', 'ico--arrow')}</button>
        <a class="btn btn--block btn--ghost" style="--fg:var(--paper);--bd:rgba(243,242,241,.3)" href="tel:${site.phone}">${icon('phone')} ${site.phoneLabel}</a>
      </aside>
    </div>
  </div>
</section>
<section class="section tone">
  <div class="container">
    <div class="section-head section-head--split"><div>${eyebrow('Ще новини')}<h2 class="mt-2">Схожі новини</h2></div><a class="link-arrow" href="${u('news/')}">Усі новини ${icon('arrow')}</a></div>
    <div class="news-grid">${related.map(newsCard).join('')}</div>
  </div>
</section>`;
  return { body, title: n.title, description: n.excerpt, ogImage: n.img, jsonld: [{ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.title, datePublished: n.date.split('.').reverse().join('-') }] };
}

/* ================= Contacts ================= */
export function contactsPage() {
  const body = `
${pageHero({ crumbs: [{ href: 'contacts/', label: 'Контакти' }], script: 'Завжди на зв’язку', title: 'Контакти', lead: 'Зателефонуйте, напишіть у Telegram або завітайте до відділу продажу — допоможемо обрати квартиру.' })}
<section class="section" style="padding-top:0">
  <div class="container">
    <div class="lead-block">
      <div>
        <div class="contact-lines contact-lines--light" style="margin-top:0">
          <a class="contact-line" href="tel:${site.phone}"><span class="contact-line__ico">${icon('phone')}</span><span><small>Телефон</small><b>${site.phoneLabel}</b></span></a>
          <a class="contact-line" href="mailto:${site.email}"><span class="contact-line__ico">${icon('mail')}</span><span><small>Email</small><b>${site.email}</b></span></a>
          <a class="contact-line" href="${site.telegramBot}" target="_blank" rel="noopener"><span class="contact-line__ico">${icon('telegram')}</span><span><small>Telegram-бот</small><b>Зв’язатися з відділом продажу</b></span></a>
          <div class="contact-line"><span class="contact-line__ico">${icon('clock')}</span><span><small>Графік роботи</small><b>Пн–Пт 09:00–18:00 · Сб–Нд вихідні</b></span></div>
          <div class="contact-line"><span class="contact-line__ico">${icon('building')}</span><span><small>Відділ продажу</small><b>${site.salesOffice}</b></span></div>
          <div class="contact-line"><span class="contact-line__ico">${icon('pin')}</span><span><small>Адреса</small><b>${site.address}</b></span></div>
        </div>
        <div class="flex wrap gap-2 mt-4"><a class="btn btn--dark" href="${site.routeUrl}" target="_blank" rel="noopener">${icon('pin')} Прокласти маршрут</a></div>
        <div class="socials">${site.socials.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id)}</a>`).join('')}</div>
      </div>
      <div class="lead-card">
        <h2 class="h3">Залиште заявку</h2>
        <p>Менеджер зателефонує у робочий час та відповість на всі питання.</p>
        ${leadForm({ context: 'Контакти: заявка', button: 'Надіслати заявку', interests: true })}
      </div>
    </div>
    <div class="map mt-6" style="min-height:480px" data-map="${site.mapEmbed}" data-title="ЖК «Бетховен» на карті">
      <div class="map__placeholder">${img('1072', { alt: 'Схема розташування ЖК «Бетховен»', sizes: '100vw' })}<button class="btn btn--dark" type="button">${icon('pin')} Показати інтерактивну карту</button></div>
      <div class="map__pin"><b>ЖК «Бетховен»</b>${site.addressShort}, Львів</div>
    </div>
  </div>
</section>`;
  return { body };
}

/* ================= Policy ================= */
export function policyPage() {
  const body = `
${pageHero({ crumbs: [{ href: 'policy/', label: 'Політика конфіденційності' }], title: 'Політика конфіденційності' })}
<section class="section" style="padding-top:0">
  <div class="container container--narrow">
    <div class="prose">
      <h2>Які дані ми збираємо</h2>
      <p>Залишаючи заявку на сайті, ви повідомляєте ім’я та номер телефону. Ці дані потрібні лише для того, щоб менеджер відділу продажу ЖК «Бетховен» міг зв’язатися з вами та надати консультацію щодо придбання нерухомості. Ми залишаємо за собою право запросити додаткову інформацію, якщо вона необхідна для надання послуг.</p>
      <h2>Файли cookie</h2>
      <p>Коли ви заходите на сайт, на ваш пристрій можуть бути відправлені один або кілька файлів cookie. Вони використовуються для підвищення якості послуг, зокрема для збереження налаштувань користувача.</p>
      <h2>Інформація про відвідування</h2>
      <p>При доступі на сайт сервери автоматично записують певну інформацію. Ці журнали можуть містити веб-запит, IP-адресу, тип та мову браузера, дату та час запиту.</p>
      <h2>Ваші права</h2>
      <p>Надаючи дані, ви підтверджуєте, що ознайомились із переліком своїх прав як суб’єкта персональних даних згідно зі статтею 8 Закону України «Про захист персональних даних»: <a href="https://zakon.rada.gov.ua/laws/show/2297-17" target="_blank" rel="noopener">zakon.rada.gov.ua/laws/show/2297-17</a>.</p>
      <h2>Контакти</h2>
      <p>З питань обробки персональних даних звертайтеся: <a href="mailto:${site.email}">${site.email}</a>, ${site.phoneLabel}.</p>
    </div>
  </div>
</section>`;
  return { body };
}

/* ================= 404 ================= */
export function notFoundPage() {
  const body = `
<section class="page-hero" style="min-height:70vh;display:flex;align-items:center">
  <div class="container page-hero__inner">
    <span class="script" style="font-size:clamp(4rem,10vw,9rem);color:var(--bronze-700)">404</span>
    <h1>Сторінку не знайдено</h1>
    <p class="lead">Можливо, вона переїхала. Почніть з головної або перегляньте квартири у продажу.</p>
    <div class="flex wrap gap-2 mt-3"><a class="btn btn--dark" href="${u('')}">На головну</a><a class="btn btn--ghost" href="${u('apartments/')}">Квартири</a></div>
  </div>
</section>`;
  return { body };
}
