/* Small helpers shared by every template. */
export const esc = (value) => String(value ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const token = (value) => String(value ?? "").replace(/[^a-z0-9_-]/gi, "");
/* Only http(s), mailto and relative URLs may reach an href. */
export const url = (value) => {
  const v = String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim();
  const absolute = /^(?:https?:|mailto:)/i.test(v);
  const relative = v !== "" && !/^[a-z][a-z0-9+.-]*:/i.test(v) && !/^[\\/]{2}/.test(v) && !v.startsWith("\\");
  return absolute || relative ? esc(String(value)) : "#";
};
export const slugify = (value) => String(value ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const pad = (n) => String(n).padStart(2, "0");
export const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
