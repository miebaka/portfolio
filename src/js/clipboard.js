/* Clipboard access with a native fallback that restores focus and cleans up. */
export async function copyText(value, { documentImpl = globalThis.document, navigatorImpl = globalThis.navigator } = {}) {
  if (navigatorImpl?.clipboard?.writeText) {
    try {
      await navigatorImpl.clipboard.writeText(value);
      return;
    } catch { /* A permission-limited context may still allow native copy. */ }
  }

  const active = documentImpl.activeElement;
  const field = documentImpl.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  Object.assign(field.style, { position: "fixed", opacity: "0", pointerEvents: "none" });
  documentImpl.body.append(field);
  try {
    field.select();
    if (!documentImpl.execCommand?.("copy")) throw new Error("Clipboard unavailable");
  } finally {
    field.remove();
    active?.focus({ preventScroll: true });
  }
}
