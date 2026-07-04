/* =========================================================
   Lumé Beauty Lounge — Interactions
   Vanilla JS, no dependencies
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Loader ---------- */
  window.addEventListener("load", () => {
    const loader = $("#loader");
    if (loader) setTimeout(() => loader.classList.add("hidden"), 500);
  });

  /* ---------- Current year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky navbar ---------- */
  const navbar = $("#navbar");
  const onScrollNav = () => navbar.classList.toggle("scrolled", window.scrollY > 40);
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = $("#nav-toggle");
  const menu = $("#nav-menu");
  const closeMenu = () => {
    menu.classList.remove("open");
    toggle.classList.remove("active");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.classList.toggle("active", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  $$(".nav__link, .nav__cta-mobile .btn", menu).forEach((link) =>
    link.addEventListener("click", closeMenu)
  );

  /* ---------- Active nav highlighting (scroll spy) ---------- */
  const sections = $$("main section[id]");
  const navLinks = $$(".nav__link");
  const spy = () => {
    const pos = window.scrollY + 120;
    let currentId = sections.length ? sections[0].id : "";
    sections.forEach((sec) => {
      if (pos >= sec.offsetTop) currentId = sec.id;
    });
    navLinks.forEach((link) =>
      link.classList.toggle("active", link.getAttribute("href") === "#" + currentId)
    );
  };
  spy();
  window.addEventListener("scroll", spy, { passive: true });

  /* ---------- Parallax hero ---------- */
  const heroBg = $(".hero__bg");
  if (heroBg) {
    window.addEventListener(
      "scroll",
      () => {
        const offset = window.scrollY;
        if (offset < window.innerHeight) {
          heroBg.style.transform = `scale(1.1) translateY(${offset * 0.25}px)`;
        }
      },
      { passive: true }
    );
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Counter animation ---------- */
  const counters = $$(".stat__num");
  const runCounter = (el) => {
    const target = +el.dataset.count;
    const duration = 1800;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value.toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(step);
  };
  if (counters.length && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => cio.observe(c));
  } else {
    counters.forEach((c) => (c.textContent = (+c.dataset.count).toLocaleString()));
  }

  /* ---------- Testimonials carousel ---------- */
  const track = $("#testi-track");
  if (track) {
    const slides = $$(".testi__slide", track);
    const dotsWrap = $("#testi-dots");
    let index = 0;
    let timer;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "testi__dot" + (i === 0 ? " active" : "");
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Go to testimonial " + (i + 1));
      dot.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(dot);
    });
    const dots = $$(".testi__dot", dotsWrap);

    const update = () => {
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle("active", i === index));
    };
    const goTo = (i) => {
      index = (i + slides.length) % slides.length;
      update();
      restart();
    };
    const next = () => goTo(index + 1);
    const prev = () => goTo(index - 1);
    const start = () => (timer = setInterval(next, 5000));
    const restart = () => {
      clearInterval(timer);
      start();
    };

    $("#testi-next").addEventListener("click", next);
    $("#testi-prev").addEventListener("click", prev);

    const testi = $("#testi");
    testi.addEventListener("mouseenter", () => clearInterval(timer));
    testi.addEventListener("mouseleave", start);
    start();
  }

  /* ---------- Gallery lightbox ---------- */
  const galleryItems = $$("#gallery-grid .gallery__item img");
  const lightbox = $("#lightbox");
  if (galleryItems.length && lightbox) {
    const lbImg = $("#lightbox-img");
    let current = 0;

    const open = (i) => {
      current = i;
      const img = galleryItems[current];
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };
    const close = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };
    const show = (dir) => open((current + dir + galleryItems.length) % galleryItems.length);

    galleryItems.forEach((img, i) =>
      img.parentElement.addEventListener("click", () => open(i))
    );
    $("#lightbox-close").addEventListener("click", close);
    $("#lightbox-next").addEventListener("click", () => show(1));
    $("#lightbox-prev").addEventListener("click", () => show(-1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(1);
      if (e.key === "ArrowLeft") show(-1);
    });
  }

  /* ---------- Back to top ---------- */
  const backBtn = $("#back-to-top");
  window.addEventListener(
    "scroll",
    () => backBtn.classList.toggle("show", window.scrollY > 500),
    { passive: true }
  );
  backBtn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  /* ---------- Booking form validation ---------- */
  const form = $("#booking-form");
  if (form) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRe = /^[+()\d\s-]{7,}$/;

    const setError = (field, msg) => {
      field.classList.toggle("invalid", !!msg);
      const err = $(".field__error", field);
      if (err) err.textContent = msg || "";
    };

    const validateField = (input) => {
      const field = input.closest(".field");
      const val = input.value.trim();
      if (input.hasAttribute("required") && !val) {
        setError(field, "This field is required.");
        return false;
      }
      if (input.type === "email" && val && !emailRe.test(val)) {
        setError(field, "Enter a valid email address.");
        return false;
      }
      if (input.type === "tel" && val && !phoneRe.test(val)) {
        setError(field, "Enter a valid phone number.");
        return false;
      }
      setError(field, "");
      return true;
    };

    const controls = $$("input, select, textarea", form);
    controls.forEach((input) => {
      input.addEventListener("blur", () => validateField(input));
      input.addEventListener("input", () => {
        if (input.closest(".field").classList.contains("invalid")) validateField(input);
      });
    });

    // Prevent past dates
    const dateInput = $("#date", form);
    if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      controls.forEach((input) => {
        if (!validateField(input)) valid = false;
      });
      if (valid) {
        const success = $("#form-success");
        if (success) success.hidden = false;
        form.reset();
        setTimeout(() => {
          if (success) success.hidden = true;
        }, 6000);
      } else {
        const firstInvalid = $(".field.invalid input, .field.invalid select, .field.invalid textarea", form);
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }

  /* ---------- Newsletter form ---------- */
  const news = $("#newsletter-form");
  if (news) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    news.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("#news-email");
      const success = $("#news-success");
      if (emailRe.test(input.value.trim())) {
        if (success) success.hidden = false;
        news.reset();
        setTimeout(() => {
          if (success) success.hidden = true;
        }, 6000);
      } else {
        input.focus();
        input.reportValidity && input.reportValidity();
      }
    });
  }
})();
