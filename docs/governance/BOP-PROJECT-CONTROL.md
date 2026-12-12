# BOP Project Control

**Product:** BOP — Back Office Portal (Calcutta Jewellers programme)  
**Document type:** Project control and delivery register  
**Status:** Active  
**Status vocabulary:** [STATUS-MODEL.md](./STATUS-MODEL.md)  
**Workflow:** [WORKFLOW-AND-HANDOVER.md](./WORKFLOW-AND-HANDOVER.md)

On-disk product document banners may lag PO approval history. **This control document** records approval history for tracking. Governance work does not rewrite product banners.

---

## A. Project Overview

### Objectives

- Deliver an interactive browser-based **Scope A** prototype (HTML, CSS, Vanilla JS) governed by the Master Prototype Blueprint.
- Define **Scope B** commercial BOP ERP through CJ-C1/C2/C3 and module specifications — without expanding into production ERP infrastructure in the current prototype.

### Authority

| Scope | Governor |
|-------|----------|
| Scope A — Interactive prototype | `docs/product/blueprint/MASTER-PROTYPE-BLUEPRINT.md` |
| Scope B — Commercial product | CJ-C1 + CJ-C2 |
| Roles & permissions | CJ-C3 |
| Scope separation | Prototype vs Commercial Scope Matrix |
| Open questions | CJ Clarification Register (document approved; items may be Open) |
| Module implementation | Approved CJ-SPEC for that module |

### Responsibilities

| Role | Responsibility |
|------|----------------|
| Product Owner (Human) | Requirements priorities, final business decisions, significant scope approval, workflow review, milestone acceptance |
| ChatGPT | Material architecture and business-rule escalations; cross-module consistency at milestone level |
| Cursor | Product specifications, documentation governance; **no application code** |
| Antigravity | Implementation, integration, QA evidence, completion reports; **no independent product scope redefinition** |

### Active priorities

| Track | Owner | Notes |
|-------|-------|-------|
| CM-05 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-01 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-02 / CM-03 / CM-04 | Antigravity / PO | **Accepted** — Product Owner Accepted (5 December 2026, browser verified) |
| CM-05 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (5 December 2026, browser verified) |
| CM-01 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (5 December 2026, browser verified) |
| CM-06 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-06 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (5 December 2026, browser verified) |
| CM-07 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-07 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (5 December 2026, browser verified) |
| CM-08 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-08 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (5 December 2026, browser verified) |
| CM-09 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-09 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (5 December 2026, browser verified) |
| CM-10 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-10 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (5 December 2026, browser verified) |
| CM-11 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-11 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (7 December 2026; 98/98 automated tests) |
| CM-12 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-12 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (7 December 2026; 103/103 automated tests) |
| CM-13 specification | Cursor | **Done** — Product Owner Approved (5 December 2026) |
| CM-13 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (7 December 2026; 108/108 automated tests) |
| CM-14 specification | Cursor | **Done** — Product Owner Approved (7 December 2026) |
| CM-14 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (7 December 2026, manual browser verified; 112/112 automated tests) |
| CM-15 specification | Cursor | **Done** — Product Owner Approved (7 December 2026) |
| CM-15 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (7 December 2026, manual browser verified; 115/115 automated tests) |
| CM-16 specification | Cursor | **Done** — Product Owner Approved (7 December 2026) |
| CM-16 implementation | Antigravity / PO | **Accepted** — Product Owner Accepted (7 December 2026, manual browser verified; 118/118 automated tests) |
| Next Cursor specification | Cursor | **Catalogue complete (CM-01–CM-16)** — clarifications / live S1–S3 apply; IAS SPEC Done |
| **IAS specification** | Cursor | **Done** — Product Owner Approved (7 December 2026); named subsystem (no CM number) |
| **IAS implementation** | Antigravity / PO | **Accepted** — Product Owner Accepted (7 December 2026); aligns with Section C register (was stale “Acceptance Pending” in §A) |

---

## B. Suite document register

| Document | Control approval status | Notes |
|----------|-------------------------|-------|
| Master Prototype Blueprint | Approved Product Direction (Scope A governor) | On-disk: Approved Product Direction |
| CJ-C1 Product Definition | **Product Owner Approved** | Banner may still say Ready for Approval — do not sync in this assignment |
| CJ-C2 Commercial Module Catalogue | **Product Owner Approved** | Same |
| CJ-C3 Roles & Permissions | **Product Owner Approved** | Same |
| Prototype vs Commercial Scope Matrix | **Product Owner Approved** | Same |
| CJ Clarification Register | **Document Approved** | Individual clarification rows may remain Open / Assumed |
| CJ-CROSS-MODULE-DEPENDENCY-CM01-CM05 | Ready for Product Owner Review | Not claimed PO-approved here |
| CJ-SPEC-CM-02 | **Product Owner Approved** | |
| CJ-SPEC-CM-03 | **Product Owner Approved** | |
| CJ-SPEC-CM-04 | **Product Owner Approved** | |
| CJ-SPEC-CM-05 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes) |
| CJ-SPEC-CM-01 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes + targeted clarifications) |
| CJ-SPEC-CM-06 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; findings closed); implementation authorised |
| CJ-SPEC-CM-07 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; findings closed); implementation authorised |
| CJ-SPEC-CM-08 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; findings closed); implementation authorised |
| CJ-SPEC-CM-09 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; Minors closed); implementation authorised |
| CJ-SPEC-CM-10 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; Minors closed); implementation authorised |
| CJ-SPEC-CM-11 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; Minors closed); implementation authorised |
| CJ-SPEC-CM-12 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; refinements closed); implementation authorised |
| CJ-SPEC-CM-13 | **Product Owner Approved** | PO Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; refinements closed); implementation authorised |
| CJ-SPEC-CM-14 | **Product Owner Approved** | PO Approved 7 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; refinements closed); implementation authorised |
| CJ-SPEC-CM-15 | **Product Owner Approved** | PO Approved 7 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; refinements closed); implementation authorised |
| CJ-SPEC-CM-16 | **Product Owner Approved** | PO Approved 7 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes; refinements closed); implementation authorised; **CM-01–CM-16 catalogue SPECs complete** |
| CJ-SPEC-IAS | **Product Owner Approved** | PO Approved 7 December 2026 (explicit “Approved”); named subsystem; AG Implementation Planned; S1/S3 amendment pack binding for IAS |

---

## C. Module Implementation Register

Columns are independent. **Prototype presence ≠ implementation complete ≠ accepted.**

| CM | Module | Prototype presence (observation) | Spec status | Scope A impl status | Scope B spec depth | QA evidence | PO acceptance |
|----|--------|----------------------------------|-------------|---------------------|--------------------|-------------|---------------|
| CM-01 | Organisation & Locations | `locations.html` / `locations.js`; `js/core/seed.js` & `transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm01-tests.js`: 7/7; regression: 52/52; browser verified) | **Accepted (5 Dec 2026)** |
| CM-02 | Product & Catalogue | `products.html` / `products.js`; `tests/cm02-tests.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm02-tests.js`: 6/6; PO browser verified) | **Accepted (5 Dec 2026)** |
| CM-03 | Supplier Management | `suppliers.html` / `suppliers.js`; `tests/cm03-tests.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm03-tests.js`: 10/10; PO browser verified) | **Accepted (5 Dec 2026)** |
| CM-04 | Procurement | `purchase_orders.html` / `.js`; `tests/cm04-tests.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm04-tests.js`: 15/15; PO browser verified) | **Accepted (5 Dec 2026)** |
| CM-05 | Goods Receipt | `grn_list.html` / `grn_list.js` / `index.html` / `app.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm05-tests.js`: 12/12; regression: 40/40; browser verified) | **Accepted (5 Dec 2026)** |
| CM-06 | Barcode & Tagging | `barcode.html` / `barcode.js`; `js/core/seed.js` & `transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm06-tests.js`: 8/8; regression: 59/59; PO browser verified) | **Accepted (5 Dec 2026)** |
| CM-07 | Inventory Management | `inventory.html` / `inventory.js`; `js/core/transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm07-tests.js`: 6/6; regression: 67/67; PO browser verified) | **Accepted (5 Dec 2026)** |
| CM-08 | Stock Operations | `stock_operations.html` / `.js`; `js/core/seed.js` & `transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm08-tests.js`: 7/7; regression: 73/73; PO browser verified) | **Accepted (5 Dec 2026)** |
| CM-09 | Customer Management | `customers.html` / `customers.js`; `sale.js`; `sidebar.js`; `js/core/transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm09-tests.js`: 7/7; regression: 87/87; browser verified) | **Accepted (5 Dec 2026)** |
| CM-10 | Sales & Billing | `sale.html` / `sale.js`; `sales_history.html` / `.js`; `returns.html` / `.js`; `js/core/transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm10-tests.js`: 6/6; regression: 93/93; browser E2E verified) | **Accepted (5 Dec 2026)** |
| CM-11 | Pricing & Discounts | `pricing.html` / `pricing.js`; `sale.js`; `sidebar.js`; `js/core/seed.js` & `transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm11-tests.js`: 5/5; regression: 98/98; PO accepted) | **Accepted (7 Dec 2026)** |
| CM-12 | Operational Finance | `payments.html` / `payments.js`; `sidebar.js`; `returns.js`; `js/core/seed.js`, `calculations.js` & `transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm12-tests.js`: 5/5; regression: 103/103; PO accepted) | **Accepted (7 Dec 2026)** |
| CM-13 | Store Performance & P&L | `performance.html` / `performance.js`; `sidebar.js`; `js/core/calculations.js` & `transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm13-tests.js`: 5/5; regression: 108/108; PO accepted) | **Accepted (7 Dec 2026)** |
| CM-14 | Reporting & Insights | `dashboard.html` / `dashboard.js`; `sidebar.js`; `js/core/transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm14-tests.js`: 4/4; regression: 112/112; PO browser verified) | **Accepted (7 Dec 2026)** |
| CM-15 | Notifications & Alerts | `notifications.html` / `notifications.js`; `sidebar.js`; `dashboard.js`; `js/core/seed.js`, `transactions.js` & `ui-helpers.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm15-tests.js`: 3/3; regression: 115/115; PO browser verified) | **Accepted (7 Dec 2026)** |
| CM-16 | Admin & Configuration | `settings.html` / `settings.js`; `sidebar.js`; `js/core/seed.js` & `transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC) | **Recorded — pass** (`cm16-tests.js`: 3/3; regression: 118/118; PO browser verified) | **Accepted (7 Dec 2026)** |
| **IAS** | Integrated Accounting Subsystem (named; no CM#) | `accounting.html` / `accounting.js`; `sidebar.js`; `styles.css`; `js/core/accounting.js`, `seed.js`, `state.js` & `transactions.js` | **Approved** | **Accepted** | Approved (CJ-SPEC-IAS) | **Recorded — pass** (`ias-tests.js`: 13/13; full regression: 18/18 suites; browser UI & re-QA verified) | **Accepted (7 Dec 2026)** |

**CM-01 through CM-10 are Product Owner Accepted (5 December 2026)** and **CM-11 through CM-16 + IAS are Product Owner Accepted (7 December 2026)** following automated test passes (18/18 suites), independent review (**Compliant**), and PO verification.

---

## D. Decision Register

Seeded from suite governance; not a replacement for the Clarification Register.

| Decision ID | Description | Status | Owner | Impacted modules | Resolution |
|-------------|-------------|--------|-------|------------------|------------|
| GOV-01 | Dual Scope A/B authority (Blueprint vs CJ-C1/C2) | Closed | PO / Architect | All | Documented in product README and CJ suite |
| GOV-02 | CM-01–CM-16 commercial numbering | Closed | PO | All | CJ-C2 |
| GOV-03 | CM-05 implementation freeze until spec approved | Closed | PO | CM-05 | Freeze applied until CJ-SPEC-CM-05 approved; **lifted 5 December 2026** upon Product Owner Approval (Workflow §5) |
| GOV-04 | After CM-05, next Cursor spec = CM-01 | Closed | PO | CM-01 | Multi-store foundation; **fulfilled** — CJ-SPEC-CM-01 Product Owner Approved 5 December 2026; then CM-06–CM-16 Approved; **CM-01–CM-16 catalogue SPECs complete** |
| GOV-05 | AG continues CM-02 acceptance + CM-03/CM-04 impl | Closed | PO | CM-02–04 | Scope A implemented; remaining gate = **PO acceptance** |
| CJ-* | Individual business clarifications | See Clarification Register | PO | Varies | Many remain Open / Assumed |
| **DEC-NEW-08a** | Cash/bank account master catalogue owner | **Closed — Option A (CM-16)** | PO | CM-16, IAS, CM-10/12 | Decision + formalisation pack **PO Approved** 8 Dec 2026; implementation **PO Accepted** 8 Dec 2026 (with live browser QA limitation noted); balances IAS; modes ≠ masters; bank recon = DEC-NEW-08 Open |
| **DEC-PROTO-01** | Hybrid GRN Receiving and Inventory Control Policy | **Implemented — Acceptance Pending** | PO / AG | CM-05, CM-07, CM-15, CM-16 | Amendment pack PO Approved 12 Dec 2026; Scope A implemented & QA recorded (`BOP-HYBRID-GRN-NONCATALOGUE-COMPLETION.md`); awaiting PO acceptance |
| **DEC-PROTO-02** | Temporary Saleable Items and Non-Saleable Items | **Implemented — Acceptance Pending** | PO / AG | CM-02, CM-05, CM-07, CM-10, CM-12, CM-06 | Amendment pack PO Approved 12 Dec 2026; Scope A implemented & QA recorded (`BOP-HYBRID-GRN-NONCATALOGUE-COMPLETION.md`); awaiting PO acceptance |

---

## E. Dependency Register

High-level (detail: `docs/product/cj/CJ-CROSS-MODULE-DEPENDENCY-CM01-CM05.md`).

| From | Depends on | Nature | Notes |
|------|------------|--------|-------|
| CM-03 | CM-01 (commercial) | Org context | Soft for early demo |
| CM-04 | CM-02, CM-03 | Active SKUs + suppliers | Approved specs |
| CM-05 | CM-02, CM-03, CM-04 | Receipt posts stock; PO fulfilment | Spec **Product Owner Approved** (5 Dec 2026); impl unfrozen — Implementation Planned |
| CM-06 | CM-02, CM-05, CM-07, CM-16 | Identity labels; print ≠ stock; Scope A resolve = CM-06 Register | Spec **Product Owner Approved** (5 Dec 2026); impl authorised — Implementation Planned |
| CM-07 | CM-01, CM-02, CM-05, CM-06; reflects CM-08/CM-10 | Inventory ledger, cost basis, history | Spec **Product Owner Approved** (5 Dec 2026); impl authorised — Implementation Planned |
| CM-08 | CM-01, CM-07 (reflect); CM-02 SKUs; CM-05 feeds WH for Scenario C narrative | Transfer/count/adjust/damage process docs | Spec **Product Owner Approved** (5 Dec 2026); impl authorised — Implementation Planned |
| CM-09 | CM-01; CM-10 (Assumed sale-link); CM-12 (balance display) | Customer master; walk-in constraint | Spec **Product Owner Approved** (5 Dec 2026); impl authorised — Implementation Planned |
| CM-10 | CM-01, CM-02, CM-07, CM-09; CM-11 Approved; CM-12 Approved (settlement) | Sales invoice/cart/estimate/hold/return; Scenario D/F | Spec **Product Owner Approved** (5 Dec 2026); impl authorised — Implementation Planned |
| CM-11 | CM-02 (SKU + price reference); CM-10 consume; CM-07/05 cost read; CM-16 hooks | Selling price + discount policy; price history | Spec **Product Owner Approved** (5 Dec 2026); impl authorised — Implementation Planned |
| CM-12 | CM-10 triggers; CM-09/CM-03 outstanding; CM-04 optional → CM-05 payable; CM-07 cost read; CM-13 expense/P&L consumer | Ops receipts/AR/AP/refunds/expenses | Spec **Product Owner Approved** (5 Dec 2026); impl authorised — Implementation Planned |
| CM-13 | CM-01 store/org; CM-10 sale/return facts; CM-07 COGS/value; CM-12 expense recognition; CM-14 presentation consumer | P&L formulas; store/consolidated profitability | Spec **Product Owner Approved** (5 Dec 2026); impl authorised — Implementation Planned |
| CM-14 | CM-13 outputs (shell/navigate-to Store Comparison & P&L; PL-032); CM-10/07/08/12/04/05/01/02 facts; CM-15 alert summaries | Dashboards + cross-module reports (present CM-13; no formula ownership; no parallel P&L catalogue) | Spec **Product Owner Approved** (7 Dec 2026); impl authorised — Implementation Planned |
| CM-15 | Source-module events (CM-04/05/07/08/12/10+); CM-14 summary consumer; CM-01 scope; CM-16 threshold hooks Assumed | Notification centre + alert instances/read state + rule presentation (not source ledgers; not CM-14 engine) | Spec **Product Owner Approved** (7 Dec 2026); impl authorised — Implementation Planned |
| CM-16 | CJ-C3 semantics; CM-01 masters; CM-02/06/08/10/11/12/15 consumers | Config catalogue + roles/users container; non-discount threshold/tax/numbering/reason/return/schema/payment-mode hooks; discount link-only → CM-11 | Spec **Product Owner Approved** (7 Dec 2026); impl authorised — Implementation Planned (Scope A Partial/Simulate) |
| Post-catalogue | Clarifications / Scope A acceptance / Scope B depth | Programme beyond CM-01–CM-16 SPECs | Catalogue SPECs complete; Opens remain living |
| Multi-store ops | CM-01 | Locations model | CM-01 spec **Product Owner Approved** (5 Dec 2026); Scope A impl **Implementation Planned** |

---

## F. Issue and Risk Register

| ID | Item | Severity | Owner | Status |
|----|------|----------|-------|--------|
| R-01 | On-disk status banners lag PO approval for CJ-C1–C3, Matrix, CM-02–04 | Low | Docs agent | Open — banner sync not authorised in governance assignment |
| R-02 | CM-05 prototype files pre-date approved spec; impl must align to CJ-SPEC-CM-05 | Medium | AG | Closed — aligned to CJ-SPEC-CM-05 (12/12 CM-05 tests pass; browser UI check not performed) |
| R-03 | QA suite files exist for CM-02–04 but pass/fail evidence not recorded in control doc | Medium | AG QA | **Closed** — recorded 5 Dec 2026 (6+10+15 pass); browser verification still optional/not claimed |
| R-04 | Open clarifications may still constrain CM-02–05 behaviour | Medium | PO / Cursor | Living register |
| R-05 | CM-05 Receive Goods UI: Add Manual Item / Add Item defects (DEF-CM05-01/02) | High | AG | **Closed** — FIX-01 (`BOP.ui.formatCurrency`); AG `cm05-tests.js` 12/12; Cursor browser re-QA pass 8 Dec 2026 (modal open/add/close, Inactive excluded, Add Item). Evidence: `docs/qa/BOP-CM05-RECEIVE-ITEMS-FIX-COMPLETION.md` |
| R-06 | 11 Dec 2026 CM-08 movement-history work has no recorded completion/QA report; control still cites earlier 7/7 acceptance evidence | Medium | AG QA | **Closed** — `tests/cm08-tests.js` re-run & passed 12 Dec 2026 (`docs/qa/BOP-HYBRID-GRN-NONCATALOGUE-COMPLETION.md`) |
| R-07 | Hybrid GRN and non-catalogue modifications must not be implemented against unamended approved specs | Medium | PO / Cursor | **Closed** — PO approved amendment pack 12 Dec 2026; implemented & QA recorded in `docs/qa/BOP-HYBRID-GRN-NONCATALOGUE-COMPLETION.md` |

---

## G. Milestone Register

| Milestone | Acceptance criteria | Test evidence | Completion | Commit |
|-----------|---------------------|---------------|------------|--------|
| Governance system established | Agents, skills, rules, control docs present | N/A (docs) | In progress this assignment | — |
| CM-02 PO acceptance | Per approved CJ-SPEC-CM-02 + PO | Automated 6/6 pass recorded | **Acceptance Pending** | — |
| CM-03/CM-04 Scope A impl + PO acceptance | Per approved specs + PO | Automated 10/10 + 15/15 pass recorded | **Impl done; Acceptance Pending** | — |
| CM-05 spec approved | PO approval of CJ-SPEC-CM-05 | N/A (docs / chat approval) | **Complete** — 5 December 2026 | Not required |
| CM-01 spec approved | PO approval of CJ-SPEC-CM-01 | N/A (docs / chat approval) | **Complete** — 5 December 2026 | Not required |
| CM-06 spec approved | PO approval of CJ-SPEC-CM-06 | N/A (docs / chat approval) | **Complete** — 5 December 2026 | Not required |
| CM-07 spec approved | PO approval of CJ-SPEC-CM-07 | N/A (docs / chat approval) | **Complete** — 5 December 2026 | Not required |
| CM-08 spec approved | PO approval of CJ-SPEC-CM-08 | N/A (docs / chat approval) | **Complete** — 5 December 2026 | Not required |
| CM-09 spec approved | PO approval of CJ-SPEC-CM-09 | N/A (docs / chat approval) | **Complete** — 5 December 2026 | Not required |
| CM-10 PO Approved | CJ-SPEC-CM-10 Product Owner Approved; Scope A Implementation Planned | N/A (docs) | **Product Owner Approved** — 5 December 2026 | AG may plan/implement CM-10 |
| CM-11 PO Approved | CJ-SPEC-CM-11 Product Owner Approved; Scope A Implementation Planned | N/A (docs) | **Product Owner Approved** — 5 December 2026 | AG may plan/implement CM-11 |
| CM-12 PO Approved | CJ-SPEC-CM-12 Product Owner Approved; Scope A Implementation Planned | N/A (docs) | **Product Owner Approved** — 5 December 2026 | AG may plan/implement CM-12 |
| CM-13 PO Approved | CJ-SPEC-CM-13 Product Owner Approved; Scope A Implementation Planned | N/A (docs) | **Product Owner Approved** — 5 December 2026 | AG may plan/implement CM-13 |
| CM-14 PO Approved | CJ-SPEC-CM-14 Product Owner Approved; Scope A Implementation Planned | N/A (docs) | **Product Owner Approved** — 7 December 2026 | AG may plan/implement CM-14 |
| CM-15 PO Approved | CJ-SPEC-CM-15 Product Owner Approved; Scope A Implementation Planned | N/A (docs) | **Product Owner Approved** — 7 December 2026 | AG may plan/implement CM-15 |
| CM-16 PO Approved | CJ-SPEC-CM-16 Product Owner Approved; Scope A Implementation Planned (Partial/Simulate) | N/A (docs) | **Product Owner Approved** — 7 December 2026 | AG may plan/implement CM-16; **CM-01–CM-16 catalogue SPECs complete** |
| IAS PO Approved | CJ-SPEC-IAS Product Owner Approved; Scope A Implementation Planned | N/A (docs) | **Product Owner Approved** — 7 December 2026 | AG may plan/implement IAS; see antigravity/BOP-IAS-AG-HANDOVER.md |
| DEC-NEW-08a formalisation PO Approved | Option A CM-16 catalogue; Spec Reviewer Pass; pack PO Approved; AG Implementation Planned | N/A (docs) | **Product Owner Approved** — 8 December 2026 | AG may implement Bank/Cash Account Master; **no bank recon** (DEC-NEW-08 Open) |
| DEC-NEW-08a implementation PO Accepted | Bank/Cash Account Master (CM-16 CFG-028/029, IAS-AC-11a–d, S3-f 2a); Cursor Compliant; PO Accepted | `docs/qa/BOP-DEC-NEW-08a-IMPLEMENTATION-COMPLETION.md` | **Product Owner Accepted** — 8 December 2026 | Accepted with live browser QA limitation noted; DEC-NEW-08 bank recon remains Open |
| Hybrid GRN and non-catalogue amendment pack | PO approval of amendment proposals before spec-body application and before AG implementation | `docs/qa/BOP-HYBRID-GRN-NONCATALOGUE-COMPLETION.md` | **PO Approved & Implemented (Acceptance Pending)** — 12 December 2026 | 12/12 new suite + 14 regression suites + 4 browser flows pass |

---

## H. Agent Activity (significant only)

| Date | Event |
|------|-------|
| 2026-12-05 | Governance pack authorised: Cursor agents/skills/rules; Antigravity portable playbooks; project control seeded |
| 2026-12-05 | PO Approved CJ-SPEC-CM-05; CM-05 impl freeze lifted; Scope A = Implementation Planned (not Accepted) |
| 2026-12-05 | Next Cursor specification: CM-01 Organisation & Locations |
| 2026-12-05 | CJ-SPEC-CM-01 drafted (Specification In Progress / not PO Approved); control + product README linked |
| 2026-12-05 | CJ-SPEC-CM-01 Spec Reviewer Minors closed → Specification Review / Ready for PO Review (not PO Approved) |
| 2026-12-05 | CJ-SPEC-CM-01 targeted PO clarifications (LOC-023/024, LOCV-010, fictional seed names); Spec Reviewer Pass with notes → Ready for PO Review (not PO Approved); CM-01 impl not authorised |
| 2026-12-05 | PO Approved CJ-SPEC-CM-01 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); next Cursor spec TBD |
| 2026-12-05 | CJ-SPEC-CM-06 drafted (Specification In Progress / not PO Approved); control + product README linked; next Cursor = CM-06 |
| 2026-12-05 | CJ-SPEC-CM-06 Spec Reviewer Major + Minors closed → Ready for Product Owner Review (not PO Approved); CM-06 impl not authorised; CM-01–CM-05 bodies not amended |
| 2026-12-05 | PO Approved CJ-SPEC-CM-06 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-06; next Cursor spec TBD (CM-07+) |
| 2026-12-05 | CJ-SPEC-CM-07 drafted (Specification In Progress / not PO Approved); control + product README linked; next Cursor = CM-07; CM-07 impl not authorised; CM-01–CM-06 bodies not amended |
| 2026-12-05 | CJ-SPEC-CM-07 Spec Reviewer Major + Minors closed → Ready for Product Owner Review (not PO Approved); CM-07 impl not authorised; CM-01–CM-06 bodies not amended |
| 2026-12-05 | PO Approved CJ-SPEC-CM-07 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-07; next Cursor spec TBD (CM-08+) |
| 2026-12-05 | CJ-SPEC-CM-08 drafted (Specification In Progress / not PO Approved); control + product README linked; next Cursor = CM-08; CM-08 impl not authorised; CM-01–CM-07 bodies not amended |
| 2026-12-05 | CJ-SPEC-CM-08 Spec Reviewer Major + Minors 1–5 closed → Ready for Product Owner Review (not PO Approved); CM-08 impl not authorised; CM-01–CM-07 bodies not amended |
| 2026-12-05 | PO Approved CJ-SPEC-CM-08 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-08; next Cursor spec TBD (CM-09+) |
| 2026-12-05 | CJ-SPEC-CM-09 drafted (Specification In Progress / not PO Approved); control + product README linked; next Cursor = CM-09; CM-09 impl not authorised; CM-01–CM-08 bodies not amended |
| 2026-12-05 | CJ-SPEC-CM-09 Spec Reviewer Minors 1–6 closed → Ready for Product Owner Review (not PO Approved); CM-09 impl not authorised; CM-01–CM-08 bodies not amended |
| 2026-12-05 | PO Approved CJ-SPEC-CM-09 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-09; next Cursor spec TBD (CM-10+) |
| 2026-12-05 | CJ-SPEC-CM-10 drafted (Specification In Progress / not PO Approved); control + product README linked; next Cursor = CM-10; CM-10 impl not authorised; CM-01–CM-09 bodies not amended |
| 2026-12-05 | CJ-SPEC-CM-10 Spec Reviewer Pass with notes; Minors closed → **Ready for Product Owner Review** (not PO Approved); CM-10 impl not authorised; CM-01–CM-09 bodies not amended |
| 2026-12-05 | CJ-SPEC-CM-10 pre-PO refinement (coordination §11.6, Draft returnable cap, cash≠credit, held consume, Appr/SoD, AC 18–23); Spec Reviewer re-review Pass with notes; directed Minors closed; still **Ready for PO Review** — **NOT** PO Approved; impl not authorised; CM-01–CM-09 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-05 | PO Approved CJ-SPEC-CM-10 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-10; next Cursor spec TBD (CM-11+); CM-01–CM-09 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-05 | CJ-SPEC-CM-11 drafted (Specification In Progress / not PO Approved); control + product README linked; next Cursor = CM-11 Spec In Progress; CM-11 impl not authorised; CM-10 remains Approved / Implementation Planned; CM-01–CM-10 / CJ-C* not amended |
| 2026-12-05 | CJ-SPEC-CM-11 Spec Reviewer Pass with notes; Minors closed → **Ready for Product Owner Review** (not PO Approved); CM-11 impl not authorised; CM-01–CM-10 / CJ-C* not amended |
| 2026-12-05 | PO Approved CJ-SPEC-CM-11 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-11; next Cursor spec TBD (CM-12+); CM-01–CM-10 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-05 | CJ-SPEC-CM-12 drafted (Specification In Progress / not PO Approved); control + product README linked; next Cursor = CM-12 Spec In Progress; CM-12 impl not authorised; CM-11 remains Approved / Implementation Planned; CM-01–CM-11 / CJ-C* not amended |
| 2026-12-05 | CJ-SPEC-CM-12 Spec Reviewer Pass with notes; Major + Minors closed → **Ready for Product Owner Review** (not PO Approved); CM-12 impl not authorised; CM-01–CM-11 / CJ-C* not amended |
| 2026-12-05 | CJ-SPEC-CM-12 pre-PO refinement (expense≠cash Unpaid/Paid; Assumed GRN→payable OF-012a); Spec Reviewer re-review Pass with notes; Minors closed; still **Ready for PO Review** — **NOT** PO Approved; impl not authorised; Opens/Assumeds not closed; CM-01–CM-11 / CJ-C* not amended |
| 2026-12-05 | CJ-SPEC-CM-12 final clarification: OF-012a **per-unit** receipt cost + numerical example; OF-023d Unpaid→Paid once (mode/date/actor/audit; no double expense); Spec Reviewer re-review; still **Ready for PO Review** — **NOT** PO Approved; impl not authorised |
| 2026-12-05 | PO Approved CJ-SPEC-CM-12 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-12; next Cursor spec TBD (CM-13+); CM-01–CM-11 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-05 | PO decision: next Cursor module = CM-13; CJ-SPEC-CM-13 drafted (Specification In Progress / not PO Approved); control + product README linked; CM-13 impl not authorised; CM-12 remains Approved / Implementation Planned; CM-01–CM-12 / CJ-C* not amended |
| 2026-12-05 | CJ-SPEC-CM-13 targeted patches after Spec Reviewer Phase 2 Fail (M1 period membership; M2 COGS vs return; Minors); remains **Specification In Progress**; re-review awaited; not PO Approved; impl not authorised; Opens not closed; CM-01–CM-12 / CJ-C* not amended |
| 2026-12-05 | CJ-SPEC-CM-13 Spec Reviewer re-review **Pass with notes** → **Ready for Product Owner Review** (not PO Approved); CM-13 impl not authorised; Opens/Assumeds not closed; CM-01–CM-12 / CJ-C* not amended |
| 2026-12-05 | PO Approved CJ-SPEC-CM-13 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-13; next Cursor spec TBD (CM-14+); CM-01–CM-12 / CJ-C* not amended; Opens/Assumeds not closed |
| — | CM-02 acceptance + CM-03/CM-04 impl: Antigravity active |
| 2026-12-05 | CM-05 end-to-end Scope A delivery complete: `js/core/transactions.js`, `app.js`, `grn_list.html`, `grn_list.js`, `tests/cm05-tests.js`; 52/52 automated tests pass; independent review findings fixed; Acceptance Pending |
| 2026-12-05 | PO clarified CM-02–04 already implemented; control updated to Acceptance Pending with recorded automated pass (6+10+15); not Product Owner Accepted |
| 2026-12-05 | CM-01 end-to-end Scope A delivery complete: `locations.html`, `locations.js`, `sidebar.js`, `js/core/seed.js`, `js/core/transactions.js`, `tests/cm01-tests.js`; 59/59 automated tests pass; independent review Compliant; Acceptance Pending |
| 2026-12-05 | CM-06 end-to-end Scope A delivery complete: `barcode.html`, `barcode.js`, `js/core/seed.js`, `js/core/transactions.js`, `tests/cm06-tests.js`; 67/67 automated tests pass; independent review Compliant; Acceptance Pending |
| 2026-12-05 | CM-07 end-to-end Scope A delivery complete: `inventory.html`, `inventory.js`, `js/core/transactions.js`, `tests/cm07-tests.js`; 73/73 automated tests pass; independent review Compliant; Acceptance Pending |
| 2026-12-05 | CM-08 end-to-end Scope A delivery complete: `stock_operations.html`, `stock_operations.js`, `sidebar.js`, `js/core/seed.js`, `js/core/transactions.js`, `tests/cm08-tests.js`; 80/80 automated tests pass; independent review gaps resolved; Acceptance Pending |
| 2026-12-05 | CM-09 end-to-end Scope A delivery complete: `customers.html`, `customers.js`, `sale.js`, `sidebar.js`, `js/core/transactions.js`, `tests/cm09-tests.js`; 87/87 automated tests pass; independent review Compliant; Acceptance Pending |
| 2026-12-05 | CM-10 end-to-end Scope A delivery complete: `sale.html`, `sale.js`, `sales_history.html`, `sales_history.js`, `returns.html`, `returns.js`, `sidebar.js`, `js/core/seed.js`, `js/core/transactions.js`, `tests/cm10-tests.js`; 93/93 automated tests pass; independent review Compliant; Acceptance Pending |
| 2026-12-05 | Product Owner Accepted CM-01–CM-10 (Scope A) following browser verification and 93/93 automated test pass; CM-11 (Pricing & Discounts) is Product Owner Approved and ready for Implementation Planned |
| 2026-12-05 | CM-11 end-to-end Scope A delivery complete: `pricing.html`, `pricing.js`, `sale.js`, `sidebar.js`, `js/core/seed.js`, `js/core/transactions.js`, `tests/cm11-tests.js`; 98/98 automated tests pass; independent review findings resolved; Acceptance Pending |
| 2026-12-05 | CM-13 independent implementation review vs CJ-SPEC-CM-13 (PO Approved): verdict **Gaps** — core P&L formulas / Scenario E / HO-separate / no silent CJ-32 allocation / refund≠second cut aligned; no material Scope B surface creep; gaps: BR-07 assigned-store enforcement, PL-031 as-of honesty, AC-13 Unavailable labelling, latent equal-split HO hook in calculations; browser QA not run; remains Acceptance Pending (not PO Accepted) |
| 2026-12-07 | PO decision: next Cursor module = CM-14; CJ-SPEC-CM-14 drafted (Specification In Progress / not PO Approved); control + product README linked; CM-14 impl not authorised; Spec Reviewer not invoked (Phase 1 stop); CM-13 remains Approved / Acceptance Pending; CM-01–CM-13 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-07 | CJ-SPEC-CM-14 targeted patches after Spec Reviewer findings (M1 shell/navigate-to CM-13; M2 PL-032; M3 Net Sales/GP/OP + CJ-36 ACs; Minors); remains **Specification In Progress**; re-review awaited; not Ready for PO Review; Opens not closed; CM-01–CM-13 / CJ-C* not amended |
| 2026-12-07 | CJ-SPEC-CM-14 Spec Reviewer re-review **Pass with notes** → **Ready for Product Owner Review** (not PO Approved); CM-14 impl not authorised; Opens/Assumeds not closed; CM-01–CM-13 / CJ-C* not amended |
| 2026-12-07 | PO Approved CJ-SPEC-CM-14 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-14; next Cursor spec TBD (CM-15+); CM-01–CM-13 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-07 | PO decision: next Cursor module = CM-15; CJ-SPEC-CM-15 drafted (Specification In Progress / not PO Approved); control + product README linked; CM-15 impl not authorised; Spec Reviewer not invoked (Phase 1 stop); CM-14 remains Approved / Implementation Planned; CM-01–CM-14 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-07 | CJ-SPEC-CM-15 targeted patches after Spec Reviewer findings (M1 Assumed predicates; M2 primary-family / no double-count; Minors); remains **Specification In Progress**; re-review awaited; not Ready for PO Review; Opens not closed; CM-01–CM-14 / CJ-C* not amended |
| 2026-12-07 | CJ-SPEC-CM-15 Spec Reviewer re-review **Pass with notes** → **Ready for Product Owner Review** (not PO Approved); CM-15 impl not authorised; Opens/Assumeds not closed; CM-01–CM-14 / CJ-C* not amended |
| 2026-12-07 | PO Approved CJ-SPEC-CM-15 (explicit “Approved”); Scope A = Implementation Planned (not Accepted); AG may plan/implement CM-15; next Cursor spec TBD (CM-16+); CM-01–CM-14 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-07 | PO decision: next Cursor module = CM-16; CJ-SPEC-CM-16 drafted (Specification In Progress / not PO Approved); control + product README linked; CM-16 impl not authorised; Spec Reviewer not invoked (Phase 1 stop); CM-15 remains Approved / Acceptance Pending; CM-01–CM-15 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-07 | CJ-SPEC-CM-16 targeted patches after Spec Reviewer findings (M1 discount-exception link-only / non-discount gates; M2 Assumed payment modes; Minors m1–m6 incl. CFG-* rename); remains **Specification In Progress**; re-review awaited; not Ready for PO Review; Opens not closed; CM-01–CM-15 / CJ-C* not amended |
| 2026-12-07 | CJ-SPEC-CM-16 Spec Reviewer re-review **Pass with notes** → **Ready for Product Owner Review** (not PO Approved); CM-16 impl not authorised; Opens/Assumeds not closed; CM-01–CM-15 / CJ-C* not amended |
| 2026-12-07 | PO Approved CJ-SPEC-CM-16 (explicit “Approved”); Scope A = Implementation Planned (Partial/Simulate; not Accepted); AG may plan/implement CM-16; **CM-01–CM-16 catalogue SPECs complete**; next Cursor TBD (clarifications / programme); CM-01–CM-15 / CJ-C* not amended; Opens/Assumeds not closed |
| 2026-12-07 | IAS Strategic Direction + SPEC drafting (DEC-NEW-27); Spec Reviewer Pass with notes; pre-approval Findings 1–6 correction pass |
| 2026-12-07 | PO Approved CJ-SPEC-IAS (explicit “Approved”); S1/S3 amendment pack binding for IAS; Scope A = **Implementation Planned** (not Accepted); AG handover + engineering plan published; Opens/Assumeds not closed; live CM-* banners not fully rewritten — IAS package prevails for IAS scope |
| 2026-12-07 | Antigravity implemented BOP IAS (Scope A, P0–P10): `js/core/accounting.js`, `accounting.html`/`accounting.js`, event hooks in `transactions.js`, `tests/ias-tests.js` (12/12), full 18-suite regression green, browser QA claimed 6/6; control briefly marked Compliant / Acceptance Pending |
| 2026-12-07 | Cursor independent implementation review vs CJ-SPEC-IAS: verdict **Gaps** — D-01 Ops↔IAS recon reads wrong CM-13 shape (`totalNetSales` vs `totals.netSales` → ops always 0); D-02 reverse excludes original from TB leaving only reversing Posted (net flip); D-03 stock-count IAS emit dead (`updated.deltaQty`); suite thin (does not catch D-01/D-02). Automated 12/12 + 18/18 reconfirmed. **Fix-before-PO**; not PO Accepted |
| 2026-12-07 | AG applied IAS D-01–D-04 refinements; Cursor re-review vs CJ-SPEC-IAS: verdict **Compliant** — recon uses `opsResult.totals`; TB includes Posted+Reversed (net-zero after reverse); stock-count emits `STOCK-COUNT`; AP tie-out via `getSupplierPayables`; suite hardened to 13/13. Automated reconfirmed 13/13 + 18/18. Residual non-blocking: sidebar IAS nav not role-gated (engine IAS-* perms still enforce). → **Acceptance Pending** (not PO Accepted) |
| 2026-12-08 | Demo final audit: §A Active priorities IAS row synced to **Accepted** to match Section C register / summary (7 Dec 2026). Residual DR-06 addressed in app: IAS nav + accounting page gated by IAS-V. |
| 2026-12-08 | **DEC-NEW-08a Option A** formalised: CM-16 owns Bank/Cash Account Master catalogue; IAS owns balances/books/OB; payment modes remain CFG-026; Spec Reviewer **Pass**; CJ-SPEC-CM-16 + CJ-SPEC-IAS + CJ-C2 + Scope Matrix + Clarification Register programme cross-ref updated; DEC-NEW-08 remains Open |
| 2026-12-08 | PO **Approved** DEC-NEW-08a formalisation pack (`BOP-DEC-NEW-08a-BANK-CASH-MASTER-FORMALISATION.md`); Antigravity **Implementation Planned** for Bank/Cash Account Master (CFG-028/029, IAS-AC-11a–d, S3-f 2/2a); **do not** implement bank reconciliation (DEC-NEW-08 Open) |
| 2026-12-08 | Cursor independent implementation review vs DEC-NEW-08a / CM-16 CFG-028/029 / IAS-AC-11a–d / S3-f 2a: verdict **Gaps** (No-Pass for PO acceptance). Automated: cm16 5/5, ias 15/15, cm12 6/6 green; cm10 has no master-settlement test; no AG completion report; S3-f 2a mandatory only when `strictMasterRequired` (API can default master). **Fix-before-PO** |
| 2026-12-08 | AG applied DEC-NEW-08a FIX-01–FIX-05: unconditional Active master enforcement in `resolveSettlementBankCashAccount` and IAS `MANUAL`/`CONTRA` `1000`/`1010` validation; added Manual Journal master pickers in `accounting.js`; added CM-10 Test 8 (`tests/cm10-tests.js`). Automated: `cm16-tests.js` 5/5, `ias-tests.js` 15/15, `cm12-tests.js` 6/6, `cm10-tests.js` 8/8, `foundation-tests.js` 9/9, `_final-audit-chain.js` 0 findings. Browser QA not performed (Chrome DevTools unavailable). Completion report saved at `docs/qa/BOP-DEC-NEW-08a-IMPLEMENTATION-COMPLETION.md`. Status remains **Implementation Planned** (not PO Accepted). |
| 2026-12-08 | Cursor re-review vs DEC-NEW-08a FIX-01–05: verdict **Compliant** (Pass with limitations). Prior Gaps closed: settlement master always required; CM-10 Test 8; Manual/Contra master enforcement; completion report present. Residual: live browser QA not executed (honestly disclosed). Reconfirmed automated cm10 8/8, cm12 6/6, cm16 5/5, ias 15/15, foundation 9/9, audit chain 0 findings. **Not PO Accepted** — PO may accept-with-limitation or require browser evidence first. |
| 2026-12-08 | **Product Owner Accepted** DEC-NEW-08a Bank/Cash Account Master implementation (with live browser QA limitation noted in `docs/qa/BOP-DEC-NEW-08a-IMPLEMENTATION-COMPLETION.md`). DEC-NEW-08 (bank reconciliation) remains Open. |
| 2026-12-08 | Browser QA on Receive Goods (`index.html`): **DEF-CM05-01** Add Manual Item unwired (no handler in `app.js`); **DEF-CM05-02** Add Item works only with typed Active SKU/barcode/name (empty → validation toast; `NK-1002` add verified). AG defect handover published; risk **R-05** Open. CM-05 PO Accepted **not** revoked. |
| 2026-12-08 | Cursor independent review of AG DEF-CM05 fix draft: verdict **Gaps**. Intent OK (Active catalogue modal + datalist; `type="button"`; GR-004 framing). Blocking defect: `renderManualPickerRows` calls undefined `formatCurrency` → modal never gets `.open`. Browser: Manual click fails; Add Item `NK-1003` pass; datalist 29 Active options; `cm05-tests.js` 12/12 unchanged. **Fix-before-close R-05**; no Section C status change. |
| 2026-12-08 | Cursor instructed AG **FIX-01** on handover (`BOP-CM05-RECEIVE-ITEMS-DEFECT-HANDOVER.md`): replace `formatCurrency` with `BOP.ui.formatCurrency` in `renderManualPickerRows`; mandatory browser re-QA + short `docs/qa/` completion note before R-05 close. |
| 2026-12-08 | AG applied FIX-01; completion note `docs/qa/BOP-CM05-RECEIVE-ITEMS-FIX-COMPLETION.md` (browser pending on AG side). Cursor re-review **Compliant**: code OK; Cursor CDP browser re-QA passed mandatory steps; R-05 **Closed**. CM-05 PO Accepted unchanged (post-acceptance defect only). |
| 2026-12-11 | Cursor consolidated final product plan for existing approved direction plus two prototype modifications (Hybrid GRN; Temporary and Non-Catalogue Items). Amendment pack prepared; approved CJ-SPEC bodies not rewritten; application code not modified; AG implementation of the modifications not authorised. CJ-49/50/51 recorded Open. |
| 2026-12-12 | PO explicitly approved amendment pack (`BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS.md`). Antigravity implemented Phases 1–7 (Hybrid GRN classification, Pending Approval/Approve/Reject/Return-to-Draft/Governed Correction, Central Ops notices, CM-16 unset cost tolerance, Temporary Saleable & Non-Saleable items, CM-10 controlled sale route, CM-12 non-saleable expense). QA: `hybrid-grn-noncatalogue-tests.js` 12/12 PASS, 14 regression suites PASS (incl. `cm08-tests.js`), browser QA 4/4 flows PASS (0 console errors). Completion report: `docs/qa/BOP-HYBRID-GRN-NONCATALOGUE-COMPLETION.md`. Status: **Acceptance Pending**. |
| 2026-12-12 | Cursor independent implementation review vs amendment pack / roadmap Phases 1–7 / plan §I ACs (DEC-PROTO-01/02): verdict **Gaps** (minor). Core hybrid GRN + temporary/non-saleable paths align to plan; automated `hybrid-grn-noncatalogue-tests.js` reconfirmed **12/12**; claimed regressions reconfirmed green; pre-existing cm07/09/10/13/14 baseline failures unchanged (DEC-NEW-08a settlement wiring). Defect **D-01**: receiver `quantityMismatch` flag has engine support only — no Receive Goods UI and not covered by HGRN-06 suite (product mismatch + over-receipt covered). Residual notes: independent browser re-QA not run this review; approved CJ-SPEC bodies still not body-amended; amendment file banner lag. Opens CJ-49/50/51 not silently closed. **Accept-with-limitations** (PO) or fix D-01 first. DEC-PROTO-01/02 remain **Acceptance Pending** (not PO Accepted). |
| 2026-12-12 | Cursor AG handover for review gaps: `docs/governance/antigravity/BOP-HYBRID-GRN-REVIEW-FIX-HANDOVER.md` — **DEF-HYBRID-01** quantity-mismatch UI (D-01); **DEF-HYBRID-02** screenshot defect: unresolved-inspection checkbox routes to Pending Approval but does not post unresolved qty to Hold on Approve (HGRN-09 / UI label). Fix-before-PO preferred; not PO Accepted. |
| 2026-12-12 | Cursor re-review of AG DEF-HYBRID-01/02 fixes: verdict **Compliant**. Quantity-mismatch checkbox + payload/banner wired; `QTY_MISMATCH` top-level; unresolved remainder → Hold in `applyCompletedGrnEffects`; suite hardened (HGRN-06/09 + F-03). Reconfirmed `hybrid-grn-noncatalogue-tests.js` **12/12** + prior green regressions; Cursor browser: banner shows Quantity Mismatch / Unresolved on checkbox toggle. Opens CJ-49/21 not closed. DEC-PROTO-01/02 remain **Acceptance Pending** (not PO Accepted). |

---

## I. Index of governance files

| File | Role |
|------|------|
| [STATUS-MODEL.md](./STATUS-MODEL.md) | Status vocabulary |
| [WORKFLOW-AND-HANDOVER.md](./WORKFLOW-AND-HANDOVER.md) | Process |
| [REPORTING-TEMPLATES.md](./REPORTING-TEMPLATES.md) | Report formats |
| [antigravity/README.md](./antigravity/README.md) | AG portable pack |
| [antigravity/BOP-IAS-AG-HANDOVER.md](./antigravity/BOP-IAS-AG-HANDOVER.md) | IAS → AG handover |
| [antigravity/BOP-IAS-IMPLEMENTATION-PLAN.md](./antigravity/BOP-IAS-IMPLEMENTATION-PLAN.md) | IAS Scope A engineering plan |
| [antigravity/BOP-CM05-RECEIVE-ITEMS-DEFECT-HANDOVER.md](./antigravity/BOP-CM05-RECEIVE-ITEMS-DEFECT-HANDOVER.md) | CM-05 Receive Items UI defects → AG (DEF-CM05-01/02) |
| [antigravity/BOP-HYBRID-GRN-REVIEW-FIX-HANDOVER.md](./antigravity/BOP-HYBRID-GRN-REVIEW-FIX-HANDOVER.md) | Hybrid GRN review gaps → AG (DEF-HYBRID-01/02; Hold + qty mismatch) |
| [../product/cj/BOP-FINAL-PRODUCT-PLAN.md](../product/cj/BOP-FINAL-PRODUCT-PLAN.md) | Consolidated product plan including the two prototype modifications |
| [../product/cj/BOP-IMPLEMENTATION-ROADMAP.md](../product/cj/BOP-IMPLEMENTATION-ROADMAP.md) | Current implementation sequence for those modifications |
| `AGENTS.md` (repo root) | Cursor entry index |
| `.cursor/rules/` | Project rules |
| `.cursor/agents/` | Cursor subagents |
| `.cursor/skills/` | Cursor skills |
