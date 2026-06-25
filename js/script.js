/* =========================================================
   BemNat Artes — interações do site
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ----- Ano dinâmico no rodapé ----- */
  const anoEl = document.getElementById('ano-atual');
  if (anoEl) anoEl.textContent = new Date().getFullYear();

  /* ----- Menu mobile ----- */
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const aberto = mainNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', aberto);
      navToggle.setAttribute('aria-expanded', String(aberto));
      navToggle.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    });
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ----- Header: sombra ao rolar ----- */
  const header = document.querySelector('.site-header');
  const onScrollHeader = () => {
    header.style.boxShadow = window.scrollY > 12 ? '0 8px 24px -16px rgba(27,26,23,.3)' : 'none';
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ----- Revelar elementos ao rolar ----- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ----- Filtros do portfólio ----- */
  const filterChips = document.querySelectorAll('.filter-chip');
  const galleryItems = document.querySelectorAll('.gallery-item');
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => { c.classList.remove('is-active'); c.setAttribute('aria-selected', 'false'); });
      chip.classList.add('is-active');
      chip.setAttribute('aria-selected', 'true');

      const filtro = chip.dataset.filter;
      galleryItems.forEach(item => {
        const mostrar = filtro === 'todos' || item.dataset.categoria === filtro;
        item.classList.toggle('is-hidden', !mostrar);
      });
    });
  });

  /* ----- Lightbox (galeria ampliada) ----- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const galleryTriggers = Array.from(document.querySelectorAll('.gallery-trigger'));
  let indiceAtual = 0;
  let elementoAnterior = null;

  function abrirLightbox(indice) {
    const visiveis = galleryTriggers.filter(t => !t.closest('.gallery-item').classList.contains('is-hidden'));
    const trigger = galleryTriggers[indice];
    if (!trigger) return;
    indiceAtual = indice;
    const img = trigger.querySelector('img');
    const titulo = trigger.querySelector('.gallery-title')?.textContent || '';
    const categoria = trigger.querySelector('.gallery-cat')?.textContent || '';
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = `${titulo} — ${categoria}`;
    elementoAnterior = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function fecharLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (elementoAnterior) elementoAnterior.focus();
  }

  function navegarLightbox(direcao) {
    const total = galleryTriggers.length;
    let proximo = indiceAtual;
    let tentativas = 0;
    do {
      proximo = (proximo + direcao + total) % total;
      tentativas++;
    } while (galleryTriggers[proximo].closest('.gallery-item').classList.contains('is-hidden') && tentativas <= total);
    abrirLightbox(proximo);
  }

  galleryTriggers.forEach((trigger, indice) => {
    trigger.addEventListener('click', () => abrirLightbox(indice));
  });
  lightboxClose.addEventListener('click', fecharLightbox);
  lightboxPrev.addEventListener('click', () => navegarLightbox(-1));
  lightboxNext.addEventListener('click', () => navegarLightbox(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) fecharLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') fecharLightbox();
    if (e.key === 'ArrowLeft') navegarLightbox(-1);
    if (e.key === 'ArrowRight') navegarLightbox(1);
  });

  /* ----- Carrossel de depoimentos ----- */
  const track = document.getElementById('carousel-track');
  const dotsWrap = document.getElementById('carousel-dots');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const slides = track ? Array.from(track.children) : [];
  let slideAtual = 0;
  let autoplayId = null;

  if (track && slides.length) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Ir para depoimento ${i + 1}`);
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => irParaSlide(i, true));
      dotsWrap.appendChild(dot);
    });

    function irParaSlide(indice, manual) {
      slideAtual = (indice + slides.length) % slides.length;
      track.scrollTo({ left: slides[slideAtual].offsetLeft - track.offsetLeft, behavior: 'smooth' });
      dotsWrap.querySelectorAll('button').forEach((d, i) => d.classList.toggle('is-active', i === slideAtual));
      if (manual) reiniciarAutoplay();
    }

    function autoplay() { irParaSlide(slideAtual + 1, false); }
    function reiniciarAutoplay() {
      clearInterval(autoplayId);
      autoplayId = setInterval(autoplay, 6000);
    }

    prevBtn.addEventListener('click', () => irParaSlide(slideAtual - 1, true));
    nextBtn.addEventListener('click', () => irParaSlide(slideAtual + 1, true));
    track.addEventListener('mouseenter', () => clearInterval(autoplayId));
    track.addEventListener('mouseleave', reiniciarAutoplay);
    reiniciarAutoplay();
  }

  /* ----- Formulário de contato -> WhatsApp ----- */
  const form = document.getElementById('contact-form');
  const formNote = document.getElementById('form-note');
  const whatsappLink = document.getElementById('whatsapp-link');
  const numeroWhatsApp = '5521995161463'; // substituir pelo número real, somente dígitos com DDI+DDD

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = form.nome.value.trim();
      const email = form.email.value.trim();
      const telefone = form.telefone.value.trim();
      const mensagem = form.mensagem.value.trim();

      if (!nome || !email || !mensagem) {
        formNote.textContent = 'Por favor, preencha nome, e-mail e mensagem.';
        formNote.classList.add('is-error');
        return;
      }

      formNote.classList.remove('is-error');
      formNote.textContent = 'Abrindo o WhatsApp com sua mensagem preenchida...';

      const texto = `Olá, BemNat Artes! Meu nome é ${nome}.%0A` +
        `E-mail: ${email}%0A` +
        (telefone ? `Telefone: ${telefone}%0A` : '') +
        `Mensagem: ${mensagem}`;

      window.open(`https://wa.me/${numeroWhatsApp}?text=${texto}`, '_blank', 'noopener');
      form.reset();
    });
  }
  if (whatsappLink) whatsappLink.href = `https://wa.me/${numeroWhatsApp}`;

});
