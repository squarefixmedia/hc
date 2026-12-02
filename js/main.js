/* Hislop College — hero slider, menu, search, programme filter, student carousel, admissions form */
{
  /* ---------- Hero slider (fade, every 5 seconds) ---------- */
  const SLIDE_DELAY = 5000;
  const slides = Array.from(document.querySelectorAll('.hero__slide'));
  const dots = Array.from(document.querySelectorAll('#heroDots button'));
  let current = 0, timer = null;
  const show = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle('is-active', n === current));
    dots.forEach((d, n) => d.setAttribute('aria-selected', String(n === current)));
  };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const start = () => { stop(); timer = setInterval(() => show(current + 1), SLIDE_DELAY); };
  dots.forEach((d, n) => d.addEventListener('click', () => { show(n); start(); }));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  if (slides.length > 1) start();

  /* ---------- Mobile menu ---------- */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));

  /* Highlight the menu item for the section in view */
  const links = Array.from(nav.querySelectorAll('a'));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean).forEach((s) => spy.observe(s));

  /* ---------- Search this page ---------- */
  const searchToggle = document.getElementById('searchToggle');
  const searchPanel = document.getElementById('searchPanel');
  const searchInput = document.getElementById('searchInput');
  const searchMsg = document.getElementById('searchMsg');
  searchToggle.addEventListener('click', () => {
    const open = searchPanel.hidden;
    searchPanel.hidden = !open;
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) searchInput.focus();
  });
  searchPanel.addEventListener('submit', (e) => {
    e.preventDefault();
    document.querySelectorAll('mark.hit').forEach((m) => m.replaceWith(document.createTextNode(m.textContent)));
    const q = searchInput.value.trim().toLowerCase();
    if (!q) { searchMsg.textContent = ''; return; }
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const idx = node.textContent.toLowerCase().indexOf(q);
      if (idx === -1 || !node.parentElement.offsetParent) continue;
      const range = document.createRange();
      range.setStart(node, idx); range.setEnd(node, idx + q.length);
      const mark = document.createElement('mark'); mark.className = 'hit';
      range.surroundContents(mark);
      mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
      searchMsg.textContent = '';
      return;
    }
    searchMsg.textContent = 'No match on this page.';
  });

  /* ---------- Programme filter ---------- */
  const pills = Array.from(document.querySelectorAll('.pill'));
  const cards = Array.from(document.querySelectorAll('.prog__card'));
  pills.forEach((p) => p.addEventListener('click', () => {
    pills.forEach((x) => x.classList.toggle('is-active', x === p));
    cards.forEach((c) => { c.hidden = !(p.dataset.filter === 'all' || c.dataset.cat === p.dataset.filter); });
  }));
  const programSelect = document.getElementById('programSelect');
  document.querySelectorAll('[data-program]').forEach((a) => a.addEventListener('click', () => { programSelect.value = a.dataset.program; }));

  /* ---------- Student carousel arrows ---------- */
  const track = document.getElementById('stuTrack');
  const prev = document.getElementById('stuPrev');
  const next = document.getElementById('stuNext');
  const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 20 : 300);
  const updateArrows = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
    document.getElementById('stuArrows').classList.toggle('is-idle', max <= 0);
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', updateArrows, { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') next.click();
    if (e.key === 'ArrowLeft') prev.click();
  });
  const ro = new ResizeObserver(updateArrows);
  ro.observe(track);

  /* ---------- Admissions form ----------
     No server yet: on submit it prepares an email to the college.
     Replace with your WordPress form / CRM when ready. */
  const ADMISSIONS_EMAIL = 'principal@hislopcollege.ac.in';
  const form = document.getElementById('admissionForm');
  const formMsg = document.getElementById('formMsg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('input, select').forEach((el) => {
      const valid = el.checkValidity() && el.value.trim() !== '';
      el.closest('.quick__card').classList.toggle('is-invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { formMsg.textContent = 'Please fill in all four fields (mobile number: 10 digits).'; return; }
    const d = new FormData(form);
    const subject = 'Admission enquiry — ' + d.get('program');
    const body = 'Full Name: ' + d.get('name') + '\nMobile Number: ' + d.get('mobile') + '\nEmail Address: ' + d.get('email') + '\nProgram: ' + d.get('program');
    window.location.href = 'mailto:' + ADMISSIONS_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    formMsg.textContent = 'Your email app should open with these details addressed to ' + ADMISSIONS_EMAIL + '. If it does not, please write to that address.';
  });
  form.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', () => el.closest('.quick__card').classList.remove('is-invalid')));
}
