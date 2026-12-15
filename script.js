/* ==========================================================================
   MANEESHA NAMBADA — PORTFOLIO INTERACTIVITY
   Features:
     1. Custom Harry Potter Wand Cursor + Blue Constellation Spark Particles
     2. Scroll Progress Indicator & Typing Role Rotator
     3. 3D Interactive Card Tilt + Mouse-Tracking Sapphire Sheen
     4. Dark / Light Theme Switcher, Clickable Projects & Filters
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

  // ---------- 1. Scroll Progress Bar ----------
  const progressEl = document.getElementById('scroll-progress');
  function updateScrollProgress() {
    if (!progressEl) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressEl.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // ---------- 2. Theme Switcher (Dark <-> Light) ----------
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

  // ---------- 3. Mobile Navigation Drawer ----------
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

  // ---------- 4. Typing Role Rotator ----------
  const typedRoleEl = document.getElementById('typed-role');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typedRoleEl && !prefersReducedMotion) {
    const roles = [
      'AI & Data Science',
      'Full-Stack Web Development',
      'Python & Machine Learning',
      'Computer Vision Applications',
    ];
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    function tickTyping() {
      const currentRole = roles[roleIdx];
      if (deleting) {
        charIdx--;
        typedRoleEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tickTyping, 280);
          return;
        }
        setTimeout(tickTyping, 36);
      } else {
        charIdx++;
        typedRoleEl.textContent = currentRole.slice(0, charIdx);
        if (charIdx >= currentRole.length) {
          deleting = true;
          setTimeout(tickTyping, 1900);
          return;
        }
        setTimeout(tickTyping, 62);
      }
    }

    setTimeout(tickTyping, 1800);
  }

  // ---------- 5. Custom Wand Cursor & Constellation Sparks ----------
  const canvas = document.getElementById('magic-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const wandCursor = document.getElementById('wand-cursor');
  const wandToggleBtn = document.getElementById('wand-toggle-btn');

  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  let wandEnabled = isFinePointer && !prefersReducedMotion;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let wandX = pointerX;
  let wandY = pointerY;

  const particles = [];
  const rings = [];
  const ambientMotes = Array.from({ length: 12 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.22,
    vy: -0.1 - Math.random() * 0.18,
    size: 1.5 + Math.random() * 1.1,
    phase: Math.random() * Math.PI * 2,
  }));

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

  function drawShiningStar(targetCtx, x, y, outerR, rotation, alpha, color) {
    const innerR = outerR * 0.22;
    targetCtx.save();
    targetCtx.translate(x, y);
    targetCtx.rotate(rotation);
    targetCtx.globalAlpha = alpha;
    targetCtx.fillStyle = color;
    targetCtx.shadowBlur = outerR * 1.6;
    targetCtx.shadowColor = htmlEl.getAttribute('data-theme') === 'light' ? '#ec4899' : '#7dd3fc';
    targetCtx.beginPath();
    targetCtx.moveTo(0, -outerR);
    targetCtx.quadraticCurveTo(innerR, -innerR, outerR, 0);
    targetCtx.quadraticCurveTo(innerR, innerR, 0, outerR);
    targetCtx.quadraticCurveTo(-innerR, innerR, -outerR, 0);
    targetCtx.quadraticCurveTo(-innerR, -innerR, 0, -outerR);
    targetCtx.closePath();
    targetCtx.fill();
    targetCtx.restore();
  }

  function spawnSpark(x, y, speedMultiplier = 1) {
    const isLight = htmlEl.getAttribute('data-theme') === 'light';
    const colors = isLight
      ? ['#9d174d', '#be185d', '#db2777', '#ec4899']
      : ['#ffffff', '#e0f2fe', '#bae6fd', '#38bdf8'];

    const angle = Math.random() * Math.PI * 2;
    const speed = (0.35 + Math.random() * 1.65) * speedMultiplier;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.3,
      size: 1.8 + Math.random() * 1.8,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.06,
      isStar: Math.random() > 0.35,
      alpha: 0.9,
      decay: 0.02 + Math.random() * 0.02,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }

  function spawnSpellBurst(x, y, count = 20) {
    if (!wandEnabled && prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      spawnSpark(x, y, 2.3);
    }
    rings.push({
      x,
      y,
      radius: 4,
      maxRadius: 56,
      alpha: 0.88,
      rotation: Math.random() * Math.PI,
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
      if (now - lastEmit > 16) {
        spawnSpark(pointerX, pointerY, 0.85);
        lastEmit = now;
      }
    });

    window.addEventListener('mousedown', (e) => {
      if (!wandEnabled) return;
      if (wandCursor) wandCursor.classList.add('wand-cast');
      spawnSpellBurst(e.clientX, e.clientY, 20);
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

  // Magnetic Buttons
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

    // 3D Subtle Card Tilt + Mouse-Tracking Sheen
    document.querySelectorAll('.arcane-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--card-mx', `${x}px`);
        card.style.setProperty('--card-my', `${y}px`);

        const rotateY = ((x / rect.width) - 0.5) * 6;
        const rotateX = (0.5 - (y / rect.height)) * 6;
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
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

      // Ambient floating shining stars
      const isLightMode = htmlEl.getAttribute('data-theme') === 'light';
      ambientMotes.forEach((m) => {
        m.x += m.vx;
        m.y += m.vy;
        m.phase += 0.035;

        if (m.y < -12) m.y = window.innerHeight + 12;
        if (m.x < -12) m.x = window.innerWidth + 12;
        if (m.x > window.innerWidth + 12) m.x = -12;

        const twinkle = (0.25 + 0.35 * Math.sin(m.phase)) * (isLightMode ? 0.5 : 0.85);
        const starColor = isLightMode ? '#be185d' : '#e0f2fe';
        drawShiningStar(ctx, m.x, m.y, m.size, m.phase * 0.15, Math.max(0.06, twinkle), starColor);
      });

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
        ctx.strokeStyle = isLightMode
          ? `rgba(244, 114, 182, ${r.alpha * 0.7})`
          : `rgba(186, 230, 253, ${r.alpha * 0.7})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      // Draw shining 4-pointed star sparks from the wand cursor
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.spin;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        if (p.isStar) {
          drawShiningStar(ctx, p.x, p.y, p.size, p.rotation, p.alpha, p.color);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    requestAnimationFrame(animateMagic);
  }

  if (!prefersReducedMotion) {
    requestAnimationFrame(animateMagic);
  }

  // ---------- 6. Clickable Project Cards (Open Live / Repo Output) ----------
  document.querySelectorAll('.clickable-project').forEach((card) => {
    card.addEventListener('click', (e) => {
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

  // ---------- 7. Project Filters ----------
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

  // ---------- 8. Scroll Reveal & Active Nav Spy ----------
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

  // ---------- 9. Copy to Clipboard ----------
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

  // ---------- 10. Contact Form (Direct Email Delivery via FormSubmit AJAX) ----------
  const contactForm = document.getElementById('contact-form');
  const formSubmitBtn = document.getElementById('form-submit-btn');
  const formStatus = document.getElementById('form-status');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('sender-name')?.value.trim() || 'Visitor';
      const email = document.getElementById('sender-email')?.value.trim() || '';
      const message = document.getElementById('sender-message')?.value.trim() || '';

      const setStatus = (text, type) => {
        if (!formStatus) return;
        formStatus.textContent = text;
        formStatus.className = `form-status ${type}`;
      };

      // FormSubmit requires http/https origin; fallback gracefully if opened via file://
      if (window.location.protocol === 'file:') {
        const subject = encodeURIComponent(`Portfolio Message from ${name}`);
        const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
        window.location.href = `mailto:mane123esha@gmail.com?subject=${subject}&body=${body}`;
        setStatus('Opened your email app (host on GitHub Pages/HTTP for direct auto-send).', 'success');
        showToast('Opening your email client...');
        return;
      }

      if (formSubmitBtn) {
        formSubmitBtn.disabled = true;
        const label = formSubmitBtn.querySelector('span');
        if (label) label.textContent = 'Sending...';
      }
      setStatus('', '');

      try {
        const res = await fetch('https://formsubmit.co/ajax/mane123esha@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _replyto: email,
            _subject: `Portfolio Message from ${name}`,
            _template: 'table',
            _captcha: 'false',
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (res.ok && (data.success === 'true' || data.success === true)) {
          setStatus('Message sent successfully! Maneesha will receive it in her inbox.', 'success');
          showToast('Message sent to Maneesha!');
          contactForm.reset();
        } else {
          throw new Error(data.message || 'Unable to send right now.');
        }
      } catch {
        const subject = encodeURIComponent(`Portfolio Message from ${name}`);
        const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
        setStatus('Direct send unavailable right now — opening your email app as backup.', 'error');
        showToast('Opening email fallback...');
        window.location.href = `mailto:mane123esha@gmail.com?subject=${subject}&body=${body}`;
      } finally {
        if (formSubmitBtn) {
          formSubmitBtn.disabled = false;
          const label = formSubmitBtn.querySelector('span');
          if (label) label.textContent = 'Send Message';
        }
      }
    });
  }

  // ---------- 11. Hero Shining Sky Stars Background ----------
  const heroStarsCanvas = document.getElementById('hero-stars');
  const heroSection = document.getElementById('hero');

  if (heroStarsCanvas && heroSection && !prefersReducedMotion) {
    const sCtx = heroStarsCanvas.getContext('2d');
    let sWidth = 0;
    let sHeight = 0;
    const starCount = 52;
    const skyStars = [];

    function initHeroStars() {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sWidth = rect.width;
      sHeight = rect.height;
      heroStarsCanvas.width = Math.floor(sWidth * dpr);
      heroStarsCanvas.height = Math.floor(sHeight * dpr);
      if (sCtx) sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (skyStars.length === 0) {
        for (let i = 0; i < starCount; i++) {
          const isSpark = Math.random() > 0.78;
          skyStars.push({
            x: Math.random() * sWidth,
            y: Math.random() * sHeight,
            depth: 0.3 + Math.random() * 0.7,
            size: isSpark ? 2.1 + Math.random() * 1.4 : 0.7 + Math.random() * 0.9,
            isFourPoint: isSpark,
            phase: Math.random() * Math.PI * 2,
            speed: 0.014 + Math.random() * 0.025,
            driftY: -0.04 - Math.random() * 0.1,
          });
        }
      }
    }

    initHeroStars();
    window.addEventListener('resize', initHeroStars);

    function drawHeroStars() {
      if (!sCtx) return;
      sCtx.clearRect(0, 0, sWidth, sHeight);

      const isLight = htmlEl.getAttribute('data-theme') === 'light';
      const offsetX = isFinePointer ? ((pointerX / Math.max(1, window.innerWidth)) - 0.5) * 18 : 0;
      const offsetY = isFinePointer ? ((pointerY / Math.max(1, window.innerHeight)) - 0.5) * 14 : 0;

      for (let i = 0; i < skyStars.length; i++) {
        const st = skyStars[i];
        st.phase += st.speed;
        st.y += st.driftY;

        if (st.y < -16) {
          st.y = sHeight + 16;
          st.x = Math.random() * sWidth;
        }

        const sx = st.x - offsetX * st.depth;
        const sy = st.y - offsetY * st.depth;
        const glowAlpha = (0.35 + 0.6 * (0.5 + 0.5 * Math.sin(st.phase))) * (isLight ? 0.55 : 1);
        const color = isLight ? '#be185d' : (st.isFourPoint ? '#f0f9ff' : '#bae6fd');

        if (st.isFourPoint) {
          const pulseSize = st.size * (0.82 + 0.28 * Math.sin(st.phase));
          drawShiningStar(sCtx, sx, sy, pulseSize, st.phase * 0.12, glowAlpha, color);
        } else {
          sCtx.save();
          sCtx.globalAlpha = glowAlpha;
          sCtx.fillStyle = color;
          sCtx.shadowBlur = 8;
          sCtx.shadowColor = isLight ? '#ec4899' : '#7dd3fc';
          sCtx.beginPath();
          sCtx.arc(sx, sy, st.size, 0, Math.PI * 2);
          sCtx.fill();
          sCtx.restore();
        }
      }

      requestAnimationFrame(drawHeroStars);
    }

    requestAnimationFrame(drawHeroStars);
  }
})();
