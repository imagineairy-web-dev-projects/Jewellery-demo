# BOP Demo Readiness Report

**Product:** Back Office Portal (BOP) — Calcutta Jewellers (Scope A prototype)  
**Audit date:** 8 December 2026  
**Role:** Senior QA Engineer / Full-Stack Engineering Lead (deadline-day demo audit)  
**Authority baseline:** `docs/governance/BOP-PROJECT-CONTROL.md`, `STATUS-MODEL.md`, approved CJ-SPEC CM-01–CM-16 + IAS, Master Prototype Blueprint  
**Prior evidence reviewed:** `docs/qa/BOP-END-TO-END-VALIDATION-AUDIT.md`, `docs/qa/BOP-DEFECT-RESOLUTION-REPORT.md` (7 Dec 2026)

---

## 1. Executive readiness summary

Fresh inspection of the repository, governance register, module surfaces, automated suites, programmatic warehouse→sales→IAS path, and browser smoke of key screens found **no release-blocking P0 defects** in the core Scope A demo workflows.

- **Automated tests:** **18/18 suites**, **133 PASS / 0 FAIL** (re-run 8 Dec 2026).
- **HTTP surface:** All primary module HTML pages and core JS assets return **200**.
- **Core chain verified programmatically:** Stock transfer (org total conserved) → sale (stock down, IAS journal posted, TB balanced) → BR-03 sale block → GRN reverse correctly rejected as Scope B.
- **Browser smoke:** Dashboard, POS (walk-in + add-to-cart), Receive Goods (dynamic CGST/SGST labels), Operational Finance, IAS reconciliation all load and render live seed/state data.
- **Prior DEF-01–DEF-06** fixes remain in place (payment `step="0.01"`, return discount proration, actor sync, GST labels, favicon/form hygiene, GRN over-receipt warning).

**Primary demo risk (not a silent bug):** Seeded operational history (sales/expenses/AP) has **no matching IAS journals** until new post-seed transactions run. Ops vs IAS reconciliation therefore shows large expected variances (e.g. Net Sales Ops ₹17,060 vs IAS ₹0) with an explicit note and **Opening Balance Cutover = Incomplete** (Management BS unreliable per IAS-AC-09). Present this honestly in the demo; do not claim books are cut-over-complete.

**Final recommendation:** **Ready with limitations.**

---

## 2. Modules inspected

| CM / Subsystem | Screens / core | Spec / PO status (control doc §C) | Inspection method |
|----------------|----------------|-------------------------------------|-------------------|
| CM-01 Organisation & Locations | `locations.html/.js`, seed/transactions | Accepted | Suite + nav + HTTP |
| CM-02 Product & Catalogue | `products.html/.js` | Accepted | Suite + HTTP |
| CM-03 Suppliers | `suppliers.html/.js` | Accepted | Suite + HTTP |
| CM-04 Procurement | `purchase_orders.html/.js` | Accepted | Suite + HTTP + programmatic PO create |
| CM-05 Goods Receipt | `index.html`, `app.js`, `grn_list.*` | Accepted | Suite + browser GRN labels |
| CM-06 Barcode | `barcode.html/.js` | Accepted | Suite + HTTP |
| CM-07 Inventory | `inventory.html/.js`, calculations | Accepted | Suite + programmatic stock |
| CM-08 Stock Operations | `stock_operations.html/.js` | Accepted | Suite + programmatic transfer |
| CM-09 Customers | `customers.html/.js` | Accepted | Suite + HTTP |
| CM-10 Sales & Billing | `sale.*`, `sales_history.*`, `returns.*` | Accepted | Suite + browser POS + programmatic sale/return validation |
| CM-11 Pricing & Discounts | `pricing.html/.js` | Accepted | Suite + HTTP |
| CM-12 Operational Finance | `payments.html/.js` | Accepted | Suite + browser finance UI |
| CM-13 Store Performance & P&L | `performance.html/.js` | Accepted | Suite + programmatic P&L |
| CM-14 Reporting & Insights | `dashboard.html/.js` | Accepted | Suite + browser dashboard KPIs |
| CM-15 Notifications | `notifications.html/.js` | Accepted | Suite + HTTP (badge “18” visible in chrome) |
| CM-16 Admin & Configuration | `settings.html/.js`, sidebar actor sync | Accepted (Partial/Simulate) | Suite + HTTP |
| IAS | `accounting.html/.js`, `js/core/accounting.js` | Control §C Accepted; §A text still “Acceptance Pending” (doc inconsistency) | Suite + browser recon/statements chrome + programmatic TB/BS/recon |

---

## 3. Findings classified by severity

### P0 — Critical

| ID | Finding | Evidence |
|----|---------|----------|
| — | **None verified.** No defect found that prevents warehouse→sales, inventory integrity of the transfer/sale path, or unbalanced IAS trial balance on newly posted activity. | Full suite green; E2E transfer+sale TB `isBalanced: true`; org stock conserved on transfer |

### P1 — Important

| ID | Module / file | Problem | Steps to reproduce | Business impact | Recommended correction | Test evidence |
|----|---------------|---------|--------------------|-----------------|------------------------|---------------|
| **DR-01** | IAS / `js/core/seed.js`, `accounting.js`, `accounting.html?tab=reconciliation` | Seed has operational sales/expenses/AP but **0 IAS journals / 0 events**. Recon shows Ops Net Sales ₹17,060 vs IAS ₹0 (and AP ₹13,522 vs ₹0). Notes already disclose pre-cutover seed variance; OB cutover Incomplete. | 1. Reset Demo. 2. Open Accounting → Ops vs IAS Reconciliation. | Demo audience may read “broken accounting” unless presenter explains pre-cutover / OB gate. | **Do not invent silent journals without PO decision.** Demo script: show OB Incomplete banner first; optionally complete cutover narrative or run a live post-seed sale to show IAS posting. Escalate backfill vs honesty as client decision. | Node seed inspect; browser recon table captured 8 Dec 2026 |
| **DR-02** | IAS / Management BS | Management Balance Sheet marked `isReliable: false` until OB cutover Complete (IAS-AC-09). | Open IAS → TB/P&L/BS or Periods & OB Cutover. | Misleading if presented as production-ready closing BS. | Keep warning; demo as designed Scope A behaviour. | `getManagementBalanceSheet()` returns reliability warning |

### P2 — Minor

| ID | Module / file | Problem | Steps | Impact | Correction | Evidence |
|----|---------------|---------|-------|--------|------------|----------|
| **DR-03** | CM-05 / `index.html` | Static HTML default labels were `CGST (9%)` / `SGST (9%)` before JS paint (JS already corrected to 1.5% for GST 3%). | Hard-refresh Receive Goods before JS. | Brief misleading flash. | **Fixed this cycle:** defaults set to `1.5%` to match GST 3%. | Browser CDP after load: labels `CGST (1.5%):` |
| **DR-04** | CM-16 / `tests/cm16-tests.js` | Suite printed “All 3 … passed” before DEF-05 test 4 ran. | Run `node tests/cm16-tests.js`. | Undermines evidence honesty. | **Fixed this cycle:** summary moved after test 4 (“All 4 …”). | Re-run shows ordered PASS 1–4 then All 4 |
| **DR-05** | Governance / `BOP-PROJECT-CONTROL.md` | §A Active priorities still says IAS **Acceptance Pending**; §C register and summary say IAS **Accepted** (7 Dec 2026). | Read control doc §A vs §C. | Stakeholder confusion on IAS gate. | Docs/governance sync (Cursor/Docs agent); not an app defect. | Control doc lines compared 8 Dec 2026 |
| **DR-06** | IAS / `sidebar.js` | IAS nav not role-gated in UI (engine permissions still enforce). | Browse as non-accountant persona; IAS menu still visible. | Mild UX/permission presentation gap. | Optional UI gate; residual from prior IAS review. | Prior IAS Compliant residual + sidebar observation |

### Not Implemented (Scope A honesty / Scope B deferred)

| ID | Area | What exists | What does not |
|----|------|-------------|----------------|
| **NI-01** | CM-05 Reverse/Correct | `reverseGRN` rejects with Scope B / CJ-17 message | Silent edit or full reverse of Completed GRN |
| **NI-02** | CM-12 Z* Correction | UI button “Z* Correction (Scope B)” | Production correction posting |
| **NI-03** | IAS Export | Export (Simulate) batch status only | Live external accounting feed (CJ-37 Open) |
| **NI-04** | IAS Bank recon / credit notes | Explicitly out of Scope A banner | Bank reconciliation; credit-note AR instruments while CJ-27 Open |
| **NI-05** | CM-09 Merge | Simulate merge review under BR-04 | Full destructive merge UX |
| **NI-06** | CM-16 Auth | Persona / role simulation | Production IdP / SSO / IAM |

### Client Decision Required

| ID | Topic | Why blocked | Options |
|----|-------|-------------|---------|
| **CD-01** | Seed IAS journal backfill for historical ops | Changes demo financial narrative and may imply cutover completeness | (A) Keep honest pre-cutover variances (current). (B) PO-approved seed journals + OB checklist story. (C) Strip seed ops history (hurts CM-13/14 demo). |
| **CD-02** | Default `blockOverReceipt` | Not set in seed; over-receipt allowed with warning (DEF-02 retained Assumed behaviour) | Confirm Assumed allow vs require `blockOverReceipt: true` / override approval |
| **CD-03** | Open Clarification Register items (CJ-05, CJ-09, CJ-11, CJ-14/20/41 thresholds, CJ-27 credit notes, CJ-37 feed, etc.) | Living Open/Assumed rows | Close or explicitly defer before commercial Scope B claims |
| **CD-04** | IAS control-doc §A vs §C acceptance wording | Tracking inconsistency only | Confirm PO Accepted date and sync §A |

---

## 4. Fixes implemented (this cycle)

| Fix | Severity addressed | Change | Rationale |
|-----|--------------------|--------|-----------|
| GRN GST label defaults | P2 DR-03 | `index.html` default CGST/SGST labels `9%` → `1.5%` | Match default GST 3% before JS paint; no business-rule change |
| CM-16 suite summary | P2 DR-04 | `tests/cm16-tests.js` print “All 4” after test 4 | Honest automated evidence |

**No P0 application logic changes.** DR-01 seed/IAS backfill was **not** implemented (escalated as CD-01).

---

## 5. Files changed

- `index.html` — default CGST/SGST label text
- `tests/cm16-tests.js` — summary message ordering/count
- `docs/qa/BOP-DEMO-READINESS-REPORT.md` — this report

---

## 6. Tests executed and results

### Automated (8 December 2026)

Command pattern: `node tests/<suite>.js` for all suites under `tests/`.

| Suite | Result |
|-------|--------|
| `foundation-tests.js` | 9/9 PASS |
| `cm01-tests.js` | 7/7 PASS |
| `cm02-tests.js` | 6/6 PASS |
| `cm03-tests.js` | 10/10 PASS |
| `cm04-tests.js` | 15/15 PASS |
| `cm05-tests.js` | 12/12 PASS |
| `cm06-tests.js` | 8/8 PASS |
| `cm07-tests.js` | 6/6 PASS |
| `cm08-tests.js` | 7/7 PASS |
| `cm09-tests.js` | 7/7 PASS |
| `cm10-tests.js` | 7/7 PASS |
| `cm11-tests.js` | 5/5 PASS |
| `cm12-tests.js` | 5/5 PASS |
| `cm13-tests.js` | 5/5 PASS |
| `cm14-tests.js` | 4/4 PASS |
| `cm15-tests.js` | 3/3 PASS |
| `cm16-tests.js` | 4/4 PASS |
| `ias-tests.js` | 13/13 PASS |
| **Total** | **133 PASS / 0 FAIL / 18 suites** |

Post-fix re-check: `cm16-tests.js` 4/4 with corrected summary; foundation still 9/9.

### Programmatic workflow checks (Node, not browser)

- WH→Park Street transfer: org `totalOrg` conserved; store available +3.
- `completeSale` INV-AUDIT-001: stock −2; IAS journals ≥1; TB balanced.
- BR-03 finalise sale blocked (View-only).
- `reverseGRN` rejected as Scope B.
- Seed recon variances equal full ops P&L (Net Sales −17060, etc.) with disclosure notes.

### Browser smoke (Chrome via Cursor browser, `http://127.0.0.1:4173`)

| Screen | Result |
|--------|--------|
| `dashboard.html` | Loads KPIs (Net Sales / GP / OP / Inventory cost basis); full sidebar |
| `sale.html` | Walk-in selects profile; add-to-cart enables checkout; payment steps 0.01 |
| `index.html` | Receive goods form + lines; tax GST 3%; labels CGST/SGST 1.5% after render |
| `payments.html` | Finance tabs/actions present (receipt, supplier payment, expense) |
| `accounting.html?tab=reconciliation` | Variance table + OB Incomplete banner + disclosure notes |
| All listed module HTML | HTTP 200 |

**Not re-executed this cycle:** Full 7-scenario browser E2E A–G (already recorded 7 Dec 2026 in prior QA reports). This audit relied on automated regression + targeted browser/programmatic smoke.

---

## 7. Known limitations and incomplete functionality

1. **Scope A prototype** — localStorage staged state; not multi-user ACID / production ERP.
2. **CM-16 Partial/Simulate** — demo personas, not production authentication.
3. **IAS pre-cutover seed** — ops history without IAS journals until live posting or PO-approved backfill.
4. **Management BS unreliable** until Opening Balance Cutover Complete.
5. **Export Simulate only**; no bank reconciliation; no credit-note path while CJ-27 Open.
6. **Completed GRN Reverse/Correct** and **Z\*** finance corrections are Scope B stubs.
7. **Logic ERP REF-01–REF-07** enhancements intentionally not implemented.
8. Open items remain in **CJ Clarification Register** (must not be presented as closed CJ policy).

---

## 8. Client decisions required

See **CD-01–CD-04** in §3. Highest demo-day priority: **CD-01** (how to present Ops vs IAS seed variance) and honesty on **OB Incomplete**.

---

## 9. Demo submission risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Stakeholder interprets IAS recon variances as a defect | High if unscripted | Open recon *after* stating “pre-cutover seed; OB Incomplete”; then finalise a live sale to show IAS posting |
| Claiming Scope B / production readiness | Medium | Stay inside Scope A language; cite Scope Matrix Partial/Simulate for CM-16 |
| Control-doc IAS status mismatch (§A vs §C) | Low–Medium | Prefer §C Accepted + 7 Dec PO note; sync §A later |
| Over-receipt allowed with warning | Low | Explain Assumed CM-05 behaviour; CD-02 if challenged |
| Browser cache of old `index.html` labels | Low | Hard refresh after deploy |

---

## 10. Final recommendation

### **Ready with limitations**

The Scope A prototype is **fit for deadline-day demonstration** of CM-01–CM-16 operational flows (procurement → GRN → barcode → transfer → sale → return → ops finance → store P&L → dashboard) with a **working IAS auto-post path for new transactions**, subject to:

1. Explicit demo narrative for **IAS pre-cutover / OB Incomplete**.
2. No claim of production auth, bank recon, credit notes, or Completed-GRN reverse.
3. Open clarifications remain Open.

**Not Ready** would apply only if the submission were required to claim cut-over-complete IAS books equal to seeded ops history without disclosure — that state is **not** what the repository currently supports.

---

## Appendix A — Environment

- Stack: HTML / CSS / Vanilla JS (`js/core/*`), localStorage persistence  
- Server used for browser smoke: `python -m http.server 4173 --bind 127.0.0.1`  
- Node: v22.x for automated suites  

## Appendix B — Traceability

- Governance: `docs/governance/BOP-PROJECT-CONTROL.md`  
- Prior E2E: `docs/qa/BOP-END-TO-END-VALIDATION-AUDIT.md`  
- Prior defect cycle: `docs/qa/BOP-DEFECT-RESOLUTION-REPORT.md`  
- Specs: `docs/product/cj/specs/CJ-SPEC-CM-01` … `CM-16`, `CJ-SPEC-IAS-*`
