(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentLang = localStorage.getItem('cv_lang') || 'es';
  let currentTheme = localStorage.getItem('cv_theme') || 'dark';
  let activePipeStep = 0;

  const root = document.documentElement;
  root.classList.add('js-ready');

  const themeToggle = document.getElementById('themeToggle');
  const langToggle = document.getElementById('langToggle');
  const langLabel = document.getElementById('langLabel');
  const pipeNodes = document.querySelectorAll('.pipe-node');
  const pipelineDesc = document.getElementById('pipelineDesc');

  // =========================================================================
  // 1. Pipeline Helper & Theme / Language Management
  // =========================================================================
  function updatePipelineDesc(stepIdx) {
    activePipeStep = stepIdx;
    const dict = window.I18N_DATA[currentLang] || window.I18N_DATA.es;
    const key = `pipeline.d${stepIdx + 1}`;
    if (pipelineDesc && dict[key]) {
      pipelineDesc.textContent = dict[key];
    }
  }

  function applyTheme(theme) {
    currentTheme = theme;
    root.setAttribute('data-theme', theme);
    localStorage.setItem('cv_theme', theme);
  }

  function applyLang(lang) {
    currentLang = lang;
    root.setAttribute('lang', lang);
    localStorage.setItem('cv_lang', lang);
    if (langLabel) {
      langLabel.textContent = lang === 'es' ? 'EN' : 'ES';
    }

    const dict = window.I18N_DATA[lang] || window.I18N_DATA.es;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        if (key === 'edu.m1Desc') {
          el.innerHTML = dict[key];
        } else {
          el.textContent = dict[key];
        }
      }
    });

    updatePipelineDesc(activePipeStep);

    const certsGrid = document.getElementById('certsGrid');
    const certsToggle = document.getElementById('certsToggle');
    if (certsGrid && certsToggle) {
      const expanded = certsGrid.classList.contains('show-all');
      certsToggle.textContent = expanded ? dict['edu.certsLess'] : dict['edu.certsAll'];
    }
  }

  applyTheme(currentTheme);
  applyLang(currentLang);

  themeToggle?.addEventListener('click', () => {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  });

  langToggle?.addEventListener('click', () => {
    applyLang(currentLang === 'es' ? 'en' : 'es');
  });

  // =========================================================================
  // 2. Scroll Progress & Active Nav Highlight
  // =========================================================================
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }

    let currentSection = '';
    sections.forEach((sec) => {
      const top = sec.offsetTop - 130;
      if (scrollTop >= top) {
        currentSection = sec.getAttribute('id');
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
    });
  }, { passive: true });

  // Mobile Menu
  const hamburger = document.getElementById('hamburger');
  const navLinksContainer = document.getElementById('navLinks');
  hamburger?.addEventListener('click', () => {
    const isOpen = navLinksContainer.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinksContainer.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    });
  });

  // =========================================================================
  // 3. Typewriter Role Cycling
  // =========================================================================
  const typewriterEl = document.getElementById('typewriterText');
  const roles = [
    'AI Engineer | LLM Applications, Speech-to-Text & Automation',
    'Solo Builder · Idea to Production (PyTorch, FastAPI, Docker)',
    'Best Innovator 2026 · Samsung R&D Institute Poland'
  ];
  let roleIdx = 0;
  let charIdx = roles[0].length;
  let isDeleting = false;

  function tickTypewriter() {
    if (!typewriterEl || prefersReducedMotion) return;
    const target = roles[roleIdx];

    if (!isDeleting) {
      charIdx++;
      typewriterEl.textContent = target.slice(0, charIdx);
      if (charIdx === target.length) {
        isDeleting = true;
        setTimeout(tickTypewriter, 2400);
        return;
      }
      setTimeout(tickTypewriter, 38);
    } else {
      charIdx--;
      typewriterEl.textContent = target.slice(0, charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        setTimeout(tickTypewriter, 350);
        return;
      }
      setTimeout(tickTypewriter, 18);
    }
  }
  if (!prefersReducedMotion) {
    setTimeout(() => {
      isDeleting = true;
      tickTypewriter();
    }, 2800);
  }

  // =========================================================================
  // 4. Spotlight Card Mouse Glow
  // =========================================================================
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // =========================================================================
  // 5. Scroll Reveal & KPI Count-Up Animation
  // =========================================================================
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    if (isNaN(target)) return;
    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString('es-ES');
      return;
    }

    const duration = 1200;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.round(eased * target);
      el.textContent = val >= 1000 ? val.toLocaleString('es-ES') : String(val);
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function revealElement(el) {
    el.classList.add('visible');
    el.querySelectorAll('.counter').forEach((counter) => {
      if (!counter.dataset.animated) {
        counter.dataset.animated = '1';
        animateCounter(counter);
      }
    });
  }

  // Immediately reveal hero elements so above-the-fold content is always visible
  document.querySelectorAll('.hero .reveal').forEach((el, idx) => {
    setTimeout(() => revealElement(el), idx * 70);
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealElement(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(revealElement);
  }

  // =========================================================================
  // 6. Interactive AI Pipeline Stepper
  // =========================================================================
  pipeNodes.forEach((node) => {
    node.addEventListener('click', () => {
      pipeNodes.forEach((n) => {
        n.classList.remove('active');
        n.setAttribute('aria-selected', 'false');
      });
      node.classList.add('active');
      node.setAttribute('aria-selected', 'true');
      const stepIdx = parseInt(node.getAttribute('data-step'), 10) || 0;
      updatePipelineDesc(stepIdx);
    });
  });

  // =========================================================================
  // 7. Skills Filter & Collapsible Sections
  // =========================================================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillGroups = document.querySelectorAll('.skill-group');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      skillGroups.forEach((group) => {
        const cat = group.getAttribute('data-category');
        group.classList.toggle('dimmed', filter !== 'all' && cat !== filter);
      });
    });
  });

  const extraToggle = document.getElementById('extraToggle');
  const extraContent = document.getElementById('extraContent');
  extraToggle?.addEventListener('click', () => {
    const isOpen = extraContent.classList.toggle('open');
    extraToggle.setAttribute('aria-expanded', String(isOpen));
  });

  const certsToggle = document.getElementById('certsToggle');
  const certsGrid = document.getElementById('certsGrid');
  certsToggle?.addEventListener('click', () => {
    const isExpanded = certsGrid.classList.toggle('show-all');
    const dict = window.I18N_DATA[currentLang] || window.I18N_DATA.es;
    certsToggle.textContent = isExpanded ? dict['edu.certsLess'] : dict['edu.certsAll'];
  });

  // =========================================================================
  // 8. Copy to Clipboard Toast & Print/PDF
  // =========================================================================
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  document.querySelectorAll('.copy-trigger').forEach((el) => {
    el.addEventListener('click', () => {
      const value = el.getAttribute('data-copy');
      if (!value) return;
      navigator.clipboard?.writeText(value).then(() => {
        const msg = currentLang === 'es' ? `Copiado: ${value}` : `Copied: ${value}`;
        showToast(msg);
      });
    });
  });

  const pdfDropdown = document.getElementById('pdfDropdown');
  const pdfMenuBtn = document.getElementById('pdfMenuBtn');
  const printLongBtn = document.getElementById('printLongBtn');

  pdfMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = pdfDropdown.classList.toggle('open');
    pdfMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', (e) => {
    if (pdfDropdown && !pdfDropdown.contains(e.target)) {
      pdfDropdown.classList.remove('open');
      pdfMenuBtn?.setAttribute('aria-expanded', 'false');
    }
  });

  printLongBtn?.addEventListener('click', () => {
    pdfDropdown?.classList.remove('open');
    pdfMenuBtn?.setAttribute('aria-expanded', 'false');
    // Ensure all counters show final values before printing
    document.querySelectorAll('.counter').forEach((counter) => {
      const target = parseInt(counter.getAttribute('data-target'), 10);
      if (!isNaN(target)) {
        counter.textContent = target >= 1000 ? target.toLocaleString('es-ES') : String(target);
      }
    });
    window.print();
  });

  // =========================================================================
  // 9. Neural Network Particle Canvas (Hero Background)
  // =========================================================================
  const canvas = document.getElementById('neuralCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: null, y: null };

    function resize() {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      const count = Math.min(68, Math.max(28, Math.floor((width * height) / 19000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 1.1
      }));
    }

    window.addEventListener('resize', resize);
    canvas.parentElement?.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.parentElement?.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const maxDist = 135;
      const isLight = currentTheme === 'light';
      const dotColor = isLight ? 'rgba(79, 70, 229, 0.55)' : 'rgba(34, 211, 238, 0.65)';

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        if (mouse.x !== null) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 160 && dist > 1) {
            n.x += (dx / dist) * 0.25;
            n.y += (dy / dist) * 0.25;
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < maxDist) {
            const alpha = (1 - d / maxDist) * (isLight ? 0.22 : 0.26);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = isLight
              ? `rgba(79, 70, 229, ${alpha})`
              : `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    }

    resize();
    draw();
  }
})();
