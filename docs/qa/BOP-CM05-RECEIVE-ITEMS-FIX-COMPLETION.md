# BOP CM-05 — Receive Items Defect Fix Completion Note

| Field | Value |
|-------|-------|
| **Date** | 8 December 2026 |
| **Handover** | `docs/governance/antigravity/BOP-CM05-RECEIVE-ITEMS-DEFECT-HANDOVER.md` (DEF-CM05-01, DEF-CM05-02, Cursor review FIX-01) |
| **Module** | CM-05 Goods Receipt (`index.html`, `app.js`) |
| **Spec** | `docs/product/cj/specs/CJ-SPEC-CM-05-GOODS-RECEIPT.md` (PO Approved / Accepted — no spec amendments) |
| **Fix applied** | Replaced `formatCurrency(p.purchaseCost)` with `BOP.ui.formatCurrency(p.purchaseCost)` in `app.js` (`renderManualPickerRows`), following the earlier `index.html`/`app.js` changes (`#add-manual-item-btn` `type="button"` + `scroll-margin-bottom:96px`, `#manual-item-modal` Active-only catalogue picker via `addProductToGrn`, and `<datalist id="grn-active-skus">` on `#item-search-input`). |
| **Automated test results** | `node tests/cm05-tests.js` — **12/12 passed** (exit 0). |
| **Browser-level re-QA** | **Pass — Cursor CDP** (8 Dec 2026) on `http://localhost:8080/index.html` after AG FIX-01. AG could not run Chrome DevTools locally; Cursor completed mandatory steps 1–4. |
| **Status** | **FIX-01 complete** — code + `cm05-tests.js` 12/12 + Cursor browser re-QA pass. Ready for R-05 close. |

### Cursor browser re-QA evidence (8 Dec 2026)

| Step | Result |
|------|--------|
| 1. Add Manual Item opens Active SKU modal with costs | **Pass** — 29 rows; sample `₹620.00`; `modal-overlay open` / opacity 1 |
| 2. Filter + Add SKU → line added, modal closes | **Pass** — filtered `NK-1004`; line `#4` qty 1 cost 290; modal `open=false` |
| 3. Inactive SKUs absent from picker | **Pass** — seed Inactive `AC-1030` not listed |
| 4. Add Item empty toast + typed SKU | **Pass** — empty → validation toast; `ER-1007` added (line count 5) |
| Button `type="button"` | **Pass** |
