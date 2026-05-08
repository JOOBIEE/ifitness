/* ============================================
   i-FITNESS NG — MAIN.JS
   1. Sticky nav shrink + active link highlight
   2. Mobile menu toggle
   3. Scroll-triggered section reveals
   4. Animated number counters (proof bar)
   5. Form validation + submission feedback
   6. Gallery lightbox
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {


  /* ==========================================
     1. STICKY NAV — shrink on scroll +
        highlight active section link
     ========================================== */

  const header = document.querySelector('header');
  const navLinks = document.querySelectorAll('nav ul li a');

  // Shrink header background on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      header.classList.add('nav-scrolled');
    } else {
      header.classList.remove('nav-scrolled');
    }
  }, { passive: true });

  // Highlight nav link for the section currently in view
  const sections = document.querySelectorAll('section[id]');

  const highlightActiveNav = () => {
    const scrollPos = window.scrollY + 120; // offset for fixed header

    sections.forEach(section => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');
      const link   = document.querySelector(`nav ul li a[href="#${id}"]`);

      if (link) {
        if (scrollPos >= top && scrollPos < bottom) {
          navLinks.forEach(l => l.classList.remove('nav-active'));
          link.classList.add('nav-active');
        }
      }
    });
  };

  window.addEventListener('scroll', highlightActiveNav, { passive: true });
  highlightActiveNav(); // run once on load


  /* ==========================================
     2. MOBILE MENU TOGGLE
        Injects a hamburger button into nav,
        toggles an open class on the <ul>
     ========================================== */

  const nav     = document.querySelector('nav');
  const navList = document.querySelector('nav ul');

  // Create hamburger button
  const hamburger = document.createElement('button');
  hamburger.classList.add('hamburger');
  hamburger.setAttribute('aria-label', 'Toggle navigation');
  hamburger.innerHTML = `
    <span></span>
    <span></span>
    <span></span>
  `;

  // Insert hamburger before the nav-cta button
  const navCta = document.querySelector('.nav-cta');
  nav.insertBefore(hamburger, navCta);

  hamburger.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('nav-open');
    hamburger.classList.toggle('hamburger-open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close menu when a link is clicked
  navList.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navList.classList.remove('nav-open');
      hamburger.classList.remove('hamburger-open');
      hamburger.setAttribute('aria-expanded', false);
    });
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) {
      navList.classList.remove('nav-open');
      hamburger.classList.remove('hamburger-open');
    }
  });


  /* ==========================================
     3. SCROLL-TRIGGERED SECTION REVEALS
        Uses IntersectionObserver to add
        .visible class to animate elements in
     ========================================== */

  const revealTargets = document.querySelectorAll(
    '.why-card, .branch-card, .plan-card, .gallery-item, .testimonial-card, .section-header, .hero-content, .hero-image'
  );

  // Add base hidden state via JS (not CSS) so non-JS users see content
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger siblings within the same parent grid
    const siblings = el.parentElement.querySelectorAll('.reveal');
    const index = Array.from(siblings).indexOf(el);
    el.style.transitionDelay = `${index * 80}ms`;
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // fire once
      }
    });
  }, {
    threshold: 0.12
  });

  revealTargets.forEach(el => revealObserver.observe(el));


  /* ==========================================
     4. ANIMATED NUMBER COUNTERS
        Counts up the proof-bar numbers
        when the section scrolls into view
     ========================================== */

  const proofNumbers = document.querySelectorAll('.proof-number');

  // Parse the raw number out of strings like "63,400+" or "#1"
  const parseNumber = (str) => {
    const cleaned = str.replace(/[^0-9]/g, '');
    return cleaned ? parseInt(cleaned, 10) : null;
  };

  const formatNumber = (num, original) => {
    // Preserve prefix symbols like #
    const prefix  = original.startsWith('#') ? '#' : '';
    const suffix  = original.includes('+') ? '+' : '';
    const hasComma = original.includes(',');

    const formatted = hasComma
      ? num.toLocaleString('en-US')
      : num.toString();

    return `${prefix}${formatted}${suffix}`;
  };

  const animateCounter = (el) => {
    const original = el.textContent.trim();
    const target   = parseNumber(original);

    if (!target) return; // skip "#1" and non-numeric

    const duration = 1800; // ms
    const start    = performance.now();

    const step = (timestamp) => {
      const elapsed  = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = Math.floor(eased * target);

      el.textContent = formatNumber(current, original);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = original; // snap to exact original string
      }
    };

    requestAnimationFrame(step);
  };

  const proofBar = document.querySelector('#proof-bar');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        proofNumbers.forEach(animateCounter);
        counterObserver.unobserve(entry.target); // fire once
      }
    });
  }, { threshold: 0.5 });

  if (proofBar) counterObserver.observe(proofBar);


  /* ==========================================
     5. FORM VALIDATION + SUBMISSION FEEDBACK
        Validates name, phone, branch select.
        Shows inline errors and a success state.
     ========================================== */

  const form = document.querySelector('.cta-form');

  if (form) {
    const nameInput   = form.querySelector('input[type="text"]');
    const phoneInput  = form.querySelector('input[type="tel"]');
    const branchSelect = form.querySelector('select');
    const submitBtn   = form.querySelector('button[type="submit"]');

    // Create error message helper
    const createError = (input, message) => {
      // Remove any existing error for this field
      clearError(input);

      const err = document.createElement('span');
      err.classList.add('form-error');
      err.textContent = message;
      input.classList.add('input-error');
      input.after(err);
    };

    const clearError = (input) => {
      input.classList.remove('input-error');
      const existing = input.nextElementSibling;
      if (existing && existing.classList.contains('form-error')) {
        existing.remove();
      }
    };

    // Live clear errors on input
    [nameInput, phoneInput, branchSelect].forEach(field => {
      field.addEventListener('input', () => clearError(field));
      field.addEventListener('change', () => clearError(field));
    });

    const validatePhone = (val) => {
      // Accept Nigerian formats: 08xx, 07xx, +234xx, 234xx
      const cleaned = val.replace(/\s+/g, '');
      return /^(\+?234|0)[789]\d{9}$/.test(cleaned);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let valid = true;

      // Name validation
      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        createError(nameInput, 'Please enter your full name.');
        valid = false;
      }

      // Phone validation
      if (!validatePhone(phoneInput.value.trim())) {
        createError(phoneInput, 'Enter a valid Nigerian phone number (e.g. 08012345678).');
        valid = false;
      }

      // Branch validation
      if (!branchSelect.value) {
        createError(branchSelect, 'Please select a branch.');
        valid = false;
      }

      if (!valid) return;

      // Simulate submission
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      setTimeout(() => {
        // Replace form with success message
        const success = document.createElement('div');
        success.classList.add('form-success');
        success.innerHTML = `
          <p class="success-icon">✓</p>
          <p class="success-title">You're on the list!</p>
          <p class="success-body">We'll be in touch within 24 hours. In the meantime, follow us on Instagram <a href="https://instagram.com/ifitnessng" target="_blank">@ifitnessng</a>.</p>
        `;
        form.replaceWith(success);
      }, 1200);
    });
  }


  /* ==========================================
     6. GALLERY LIGHTBOX
        Click any gallery image to open
        a full-screen overlay with the image.
        Close with X button, Escape key,
        or clicking outside the image.
     ========================================== */

  const galleryItems = document.querySelectorAll('.gallery-item img');

  // Build lightbox overlay once
  const lightbox = document.createElement('div');
  lightbox.classList.add('lightbox');
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Image viewer');
  lightbox.innerHTML = `
    <div class="lightbox-backdrop"></div>
    <div class="lightbox-inner">
      <button class="lightbox-close" aria-label="Close">&times;</button>
      <img class="lightbox-img" src="" alt="" />
    </div>
  `;
  document.body.appendChild(lightbox);

  const lightboxImg      = lightbox.querySelector('.lightbox-img');
  const lightboxClose    = lightbox.querySelector('.lightbox-close');
  const lightboxBackdrop = lightbox.querySelector('.lightbox-backdrop');

  const openLightbox = (src, alt) => {
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightbox.classList.add('lightbox-open');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('lightbox-open');
    document.body.style.overflow = '';
    lightboxImg.src = '';
  };

  galleryItems.forEach(img => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => openLightbox(img.src, img.alt));
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('lightbox-open')) {
      closeLightbox();
    }
  });




  /* ==========================================
     8. PAGE LOADER
        Hides after 1.5s then fades out.
     ========================================== */

  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('loader-hidden');
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    }, 1500);
  }


  /* ==========================================
     9. STICKY CTA BAR
        Appears once user scrolls past hero.
        Dismissed for the session via X button.
     ========================================== */

  const stickyCta      = document.getElementById('sticky-cta');
  const stickyClose    = document.querySelector('.sticky-cta-close');
  const heroSection    = document.getElementById('hero');
  let   stickyDismissed = false;

  if (stickyCta && heroSection) {
    const stickyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!stickyDismissed) {
          if (!entry.isIntersecting) {
            stickyCta.classList.add('sticky-visible');
            stickyCta.removeAttribute('aria-hidden');
          } else {
            stickyCta.classList.remove('sticky-visible');
            stickyCta.setAttribute('aria-hidden', 'true');
          }
        }
      });
    }, { threshold: 0.1 });

    stickyObserver.observe(heroSection);
  }

  if (stickyClose) {
    stickyClose.addEventListener('click', () => {
      stickyDismissed = true;
      stickyCta.classList.remove('sticky-visible');
      stickyCta.setAttribute('aria-hidden', 'true');
    });
  }


  /* ==========================================
     10. BRANCH OPEN / CLOSED STATUS
         Reads hours from data attributes,
         checks current Lagos time (WAT UTC+1),
         renders a live green/grey indicator.
     ========================================== */

  document.querySelectorAll('.branch-status').forEach(el => {
    const openHour  = parseInt(el.dataset.openHour, 10);
    const closeHour = parseInt(el.dataset.closeHour, 10);

    const lagosTime  = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Lagos' }));
    const watHour    = lagosTime.getHours();
    const isSunday   = lagosTime.getDay() === 0;

    const effectiveOpen  = isSunday ? 7  : openHour;
    const effectiveClose = isSunday ? 18 : closeHour;

    const isOpen = watHour >= effectiveOpen && watHour < effectiveClose;
    el.classList.add(isOpen ? 'is-open' : 'is-closed');
    el.textContent = isOpen ? 'Open Now' : 'Closed';
  });


  /* ==========================================
     7. HERO SLIDESHOW
        Auto-advances every 12 seconds.
        Dot indicators sync with current slide.
        Clicking a dot jumps to that slide and
        resets the timer so it doesn't clash.
        Pauses on hover so users can look.
     ========================================== */

  const slides    = document.querySelectorAll('.hero-slide');
  const dots      = document.querySelectorAll('.slide-dot');
  let currentSlide = 0;
  let slideshowTimer = null;
  const SLIDE_INTERVAL = 12000; // 12 seconds

  const goToSlide = (index) => {
    // Remove active from current
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');

    // Set new index (wrap around)
    currentSlide = (index + slides.length) % slides.length;

    // Activate new slide
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
  };

  const nextSlide = () => goToSlide(currentSlide + 1);

  const startTimer = () => {
    clearInterval(slideshowTimer);
    slideshowTimer = setInterval(nextSlide, SLIDE_INTERVAL);
  };

  // Dot click — jump to that slide and reset timer
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goToSlide(i);
      startTimer();
    });
  });

  // Pause on hover, resume on mouse leave
  const slideshow = document.querySelector('.hero-slideshow');
  if (slideshow) {
    slideshow.addEventListener('mouseenter', () => clearInterval(slideshowTimer));
    slideshow.addEventListener('mouseleave', startTimer);
  }

  // Kick it off
  startTimer();


}); // end DOMContentLoaded