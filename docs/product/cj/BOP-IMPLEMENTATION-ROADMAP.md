# BOP — Implementation Roadmap

**Product:** BOP — Back Office Portal  
**Document type:** Implementation roadmap (product sequence, not an engineering task list)  
**Date:** 11 December 2026  
**Role:** Product Strategist  
**Status:** Ready for Product Owner review of the amendment pack  
**Related plan:** [BOP-FINAL-PRODUCT-PLAN.md](./BOP-FINAL-PRODUCT-PLAN.md)

This roadmap keeps the accepted warehouse-to-sales spine and sequences only the work needed for the two approved prototype modifications. It does not follow module numbering as the delivery order. It does not authorise Antigravity to implement until the Product Owner approves the amendment pack.

Blueprint Phases 0–9 remain the historical Scope A build sequence. That sequence is already delivered and accepted for CM-01–CM-16 and IAS. This document is the current product roadmap for the remaining prototype modifications.

---

## Baseline already in place

The warehouse-to-sales workflow already exists: catalogue, suppliers, purchase orders, goods receipt, barcodes, inventory, stock operations, customers, sales, returns, pricing, operational finance, P&L, reporting, notifications, configuration and IAS.

Later CM-08 movement-history work is implemented and is **not verified** by a recorded QA completion report. Regression of that work belongs in the modification QA, without redesign.

---

## Phase 0 — Amendment approval gate

| Field | Content |
|-------|---------|
| **Objective** | Obtain Product Owner approval of the formal amendment pack before any specification body is treated as changed for build |
| **Modules affected** | Documentation only: CM-02, CM-05, CM-06, CM-07, CM-10, CM-12, CM-15, CM-16 |
| **Prerequisites** | This plan and the amendment proposals |
| **Deliverables** | Product Owner decision on the amendment pack; confirmation or correction of CJ-50; direction on CJ-49 |
| **Acceptance criteria** | Explicit Product Owner approval of the amendment pack. Silence is not approval |
| **QA requirements** | None. This is a product gate |
| **Dependencies** | None beyond Product Owner review |

Antigravity implementation of the two modifications starts only after this gate.

---

## Phase 1 — Item identity for temporary and non-saleable goods

| Field | Content |
|-------|---------|
| **Objective** | Give receiving a stable identity for Temporary Saleable Items and Non-Saleable Items without polluting the permanent catalogue |
| **Modules affected** | CM-02 primarily; CM-16 numbering only if an existing series is reused |
| **Prerequisites** | Phase 0 approval |
| **Deliverables** | Temporary SKU identity and lifecycle (Active, Out of Stock, Closed); non-saleable identity and category; exclusion from permanent catalogue listing |
| **Acceptance criteria** | Temporary SKU is unique and not shown as a permanent catalogue product; non-saleable identity cannot be treated as a saleable product; history identities remain stable after later promotion or closure |
| **QA requirements** | Automated identity and catalogue-exclusion checks; confirm permanent product create/search still works |
| **Dependencies** | Existing CM-02 catalogue |

---

## Phase 2 — Hybrid GRN receiving and classification

| Field | Content |
|-------|---------|
| **Objective** | Keep routine PO-linked receipt fast, and hold exceptions until manager approval, while offering the two non-catalogue receiving choices |
| **Modules affected** | CM-05; CM-04 fulfilment remains driven by completed quantities; CM-16 cost-tolerance setting consumed |
| **Prerequisites** | Phase 1 identity; Phase 0 approval |
| **Deliverables** | Routine vs exception classification; Pending Approval; rejection/correction handling; Temporary Saleable Item and Non-Saleable Item receiving choices; governed completed-GRN correction path |
| **Acceptance criteria** | HGRN-01 to HGRN-07, HGRN-10 to HGRN-12, HGRN-14, HGRN-15; TMP-01; NS-01. Routine partial receipts still complete directly when within approved limits |
| **QA requirements** | Automated GRN lifecycle tests; role checks for BR-05 / BR-04 completion and BR-04 / BR-03 approval; no invented tolerance values |
| **Dependencies** | CM-02 identity; CM-04 PO outstanding quantity; CM-16 tolerance setting |

---

## Phase 3 — Inventory availability and bucket posting

| Field | Content |
|-------|---------|
| **Objective** | Post stock only when a GRN is Completed, into the correct buckets, and keep unsellable quantity out of Available |
| **Modules affected** | CM-07; CM-08 consumes the resulting Available / Damaged / Hold balances without redesign |
| **Prerequisites** | Phase 2 |
| **Deliverables** | Completion/approval posting for accepted, damaged and hold quantities; no Available post while Pending Approval; temporary quantity and location tracking; non-saleable quantity never Available |
| **Acceptance criteria** | HGRN-08, HGRN-09, HGRN-10; damaged and hold stock cannot be sold or transferred as Available; temporary stock remains traceable; non-saleable stock is not sellable |
| **QA requirements** | Automated bucket assertions; inventory visibility of Damaged and Hold; regression of existing GRN-to-inventory Scenario A |
| **Dependencies** | CM-05 completion and approval outcomes |

---

## Phase 4 — Notifications and manager attention

| Field | Content |
|-------|---------|
| **Objective** | Inform Central Operations of all GRNs, and show exception approvals to managers, without treating a notice as approval |
| **Modules affected** | CM-15; CM-05 events |
| **Prerequisites** | Phase 2 lifecycle states |
| **Deliverables** | Informational GRN notices for Central Operations; pending-approval attention for approving managers |
| **Acceptance criteria** | HGRN-13; reading a notice does not complete or approve a GRN; Draft pending attention remains available for unfinished receipts |
| **QA requirements** | Automated or browser check of notice audience and non-approval behaviour |
| **Dependencies** | CM-05 status events; CJ-50 audience mapping |

---

## Phase 5 — Counter sale, returns and barcode identity

| Field | Content |
|-------|---------|
| **Objective** | Let authorised staff sell Temporary Saleable Items through a controlled route, and keep Non-Saleable Items off the Sales Counter |
| **Modules affected** | CM-10; CM-09 walk-in/customer selection unchanged; CM-06 labelling of Temporary Saleable Items after Completed receipt; CM-11 discount policy unchanged |
| **Prerequisites** | Phases 1 and 3 |
| **Deliverables** | Controlled temporary-item lookup/scan; exclusion of temporary items from routine catalogue search; exclusion of non-saleable items from all Sales Counter routes; return history retained |
| **Acceptance criteria** | TMP-02, TMP-03, TMP-05, NS-02; permanent Active product sale still works; Damaged, Hold, pending-approval and non-saleable quantity cannot be sold |
| **QA requirements** | Browser sale of a temporary item; catalogue search exclusion; non-saleable exclusion; regression of Scenario D and Scenario F |
| **Dependencies** | Temporary identity; Available quantity after completion/approval |

---

## Phase 6 — Expense treatment, promotion and history

| Field | Content |
|-------|---------|
| **Objective** | Record non-saleable cost as expense, allow promotion of a Temporary Saleable Item, and preserve inventory and financial history |
| **Modules affected** | CM-12 expense treatment; CM-02 promotion; CM-07 / CM-10 / CM-13 history consumers. IAS remains a downstream consumer only |
| **Prerequisites** | Phases 1–5 |
| **Deliverables** | Non-saleable expense recognition using existing categories; promotion that preserves historical identity and references; history retained after Out of Stock, Closed, or non-saleable receipt |
| **Acceptance criteria** | TMP-04, NS-03, HIS-01; expense is not treated as sellable inventory cost or COGS; supplier reconciliation is not added |
| **QA requirements** | Automated history retention checks; expense record visible after non-saleable completion; promotion does not rewrite prior GRN or sale references |
| **Dependencies** | Completed non-saleable receipt; existing CM-12 expense register |

---

## Phase 7 — End-to-end warehouse-to-sales verification

| Field | Content |
|-------|---------|
| **Objective** | Prove the modified receiving rules and both non-catalogue paths on the complete operating journey |
| **Modules affected** | CM-02, CM-04, CM-05, CM-06, CM-07, CM-08, CM-10, CM-12, CM-15, plus regression of the accepted spine |
| **Prerequisites** | Phases 1–6 implemented |
| **Deliverables** | QA evidence for the section I scenarios in the final product plan; regression results; browser evidence for user-facing receiving, approval, inventory, catalogue and sale paths |
| **Acceptance criteria** | All HGRN, TMP, NS, HIS and REG scenarios pass with recorded evidence; existing routine warehouse-to-sales path still works |
| **QA requirements** | Automated suites, regression, browser checks, and cross-module stock/sale checks. Results must be recorded. Passing tests are not Product Owner acceptance |
| **Dependencies** | Completed modification implementation |

After Phase 7, Antigravity submits the completion report. Product Owner acceptance is a separate gate.

---

## Out of sequence / out of scope

- CM-12 supplier reconciliation redesign
- IAS redesign
- CM-08 redesign of the recent movement-history work
- New modules
- Commercial promotion of these prototype modifications

*End of BOP Implementation Roadmap.*
