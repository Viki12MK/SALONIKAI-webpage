// ===== Lumé Beauty Lounge — simple script =====

// Mobile menu toggle
const hamburger = document.getElementById("hamburger");
const menu = document.getElementById("menu");
hamburger.addEventListener("click", () => menu.classList.toggle("open"));
menu.querySelectorAll("a").forEach(link =>
  link.addEventListener("click", () => menu.classList.remove("open"))
);

// Current year in footer
document.getElementById("year").textContent = new Date().getFullYear();

// Back to top button
const topBtn = document.getElementById("top");
window.addEventListener("scroll", () => {
  topBtn.classList.toggle("show", window.scrollY > 400);
});
topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Counter animation for stats
const counters = document.querySelectorAll(".stats strong");
let counted = false;
window.addEventListener("scroll", () => {
  const stats = document.querySelector(".stats");
  if (!stats || counted) return;
  if (stats.getBoundingClientRect().top < window.innerHeight) {
    counted = true;
    counters.forEach(el => {
      const target = +el.dataset.count;
      let n = 0;
      const step = Math.ceil(target / 60);
      const timer = setInterval(() => {
        n += step;
        if (n >= target) { n = target; clearInterval(timer); }
        el.textContent = n.toLocaleString();
      }, 25);
    });
  }
});

// Testimonials slider
const slides = document.getElementById("slides");
const total = slides.children.length;
let index = 0;
function show() { slides.style.transform = `translateX(-${index * 100}%)`; }
document.getElementById("next").addEventListener("click", () => {
  index = (index + 1) % total;
  show();
});
document.getElementById("prev").addEventListener("click", () => {
  index = (index - 1 + total) % total;
  show();
});
setInterval(() => { index = (index + 1) % total; show(); }, 5000);

// Appointment form
const form = document.getElementById("form");
form.addEventListener("submit", e => {
  e.preventDefault();
  if (form.checkValidity()) {
    document.getElementById("success").classList.add("show");
    form.reset();
  } else {
    form.reportValidity();
  }
});

// Newsletter form
const news = document.getElementById("news-form");
news.addEventListener("submit", e => {
  e.preventDefault();
  if (news.checkValidity()) {
    document.getElementById("news-success").classList.add("show");
    news.reset();
  } else {
    news.reportValidity();
  }
});
