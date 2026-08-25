/* =========================================================
   AURUM — Studio Criativo
   js/script.js  (JavaScript puro, sem dependências)
   ========================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. CONFIGURAÇÃO CENTRAL DE CONTATO
     Altere apenas estes valores para atualizar todo o site.
     --------------------------------------------------------- */
  const CONFIG = {
    whatsappNumber: '5511999999999',                 // DDI + DDD + número
    whatsappMessage: 'Olá! Visitei o site e gostaria de solicitar um orçamento para um projeto.',
    instagram: 'https://instagram.com/aurum.studio',
    instagramHandle: '@aurum.studio',
    email: 'contato@aurumstudio.com.br'
  };

  /** Gera o link de WhatsApp com a mensagem desejada. */
  function waLink(message) {
    const text = encodeURIComponent(message || CONFIG.whatsappMessage);
    return 'https://wa.me/' + CONFIG.whatsappNumber + '?text=' + text;
  }
  window.aurumWhatsApp = waLink; // disponível globalmente

  /** Aplica os links em todos os elementos marcados com [data-wa] */
  function bindWhatsAppLinks() {
    document.querySelectorAll('[data-wa]').forEach(function (el) {
      const custom = el.getAttribute('data-wa-msg');
      el.href = waLink(custom);
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    });
  }

  /* ---------------------------------------------------------
     2. HEADER — mudança de estado na rolagem
     --------------------------------------------------------- */
  function initHeader() {
    const header = document.querySelector('.header');
    if (!header) return;
    const onScroll = () => {
      const stuck = window.scrollY > 40;
      header.classList.toggle('is-scrolled', stuck);
      document.body.classList.toggle('nav-stuck', stuck);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------
     3. MENU MOBILE
     --------------------------------------------------------- */
  function initMobileMenu() {
    const burger = document.querySelector('.burger');
    const menu = document.querySelector('.mobile-menu');
    if (!burger || !menu) return;

    const toggle = (force) => {
      const open = typeof force === 'boolean' ? force : !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', open);
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    burger.addEventListener('click', () => toggle());
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggle(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 992) toggle(false); });
  }

  /* ---------------------------------------------------------
     4. SCROLL REVEAL (Intersection Observer)
     --------------------------------------------------------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-zoom');
    if (!('IntersectionObserver' in window)) {
      items.forEach(i => i.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('is-visible'), delay);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    items.forEach(i => io.observe(i));
  }

  /* ---------------------------------------------------------
     5. CARROSSEL HORIZONTAL (botões + swipe + drag + progresso)
     --------------------------------------------------------- */
  function initCarousels() {
    document.querySelectorAll('.carousel').forEach(setupCarousel);
  }

  function setupCarousel(root) {
    const viewport = root.querySelector('.carousel__viewport');
    if (!viewport) return;

    /* Os botões podem estar no cabeçalho da seção (fora do .carousel) */
    const scope = root.closest('section') || root;
    const prevBtn = scope.querySelector('[data-car="prev"]');
    const nextBtn = scope.querySelector('[data-car="next"]');
    const bar = root.querySelector('.carousel__progress span');

    const gap = () => parseFloat(getComputedStyle(viewport).columnGap) || 24;
    const slides = () => Array.from(viewport.querySelectorAll('.carousel__slide:not(.is-hidden)'));

    function stepAmount() {
      const list = slides();
      if (!list.length) return viewport.clientWidth * 0.8;
      const card = list[0].getBoundingClientRect().width;
      const perClick = window.innerWidth > 992 ? 2 : 1;
      return (card + gap()) * perClick;
    }

    function update() {
      const max = viewport.scrollWidth - viewport.clientWidth;
      const ratio = viewport.scrollWidth > 0 ? viewport.clientWidth / viewport.scrollWidth : 1;
      const widthPct = Math.max(Math.min(ratio * 100, 100), 8);
      if (bar) {
        bar.style.width = widthPct + '%';
        const p = max > 0 ? viewport.scrollLeft / max : 0;
        bar.style.left = (p * (100 - widthPct)) + '%';
      }
      if (prevBtn) prevBtn.classList.toggle('is-disabled', viewport.scrollLeft <= 4);
      if (nextBtn) nextBtn.classList.toggle('is-disabled', viewport.scrollLeft >= max - 4);
    }

    function go(dir) {
      viewport.scrollBy({ left: dir * stepAmount(), behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => go(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(1));

    viewport.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    /* Arrastar com o mouse (no touch o scroll nativo já funciona como swipe) */
    let isDown = false, startX = 0, startLeft = 0, moved = 0;

    viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return; // deixa o swipe nativo agir
      isDown = true; moved = 0;
      startX = e.clientX; startLeft = viewport.scrollLeft;
      viewport.classList.add('is-dragging');
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      moved = Math.abs(dx);
      viewport.scrollLeft = startLeft - dx;
    });
    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      viewport.classList.remove('is-dragging');
    };
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointerleave', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    /* Evita abrir link quando o usuário apenas arrastou */
    viewport.addEventListener('click', (e) => {
      if (moved > 8) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    /* Teclado */
    root.setAttribute('tabindex', '-1');
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });

    update();
    root._carUpdate = update;
  }

  function refreshCarousels() {
    document.querySelectorAll('.carousel').forEach(c => c._carUpdate && c._carUpdate());
  }

  /* ---------------------------------------------------------
     6. FILTROS DO PORTFÓLIO
     --------------------------------------------------------- */
  function initFilters() {
    const chips = document.querySelectorAll('.chip[data-filter]');
    if (!chips.length) return;

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        const filter = chip.dataset.filter;
        chips.forEach(c => c.classList.toggle('is-active', c === chip));

        document.querySelectorAll('.work[data-cat]').forEach(card => {
          const show = filter === 'todos' || card.dataset.cat === filter;
          card.parentElement.classList.toggle('is-hidden', !show);
        });

        const vp = document.querySelector('#carousel-portfolio .carousel__viewport');
        if (vp) vp.scrollTo({ left: 0, behavior: 'smooth' });
        setTimeout(refreshCarousels, 60);
      });
    });
  }

  /* ---------------------------------------------------------
     7. CONTADORES ANIMADOS
     --------------------------------------------------------- */
  function initCounters() {
    const els = document.querySelectorAll('[data-count]');
    if (!els.length || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const duration = 1600;
        const start = performance.now();

        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.5 });

    els.forEach(el => io.observe(el));
  }

  /* ---------------------------------------------------------
     8. SCROLLSPY — destaca o link do menu
     --------------------------------------------------------- */
  function initScrollSpy() {
    const links = document.querySelectorAll('.nav a[href^="#"]');
    if (!links.length) return;
    const map = {};
    links.forEach(l => {
      const id = l.getAttribute('href').slice(1);
      const sec = document.getElementById(id);
      if (sec) map[id] = l;
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const link = map[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.remove('is-active'));
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(map).forEach(id => observer.observe(document.getElementById(id)));
  }

  /* ---------------------------------------------------------
     9. PARALLAX SUAVE NA COLAGEM DO HERO
     --------------------------------------------------------- */
  function initHeroParallax() {
    const collage = document.querySelector('.hero__collage');
    if (!collage || window.matchMedia('(max-width: 992px)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const hero = document.querySelector('.hero');
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      collage.style.transform = 'rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg) translateZ(0)';
    });
    hero.addEventListener('mouseleave', () => { collage.style.transform = ''; });
  }

  /* ---------------------------------------------------------
     10. ANO AUTOMÁTICO NO RODAPÉ
     --------------------------------------------------------- */
  function initYear() {
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------
     BOOT
     --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    bindWhatsAppLinks();
    initHeader();
    initMobileMenu();
    initReveal();
    initCarousels();
    initFilters();
    initCounters();
    initScrollSpy();
    initHeroParallax();
    initYear();
  });
})();
