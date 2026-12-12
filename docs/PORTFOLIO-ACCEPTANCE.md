# Portfolio Playbook 02 — acceptance record

Baseline: 71b8787ac2dc7e799e356bfa7b1ac1d92000d530. Scope: direct-main editorial implementation.

## Reader tasks (manual; not yet performed)
Recruit five readers matching recruiter, creative director or client audiences. Without coaching, ask each to (1) explain the designer's role and specialty, (2) locate a relevant case and describe its business problem, decision and supported outcome, (3) find a way to contact the designer. Record completion, elapsed time, device, viewport and friction. Target: 4/5 for each task. No tracking scripts or unnecessary personal data.

| Reader | Device / viewport | Role understood | Relevant case found | Decision and evidence understood | Contact found | Friction |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |
| 4 | | | | | | |
| 5 | | | | | | |

## Engineering gates
- Run lint, typography, unit tests, e2e, route matrix, budgets, desktop and mobile Lighthouse.
- Capture baseline and current commit in the same browser/device, network and viewport. Record transfer size, LCP and CLS; compare like for like. No performance gain claimed without measurement.
- Inspect every public route at 320px, 390px, desktop, 200% zoom, both OS colour schemes, no JS, reduced motion and keyboard-only. Confirm visible focus, no clipping/overflow, chapter anchors, native links, captions and email fallback. Check 4.5:1 normal text / 3:1 large text minimum contrast and aim for AAA where feasible. Verify touch and assistive technology on a real device.
- Confirm exact Vercel commit deployment, links, configured contact delivery and rollback target. Keep security checks enabled.

## Baseline findings
Vercel reported success. Typography and Quality failed on 23 CSS lint errors; Security failed on dev-tool dependency advisories and two historical secret-scan matches. Shipped dependency audit reported zero vulnerabilities. Do not disclose matched values. Rotate/revoke real exposed credentials and investigate history remediation with the owner; do not force-push or suppress the scan. Dev-tool lockfile updates require npm resolution and a tested build. Re-run all gates against the current commit.

## Content boundary
Four published cases retained; three flagship identity cases remain first. A Rise marketing case requires assets, permission and documented evidence. No commercial or audience metrics inferred. Reader testing, real-device review and live contact delivery remain unverified until performed.

## Typography reconciliation
The 10 December display roles already used by the site are preserved at their exact values, moved into the canonical root token declaration and explicitly tested. The older contract prohibited those roles and was failing despite the lint repair. No typography values or fonts were changed in this reconciliation.
