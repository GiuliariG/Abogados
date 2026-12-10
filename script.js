/**
 * GIULIARI'S ROOF — Interactive Controls
 * 1. Service Tabs
 * 2. Before / After Slider
 * 3. "Reservar" Booking Modal (Date & Time)
 */

document.addEventListener('DOMContentLoaded', () => {
  // 0. React Bits: SplitText (letter-by-letter hero headline)
  const splitEl = document.querySelector('[data-split-text]');
  if (splitEl) {
    const text = splitEl.textContent.trim();
    splitEl.textContent = '';
    let charIndex = 0;
    text.split(' ').forEach((word, wIdx, words) => {
      const wordSpan = document.createElement('span');
      wordSpan.style.display = 'inline-block';
      wordSpan.style.whiteSpace = 'nowrap';
      for (const ch of word) {
        const span = document.createElement('span');
        span.className = 'split-char';
        span.textContent = ch;
        span.style.animationDelay = `${charIndex * 24}ms`;
        wordSpan.appendChild(span);
        charIndex++;
      }
      splitEl.appendChild(wordSpan);
      if (wIdx < words.length - 1) {
        splitEl.appendChild(document.createTextNode(' '));
      }
    });
  }

  // 0b. React Bits: Subtle Animated Dot/Grid Background
  const bgCanvas = document.getElementById('reactbits-bg');
  if (bgCanvas) {
    const ctx = bgCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let tick = 0;

    const resize = () => {
      width = bgCanvas.width = bgCanvas.offsetWidth;
      height = bgCanvas.height = bgCanvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const gap = 36;
      tick += 0.015;
      for (let x = gap / 2; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          const wave = Math.sin(tick + x * 0.012 + y * 0.012);
          const radius = 1.4 + wave * 0.6;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(0.8, radius), 0, Math.PI * 2);
          ctx.fillStyle = wave > 0.5 ? 'rgba(8, 145, 178, 0.16)' : 'rgba(11, 59, 96, 0.08)';
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    draw();
  }

  // 0c. Entradas al scroll (IntersectionObserver). El contenido es visible por defecto;
  //     solo se oculta bajo html.js y reaparece al entrar en pantalla.
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    Array.from(group.children).forEach((child, i) => {
      child.style.setProperty('--d', `${Math.min(i * 80, 400)}ms`);
    });
  });
  const revealEls = document.querySelectorAll('[data-reveal], [data-stagger] > *');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target._revealTarget || entry.target;
          target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => {
      // Un elemento con clip-path cerrado no cuenta como visible: se observa su marco.
      if (el.dataset.reveal === 'wipe') {
        el.parentElement._revealTarget = el;
        io.observe(el.parentElement);
      } else {
        io.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  // 0d. Parallax suave. Usa la propiedad CSS `translate` para no chocar con otros transform.
  //     Con data-parallax-clamp la imagen nunca se sale de su marco.
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  if (parallaxEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const clamp = el.hasAttribute('data-parallax-clamp');
        const frame = clamp ? el.parentElement : el;
        const rect = frame.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        let offset = (rect.top + rect.height / 2 - vh / 2) * speed;
        if (clamp) {
          const max = Math.max(0, (el.offsetHeight - frame.offsetHeight) / 2);
          offset = Math.max(-max, Math.min(max, offset));
        }
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });
    window.addEventListener('resize', updateParallax);
    updateParallax();
  }

  // 1. Service Tabs
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');

      tabButtons.forEach((b) => b.setAttribute('aria-selected', 'false'));
      btn.setAttribute('aria-selected', 'true');

      tabPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.id === targetId);
      });
    });
  });

  // 2. Before / After Slider
  const baSlider = document.getElementById('ba-slider');
  const baBeforeWrap = document.getElementById('ba-before-wrap');
  const baHandle = document.getElementById('ba-handle');

  if (baSlider && baBeforeWrap && baHandle) {
    const updateSlider = (val) => {
      baBeforeWrap.style.width = `${val}%`;
      baHandle.style.left = `${val}%`;
    };

    baSlider.addEventListener('input', (e) => {
      updateSlider(e.target.value);
    });
  }

  // 3. Booking Modal ("Reservar")
  const modal = document.getElementById('booking-modal');
  const openBtns = document.querySelectorAll('.open-booking-btn');
  const closeBtn = document.getElementById('close-modal');
  const doneBtn = document.getElementById('done-modal');
  const bookingForm = document.getElementById('booking-form');
  const bookingSuccess = document.getElementById('booking-success');
  const bookingSummary = document.getElementById('booking-summary');
  const serviceSelect = document.getElementById('service-select');
  const dateInput = document.getElementById('booking-date');

  // Set minimum date to today
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
    dateInput.value = today;
  }

  const openModal = (serviceName) => {
    if (serviceName && serviceSelect) {
      const match = Array.from(serviceSelect.options).find(
        (opt) => opt.value.toLowerCase() === serviceName.toLowerCase()
      );
      if (match) serviceSelect.value = match.value;
    }
    bookingForm.style.display = 'block';
    bookingSuccess.style.display = 'none';
    modal.classList.add('open');
  };

  const closeModal = () => {
    modal.classList.remove('open');
  };

  openBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.service || '');
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  doneBtn?.addEventListener('click', closeModal);

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) {
      closeModal();
    }
  });

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const service = serviceSelect.value;
    const date = dateInput.value;
    const time = document.getElementById('booking-time').value;
    const name = document.getElementById('client-name').value;

    bookingSummary.textContent = `${name}, tu cita para "${service}" quedó registrada el ${date} a las ${time}. Te contactaremos pronto para confirmar.`;
    bookingForm.style.display = 'none';
    bookingSuccess.style.display = 'block';
    bookingForm.reset();
  });
});
