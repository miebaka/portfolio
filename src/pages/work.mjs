import { rack } from "../components/rack.mjs";

export default {
  path: "work.html",
  key: "work",
  body: (base) => `<section class="wrap page-head"><h1 id="archive-title">Brand systems built to travel.</h1></section>
<section class="wrap work-rack" aria-labelledby="archive-title">${rack(base)}</section>`,
};
