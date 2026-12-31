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
export const pad = (n) => String(n).padStart(2, "0");
export const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

/* Use one optical weight across navigation and labelled actions. */
const paths = {
  forward: "M3 12h17m-7-7 7 7-7 7",
  back: "M21 12H4m7-7-7 7 7 7",
  diagonal: "M5 19 19 5M6 5h13v13",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  close: "M5 5l14 14M19 5 5 19"
};
export const icon = name => `<svg class="ui-icon" aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
