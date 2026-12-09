const menu = document.querySelector(".menu-toggle");
const nav = document.getElementById("nav");

menu.addEventListener("click", () => {
  const open = nav.toggleAttribute("data-open");
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Schliessen" : "Menü";
});

nav.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.hasAttribute("data-open")) {
    menu.click();
    menu.focus();
  }
});

const form = document.getElementById("anfrage");

if (form) {
  const topic = form.elements.thema;
  const status = document.getElementById("form-status");
  const copy = document.getElementById("copy");
  const requestedTopic = new URLSearchParams(window.location.search).get("anliegen");

  if (Array.from(topic.options).some((option) => option.value === requestedTopic)) {
    topic.value = requestedTopic;
  }

  function mailBody() {
    const values = new FormData(form);
    const lines = [
      `Name: ${values.get("vorname").trim()} ${values.get("nachname").trim()}`,
      `E-Mail: ${values.get("email")}`,
    ];

    for (const [field, label] of [["telefon", "Telefon"], ["ort", "Einsatzort"]]) {
      const value = values.get(field).trim();
      if (value) lines.push(`${label}: ${value}`);
    }
    if (topic.value) lines.push(`Thema: ${topic.selectedOptions[0].text}`);
    lines.push("", values.get("nachricht").trim());
    return lines.join("\r\n");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const subject = topic.value ? `Anfrage – ${topic.selectedOptions[0].text}` : "Anfrage an das Handwerker Team";
    copy.hidden = false;
    status.textContent = "Ihre Nachricht ist vorbereitet. Falls sich kein E-Mail-Programm öffnet, können Sie den Text kopieren.";
    window.location.href = `mailto:info@dashandwerkerteam.ch?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody())}`;
  });

  copy.addEventListener("click", async () => {
    if (!form.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(mailBody());
      status.textContent = "Der Text ist kopiert. Sie können ihn in eine E-Mail an info@dashandwerkerteam.ch einfügen.";
    } catch {
      status.textContent = "Der Browser hat das Kopieren blockiert. Sie können den Text im Nachrichtenfeld markieren oder das Originalformular öffnen.";
    }
  });
}
