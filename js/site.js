/* Hislop College Nagpur - site script (all pages). Each block only runs if its section is on the page. */
document.documentElement.classList.remove('no-js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Hero slider (fade + slow zoom, every 6 s) ---------- */
(() => {
  const slides = $$('.hero__slide');
  if (slides.length < 2) return;
  const dots = $$('#heroDots button');
  let i = 0, t;
  const show = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    dots.forEach((d, k) => d.setAttribute('aria-selected', String(k === i)));
  };
  const start = () => { clearInterval(t); t = setInterval(() => show(i + 1), 6000); };
  dots.forEach((d, k) => d.addEventListener('click', () => { show(k); start(); }));
  document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(t) : start()));
  start();
})();

/* ---------- Mobile menu ---------- */
(() => {
  const nav = $('#nav'), btn = $('#navToggle');
  if (!nav || !btn) return;
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('a', nav).forEach((a) => a.addEventListener('click', () => { nav.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }));
})();

/* ---------- Search this page ---------- */
(() => {
  const toggle = $('#searchToggle'), panel = $('#searchPanel');
  if (!toggle || !panel) return;
  const input = $('#searchInput'), msg = $('#searchMsg');
  toggle.addEventListener('click', () => {
    const open = panel.hidden; panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
  });
  panel.addEventListener('submit', (e) => {
    e.preventDefault();
    $$('mark.hit').forEach((m) => m.replaceWith(document.createTextNode(m.textContent)));
    const q = input.value.trim().toLowerCase();
    if (!q) { msg.textContent = ''; return; }
    const walker = document.createTreeWalker($('main'), NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const idx = node.textContent.toLowerCase().indexOf(q);
      if (idx === -1 || !node.parentElement.offsetParent) continue;
      const r = document.createRange(); r.setStart(node, idx); r.setEnd(node, idx + q.length);
      const m = document.createElement('mark'); m.className = 'hit'; r.surroundContents(m);
      m.scrollIntoView({ behavior: 'smooth', block: 'center' }); msg.textContent = ''; return;
    }
    msg.textContent = 'No match on this page.';
  });
})();

/* ---------- Tabs (programmes) ---------- */
$$('[data-tabs]').forEach((group) => {
  const tabs = $$('[role="tab"]', group);
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const select = (tab) => {
    tabs.forEach((t, k) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; });
    window.dispatchEvent(new Event('resize')); // re-frame photos in the newly shown panel
  };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = tabs[(k + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); select(n);
      }
    });
  });
});

/* ---------- Programme finder (3 taps) ---------- */
(() => {
  const root = $('#finder');
  if (!root) return;
  const PROGRAMMES = {
    after10: {
      science: [['Junior College - Science', 'Std. XI & XII']],
      tech: [['Junior College - Science', 'Std. XI & XII'], ['H.S.C. Vocational', 'Std. XI & XII · ask the office for current trades']],
      business: [['Junior College - Commerce', 'Std. XI & XII']],
      media: [['Junior College - Arts', 'Std. XI & XII']],
      people: [['Junior College - Arts', 'Std. XI & XII']],
      travel: [['Junior College - Commerce', 'Std. XI & XII'], ['H.S.C. Vocational', 'Std. XI & XII · ask the office for current trades']],
    },
    after12: {
      science: [['Bachelor of Science (B.Sc.)', '3 years · 9 science departments']],
      tech: [['Bachelor of Computer Applications (BCA)', '3 years'], ['B.Com. in Computer Applications (BCCA)', '3 years']],
      business: [['Bachelor of Commerce (B.Com.)', '3 years'], ['Bachelor of Business Administration (BBA)', '3 years']],
      media: [['Bachelor of Journalism (B.J.)', '3 years'], ['Bachelor of Arts (B.A.)', '3 years · English, Hindi, Marathi & more']],
      people: [['Bachelor of Arts (B.A.)', '3 years · Psychology, Sociology, Economics & more']],
      travel: [['Bachelor of Vocation in Tourism (B.Voc.)', '3 years']],
    },
    afterUG: {
      science: [['M.Sc.', 'Botany · Chemistry · Biochemistry · Biotechnology · Zoology · Physics · Mathematics']],
      tech: [['M.Sc. Computer Science', 'As per NEP'], ['M.Com. Computer Management (M.C.C.M.)', 'As per NEP']],
      business: [['M.Com.', 'Business Studies · Accounting & Taxation']],
      media: [['M.A. English', ''], ['M.A. Hindi', '']],
      people: [['M.A. Psychology', ''], ['M.A. Sociology', '']],
      travel: [['M.Com. Business Studies', 'A strong next step after B.Voc. Tourism']],
    },
  };
  let stage = null, interest = null;
  const out = $('#finderResult');
  const render = () => {
    if (!stage || !interest) { out.innerHTML = '<p>Pick one option in each row to see programmes that fit you.</p>'; return; }
    const list = PROGRAMMES[stage][interest];
    out.innerHTML = '<p>Programmes at Hislop that fit you:</p><ul>' +
      list.map(([n, d]) => '<li><b>' + n + '</b>' + (d ? '<span>' + d + '</span>' : '') + '</li>').join('') +
      '</ul><a class="btn btn--red" href="admissions.html?program=' + encodeURIComponent(list[0][0]) + '#enquire">Enquire about ' + list[0][0].replace(/ - .*/, '') + ' →</a>';
  };
  $$('[data-stage]', root).forEach((b) => b.addEventListener('click', () => {
    stage = b.dataset.stage; $$('[data-stage]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render();
  }));
  $$('[data-interest]', root).forEach((b) => b.addEventListener('click', () => {
    interest = b.dataset.interest; $$('[data-interest]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render();
  }));
  render();
})();

/* ---------- Count-up numbers ---------- */
(() => {
  const nums = $$('[data-count]');
  if (!nums.length) return;
  const run = (el) => {
    const end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    if (reduceMotion) { el.textContent = end.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1600;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .6 });
  nums.forEach((n) => io.observe(n));
})();

/* ---------- Reveal on scroll ---------- */
(() => {
  const els = $$('.reveal, .reel');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in', 'in-view'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((e) => io.observe(e));
})();

/* ---------- Carousels with arrows ---------- */
$$('[data-carousel]').forEach((wrap) => {
  const track = $('[data-track]', wrap), prev = $('[data-prev]', wrap), next = $('[data-next]', wrap), arrows = $('.arrows', wrap);
  if (!track || !prev || !next) return;
  const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 20 : 300);
  const upd = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2; next.disabled = track.scrollLeft >= max;
    if (arrows) arrows.classList.toggle('is-idle', max <= 0);
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', upd, { passive: true });
  new ResizeObserver(upd).observe(track);
});

/* ---------- Enquiry forms ----------
   No server yet: on submit it opens an email to the college with the details.
   Replace with the WordPress form / CRM when the site goes live. */
(() => {
  const ADMISSIONS_EMAIL = 'info@hislopcollege.ac.in';
  const params = new URLSearchParams(location.search);
  $$('form[data-enquiry]').forEach((form) => {
    const select = $('select[name="program"]', form);
    const wanted = params.get('program');
    if (select && wanted) {
      const match = Array.from(select.options).find((o) => o.text.toLowerCase().startsWith(wanted.toLowerCase().slice(0, 18)));
      if (match) select.value = match.value || match.text;
    }
    const msg = $('.form__msg', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('input[required], select[required]', form).forEach((el) => {
        const valid = el.checkValidity() && el.value.trim() !== '';
        el.closest('.field').classList.toggle('is-invalid', !valid);
        if (!valid) ok = false;
      });
      if (!ok) { msg.textContent = 'Please fill in every field (mobile number: 10 digits).'; return; }
      const d = new FormData(form);
      const subject = 'Admission enquiry 2026-27 - ' + d.get('program');
      const body = ['Full name: ' + d.get('name'), 'Mobile: ' + d.get('mobile'), 'Email: ' + d.get('email'), 'Programme: ' + d.get('program'), d.get('message') ? 'Message: ' + d.get('message') : ''].filter(Boolean).join('\n');
      location.href = 'mailto:' + ADMISSIONS_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      msg.textContent = 'Your email app should open with your details addressed to ' + ADMISSIONS_EMAIL + '. You can also call +91-712-2532004.';
    });
    $$('input, select', form).forEach((el) => el.addEventListener('input', () => el.closest('.field') && el.closest('.field').classList.remove('is-invalid')));
  });
  /* "Apply" links that name a programme pre-select it in the form on the same page */
  $$('a[data-program]').forEach((a) => a.addEventListener('click', () => {
    const sel = $('form[data-enquiry] select[name="program"]');
    if (!sel) return;
    const opt = Array.from(sel.options).find((o) => o.text === a.dataset.program);
    if (opt) sel.value = opt.value || opt.text;
  }));
})();

/* ---------- Virtual campus tour ---------- */
(() => {
  const tour = $('#tour');
  if (!tour) return;
  const stops = $$('.tour__img', tour), thumbs = $$('.thumb', tour);
  const count = $('#tourCount'), title = $('#tourTitle'), desc = $('#tourDesc');
  const playBtn = $('#tourPlay'), bar = $('#tourBar i');
  const DATA = thumbs.map((t) => ({ title: t.dataset.title, desc: t.dataset.desc }));
  const STOP_MS = 7000;
  let i = 0, playing = false, t0 = 0, raf;
  const show = (n) => {
    i = (n + stops.length) % stops.length;
    stops.forEach((s, k) => {
      s.classList.remove('is-active');
      if (k === i) { void s.offsetWidth; s.classList.add('is-active'); }
    });
    thumbs.forEach((th, k) => th.setAttribute('aria-current', String(k === i)));
    count.textContent = 'Stop ' + (i + 1) + ' of ' + stops.length;
    title.textContent = DATA[i].title; desc.textContent = DATA[i].desc;
    thumbs[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    t0 = performance.now();
  };
  const loop = (t) => {
    if (!playing) return;
    const p = Math.min(1, (t - t0) / STOP_MS);
    bar.style.width = (p * 100) + '%';
    if (p >= 1) show(i + 1);
    raf = requestAnimationFrame(loop);
  };
  const setPlay = (on) => {
    playing = on;
    playBtn.innerHTML = on ? '❚❚ Pause tour' : '▶ Play tour';
    if (on) { t0 = performance.now(); raf = requestAnimationFrame(loop); } else { cancelAnimationFrame(raf); bar.style.width = '0'; }
  };
  $('#tourPrev').addEventListener('click', () => show(i - 1));
  $('#tourNext').addEventListener('click', () => show(i + 1));
  playBtn.addEventListener('click', () => setPlay(!playing));
  thumbs.forEach((th, k) => th.addEventListener('click', () => show(k)));
  const fs = $('#tourFull');
  if (fs && tour.requestFullscreen) fs.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : tour.requestFullscreen()));
  else if (fs) fs.hidden = true;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === ' ' && document.activeElement === document.body) { e.preventDefault(); setPlay(!playing); }
  });
  show(0);
  if (!reduceMotion) setPlay(true);
})();

/* ---------- Smart image framing ----------
   Every photo with data-focus="x y" (the faces' position, 0-1) is positioned so the faces
   land in the visible part of its box - above the hero card, above captions, beside text -
   on every screen size. Re-runs on resize. */
(() => {
  const imgs = $$('img[data-focus]');
  if (!imgs.length) return;
  const mobile = () => window.innerWidth < 900;
  const target = (img) => {
    if (img.classList.contains('hero__slide')) {
      const hero = img.closest('.hero'), card = $('.hero__card', hero);
      const top = card.getBoundingClientRect().top - hero.getBoundingClientRect().top;
      return [0.5, Math.max(0.12, (top * 0.5) / hero.clientHeight)];
    }
    if (img.closest('.reel')) return [0.5, 0.32];
    if (img.closest('.champ:not(.champ--feature)')) return [0.5, 0.45];
    if (img.closest('.why__tile, .acard, .champ')) return [0.5, 0.3];
    if (img.closest('.phero')) return window.innerWidth < 640 ? [0.5, 0.42] : mobile() ? [0.5, 0.3] : [0.66, 0.4];
    if (img.closest('.cta')) return window.innerWidth < 640 ? [0.5, 0.45] : mobile() ? [0.5, 0.2] : [0.76, 0.45];
    if (img.closest('.tour__stage')) return mobile() ? [0.5, 0.3] : [0.64, 0.38];
    if (img.closest('.stu__photo')) return [0.5, 0.42];
    if (img.closest('.split__img')) return [0.5, 0.4];
    return [0.5, 0.4];
  };
  const place = (img) => {
    const w = img.clientWidth, h = img.clientHeight, iw = img.naturalWidth, ih = img.naturalHeight;
    if (!w || !h || !iw || !ih) return;
    const [fx, fy] = img.dataset.focus.split(' ').map(Number);
    const [tx, ty] = target(img);
    const s = Math.max(w / iw, h / ih), rw = iw * s, rh = ih * s;
    const clamp = (v, lo) => Math.min(0, Math.max(lo, v));
    const x = clamp(tx * w - fx * rw, w - rw), y = clamp(ty * h - fy * rh, h - rh);
    img.style.objectPosition = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => place(e.target)));
  imgs.forEach((img) => {
    if (img.complete) place(img); else img.addEventListener('load', () => place(img), { once: true });
    ro.observe(img);
  });
  window.addEventListener('resize', () => imgs.filter((i) => i.classList.contains('hero__slide')).forEach(place));
})();
