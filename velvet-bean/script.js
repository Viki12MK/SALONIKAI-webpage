/* ============================================================
   VELVET BEAN — Coffee Shop Landing Page
   JavaScript: Loader, Navbar, Dark Mode, Scroll Animations,
               Slider, Countdown, Lightbox, Counters, Ripple
   ============================================================ */

(function () {
  'use strict';

  /* ---------- LOADING SCREEN ---------- */
  const loader = document.getElementById('loader');

  window.addEventListener('load', function () {
    setTimeout(function () {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
      initScrollAnimations();
    }, 1200);
  });

  document.body.style.overflow = 'hidden';

  /* ---------- CURRENT YEAR ---------- */
  var yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- NAVBAR SCROLL BEHAVIOR ---------- */
  var navbar = document.getElementById('navbar');
  var scrollTop = document.getElementById('scrollTop');
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.navbar__link');

  function onScroll() {
    var sy = window.scrollY;

    /* Sticky navbar background */
    if (sy > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    /* Scroll-to-top button */
    if (sy > 600) {
      scrollTop.classList.add('visible');
    } else {
      scrollTop.classList.remove('visible');
    }

    /* Active nav link highlight */
    var current = '';
    sections.forEach(function (sec) {
      var top = sec.offsetTop - 120;
      if (sy >= top) current = sec.getAttribute('id');
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Scroll to top */
  scrollTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- HAMBURGER MENU ---------- */
  var hamburger = document.getElementById('hamburger');
  var navMenu = document.getElementById('navMenu');
  var overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  function toggleMenu() {
    var isOpen = navMenu.classList.toggle('open');
    hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    overlay.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  hamburger.addEventListener('click', toggleMenu);
  overlay.addEventListener('click', toggleMenu);

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (navMenu.classList.contains('open')) toggleMenu();
    });
  });

  /* ---------- DARK MODE ---------- */
  var darkToggle = document.getElementById('darkToggle');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  function setTheme(dark) {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    try { localStorage.setItem('vb-theme', dark ? 'dark' : 'light'); } catch (e) {}
  }

  /* Restore saved preference or follow system */
  var saved;
  try { saved = localStorage.getItem('vb-theme'); } catch (e) {}
  if (saved) {
    setTheme(saved === 'dark');
  } else {
    setTheme(prefersDark.matches);
  }

  darkToggle.addEventListener('click', function () {
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    setTheme(!isDark);
  });

  prefersDark.addEventListener('change', function (e) {
    var saved2;
    try { saved2 = localStorage.getItem('vb-theme'); } catch (err) {}
    if (!saved2) setTheme(e.matches);
  });

  /* ---------- SCROLL ANIMATIONS ---------- */
  function initScrollAnimations() {
    var animEls = document.querySelectorAll('[data-animate]');

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
            setTimeout(function () {
              entry.target.classList.add('animated');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

      animEls.forEach(function (el) { observer.observe(el); });
    } else {
      /* Fallback: show everything */
      animEls.forEach(function (el) { el.classList.add('animated'); });
    }
  }

  /* ---------- ANIMATED COUNTERS ---------- */
  function animateCounters() {
    var counters = document.querySelectorAll('[data-count]');

    if ('IntersectionObserver' in window) {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var target = parseInt(el.getAttribute('data-count'), 10);
            var duration = 2000;
            var start = 0;
            var startTime = null;

            function step(timestamp) {
              if (!startTime) startTime = timestamp;
              var progress = Math.min((timestamp - startTime) / duration, 1);
              /* Ease out cubic */
              var eased = 1 - Math.pow(1 - progress, 3);
              el.textContent = Math.floor(eased * target);
              if (progress < 1) {
                requestAnimationFrame(step);
              } else {
                el.textContent = target;
              }
            }

            requestAnimationFrame(step);
            counterObserver.unobserve(el);
          }
        });
      }, { threshold: 0.5 });

      counters.forEach(function (c) { counterObserver.observe(c); });
    }
  }

  animateCounters();

  /* ---------- TESTIMONIAL SLIDER ---------- */
  var track = document.getElementById('reviewsTrack');
  var dotsContainer = document.getElementById('reviewsDots');
  var prevBtn = document.querySelector('.reviews__btn--prev');
  var nextBtn = document.querySelector('.reviews__btn--next');
  var cards = track ? track.children : [];
  var slideIndex = 0;
  var autoSlideInterval;

  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    for (var i = 0; i < cards.length; i++) {
      var dot = document.createElement('button');
      dot.className = 'reviews__dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Go to review ' + (i + 1));
      dot.dataset.index = i;
      dotsContainer.appendChild(dot);
    }
  }

  function goToSlide(idx) {
    if (!track) return;
    slideIndex = ((idx % cards.length) + cards.length) % cards.length;
    track.style.transform = 'translateX(-' + (slideIndex * 100) + '%)';
    var dots = dotsContainer.querySelectorAll('.reviews__dot');
    dots.forEach(function (d, i) {
      d.classList.toggle('active', i === slideIndex);
    });
  }

  function startAutoSlide() {
    stopAutoSlide();
    autoSlideInterval = setInterval(function () {
      goToSlide(slideIndex + 1);
    }, 5000);
  }

  function stopAutoSlide() {
    clearInterval(autoSlideInterval);
  }

  buildDots();

  if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(slideIndex - 1); startAutoSlide(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(slideIndex + 1); startAutoSlide(); });
  if (dotsContainer) {
    dotsContainer.addEventListener('click', function (e) {
      var dot = e.target.closest('.reviews__dot');
      if (dot) {
        goToSlide(parseInt(dot.dataset.index, 10));
        startAutoSlide();
      }
    });
  }

  startAutoSlide();

  /* Touch / swipe support for slider */
  var touchStartX = 0;
  var touchEndX = 0;

  if (track) {
    track.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', function (e) {
      touchEndX = e.changedTouches[0].screenX;
      var diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goToSlide(slideIndex + 1);
        else goToSlide(slideIndex - 1);
        startAutoSlide();
      }
    }, { passive: true });
  }

  /* ---------- COUNTDOWN TIMER ---------- */
  function initCountdown() {
    var endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);
    endDate.setHours(23, 59, 59, 0);

    var daysEl = document.getElementById('countDays');
    var hoursEl = document.getElementById('countHours');
    var minutesEl = document.getElementById('countMinutes');
    var secondsEl = document.getElementById('countSeconds');

    if (!daysEl) return;

    function update() {
      var now = new Date().getTime();
      var diff = endDate.getTime() - now;

      if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        return;
      }

      var d = Math.floor(diff / (1000 * 60 * 60 * 24));
      var h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      var m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      var s = Math.floor((diff % (1000 * 60)) / 1000);

      daysEl.textContent = String(d).padStart(2, '0');
      hoursEl.textContent = String(h).padStart(2, '0');
      minutesEl.textContent = String(m).padStart(2, '0');
      secondsEl.textContent = String(s).padStart(2, '0');
    }

    update();
    setInterval(update, 1000);
  }

  initCountdown();

  /* ---------- GALLERY LIGHTBOX ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxContent = lightbox ? lightbox.querySelector('.lightbox__content') : null;
  var lightboxCaption = lightbox ? lightbox.querySelector('.lightbox__caption') : null;
  var lightboxClose = lightbox ? lightbox.querySelector('.lightbox__close') : null;
  var galleryItems = document.querySelectorAll('.gallery__item');

  function openLightbox(item) {
    if (!lightbox) return;
    var svg = item.querySelector('svg');
    var caption = item.getAttribute('data-caption') || '';
    lightboxContent.innerHTML = '';
    if (svg) lightboxContent.appendChild(svg.cloneNode(true));
    lightboxCaption.textContent = caption;
    lightbox.removeAttribute('hidden');
    /* Force reflow for transition */
    void lightbox.offsetWidth;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    setTimeout(function () {
      lightbox.setAttribute('hidden', '');
      document.body.style.overflow = '';
    }, 300);
  }

  galleryItems.forEach(function (item) {
    item.addEventListener('click', function () { openLightbox(item); });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') openLightbox(item);
    });
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  /* ---------- BUTTON RIPPLE EFFECT ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn');
    if (!btn) return;
    var rect = btn.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * 100;
    var y = ((e.clientY - rect.top) / rect.height) * 100;
    btn.style.setProperty('--ripple-x', x + '%');
    btn.style.setProperty('--ripple-y', y + '%');
    btn.classList.remove('ripple');
    void btn.offsetWidth;
    btn.classList.add('ripple');
    setTimeout(function () { btn.classList.remove('ripple'); }, 600);
  });

  /* ---------- NEWSLETTER & CONTACT FORM FEEDBACK ---------- */
  var newsletterForm = document.querySelector('.newsletter__form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = newsletterForm.querySelector('.newsletter__input');
      var originalBtn = newsletterForm.querySelector('.newsletter__btn');
      if (input && input.value) {
        originalBtn.textContent = 'Subscribed!';
        originalBtn.style.background = 'var(--color-forest)';
        input.value = '';
        setTimeout(function () {
          originalBtn.textContent = 'Subscribe';
          originalBtn.style.background = '';
        }, 3000);
      }
    });
  }

  var contactForm = document.querySelector('.contact__form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = contactForm.querySelector('.contact__submit');
      submitBtn.textContent = 'Message Sent!';
      submitBtn.style.background = 'var(--color-forest)';
      contactForm.reset();
      setTimeout(function () {
        submitBtn.textContent = 'Send Message';
        submitBtn.style.background = '';
      }, 3000);
    });
  }

  /* ---------- SMOOTH SCROLL (polyfill for older browsers) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (id === '#') return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        var offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-height') || '80', 10);
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

})();
