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
  // [name, detail, course page]
  const PROGRAMMES = {
    after10: {
      science: [['Junior College - Science', 'Std. XI & XII · PCM / PCB', 'course-jc-science.html']],
      tech: [['Junior College - Science', 'Std. XI & XII · bifocal Computer Science / Electronics', 'course-jc-science.html'], ['Junior College - H.S.C. Vocational', 'Std. XI & XII · Fisheries Technology', 'course-jc-vocational.html']],
      business: [['Junior College - Commerce', 'Std. XI & XII', 'course-jc-commerce.html']],
      media: [['Junior College - Arts', 'Std. XI & XII', 'course-jc-arts.html']],
      people: [['Junior College - Arts', 'Std. XI & XII · Psychology, Sociology & more', 'course-jc-arts.html']],
      travel: [['Junior College - Arts', 'Std. XI & XII · then B.Voc. Tourism', 'course-jc-arts.html'], ['Junior College - Commerce', 'Std. XI & XII', 'course-jc-commerce.html']],
    },
    after12: {
      science: [['Bachelor of Science (B.Sc.)', '4 years (NEP) · 10 majors', 'course-bsc.html']],
      tech: [['Bachelor of Computer Applications (BCA)', '4 years · AI & ML or Data Science', 'course-bca.html'], ['B.Com. (Computer Applications)', 'Commerce + computers', 'course-bcom-ca.html']],
      business: [['Bachelor of Commerce (B.Com.)', '4 years (NEP)', 'course-bcom.html'], ['Bachelor of Business Administration (BBA)', '4 years · AICTE', 'course-bba.html']],
      media: [['Bachelor of Journalism (B.J.)', 'Since 1954', 'course-bj.html'], ['Bachelor of Arts (B.A.)', 'English, Hindi, Marathi & more', 'course-ba.html']],
      people: [['Bachelor of Arts (B.A.)', 'Psychology, Sociology, Economics & more', 'course-ba.html']],
      travel: [['Bachelor of Vocation in Tourism (B.Voc.)', '3 years · UGC recognised', 'course-bvoc-tourism.html']],
    },
    afterUG: {
      science: [['M.Sc. Chemistry', '28 seats', 'course-msc-chemistry.html'], ['M.Sc. Biotechnology', '30 seats', 'course-msc-biotechnology.html'], ['All 8 M.Sc. courses', 'Botany · Biochemistry · Zoology · Physics · Maths · CS', 'courses.html#postgraduate']],
      tech: [['M.Sc. Computer Science', 'AI, ML, cloud, big data', 'course-msc-computer-science.html'], ['M.Com. (Computer Management)', 'formerly M.C.M.', 'course-mcom-cm.html'], ['PGDCCA', '1-year diploma, any graduate', 'course-pgdcca.html']],
      business: [['Master of Commerce (M.Com.)', 'Accounting & Taxation · Business Studies', 'course-mcom.html']],
      media: [['M.A. English', '80 seats', 'course-ma-english.html'], ['M.A. Hindi', 'with journalism & translation', 'course-ma-hindi.html']],
      people: [['M.A. Psychology', 'Clinical or Industrial', 'course-ma-psychology.html'], ['M.A. Sociology', '160 seats · grant-in-aid', 'course-ma-sociology.html']],
      travel: [['Master of Commerce (M.Com.)', 'Business Studies - a strong next step after B.Voc.', 'course-mcom.html']],
    },
  };
  let stage = null, interest = null;
  const out = $('#finderResult');
  const render = () => {
    if (!stage || !interest) { out.innerHTML = '<p>Pick one option in each row to see programmes that fit you.</p>'; return; }
    const list = PROGRAMMES[stage][interest];
    out.innerHTML = '<p>Programmes at Hislop that fit you:</p><ul>' +
      list.map(([n, d, h]) => '<li><a href="' + h + '"><b>' + n + '</b>' + (d ? '<span>' + d + '</span>' : '') + '</a></li>').join('') +
      '</ul><a class="btn btn--red" href="' + list[0][2] + '">See ' + list[0][0].replace(/ - .*/, '') + ' in detail →</a>';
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
      const opts = Array.from(select.options);
      const match = opts.find((o) => o.text.toLowerCase() === wanted.toLowerCase()) || opts.find((o) => o.text.toLowerCase().startsWith(wanted.toLowerCase().slice(0, 18)));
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
      const subject = (d.get('email') ? 'Admission enquiry 2026-27 - ' : 'Call-back request 2026-27 - ') + d.get('program');
      const body = ['Full name: ' + d.get('name'), 'Mobile: ' + d.get('mobile'), d.get('email') ? 'Email: ' + d.get('email') : 'Please call me back.', 'Programme: ' + d.get('program'), d.get('message') ? 'Message: ' + d.get('message') : ''].filter(Boolean).join('\n');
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


/* ---------- Course hub: search + filters ---------- */
(() => {
  const input = $('#chubSearch');
  if (!input) return;
  const cards = $$('.chub .ccard'), groups = $$('.chub__group'), count = $('#chubCount'), empty = $('#chubEmpty');
  let lv = 'all', fc = 'all';
  const apply = () => {
    const q = input.value.trim().toLowerCase();
    let n = 0;
    groups.forEach((g) => {
      const lvOk = lv === 'all' || g.dataset.level === lv || (lv === 'postgraduate' && g.dataset.level === 'pg');
      let shown = 0;
      $$('.ccard', g).forEach((c) => {
        const ok = lvOk && (fc === 'all' || c.dataset.fac === fc || c.dataset.fac === 'all') && (!q || q.split(/\s+/).every((w) => c.dataset.words.includes(w)));
        c.hidden = !ok; if (ok) shown++;
      });
      g.hidden = !shown; n += shown;
      const badge = $('h2 small', g); if (badge) badge.textContent = shown;
    });
    // Ph.D. and short courses have no stream choice - hide the stream row there
    const noStreams = lv === 'research' || lv === 'add-on';
    const row = $('[data-fc]') && $('[data-fc]').parentElement;
    if (row) row.hidden = noStreams;
    // H.S.C. Vocational only exists after Class 10
    const voc = $('[data-fc="vocational"]');
    const vocOk = lv === 'all' || lv === 'junior';
    if (voc) voc.hidden = !vocOk;
    if (!vocOk && fc === 'vocational') { fc = 'all'; $$('[data-fc]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.fc === 'all'))); return apply(); }
    if (noStreams && fc !== 'all') { fc = 'all'; $$('[data-fc]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.fc === 'all'))); return apply(); }
    count.textContent = n + ' of ' + cards.length + ' courses';
    empty.hidden = n > 0;
  };
  input.addEventListener('input', apply);
  $$('[data-lv]').forEach((b) => b.addEventListener('click', () => { lv = b.dataset.lv; $$('[data-lv]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); apply(); }));
  $$('[data-fc]').forEach((b) => b.addEventListener('click', () => { fc = b.dataset.fc; $$('[data-fc]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); apply(); }));
  const h = location.hash.slice(1);
  const pre = $('[data-lv="' + (h === 'pg' ? 'postgraduate' : h) + '"]');
  if (pre) pre.click(); else apply();
})();

/* ---------- About timeline: show a photo for the year you hover / focus / scroll to ---------- */
(() => {
  const panel = $('.tlphoto');
  if (!panel) return;
  const img = $('img', panel), yr = $('figcaption b', panel), cap = $('figcaption span', panel);
  const items = $$('.vline__item[data-img]');
  let cur = null, t;
  const show = (it) => {
    if (it === cur) return;
    cur = it; items.forEach((x) => x.classList.toggle('is-on', x === it));
    panel.classList.add('is-swapping'); clearTimeout(t);
    t = setTimeout(() => {
      img.src = it.dataset.img; yr.textContent = $('b', it).textContent; cap.textContent = it.dataset.cap;
      img.onload = () => panel.classList.remove('is-swapping');
      if (img.complete) panel.classList.remove('is-swapping');
    }, 180);
  };
  items.forEach((it) => { it.addEventListener('mouseenter', () => show(it)); it.addEventListener('focus', () => show(it)); });
  // preload so swaps are instant
  items.forEach((it) => { const p = new Image(); p.src = it.dataset.img; });
  // on scroll, follow the item nearest the middle of the screen
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show(e.target); }), { rootMargin: '-45% 0px -45% 0px' });
  items.forEach((it) => io.observe(it));
  show(items[0]);
})();

/* ---------- News: filter awards ---------- */
(() => {
  const btns = $$('[data-aw]');
  if (!btns.length) return;
  btns.forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.aw;
    btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('.awgrid .aw').forEach((c) => { c.hidden = !(k === 'all' || c.dataset.cat === k); if (!c.hidden) c.classList.add('in'); });
  }));
})();

/* ---------- Course hub: pathway steps filter the list ---------- */
$$('[data-jump]').forEach((a) => a.addEventListener('click', (e) => {
  const b = $('[data-lv="' + a.dataset.jump + '"]');
  if (!b) return;
  e.preventDefault(); b.click();
  const t = $('#all'); if (t) t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}));

/* Student Life: "I'm interested" buttons tick the sign-up form; the form opens an email (no server yet) */
(() => {
  const form = document.querySelector('form[data-clubjoin]');
  if (!form) return;
  const boxes = [...form.querySelectorAll('input[name="clubs"]')];
  const sync = () => {
    document.querySelectorAll('.cl__join').forEach((b) => {
      const on = boxes.some((x) => x.checked && x.value === b.dataset.club);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('span').textContent = on ? 'Added to sign-up' : 'I’m interested';
      b.closest('.cl').classList.toggle('is-picked', on);
    });
    const n = boxes.filter((x) => x.checked).length;
    if (bar) {
      bar.querySelector('[data-joincount]').textContent = n;
      bar.querySelector('[data-joinword]').textContent = n === 1 ? 'club' : 'clubs';
      bar.hidden = !n || formInView;
    }
  };
  const bar = document.querySelector('[data-joinbar]');
  let formInView = false;
  if (bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { formInView = e.isIntersecting; sync(); }, { threshold: 0.2 }).observe(form);
  }
  document.querySelectorAll('.cl__join').forEach((b) => b.addEventListener('click', () => {
    const box = boxes.find((x) => x.value === b.dataset.club);
    if (box) { box.checked = !box.checked; sync(); }
  }));
  boxes.forEach((x) => x.addEventListener('change', sync));
  const msg = form.querySelector('.form__msg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('input[required]').forEach((el) => {
      const bad = !el.value.trim() || (el.pattern && !new RegExp('^' + el.pattern + '$').test(el.value.trim()));
      el.closest('.field').classList.toggle('is-invalid', bad); if (bad) ok = false;
    });
    const picked = boxes.filter((x) => x.checked).map((x) => x.value);
    if (!ok) { msg.textContent = 'Please fill in your name, a 10-digit mobile number and your course.'; return; }
    if (!picked.length) { msg.textContent = 'Pick at least one club.'; return; }
    const d = new FormData(form);
    const body = `Name: ${d.get('name')}\nMobile: ${d.get('mobile')}\nCourse & year: ${d.get('course')}\nEmail: ${d.get('email') || '-'}\nClubs: ${picked.join(', ')}`;
    window.location.href = 'mailto:info@hislopcollege.ac.in?subject=' + encodeURIComponent('Club sign-up: ' + d.get('name')) + '&body=' + encodeURIComponent(body);
    msg.textContent = 'Thanks! Your email app will open with your sign-up ready to send.';
  });
})();
