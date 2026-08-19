/* ============================================================
   Costanza Nyembo Joyce — Animations (GSAP + Lenis)
   ============================================================ */

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Si GSAP est absent (CDN bloqué/hors ligne), on désactive proprement les animations */
if (!window.gsap) {
  const preloader = document.getElementById("preloader");
  if (preloader) preloader.style.display = "none";
} else {
  gsap.registerPlugin(ScrollTrigger);
}

/* ---------- Navigation : ancres + menu mobile ---------- */
const header = document.querySelector(".site-header");
const navLinks = document.querySelector(".nav-links");
const toggle = document.querySelector(".nav-toggle");

let lenis = null;
if (!prefersReduced && window.Lenis && window.gsap) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  lenis.on("scroll", onScrollUI);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToSection(target) {
  if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
  else {
    const el = document.querySelector(target);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }
}

navLinks.querySelectorAll("a[href^='#']").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    scrollToSection(a.getAttribute("href"));
    closeMenu();
  });
});

function closeMenu() {
  navLinks.classList.remove("is-open");
  toggle.classList.remove("is-open");
  toggle.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}

toggle.addEventListener("click", () => {
  const open = !navLinks.classList.contains("is-open");
  navLinks.classList.toggle("is-open", open);
  toggle.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", open);
  document.body.style.overflow = open ? "hidden" : "";
});

const navAnchors = [...document.querySelectorAll(".nav-links a[href^='#']")];
const spyTargets = ["top", "apropos", "formation", "competences", "experiences", "filmographie", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

function updateSpy() {
  const pos = (lenis ? lenis.scroll : window.scrollY) + 140;
  let current = "top";
  spyTargets.forEach((el) => {
    if (el.offsetTop <= pos) current = el.id;
  });
  navAnchors.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
}

function onScrollUI() {
  const y = lenis ? lenis.scroll : window.scrollY;
  header.classList.toggle("is-scrolled", y > 40);
  updateSpy();
}
window.addEventListener("scroll", onScrollUI, { passive: true });

/* ---------- Accessibilité : pas de mouvement ---------- */
if (prefersReduced) {
  const preloader = document.getElementById("preloader");
  if (preloader) preloader.style.display = "none";
  document.body.style.overflow = "";
} else if (window.gsap) {
  try {
    initAnimations();
  } catch (err) {
    const preloader = document.getElementById("preloader");
    if (preloader) preloader.style.display = "none";
    document.body.style.overflow = "";
    document.querySelectorAll(".hero-title .char").forEach((c) => { c.style.transform = ""; });
  }
}

/* ============================================================
   ANIMATIONS
   ============================================================ */
function initAnimations() {
  document.body.style.overflow = "hidden";
  const preloader = document.getElementById("preloader");

  /* ---------- Barre de progression ---------- */
  gsap.to(".progress", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: () => ScrollTrigger.maxScroll(window), scrub: 0.3 }
  });

  /* ---------- Split text (préserve <em> et <br>) ---------- */
  function makeWord(w, chars) {
    const span = document.createElement("span");
    span.className = "word";
    span.innerHTML = [...w].map((c) => `<span class="char">${c}</span>`).join("");
    chars.push(...span.querySelectorAll(".char"));
    return span;
  }

  function splitText(el) {
    const chars = [];
    const frag = document.createDocumentFragment();
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === 3) {
        node.textContent.split(/\s+/).filter(Boolean).forEach((w) => {
          frag.appendChild(makeWord(w, chars));
          frag.appendChild(document.createTextNode(" "));
        });
      } else if (node.nodeType === 1) {
        if (node.tagName === "BR") {
          frag.appendChild(document.createElement("br"));
        } else if (node.tagName === "EM") {
          const em = document.createElement("em");
          node.textContent.split(/\s+/).filter(Boolean).forEach((w) => {
            em.appendChild(makeWord(w, chars));
            em.appendChild(document.createTextNode(" "));
          });
          frag.appendChild(em);
        } else {
          node.textContent.split(/\s+/).filter(Boolean).forEach((w) => {
            frag.appendChild(makeWord(w, chars));
            frag.appendChild(document.createTextNode(" "));
          });
        }
      }
    });
    el.innerHTML = "";
    el.appendChild(frag);
    return chars;
  }

  document.querySelectorAll(".split:not(.hero-title)").forEach((el) => {
    const chars = splitText(el);
    gsap.fromTo(
      chars,
      { yPercent: 130, rotate: 4 },
      {
        yPercent: 0, rotate: 0,
        duration: 1.1,
        ease: "power4.out",
        stagger: 0.02,
        scrollTrigger: { trigger: el, start: "top 88%", once: true }
      }
    );
  });

  /* ---------- Preloader : signature qui se dessine + entrée du hero ---------- */
  const heroChars = splitText(document.querySelector(".hero-title"));
  const tl = gsap.timeline({ delay: 0.8 });

  const heroTimeline = gsap.timeline();
  heroTimeline
    .set(heroChars, { yPercent: 130 })
    .to(preloader, { yPercent: -100, duration: 1, ease: "power4.inOut" })
    .to(heroChars, { yPercent: 0, duration: 1.2, ease: "power4.out", stagger: 0.045 }, 0.15)
    .fromTo(".hero-eyebrow", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, 0.35)
    .fromTo(
      ".hero-roles, .hero-tagline, .hero-actions, .hero-meta, .hero-comp-text, .lusanzo-feature",
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.1 },
      0.45
    )
    .fromTo(".hero-visual", { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 1.2, ease: "power3.out" }, 0.25)
    .add(() => {
      preloader.style.display = "none";
      document.body.style.overflow = "";
    }, 0.9);

  const sigPaths = document.querySelectorAll("#preloaderSig path");
  if (sigPaths.length) {
    sigPaths.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });
    tl.to(sigPaths, { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut", stagger: 0.32 }, 0)
      .add(heroTimeline, 3.0);
  } else {
    tl.add(heroTimeline, 0);
  }

  /* ---------- Révélations en cascade (par section) ---------- */
  function reveal(selector, opts = {}) {
    const els = gsap.utils.toArray(selector);
    const groups = new Map();
    els.forEach((el) => {
      const sec = el.closest("section") || el;
      if (!groups.has(sec)) groups.set(sec, []);
      groups.get(sec).push(el);
    });
    groups.forEach((group, sec) => {
      gsap.fromTo(
        group,
        { y: 80, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 1.15,
          ease: "power4.out",
          stagger: opts.stagger || 0.1,
          scrollTrigger: { trigger: sec, start: "top 78%", once: true }
        }
      );
    });
  }

  reveal(".about-copy p", { stagger: 0.08 });
  reveal(".stats li", { stagger: 0.08 });
  reveal(".cosplay-row");
  reveal(".skill-card", { stagger: 0.1 });
  reveal(".tl-item", { stagger: 0.12 });
  reveal(".exp-row", { stagger: 0.1 });
  reveal(".film-row", { stagger: 0.08 });
  reveal(".project-copy p", { stagger: 0.1 });
  reveal(".contact-card", { stagger: 0.08 });
  reveal(".badges span", { stagger: 0.06 });
  reveal(".contact-cta");

  /* ---------- Images : reveal clip + parallax ---------- */
  gsap.utils.toArray(".img-reveal").forEach((wrap) => {
    const img = wrap.querySelector("img");
    gsap.fromTo(
      img,
      { clipPath: "inset(100% 0% 0% 0%)", yPercent: -12 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        yPercent: 0,
        duration: 1.4,
        ease: "power4.out",
        scrollTrigger: { trigger: wrap, start: "top 82%", once: true }
      }
    );
  });

  gsap.utils.toArray("[data-speed]").forEach((el) => {
    const speed = parseFloat(el.dataset.speed) || 0.1;
    gsap.to(el, {
      y: () => -300 * speed,
      ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
  });

  /* ---------- Galerie : balayage horizontal ---------- */
  const strip = document.querySelector(".gallery-strip");
  const stripItems = gsap.utils.toArray(".gallery-strip .masonry-item");
  if (strip && stripItems.length) {
    gsap.fromTo(
      stripItems,
      { x: 90, opacity: 0 },
      {
        x: 0, opacity: 1,
        duration: 1.05,
        ease: "power3.out",
        stagger: 0.05,
        scrollTrigger: { trigger: strip, start: "top 90%", once: true }
      }
    );

    const hint = document.getElementById("galleryHint");
    let hintHidden = false;
    strip.addEventListener("scroll", () => {
      if (hintHidden) return;
      hintHidden = true;
      if (hint) hint.classList.add("is-hidden");
    }, { passive: true });
  }

  /* ---------- Timeline : barre + points ---------- */
  gsap.to(".timeline-progress", {
    "--p": 1,
    ease: "none",
    scrollTrigger: { trigger: ".timeline", start: "top 80%", end: "bottom 60%", scrub: 0.6 }
  });

  gsap.utils.toArray(".tl-item").forEach((item) => {
    ScrollTrigger.create({
      trigger: item,
      start: "top 82%",
      once: true,
      onEnter: () => item.classList.add("is-visible")
    });
  });

  gsap.utils.toArray(".ghost").forEach((g) => {
    gsap.fromTo(
      g,
      { xPercent: -6 },
      {
        xPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: g.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      }
    );
  });

  /* ---------- Compteurs ---------- */
  gsap.utils.toArray(".stat-num").forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    gsap.fromTo(
      el,
      { textContent: 0 },
      {
        textContent: target,
        duration: 1.6,
        ease: "power2.out",
        snap: { textContent: 1 },
        scrollTrigger: { trigger: el, start: "top 90%", once: true }
      }
    );
  });

  /* ---------- Curseur custom ---------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    document.body.classList.add("has-cursor");
    const cursor = document.querySelector(".cursor");
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    let mx = -100, my = -100, rx = -100, ry = -100;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    gsap.ticker.add(() => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    });

    document.querySelectorAll("a, button, .skill-card, .masonry-item").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* ---------- Tilt compétences ---------- */
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 10).toFixed(2)}deg) rotateY(${((px - 0.5) * 10).toFixed(2)}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  });

  /* ---------- Boutons magnétiques ---------- */
  if (finePointer) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx / 26}px, ${dy / 26}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "translate(0, 0)";
      });
    });
  }

  window.addEventListener("load", () => ScrollTrigger.refresh());

  setTimeout(() => {
    const preloader = document.getElementById("preloader");
    if (preloader) preloader.style.display = "none";
    document.body.style.overflow = "";
    gsap.set(".hero-title .char", { yPercent: 0, clearProps: "yPercent" });
    gsap.set(".hero-eyebrow, .hero-roles, .hero-tagline, .hero-actions, .hero-meta, .hero-comp-text, .lusanzo-feature", { opacity: 1, y: 0 });
    gsap.set(".hero-visual", { opacity: 1, scale: 1 });
  }, 6000);
}
