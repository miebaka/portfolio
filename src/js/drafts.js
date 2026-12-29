// Only the current tab owns the draft. Never store the honeypot or send progress.
export const CONTACT_DRAFT_KEY = "portfolio-contact-draft-v1";

export function bindDraft(form, fields, onClear) {
  const doc = form.ownerDocument;
  const win = doc?.defaultView;
  let storage;
  try { storage = win?.sessionStorage; } catch { /* blocked by browser policy */ }
  if (!storage) return { schedule() {}, clear() {}, destroy() {} };

  const row = doc.createElement("div");
  row.className = "contact__draft";
  row.innerHTML = '<p aria-live="polite"></p><button type="button" hidden>Clear draft</button>';
  const status = row.querySelector("p"), button = row.querySelector("button");
  form.querySelector(".contact__submit").before(row);
  let timer;
  function notify(message) {
    if (status.textContent !== message) status.textContent = message;
    button.hidden = !message;
  }
  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }
  function clear() {
    cancel();
    try { storage.removeItem(CONTACT_DRAFT_KEY); } catch { /* optional */ }
    notify("");
  }
  function flush() {
    if (timer === undefined) return;
    cancel();
    const values = Object.fromEntries(fields.map(field => [field.name, field.value]));
    if (!Object.values(values).some(value => value.trim())) return clear();
    try {
      storage.setItem(CONTACT_DRAFT_KEY, JSON.stringify(values));
      notify("Saved in this browser session.");
    } catch { notify(""); }
  }
  function schedule() {
    cancel();
    timer = setTimeout(flush, 350);
  }
  function onVisibility() {
    if (doc.hidden) flush();
  }
  try {
    const saved = JSON.parse(storage.getItem(CONTACT_DRAFT_KEY) || "null");
    for (const field of fields) {
      if (!field.value && typeof saved?.[field.name] === "string") field.value = saved[field.name];
    }
    if (saved && fields.some(field => field.value)) notify("Draft restored from this browser session.");
  } catch { clear(); }
  button.addEventListener("click", () => { clear(); onClear(); });
  win.addEventListener("pagehide", flush);
  doc.addEventListener("visibilitychange", onVisibility);
  return {
    schedule, clear,
    destroy() {
      flush();
      win.removeEventListener("pagehide", flush);
      doc.removeEventListener("visibilitychange", onVisibility);
      row.remove();
    }
  };
}
