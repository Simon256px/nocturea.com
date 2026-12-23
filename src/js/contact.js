// Nocturea : envoi du formulaire de contact via /api/contact.
const form = document.getElementById("contact-form");
if (form instanceof HTMLFormElement) {
  const startedAt = Date.now();
  const statusEl = document.getElementById("form-status");
  const submitBtn = form.querySelector('button[type="submit"]');
  const lang = form.dataset.lang === "en" ? "en" : "fr";

  const copy = lang === "en"
    ? {
        sending: "Sending…",
        idle: "Send",
        ok: "Message sent. Expect a written reply within two working days.",
        rateLimit: "Too many messages sent. Please try again later.",
        invalid: "Please check your name, email, and project description.",
        generic: "Could not send your message. You can also write directly to hello@nocturea.com.",
        subjectPrefix: "Project inquiry",
        deadlineLabel: "Deadline",
        budgetLabel: "Budget",
      }
    : {
        sending: "Envoi…",
        idle: "Envoyer",
        ok: "Message envoyé. Réponse écrite sous deux jours ouvrés.",
        rateLimit: "Trop de messages envoyés. Réessayez un peu plus tard.",
        invalid: "Vérifiez votre nom, votre e-mail et la description du projet.",
        generic: "Envoi impossible pour le moment. Vous pouvez aussi écrire à hello@nocturea.com.",
        subjectPrefix: "Demande de projet",
        deadlineLabel: "Échéance",
        budgetLabel: "Budget",
      };

  function setStatus(kind, text) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = "form__status " + (kind === "ok" ? "is-ok" : "is-err");
    statusEl.textContent = text;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const project = String(fd.get("project") || "").trim();
    const deadline = String(fd.get("deadline") || "").trim();
    const budget = String(fd.get("budget") || "").trim();
    const website = String(fd.get("website") || "");

    const parts = [project];
    if (deadline) parts.push(`${copy.deadlineLabel} : ${deadline}`);
    if (budget) parts.push(`${copy.budgetLabel} : ${budget}`);

    const payload = {
      site: "nocturea",
      name,
      email,
      subject: `${copy.subjectPrefix} — ${name}`,
      message: parts.join("\n\n"),
      website,
      startedAt,
    };

    if (submitBtn instanceof HTMLButtonElement) {
      submitBtn.disabled = true;
      submitBtn.textContent = copy.sending;
    }
    if (statusEl) statusEl.hidden = true;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        form.reset();
        setStatus("ok", copy.ok);
      } else if (res.status === 429) {
        setStatus("err", copy.rateLimit);
      } else if (res.status === 400) {
        setStatus("err", copy.invalid);
      } else {
        setStatus("err", copy.generic);
      }
    } catch {
      setStatus("err", copy.generic);
    } finally {
      if (submitBtn instanceof HTMLButtonElement) {
        submitBtn.disabled = false;
        submitBtn.textContent = copy.idle;
      }
    }
  });
}
