(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function createGoldParticles() {
    const container = document.getElementById("goldParticles");
    if (!container || reduceMotion) return;

    // Densidad moderada: pocas partículas para no sobrecargar móviles.
    const particleCount = window.innerWidth <= 650 ? 12 : 20;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < particleCount; i += 1) {
      const particle = document.createElement("span");
      const size = (Math.random() * 2.2 + 1.4).toFixed(1);
      particle.className = "gold-particle";
      particle.setAttribute("aria-hidden", "true");
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.setProperty("--particle-size", `${size}px`);
      particle.style.setProperty("--particle-duration", `${12 + Math.random() * 11}s`);
      particle.style.setProperty("--particle-delay", `${-Math.random() * 20}s`);
      particle.style.setProperty("--particle-drift", `${Math.round(Math.random() * 70 - 35)}px`);
      particle.style.setProperty("--particle-opacity", `${0.22 + Math.random() * 0.25}`);
      fragment.appendChild(particle);
    }
    container.appendChild(fragment);
  }

  function prepareScrollReveals() {
    const targets = document.querySelectorAll(
      ".site-shell .reveal, .site-shell .reveal-section, .site-shell .event"
    );
    if (!targets.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    targets.forEach((element, index) => {
      element.classList.add("js-reveal");
      if (element.classList.contains("event")) {
        element.style.setProperty("--reveal-delay", `${(index % 7) * 65}ms`);
      }
    });

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" }
    );

    targets.forEach((element) => observer.observe(element));
  }

  function initCover() {
    const cover = document.getElementById("cover");
    const content = document.getElementById("invitationContent");
    const openButton = document.getElementById("openInvitation");
    if (!cover || !content || !openButton) return;

    openButton.addEventListener("click", () => {
      if (openButton.disabled) return;
      openButton.disabled = true;
      content.hidden = false;
      content.classList.add("is-entering");
      cover.classList.add("is-closing");
      document.body.classList.add("invitation-open");

      // Inicia los efectos de entrada cuando el contenido ya está disponible.
      prepareScrollReveals();

      window.setTimeout(() => {
        cover.hidden = true;
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      }, reduceMotion ? 0 : 900);

      document.dispatchEvent(new CustomEvent("invitation:opened"));
    });
  }

  function init() {
    createGoldParticles();
    initCover();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
