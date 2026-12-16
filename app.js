(() => {
  "use strict";

  let countdownTimer = null;

  function addText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value ?? "";
  }

  function renderTimeline(events) {
    const container = document.getElementById("cronograma");
    if (!container || !Array.isArray(events)) return;

    const fragment = document.createDocumentFragment();
    events.forEach((event) => {
      const article = document.createElement("article");
      article.className = "event";

      const time = document.createElement("div");
      time.className = "time";
      time.textContent = event.hora ?? "";

      const description = document.createElement("div");
      const heading = document.createElement("h3");
      heading.textContent = event.actividad ?? "";
      const detail = document.createElement("p");
      detail.textContent = event.detalle ?? "";

      description.append(heading, detail);
      article.append(time, description);
      fragment.appendChild(article);
    });

    container.replaceChildren(fragment);
  }

  function initCountdown(targetDate) {
    const container = document.getElementById("countdown");
    if (!container) return;

    const units = Array.from(container.querySelectorAll(".count-unit strong"));
    const title = document.getElementById("countdownTitle");
    const target = new Date(targetDate || "2026-12-19T12:00:00-04:00").getTime();

    function renderUnit(index, value) {
      const formatted = String(value).padStart(index === 0 ? 1 : 2, "0");
      if (units[index].textContent !== formatted) {
        units[index].textContent = formatted;
        units[index].classList.remove("number-change");
        // Reinicia la transición visual al cambiar el valor.
        void units[index].offsetWidth;
        units[index].classList.add("number-change");
      }
    }

    function update() {
      const remaining = target - Date.now();
      if (remaining <= 0) {
        [0, 1, 2, 3].forEach((index) => renderUnit(index, 0));
        if (title) title.textContent = "¡Llegó el día de celebrar!";
        if (countdownTimer) window.clearInterval(countdownTimer);
        return;
      }

      const totalSeconds = Math.floor(remaining / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      [days, hours, minutes, seconds].forEach((value, index) => renderUnit(index, value));
    }

    update();
    countdownTimer = window.setInterval(update, 1000);
  }

  function initWhatsApp(data) {
    const section = document.getElementById("whatsappSection");
    const link = document.getElementById("whatsappLink");
    const numberLabel = document.getElementById("whatsappNumberLabel");
    if (!section || !link) return;

    const digits = String(data.whatsappNumber ?? "").replace(/\D/g, "");
    // WhatsApp requiere el número internacional, solo dígitos y código de país.
    if (!/^\d{8,15}$/.test(digits)) {
      section.hidden = true;
      return;
    }

    const message = data.whatsappMessage ||
      `Hola, deseo confirmar mi asistencia a la celebración de egreso de ${data.graduado}.`;
    link.href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    if (numberLabel) numberLabel.textContent = `WhatsApp: +${digits}`;
    section.hidden = false;
  }

  function initInvitationData() {
    const data = window.INVITACION;
    if (!data) {
      console.error("No se encontró window.INVITACION. Verifica datos.js.");
      return;
    }

    addText("nombre", data.graduado);
    addText("coverName", data.graduado);
    addText("fecha", data.fecha);
    addText("horario", `${data.horaInicio} – ${data.horaFin}`);
    addText("lugar", data.lugar);
    addText("direccion", data.direccion);
    addText("mensaje", data.mensaje);
    addText("mensajeEsposa", data.mensajeEsposa);

    const mapLink = document.getElementById("mapa");
    if (mapLink) {
      mapLink.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(`${data.lugar} ${data.direccion}`);
    }

    renderTimeline(data.cronograma);
    initWhatsApp(data);
    initCountdown(data.fechaISO);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInvitationData, { once: true });
  } else {
    initInvitationData();
  }
})();
