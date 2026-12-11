# BOP Implementation & QA Completion Report — Hybrid GRN Receiving & Temporary / Non-Catalogue Items

**Date:** 12 December 2026  
**Authority:** Product Owner approval of `docs/product/cj/amendments/BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS.md` (DEC-PROTO-01, DEC-PROTO-02)  
**Plan & Roadmap:** `docs/product/cj/BOP-FINAL-PRODUCT-PLAN.md`, `docs/product/cj/BOP-IMPLEMENTATION-ROADMAP.md` (Phases 1–7)  
**Status:** **Implementation Complete — Ready for Product Owner Acceptance** (not yet PO Accepted)

---

## 1. Scope Implemented

### Modification 1 — Hybrid GRN Receiving & Inventory Control Policy (`DEC-PROTO-01`)
- **Routine vs Exception Classification (`evaluateGrnExceptions` in `js/core/transactions.js`):**
  - Routine PO-linked receipts within approved limits (`PO-linked`, matching product, `qty <= outstanding`, `cost <= PO cost + configured tolerance`, no unresolved inspection) complete directly via `BR-05` or store-scoped `BR-04`.
  - Exceptions (`DIRECT_GRN`, `OVER_RECEIPT`, `PRODUCT_MISMATCH`, `QTY_MISMATCH`, `COST_ABOVE_TOLERANCE`, `UNRESOLVED_INSPECTION`) route to **`Pending Approval`** with **zero** Available stock posting.
- **Approval, Rejection & Governed Correction (`approveGRN`, `rejectGRN`, `returnRejectedGRNToDraft`, `correctCompletedGRN`):**
  - `BR-05` is refused from self-approving exceptions (`HGRN-16`).
  - `BR-04` approves/rejects within assigned store scope; `BR-03` / `BR-01` approve/reject across locations.
  - `Rejected` GRNs retain rejection history and can be returned to `Draft` by authorised receivers.
  - Completed GRNs cannot be silently edited; `correctCompletedGRN` (`BR-01` / `BR-03`) reverses stock/PO fulfilment/non-saleable expense with full audit trail while preserving the original GRN.
- **CM-15 Notifications & Central Operations (`getAttentionAlerts`, `getCentralOpsNotices`, `markCentralOpsNoticeRead`):**
  - `Pending Approval` GRNs surface in `PENDING_APPROVAL` attention alerts (one primary family per object, no double-count).
  - Informational Central Operations notices (`BR-03` / `BR-01` per CJ-50) are emitted on Pending Approval, Completed, and Rejected events; marking read never approves or completes a GRN.
- **CM-16 Configuration (`grnCostTolerancePct`):**
  - Stored as `null` (unset) by default in `js/core/seed.js` and editable in `settings.js` without inventing a numeric value (`CJ-49` Open).

### Modification 2 — Temporary Saleable & Non-Saleable Items (`DEC-PROTO-02`)
- **CM-02 Item Identity (`js/core/transactions.js`, `products.html`, `products.js`):**
  - Reuses `state.products` via `itemType`: `'permanent'` | `'temporary_saleable'` | `'non_saleable'`.
  - Temporary Saleable Items (`TMP-####`) have lifecycle `'Active'` / `'Out of Stock'` / `'Closed'`, are excluded from permanent catalogue lists and routine search, and can be explicitly promoted (`promoteTemporaryToPermanent` by `BR-04` / `BR-03` / `BR-01`) or closed (`closeTemporarySaleableItem`) with history preserved.
  - Non-Saleable Items (`NS-####`) are recorded under non-saleable categories and excluded from all sale routes and barcode sales tags.
- **CM-05 / CM-07 / CM-12 / CM-10 / CM-06 Integration:**
  - `index.html` & `app.js` offer `+ Temporary Saleable Item` and `+ Non-Saleable Item` modals plus `Unresolved inspection / quality issue` checkbox and live Routine vs Exception banner.
  - Non-Saleable Items never post to `Available`, cannot be sold (`NS-02`), and record CM-12 operating expense (`Unpaid`) using existing categories (`Packaging` / `Other`) upon GRN completion (`NS-03`).
  - `sale.html` & `sale.js` exclude Temporary & Non-Saleable items from routine search and provide a controlled `Temporary Item Route` lookup (`TMP-02` / `TMP-03`).
  - `grn_list.html` & `grn_list.js` support `Pending Approval` / `Rejected` filters, inline Approve / Reject / Return to Draft, and Governed Correction.

---

## 2. Files Changed

- Core: `js/core/seed.js`, `js/core/transactions.js`
- UI: `index.html`, `app.js`, `grn_list.html`, `grn_list.js`, `products.html`, `products.js`, `sale.html`, `sale.js`, `notifications.js`, `settings.js`
- Tests: `tests/hybrid-grn-noncatalogue-tests.js` (new), plus Direct-GRN approval-gate alignment in `tests/cm05-tests.js`, `tests/cm06-tests.js`, `tests/cm07-tests.js`, `tests/cm12-tests.js`, `tests/foundation-tests.js`, `tests/ias-tests.js`

---

## 3. QA & Regression Evidence

### Automated Suites (Node.js)
- `node tests/hybrid-grn-noncatalogue-tests.js`: **12/12 PASS** (covers `HGRN-01`–`HGRN-17`, `TMP-01`–`TMP-06`, `NS-01`–`NS-04`, `HIS-01`, `REG-01`, `REG-02`)
- Regression suites passed after final edit:
  - `cm01-tests.js`: **PASS**
  - `cm02-tests.js`: **PASS**
  - `cm03-tests.js`: **PASS**
  - `cm04-tests.js`: **PASS**
  - `cm05-tests.js`: **PASS**
  - `cm06-tests.js`: **PASS**
  - `cm08-tests.js`: **PASS** (covers 11 Dec movement-history work under `R-06`)
  - `cm11-tests.js`: **PASS**
  - `cm12-tests.js`: **PASS**
  - `cm15-tests.js`: **PASS**
  - `cm16-tests.js`: **PASS**
  - `foundation-tests.js`: **PASS**
  - `ias-tests.js`: **PASS**
  - `_final-audit-chain.js`: **PASS** (0 findings)
- Note on pre-existing baseline failures (unchanged from commit `e088e5b` prior to this task): `cm07-tests.js` Test 2, `cm09-tests.js` Tests 3 & 7, `cm10-tests.js` Test 4, `cm13-tests.js` Test 1, `cm14-tests.js` Test 2 fail at baseline due to earlier `DEC-NEW-08a` `bankCashAccountId` requirement / `saveEstimate` `consolidatedItems` reference.

### Browser QA (`http://localhost:8765`)
- `index.html`: **PASS** (0 console errors) — created `TMP-0001` (`Bridal Tikka Demo`), completed Direct GRN -> routed to `Pending Approval` with toast & badge.
- `grn_list.html`: **PASS** (0 console errors) — `GRN-2026-0004` displayed as `Pending Approval`; `Approve` transitioned to `Completed`.
- `products.html`: **PASS** (0 console errors) — 30 permanent SKUs in main table (`TMP-0001` excluded); `TMP-0001` rendered in Temporary Saleable & Non-Saleable Items table with `Promote` and `Close` buttons.
- `sale.html`: **PASS** (0 console errors) — `TMP-0001` excluded from main product grid; `Temporary Item Route` lookup found `TMP-0001` and accurately reported `0 Available stock` at Park Street Store (received at Central Warehouse).

---

## 4. Open Items Preserved (Not Silently Closed)

- `CJ-49` (GRN cost tolerance numeric value — kept `null`/unset by default)
- `CJ-50` (Central Operations audience — mapped to `BR-03` oversight + `BR-01` View)
- `CJ-51` (Non-saleable location tracking — recorded on receipt, never sellable)
- `CJ-16`, `CJ-17`, `CJ-21`, `CJ-33`, `CJ-39`, `CJ-41`, `CJ-42`, `CJ-46`, `DEC-NEW-08` remain Open.

---

## 5. Independent Review Fix Addendum (`DEF-HYBRID-01` & `DEF-HYBRID-02`)

**Handover:** `docs/governance/antigravity/BOP-HYBRID-GRN-REVIEW-FIX-HANDOVER.md`  
**Status:** Fixes implemented & re-verified (**Acceptance Pending** — not PO Accepted).

- **`DEF-HYBRID-01` (Quantity Mismatch UI & Banner):**
  - Added `#quantity-mismatch-check` ("Quantity mismatch") in `index.html` alongside `#unresolved-inspection-check`.
  - Wired `quantityMismatch` in `app.js` `buildPayload()` and `change` listener calling `updateHybridGrnBanner()`.
  - Updated `evaluateGrnExceptions` in `js/core/transactions.js` so `QTY_MISMATCH` evaluates at top level (both PO-linked and Direct GRN).
  - Extended `tests/hybrid-grn-noncatalogue-tests.js` (`HGRN-06`) to assert `quantityMismatch: true` -> `Pending Approval` + `QTY_MISMATCH` + `Available` unchanged.
- **`DEF-HYBRID-02` (Unresolved Inspection -> Hold Posting):**
  - Updated `applyCompletedGrnEffects` in `js/core/transactions.js` so when `grn.unresolvedInspection` / `qualityIssue` is true (and no explicit non-zero `qtyHeld` split was already provided), any non-damaged remainder posts to **`Hold`** (`qtyHeld`), with `qtyAccepted = 0` (never `Available`). No Hold-release workflow invented (`CJ-21` Open); no cost tolerance invented (`CJ-49` Open).
  - Hardened `tests/hybrid-grn-noncatalogue-tests.js` (`HGRN-09` & `F-03` screenshot scenario) to call `approveGRN` without pre-split `qtyHeld` and assert `Hold` increases while `Available` stays unchanged.
- **Re-verification Results (after final edit):**
  - `tests/hybrid-grn-noncatalogue-tests.js`: **12/12 PASS**
  - Prior green regressions (`cm01`, `cm02`, `cm03`, `cm04`, `cm05`, `cm06`, `cm08`, `cm11`, `cm12`, `cm15`, `cm16`, `foundation`, `ias`, `_final-audit-chain`): **14/14 PASS**
  - Browser QA (`http://localhost:8766`, 0 console errors):
    - `index.html`: `#quantity-mismatch-check` updates `#hybrid-grn-banner` to include `Quantity Mismatch`; `#unresolved-inspection-check` updates banner to include `Unresolved Inspection / Quality Issue` and routes `GRN-2026-0004` to `Pending Approval`.
    - `grn_list.html`: Approving `GRN-2026-0004` transitions to `Completed` and detail panel confirms `Acc: 0, Dmg: 0, Hold: <qty>` on all lines.
