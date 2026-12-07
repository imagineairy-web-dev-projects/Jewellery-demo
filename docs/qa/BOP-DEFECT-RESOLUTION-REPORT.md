# BOP Defect Resolution & Regression Verification Report

**Project:** BOP — Back Office Portal (Calcutta Jewellers, Scope A)  
**Date:** 7 December 2026  
**Source Audit:** [BOP-END-TO-END-VALIDATION-AUDIT.md](./BOP-END-TO-END-VALIDATION-AUDIT.md)  
**Status:** Submitted for Product Owner Review

---

## 1. Executive Summary

All six defects (`DEF-01` through `DEF-06`) identified in the 7 December 2026 End-to-End Validation Audit have been implemented in one coordinated cycle without modifying approved specifications (`CM-01`–`CM-16`) or starting any Logic ERP-derived feature enhancements.

- **Defect Status:** **6 / 6 Fixed and Verified** (`DEF-01`–`DEF-06`).
- **Automated Regression:** All **17 Node.js test suites** (`foundation-tests.js` and `cm01-tests.js` through `cm16-tests.js`), including new targeted regression tests in `cm10-tests.js` and `cm16-tests.js`, passed (`exit=0`) after the final edit.
- **Browser Regression:** All **7 end-to-end acceptance scenarios (Scenarios A–G)** passed in Chrome, and all **6 verification screenshots** were captured under `docs/qa/screenshots/`.

---

## 2. Defect-by-Defect Implementation Details

| ID | Summary | Status | Implementation Details |
|---|---|---|---|
| **DEF-01** | Payment Input Step Validation (`sale.html`) | **Fixed and verified** | Updated `#cart-discount-input`, `#pay-cash`, `#pay-upi`, `#pay-card`, and `#pay-voucher` in `sale.html` from `step="500"` / `step="100"` to `step="0.01"` while preserving `min="0"` and split-tender / excess-payment checks. Verified `1545` and `772.50` in `#pay-upi` (`validity.valid === true`, `stepMismatch === false`). |
| **DEF-02** | GRN Over-Receipt Control (`app.js`, `js/core/transactions.js`) | **Fixed and verified** | Retained the provisional CM-05 warning-and-allow behaviour (`js/core/transactions.js`) without blocking or adding unapproved approvals. Updated `app.js` to display an explicit `role="alert"` warning before completion: `Over-receipt Warning: Ordered <ord>, Receiving <qty>, Excess +<excess>`. Verified on `PO-2026-0004` (`100` ordered, `105` receiving, `+5` excess) → `GRN-2026-0004` completed cleanly. |
| **DEF-03** | Partial Return Discount Proration (`js/core/transactions.js`) | **Fixed and verified** | Added `allocateInvoiceDiscountToLines(origSale)` using largest-remainder paise allocation so line allocations sum to `origSale.discountAmount` exactly. Updated `initiateSalesReturn` to prorate allocated invoice discounts (and line-level discounts if present) across partial/full returns, cap cumulative returns at the exact remaining discounted net & tax amounts, preserve original invoice immutability, and feed exact `netReturnAmount` to `CM-13` P&L without double-cutting revenue for cash refunds. |
| **DEF-04** | Dynamic GST Labels (`index.html`, `app.js`) | **Fixed and verified** | Added `#calc-cgst-label` and `#calc-sgst-label` in `index.html` and updated `app.js` to derive the split percentage (`taxRate / 2`) dynamically from `#tax-type`. Verified `GST 3%` displays `CGST (1.5%):` and `SGST (1.5%):` matching the calculated amounts. |
| **DEF-05** | Simulated Actor Synchronisation (`settings.js`, `sidebar.js`) | **Fixed and verified** | Updated `settings.js` (`initActorSelector`, `getActiveActor`) to read/write `session.activeUserId` via `BOP.setActiveContext({ activeUserId })` instead of a page-local variable. Added `syncSessionActorHeader()` in `sidebar.js` (subscribed to `BOP.subscribe`) so `.user-profile` across all pages displays the active session actor. Verified switching to `Riya Dutta (BR-07)` in `settings.html` persisted to `sale.html` header and transaction attribution. |
| **DEF-06** | Browser Hygiene (`favicon.svg`, `index.html`, `sale.html`, `purchase_orders.html`, `sale.js`) | **Fixed and verified** | Created local `favicon.svg` and linked it in `index.html`, `sale.html`, and `purchase_orders.html`. Added unique `id` (`cart-qty-<sku>`) and `name` (`cartQty_<sku>`) attributes to dynamic cart quantity inputs in `sale.js`. Verified 0 console errors, 0 `favicon` 404s, and 0 missing `id`/`name` form-field issues on `sale.html` and `purchase_orders.html`. |

---

## 3. Files Modified

- `sale.html` (`DEF-01`, `DEF-06`)
- `sale.js` (`DEF-06`)
- `index.html` (`DEF-04`, `DEF-06`)
- `app.js` (`DEF-02`, `DEF-04`)
- `purchase_orders.html` (`DEF-06`)
- `favicon.svg` *(new asset, `DEF-06`)*
- `js/core/transactions.js` (`DEF-03`)
- `settings.js` (`DEF-05`)
- `sidebar.js` (`DEF-05`)
- `tests/cm10-tests.js` *(regression test #7 added)*
- `tests/cm16-tests.js` *(regression test #4 added)*

---

## 4. Business Rules Preserved

- **CM-05 Provisional Over-Receipt:** Retained warning-and-allow behaviour without closing CJ's open over-receipt policy clarification or adding unapproved approval gates; Accepted/Damaged/Hold reconciliation and duplicate-completion idempotency preserved.
- **CM-10 / CM-12 / CM-13 Return & Refund Separation:** Original invoices remain immutable; sales returns adjust Net Sales and COGS in `CM-13` using the invoice's original pricing/discount/tax snapshot; cash refunds remain cash-out movements only (`Revenue Cut: ₹0.00`).
- **CJ-C3 & SoD:** Role restrictions (`BR-03`, `BR-04`, `BR-07`, `BR-09`) and independent approver SoD remain intact across all modules.

---

## 5. New Tests Added

1. **`tests/cm10-tests.js` — Test 7 (`DEF-03`):** Covers equal-value lines (`1 × ₹800 + 1 × ₹800`, `₹100` discount, `3%` GST → `₹772.50` refund), unequal-value lines (`1000 + 500`, `₹150` discount, `12%` GST), multiple quantities of same SKU, sequential partial returns + final full return (`3 × 100`, `₹10` discount → `96.67 + 96.67 + 96.66 = 290.00` exact + exact tax sum), combined line-level + invoice-level discount, over-return quantity blocking, original invoice immutability, and `CM-13` `assembleStorePnL` consistency.
2. **`tests/cm16-tests.js` — Test 4 (`DEF-05`):** Verifies `BOP.setActiveContext({ activeUserId })` persists across simulated reload (`BOP.init({ forceReload: true })`) and preserves `CJ-C3` permissions across `BR-03`, `BR-04`, `BR-07`, and `BR-09`.

---

## 6. Existing Test Suite Results (Post-Final Edit)

All **17 / 17** Node.js test suites passed (`exit=0`):
- `foundation-tests.js`: **9 / 9 passed**
- `cm01-tests.js`: **7 / 7 passed**
- `cm02-tests.js`: **6 / 6 passed**
- `cm03-tests.js`: **10 / 10 passed**
- `cm04-tests.js`: **15 / 15 passed**
- `cm05-tests.js`: **12 / 12 passed**
- `cm06-tests.js`: **8 / 8 passed**
- `cm07-tests.js`: **6 / 6 passed**
- `cm08-tests.js`: **7 / 7 passed**
- `cm09-tests.js`: **7 / 7 passed**
- `cm10-tests.js`: **7 / 7 passed** *(includes new `DEF-03` suite)*
- `cm11-tests.js`: **5 / 5 passed**
- `cm12-tests.js`: **5 / 5 passed**
- `cm13-tests.js`: **5 / 5 passed**
- `cm14-tests.js`: **4 / 4 passed**
- `cm15-tests.js`: **3 / 3 passed**
- `cm16-tests.js`: **4 / 4 passed** *(includes new `DEF-05` test)*

---

## 7. Seven Browser Scenario Results

| Scenario | Result | Key Observed Evidence |
|---|---|---|
| **A** — Purchase → PO → GRN → Inventory | **PASS** | `PO-2026-0004` (`100` pcs `ER-1006`) → `GRN-2026-0004` (`105` pcs) displayed `Over-receipt Warning: Ordered 100, Receiving 105, Excess +5` and updated Central Warehouse `ER-1006` to `127 Available`. |
| **B** — Barcode Print & Resolve | **PASS** | Printed `105` labels for `GRN-2026-0004`; `ER-1006` stock remained `127 Available` (zero stock change). |
| **C** — Warehouse → Store Transfer | **PASS** | `TRF-2026-0003` (`5 × ER-1006`): Dispatch moved WH `127 → 122 Available`, `In Transit → 10`; Receive moved Park Street `12 → 17 Available`, WH `In Transit 10 → 5`; total org stock conserved. |
| **D** — Sale → Payment → Invoice → Inventory | **PASS** | `INV-2026-0006` (`2 × ER-9001` = `₹1,600`, `₹100` discount, `3%` GST = `₹1,545.00`) settled via `#pay-upi = 1545` (`step="0.01"`, `validity.valid === true`, `772.50` also valid). |
| **E** — Store-wise & Consolidated P&L | **PASS** | `performance.html` showed Park Street & Salt Lake store rows (Warehouse excluded) and separated Head Office expenses (`₹3,500.00`). |
| **F** — Sales Return → Inspection → Inventory & Refund | **PASS** | `RET-2026-0002` (`1 × ER-9001` against `INV-2026-0006`) refunded `₹772.50` (`₹750.00` net + `₹22.50` tax). `performance.html` Total Net Sales reduced `₹18,560.00 → ₹17,810.00` (`-₹750.00`, no double-cut). |
| **G** — Persistence, Refresh & Demo Reset | **PASS** | `₹17,810.00` Net Sales persisted across full page reload; `Reset Demo` restored initial seed (`₹17,060.00` / `5` completed invoices). |

---

## 8. Before / After Evidence & Screenshots

| Check | Before (Audit) | After (Verified) | Screenshot Evidence |
|---|---|---|---|
| **GRN Over-Receipt Warning** | `Over-receipt (vs 100)` | `Over-receipt Warning: Ordered 100, Receiving 105, Excess +5` | [grn-over-receipt-warning.png](file:///d:/Projects/Calcutta%20Jeweller%20demo/docs/qa/screenshots/grn-over-receipt-warning.png) |
| **Dynamic GST Labels** | Hardcoded `CGST (9%)` / `SGST (9%)` | Dynamic `CGST (1.5%):` / `SGST (1.5%):` matching `GST 3%` | [dynamic-gst-labels.png](file:///d:/Projects/Calcutta%20Jeweller%20demo/docs/qa/screenshots/dynamic-gst-labels.png) |
| **Actor Switch Sync** | `settings.html` actor did not sync to `sale.html` | `Riya Dutta (BR-07)` synced to `sale.html` header & invoice | [actor-switch-sync-sale.png](file:///d:/Projects/Calcutta%20Jeweller%20demo/docs/qa/screenshots/actor-switch-sync-sale.png) |
| **Non-Round Payment (`#pay-upi`)** | `step="500"` (`stepMismatch` on `1545`) | `step="0.01"` (`1545` & `772.50` both `validity.valid === true`) | [valid-non-round-payment.png](file:///d:/Projects/Calcutta%20Jeweller%20demo/docs/qa/screenshots/valid-non-round-payment.png) |
| **Partial Return Refund** | `₹824.00` (undiscounted) | `₹772.50` (`₹750` net + `₹22.50` tax; Net Sales `-₹750`) | [partial-return-prorated-refund.png](file:///d:/Projects/Calcutta%20Jeweller%20demo/docs/qa/screenshots/partial-return-prorated-refund.png) |
| **Post-Reset & Console State** | `favicon.ico` 404 & `sale.html` form issues | `0` console errors, `0` 404s on `sale.html`/`purchase_orders.html`, clean reset | [performance-demo-reset-state.png](file:///d:/Projects/Calcutta%20Jeweller%20demo/docs/qa/screenshots/performance-demo-reset-state.png) |

---

## 9. Outstanding Issues

- None for `DEF-01`–`DEF-06`. *(Minor non-blocking observation: `index.html` still reports form-field `id`/`name` DevTools hints on dynamically rendered GRN table inputs, while `sale.html` and `purchase_orders.html` are completely clean.)*
- Logic ERP benchmark-derived refinement proposals (`REF-01`–`REF-07`) remain unimplemented by design for separate Product Owner prioritization.

---

## 10. Regression Risks

- **Low:** Proportional discount allocation in `allocateInvoiceDiscountToLines` relies on `origSale.discountAmount` and `origSale.items[].lineTotal` / `lineDiscount`. All existing `cm10`, `cm12`, `cm13`, and `foundation` suites pass.
- **Browser Caching:** Static HTML changes (`sale.html` `step="0.01"`, `favicon.svg`) require cache-bypassed reload if a browser previously cached the pre-fix HTML.

---

## 11. Final Readiness Recommendation

All six audit defects (`DEF-01`–`DEF-06`) are **Fixed and verified** with clean automated (`17/17` suites) and browser (`7/7` scenarios) regression results. The report is submitted for **Product Owner review and acceptance**.
