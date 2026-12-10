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

  // 0c. Smooth Scroll Parallax
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (parallaxEls.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let ticking = false;
    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        const rect = el.getBoundingClientRect();
        const offset = (rect.top + rect.height / 2 - vh / 2) * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });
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
