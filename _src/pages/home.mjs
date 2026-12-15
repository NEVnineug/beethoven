import { site, promo, complex, location, developer, houses, apartments, faq, reportCovers, monthTitle } from '../data/site.mjs';
import { img, icon, eyebrow, u, esc, fmt, area, leadAttrs, leadForm, offerBlock, aptCard, links, keys } from '../lib/components.mjs';

export function homePage(ctx) {
  const minPrice = Math.min(...apartments.map((a) => a.price));
  const byRooms = (r) => apartments.filter((a) => a.rooms === r);
  const typo = [1, 2].map((r) => {
    const list = byRooms(r);
    return { r, count: list.length, price: Math.min(...list.map((a) => a.price)), area: Math.min(...list.map((a) => a.area)), m2: Math.min(...list.map((a) => a.priceM2)), img: r === 1 ? '1013' : '1014' };
  });
  const reports = ctx.construction.slice(0, 3);

  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__media">${img('1211', { alt: 'Візуалізація ЖК «Бетховен» у Львові', eager: true, sizes: '100vw' })}</div>
  <div class="hero__body container">
    <p class="hero__kicker">${keys}Житловий комплекс комфорт-класу · Львів</p>
    <h1 class="hero__title" id="hero-title"><span class="sr-only">ЖК </span>Бетховен<span class="script">Симфонія щасливого життя</span></h1>
    <div class="hero__row">
      <p class="hero__lead">Чотири будинки на закритій зеленій території поруч з Високим замком — у 6 хвилинах на авто від центру Львова. Двір без авто, автономне опалення, підземний паркінг.</p>
      <div class="hero__ctas on-dark">
        <a class="btn btn--lg" href="${u('apartments/')}">Обрати квартиру ${icon('arrow', 'ico--arrow')}</a>
        <button class="btn btn--lg btn--ghost" type="button" ${leadAttrs({ title: 'Отримайте ціни та планування', context: 'Головний екран: ціни та планування' })}>Отримати ціни та планування</button>
      </div>
    </div>
  </div>
  <div class="hero__facts">
    <ul class="container">
      <li><strong>від ${fmt(minPrice)} грн</strong><span>1-кімнатні від ${area(typo[0].area)} м²</span></li>
      <li><strong>до −10%</strong><span>при 100% оплаті до ${promo.deadlineLabel}</span></li>
      <li><strong>від 30%</strong><span>перший внесок при розтермінуванні</span></li>
      <li><strong>№6 і №7 здано</strong><span>будинки введено в експлуатацію</span></li>
    </ul>
  </div>
  <span class="hero__scroll" aria-hidden="true">Гортайте</span>
</section>

<section class="section" id="apartments" aria-labelledby="apts-title">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>
        ${eyebrow('01 — Квартири')}
        <h2 id="apts-title" class="mt-2">Оберіть свою квартиру</h2>
      </div>
      <div>
        <p class="lead">Функціональні 1- та 2-кімнатні планування з кухнею-студією та лоджіями. Ціни нижче вже враховують знижку при 100% оплаті.</p>
      </div>
    </div>
    <div class="types">
      ${typo.map((t, i) => `<article class="type-card reveal" style="--d:${i * 0.1}s">
        <div class="type-card__media">${img(t.img, { alt: `Приклад планування ${t.r}-кімнатної квартири`, sizes: '(min-width: 900px) 25vw, 90vw' })}</div>
        <div class="type-card__body">
          <span class="tag tag--line" style="width:fit-content">${t.count} ${t.count === 1 ? 'варіант' : 'варіанти'} у продажу</span>
          <h3>${t.r}-кімнатні</h3>
          <dl>
            <div><dt>Площа</dt><dd>від ${area(t.area)} м²</dd></div>
            <div><dt>Ціна за м²</dt><dd>від ${fmt(t.m2)} грн</dd></div>
            <div><dt>Ціна за квартиру</dt><dd>від ${fmt(t.price)} грн</dd></div>
          </dl>
          <div class="type-card__ctas">
            <a class="btn btn--dark" href="${u(`apartments/?rooms=${t.r}`)}">Дивитися планування</a>
            <button class="btn btn--ghost" type="button" ${leadAttrs({ title: `Отримати добірку ${t.r}-кімнатних квартир`, context: `Головна: ${t.r}-кімнатні` })}>Отримати ціни</button>
          </div>
        </div>
      </article>`).join('')}
    </div>
    <div class="apt-grid apt-grid--scroll mt-4" aria-label="Квартири у продажу">
      ${apartments.slice().sort((a, b) => a.price - b.price).map((a) => `<div class="reveal">${aptCard(a)}</div>`).join('')}
    </div>
    <p class="scroll-hint">${icon('arrow')} Гортайте вбік, щоб побачити всі квартири</p>
    <div class="flex wrap gap-2 items-center justify-between mt-4 reveal">
      <p class="muted">Не знайшли потрібний варіант? Менеджер підбере квартиру під ваш бюджет.</p>
      <div class="flex wrap gap-2">
        <a class="link-arrow" href="${u('apartments/')}">Усі квартири з фільтрами ${icon('arrow')}</a>
      </div>
    </div>
  </div>
</section>

${offerBlock()}

<section class="section" id="concept" aria-labelledby="concept-title">
  <div class="container">
    <div class="split split--wide-media">
      <div class="media-frame media-frame--tall reveal-img">
        ${img('1214', { alt: 'Вид з висоти на чотири будинки ЖК «Бетховен» та озеленений двір', sizes: '(min-width: 980px) 55vw, 100vw' })}
        <div class="media-caption"><span>4 будинки</span><span>14–16 поверхів</span></div>
      </div>
      <div class="reveal">
        ${eyebrow('02 — Концепція')}
        <h2 id="concept-title" class="mt-2">Двір без авто — простір для життя</h2>
        <p class="lead mt-3">${complex.about[1].split('. ')[0]}.</p>
        <ul class="checklist mt-4">
          ${complex.yard.map(([t, d], i) => `<li>${icon(['noCar', 'shield', 'run', 'tree', 'shop'][i])}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}
        </ul>
        <a class="link-arrow mt-4" href="${u('about/')}">Детальніше про комплекс ${icon('arrow')}</a>
      </div>
    </div>
  </div>
</section>

<section class="section tone" id="comfort" aria-labelledby="comfort-title">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>
        ${eyebrow('03 — Комфорт')}
        <h2 id="comfort-title" class="mt-2">Продумано до деталей — від лобі до котельні</h2>
      </div>
      <p class="lead">Інженерія та сервіси, що роблять щоденне життя тихим, теплим і передбачуваним за витратами.</p>
    </div>
    <div class="bento">
      <article class="tile tile--image b-3 b-rows-2 reveal">
        ${img('1057', { alt: 'Мебльоване лобі з дизайнерським оздобленням', sizes: '(min-width: 1100px) 50vw, 100vw' })}
        <div class="tile__content"><span class="tile__num" style="color:var(--bronze)">01</span><h3>Мебльовані лобі</h3><p>${complex.features[0].text}</p></div>
      </article>
      <article class="tile tile--dark b-3 reveal">
        <span class="tile__num">02</span>${icon('flame', 'ico-lg')}
        <h3>Автономне опалення</h3><p>${complex.features[1].text}</p>
      </article>
      <article class="tile b-3 reveal" style="--d:.08s">
        <span class="tile__num">03</span>
        <h3>Підземний паркінг</h3><p>Для автівок мешканців та гостей. Гостьові наземні паркомісця винесені за межі двору.</p>
        <div class="tile__big">166 <small>паркомісць</small></div>
      </article>
      <article class="tile b-2 reveal">
        <span class="tile__num">04</span>${icon('window', 'ico-lg')}
        <h3>Панорамні вікна</h3><p>Більше денного світла та видів на місто.</p>
      </article>
      <article class="tile tile--bronze b-2 reveal" style="--d:.08s">
        <span class="tile__num">05</span>
        <h3>Стелі 2,7 м</h3><p>Висота від підлоги до стелі — простір відчувається ширшим.</p>
        <div class="tile__big">2,7 <small>м</small></div>
      </article>
      <article class="tile b-2 reveal" style="--d:.16s">
        <span class="tile__num">06</span>${icon('facade', 'ico-lg')}
        <h3>Кошики під кондиціонери</h3><p>Для кожної квартири — фасад зберігає цілісний вигляд.</p>
      </article>
    </div>
    <div class="stats mt-5 reveal">
      <div class="stat"><div class="stat__num">4</div><div class="stat__label">будинки на закритій території</div></div>
      <div class="stat"><div class="stat__num">14–16</div><div class="stat__label">поверхів у будинках</div></div>
      <div class="stat"><div class="stat__num">166</div><div class="stat__label">місць у підземному паркінгу</div></div>
      <div class="stat"><div class="stat__num">2,7<small>м</small></div><div class="stat__label">висота стелі від підлоги</div></div>
    </div>
    <a class="link-arrow mt-4" href="${u('about/#technology')}">Технології будівництва та характеристики ${icon('arrow')}</a>
  </div>
</section>

<section class="section dark" id="location" aria-labelledby="loc-title">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>
        ${eyebrow('04 — Локація')}
        <h2 id="loc-title" class="mt-2">Тиха зелена частина Львова — і 6 хвилин до центру</h2>
      </div>
      <p class="lead">${location.intro}</p>
    </div>
    <div class="stats reveal">
      ${location.highlights.map(([n, unit, label]) => `<div class="stat"><div class="stat__num">${n}<small>${unit}</small></div><div class="stat__label">${label}</div></div>`).join('')}
    </div>
    <div class="loc mt-5">
      <div class="reveal">
        <div class="loc__tabs" role="tablist" aria-label="Категорії інфраструктури">
          ${location.categories.map((c, i) => `<button class="chip" role="tab" id="tab-${c.id}" aria-controls="panel-${c.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" type="button">${c.label}</button>`).join('')}
        </div>
        ${location.categories.map((c, i) => `<div role="tabpanel" id="panel-${c.id}" aria-labelledby="tab-${c.id}"${i ? ' hidden' : ''}>
          <ul class="dist-list">${c.items.map(([t, n, unit]) => `<li><span class="t">${t}</span><span class="v"><b>${n}</b><span>${unit}</span></span></li>`).join('')}</ul>
        </div>`).join('')}
        <div class="flex wrap gap-2 mt-4">
          <a class="btn btn--ghost" href="${site.routeUrl}" target="_blank" rel="noopener">${icon('pin')} Прокласти маршрут</a>
          <a class="link-arrow" href="${u('infrastructure/')}">Уся інфраструктура ${icon('arrow')}</a>
        </div>
      </div>
      <div class="map reveal" data-map="${site.mapEmbed}" data-title="ЖК «Бетховен» на карті">
        <div class="map__placeholder">${img('1071', { alt: 'Схема розташування ЖК «Бетховен» та інфраструктури поруч', sizes: '(min-width: 1100px) 55vw, 100vw' })}<button class="btn btn--dark" type="button">${icon('pin')} Показати інтерактивну карту</button></div>
        <div class="map__pin"><b>ЖК «Бетховен»</b>${site.addressShort}, Львів</div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="terms" aria-labelledby="terms-title">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>
        ${eyebrow('05 — Умови купівлі')}
        <h2 id="terms-title" class="mt-2">Два зрозумілі способи придбати квартиру</h2>
      </div>
      <p class="lead">Оберіть, що зручніше саме вам — менеджер розрахує точну вартість з урахуванням акції.</p>
    </div>
    <div class="pay">
      <article class="pay-card pay-card--accent reveal">
        <div class="pay-card__top"><h3 class="h4">100% оплата</h3><span class="tag tag--sale">до −10%</span></div>
        <div class="pay-card__big">−10%<small>на 2- та 3-кімнатні · −8% на 1-кімнатні та смарт</small></div>
        <ul>
          <li><span>Термін оплати</span><b>4 банківські дні</b></li>
          <li><span>Вартість фіксується</span><b>змінюється лише при зміні площі за БТІ</b></li>
          <li><span>Акція діє</span><b>до ${promo.deadlineLabel}</b></li>
        </ul>
        <button class="btn" type="button" ${leadAttrs({ title: 'Розрахувати вартість при 100% оплаті', context: 'Умови: 100% оплата' })}>Розрахувати вартість ${icon('arrow', 'ico--arrow')}</button>
      </article>
      <article class="pay-card reveal" style="--d:.1s">
        <div class="pay-card__top"><h3 class="h4">Розтермінування</h3><span class="tag">до −6%</span></div>
        <div class="pay-card__big">від 30%<small>мінімальний перший платіж</small></div>
        <ul>
          <li><span>Залишок вартості</span><b>щомісячно рівними частинами</b></li>
          <li><span>Перший внесок від 50%</span><b>знижка 2%</b></li>
          <li><span>Перший внесок від 75%</span><b>знижка 5–6%</b></li>
        </ul>
        <button class="btn btn--dark" type="button" ${leadAttrs({ title: 'Розрахувати графік платежів', context: 'Умови: розтермінування' })}>Розрахувати платежі ${icon('arrow', 'ico--arrow')}</button>
      </article>
    </div>
    <a class="link-arrow mt-4 reveal" href="${u('purchase-terms/')}">Детальні умови придбання ${icon('arrow')}</a>
  </div>
</section>

<section class="section dark dark--deep" id="progress" aria-labelledby="progress-title">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>
        ${eyebrow('06 — Хід будівництва')}
        <h2 id="progress-title" class="mt-2">Два будинки вже здано. Будівництво — щомісяця у фотозвітах</h2>
      </div>
      <p class="lead">Будинки №6 і №7 введено в експлуатацію. У будинках №8 і №9 триває будівництво — слідкуйте за прогресом або приїжджайте подивитися на власні очі.</p>
    </div>
    <div class="houses reveal">
      ${houses.map((h) => `<div class="house"><div class="house__n"><small>Будинок</small>№${h.n}</div><span class="house__status${h.status === 'done' ? ' house__status--done' : ''}">${h.label}</span><p>${h.note}</p></div>`).join('')}
    </div>
    <div class="report-grid report-grid--3 mt-5">
      ${reports.map((r, i) => `<article class="report reveal" style="--d:${i * 0.08}s">
        <div class="report__media">${img(reportCovers[r.slug], { alt: `Фотозвіт з будівництва: ${monthTitle(r.slug)}`, sizes: '(min-width: 900px) 30vw, 90vw', max: 1080 })}<span class="report__count">${icon('camera')}${r.photos.length} фото</span></div>
        <div class="report__meta"><h3><a href="${u(`construction-progresses/${r.slug}/`)}">${monthTitle(r.slug)}</a></h3><time datetime="${r.iso}">${r.date}</time></div>
      </article>`).join('')}
    </div>
    <div class="flex wrap gap-2 mt-5 reveal">
      <button class="btn" type="button" ${leadAttrs({ title: 'Записатися на перегляд', text: 'Оберемо зручний час для візиту у відділ продажу (вул. Бетховена, 7) та покажемо будівництво.', context: 'Хід будівництва: запис на перегляд' })}>Записатися на перегляд ${icon('arrow', 'ico--arrow')}</button>
      <a class="btn btn--ghost" href="${u('construction-progresses/')}">Усі фотозвіти</a>
    </div>
  </div>
</section>

<section class="section" id="gallery" aria-labelledby="gallery-title">
  <div class="container">
    <div class="section-head section-head--split reveal">
      <div>
        ${eyebrow('07 — Галерея')}
        <h2 id="gallery-title" class="mt-2">Станьте на крок ближче</h2>
      </div>
      <div class="flex wrap gap-2 items-center justify-between">
        <p class="lead">Архітектура, двір та лобі — у візуалізаціях і відео.</p>
        <a class="link-arrow" href="${u('gallery/')}">Відкрити галерею ${icon('arrow')}</a>
      </div>
    </div>
    <div class="mosaic" data-lb-scope>
      ${['1198', '1197', '1057', '1201', '1199', '1062'].map((id, i) => `<a class="ph reveal" style="--d:${(i % 3) * 0.06}s" href="${ctx.imgUrl(id, 1920)}" data-lb="home" data-caption="ЖК «Бетховен» — візуалізація">${img(id, { alt: 'ЖК «Бетховен» — візуалізація', sizes: i === 0 ? '(min-width: 900px) 50vw, 100vw' : '(min-width: 900px) 25vw, 50vw', max: 1280 })}</a>`).join('')}
    </div>
  </div>
</section>

<section class="section tone" id="developer" aria-labelledby="dev-title">
  <div class="container">
    <div class="trust">
      <div class="reveal">
        ${eyebrow('08 — Забудовник')}
        <h2 id="dev-title" class="mt-2">«Креатор-Буд» — створюємо досконале житло з 2006 року</h2>
        <p class="lead mt-3">Вертикально інтегрований холдинг повного циклу з філіями у Києві, Львові та Тернополі, який завжди виконує зобов’язання.</p>
        <div class="stats stats--2 mt-4">
          ${developer.stats.map(([n, s, l]) => `<div class="stat"><div class="stat__num">${n}${s ? `<small>${s}</small>` : ''}</div><div class="stat__label">${l}</div></div>`).join('')}
        </div>
        <a class="link-arrow mt-4" href="${u('developer/')}">Про забудовника ${icon('arrow')}</a>
      </div>
      <div class="reveal" style="--d:.1s">
        <h3 class="h4 mb-3">Документи — у відкритому доступі</h3>
        <div class="doc-list">
          ${ctx.docsPreview.map((d) => `<a class="doc" href="${d.href}" download><span class="doc__ico">${d.ext}</span><span><span class="doc__title">${d.title}</span><span class="doc__meta">${d.meta}</span></span><span class="doc__dl">${icon('download')}<span>Завантажити</span></span></a>`).join('')}
        </div>
        <a class="link-arrow mt-3" href="${u('documents/')}">Усі документи ${icon('arrow')}</a>
      </div>
    </div>
  </div>
</section>

<section class="section" id="faq" aria-labelledby="faq-title">
  <div class="container">
    <div class="split" style="align-items:start">
      <div class="reveal">
        ${eyebrow('09 — Питання')}
        <h2 id="faq-title" class="mt-2">Відповіді на часті запитання</h2>
        <p class="lead mt-3">Не знайшли відповідь? Зателефонуйте нам — менеджер відповість на будь-яке питання.</p>
        <div class="flex wrap gap-2 mt-4">
          <a class="btn btn--dark" href="tel:${site.phone}">${icon('phone')} ${site.phoneLabel}</a>
          <a class="btn btn--ghost" href="${site.telegramBot}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a>
        </div>
      </div>
      <div class="faq reveal">
        ${faq.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}<span class="pm" aria-hidden="true"></span></summary><div class="faq__a">${links(a)}</div></details>`).join('')}
      </div>
    </div>
  </div>
</section>

${leadSection({ id: 'contact', title: 'Отримайте добірку квартир та актуальні ціни', context: 'Головна: фінальна форма' })}
`;
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '').replace(/\{\{[^}]*\}\}/g, '') } })) };
  return { body, jsonld: [faqLd] };
}

export function leadSection({ id = 'contact', title, text, context, image = '1216' }) {
  return `<section class="section dark" id="${id}" aria-labelledby="${id}-title" style="overflow:hidden">
  <div class="container">
    <div class="lead-block">
      <div class="reveal">
        ${eyebrow('Відділ продажу')}
        <h2 id="${id}-title" class="mt-2">${title}</h2>
        <p class="lead mt-3">${text || 'Залиште номер — менеджер зателефонує, підбере квартиру під ваш бюджет, розрахує вартість зі знижкою та запросить на перегляд.'}</p>
        <div class="contact-lines">
          <a class="contact-line" href="tel:${site.phone}"><span class="contact-line__ico">${icon('phone')}</span><span><small>Телефон</small><b>${site.phoneLabel}</b></span></a>
          <a class="contact-line" href="${site.telegramBot}" target="_blank" rel="noopener"><span class="contact-line__ico">${icon('telegram')}</span><span><small>Telegram-бот «Креатор-Буд»</small><b>Зв’язатися з відділом продажу</b></span></a>
          <a class="contact-line" href="${site.routeUrl}" target="_blank" rel="noopener"><span class="contact-line__ico">${icon('pin')}</span><span><small>Відділ продажу</small><b>${site.salesOffice}</b></span></a>
          <div class="contact-line"><span class="contact-line__ico">${icon('clock')}</span><span><small>Графік роботи</small><b>Пн–Пт 09:00–18:00 · Сб–Нд вихідні</b></span></div>
        </div>
      </div>
      <div class="lead-card reveal" style="--d:.1s">
        <h3>Консультація відділу продажу</h3>
        <p>Відповімо на питання, надішлемо планування та актуальні ціни.</p>
        ${leadForm({ context, button: 'Отримати консультацію', interests: true })}
      </div>
    </div>
  </div>
</section>`;
}
