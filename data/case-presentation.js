/* How each case study is dressed: page gradient, folder colours, the "decision in practice"
   panel and images held back. Every key is optional; colours fall back to the project's tone.
   Evidence only in `lead`; no invented outcomes. */
export const casePresentation = {
  "tedx-rsu": {
    ramp: ["#4b1742", "#6e2962", "#913780", "#e3acda", "#f6e5f4", "#fcf8fc"],
    folder: ["#4b1742", "#ffffff"],
    lead: { heading: "A local invitation inside a global identity", rationale: "TEDx red and its wordmark were fixed. “Pause…” supplied the local idea. The event-day photograph documents the gathering, not audience impact.", status: "Theme artwork and a documented event-day photograph.", images: ["tedx-rsu-logomark", "tedx-rsu-event"] },
  },
  rivo: {
    ramp: ["#000041", "#102580", "#2948b5", "#afbef8", "#e7ecff", "#f8f9ff"],
    folder: ["#000041", "#ffffff"],
    lead: { heading: "One rule, from the kit to the application", rationale: "Keep the wordmark open, let Clar blue carry the field, and reserve yellow for the signal. The guidelines cover shows the handoff document; the stationery visualisation shows a proposed application of the rule.", status: "Guidelines cover and stationery visualisation; public production is not established.", images: ["rivo-guidelines", "rivo-stationery"] },
  },
  chopbox: {
    ramp: ["#381303", "#82300a", "#c2531c", "#ffc28f", "#ffebdc", "#fff9f4"],
    folder: ["#ffc28f", "#000000"],
    lead: { heading: "If it doesn't build appetite, it doesn't belong", rationale: "The appetite test favoured a warm, rounded identity over harder delivery-app shorthand. The proposed outdoor wrap carries that decision from the logo to environmental scale.", status: "Brand presentation and proposed applications; manufacture and sales are unverified.", images: ["chopbox-billboard"] },
    /* The masters of these four lost their transparency when exported to JPG (speckle, smeared
       labels, stray cut-out fragments). Re-export them, run optimize:images -- --force, then
       delete the name here and the image returns to its chapter. */
    withheld: ["chopbox-logo-lockups", "chopbox-palette", "chopbox-packaging", "chopbox-apron"],
    /* Stands in for the withheld palette sheet. */
    swatches: { chapter: "system", caption: "Deepfry Yellow and Fireside Red anchor the palette beside black and white.", colors: [["Deepfry Yellow", "#ffcc00"], ["Fireside Red", "#e52b1e"], ["Grill Black", "#231f20"], ["Wrap White", "#ffffff"]] },
  },
  "kiki-joshua-notepad": {
    ramp: ["#2c1b10", "#493322", "#6b4f36", "#d8b99a", "#f5e9dc", "#fcf9f5"],
    folder: ["#493322", "#ffffff"],
  },
};
