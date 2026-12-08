# BOP CM-05 — Receive Items Defect Handover (Antigravity)

| Field | Value |
|-------|-------|
| **Date** | 8 December 2026 |
| **From** | Cursor (browser QA / documentation governance) |
| **To** | Antigravity Engineering Lead |
| **Module** | CM-05 Goods Receipt (Receive Goods UI) |
| **Spec** | `docs/product/cj/specs/CJ-SPEC-CM-05-GOODS-RECEIPT.md` (PO Approved / Accepted) |
| **Severity** | High (Direct GRN line-add UX broken for Manual; confusing for Add Item) |
| **Application coding by Cursor** | **Forbidden** — fix in Antigravity |

---

## Authorisation

CM-05 is Product Owner **Accepted**. This is a **post-acceptance UI defect fix** against the approved CJ-SPEC-CM-05 — not a scope expansion and not a new module sprint.

Do **not** invent free-text / non-catalogue GRN lines. Direct lines must remain **Active SKU only** (**GR-004**, CM-02 **PR-004**, WF-CM05-02).

---

## Defects

### DEF-CM05-01 — Add Manual Item does nothing (confirmed)

| Item | Detail |
|------|--------|
| **UI** | Receive Goods → `#add-manual-item-btn` (“Add Manual Item”) |
| **Symptom** | Click produces no modal, toast, navigation, or table change |
| **Root cause** | Control exists in `index.html` only. `app.js` has **zero** references to `add-manual-item-btn` / “manual” |
| **Also** | Button has no `type="button"` (defaults to `submit`); sticky `.footer-actions` can intercept clicks until scrolled into view |

**Evidence (browser, 8 Dec 2026):**

1. Open `index.html` (Receive goods).
2. Scroll to Receive Items → click **Add Manual Item**.
3. Observe: line count unchanged; no toast; no modal; URL unchanged.
4. Code check: `fetch('app.js')` → `mentionsManualBtn: false`.

### DEF-CM05-02 — Add Item looks broken when search is empty (UX / discoverability)

| Item | Detail |
|------|--------|
| **UI** | `#add-item-btn` + `#item-search-input` |
| **Symptom** | Empty click feels like a dead control; users report “Add Item not working” |
| **Actual behaviour** | Handler **works**. Empty search → toast *“Enter a SKU, barcode, or product name to add.”* Valid Active SKU/name match → line added |
| **Gap** | Function is named `setupAutocomplete` but there is **no** suggestion dropdown / picker — exact/partial match only on Add / Enter |

**Evidence (browser, 8 Dec 2026):**

1. Empty search → **Add Item** → toast + focus on search (pass / expected validation).
2. Enter `NK-1002` → **Add Item** → toast *“Added 1 × NK-1002 (Temple Matte Rani Haar)”*; fourth table line created (pass).

---

## Spec alignment (fix bounds)

| Spec obligation | Implication for fix |
|-----------------|---------------------|
| WF-CM05-02 / screen “Receive Goods — Direct” | User must be able to **add Active SKU lines** on Direct GRN |
| GR-004 / PR-004 | New Direct lines: Active catalogue SKU only |
| No approved “ad-hoc non-SKU” line | **Do not** create uncatalogued products from this button unless a separate PO-approved rule says so |

**Recommended product-faithful behaviour for Add Manual Item:**

- Open a **catalogue picker** (Active products only) or focus/search assist that selects an Active SKU, then add the line via existing `addProductToGrn` path; **or**
- If Manual is only meant as “type SKU manually”, focus `#item-search-input` and show an explicit toast — still better than a dead control.

Optional (same slice if cheap): real autocomplete suggestions under the scan field so empty Add Item is less confusing.

---

## Suggested file ownership

| Area | Owner | Files |
|------|-------|-------|
| UI wiring / picker / button type / footer collision | Frontend Developer | `index.html`, `app.js` (+ CSS only if needed) |
| Reuse Active-SKU validation | Prefer existing `addProductToGrn` / `BOP.getState().products` | Avoid new transaction APIs unless picker creates products (out of scope) |
| Regression | QA | Browser scenarios below + `tests/cm05-tests.js` if a testable hook is added |

---

## Acceptance checks for the fix

- [ ] **Add Manual Item** opens a working Active-SKU selection path (picker or equivalent) and adds a GRN line.
- [ ] Inactive SKUs remain blocked on Direct (existing toast/rule).
- [ ] Button uses `type="button"` and is clickable without sticky-footer intercept (scroll padding or layout).
- [ ] **Add Item** still adds by SKU / barcode / name; empty search still validates with a clear message.
- [ ] Optional: autocomplete/suggestions if implemented — does not break scan/Enter.
- [ ] Browser re-QA recorded; automated `cm05-tests.js` + short regression if code paths touched.
- [ ] Completion note cites this handover; no silent CJ-SPEC rewrite.

---

## Invocation

```
@docs/governance/antigravity/agents/frontend-developer.md
@docs/governance/antigravity/skills/bop-module-implementation.md
@docs/governance/antigravity/BOP-CM05-RECEIVE-ITEMS-DEFECT-HANDOVER.md
```

Then QA:

```
@docs/governance/antigravity/agents/qa-and-regression-tester.md
@docs/governance/antigravity/skills/bop-qa-and-regression.md
```

---

## Out of scope

- Spec amendments or new business rules
- Creating products from Receive Goods (that is CM-02)
- Cursor editing `index.html` / `app.js` / tests for this defect

---

## Cursor review (8 Dec 2026) — **Gaps** → AG FIX-01

Draft fix for DEF-CM05-01/02 is **partial**. Do **not** close R-05 until FIX-01 is verified.

### Blocking defect (FIX-01)

| Item | Detail |
|------|--------|
| File | `app.js` → `renderManualPickerRows` |
| Bug | Template calls **`formatCurrency(p.purchaseCost)`** |
| Truth | No local `formatCurrency`; elsewhere this file uses **`BOP.ui.formatCurrency(...)`** |
| Effect | Click **Add Manual Item** throws before `manualModal.classList.add('open')` → modal never opens; tbody stays empty |
| Evidence | Browser CDP: `formatCurrency is not defined`; `modalOpenAfterClick: false`. Add Item `NK-1003` still works; datalist has 29 Active options; `cm05-tests.js` 12/12 |

### Required change

Replace:

```js
${formatCurrency(p.purchaseCost)}
```

with:

```js
${BOP.ui.formatCurrency(p.purchaseCost)}
```

No other product-scope change. Keep Active-only filter and `addProductToGrn` path.

### Mandatory re-QA (record honestly)

1. Click **Add Manual Item** → modal opens with Active SKU rows and costs.
2. Filter + **Add** a SKU → GRN line added; modal closes; toast appears.
3. Confirm Inactive products are absent from the picker.
4. **Add Item** with typed SKU still works; empty search still shows validation toast.
5. Re-run `node tests/cm05-tests.js` (expect 12/12).
6. File a short completion note under `docs/qa/`; Cursor may then re-review and close R-05.

### Paste-ready Antigravity prompt

```
@docs/governance/antigravity/agents/frontend-developer.md
@docs/governance/antigravity/skills/bop-module-implementation.md
@docs/governance/antigravity/BOP-CM05-RECEIVE-ITEMS-DEFECT-HANDOVER.md

Execute FIX-01 only from section "Cursor review (8 Dec 2026)".
In app.js renderManualPickerRows, change formatCurrency(...) to BOP.ui.formatCurrency(...).
Then run QA per Mandatory re-QA and write a short completion note in docs/qa/.
Do not invent non-catalogue GRN lines. Do not amend CJ-SPEC-CM-05.
```
