/* ==========================================================================
   MANEESHA NAMBADA — PORTFOLIO INTERACTIVITY
   Features:
     1. Custom Harry Potter Wand Cursor + Blue Patronus Spark Particles
     2. Dark / Light Theme Switcher
     3. Clickable Project Cards (GitHub Pages .io & Repo Links) + Filters
     4. Scroll Reveal, Active Nav Spy, Copy Buttons & Contact Form
   ========================================================================== */

(() => {
  'use strict';

  const htmlEl = document.documentElement;
  const bodyEl = document.body;

  // ---------- Toast Notification Helper ----------
  const toastEl = document.getElementById('spell-toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 3000);
  }

  // ---------- 1. Theme Switcher (Dark <-> Light) ----------
  const themeBtn = document.getElementById('theme-toggle-btn');
  const themeIcon = document.getElementById('theme-icon');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme, announce = false) {
    htmlEl.setAttribute('data-theme', theme);
    localStorage.setItem('mn-portfolio-theme', theme);

    if (theme === 'light') {
      if (themeIcon) themeIcon.textContent = '☾';
      if (themeLabel) themeLabel.textContent = 'Dark';
      if (announce) showToast('Switched to Light Mode');
    } else {
      if (themeIcon) themeIcon.textContent = '☀';
      if (themeLabel) themeLabel.textContent = 'Light';
      if (announce) showToast('Switched to Dark Mode');
    }
  }

  const savedTheme = localStorage.getItem('mn-portfolio-theme');
  applyTheme(savedTheme === 'light' ? 'light' : 'dark', false);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = htmlEl.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  // ---------- 2. Mobile Navigation Drawer ----------
  const navToggle = document.getElementById('nav-toggle');
  const navLinksEl = document.getElementById('nav-links');

  if (navToggle && navLinksEl) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinksEl.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinksEl.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinksEl.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---------- 3. Custom Wand Cursor & Blue Magic Canvas ----------
  const canvas = document.getElementById('magic-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const wandCursor = document.getElementById('wand-cursor');
  const wandToggleBtn = document.getElementById('wand-toggle-btn');

  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let wandEnabled = isFinePointer && !prefersReducedMotion;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let wandX = pointerX;
  let wandY = pointerY;

  const particles = [];
  const rings = [];

  function syncWandState() {
    if (wandEnabled && isFinePointer) {
      bodyEl.classList.add('wand-active');
      if (wandToggleBtn) {
        const label = wandToggleBtn.querySelector('.btn-label');
        if (label) label.textContent = 'Wand: ON';
      }
    } else {
      bodyEl.classList.remove('wand-active');
      if (wandToggleBtn) {
        const label = wandToggleBtn.querySelector('.btn-label');
        if (label) label.textContent = 'Wand: OFF';
      }
    }
  }

  syncWandState();

  if (wandToggleBtn) {
    wandToggleBtn.addEventListener('click', () => {
      wandEnabled = !wandEnabled;
      syncWandState();
      showToast(wandEnabled ? 'Wand Cursor Enabled' : 'Standard Cursor Enabled');
    });
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function spawnSpark(x, y, speedMultiplier = 1) {
    const isLight = htmlEl.getAttribute('data-theme') === 'light';
    const colors = isLight
      ? ['#1d4ed8', '#2563eb', '#3b82f6', '#0ea5e9']
      : ['#f0f9ff', '#bae6fd', '#38bdf8', '#60a5fa'];

    const angle = Math.random() * Math.PI * 2;
    const speed = (0.35 + Math.random() * 1.65) * speedMultiplier;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.35,
      size: 1.3 + Math.random() * 2.5,
      alpha: 0.95,
      decay: 0.018 + Math.random() * 0.02,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }

  function spawnSpellBurst(x, y, count = 18) {
    if (!wandEnabled && prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      spawnSpark(x, y, 2.2);
    }
    rings.push({
      x,
      y,
      radius: 4,
      maxRadius: 44,
      alpha: 0.85,
    });
  }

  if (isFinePointer) {
    let lastEmit = 0;

    window.addEventListener('mousemove', (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;

      document.documentElement.style.setProperty('--mx', `${pointerX}px`);
      document.documentElement.style.setProperty('--my', `${pointerY}px`);

      if (!wandEnabled) return;

      const now = performance.now();
      if (now - lastEmit > 18) {
        spawnSpark(pointerX, pointerY, 0.8);
        lastEmit = now;
      }
    });

    window.addEventListener('mousedown', (e) => {
      if (!wandEnabled) return;
      if (wandCursor) wandCursor.classList.add('wand-cast');
      spawnSpellBurst(e.clientX, e.clientY, 18);
    });

    window.addEventListener('mouseup', () => {
      if (wandCursor) wandCursor.classList.remove('wand-cast');
    });

    const interactiveSelector = 'a, button, input, textarea, [role="tab"], .clickable-project';
    document.addEventListener('mouseover', (e) => {
      if (!wandCursor) return;
      if (e.target.closest(interactiveSelector)) {
        wandCursor.classList.add('wand-hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (!wandCursor) return;
      if (e.target.closest(interactiveSelector)) {
        wandCursor.classList.remove('wand-hover');
      }
    });
  }

  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  function animateMagic() {
    if (wandEnabled && wandCursor) {
      wandX += (pointerX - wandX) * 0.35;
      wandY += (pointerY - wandY) * 0.35;
      wandCursor.style.transform = `translate3d(${wandX - 6}px, ${wandY - 6}px, 0)`;
    }

    if (ctx && canvas) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.radius += 2.2;
        r.alpha -= 0.032;

        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          rings.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(77, 166, 255, ${r.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 9;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    requestAnimationFrame(animateMagic);
  }

  if (!prefersReducedMotion) {
    requestAnimationFrame(animateMagic);
  }

  // ---------- 4. Clickable Project Cards (Open .github.io / Repo Output) ----------
  document.querySelectorAll('.clickable-project').forEach((card) => {
    card.addEventListener('click', (e) => {
      // Allow direct inner <a> clicks without double-opening
      if (e.target.closest('a')) return;
      const targetUrl = card.dataset.url;
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('a')) return;
        e.preventDefault();
        const targetUrl = card.dataset.url;
        if (targetUrl) {
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
        }
      }
    });
  });

  // ---------- 5. Project Filters ----------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const matches = filter === 'all' || categories.includes(filter);
        card.classList.toggle('hidden-project', !matches);
      });
    });
  });

  // ---------- 6. Scroll Reveal & Active Nav Spy ----------
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    const navSpyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          document.querySelectorAll('.nav-link').forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    document.querySelectorAll('main section[id]').forEach((sec) => {
      navSpyObserver.observe(sec);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  // ---------- 7. Copy to Clipboard ----------
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied: ${text}`);
      } catch {
        showToast(`Contact: ${text}`);
      }
    });
  });

  // ---------- 8. Contact Form ----------
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('sender-name')?.value.trim() || 'Visitor';
      const email = document.getElementById('sender-email')?.value.trim() || '';
      const message = document.getElementById('sender-message')?.value.trim() || '';

      const subject = encodeURIComponent(`Portfolio Message from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
      window.location.href = `mailto:mane123esha@gmail.com?subject=${subject}&body=${body}`;

      showToast('Opening your email client...');
      contactForm.reset();
    });
  }
})();
