(() => {
  "use strict";

  function initMusic() {
    const audio = document.getElementById("backgroundMusic");
    const button = document.getElementById("musicToggle");
    if (!audio || !button) return;

    audio.volume = 0.35;
    let isPlaying = false;

    function updateButton() {
      button.textContent = isPlaying ? "♫ Silenciar música" : "♫ Activar música";
      button.setAttribute("aria-pressed", String(isPlaying));
      button.setAttribute(
        "aria-label",
        isPlaying ? "Silenciar música de fondo" : "Activar música de fondo"
      );
      button.classList.toggle("is-playing", isPlaying);
    }

    async function playAudio() {
      try {
        await audio.play();
        isPlaying = true;
      } catch (error) {
        isPlaying = false;
        console.warn("El navegador no permitió iniciar el audio. Usa el botón de música.", error);
      }
      updateButton();
    }

    button.addEventListener("click", async () => {
      if (isPlaying) {
        audio.pause();
        isPlaying = false;
        updateButton();
      } else {
        await playAudio();
      }
    });

    audio.addEventListener("ended", () => {
      isPlaying = false;
      updateButton();
    });

    document.addEventListener("invitation:opened", () => {
      button.hidden = false;
      playAudio();
    }, { once: true });
    updateButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMusic, { once: true });
  } else {
    initMusic();
  }
})();
