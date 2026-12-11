# BOP Hybrid GRN / Non-Catalogue — Independent Review Fix Handover (Antigravity)

| Field | Value |
|-------|-------|
| **Date** | 12 December 2026 |
| **From** | Cursor (independent implementation review) |
| **To** | Antigravity Engineering Lead |
| **Authority** | PO-approved amendment pack `docs/product/cj/amendments/BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS.md` (DEC-PROTO-01 / DEC-PROTO-02); plan ACs in `docs/product/cj/BOP-FINAL-PRODUCT-PLAN.md` §I |
| **Prior QA** | `docs/qa/BOP-HYBRID-GRN-NONCATALOGUE-COMPLETION.md` |
| **Review verdict** | **Gaps** (minor) — Acceptance Pending; **not** PO Accepted |
| **Application coding by Cursor** | **Forbidden** — fix in Antigravity |

---

## Authorisation

Implement only the defects below. Do **not**:

- Invent a numeric GRN cost tolerance (CJ-49 stays Open; keep `grnCostTolerancePct` nullable)
- Close CJ-49 / CJ-50 / CJ-51 / CJ-16 / CJ-17 / CJ-21
- Redesign CM-08, IAS, or supplier reconciliation
- Mark Product Owner Accepted

---

## Defects to fix

### DEF-HYBRID-01 — Quantity mismatch has no Receive Goods UI (review D-01)

| Item | Detail |
|------|--------|
| **AC** | HGRN-06 — Product **or quantity** mismatch → Pending Approval; not Available before approval |
| **Engine** | `evaluateGrnExceptions` already supports `payload.quantityMismatch` / `line.quantityMismatch` → `QTY_MISMATCH` |
| **Gap** | Receive Goods UI has **no** control to set the flag. Suite HGRN-06 only asserts `PRODUCT_MISMATCH` (wrong SKU). Over-receipt remains separate (`OVER_RECEIPT` / HGRN-05) |
| **UI placement** | Same exception panel as unresolved inspection (`index.html` ~lines 407–413), beside / under the existing checkbox |

**Required fix**

1. Add a **Quantity mismatch** checkbox (e.g. `#quantity-mismatch-check`) in the exception panel next to unresolved inspection.
2. Wire `app.js` `buildPayload()` → `quantityMismatch: Boolean(...)`.
3. Call `updateHybridGrnBanner()` on change (same as unresolved inspection).
4. Extend `tests/hybrid-grn-noncatalogue-tests.js` so HGRN-06 (or a sibling assertion) covers `quantityMismatch: true` → `Pending Approval` + `QTY_MISMATCH` + Available unchanged.

**Do not** treat routine partial receipt within outstanding as quantity mismatch (plan / HGRN-03 / HGRN-17).

---

### DEF-HYBRID-02 — Unresolved inspection does not put quantity on Hold (screenshot)

**Evidence (browser screenshot, Receive Goods):**

- Checkbox **Unresolved inspection / quality issue** checked.
- Label text claims: *“unresolved qty enters Hold”*.
- Live banner: *Exception (Direct GRN without PO, Unresolved Inspection / Quality Issue) — Routes to Pending Approval*.

Exception routing to Pending Approval is **correct**. The Hold claim is **not** implemented.

| Item | Detail |
|------|--------|
| **AC** | HGRN-09 — Exception approval required; **unresolved quantity enters Hold** and is not sellable |
| **Plan** | On completion / after approval: accepted → Available; damaged → Damaged; **unresolved inspection quantity → Hold** |
| **Bug** | Checking `#unresolved-inspection-check` only sets `unresolvedInspection: true`. On later `approveGRN` / `applyCompletedGrnEffects`, lines **without** an explicit `qtyHeld` split post full `qty` to **Available** |
| **Suite hole** | Current HGRN-08/09/17 test flags unresolved + manually passes `qtyHeld: 3`, then only asserts Pending Approval — **never** approves and asserts Hold |

**Required fix**

1. When `grn.unresolvedInspection` (or line-level unresolved/quality flag) is true at Completed posting time:
   - Any quantity not already split to Damaged must **not** become Available.
   - Default prototype rule: remaining unresolved quantity posts to **Hold** (`qtyHeld`), with `qtyAccepted = 0` for that unresolved remainder unless the receiver already supplied an explicit accepted/damaged/held split that accounts for the line.
2. Prefer implementing the rule once in `applyCompletedGrnEffects` (covers both routine-complete-if-ever and `approveGRN`), so UI and API stay consistent.
3. Optional UX: when the unresolved checkbox is checked, banner / helper text may clarify that unresolved qty will enter Hold after manager approval (keep honest with the engine).
4. Harden automated test:
   - PO-linked GRN with `unresolvedInspection: true` (no pre-split) → Pending Approval → `approveGRN` → **Available unchanged**, **Hold increased** by received qty (or by unresolved remainder).
   - Confirm sale/transfer cannot use that Hold qty (already CM-07/CM-10 behaviour if Hold is posted).

**Do not** invent Hold→Available release procedure (CJ-21 Open).

**Direct GRN + unresolved (as in screenshot):** both reasons may appear on the banner; after approval, Direct GRN still completes once, but unresolved qty must land in **Hold**, not Available.

---

## Suggested file ownership

| Area | Owner | Files |
|------|-------|-------|
| Exception panel checkboxes + payload + banner | Frontend Developer | `index.html`, `app.js` |
| Hold posting on unresolved completion/approval | Business Logic Developer | `js/core/transactions.js` (`applyCompletedGrnEffects`; approve path already calls it) |
| Acceptance / regression | QA | `tests/hybrid-grn-noncatalogue-tests.js`; re-run claimed green regressions from completion report |

---

## Acceptance checks (before re-submit)

| ID | Check | Pass criteria |
|----|-------|---------------|
| F-01 | Quantity mismatch checkbox | Check → banner shows Quantity Mismatch / Exception; complete → Pending Approval; Available unchanged |
| F-02 | Unresolved → Hold | Check unresolved (no manual held split) → Pending Approval → Approve → Hold += qty; Available not increased for that qty |
| F-03 | Screenshot scenario | Direct GRN + unresolved checked → Pending Approval → Approve → Hold, not Available |
| F-04 | HGRN-17 preserved | Resolved damaged/held split **without** unresolved flag still completes as routine when otherwise within limits |
| F-05 | Suite | `node tests/hybrid-grn-noncatalogue-tests.js` **12/12** (or updated count) PASS; no invented CJ-49 number |

Browser: re-verify Receive Goods exception panel + one Approve path on `grn_list.html`. Record evidence in a short `docs/qa/` note (or amend the existing completion report).

---

## Out of scope

- Spec-body rewrite of CJ-SPEC-CM-* (Cursor docs track; not required to close these defects)
- Fixing pre-existing cm07/09/10/13/14 baseline failures (DEC-NEW-08a settlement wiring)
- PO acceptance by proxy

---

## Prompt for Antigravity (copy-paste)

```text
Fix two Hybrid GRN gaps from Cursor independent review (DEC-PROTO-01/02).
Authority: PO-approved amendment pack BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS.md.
Full handover: docs/governance/antigravity/BOP-HYBRID-GRN-REVIEW-FIX-HANDOVER.md

DEF-HYBRID-01: Add Quantity mismatch checkbox on Receive Goods exception panel
(same block as unresolved inspection). Wire buildPayload.quantityMismatch;
update banner; extend hybrid-grn-noncatalogue-tests for QTY_MISMATCH.

DEF-HYBRID-02 (screenshot): Unresolved inspection checkbox correctly routes to
Pending Approval but does NOT post unresolved qty to Hold after Approve.
UI label claims Hold. Implement in applyCompletedGrnEffects so unresolved
remainder → Hold (not Available). Harden HGRN-09 test: approve then assert Hold.
Do not invent Hold release (CJ-21 Open). Do not invent cost tolerance (CJ-49).

Re-run hybrid suite + prior green regressions. Short QA note. Do not mark PO Accepted.
```

*End of handover.*
