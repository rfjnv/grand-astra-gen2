(() => {
  const root = document.documentElement, body = document.body;
  const RM = root.classList.contains('rm');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // ---------- opening curtain: emblem, letters, copper rule, then the two halves part
  const cur = document.querySelector('.curtain');
  if (RM || !cur) { body.classList.add('ready'); cur && cur.remove(); }
  else {
    setTimeout(() => { cur.classList.add('open'); body.classList.add('ready'); }, 1550);
    setTimeout(() => cur.remove(), 2700);
  }

  // ---------- menu sheet
  const burger = document.querySelector('.burger'), sheet = document.getElementById('sheet');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open); sheet.hidden = !open; body.style.overflow = open ? 'hidden' : '';
    if (open) sheet.querySelector('a').focus();
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  sheet.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !sheet.hidden) { setMenu(false); burger.focus(); }
  });

  // ---------- scroll scenes
  const hdr = document.getElementById('hdr');
  const hero = document.querySelector('.hero');
  if (hero) { // the scroll scenes live on the one-page home only
  const win = hero.querySelector('[data-win]'), wimg = win.querySelector('img');
  const heroTx = hero.querySelector('.hero-tx'), anchor = hero.querySelector('.hero-anchor');
  const tr = document.querySelector('[data-tr]'), yr = tr.querySelector('.yr');
  const hz = document.querySelector('[data-hz]'), track = hz.querySelector('.hz-track');
  const words = [...document.querySelectorAll('[data-words] span')], wordsBox = document.querySelector('[data-words]');
  let box = { t: 0, r: 0, b: 0, l: 0 }, hzOn = false, lit = -1;

  const measure = () => {
    // the photo starts in the empty space under the headline and opens to the full screen
    const W = root.clientWidth, H = innerHeight, a = anchor.getBoundingClientRect();
    const top = heroTx.offsetTop + anchor.offsetTop;
    box = { t: top, l: a.left, r: W - a.right, b: Math.max(0, H - (top + anchor.offsetHeight)) };
    hzOn = !RM && innerWidth >= 900;
    hz.classList.toggle('on', hzOn);
    hz.style.height = hzOn ? (track.scrollWidth - W + H) + 'px' : '';
    if (!hzOn) track.style.transform = '';
  };

  const prog = el => {
    const r = el.getBoundingClientRect(), span = el.offsetHeight - innerHeight;
    return span > 0 ? clamp(-r.top / span) : 0;
  };

  const frame = () => {
    const y = scrollY, H = innerHeight;
    hdr.style.setProperty('--pg', clamp(y / (root.scrollHeight - H)));
    if (RM) { hdr.classList.toggle('solid', y > 40); return; }

    const phone = innerWidth <= 700;
    const p = phone ? 1 : prog(hero), e = ease(clamp(p / .78)), k = 1 - e;
    if (!phone) {
    win.style.setProperty('--ct', box.t * k + 'px'); win.style.setProperty('--cb', box.b * k + 'px');
    win.style.setProperty('--cl', box.l * k + 'px'); win.style.setProperty('--cr', box.r * k + 'px');
    // the photo is fitted into the window (like looking through it), then grows with the window to full screen
    const W = root.clientWidth, ww = W - box.l - box.r, wh = H - box.t - box.b;
    const f = Math.max(ww / W, wh / H) * 1.03, cx = box.l + ww / 2 - W / 2, cy = box.t + wh / 2 - H / 2;
    wimg.style.transform = `translate3d(${cx * k}px,${cy * k}px,0) scale(${f + (1 - f) * e})`;
    win.style.setProperty('--cap', clamp((p - .72) / .2));
    const tx = 1 - clamp(p / .42);
    heroTx.style.setProperty('--tx', tx); heroTx.style.pointerEvents = tx < .15 ? 'none' : '';
    }
    hero.style.setProperty('--p', p);
    hdr.classList.toggle('solid', phone ? y > 40 : (p > .96 || y > hero.offsetTop + hero.offsetHeight - H));

    if (words.length) {
      const r = wordsBox.getBoundingClientRect();
      const n = Math.ceil(clamp((H * .88 - r.top) / (r.height + H * .3)) * words.length);
      if (n !== lit) { words.forEach((w, i) => w.classList.toggle('lit', i < n)); lit = n; }
    }

    const x = clamp((prog(tr) - .1) / .74);
    tr.style.setProperty('--x', x.toFixed(4));
    yr.style.setProperty('--y', x > .5 ? 1 : 0);

    if (hzOn) track.style.transform = `translate3d(${-prog(hz) * (track.scrollWidth - root.clientWidth)}px,0,0)`;
  };

  let ticking = false;
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; frame(); }); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { measure(); req(); });
  addEventListener('load', () => { measure(); req(); });
  document.fonts && document.fonts.ready.then(() => { measure(); req(); });
  measure(); frame();
  }

  // ---------- reveals and counters
  const fmt = (n, sep) => sep ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep === ' ' ? ' ' : sep) : String(n);
  const count = el => {
    const to = +el.dataset.to, from = to >= 1900 && to <= 2100 ? to - 24 : 0, pre = el.dataset.pre, suf = el.dataset.suf, sep = el.dataset.sep;
    if (RM) return;
    const t0 = performance.now(), dur = 1700;
    const step = t => {
      const k = clamp((t - t0) / dur), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4)));
      el.textContent = pre + fmt(v, sep) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = pre + fmt(from, sep) + suf;
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add('in');
    el.querySelectorAll('.cnt').forEach(count);
    io.unobserve(el);
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.rv, main .ln:not(.hero .ln), [data-mix], .rv-img').forEach(el => io.observe(el));

  // ---------- portfolio: the file opens in place; a photo follows the pointer
  document.querySelectorAll('.pr-b').forEach(b => b.addEventListener('click', () => {
    const dz = document.getElementById(b.getAttribute('aria-controls')), open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    if (open) { dz.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => dz.classList.add('open'))); }
    else { dz.classList.remove('open'); dz.hidden = true; }
  }));
  const peek = document.querySelector('.peek');
  if (peek && matchMedia('(hover:hover) and (pointer:fine)').matches && !RM) {
    const pim = peek.querySelector('img');
    let mx = 0, my = 0, px = 0, py = 0, run = false;
    const loop = () => {
      px += (mx - px) * .14; py += (my - py) * .14;
      peek.style.setProperty('--mx', px + 'px'); peek.style.setProperty('--my', py + 'px');
      if (run) requestAnimationFrame(loop);
    };
    document.querySelectorAll('.pr').forEach(li => {
      const head = li.querySelector('.pr-b');
      head.addEventListener('mouseenter', e => {
        pim.src = li.dataset.peek; peek.classList.add('on'); peek.style.setProperty('--ps', 1);
        mx = px = e.clientX + 28; my = py = e.clientY - 120;
        if (!run) { run = true; loop(); }
      });
      head.addEventListener('mousemove', e => { mx = e.clientX + 28; my = e.clientY - 120; });
      head.addEventListener('click', () => peek.classList.remove('on'));
      head.addEventListener('mouseleave', () => { peek.classList.remove('on'); peek.style.setProperty('--ps', .86); run = false; });
    });
  }

  // ---------- the round Telegram button leans towards the pointer
  const orb = document.querySelector('[data-mag]');
  if (orb && !RM && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const zone = orb.parentElement;
    zone.addEventListener('mousemove', e => {
      const r = orb.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const near = Math.hypot(dx, dy) < r.width * 1.1;
      orb.style.setProperty('--ox', near ? dx * .3 + 'px' : '0px'); orb.style.setProperty('--oy', near ? dy * .3 + 'px' : '0px');
    });
    zone.addEventListener('mouseleave', () => { orb.style.setProperty('--ox', '0px'); orb.style.setProperty('--oy', '0px'); });
  }

  // ---------- photo viewer
  const lb = document.getElementById('lb'), items = [...document.querySelectorAll('[data-lb]')];
  if (lb && items.length) {
    const im = lb.querySelector('img'), cap = lb.querySelector('figcaption'), btns = [...lb.querySelectorAll('button')];
    let k = 0, opener = null;
    const show = n => { k = (n + items.length) % items.length; im.src = items[k].dataset.full; im.alt = cap.textContent = items[k].dataset.cap; };
    const open = n => { opener = document.activeElement; show(n); lb.hidden = false; body.style.overflow = 'hidden'; btns[0].focus(); };
    const close = () => { lb.hidden = true; body.style.overflow = ''; opener && opener.focus(); };
    items.forEach((el, n) => el.addEventListener('click', () => open(n)));
    lb.querySelector('.lb-x').addEventListener('click', close);
    lb.querySelector('.lb-p').addEventListener('click', () => show(k - 1));
    lb.querySelector('.lb-n').addEventListener('click', () => show(k + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(k - 1);
      else if (e.key === 'ArrowRight') show(k + 1);
      else if (e.key === 'Tab') {
        e.preventDefault();
        const i = btns.indexOf(document.activeElement);
        btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus();
      }
    });
  }
})();
