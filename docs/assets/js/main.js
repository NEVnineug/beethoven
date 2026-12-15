/* ЖК «Бетховен» — site interactions (no dependencies) */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');

  var CFG = window.SITE_CONFIG || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function on(el, ev, fn, opt) { if (el) el.addEventListener(ev, fn, opt); }

  /* ---------- focus trap helper ---------- */
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';
  function trap(container, e) {
    if (e.key !== 'Tab') return;
    var f = $$(FOCUSABLE, container).filter(function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && doc.activeElement === last) { first.focus(); e.preventDefault(); }
  }
  var lockCount = 0;
  function lock() { lockCount++; doc.body.classList.add('is-locked'); }
  function unlock() { lockCount = Math.max(0, lockCount - 1); if (!lockCount) doc.body.classList.remove('is-locked'); }

  /* ---------- header ---------- */
  var header = $('.site-header');
  var hero = $('.hero, .page-hero--image');
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (stickyCta) {
      var limit = hero ? hero.offsetHeight * 0.6 : 400;
      var footer = $('.site-footer');
      var nearFooter = footer && footer.getBoundingClientRect().top < window.innerHeight - 40;
      stickyCta.classList.toggle('is-shown', y > limit && !nearFooter);
    }
  }
  var stickyCta = $('.sticky-cta');
  on(window, 'scroll', onScroll, { passive: true });
  onScroll();

  /* dropdown (click/touch support) */
  $$('.nav__item--drop').forEach(function (item) {
    var btn = $('button', item);
    on(btn, 'click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    on(doc, 'click', function (e) { if (!item.contains(e.target)) { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
    on(item, 'keydown', function (e) { if (e.key === 'Escape') { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  });

  /* ---------- mobile menu ---------- */
  var menu = $('#menu');
  var burger = $('.burger');
  function openMenu() {
    menu.hidden = false;
    requestAnimationFrame(function () { menu.classList.add('is-open'); });
    burger.setAttribute('aria-expanded', 'true');
    lock();
    setTimeout(function () { var c = $('.menu__close', menu); if (c) c.focus(); }, 50);
  }
  function closeMenu() {
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    unlock();
    setTimeout(function () { menu.hidden = true; }, 350);
    burger.focus();
  }
  if (menu && burger) {
    on(burger, 'click', openMenu);
    on($('.menu__close', menu), 'click', closeMenu);
    on(menu, 'keydown', function (e) { if (e.key === 'Escape') closeMenu(); trap(menu, e); });
    $$('a', menu).forEach(function (a) { on(a, 'click', function () { if (!a.hasAttribute('data-lead')) closeMenu(); }); });
    $$('.menu__list li', menu).forEach(function (li, i) { var a = $('a', li); if (a) a.style.transitionDelay = (0.05 + i * 0.04) + 's'; });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$('.reveal, .reveal-img');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- tabs ---------- */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var sel = t === tab;
        t.setAttribute('aria-selected', sel ? 'true' : 'false');
        t.tabIndex = sel ? 0 : -1;
        var p = doc.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !sel;
      });
      if (focus) tab.focus();
      list.dispatchEvent(new CustomEvent('tabchange', { detail: tab }));
    }
    tabs.forEach(function (t, i) {
      on(t, 'click', function () { select(t); });
      on(t, 'keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === 'Home') n = tabs[0];
        if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* remember UTM tags of the landing page for later lead submissions */
  try {
    var q = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { if (q.get(k)) sessionStorage.setItem(k, q.get(k)); });
  } catch (_) {}

  /* ---------- phone mask ---------- */
  function formatPhone(v) {
    var d = v.replace(/\D/g, '');
    if (d.indexOf('380') === 0) d = d.slice(3);
    // user may type the full number after the "+380 (" prefix: 380…, 80…, 0…
    if (d.indexOf('380') === 0 && d.length > 9) d = d.slice(3);
    else if (d.indexOf('80') === 0) d = d.slice(2);
    if (d.charAt(0) === '0') d = d.slice(1);
    d = d.slice(0, 9);
    var out = '+380';
    if (d.length) out += ' (' + d.slice(0, 2);
    if (d.length >= 2) out += ')';
    if (d.length > 2) out += ' ' + d.slice(2, 5);
    if (d.length > 5) out += '-' + d.slice(5, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    return { text: out, digits: d };
  }
  $$('input[type="tel"]').forEach(function (inp) {
    on(inp, 'focus', function () { if (!inp.value) inp.value = '+380 ('; });
    on(inp, 'blur', function () { if (formatPhone(inp.value).digits.length === 0) inp.value = ''; });
    on(inp, 'input', function () { inp.value = formatPhone(inp.value).text; });
  });

  /* ---------- forms ---------- */
  function setInvalid(field, bad) { if (field) field.classList.toggle('is-invalid', bad); }
  function isDemo() {
    var h = location.hostname;
    return !(CFG.liveHosts || []).some(function (x) { return h === x || h.slice(-x.length - 1) === '.' + x; });
  }
  $$('form[data-lead-form]').forEach(function (form) {
    on(form, 'submit', function (e) {
      e.preventDefault();
      var nameInp = form.elements.name, phoneInp = form.elements.phone;
      var name = (nameInp && nameInp.value || '').trim();
      var ph = formatPhone(phoneInp.value || '');
      var okName = !nameInp || name.length >= 2;
      var okPhone = ph.digits.length === 9;
      setInvalid(nameInp && nameInp.closest('.field'), !okName);
      setInvalid(phoneInp.closest('.field'), !okPhone);
      if (!okName) { nameInp.focus(); return; }
      if (!okPhone) { phoneInp.focus(); return; }
      if (form.elements.website && form.elements.website.value) return; // honeypot

      var btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      var ctx = form.getAttribute('data-context') || '';
      var interest = $$('input[name="interest"]:checked', form).map(function (i) { return i.value; }).join(', ');
      var payload = {
        name: name || null,
        phone: '380' + ph.digits,
        comment: [ctx, interest].filter(Boolean).join(' · ') || null,
        page: location.pathname
      };
      try {
        // UTM tags are kept for the whole visit, not only on the landing page
        var u = new URLSearchParams(location.search);
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
          var v = u.get(k) || sessionStorage.getItem(k);
          if (v) payload[k] = v;
        });
      } catch (_) {}

      function done(ok) {
        btn.classList.remove('is-loading');
        var okBox = $('.form-status--ok', form), errBox = $('.form-status--err', form);
        if (ok) {
          form.classList.add('is-done');
          okBox.classList.add('is-shown');
          errBox.classList.remove('is-shown');
          okBox.setAttribute('tabindex', '-1'); okBox.focus();
          if (window.dataLayer) window.dataLayer.push({ event: 'formsend', form_context: ctx });
        } else {
          errBox.classList.add('is-shown');
        }
      }

      if (isDemo()) {
        // Preview hosting: no backend available. Simulate success so the UX can be reviewed.
        if (window.console) console.info('[demo] lead payload', payload);
        setTimeout(function () { done(true); }, 700);
        return;
      }
      fetch(CFG.leadEndpoint || '/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { done(r.ok); }).catch(function () { done(false); });
    });
    $$('input', form).forEach(function (i) { on(i, 'input', function () { setInvalid(i.closest('.field'), false); }); });
  });

  /* ---------- lead modal ---------- */
  var modal = $('#lead-modal');
  var lastFocus = null;
  function openModal(trigger) {
    if (!modal) return;
    lastFocus = trigger || doc.activeElement;
    var title = trigger && trigger.getAttribute('data-title');
    var text = trigger && trigger.getAttribute('data-text');
    var ctx = trigger && trigger.getAttribute('data-context');
    var form = $('form', modal);
    $('#lead-modal-title').textContent = title || 'Отримайте ціни та планування';
    $('#lead-modal-text').textContent = text || 'Менеджер відділу продажу зателефонує, підбере квартиру під ваш бюджет і розповість про актуальні акції.';
    form.setAttribute('data-context', ctx || title || 'Заявка з сайту');
    form.classList.remove('is-done');
    $$('.form-status', form).forEach(function (s) { s.classList.remove('is-shown'); });
    if (menu && menu.classList.contains('is-open')) { menu.classList.remove('is-open'); unlock(); setTimeout(function () { menu.hidden = true; }, 350); }
    modal.hidden = false;
    requestAnimationFrame(function () { modal.classList.add('is-open'); });
    lock();
    setTimeout(function () { var f = form.elements.name; if (f) f.focus(); }, 80);
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    unlock();
    setTimeout(function () { modal.hidden = true; }, 300);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  on(doc, 'click', function (e) {
    var t = e.target.closest('[data-lead]');
    if (t) { e.preventDefault(); openModal(t); }
  });
  if (modal) {
    $$('[data-close]', modal).forEach(function (b) { on(b, 'click', closeModal); });
    on(modal, 'keydown', function (e) { if (e.key === 'Escape') closeModal(); trap(modal, e); });
  }

  /* ---------- lightbox ---------- */
  var lb = null, lbItems = [], lbIndex = 0, lbTrigger = null;
  function buildLightbox() {
    lb = doc.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Перегляд зображень');
    lb.hidden = true;
    lb.innerHTML =
      '<div class="lightbox__bar"><span class="lightbox__count" aria-live="polite"></span>' +
      '<button class="lightbox__btn lightbox__close" type="button" aria-label="Закрити"><svg class="ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="lightbox__stage"></div>' +
      '<div class="lightbox__caption"></div>' +
      '<button class="lightbox__btn lightbox__prev" type="button" aria-label="Попереднє"><svg class="ico" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<button class="lightbox__btn lightbox__next" type="button" aria-label="Наступне"><svg class="ico" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
    doc.body.appendChild(lb);
    on($('.lightbox__close', lb), 'click', closeLb);
    on($('.lightbox__prev', lb), 'click', function () { showLb(lbIndex - 1); });
    on($('.lightbox__next', lb), 'click', function () { showLb(lbIndex + 1); });
    on(lb, 'keydown', function (e) {
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
      if (e.key === 'ArrowRight') showLb(lbIndex + 1);
      trap(lb, e);
    });
    on($('.lightbox__stage', lb), 'click', function (e) { if (e.target === e.currentTarget) closeLb(); });
    var sx = null;
    on(lb, 'touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    on(lb, 'touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }
  function showLb(i) {
    var n = lbItems.length;
    lbIndex = (i + n) % n;
    var it = lbItems[lbIndex];
    var stage = $('.lightbox__stage', lb);
    stage.innerHTML = '';
    if (it.yt) {
      var f = doc.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + it.yt + '?autoplay=1&rel=0';
      f.title = it.caption || 'Відео';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      stage.appendChild(f);
    } else {
      var img = new Image();
      img.alt = it.caption || '';
      img.decoding = 'async';
      img.src = it.src;
      stage.appendChild(img);
    }
    $('.lightbox__caption', lb).textContent = it.caption || '';
    $('.lightbox__count', lb).textContent = (lbIndex + 1) + ' / ' + n;
    var multi = n > 1;
    $('.lightbox__prev', lb).hidden = !multi;
    $('.lightbox__next', lb).hidden = !multi;
    // preload neighbours
    [lbIndex + 1, lbIndex - 1].forEach(function (k) { var x = lbItems[(k + n) % n]; if (x && x.src) { var p = new Image(); p.src = x.src; } });
  }
  function openLb(items, index, trigger) {
    if (!lb) buildLightbox();
    lbItems = items; lbTrigger = trigger;
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    lock();
    showLb(index);
    setTimeout(function () { $('.lightbox__close', lb).focus(); }, 60);
  }
  function closeLb() {
    lb.classList.remove('is-open');
    unlock();
    setTimeout(function () { lb.hidden = true; $('.lightbox__stage', lb).innerHTML = ''; }, 300);
    if (lbTrigger) lbTrigger.focus();
  }
  on(doc, 'click', function (e) {
    var t = e.target.closest('[data-lb]');
    if (!t) return;
    e.preventDefault();
    var group = t.getAttribute('data-lb');
    var scope = t.closest('[data-lb-scope]') || doc;
    var els = $$('[data-lb="' + group + '"]', scope).filter(function (el) { return !el.closest('[hidden]'); });
    var items = els.map(function (el) { return { src: el.getAttribute('href'), yt: el.getAttribute('data-yt'), caption: el.getAttribute('data-caption') }; });
    openLb(items, Math.max(0, els.indexOf(t)), t);
  });

  /* ---------- lazy map ---------- */
  $$('[data-map]').forEach(function (box) {
    function load() {
      if (box.getAttribute('data-loaded')) return;
      box.setAttribute('data-loaded', '1');
      var f = doc.createElement('iframe');
      f.src = box.getAttribute('data-map');
      f.title = box.getAttribute('data-title') || 'Карта';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      var ph = $('.map__placeholder', box);
      f.style.opacity = '0';
      f.addEventListener('load', function () { f.style.transition = 'opacity .6s'; f.style.opacity = '1'; if (ph) setTimeout(function () { ph.remove(); }, 700); });
      box.appendChild(f);
    }
    var b = $('button', box);
    on(b, 'click', load);
    if ('IntersectionObserver' in window) {
      var mo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { load(); mo.disconnect(); } }, { rootMargin: '300px' });
      mo.observe(box);
    }
  });

  /* ---------- promo countdown ---------- */
  $$('[data-deadline]').forEach(function (el) {
    var end = new Date(el.getAttribute('data-deadline') + 'T23:59:59');
    var days = Math.ceil((end - new Date()) / 864e5);
    var out = $('[data-days]', el);
    if (!out) return;
    if (days > 0) {
      var w = (days % 10 === 1 && days % 100 !== 11) ? 'день' : (days % 10 >= 2 && days % 10 <= 4 && (days % 100 < 10 || days % 100 >= 20)) ? 'дні' : 'днів';
      out.textContent = ' · залишилось ' + days + ' ' + w;
    } else {
      el.hidden = true;
    }
  });

  /* ---------- apartment plan viewer ---------- */
  $$('[data-viewer]').forEach(function (v) {
    var list = $('[role="tablist"]', v);
    if (!list) return;
    on(list, 'tabchange', function () {});
  });

  /* ---------- catalog ---------- */
  var catalog = $('[data-catalog]');
  if (catalog) initCatalog(catalog);

  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function fmtArea(n) { return n.toFixed(2).replace('.', ','); }

  function initCatalog(box) {
    var data = JSON.parse($('#apartments-data').textContent);
    var grid = $('[data-results]', box);
    var countEl = $('[data-count]', box);
    var empty = $('[data-empty]', box);
    var form = $('[data-filters]', box);
    var sortSel = $('[data-sort]', box);
    var priceIn = $('input[name="price"]', form);
    var areaIn = $('input[name="area"]', form);
    var priceOut = $('[data-price-out]', form);
    var areaOut = $('[data-area-out]', form);

    // read initial state from URL (?rooms=1 compatibility with original site)
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('rooms')) { var r = $('input[name="rooms"][value="' + q.get('rooms') + '"]', form); if (r) r.checked = true; }
      if (q.get('house')) { var h = $('input[name="house"][value="' + q.get('house') + '"]', form); if (h) h.checked = true; }
    } catch (_) {}

    function card(a) {
      var tags = '';
      if (a.discount) tags += '<span class="tag tag--sale">−' + a.discount + '%</span>';
      tags += '<span class="tag tag--dark">Будинок ' + a.house + '</span>';
      return '<article class="apt-card">' +
        '<div class="apt-card__media"><div class="apt-card__tags">' + tags + '</div>' +
        '<img src="' + a.img + '" alt="Планування: ' + a.title + ', ' + fmtArea(a.area) + ' м²" loading="lazy" width="' + a.imgW + '" height="' + a.imgH + '"></div>' +
        '<div class="apt-card__body"><div class="apt-card__title"><h3><a class="apt-card__link" href="' + a.url + '">' + a.roomsLabel + '</a></h3><span>' + a.title + '</span></div>' +
        '<dl class="apt-card__specs"><div><dt>Площа</dt><dd>' + fmtArea(a.area) + ' м²</dd></div><div><dt>Поверх</dt><dd>' + a.floor + '</dd></div><div><dt>Будинок</dt><dd>№' + a.house + '</dd></div></dl>' +
        '<div class="apt-card__price"><div>' + (a.priceOld ? '<div class="price-old">' + fmt(a.priceOld) + ' грн</div>' : '') +
        '<div class="price-new">' + fmt(a.price) + ' грн</div><div class="price-m2">' + fmt(a.priceM2) + ' грн/м²</div></div>' +
        '<span class="apt-card__go" aria-hidden="true"><svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div></div></article>';
    }

    function apply() {
      var fd = new FormData(form);
      var rooms = fd.get('rooms') || 'all';
      var house = fd.get('house') || 'all';
      var floor = fd.get('floor') || 'all';
      var maxPrice = +priceIn.value;
      var minArea = +areaIn.value;
      priceOut.textContent = 'до ' + fmt(maxPrice) + ' грн';
      areaOut.textContent = 'від ' + fmtArea(minArea) + ' м²';
      var res = data.filter(function (a) {
        return (rooms === 'all' || String(a.rooms) === rooms) &&
          (house === 'all' || String(a.house) === house) &&
          (floor === 'all' || String(a.floor) === floor) &&
          a.price <= maxPrice + 1 && a.area >= minArea - 0.001;
      });
      var s = sortSel.value;
      res.sort(function (a, b) {
        if (s === 'price-desc') return b.price - a.price;
        if (s === 'area-asc') return a.area - b.area;
        if (s === 'area-desc') return b.area - a.area;
        if (s === 'm2-asc') return a.priceM2 - b.priceM2;
        return a.price - b.price;
      });
      grid.innerHTML = res.map(card).join('');
      var n = res.length;
      var w = (n % 10 === 1 && n % 100 !== 11) ? 'квартира' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'квартири' : 'квартир';
      countEl.textContent = 'Знайдено ' + n + ' ' + w;
      empty.hidden = n > 0;
      grid.hidden = n === 0;
    }
    on(form, 'input', apply);
    on(form, 'change', apply);
    on(form, 'reset', function () { setTimeout(apply, 0); });
    on(sortSel, 'change', apply);
    var toggle = $('.filters-toggle', box);
    on(toggle, 'click', function () {
      var open = form.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    apply();
  }

  /* ---------- news filter ---------- */
  $$('[data-news-filter]').forEach(function (bar) {
    var btns = $$('button', bar);
    var cards = $$('[data-cat]', doc);
    btns.forEach(function (b) {
      on(b, 'click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        var c = b.getAttribute('data-value');
        cards.forEach(function (card) { card.hidden = !(c === 'all' || card.getAttribute('data-cat') === c); });
      });
    });
  });

  /* ---------- current year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
