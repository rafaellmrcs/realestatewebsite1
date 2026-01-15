document.addEventListener("DOMContentLoaded", () => {

  document.body.classList.add("is-loaded");

  // ============================
  // Year
  // ============================
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ============================
  // Mobile menu
  // ============================
  const menuBtn = document.querySelector(".menuBtn");
  const nav = document.querySelector(".nav");

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ============================
  // Smooth scroll
  // ============================
const header = document.querySelector(".header");

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (!id || id === "#") return;

    let el = null;
    try { el = document.querySelector(id); } catch { return; }
    if (!el) return;

    e.preventDefault();

    const headerH = header ? header.offsetHeight : 0;
    const y = el.getBoundingClientRect().top + window.pageYOffset - headerH;

    window.scrollTo({ top: y, behavior: "smooth" });
  });
});
  // ============================
  // Search form redirect
  // ============================
  const searchForm = document.getElementById("searchForm");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault(); // <-- important, otherwise it may submit and reload first
      window.location.href = "https://marcimetzger.com/listings/";
    });
  }

  // ============================
  // Contact form (demo)
  // ============================
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      alert("Thanks! This demo form has no backend connected for the assignment.");
      contactForm.reset();
    });
  }

  // ============================
  // Cookie banner
  // ============================
  const cookieBanner = document.getElementById("cookieBanner");
  const cookieAccept = document.getElementById("cookieAccept");

  const COOKIE_KEY = "mm_cookie_accept_v1";
  const accepted = (() => {
    try { return localStorage.getItem(COOKIE_KEY); } catch { return null; }
  })();

  if (accepted && cookieBanner) cookieBanner.classList.add("hidden");

  if (cookieAccept) {
    cookieAccept.addEventListener("click", () => {
      try { localStorage.setItem(COOKIE_KEY, "1"); } catch {}
      if (cookieBanner) cookieBanner.classList.add("hidden");
    });
  }

  // ============================
  // PHOTO GALLERY CAROUSEL
  // ============================
  (function () {
    const track = document.getElementById("pgTrack");
    const thumbsWrap = document.getElementById("pgThumbs");
    const prevBtn = document.querySelector(".pg__nav--prev");
    const nextBtn = document.querySelector(".pg__nav--next");
    const viewport = document.querySelector(".pg__viewport");

    // If gallery isn't on this page, do nothing (no crashes)
    if (!track || !thumbsWrap || !prevBtn || !nextBtn || !viewport) return;

    const slides = Array.from(track.querySelectorAll(".pg__slide"));
    if (!slides.length) return;

    let index = 0;

    // Build thumbs from slides
    const thumbs = slides.map((li, i) => {
      const img = li.querySelector("img");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pg__thumb";
      b.setAttribute("aria-label", `Open photo ${i + 1}`);
      b.innerHTML = img ? `<img src="${img.currentSrc || img.src}" alt="">` : "";
      b.addEventListener("click", () => goTo(i));
      thumbsWrap.appendChild(b);
      return b;
    });

    function clamp(n) {
      return Math.max(0, Math.min(slides.length - 1, n));
    }

    function goTo(i) {
      index = clamp(i);

      slides.forEach((s, k) => s.classList.toggle("is-active", k === index));
      thumbs.forEach((t, k) => t.classList.toggle("is-active", k === index));

      const gap = parseFloat(getComputedStyle(track).gap) || 0;
      const vw = viewport.clientWidth;
      const slideW = slides[index].getBoundingClientRect().width;

      let before = 0;
      for (let k = 0; k < index; k++) {
        before += slides[k].getBoundingClientRect().width + gap;
      }

      const x = before - (vw - slideW) / 2;
      track.style.transform = `translateX(${-x}px)`;
    }

    prevBtn.addEventListener("click", () => goTo(index - 1));
    nextBtn.addEventListener("click", () => goTo(index + 1));

    viewport.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") goTo(index - 1);
      if (e.key === "ArrowRight") goTo(index + 1);
    });

    window.addEventListener("resize", () => goTo(index));

    goTo(0);
  })();
});
// ============================
// Reveal on load + scroll
// ============================
(function () {
  // Add "reveal" classes to sections you want animated (no HTML edits needed)
  const targets = [
    ".heroInner > *",
    "#about .aboutPro__media",
    "#about .aboutPro__content > *",
    "#sold .soldSplit",
    "#affiliations img",
    "#search .searchCard__title",
    "#search .searchCard",
    ".gallery h2",
    ".gallery .viewer",
    "#services .section__head > *",
    "#services .serviceCards .card",
    "#contact .contactHero__panel",
    "#contact-form .form",
   ".siteFooter__inner"

  ];

  const els = targets
    .flatMap(sel => Array.from(document.querySelectorAll(sel)))
    .filter(Boolean);

  // Apply base class + direction + stagger
  els.forEach((el, i) => {
    el.classList.add("reveal");

    // pick directions based on layout
    if (el.closest(".soldSplit__media") || el.classList.contains("aboutPro__media")) {
      el.classList.add("reveal--left");
    } else if (el.classList.contains("aboutPro__content") || el.closest(".aboutPro__content")) {
      el.classList.add("reveal--right");
    } else {
      el.classList.add("reveal--up");
    }

    // stagger a bit (caps so it doesn't get too slow)
    const delay = Math.min(i * 60, 420);
    el.style.setProperty("--d", `${delay}ms`);
  });

  // IntersectionObserver triggers "is-in"
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target); // animate once
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -10% 0px" }
  );

  els.forEach((el) => io.observe(el));

  // Optional: ensure hero reveals even if above the fold before observer attaches
  requestAnimationFrame(() => {
    document.querySelectorAll(".heroInner > .reveal").forEach((el) => el.classList.add("is-in"));
  });
})();
// ============================
// Gallery arrows for radio-based gallery
// ============================
(function () {
  const viewer = document.querySelector(".gallery .viewer");
  if (!viewer) return;

  const radios = Array.from(viewer.querySelectorAll('input[type="radio"][name="g"]'));
  const prevBtn = viewer.querySelector(".galleryArrow--prev");
  const nextBtn = viewer.querySelector(".galleryArrow--next");

  if (!radios.length || !prevBtn || !nextBtn) return;

  function getIndex() {
    return radios.findIndex(r => r.checked);
  }

  function goTo(i) {
    const n = radios.length;
    const idx = (i + n) % n;
    radios[idx].checked = true;
  }

  prevBtn.addEventListener("click", (e) => {
    e.preventDefault();
    goTo(getIndex() - 1);
  });

  nextBtn.addEventListener("click", (e) => {
    e.preventDefault();
    goTo(getIndex() + 1);
  });

  // Keyboard support (when viewer is focused)
  viewer.tabIndex = 0;
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goTo(getIndex() - 1);
    if (e.key === "ArrowRight") goTo(getIndex() + 1);
  });

  // Optional swipe (mobile)
  let startX = 0;
  viewer.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  viewer.addEventListener("touchend", (e) => {
    const endX = e.changedTouches[0].clientX;
    const dx = endX - startX;
    if (Math.abs(dx) < 40) return;
    if (dx > 0) goTo(getIndex() - 1);
    else goTo(getIndex() + 1);
  }, { passive: true });
})();
