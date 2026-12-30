/* Vespère — interaction & motion layer
   GSAP (ScrollTrigger, Flip, SplitText) + Lenis. Everything degrades to a static,
   fully usable page when JS fails or the visitor prefers reduced motion. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => '€' + Number(n).toLocaleString('en-GB');
  const IMG = 'assets/img/';

  const hasGsap = typeof window.gsap !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, Flip, SplitText);

  const PRODUCTS = window.VESPERE_PRODUCTS || [];
  const byId = Object.fromEntries([...PRODUCTS, ...(window.VESPERE_PIECES || [])].map((p) => [p.id, p]));
  const isAcc = (p) => p.cat === 'Accessories';

  /* ------------------------------------------------------------------ */
  /* Render product cards                                               */
  /* ------------------------------------------------------------------ */
  const cardHTML = (p, i, opts = {}) => `
    <li class="card" data-id="${esc(p.id)}" data-tags="${esc(p.tags.join(' '))}">
      <div class="card__media" data-cursor="View">
        <div class="card__tilt">
          <img class="card__main" src="${IMG}${esc(p.img)}-480.webp" srcset="${IMG}${esc(p.img)}-480.webp 480w, ${IMG}${esc(p.img)}.webp 900w" sizes="${opts.sizes || '(max-width: 760px) 50vw, 25vw'}" alt="${esc(p.name)} in ${esc(p.colour.toLowerCase())}" width="480" height="600" loading="lazy" decoding="async">
          <img class="card__alt" src="${IMG}${esc(p.fab)}-600.webp" alt="" width="600" height="800" loading="lazy" decoding="async">
        </div>
        ${opts.look ? `<span class="card__look" aria-hidden="true">Look ${String(i + 1).padStart(2, '0')}</span>` : ''}
        ${p.tags.includes('new') && !opts.look ? '<span class="card__tag">New</span>' : ''}
        <button class="card__open" type="button" data-qv="${esc(p.id)}" aria-label="Open ${esc(p.name)} details" tabindex="-1"></button>
        <button class="card__add" type="button" data-${isAcc(p) ? 'add' : 'qv'}="${esc(p.id)}" aria-label="${isAcc(p) ? 'Add' : 'Select size for'} ${esc(p.name)}${isAcc(p) ? ' to bag' : ''}">
          <span class="lbl">${isAcc(p) ? 'Add to bag' : 'Select size'}</span>
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.5"/></svg>
        </button>
      </div>
      <div class="card__info">
        <h3 class="card__name"><button type="button" data-qv="${esc(p.id)}">${esc(p.name)}</button></h3>
        <span class="card__price">${fmt(p.price)}</span>
        <span class="card__cat">${esc(p.cat)} · ${esc(p.colour)} ${esc(p.cloth.toLowerCase())}</span>
      </div>
    </li>`;

  const featured = PRODUCTS.filter((p) => p.featured).sort((a, b) => a.featured - b.featured);
  const featEl = $('[data-render="featured"]');
  if (featEl) featEl.innerHTML = featured.map((p, i) => cardHTML(p, i, { look: true, sizes: '(max-width: 900px) 72vw, 26vw' })).join('');
  const shopEl = $('[data-render="shop"]');
  if (shopEl) shopEl.innerHTML = PRODUCTS.map((p, i) => cardHTML(p, i)).join('') +
    '<li class="fill"><p class="fill__t"><em>Cut for the hour</em> between day and night.</p><a href="#collection" class="link-arrow" data-link>See the featured looks <span aria-hidden="true">→</span></a></li>';

  /* ------------------------------------------------------------------ */
  /* Smooth scroll                                                      */
  /* ------------------------------------------------------------------ */
  let lenis = null;
  if (!reduce && hasGsap && window.Lenis) {
    lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollToEl = (target, immediate = false) => {
    const y = target === 0 ? 0 : (typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY);
    // pinned sections add spacing; ScrollTrigger keeps the element position accurate
    if (lenis) lenis.scrollTo(y, { immediate, force: true });
    else scrollTo({ top: y, behavior: immediate || reduce ? 'auto' : 'smooth' });
  };
  const lockScroll = (on) => {
    if (lenis) on ? lenis.stop() : lenis.start();
    document.documentElement.style.overflow = on ? 'hidden' : '';
  };

  /* ------------------------------------------------------------------ */
  /* Clocks                                                             */
  /* ------------------------------------------------------------------ */
  const tick = () => {
    const now = new Date();
    const paris = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).format(now);
    const local = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(now);
    $$('[data-clock]').forEach((el) => (el.textContent = paris));
    $$('[data-clock-local]').forEach((el) => (el.textContent = local));
  };
  tick(); setInterval(tick, 15000);

  const navEl = $('.nav');
  const onScrollNav = () => navEl.classList.toggle('is-scrolled', scrollY > 10);
  addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();

  /* ------------------------------------------------------------------ */
  /* Announcement                                                       */
  /* ------------------------------------------------------------------ */
  const announce = $('.announce');
  $('.announce__close')?.addEventListener('click', () => {
    const done = () => { announce.classList.add('is-hidden'); document.documentElement.style.setProperty('--ann-h', '0px'); hasGsap && ScrollTrigger.refresh(); };
    hasGsap && !reduce ? gsap.to(announce, { height: 0, duration: 0.5, ease: 'power3.inOut', onComplete: done }) : done();
  });

  /* ------------------------------------------------------------------ */
  /* Toast                                                              */
  /* ------------------------------------------------------------------ */
  const toastEl = $('.toast'); let toastT;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2600); };

  /* ------------------------------------------------------------------ */
  /* Bag                                                                */
  /* ------------------------------------------------------------------ */
  const bag = $('#bag'); const bagBtn = $('.nav__bag'); const countEl = $('.nav__count');
  let items = [];
  try { items = JSON.parse(localStorage.getItem('vespere-bag') || '[]').filter((i) => byId[i.id]); } catch (e) { items = []; }
  const save = () => { try { localStorage.setItem('vespere-bag', JSON.stringify(items)); } catch (e) { /* storage unavailable */ } };
  const renderBag = () => {
    const n = items.reduce((a, i) => a + i.qty, 0);
    countEl.textContent = n;
    $('.bag__n').textContent = n ? `(${n})` : '';
    bag.classList.toggle('is-empty', !n);
    $('.bag__sum').textContent = fmt(items.reduce((a, i) => a + i.qty * byId[i.id].price, 0));
    $('.bag__list').innerHTML = items.map((it, k) => {
      const p = byId[it.id];
      return `<li class="bag__item">
        <img src="${IMG}${esc(p.img)}-480.webp" alt="" width="84" height="105">
        <div><h3>${esc(p.name)}</h3><p>${esc(p.colour)} · Size ${esc(it.size)}</p>
          <div class="qty"><button type="button" data-q="${k}" data-d="-1" aria-label="Decrease quantity">−</button><span aria-label="Quantity">${it.qty}</span><button type="button" data-q="${k}" data-d="1" aria-label="Increase quantity">+</button></div>
        </div>
        <div><p class="bag__price">${fmt(p.price * it.qty)}</p><button type="button" class="bag__remove" data-rm="${k}">Remove</button></div>
      </li>`;
    }).join('');
    $('.bag__note').textContent = '';
  };
  const addItem = (id, size) => {
    const ex = items.find((i) => i.id === id && i.size === size);
    ex ? ex.qty++ : items.push({ id, size, qty: 1 });
    save(); renderBag();
    countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump');
    toast(`Added to bag — ${byId[id].name}${size !== 'One size' ? ', ' + size : ''}`);
  };
  renderBag();
  $('.bag__list').addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]'); const rm = e.target.closest('[data-rm]');
    if (q) { const it = items[+q.dataset.q]; it.qty += +q.dataset.d; if (it.qty < 1) items.splice(+q.dataset.q, 1); }
    if (rm) items.splice(+rm.dataset.rm, 1);
    if (q || rm) { save(); renderBag(); }
  });
  $('.bag__checkout').addEventListener('click', () => { $('.bag__note').textContent = 'Checkout connects to your store platform. It is not wired up in this design preview.'; });

  let lastFocus = null;
  const openLayer = (el, panelSel, from) => {
    lastFocus = document.activeElement;
    el.hidden = false; lockScroll(true);
    const panel = $(panelSel, el), scrim = el.firstElementChild;
    if (hasGsap && !reduce) {
      gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.5 });
      gsap.fromTo(panel, from, { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'expo.out' });
    }
    setTimeout(() => $('button, a, input', panel)?.focus(), 50);
  };
  const closeLayer = (el, panelSel, to) => {
    if (el.hidden) return;
    const panel = $(panelSel, el), scrim = el.firstElementChild;
    const end = () => { el.hidden = true; if (!document.body.classList.contains('menu-open')) lockScroll(false); lastFocus?.focus?.(); };
    if (hasGsap && !reduce) {
      gsap.to(scrim, { opacity: 0, duration: 0.4 });
      gsap.to(panel, { ...to, duration: 0.5, ease: 'power3.in', onComplete: end });
    } else end();
  };
  const openBag = () => { bagBtn.setAttribute('aria-expanded', 'true'); openLayer(bag, '.bag__panel', { x: '100%' }); };
  const closeBag = () => { bagBtn.setAttribute('aria-expanded', 'false'); closeLayer(bag, '.bag__panel', { x: '100%' }); };
  bagBtn.addEventListener('click', openBag);
  bag.addEventListener('click', (e) => { if (e.target.closest('[data-close]') && !e.target.closest('[data-link]')) closeBag(); });

  /* ------------------------------------------------------------------ */
  /* Quick view                                                         */
  /* ------------------------------------------------------------------ */
  const qv = $('#qv'); let qvProduct = null;
  const openQV = (id) => {
    const p = byId[id]; if (!p) return; qvProduct = p;
    const [main, fab] = $$('.qv__media img', qv);
    main.src = `${IMG}${p.img}.webp`; main.alt = `${p.name} in ${p.colour.toLowerCase()}`;
    fab.src = `${IMG}${p.fab}-600.webp`; fab.alt = `Close view of the ${p.cloth.toLowerCase()}`;
    $('.qv__cat', qv).textContent = p.cat;
    $('.qv__name', qv).textContent = p.name;
    $('.qv__price', qv).textContent = fmt(p.price);
    $('.qv__desc', qv).textContent = p.desc;
    $('.qv__meta', qv).innerHTML = `<dt>Colour</dt><dd>${esc(p.colour)}</dd><dt>Cloth</dt><dd>${esc(p.cloth)}</dd>`;
    const sizes = isAcc(p) ? ['One size'] : ['XS', 'S', 'M', 'L', 'XL'];
    $('.sizes__row', qv).innerHTML = sizes.map((s) => `<label><input type="radio" name="size" value="${s}" ${sizes.length === 1 ? 'checked' : ''}><span>${s}</span></label>`).join('');
    $('.qv__msg', qv).textContent = '';
    openLayer(qv, '.qv__panel', { y: 40, opacity: 0, scale: 0.97 });
  };
  const closeQV = () => closeLayer(qv, '.qv__panel', { y: 30, opacity: 0 });
  qv.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeQV(); });
  $('.qv__add').addEventListener('click', () => {
    const sel = $('input[name="size"]:checked', qv);
    if (!sel) { $('.qv__msg', qv).textContent = 'Please choose a size.'; return; }
    addItem(qvProduct.id, sel.value); closeQV();
  });
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-qv]'); const a = e.target.closest('[data-add]');
    if (q) { e.preventDefault(); openQV(q.dataset.qv); }
    if (a) { e.preventDefault(); addItem(a.dataset.add, 'One size'); }
  });

  /* ------------------------------------------------------------------ */
  /* Menu                                                               */
  /* ------------------------------------------------------------------ */
  const menu = $('#menu'); const menuBtn = $('.nav__menu'); let menuTl = null; let menuOpen = false;
  const menuImgs = $$('[data-menu-img]', menu);
  const showMenuImg = (i) => menuImgs.forEach((im, k) => im.classList.toggle('is-on', k === +i));
  $$('.menu__nav a', menu).forEach((a) => {
    a.addEventListener('mouseenter', () => showMenuImg(a.dataset.idx));
    a.addEventListener('focus', () => showMenuImg(a.dataset.idx));
  });
  const openMenu = () => {
    menuOpen = true; menu.hidden = false; document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true'); lockScroll(true); showMenuImg(0);
    if (hasGsap && !reduce) {
      menuTl?.kill();
      menuTl = gsap.timeline()
        .fromTo('.menu__bg', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.inOut' })
        .fromTo('.menu__nav a', { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.06 }, '-=0.35')
        .fromTo('.menu__media', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'expo.out' }, '<0.1')
        .fromTo('.menu__foot', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, '<0.2');
    } else $('.menu__bg').style.clipPath = 'none';
    setTimeout(() => $('.menu__nav a', menu).focus(), 300);
  };
  const closeMenu = (instant) => new Promise((res) => {
    if (!menuOpen) return res();
    menuOpen = false; menuBtn.setAttribute('aria-expanded', 'false');
    const end = () => { menu.hidden = true; document.body.classList.remove('menu-open'); lockScroll(false); res(); };
    if (hasGsap && !reduce && !instant) {
      menuTl?.kill();
      gsap.timeline({ onComplete: end })
        .to('.menu__nav a', { yPercent: -110, duration: 0.5, ease: 'power3.in', stagger: 0.03 })
        .to('.menu__foot, .menu__media', { opacity: 0, duration: 0.3 }, 0)
        .to('.menu__bg', { clipPath: 'inset(100% 0 0% 0)', duration: 0.7, ease: 'expo.inOut' }, 0.2)
        .set('.menu__foot, .menu__media', { opacity: 1 });
    } else end();
  });
  menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!qv.hidden) closeQV(); else if (!bag.hidden) closeBag(); else if (menuOpen) { closeMenu(); menuBtn.focus(); }
  });
  // keep keyboard focus inside open dialogs
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const layer = !qv.hidden ? $('.qv__panel') : !bag.hidden ? $('.bag__panel') : menuOpen ? menu : null;
    if (!layer) return;
    const f = $$('a[href], button:not([disabled]), input', layer).filter((el) => el.offsetParent !== null);
    if (menuOpen && layer === menu) f.unshift(menuBtn);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ------------------------------------------------------------------ */
  /* In-page transitions (curtain wipe)                                 */
  /* ------------------------------------------------------------------ */
  const curtain = $('.curtain');
  const go = async (hash, tab) => {
    const target = hash === '#top' ? 0 : $(hash);
    if (target === null) return;
    if (tab) setFilter(tab, true);
    if (!bag.hidden) closeBag();
    const wasMenu = menuOpen;
    if (!hasGsap || reduce) { await closeMenu(true); scrollToEl(target, true); focusTarget(target); return; }
    const tl = gsap.timeline();
    tl.set(curtain, { clipPath: 'inset(100% 0% 0% 0%)' })
      .to(curtain, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'expo.inOut' })
      .fromTo('.curtain__word', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, '-=0.35');
    await tl;
    if (wasMenu) await closeMenu(true);
    scrollToEl(target, true);
    ScrollTrigger.update();
    await gsap.timeline()
      .to('.curtain__word', { yPercent: -60, opacity: 0, duration: 0.45, ease: 'power3.in' }, 0.1)
      .to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85, ease: 'expo.inOut' }, 0.2);
    focusTarget(target);
    navEl.classList.remove('is-hidden');
  };
  const focusTarget = (t) => { if (t && t !== 0) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); } };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (!hash || hash[0] !== '#') return;
    e.preventDefault();
    go(hash, a.dataset.tab);
  });
  $('[data-top]')?.addEventListener('click', () => go('#top'));

  /* ------------------------------------------------------------------ */
  /* Shop filtering (Flip)                                              */
  /* ------------------------------------------------------------------ */
  const tabs = $$('.tabs [role="tab"]'); const ink = $('.tabs__ink');
  tabs.forEach((t) => { $('sup', t).textContent = PRODUCTS.filter((p) => p.tags.includes(t.dataset.filter)).length; });
  const moveInk = () => {
    const sel = tabs.find((t) => t.getAttribute('aria-selected') === 'true'); if (!sel) return;
    ink.style.width = sel.offsetWidth + 'px';
    ink.style.transform = `translate(${sel.offsetLeft}px, ${sel.offsetTop + sel.offsetHeight - ink.parentElement.offsetHeight + 4}px)`;
  };
  const fill = $('.fill', shopEl);
  const layoutFill = () => {
    const n = $$('.card:not([hidden])', shopEl).length;
    const cols = getComputedStyle(shopEl).gridTemplateColumns.split(' ').length;
    const featureCells = cols >= 3 ? 4 : cols;
    const gaps = (cols - ((n - 1 + featureCells) % cols)) % cols;
    fill.hidden = gaps === 0;
    fill.style.gridColumn = gaps ? `span ${gaps}` : '';
  };
  const applyFilter = (f) => {
    let n = 0;
    $$('.card', shopEl).forEach((c) => {
      const on = c.dataset.tags.split(' ').includes(f);
      c.hidden = !on; c.classList.toggle('is-feature', on && n === 0);
      if (on) n++;
    });
    layoutFill();
  };
  addEventListener('resize', layoutFill);
  function setFilter(f, instant) {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.filter === f)));
    tabs.forEach((t) => (t.tabIndex = t.dataset.filter === f ? 0 : -1));
    moveInk();
    const cards = $$('.card, .fill', shopEl);
    if (!hasGsap || reduce || instant) { applyFilter(f); hasGsap && ScrollTrigger.refresh(); return; }
    const state = Flip.getState(cards);
    applyFilter(f);
    Flip.from(state, {
      duration: 0.9, ease: 'expo.inOut', stagger: 0.025, absolute: true, nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, delay: 0.2 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.4, ease: 'power2.in' }),
      onComplete: () => { layoutFill(); ScrollTrigger.refresh(); }
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => setFilter(t.dataset.filter));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      n.focus(); setFilter(n.dataset.filter);
    });
  });
  applyFilter('new');
  addEventListener('resize', moveInk);

  /* ------------------------------------------------------------------ */
  /* Newsletter                                                         */
  /* ------------------------------------------------------------------ */
  const form = $('.letter__form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.email.value.trim(); const msg = $('.letter__msg');
    const field = $('.field', form);
    field.classList.remove('is-error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = 'Please enter a valid email address.'; field.classList.add('is-error'); form.email.focus(); return; }
    if (!form.consent.checked) { msg.textContent = 'Please tick the box to agree to receive the letter.'; form.consent.focus(); return; }
    msg.textContent = '';
    // Connect your email platform here (e.g. POST to your list endpoint).
    const done = $('.letter__done');
    const swap = () => { form.hidden = true; done.hidden = false; done.setAttribute('tabindex', '-1'); done.focus(); };
    if (hasGsap && !reduce) {
      gsap.to(form, { opacity: 0, y: -20, duration: 0.5, ease: 'power3.in', onComplete: () => { swap(); gsap.from(done.children, { y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'expo.out' }); } });
    } else swap();
  });

  /* ------------------------------------------------------------------ */
  /* Hero: a boutique at dusk — looks on a plinth, real silk in the air */
  /* ------------------------------------------------------------------ */
  const stage = $('.hero__stage');
  const scene = $('.hero__scene');
  const narrow = matchMedia('(max-width: 900px)');
  // [x%, y%, width vw, depth, cloth, layer(0 back / 1 front)]
  const CLOTH_DESK = [
    [50, 16, 6.5, 0.45, 'mauve', 0], [71, 11, 8, 0.6, 'rust', 0], [90, 30, 7.5, 0.7, 'navy', 0], [58, 58, 4.5, 0.35, 'gold', 0],
    [45, 40, 5.5, 0.4, 'champagne', 0], [95, 62, 6, 0.5, 'oxblood', 0], [79, 47, 4, 0.3, 'bone', 0], [56, 30, 9, 0.5, 'ribbon-cobalt', 0],
    [86, 72, 12, 1.2, 'champagne', 1], [44, 82, 8, 1.0, 'rust', 1], [96, 13, 9, 1.1, 'cobalt', 1], [67, 88, 6.5, 0.9, 'navy', 1],
    [37, 8, 4.5, 0.8, 'gold', 1], [92, 44, 12, 0.9, 'ribbon-champagne', 1], [8, 90, 5, 0.7, 'mauve', 1]
  ];
  const CLOTH_NARROW = [
    [12, 52, 14, 0.5, 'rust', 0], [88, 50, 15, 0.6, 'navy', 0], [74, 60, 10, 0.4, 'gold', 0], [22, 66, 11, 0.45, 'champagne', 0],
    [90, 80, 20, 1.1, 'champagne', 1], [10, 86, 17, 1.0, 'mauve', 1], [60, 95, 12, 0.9, 'cobalt', 1], [84, 64, 22, 0.8, 'ribbon-champagne', 1]
  ];
  const CLOTH_KINDS = ['rust', 'navy', 'mauve', 'champagne', 'bone', 'cobalt', 'gold', 'oxblood'];
  const LOOKS = [
    { name: 'Champagne slip & taupe blazer' },
    { name: 'Gold lace dress & midnight jacket' }
  ];
  const clothBack = $('.hero__cloth--back'), clothFront = $('.hero__cloth--front');
  const makeCloth = (kind, cls = '') => {
    const el = document.createElement('div');
    el.className = 'cl ' + cls;
    el.innerHTML = `<span class="cl__p"><span class="cl__f"><img src="${IMG}cl-${kind}.webp" alt="" width="520" height="520" decoding="async" draggable="false"></span></span>`;
    return el;
  };
  const cloth = (narrow.matches ? CLOTH_NARROW : CLOTH_DESK).map(([x, y, s, d, kind, front], i) => {
    const el = makeCloth(kind);
    el.dataset.d = d;
    el.style.cssText = `--x:${x};--y:${y};--s:${s};--rx:${(i * 37) % 60 - 30}deg;--ry:${(i * 53) % 70 - 35}deg;--rz:${(i * 71) % 120 - 60}deg`;
    (front ? clothFront : clothBack).appendChild(el);
    return el;
  });
  // a pool of extra pieces that only exist for the moment a look bursts
  const burst = Array.from({ length: narrow.matches ? 10 : 18 }, (_, i) => {
    const el = makeCloth(CLOTH_KINDS[i % CLOTH_KINDS.length], 'cl--burst');
    el.style.cssText = `--s:${narrow.matches ? 10 + (i % 4) * 3 : 4.5 + (i % 5) * 1.2};--rx:${(i * 29) % 60 - 30}deg;--ry:${(i * 47) % 70 - 35}deg;--rz:0deg`;
    (i % 3 ? clothFront : clothBack).appendChild(el);
    return el;
  });
  // floating motes of light
  const dust = $('.hero__dust');
  dust.innerHTML = Array.from({ length: 26 }, (_, i) => {
    const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
    return `<i style="--x:${(r(1) * 100).toFixed(1)}%;--y:${(20 + r(2) * 75).toFixed(1)}%;--s:${(2 + r(3) * 5).toFixed(1)}px;--o:${(0.25 + r(4) * 0.55).toFixed(2)};--t:${(9 + r(5) * 12).toFixed(1)}s;--d:${(-r(6) * 20).toFixed(1)}s;--dx:${(r(7) * 40 - 20).toFixed(0)}px"></i>`;
  }).join('');

  const looks = $$('.look');
  const dots = $$('.hero__dot');
  const lookNo = $('.hero__lookno'), lookTxt = $('.hero__looktxt');
  const pauseBtn = $('.hero__pause');
  let look = 0;
  const setLookUI = (k) => {
    dots.forEach((d, j) => d.setAttribute('aria-pressed', String(j === k)));
    lookNo.textContent = `Look 0${k + 1}`; lookTxt.textContent = LOOKS[k].name;
  };
  // without motion, the dots simply swap looks
  let showLook = (k) => {
    looks[look].classList.remove('is-on'); look = k; looks[look].classList.add('is-on'); setLookUI(k);
  };
  dots.forEach((d, k) => d.addEventListener('click', () => { if (k !== look) showLook(k, true); }));

  /* ------------------------------------------------------------------ */
  /* The Rail                                                           */
  /* ------------------------------------------------------------------ */
  const railEl = $('[data-render="rail"]');
  const railItems = PRODUCTS.filter((p) => p.rail);
  railEl.innerHTML = railItems.map((p) => `
    <li data-id="${esc(p.id)}">
      <button type="button" class="rail__item" data-qv="${esc(p.id)}" aria-label="${esc(p.name)}, ${esc(p.colour.toLowerCase())}, ${fmt(p.price)}. Open details">
        <span class="rail__swing"><img src="${IMG}${esc(p.rail)}.webp" alt="" width="440" height="536" loading="lazy" decoding="async"></span>
      </button>
    </li>`).join('');
  const railLis = $$('li', railEl);
  const rName = $('.rail__name'), rPrice = $('.rail__price');
  const railOn = (li) => {
    const k = railLis.indexOf(li);
    railEl.classList.add('is-active');
    railLis.forEach((o, j) => {
      o.classList.toggle('is-on', j === k);
      const dist = j - k;
      const push = dist === 0 ? 0 : Math.sign(dist) * Math.max(0, 70 - (Math.abs(dist) - 1) * 22);
      $('.rail__item', o).style.setProperty('--push', push + 'px');
    });
    const p = byId[li.dataset.id];
    rName.textContent = `${p.name}, ${p.colour.toLowerCase()}`; rPrice.textContent = fmt(p.price);
  };
  const railOff = () => {
    railEl.classList.remove('is-active');
    railLis.forEach((o) => { o.classList.remove('is-on'); $('.rail__item', o).style.setProperty('--push', '0px'); });
    rName.textContent = 'Eleven pieces, one rail'; rPrice.textContent = '';
  };
  railLis.forEach((li) => {
    li.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') railOn(li); });
    $('button', li).addEventListener('focus', () => railOn(li));
    $('button', li).addEventListener('blur', railOff);
  });
  railEl.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') railOff(); });

  /* ------------------------------------------------------------------ */
  /* Colourways                                                         */
  /* ------------------------------------------------------------------ */
  const WAYS = (window.VESPERE_COLOURWAYS || []).filter(([id]) => byId[id]);
  const waysTrack = $('[data-render="ways"]'); const waysSection = $('.ways');
  waysTrack.innerHTML = WAYS.map(([id, img]) => `<div class="ways__item"><img src="${IMG}${esc(img)}.webp" alt="${esc(byId[id].name)} in ${esc(byId[id].colour.toLowerCase())} ${esc(byId[id].cloth.toLowerCase())}" width="560" height="969" loading="lazy" decoding="async"></div>`).join('');
  $('.ways__dots').innerHTML = WAYS.map(([id], k) => `<button type="button" role="tab" aria-selected="${k === 0}" aria-label="${esc(byId[id].colour)}"><span style="background-image:url(${IMG}${esc(byId[id].fab)}-600.webp)"></span></button>`).join('');
  $('.ways__n').textContent = WAYS.length;
  const wayEls = $$('.ways__item', waysTrack); const wayDots = $$('.ways__dots button');
  let way = 0;
  const wayPose = (rel) => {
    const a = Math.abs(rel);
    if (rel === 0) return { xPercent: -50, x: 0, scale: 1, opacity: 1, filter: 'blur(0px)', zIndex: 3 };
    if (a === 1) return { xPercent: -50, x: () => Math.sign(rel) * waysTrack.offsetWidth * 0.42, scale: 0.72, opacity: 0.28, filter: 'blur(2px)', zIndex: 2 };
    return { xPercent: -50, x: () => Math.sign(rel) * waysTrack.offsetWidth * 0.7, scale: 0.5, opacity: 0, filter: 'blur(4px)', zIndex: 1 };
  };
  const relOf = (k) => { const n = WAYS.length; let r = ((k - way) % n + n) % n; if (r > n / 2) r -= n; return r; };
  const setWay = (k, instant) => {
    way = ((k % WAYS.length) + WAYS.length) % WAYS.length;
    const [id, , tint] = WAYS[way]; const p = byId[id];
    waysSection.style.setProperty('--tint', tint);
    $('.ways__bg').style.background = tint;
    $('.ways__i').textContent = way + 1;
    $('.ways__name').innerHTML = `${esc(p.name)}, <em>${esc(p.colour.toLowerCase())}</em>`;
    $('.ways__price').textContent = `${fmt(p.price)} · ${p.cloth}`;
    wayDots.forEach((d, j) => { d.setAttribute('aria-selected', String(j === way)); d.tabIndex = j === way ? 0 : -1; });
    wayEls.forEach((el, j) => {
      const pose = wayPose(relOf(j));
      if (instant || !hasGsap || reduce) {
        if (hasGsap) gsap.set(el, pose);
        else { el.style.opacity = relOf(j) === 0 ? 1 : 0; el.style.transform = 'translateX(-50%)'; }
      } else gsap.to(el, { ...pose, duration: 1.1, ease: 'expo.out', overwrite: true });
    });
  };
  $('.ways__prev').addEventListener('click', () => setWay(way - 1));
  $('.ways__next').addEventListener('click', () => setWay(way + 1));
  wayDots.forEach((d, j) => d.addEventListener('click', () => setWay(j)));
  $('.ways__buy').addEventListener('click', () => openQV(WAYS[way][0]));
  const wStage = $('.ways__stage');
  wStage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); setWay(way + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); setWay(way - 1); } });
  { let sx = null; let moved = false;
    wStage.addEventListener('pointerdown', (e) => { sx = e.clientX; moved = false; });
    addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { moved = true; setWay(way + (dx < 0 ? 1 : -1)); } });
    wStage.addEventListener('click', () => { if (!moved) setWay(way + 1); });
  }
  setWay(0, true);
  addEventListener('resize', () => setWay(way, true));

  /* ------------------------------------------------------------------ */
  /* Wander: draggable, endlessly wrapping field                        */
  /* ------------------------------------------------------------------ */
  const field = $('.wander__field'); const plane = $('[data-render="wander"]'); const wName = $('.wander__name');
  const wProducts = PRODUCTS.map((p) => ({ type: 'p', p }));
  const wFabrics = ['cobalt-silk', 'oxblood-velvet', 'bone-satin', 'night-silk', 'camel-wool', 'ink-satin', 'cobalt-wool', 'bone-knit'].map((f) => ({ type: 'f', f }));
  const wList = [];
  wProducts.forEach((t, i) => { wList.push(t); if (i % 2 === 1 && wFabrics.length) wList.push(wFabrics.shift()); });
  wList.push(...wFabrics);
  const WCOLS = 6, WROWS = Math.ceil(wList.length / WCOLS);
  const tiles = wList.map((t, i) => {
    const el = document.createElement('figure'); el.className = 'wtile' + (t.type === 'f' ? ' wtile--fab' : '');
    const d = [0.55, 0.8, 1, 0.7, 1.15, 0.9][i % 6];
    el.style.setProperty('--w', `${Math.round(150 + d * 120)}px`);
    if (t.type === 'p') {
      el.innerHTML = `<button type="button" data-qv="${esc(t.p.id)}" aria-label="${esc(t.p.name)}, ${esc(t.p.colour.toLowerCase())}, ${fmt(t.p.price)}"><img src="${IMG}${esc(t.p.img)}-480.webp" alt="" width="480" height="600" loading="lazy" decoding="async" draggable="false"><figcaption>${esc(t.p.name)} · ${fmt(t.p.price)}</figcaption></button>`;
      el.addEventListener('pointerenter', () => (wName.textContent = `${t.p.name}, ${t.p.colour.toLowerCase()}`));
    } else {
      el.innerHTML = `<img src="${IMG}f-${esc(t.f)}-600.webp" alt="" width="600" height="800" loading="lazy" decoding="async" draggable="false">`;
      el.addEventListener('pointerenter', () => (wName.textContent = t.f.replace('-', ' ')));
    }
    el.addEventListener('pointerleave', () => (wName.textContent = 'Drag to explore'));
    plane.appendChild(el);
    const col = i % WCOLS, row = Math.floor(i / WCOLS);
    return { el, d, col, row, jx: ((i * 37) % 100) / 100, jy: ((i * 61) % 100) / 100 };
  });
  const W = { x: 0, y: 0, vx: 0, vy: 0, drag: false, lx: 0, ly: 0, moved: 0, active: false };
  const layoutWander = () => {
    const fw = field.offsetWidth, fh = field.offsetHeight;
    const cw = Math.max(280, fw / 3.4), ch = Math.max(300, fh / 2.1);
    const PW = cw * WCOLS, PH = ch * WROWS;
    tiles.forEach((t) => {
      const bx = t.col * cw + t.jx * cw * 0.35 + (t.row % 2) * cw * 0.5;
      const by = t.row * ch + t.jy * ch * 0.3;
      let x = ((bx + W.x * t.d) % PW + PW) % PW - cw * 0.8;
      let y = ((by + W.y * t.d) % PH + PH) % PH - ch * 0.7;
      t.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  };
  field.tabIndex = 0;
  field.setAttribute('aria-label', 'Collection field. Drag, or use the arrow keys, to move around.');
  field.addEventListener('pointerdown', (e) => {
    W.drag = true; W.moved = 0; W.lx = e.clientX; W.ly = e.clientY; W.vx = W.vy = 0;
    field.classList.add('is-drag');
  });
  addEventListener('pointermove', (e) => {
    if (!W.drag) return;
    const dx = e.clientX - W.lx, dy = e.pointerType === 'touch' ? 0 : e.clientY - W.ly;
    W.lx = e.clientX; W.ly = e.clientY; W.moved += Math.abs(dx) + Math.abs(dy);
    W.x += dx; W.y += dy; W.vx = dx; W.vy = dy;
    if (reduce) layoutWander();
  }, { passive: true });
  const endDrag = () => { if (!W.drag) return; W.drag = false; field.classList.remove('is-drag'); };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  // a drag must not count as a click on a tile
  field.addEventListener('click', (e) => { if (W.moved > 8) { e.stopPropagation(); e.preventDefault(); } }, true);
  field.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (!k || e.target !== field) return;
    e.preventDefault(); W.vx = k[0] / 4; W.vy = k[1] / 4; W.x += k[0]; W.y += k[1]; if (reduce) layoutWander();
  });
  new IntersectionObserver((en) => { W.active = en[0].isIntersecting; }, { rootMargin: '100px' }).observe(field);
  layoutWander();
  addEventListener('resize', layoutWander);
  if (!reduce) {
    const loop = () => {
      if (W.active) {
        if (!W.drag) { W.x += W.vx; W.y += W.vy; W.vx *= 0.94; W.vy *= 0.94; W.x -= 0.35; }
        layoutWander();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------------ */
  /* Try the look: a turning runway of six looks                        */
  /* ------------------------------------------------------------------ */
  (function runway() {
    const root = $('.rw'); if (!root) return;
    const LOOKS = window.VESPERE_LOOKS || [];
    const n = LOOKS.length; if (!n) return;
    const stage = $('.rw__stage', root), actors = $('[data-rw-actors]', root);
    const ticksEl = $('[data-rw-ticks]', root), itemsEl = $('[data-rw-items]', root);
    const live = $('[data-rw-live]', root), countEl = $('[data-rw-count]', root), totalEl = $('[data-rw-total]', root);
    const autoBtn = $('.rw__auto', root), msg = $('.rw__msg', root);
    const lb = $('.rw__lb', root), lbImg = $('.rw__lb-fig img', root), pinsEl = $('[data-rw-pins]', root);
    const SPEED = 5500;
    const N = n * Math.ceil(8 / n); // bodies on the ring (looks repeat round the back)
    const step = (Math.PI * 2) / N;
    const K = 95, C = 2 * Math.sqrt(K);
    const pieceList = (k) => LOOKS[k].pieces.map(([id, x, y]) => ({ p: byId[id], x, y })).filter((o) => o.p);
    const label = (k) => `Look ${k + 1}: ${LOOKS[k].name}`;
    const pad = (k) => String(k + 1).padStart(2, '0');
    root.style.setProperty('--rw-speed', SPEED + 'ms');

    // bodies
    const bodies = Array.from({ length: N }, (_, a) => {
      const k = a % n, L = LOOKS[k];
      const el = document.createElement('div');
      el.className = 'rw__body';
      el.innerHTML = `<span class="rw__shadow"></span><img src="${IMG}${esc(L.img)}-700.webp" srcset="${IMG}${esc(L.img)}-700.webp 394w, ${IMG}${esc(L.img)}.webp 788w" sizes="(min-width: 1400px) 420px, 300px" alt="" width="788" height="1400" draggable="false" loading="${a < n ? 'eager' : 'lazy'}" decoding="async"><button type="button" class="rw__hit" tabindex="-1" aria-label="${esc(label(k))}" data-cursor="View"></button><span class="rw__view" aria-hidden="true">View look</span>`;
      actors.appendChild(el);
      return { el, k, hit: $('.rw__hit', el), w: 0, blur: -1 };
    });
    ticksEl.innerHTML = LOOKS.map((L, k) => `<button type="button" class="rw__tick" aria-current="${k === 0}" aria-label="${esc(label(k))}"><span class="rw__tick-bar"></span><span class="rw__tick-label">${pad(k)}<span class="rw__tick-name">&nbsp;&nbsp;${esc(L.name)}</span></span></button>`).join('');
    const ticks = $$('.rw__tick', ticksEl);

    // state
    let index = -1, target = 0, cur = reduce ? 0 : -1.15, vel = 0, still = false;
    let W = 0, H = 0, modelH = 0, raf = 0, last = 0, visible = false;
    let dragging = false, playing = false, engaged = false, panelHover = false, timer = 0;

    function measure() {
      const r = stage.getBoundingClientRect(); W = r.width; H = r.height;
      modelH = Math.max(220, Math.round((H - 30) / 1.08));
      stage.style.setProperty('--rw-model-h', modelH + 'px');
      bodies.forEach((b) => { b.w = modelH * 0.5625; });
      render();
    }
    function render() {
      if (!W) return;
      const narrow = W < 700;
      const cx = W / 2, R = W * (narrow ? 0.72 : 0.62), P = W * (narrow ? 1.9 : 1.65);
      const floor = H - 22, horizon = H * 0.36, fs = 1.08;
      bodies.forEach((b, a) => {
        let ph = ((a - cur) * step) % (Math.PI * 2);
        if (ph > Math.PI) ph -= Math.PI * 2; if (ph <= -Math.PI) ph += Math.PI * 2;
        const z = R * (1 - Math.cos(ph)), persp = P / (P + z), sl = Math.abs(ph) / step;
        const scale = persp * (1 + (fs - 1) * Math.max(0, Math.min(1, 1 - sl)));
        const x = cx + R * Math.sin(ph) * persp;
        const feet = horizon + (floor - horizon) * persp, bottom = H - feet;
        let blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
        let op = Math.max(0, Math.min(1, (Math.cos(ph) + 0.55) / 0.3));
        if (x + (b.w * scale) / 2 < -4 || x - (b.w * scale) / 2 > W + 4) op = 0;
        const el = b.el;
        el.style.transform = `translate3d(${x.toFixed(1)}px,${(-bottom).toFixed(1)}px,0) translateX(-50%) scale(${scale.toFixed(4)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = Math.round(scale * 1000);
        el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = op < 0.5 ? 'none' : '';
        blur = Math.round(blur * 10) / 10;
        if (blur !== b.blur) { el.style.filter = blur > 0.05 ? `blur(${blur}px)` : ''; b.blur = blur; }
        el.classList.toggle('is-front', sl < 0.5);
      });
    }
    function setStill(s) { if (s !== still) { still = s; stage.classList.toggle('is-still', s); } }
    function loop(t) {
      raf = 0;
      const dt = Math.min(0.034, last ? (t - last) / 1000 : 1 / 60); last = t;
      if (!dragging) {
        const h = dt / 3;
        for (let i = 0; i < 3; i++) { const acc = -K * (cur - target) - C * vel; vel += acc * h; cur += vel * h; }
        if (Math.abs(cur - target) <= 0.0005 && Math.abs(vel) <= 0.0005) { cur = target; vel = 0; }
      }
      const settled = !dragging && cur === target;
      setStill(settled);
      render();
      if (!settled) kick();
      else last = 0;
    }
    function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); }

    // which pieces, which look
    function renderPanel(k) {
      const list = pieceList(k);
      itemsEl.innerHTML = list.map(({ p }, j) => {
        const sizes = p.sizes || (p.cat === 'Accessories' ? ['One size'] : ['XS', 'S', 'M', 'L', 'XL']);
        const pid = `rw-pick-${k}-${j}`;
        return `<li class="rw__item" data-rw-card="${j + 1}" style="--i:${j}">
          <span class="rw__media"><img src="${IMG}${esc(p.img)}-480.webp" alt="" width="480" height="600" loading="lazy" decoding="async"><span class="rw__num">${j + 1}</span></span>
          <div class="rw__info"><span class="rw__type">${esc(p.cat)} · ${esc(p.colour)}</span><button type="button" class="rw__name" data-rw-open="${j}">${esc(p.name)}</button><span class="rw__price">${fmt(p.price)}</span></div>
          <button type="button" class="rw__add" aria-expanded="false" aria-controls="${pid}" aria-label="Choose a size for the ${esc(p.name)}"><svg class="i-plus" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" stroke-width="1.3"/></svg><svg class="i-check" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
          <div class="rw__picker" id="${pid}"><div><fieldset><legend>${sizes.length > 1 ? (/^\d/.test(sizes[0]) ? 'Shoe size (EU)' : 'Size') : 'Size'}</legend><div class="rw__sizes">${sizes.map((s, si) => `<label><input type="radio" name="${pid}" value="${esc(s)}" ${sizes.length === 1 || si === 2 ? 'checked' : ''}><span>${esc(s)}</span></label>`).join('')}</div></fieldset>
          <button type="button" class="btn btn--solid rw__confirm" data-rw-confirm="${j}"><span class="btn__label">Add to bag</span></button></div></div>
        </li>`;
      }).join('');
      countEl.textContent = `${list.length} pieces`;
      totalEl.textContent = fmt(list.reduce((a, o) => a + o.p.price, 0));
      msg.textContent = '';
    }
    function setIndex(k, silent) {
      const changed = k !== index;
      index = k;
      bodies.forEach((b, a) => {
        let rank = ((a - target) % N + N) % N; if (rank > N / 2) rank -= N;
        const rr = Math.round(rank);
        const on = rr !== 0 && Math.abs(rr) <= 2;
        b.hit.tabIndex = rr === 0 && b.k === k ? 0 : on ? 0 : -1;
        b.el.setAttribute('aria-hidden', String(!(on || rr === 0)));
      });
      ticks.forEach((t, j) => { t.setAttribute('aria-current', String(j === k)); t.classList.toggle('is-past', j < k); });
      if (changed || !silent) {
        renderPanel(k);
        if (!silent) {
          root.classList.remove('is-in'); void root.offsetWidth; root.classList.add('is-in');
          countEl.classList.remove('is-swap'); void countEl.offsetWidth; countEl.classList.add('is-swap');
          if (!reduce) { stage.classList.remove('is-sweep'); void stage.offsetWidth; stage.classList.add('is-sweep'); }
          live.textContent = label(k);
        }
      }
      restartBar();
    }
    function moveTo(T) { target = T; setStill(false); setIndex(((T % n) + n) % n); if (reduce) { cur = target; vel = 0; } kick(); }
    const next = () => moveTo(Math.round(target) + 1);
    const prev = () => moveTo(Math.round(target) - 1);
    function go(k) { let d = ((k - index) % n + n) % n; if (d > n / 2) d -= n; if (d) moveTo(Math.round(target) + d); }

    // autoplay with a progress bar on the current tick
    function restartBar() {
      clearTimeout(timer);
      ticks.forEach((t) => t.classList.remove('is-run'));
      if (!playing) return;
      void ticksEl.offsetWidth;
      ticks[index].classList.add('is-run');
      timer = setTimeout(() => {
        const open = !lb.hidden;
        if (playing && visible && !dragging && !document.hidden && !panelHover && !open && !engaged) next(); else restartBar();
      }, SPEED);
    }
    function play(on) {
      playing = on; root.classList.toggle('is-playing', on);
      autoBtn.setAttribute('aria-pressed', String(on));
      autoBtn.setAttribute('aria-label', on ? 'Pause the runway' : 'Play the runway');
      restartBar();
    }
    const engage = () => { if (!engaged) { engaged = true; play(false); } };
    autoBtn.addEventListener('click', () => { if (!playing) engaged = false; play(!playing); });
    $('.rw__prev', root).addEventListener('click', prev);
    $('.rw__next', root).addEventListener('click', next);
    ticks.forEach((t, k) => t.addEventListener('click', () => go(k)));
    const panel = $('.rw__panel', root);
    panel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') panelHover = true; });
    panel.addEventListener('pointerleave', () => { panelHover = false; restartBar(); });

    // drag / swipe / keys / clicks on the stage
    let sx = 0, sy = 0, st = 0, lastX = 0, lastT = 0, v = 0, moved = false, pid = null, axis = '';
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !lb.hidden) return;
      pid = e.pointerId; sx = lastX = e.clientX; sy = e.clientY; st = cur; lastT = performance.now(); v = 0; moved = false; axis = e.pointerType === 'mouse' ? 'x' : '';
    });
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!axis) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
      if (axis !== 'x') { pid = null; return; }
      if (!dragging && Math.abs(dx) > 4) { dragging = true; moved = true; stage.classList.add('is-drag'); stage.setPointerCapture?.(pid); setStill(false); }
      if (!dragging) return;
      const unit = Math.max(120, W * 0.3);
      cur = st - dx / unit; target = cur;
      const now = performance.now(); v = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
      kick(); render();
    });
    const end = (e) => {
      if (e.pointerId !== pid) return; pid = null;
      if (!dragging) return;
      dragging = false; stage.classList.remove('is-drag');
      const unit = Math.max(120, W * 0.3);
      const T = Math.round(cur - (v * 220) / unit);
      vel = 0; moveTo(T);
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('click', (e) => {
      if (moved) { moved = false; return; }
      const hit = e.target.closest('.rw__hit'); if (!hit) return;
      const b = bodies.find((o) => o.hit === hit);
      if (b.el.classList.contains('is-front')) openLook(); else {
        let d = (((bodies.indexOf(b) - target) % N) + N) % N; if (d > N / 2) d -= N;
        moveTo(Math.round(target) + Math.round(d));
      }
    });
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target === stage) { e.preventDefault(); openLook(); }
    });

    // "View look" popup with numbered pins
    let lbFocus = null;
    function openLook(hot) {
      engage();
      const L = LOOKS[index], list = pieceList(index);
      lbImg.src = `${IMG}${L.img}.webp`; lbImg.alt = `${L.name}, styled head to toe`;
      $('[data-rw-lb-no]', root).textContent = `Look ${pad(index)}`;
      $('[data-rw-lb-count]', root).textContent = `${list.length} pieces`;
      $('.rw__lb-name', root).textContent = L.name;
      pinsEl.innerHTML = list.map(({ p, x, y }, j) => `<button type="button" class="rw__pin" style="left:${x}%;top:${y}%;--pi:${j}" data-rw-pin="${j}" aria-label="${j + 1}: ${esc(p.name)}, ${fmt(p.price)}"><span class="rw__pin-dot">${j + 1}</span><span class="rw__pin-tip" aria-hidden="true">${esc(p.name)} · ${fmt(p.price)}</span></button>`).join('');
      lbFocus = document.activeElement;
      lb.hidden = false;
      if (hasGsap && !reduce) {
        gsap.fromTo($('.rw__lb-scrim', lb), { opacity: 0 }, { opacity: 1, duration: 0.5 });
        gsap.fromTo($('.rw__lb-fig', lb), { y: 30, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'expo.out' });
        gsap.fromTo($$('.rw__pin', lb), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2)', stagger: 0.09, delay: 0.35 });
        gsap.fromTo($$('.rw__lb-kicker, .rw__lb-name', lb), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: 0.06 });
      }
      (hot != null ? $(`[data-rw-pin="${hot}"]`, pinsEl) : $('.rw__lb-close', lb)).focus({ preventScroll: true });
    }
    function closeLook() {
      if (lb.hidden) return;
      const done = () => { lb.hidden = true; hotRow(-1); lbFocus?.focus?.({ preventScroll: true }); };
      if (hasGsap && !reduce) gsap.to(lb, { opacity: 0, duration: 0.3, onComplete: () => { gsap.set(lb, { clearProps: 'opacity' }); done(); } });
      else done();
    }
    lb.addEventListener('click', (e) => {
      if (e.target.closest('[data-rw-close]')) { closeLook(); return; }
      const pin = e.target.closest('[data-rw-pin]');
      if (pin) { const j = +pin.dataset.rwPin; hotRow(j); openPicker(j, true); }
    });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeLook(); return; }
      if (e.key === 'Tab') {
        const f = $$('button', lb); const first = f[0], lastB = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastB.focus(); }
        else if (!e.shiftKey && document.activeElement === lastB) { e.preventDefault(); first.focus(); }
      }
    });
    function hotRow(j) {
      $$('.rw__item', itemsEl).forEach((li, i) => li.classList.toggle('is-hot', i === j));
      $$('.rw__pin', pinsEl).forEach((p, i) => p.classList.toggle('is-hot', i === j));
    }

    // panel: plus → size picker → add; whole look in one go
    function openPicker(j, fromPin) {
      const li = $$('.rw__item', itemsEl)[j]; if (!li) return;
      $$('.rw__item', itemsEl).forEach((o, i) => {
        const open = i === j && !(fromPin ? false : $('.rw__picker', o).classList.contains('is-open'));
        $('.rw__picker', o).classList.toggle('is-open', open);
        $('.rw__add', o).setAttribute('aria-expanded', String(open));
      });
      li.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    }
    itemsEl.addEventListener('click', (e) => {
      engage();
      const add = e.target.closest('.rw__add'), open = e.target.closest('[data-rw-open]'), ok = e.target.closest('[data-rw-confirm]');
      const li = e.target.closest('.rw__item'); if (!li) return;
      const j = $$('.rw__item', itemsEl).indexOf(li);
      if (add || open) { openPicker(j); hotRow(j); }
      if (ok) {
        const { p } = pieceList(index)[j];
        const sel = $('input:checked', li);
        if (!sel) { msg.textContent = `Pick a size for the ${p.name}.`; return; }
        addItem(p.id, sel.value);
        const btn = $('.rw__add', li); btn.classList.add('is-done');
        btn.setAttribute('aria-label', `Added to bag: ${p.name}. Choose another size`);
        $('.rw__picker', li).classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false');
        btn.focus({ preventScroll: true });
      }
    });
    itemsEl.addEventListener('change', engage);
    $('.rw__all', root).addEventListener('click', () => {
      engage();
      const list = pieceList(index), lis = $$('.rw__item', itemsEl);
      const missing = list.filter((o, j) => !$('input:checked', lis[j]));
      if (missing.length) { msg.textContent = `Pick a size for: ${missing.map((o) => o.p.name).join(', ')}.`; missing.forEach((o) => openPicker(list.indexOf(o), true)); return; }
      list.forEach((o, j) => { addItem(o.p.id, $('input:checked', lis[j]).value); $('.rw__add', lis[j]).classList.add('is-done'); });
      msg.textContent = `${LOOKS[index].name}: all ${list.length} pieces added to your bag.`;
    });

    // lifecycle
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 120); });
    if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(stage);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) { kick(); if (!playing && !engaged && !reduce && !root.dataset.started) { root.dataset.started = '1'; play(true); } }
    }, { threshold: 0.15 });
    io.observe(stage);
    measure();
    setIndex(0, true);
    root.classList.add('is-in');
  })();

  /* ================================================================== */
  /* Motion                                                             */
  /* ================================================================== */
  if (!hasGsap) { $('.loader')?.remove(); $('.curtain')?.remove(); document.body.classList.remove('is-loading'); return; }

  const loader = $('.loader');
  const idx = (el) => [...el.parentNode.children].indexOf(el);

  if (reduce) {
    loader.remove();
    document.body.classList.remove('is-loading');
    gsap.set('.story__frame img', { clipPath: 'inset(0% 0 0 0)', opacity: 0 });
    initStatic();
    return;
  }

  /* ---------- cursor + magnetic (fine pointers only) ---------- */
  if (fine) {
    document.documentElement.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), lab = $('.cursor__label');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.12 }), dy = gsap.quickTo(dot, 'y', { duration: 0.12 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const l = e.target.closest('[data-cursor]');
      const h = e.target.closest('a, button, input, label, [role="tab"]');
      const dark = e.target.closest('.hero, .showcase, .letter, .footer, .menu, .wander, .story.is-dark');
      cur.classList.toggle('is-label', !!l && !e.target.closest('.card__add, .card__name'));
      lab.textContent = l ? l.dataset.cursor : '';
      cur.classList.toggle('is-hover', !l && !!h);
      cur.classList.toggle('is-light', !!dark);
    });
    document.addEventListener('pointerleave', () => gsap.to(cur, { opacity: 0, duration: 0.3 }));
    document.addEventListener('pointerenter', () => gsap.to(cur, { opacity: 1, duration: 0.3 }));

    $$('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3); yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    // 3D tilt for product cards
    document.addEventListener('pointermove', (e) => {
      const m = e.target.closest?.('.card__media'); if (!m) return;
      const r = m.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      m.style.transform = `perspective(900px) rotateY(${px * 7}deg) rotateX(${-py * 7}deg)`;
    }, { passive: true });
    document.addEventListener('pointerout', (e) => {
      const m = e.target.closest?.('.card__media');
      if (m && !m.contains(e.relatedTarget)) m.style.transform = '';
    });

    // newsletter orb follows the pointer
    const orb = $('.letter__orb'), letter = $('.letter');
    const ox = gsap.quickTo(orb, 'x', { duration: 1.4, ease: 'power3' }), oy = gsap.quickTo(orb, 'y', { duration: 1.4, ease: 'power3' });
    letter.addEventListener('pointermove', (e) => { const r = letter.getBoundingClientRect(); ox((e.clientX - r.left - r.width / 2) * 0.5); oy((e.clientY - r.top - r.height / 2) * 0.5); });
  }

  /* ---------- nav state ---------- */
  const nav = $('.nav');
  const dark = new Set();
  const setNavLight = (key, on) => { on ? dark.add(key) : dark.delete(key); nav.classList.toggle('is-light', dark.size > 0); };
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-scrolled', y > 10);
      const down = y > lastY && y > innerHeight * 0.6;
      if (!menuOpen) nav.classList.toggle('is-hidden', down && Math.abs(self.getVelocity()) > 200);
      if (y < lastY) nav.classList.remove('is-hidden');
      lastY = y;
    }
  });
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom 40px', onToggle: (s) => setNavLight('.hero', s.isActive) });
  setNavLight('.hero', scrollY < innerHeight * 0.8);
  ['.showcase', '.letter', '.footer', '.wander'].forEach((sel) => ScrollTrigger.create({
    trigger: sel, start: 'top 40px', end: 'bottom 40px', onToggle: (s) => setNavLight(sel, s.isActive)
  }));

  /* ---------- preloader → intro ---------- */
  const heroImgs = [$('.hero__bg img'), ...$$('.look__g', looks[0])];
  const ready = Promise.race([
    Promise.all([document.fonts.ready, ...heroImgs.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()))]),
    new Promise((r) => setTimeout(r, 4500))
  ]);
  lenis?.stop();
  // loader safety: never leave the visitor stuck behind the preloader
  setTimeout(() => { if (document.body.contains(loader)) { loader.remove(); document.body.classList.remove('is-loading'); lenis?.start(); initScroll(); } }, 9000);
  const counter = { v: 0 }; const num = $('.loader__num'); const bar = $('.loader__bar span');
  const lt = gsap.timeline();
  lt.to('.loader__mark span', { y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06 })
    .to('.loader__meta', { opacity: 1, duration: 0.6 }, 0.3)
    .to(counter, { v: 86, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(counter.v); bar.style.transform = `scaleX(${counter.v / 100})`; } }, 0.2);

  ready.then(() => lt.then(() => {
    const out = gsap.timeline({ onComplete: () => { loader.remove(); document.body.classList.remove('is-loading'); lenis?.start(); initScroll(); } });
    out.to(counter, { v: 100, duration: 0.45, ease: 'power2.out', onUpdate: () => { num.textContent = Math.round(counter.v); bar.style.transform = `scaleX(${counter.v / 100})`; } })
      .to('.loader__mark span', { y: '-105%', duration: 0.7, ease: 'expo.in', stagger: 0.03 }, '+=0.1')
      .to('.loader__meta, .loader__bar', { opacity: 0, duration: 0.4 }, '<')
      .to('.loader__panel--a', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.2')
      .to('.loader__panel--b', { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<')
      .add(heroIntro(), '-=0.75');
  }));

  function heroIntro() {
    const tl = gsap.timeline({ onComplete: startCycle });
    const sr = scene.getBoundingClientRect();
    const g = $$('.look__g', looks[0]);
    gsap.set(looks.slice(1), { autoAlpha: 0 });
    tl.fromTo('.hero__bg', { scale: 1.18 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, 0)
      .fromTo('.hero__pillar', { scaleY: 0 }, { scaleY: 1, duration: 1.5, ease: 'expo.inOut', stagger: 0.12 }, 0.15)
      .fromTo('.hero__halo', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'expo.out' }, 0.5)
      .fromTo('.hero__cone', { opacity: 0 }, { opacity: 1, duration: 1.6 }, 0.7)
      .fromTo('.hero__plinth', { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out' }, 0.3)
      .fromTo(g, { y: -60, opacity: 0, filter: 'blur(14px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.6, ease: 'expo.out', stagger: 0.15 }, 0.8)
      // the silk bursts out from behind the looks and settles into the room
      .fromTo(cloth, {
        x: (i, el) => sr.width * (parseFloat(getComputedStyle(scene).getPropertyValue('--lx')) / 100 || 0.63) - el.offsetLeft - el.offsetWidth / 2,
        y: (i, el) => sr.height * 0.55 - el.offsetTop - el.offsetHeight / 2,
        scale: 0.1, rotation: () => gsap.utils.random(-200, 200), opacity: 0
      }, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 2.1, ease: 'expo.out', stagger: { each: 0.04, from: 'random' } }, 1.2)
      .from('.hero__ln > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.1 }, 0.6)
      .from('.hero__kicker, .hero__lede, .hero__ctas > *', { y: 24, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.95)
      .from('.nav > *', { y: -20, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.8)
      .from('.hero__looknav, .hero__meta > *', { opacity: 0, duration: 0.8, stagger: 0.1 }, 1.6);
    return tl;
  }

  /* ---------- the look cycle: hold → burst into silk → next look forms ---------- */
  const HOLD = 5.2;
  let cycleOn = false, paused = false, inView = true, timer = null, busy = false;
  const progress = { p: 0 };
  let progTween = null;
  function runProgress() {
    progTween?.kill();
    const dot = dots[look].querySelector('i');
    dots.forEach((d) => d.querySelector('i').style.setProperty('--p', 0));
    progress.p = 0;
    progTween = gsap.to(progress, { p: 1, duration: HOLD, ease: 'none', onUpdate: () => dot.style.setProperty('--p', progress.p), onComplete: () => showLook((look + 1) % looks.length) });
    if (paused || !inView) progTween.pause();
  }
  function startCycle() { cycleOn = true; runProgress(); }
  function syncPlay() {
    if (!cycleOn || !progTween) return;
    const run = !paused && inView && !document.hidden;
    run ? progTween.resume() : progTween.pause();
  }
  document.addEventListener('visibilitychange', syncPlay);
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.setAttribute('aria-label', paused ? 'Play the animation' : 'Pause the animation');
    syncPlay();
  });

  showLook = (k) => {
    if (busy || k === look) return;
    busy = true; progTween?.pause();
    const from = looks[look], to = looks[k];
    const fg = $$('.look__g', from), tg = $$('.look__g', to);
    const sr = scene.getBoundingClientRect();
    look = k; setLookUI(k);
    const tl = gsap.timeline({ onComplete: () => { busy = false; from.classList.remove('is-on'); if (cycleOn) runProgress(); } });
    // 1 — the garments come apart into silk
    fg.forEach((img, n) => {
      const r = img.getBoundingClientRect();
      const pieces = burst.filter((_, j) => j % fg.length === n);
      pieces.forEach((el) => {
        const sx = r.left - sr.left + r.width * gsap.utils.random(0.2, 0.8), sy = r.top - sr.top + r.height * gsap.utils.random(0.1, 0.85);
        const ang = Math.atan2(sy - sr.height * 0.5, sx - r.left + sr.left - r.width / 2) + gsap.utils.random(-0.9, 0.9);
        const dist = gsap.utils.random(0.1, 0.3) * Math.max(sr.width, sr.height);
        const tx = gsap.utils.clamp(sr.width * (narrow.matches ? 0.04 : 0.36), sr.width * 0.97, sx + Math.cos(ang) * dist);
        const ty = gsap.utils.clamp(sr.height * 0.06, sr.height * 0.94, sy + Math.sin(ang) * dist - gsap.utils.random(40, 160));
        gsap.set(el, { x: sx, y: sy, xPercent: -50, yPercent: -50, scale: 0.2, rotation: gsap.utils.random(-90, 90), opacity: 0 });
        tl.to(el, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, 0.05 + Math.random() * 0.35)
          .to(el, { x: tx, y: ty, rotation: `+=${gsap.utils.random(-220, 220)}`, duration: gsap.utils.random(2.6, 3.4), ease: 'power2.out' }, 0.05)
          .to(el, { opacity: 0, scale: 0.7, duration: 0.9, ease: 'power1.in' }, 2.1 + Math.random() * 0.6);
        gsap.to($('img', el), { rotationX: `+=${gsap.utils.random(120, 300)}`, rotationY: `+=${gsap.utils.random(-200, 200)}`, duration: 3.2, ease: 'power2.out' });
      });
    });
    tl.to(fg, { scale: 1.06, opacity: 0, filter: 'blur(12px)', y: -20, duration: 1.1, ease: 'power2.in', stagger: 0.1 }, 0.1)
      // the silk already in the room is caught in the gust
      .to(cloth.map((el) => $('.cl__f', el)), { xPercent: (i, el) => (el.getBoundingClientRect().left - sr.left > sr.width * 0.62 ? 1 : -1) * gsap.utils.random(40, 110), yPercent: () => -gsap.utils.random(20, 80), duration: 1.1, ease: 'power3.out', yoyo: true, repeat: 1 }, 0.1)
      // 2 — the next look gathers out of the air
      .add(() => { to.classList.add('is-on'); }, 1.0)
      .fromTo(to, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, 1.0)
      .fromTo(tg, { y: 40, scale: 0.94, opacity: 0, filter: 'blur(16px)' }, { y: 0, scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.5, ease: 'expo.out', stagger: 0.14 }, 1.05)
      .set(fg, { clearProps: 'scale,opacity,filter,y' })
      .set(from, { autoAlpha: 0 });
  };

  // idle float + pointer parallax
  const idle = [];
  const track = (tw) => { idle.push(tw); return tw; };
  function heroLife() {
    cloth.forEach((el) => {
      const f = $('.cl__f', el), img = $('img', el);
      track(gsap.to(f, { y: () => gsap.utils.random(-28, 28), rotation: () => gsap.utils.random(-18, 18), duration: () => gsap.utils.random(3, 5.5), ease: 'sine.inOut', repeat: -1, yoyo: true, repeatRefresh: true }));
      track(gsap.to(f, { x: () => gsap.utils.random(-46, 46), duration: () => gsap.utils.random(5.5, 9), ease: 'sine.inOut', repeat: -1, yoyo: true, repeatRefresh: true }));
      track(gsap.to(img, { rotationX: () => gsap.utils.random(-35, 35), rotationY: () => gsap.utils.random(-40, 40), duration: () => gsap.utils.random(3.5, 6), ease: 'sine.inOut', repeat: -1, yoyo: true, repeatRefresh: true }));
    });
    looks.forEach((lk, i) => track(gsap.to(lk, { y: -12, rotationY: i % 2 ? -3 : 3, transformPerspective: 1200, duration: 3.4 + i * 0.4, ease: 'sine.inOut', repeat: -1, yoyo: true })));
    $$('.hero__pillar').forEach((p, i) => track(gsap.fromTo(p, { '--sheen': '-60%' }, { '--sheen': '160%', duration: 3.4, ease: 'power1.inOut', repeat: -1, repeatDelay: 2.2, delay: i * 0.6 })));
    track(gsap.to('.hero__halo', { opacity: 0.78, duration: 2.4, ease: 'sine.inOut', repeat: -1, yoyo: true }));
    if (!fine) return;
    const px = cloth.map((el) => [gsap.quickTo($('.cl__p', el), 'x', { duration: 1.2, ease: 'power3' }), gsap.quickTo($('.cl__p', el), 'y', { duration: 1.2, ease: 'power3' }), +el.dataset.d]);
    const bgX = gsap.quickTo('.hero__bg img', 'x', { duration: 1.6, ease: 'power3' });
    const bgY = gsap.quickTo('.hero__bg img', 'y', { duration: 1.6, ease: 'power3' });
    const lkX = gsap.quickTo('.hero__looks', 'x', { duration: 1.4, ease: 'power3' });
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      px.forEach(([fx, fy, d]) => { fx(nx * 90 * d); fy(ny * 60 * d); });
      bgX(nx * -24); bgY(ny * -12); lkX(nx * 10);
    });
    stage.addEventListener('pointerleave', () => { px.forEach(([fx, fy]) => { fx(0); fy(0); }); bgX(0); bgY(0); lkX(0); });
  }

  /* ---------- scroll choreography ---------- */
  let scrollInited = false;
  function initScroll() {
    if (scrollInited) return; scrollInited = true;
    const mm = gsap.matchMedia();
    const hero = $('.hero');

    // HERO — the silk lifts away as you scroll, the looks settle back into the room
    heroLife();
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 } })
      .to(cloth, {
        y: (i, el) => -innerHeight * (0.35 + 0.55 * el.dataset.d),
        x: (i, el) => (parseFloat(el.style.getPropertyValue('--x')) - 60) / 50 * innerWidth * 0.18 * el.dataset.d,
        rotation: (i) => (i % 2 ? 1 : -1) * (60 + i * 9), scale: (i, el) => 1 + 0.5 * el.dataset.d, ease: 'none'
      }, 0)
      .to('.hero__bg', { scale: 1.1, yPercent: 6, ease: 'none' }, 0)
      .to('.hero__looks', { yPercent: 12, scale: 0.92, ease: 'none' }, 0)
      .to('.hero__plinth', { yPercent: 30, ease: 'none' }, 0)
      .to('.hero__copy', { y: -90, opacity: 0, ease: 'power1.in' }, 0)
      .to('.hero__looknav, .hero__meta', { opacity: 0, ease: 'none', duration: 0.3 }, 0);
    ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom top', onToggle: (st) => { inView = st.isActive; syncPlay(); hero.classList.toggle('is-off', !st.isActive); idle.forEach((tw) => (st.isActive ? tw.resume() : tw.pause())); } });

    // RAIL — garments swing on their hangers as the rail arrives
    gsap.fromTo('.rail__swing', { rotation: (i) => (i % 2 ? 9 : -9) }, { rotation: 0, duration: 2.4, ease: 'elastic.out(1, 0.25)', stagger: 0.06, scrollTrigger: { trigger: '.rail__wrap', start: 'top 80%' } });
    gsap.from('.rail__bar', { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.rail__wrap', start: 'top 85%' } });
    // a little swing for neighbours when a piece is pulled
    $$('.rail__list li').forEach((li) => li.addEventListener('pointerenter', () => {
      const k = railLis.indexOf(li);
      [k - 1, k + 1].forEach((j, n) => { const o = railLis[j]; if (o) gsap.fromTo($('.rail__swing', o), { rotation: n ? 6 : -6 }, { rotation: 0, duration: 1.6, ease: 'elastic.out(1, 0.3)', overwrite: true }); });
    }));

    // COLOURWAYS + WANDER entrances
    gsap.from('.ways__info > *', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.ways', start: 'top 70%' } });
    gsap.from('.wtile', { scale: 0.6, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: { each: 0.03, from: 'random' }, scrollTrigger: { trigger: '.wander__field', start: 'top 80%' } });

    // SPLIT HEADINGS
    $$('[data-split]').forEach((el) => {
      const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
      gsap.from(split.lines, { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 85%' } });
    });

    // MANIFESTO — words light up as you read
    const man = $('[data-words]');
    const ws = SplitText.create(man, { type: 'words', wordsClass: 'word' });
    gsap.fromTo(ws.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: man, start: 'top 78%', end: 'bottom 45%', scrub: 0.6 } });
    gsap.from('.pillars li', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.pillars', start: 'top 85%' } });

    // IMAGE REVEALS
    $$('.reveal-img').forEach((w) => {
      const img = $('img', w);
      gsap.timeline({ scrollTrigger: { trigger: w, start: 'top 88%' } })
        .fromTo(w, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' })
        .fromTo(img, { scale: 1.45 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.2);
    });

    // PARALLAX (desktop only — mobile keeps a calmer flow)
    mm.add('(min-width: 761px)', () => {
      $$('[data-speed]').forEach((el) => {
        gsap.to(el, { yPercent: () => parseFloat(el.dataset.speed) * 100, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      });
    });

    // FEATURED COLLECTION — horizontal scroll
    mm.add('(min-width: 901px)', () => {
      const track = $('.collection__track');
      const dist = () => track.scrollWidth - innerWidth;
      const skewTo = gsap.quickTo('.collection__list', 'skewX', { duration: 0.6, ease: 'power3' });
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: '.collection', pin: '.collection__pin', start: 'top top', end: () => '+=' + dist(), scrub: 1, invalidateOnRefresh: true,
          onUpdate: (s) => {
            gsap.set('.collection__progress span', { scaleX: s.progress });
            const v = gsap.utils.clamp(-4, 4, s.getVelocity() / -500);
            skewTo(v);
          }
        }
      });
      ScrollTrigger.addEventListener('scrollEnd', () => skewTo(0));
      // per-card image drift inside the horizontal move
      $$('.collection .card__tilt').forEach((t) => {
        gsap.fromTo(t, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: t.closest('.card'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
        gsap.set(t, { scale: 1.18 });
      });
      $$('.collection .card').forEach((c) => {
        gsap.from(c, { rotate: 4, yPercent: 12, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 95%' } });
      });
      gsap.from('.collection__outro > *', { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.collection__outro', containerAnimation: tween, start: 'left 80%' } });
      return () => gsap.set('.collection .card__tilt', { clearProps: 'all' });
    });
    mm.add('(max-width: 900px)', () => {
      gsap.from('.collection .card', { x: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.collection__list', start: 'top 85%' } });
    });

    // EDITORIAL quote
    gsap.from('.ed__quote', { opacity: 0, y: 60, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.ed__quote', start: 'top 85%' } });

    // SHOP cards stagger in
    ScrollTrigger.batch('.shop__grid .card', {
      start: 'top 90%', once: true,
      onEnter: (els) => gsap.from(els, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 })
    });
    moveInk();

    // STORY — three chapters, colour of the day changes
    const story = $('.story'); const chapters = $$('.chapter'); const frames = $$('.story__frame img'); const steps = $$('.story__steps li');
    const chSplits = chapters.map((c) => SplitText.create($('.chapter__t', c), { type: 'lines', mask: 'lines' }));
    let cur = 0;
    const setChapter = (i) => {
      if (i === cur) return;
      const prev = chapters[cur], next = chapters[i], dir = i > cur ? 1 : -1;
      gsap.killTweensOf([prev, next, ...frames]);
      gsap.to(prev, { opacity: 0, y: -40 * dir, duration: 0.5, ease: 'power3.in', onComplete: () => prev.classList.remove('is-active') });
      next.classList.add('is-active');
      gsap.fromTo(next, { opacity: 0, y: 40 * dir }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', delay: 0.25 });
      gsap.fromTo(chSplits[i].lines, { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.25 });
      gsap.to(story, { backgroundColor: next.dataset.bg, color: next.dataset.ink, duration: 1, ease: 'power2.inOut' });
      frames.forEach((f, k) => {
        if (k === i) gsap.fromTo(f, { clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', scale: 1.3, zIndex: 2 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.2, ease: 'expo.inOut' });
        else gsap.set(f, { zIndex: 1 });
      });
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      story.classList.toggle('is-dark', i > 0);
      cur = i;
    };
    chapters.forEach((c, k) => { if (k) gsap.set(c, { opacity: 0 }); });
    ScrollTrigger.create({
      trigger: story, pin: '.story__pin', start: 'top top', end: '+=220%', scrub: true,
      onUpdate: (s) => {
        const p = s.progress;
        setChapter(p < 0.34 ? 0 : p < 0.68 ? 1 : 2);
        gsap.set('.story__arc', { strokeDashoffset: 1 - p });
        const m = Math.round(1050 + p * 95);
        $('.story__clock').textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      },
      onToggle: (s) => setNavLight('story', s.isActive && cur > 0)
    });
    ScrollTrigger.create({ trigger: story, start: 'top 40px', end: 'bottom 40px', onUpdate: () => setNavLight('story', cur > 0), onLeave: () => setNavLight('story', false), onLeaveBack: () => setNavLight('story', false) });

    // SHOWCASE — window grows to full bleed, words drift
    mm.add('(min-width: 1px)', () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.showcase', pin: '.showcase__pin', start: 'top top', end: '+=160%', scrub: 1 } });
      tl.fromTo('.showcase__media', { clipPath: () => innerWidth < 761 ? 'inset(18% 8% 18% 8% round 8px)' : 'inset(22% 30% 22% 30% round 8px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
        .fromTo('.showcase__media img', { scale: 1.3 }, { scale: 1, ease: 'none', duration: 1.2 }, 0)
        .fromTo('.showcase__row', { xPercent: 0 }, { xPercent: -25, ease: 'none', duration: 1.2 }, 0)
        .fromTo('.showcase__row--rev', { xPercent: -40 }, { xPercent: -10, ease: 'none', duration: 1.2 }, 0)
        .from('.showcase__card', { y: 60, opacity: 0, duration: 0.3, ease: 'power3.out' }, 0.8);
    });

    // LETTER + FOOTER
    gsap.from('.letter__p, .letter__form', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.letter', start: 'top 70%' } });
    gsap.from('.footer__mark span', { yPercent: 100, duration: 1.4, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.footer__mark', start: 'top 95%' } });
    gsap.from('.footer__cols > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.footer', start: 'top 80%' } });

    addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* Reduced-motion: everything visible, no pins, simple story crossfade */
  function initStatic() {
    const story = $('.story'); const chapters = $$('.chapter'); const frames = $$('.story__frame img');
    // stack chapters vertically so all text is readable without scroll-driven animation
    $('.story__pin').style.height = 'auto';
    $('.story__chapters').style.height = 'auto';
    chapters.forEach((c) => { c.style.position = 'relative'; c.style.visibility = 'visible'; c.style.padding = '24px 0'; });
    gsap.set(frames[0], { opacity: 1 });
    story.style.background = 'var(--bone)';
    $('.story__steps').style.display = 'none';
    $('.story__dial').style.display = 'none';
    moveInk();
  }
})();
