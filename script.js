(() => {
  /* =====================================================
     À MODIFIER ICI
     Photos de réalisations : 6 par onglet. Mets les fichiers dans le même
     dossier que index.html et remplace les noms comme tu veux.
     ===================================================== */
  const CONFIG = {
    realisations: {
      hommes:  ['images/hommes-1.jpeg',  'images/hommes-2.jpeg',  'images/hommes-3.jpeg',  'images/hommes-4.jpeg',  'images/hommes-5.jpeg',  'images/hommes-6.jpeg'],
      femmes:  ['images/femmes-1.jpeg',  'images/femmes-2.jpeg',  'images/femmes-3.jpeg',  'images/femmes-4.jpeg',  'images/femmes-5.jpeg',  'images/femmes-6.jpeg'],
      enfants: ['images/enfants-1.jpeg', 'images/enfants-2.jpeg', 'images/enfants-3.jpeg', 'images/enfants-4.jpeg', 'images/enfants-5.jpeg', 'images/enfants-6.jpeg']
    }
  };
  /* ===================================================== */

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root   = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine   = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- photos de réalisations (ou cadre vide qui indique le nom attendu) ---------- */
  function shot(src, alt, i) {
    const f = document.createElement('figure');
    f.className = 'shot';
    f.dataset.cursor = 'Voir';
    f.dataset.lightbox = '';
    f.style.setProperty('--i', i);
    const img = new Image();
    img.alt = alt;
    img.loading = 'lazy';
    img.onerror = () => {
      f.classList.add('empty');
      f.removeAttribute('data-cursor');
      f.removeAttribute('data-lightbox');
      f.removeAttribute('tabindex');
      f.removeAttribute('role');
      f.removeAttribute('aria-label');
      f.innerHTML = `<span><b>Photo à ajouter</b>${src}</span>`;
    };
    img.src = src;
    f.setAttribute('tabindex', '0');
    f.setAttribute('role', 'button');
    f.setAttribute('aria-label', `Agrandir : ${alt}`);
    f.appendChild(img);
    return f;
  }
  const labels = { hommes: 'homme', femmes: 'femme', enfants: 'enfant' };
  $$('.reals-grid').forEach(g => {
    const cat = g.dataset.cat;
    (CONFIG.realisations[cat] || []).forEach((src, i) =>
      g.appendChild(shot(src, `Coiffure ${labels[cat] || cat}, réalisation ${i + 1}`, i)));
  });

  /* ---------- visionneuse ---------- */
  const lb    = $('.lb');
  const lbImg = $('.lb img');
  const lbCap = $('.lb figcaption');
  const lbX   = $('.lb-x');
  let lastFocus = null;
  const openLb = (src, alt) => {
    lastFocus = document.activeElement;
    lbImg.src = src; lbImg.alt = alt || ''; lbCap.textContent = alt || '';
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    lbX.focus({ preventScroll: true });
  };
  const closeLb = () => {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-lightbox]');
    if (!t || t.classList.contains('empty')) return;
    const img = $('img', t);
    if (img) openLb(img.currentSrc || img.src, img.alt);
  });
  document.addEventListener('keydown', e => {
    const t = e.target.closest && e.target.closest('[data-lightbox]');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); }
    if (lb.classList.contains('open')) {
      if (e.key === 'Escape') closeLb();
      if (e.key === 'Tab') { e.preventDefault(); lbX.focus(); }
    }
  });
  lb.addEventListener('click', e => { if (e.target === lb || e.target === lbX) closeLb(); });

  /* ---------- onglets Hommes / Femmes / Enfants (l'indicateur glisse, le panneau entre du bon côté) ---------- */
  const tabs   = $$('.tab');
  const panels = $$('.panel');
  const ind    = $('.tabs .ind');
  const moveInd = t => {
    ind.style.width = t.offsetWidth + 'px';
    ind.style.transform = `translateX(${t.offsetLeft}px)`;
  };
  const current = () => tabs.find(t => t.getAttribute('aria-selected') === 'true');

  function select(t, { focus = false, animate = true } = {}) {
    const prev = tabs.indexOf(current());
    const next = tabs.indexOf(t);
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
    });
    panels.forEach(p => {
      const on = p.id === t.getAttribute('aria-controls');
      p.hidden = !on;
      p.classList.remove('enter-r', 'enter-l');
      if (on && animate && !reduce && prev !== next) {
        void p.offsetWidth;
        p.classList.add(next > prev ? 'enter-r' : 'enter-l');
      }
    });
    moveInd(t);
    if (focus) t.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      select(tabs[n], { focus: true });
    });
  });
  ind.style.transition = 'none';
  select(current(), { animate: false });
  requestAnimationFrame(() => requestAnimationFrame(() => { ind.style.transition = ''; }));
  addEventListener('resize', () => moveInd(current()));

  /* ---------- « voir plus de prestations » ---------- */
  $$('.more-services').forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      panel.setAttribute('aria-hidden', String(!open));
      if ('inert' in panel) panel.inert = !open;
      panel.classList.toggle('is-open', open);
      button.querySelector('span').textContent = open ? 'Voir moins de prestations' : 'Voir plus de prestations';
    });
    if ('inert' in panel) panel.inert = true;
  });

  /* ---------- horaires : le jour d'aujourd'hui ---------- */
  const rows = $$('.hours tr');
  const dayIdx = (new Date().getDay() + 6) % 7;      // lundi = 0 … dimanche = 6
  if (rows[dayIdx]) {
    rows[dayIdx].classList.add('today');
    rows[dayIdx].firstElementChild.insertAdjacentHTML('beforeend', '<span class="tag">Aujourd’hui</span>');
  }

  /* ---------- titres qui se composent, mot par mot ---------- */
  function split(el) {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    let k = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            const i = document.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true');
            i.className = 'wi'; i.style.setProperty('--k', k++); i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  }
  $$('[data-split]').forEach(split);

  /* ---------- apparitions au scroll ---------- */
  ['.salon-text', '.c', '.tabs', '.panels', '.contact-main > :not(h2)', '.contact-side > *']
    .forEach(sel => {
      const count = new Map();
      $$(sel).forEach(el => {
        const n = count.get(el.parentElement) || 0;
        count.set(el.parentElement, n + 1);
        el.classList.add('reveal');
        el.style.setProperty('--d', (n * 0.12).toFixed(2) + 's');
      });
    });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add('in');
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  const startReveals = () => {
    $$('[data-split], .reveal').forEach(el => reduce ? el.classList.add('in') : io.observe(el));
  };
  Promise.race([
    (document.fonts && document.fonts.ready) || Promise.resolve(),
    new Promise(r => setTimeout(r, 900))
  ]).then(() => { moveInd(current()); startReveals(); });

  /* ---------- ligne de coupe : les ciseaux avancent avec le scroll ---------- */
  const cuts = $$('.cut');
  const updateCuts = () => {
    const vh = innerHeight;
    cuts.forEach(c => {
      const r = c.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.9 - r.top) / (vh * 0.75)));
      c.style.setProperty('--p', p.toFixed(4));
      c.style.setProperty('--th', (3.5 + 3.5 * Math.sin(p * 70)).toFixed(2) + 'deg');
    });
  };
  if (reduce) cuts.forEach(c => c.style.setProperty('--p', 1));

  /* ---------- en-tête compact + lien de menu actif ---------- */
  const header   = $('header');
  const sections = $$('main section[id]');
  const links    = $$('nav a[href^="#"]');
  const onScroll = () => {
    header.classList.toggle('scrolled', root.scrollTop > 10);
    let cur = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top <= 140) cur = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
    if (!reduce) updateCuts();
  };
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- tampon « uniquement sur rendez-vous » : tourne seul, et plus vite au scroll ---------- */
  const ring = $('.stamp-ring');
  if (ring && !reduce) {
    let ang = 0, lastY = scrollY, lastT = performance.now();
    const spin = t => {
      const dt = t - lastT; lastT = t;
      const dy = Math.abs(scrollY - lastY); lastY = scrollY;
      ang += dt * 0.012 + dy * 0.35;
      ring.style.transform = `rotate(${ang}deg)`;
      requestAnimationFrame(spin);
    };
    requestAnimationFrame(spin);
  }

  /* ---------- curseur personnalisé ---------- */
  if (fine && !reduce) {
    const dot  = document.createElement('div');
    const ringC = document.createElement('div');
    dot.className = 'cursor-dot';
    ringC.className = 'cursor-ring';
    ringC.innerHTML = '<span></span>';
    document.body.append(ringC, dot);
    root.classList.add('has-cursor');
    const label = $('span', ringC);
    let mx = -100, my = -100, rx = -100, ry = -100;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      root.classList.add('cursor-on');
    }, { passive: true });
    root.addEventListener('mouseleave', () => root.classList.remove('cursor-on'));
    document.addEventListener('pointerover', e => {
      const view = e.target.closest && e.target.closest('[data-cursor]');
      const link = e.target.closest && e.target.closest('a, button, [role="tab"]');
      ringC.classList.toggle('is-view', !!view);
      ringC.classList.toggle('is-link', !view && !!link);
      label.textContent = view ? view.dataset.cursor : '';
    });
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ringC.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      dot.style.transform   = `translate3d(${mx}px,${my}px,0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  
	
  /* ---------- boutons magnétiques subtils ---------- */
  if (fine && !reduce) {
    $$('[data-magnetic]').forEach(el => {
      const inner = $('.btn-in', el);
      let tx = 0, ty = 0, on = false;
      const REACH = 45;

      const reset = () => {
        if (!on) return;
        on = false;
        tx = ty = 0;

        el.style.transition = 'transform .6s ease-out';
        el.style.transform = 'translate3d(0,0,0)';

        if (inner) {
          inner.style.transition = 'transform .6s ease-out';
          inner.style.transform = 'translate3d(0,0,0)';
        }
      };

      addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2 - tx;
        const cy = r.top + r.height / 2 - ty;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;

        const near =
          Math.abs(dx) < r.width / 2 + REACH &&
          Math.abs(dy) < r.height / 2 + REACH;

        if (!near) {
          reset();
          return;
        }

        on = true;
        tx = dx * 0.10;
        ty = dy * 0.12;

        el.style.transition = 'transform .3s ease-out';
        el.style.transform = `translate3d(${tx}px,${ty}px,0)`;

        if (inner) {
          inner.style.transition = 'transform .3s ease-out';
          inner.style.transform =
            `translate3d(${tx * 0.2}px,${ty * 0.2}px,0)`;
        }
      }, { passive: true });

      root.addEventListener('mouseleave', reset);
    });
  }
})();

