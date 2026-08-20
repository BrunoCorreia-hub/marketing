/* ---------- WhatsApp (função centralizada) ---------- */
const WHATS_NUMBER = '5511999999999'; // Altere para o número real da empresa

function buildWhatsLink(message){
  const msg = message || 'Olá! Gostaria de solicitar um orçamento.';
  return 'https://wa.me/' + WHATS_NUMBER + '?text=' + encodeURIComponent(msg);
}

// Aplica o link a todos os elementos com a classe .js-whats
document.querySelectorAll('.js-whats').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    window.open(buildWhatsLink(el.dataset.msg), '_blank');
  });
});

/* ---------- Header: mudança de fundo ao rolar ---------- */
const header = document.getElementById('header');
function onScrollHeader(){
  header.classList.toggle('scrolled', window.scrollY > 60);
}
window.addEventListener('scroll', onScrollHeader, { passive:true });
onScrollHeader();

/* ---------- Menu mobile ---------- */
const hamburger = document.getElementById('hamburger');
const nav = document.getElementById('nav');
const navOverlay = document.getElementById('navOverlay');

function toggleMenu(force){
  const open = typeof force === 'boolean' ? force : !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  hamburger.classList.toggle('open', open);
  navOverlay.classList.toggle('show', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
hamburger.addEventListener('click', () => toggleMenu());
navOverlay.addEventListener('click', () => toggleMenu(false));
nav.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => toggleMenu(false));
});

/* ---------- Link ativo conforme a seção visível ---------- */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
window.addEventListener('scroll', () => {
  const pos = window.scrollY + 140;
  sections.forEach(sec => {
    if(pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight){
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + sec.id));
    }
  });
}, { passive:true });

/* ---------- Scroll Reveal (IntersectionObserver) ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => revealObserver.observe(el));

/* ---------- Filtros do Portfólio ---------- */
const filterBtns = document.querySelectorAll('.filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    portfolioItems.forEach(item => {
      const show = filter === 'all' || item.dataset.cat === filter;
      if(show){
        item.classList.remove('hide');
        // pequena animação de entrada
        item.style.animation = 'none';
        void item.offsetWidth; // reflow
        item.style.animation = 'portfolioIn .5s ease forwards';
      } else {
        item.classList.add('hide');
      }
    });
  });
});

// Keyframe do filtro adicionado via JS para manter o CSS limpo
const styleSheet = document.createElement('style');
styleSheet.textContent = '@keyframes portfolioIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}';
document.head.appendChild(styleSheet);

/* ---------- FAQ (acordeão) ---------- */
document.querySelectorAll('.faq-item').forEach(item => {
  const q = item.querySelector('.faq-q');
  const a = item.querySelector('.faq-a');
  const icon = item.querySelector('.faq-icon i');

  q.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');

    // Fecha todos os outros
    document.querySelectorAll('.faq-item.open').forEach(other => {
      if(other !== item){
        other.classList.remove('open');
        other.querySelector('.faq-a').style.maxHeight = null;
        other.querySelector('.faq-icon i').className = 'fa-solid fa-plus';
      }
    });

    if(isOpen){
      item.classList.remove('open');
      a.style.maxHeight = null;
      icon.className = 'fa-solid fa-plus';
    } else {
      item.classList.add('open');
      a.style.maxHeight = a.scrollHeight + 'px';
      icon.className = 'fa-solid fa-minus';
    }
  });
});

/* ---------- Formulário → WhatsApp ---------- */
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const nome = document.getElementById('fNome').value.trim();
  const whats = document.getElementById('fWhats').value.trim();
  const servico = document.getElementById('fServico').value;
  const msg = document.getElementById('fMsg').value.trim();

  let texto = 'Olá! Gostaria de solicitar um orçamento.\n\n';
  texto += '*Nome:* ' + nome + '\n';
  texto += '*WhatsApp:* ' + whats + '\n';
  texto += '*Serviço de interesse:* ' + servico;
  if(msg) texto += '\n*Mensagem:* ' + msg;

  window.open(buildWhatsLink(texto), '_blank');
});

/* ---------- Rolagem suave com compensação do header fixo ---------- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e){
    const targetId = this.getAttribute('href');
    if(targetId.length > 1){
      const target = document.querySelector(targetId);
      if(target){
        e.preventDefault();
        const offset = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }
    }
  });
});