# CJ-SPEC-CM-04 — Procurement Management

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification (finalised for review)  
**Module:** CM-04 — Procurement Management  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Final Product Owner Approval  

**Purpose:** Define implementation-ready business requirements for purchase commitments (primarily Purchase Orders) linking Active suppliers and Active SKUs to later goods receipt — without owning GRN stock posting, inventory cost basis or supplier payments.

**This is not** technical design.

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (Scenario A) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) / [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | **Scope B**; wholesale not in Scope A |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Approvals / SoD |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | Scope A vs B |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | Products/SKUs; Inactive/PO receivable rules |
| [CJ-SPEC-CM-03](./CJ-SPEC-CM-03-SUPPLIER-MANAGEMENT.md) | Suppliers |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | CJ-13, CJ-14, CJ-16, CJ-41, CJ-42, etc. |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Blueprint / CJ-C2 required |
| **[Provisional]** | Demo assumption |
| **[Scope B]** | Commercial depth |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-04 records **what the business decides to buy** before (or independently of) physical receipt: purchase orders, lines (SKU, qty, purchase cost), expected delivery, submission/approval, fulfilment state, cancellation, and (commercially) amendments and purchase returns.

It answers: *What have we ordered, from whom, at what price/qty, and what remains open to receive?*

---

## 2. Business Objectives

1. Support controlled buying via Purchase Orders.  
2. Enable Blueprint **Scenario A**: Create PO → Receive against PO → Inventory.  
3. Keep **direct GRN without PO** allowed (CM-05).  
4. Track partial and complete fulfilment.  
5. Support approval above **configurable** thresholds — no invented CJ rupee amounts.  
6. Exclude wholesale bulk/trade-pricing from Scope A.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Purchase Order register / create / details  
- Select **Active** supplier (CM-03)  
- Select **Active** products/SKUs (CM-02)  
- Enter quantities and purchase costs/prices  
- Calculate line and document totals  
- Expected delivery date  
- Draft → Submit/Confirm (→ Open) lifecycle  
- Simulated approval when demo threshold exceeded  
- Fulfilment tracking (Open / Partial / Complete) from completed GRNs  
- Link PO ↔ GRN (receipt owned by CM-05)  
- Cancel PO when no receipts (basic Scope A)  

### 3.2 Purchase requisitions — gated

| Decision | Status |
|----------|--------|
| Requisitions before PO | **[Open]** **CJ-13** (Blueprint: only “if required”) |
| Scope A critical path | **Not required** for Scenario A until CJ-13 authorises |
| If CJ-13 = No | Do not build requisition UI for Scope A |
| If CJ-13 = Yes | Specify as optional submodule under CM-04 before build |

**Do not silently implement requisitions.**

### 3.3 In scope — Scope B **[Scope B]**

- Enforced approval thresholds (CM-16)  
- Controlled PO amendments after submit  
- Purchase returns to supplier  
- Richer procurement reporting  
- Wholesale bulk / trade pricing — **only if separately approved** (CJ-37a)

### 3.4 Exclusions **[Confirmed]**

| Excluded | Owner |
|----------|-------|
| Physical stock increase | **CM-05** → **CM-07** |
| Inventory cost basis / valuation | **CM-07** (receipt costs recorded by CM-05) |
| Barcode print | **CM-06** |
| Supplier master | **CM-03** |
| Product master | **CM-02** |
| Supplier payment / payables posting | **CM-12** |
| Metal-rate purchase pricing | Out of domain |
| Standalone GRN without using this module | Allowed — **CM-05** |

---

## 4. Ownership and Shared Data

### 4.1 Records owned

| Record | Description |
|--------|-------------|
| **Purchase Order** | Header: supplier, dates, status, totals, expected delivery |
| **PO line** | SKU, qty ordered, purchase price/cost, line amount; qty received **derived** |
| **Purchase return** | Return-to-supplier document — **[Scope B]** |
| **Purchase requisition** | Only if CJ-13 authorises — **[Open]** |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Supplier | **CM-03** |
| Product / SKU | **CM-02** |
| Approval thresholds, numbering, tax display, SoD mode | **CM-16** |
| Location for receipt | **CM-01** (on GRN; PO may optionally note expected location) |

### 4.3 Triggers (does not perform)

| Event | Performed by |
|-------|--------------|
| Goods receipt / stock increase | **CM-05** / **CM-07** |
| Payable recognition / supplier payment | **CM-12** (**[Open]** exact trigger timing) |

### 4.4 Purchase cost on PO vs inventory cost

| Concept | Owner |
|---------|-------|
| PO line purchase price/cost (commitment) | **CM-04** |
| Receipt / landed cost on GRN | **CM-05** |
| Ongoing inventory cost basis / FIFO lots | **CM-07** |
| Selling price / discount policy | **CM-11** |

CM-04 must not claim inventory valuation ownership.

---

## 5. Submodules and Capabilities

| Submodule | Scope | Capabilities |
|-----------|-------|--------------|
| **PO register** | A | List, search, filter by status/supplier/date |
| **PO create/edit** | A | Draft lines, qty, purchase cost, delivery |
| **PO submit/confirm** | A | Move toward Open |
| **Approval** | A simulate / B enforce | Approve/Reject above threshold |
| **Fulfilment tracking** | A | Partial/complete from completed GRN qty |
| **Cancel** | A | Cancel with no receipts |
| **Amend** | B (A only if PO explicitly allows simple pre-receipt edit) | Controlled change + possible re-approval |
| **Purchase return** | B | |
| **Requisition** | Open / CJ-13 | |

---

## 6. User Workflows

### WF-CM04-01 Create and confirm PO (Scenario A)

```
Select Active supplier (CM-03)
→ Add Active SKU lines (CM-02): qty, purchase cost/price
→ Set expected delivery
→ Save Draft (optional)
→ Submit / Confirm
→ If above configured demo threshold: Pending Approval → Approve / Reject
→ On success: status Open (awaiting receipt)
→ No inventory change
```

### WF-CM04-02 Receive against existing PO (PO-linked GRN — handoff to CM-05)

```
CM-05 opens GRN as PO-linked receipt (not a new procurement supplier selection)
→ Link to existing valid Open or Partial PO
→ Supplier and SKU identity come from the PO; Active-at-create rules already satisfied
→ If supplier later Inactive: PO-linked receipt still permitted (CM-03 SR-008)
→ If product later Inactive: existing approved PO line still receivable (CM-02 PR-004)
→ Receive qty (over-receipt policy [Open] CJ-16)
→ On GRN Complete: stock ↑ (CM-07); PO fulfilment → Partial or Complete
```

**Distinction:** A **new direct GRN** (no PO) is a new procurement/receipt transaction and must use an **Active** supplier (and Active SKU). A **PO-linked GRN** fulfils an existing commitment and remains allowed for Open/Partial POs even if the supplier (or product) has since become Inactive.

### WF-CM04-03 Cancel PO

```
Draft or Open PO with zero receipts → Cancel with reason
→ Cannot receive against Cancelled
```

### WF-CM04-04 Amend PO **[Scope B]**

```
Amend unreceived qty/price under rules
→ Re-approval if above threshold after amend
→ Never silent overwrite of fulfilled quantities
```

### WF-CM04-05 Purchase return **[Scope B]**

```
Reference supplier / PO / GRN → return qty → approval if required
→ Stock/finance effects via CM-07/CM-12 (specified in those modules later)
```

### WF-CM04-06 Requisition **[only if CJ-13 authorised]**

```
Request → Approve → Convert to PO
→ Not on Scope A critical path until confirmed
```

---

## 7. Roles and Permissions (CJ-C3)

Aligned to the approved CJ-C3 matrix for **CM-04** (`V, Appr` for BR-01/BR-03; `V, Appr*` for BR-04; `Ops, S` for BR-06). **No approval rights invented beyond CJ-C3.**

| Role | CM-04 authority (per CJ-C3) |
|------|-----------------------------|
| **BR-01 Organisation Owner** | **View + Approve/Reject** (high-value / organisation-level PO approval in chain) |
| **BR-02 Organisation Administrator** | View only |
| **BR-03 Operations Manager** | **View + Approve/Reject** (cross-location / ops approval in chain) |
| **BR-04 Store Manager** | **View + Approve/Reject*** — `Appr*` per CJ-C3: store-initiated or store-scoped buys within configured policy/location; not an unrestricted organisation-wide approver by default |
| **BR-05 Inventory Executive** | View only |
| **BR-06 Procurement Executive** | **Ops + Submit** (create/edit/submit); **not** sole approver when approval required |
| **BR-07 Sales Executive** | None |
| **BR-08 Finance Executive** | View only |
| **BR-09 Auditor** | View only |

**Default approver chain when threshold applies (CJ-C3 §7.2):**  
PO submitter = typically **BR-06** → approvers **BR-04\*** (if store-initiated) → **BR-03** → **BR-01**.

**Segregation of duties (CJ-C3 SoD-02):**  
When approval is required, the **PO creator/submitter must not be the sole approver**.  
Under **Relaxed** mode only: same person may self-approve as a documented **self-approved exception** with reason codes and full audit (CJ-C3 §8). Strict/Standard modes enforce dual actors above threshold.

Threshold amounts: **[Open]** CJ-14 / CJ-41 — use labelled demo config only; do not invent CJ rupee limits.

---

## 8. Data Requirements

### 8.1 PO header

| Field | Required | Notes |
|-------|----------|-------|
| PO Number | System / CM-16 | Unique |
| Supplier | Yes | Must be **Active** at create/submit of a **new** PO; later supplier Inactive does not void an existing Open/Partial PO |
| Order date | Yes | Default today |
| Expected delivery | Recommended | |
| Status | Yes | See §11 |
| Notes | No | |
| Totals | Calculated | Subtotal; tax if configured; grand total |
| Created by / Submitted by | Audit | |

### 8.2 PO line

| Field | Required | Notes |
|-------|----------|-------|
| SKU / Product | Yes | Must be Active at **new line** add |
| Description | Snapshot | From CM-02; optional note |
| Qty ordered | Yes | > 0 |
| Purchase price/cost | Yes | ≥ 0 |
| Line amount | Calculated | |
| Qty received | Derived | From **completed** GRNs only |
| Qty outstanding | Derived | ordered − received (return policy later) |

Tax: CM-16 configurable demo tax — **not** hardcoded precious 3% (**CJ-24 Open**).

---

## 9. Business Rules

| ID | Rule |
|----|------|
| **PO-001** | PO optional for GRN; direct receipt remains allowed. |
| **PO-002** | **New** PO: Active supplier + Active SKU on new lines only. |
| **PO-003** | Draft does not create stock or payables. |
| **PO-004** | Open/Confirmed PO does not create stock; only CM-05 completion does. |
| **PO-005** | Partial fulfilment: 0 < received < ordered → Partial. |
| **PO-006** | Received ≥ ordered (per policy) → Complete. |
| **PO-007** | Above-threshold PO requires approval before Open (prefer approve before receive) **[Provisional]** CM04-Q1. |
| **PO-008** | Creator/submitter ≠ sole approver when approval required (CJ-C3 SoD-02), except Relaxed audited self-approved exception. |
| **PO-009** | Cancelled PO cannot be received against. |
| **PO-010** | No silent overwrite of completed/cancelled documents. |
| **PO-011** | Wholesale bulk/trade pricing out of Scope A. |
| **PO-012** | If a product becomes Inactive after PO approval, remaining approved line qty **remains receivable** via PO-linked GRN (CM-02 PR-004); cannot add that SKU as a **new** PO line. |
| **PO-013** | If supplier becomes Inactive after PO is Open/Partial: (a) existing PO **remains receivable** via **PO-linked GRN** (CM-03 SR-008; CM-05 performs receipt); (b) cannot create **new** POs for that supplier; (c) cannot use that supplier on a **new direct GRN**. |
| **PO-014** | Requisitions out of Scope A until CJ-13 authorises. |
| **PO-015** | Fulfilment qty updates only from **completed** GRN quantities. |
| **PO-016** | CM-05 must distinguish **PO-linked GRN** (fulfil existing PO) from **new direct GRN** (new receipt transaction with Active supplier/SKU rules). |

---

## 10. Validation Rules

| ID | Validation |
|----|------------|
| **POV-001** | ≥ 1 line to submit/confirm. |
| **POV-002** | Qty > 0; purchase price ≥ 0. |
| **POV-003** | Supplier and SKU exist; Active required for new document/lines. |
| **POV-004** | Cannot confirm empty/invalid PO. |
| **POV-005** | Over-receipt vs ordered: **[Open]** CJ-16 — defer hard rule to CM-05; do not invent tolerance here. |

---

## 11. Status Lifecycle and Transitions

```
Draft → Pending Approval (optional) → Open → Partial → Complete
                 ↓                      ↓
              Rejected               Cancelled
```

| Status | Meaning | Inventory impact |
|--------|---------|------------------|
| **Draft** | Editable WIP | None |
| **Pending Approval** | Awaiting approver | None |
| **Rejected** | May return to Draft | None |
| **Open** | Confirmed; awaiting receipt — remains receivable even if supplier/product later Inactive | None until CM-05 |
| **Partial** | Some qty received via completed PO-linked GRN — remains receivable for outstanding qty under same Inactive rules | Via CM-05 only |
| **Complete** | Fully received per policy | Via CM-05 only |
| **Cancelled** | Terminal; no further receipt | None |

Short-close when received < ordered permanently: **[Open]** CM04-Q2.

Each significant transition should later satisfy CJ-C1 §9 transaction integrity elements in tests/workflows.

---

## 12. Cross-Module Dependencies

| Module | Relationship |
|--------|--------------|
| **CM-01** | Optional expected location; receipt location on GRN |
| **CM-02** | Active SKU on new lines; Inactive after-approve still receivable on PO-linked GRN |
| **CM-03** | Active supplier on new PO; Inactive after Open/Partial still allows PO-linked receipt |
| **CM-05** | Owns GRN; must distinguish PO-linked vs new direct GRN; drives fulfilment |
| **CM-07** | Stock only after GRN complete |
| **CM-12** | Payables/payments later |
| **CM-16** | Numbering, thresholds, tax, SoD mode |

---

## 13. Reports and Dashboard Requirements

| Need | Scope | Notes |
|------|-------|-------|
| PO register by status | A | CM-04 |
| Open / Partial PO list | A | Also pending POs on dashboard via CM-14 |
| PO vs received variance | A/B | |
| Purchases by supplier / product | B | CM-14 may present |
| Approval queue | A simulate / B | CM-15 |

---

## 14. Notifications and Exceptions

| Event | Behaviour |
|-------|-----------|
| Pending approval | Alert approver (CM-15) |
| Rejected | Notify creator |
| Overdue expected delivery | Alert **[Provisional]** |
| Last outstanding qty received | PO → Complete |

---

## 15. Edge Cases

| Case | Expected |
|------|----------|
| Product inactivated with outstanding PO qty | Still receivable via PO-linked GRN; block new lines |
| Supplier inactivated with Open/Partial PO | PO remains receivable via PO-linked GRN; block new POs and new direct GRNs for that supplier |
| Multiple GRNs against one PO | Supported (partial) |
| New direct GRN without PO | Supported (CM-05) — requires Active supplier/SKU; distinct from PO-linked path |
| Zero-price line | Warn; allow only if permitted **[Provisional]** |
| Amend after partial receipt | Scope B — unreceived qty only |

---

## 16. Acceptance Criteria

### Scope A (Blueprint Scenario A)

1. Create PO with Active supplier and ≥1 Active SKU line (qty + purchase cost).  
2. Save Draft; Submit/Confirm to Open (simulate approval if above demo threshold).  
3. PO list shows status and totals correctly.  
4. PO details show ordered vs outstanding qty.  
5. CM-05 can perform **PO-linked GRN**; on GRN complete, inventory increases and PO → Partial or Complete.  
6. **New direct GRN** without PO still works (Active supplier/SKU) and is distinct from PO-linked receipt.  
7. Cancel Draft/Open PO with no receipts; cannot receive against Cancelled.  
8. Confirming a PO does **not** change stock.  
9. No wholesale trade-price features.  
10. Permissions match CJ-C3: BR-06 Ops+Submit; BR-01/BR-03 Approve; BR-04 Approve* (scoped); creator ≠ sole approver except Relaxed exception.  
11. Inactive product cannot be **added** as a new PO line; existing approved lines remain receivable via PO-linked GRN.  
12. Inactive supplier cannot be used on **new** POs; existing Open/Partial PO remains receivable via PO-linked GRN; new direct GRN with that supplier blocked.  
13. Requisitions **not** required unless CJ-13 says otherwise.

### Scope B

14. Enforced CM-16 thresholds.  
15. Controlled amendments and purchase returns.  
16. Full audit of submit/approve/cancel/amend.  
17. Requisitions only after CJ-13 confirmation.

---

## 17. Open Clarifications (implementation impact)

| ID | Question | Impact if unresolved |
|----|----------|----------------------|
| **CJ-13** | Requisitions required? | Omit from Scope A |
| **CJ-14 / CJ-41** | Approval thresholds | Demo config labels only |
| **CJ-15** | Landed cost vs PO price | PO stores commitment price; landed cost on GRN |
| **CJ-16** | Over-receipt | Defer hard rule to CM-05; warn or block TBD |
| **CJ-24** | Tax treatment | Configurable demo tax |
| **CJ-42** | SoD mode | Simulate Standard-like behaviour |
| **CM04-Q1** | Approve before receive? | Prefer yes for demo |
| **CM04-Q2** | Short-close PO? | Manual Complete **[Provisional]** or leave Partial |
| **CM04-Q3** | Tax on PO vs GRN only? | Optional display on PO; do not invent |

---

## 18. Assumptions

| Item | Class |
|------|-------|
| Scenario A requires PO + receive against PO | **[Confirmed]** |
| Requisitions not on critical path until CJ-13 | **[Provisional]** |
| Purchase returns not required for first prototype acceptance | **[Provisional]** / B |
| Threshold amounts are config, not hardcoded | **[Confirmed]** |

---

## 19. Engineering Coordination (non-directive)

- Update fulfilment only from **completed** GRN quantities.  
- One shared PO record for procurement and receiving UIs.  
- Surface open clarifications rather than hard-coding CJ policy.

---

## 20. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-04 | **Ready for Final Product Owner Approval** (not Product Owner Approved) |
| Suggested review order | CM-03 + CM-04 together (aligned Inactive/PO-linked rules) |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| Additional modules started? | No |

---

*End of CJ-SPEC-CM-04 — Procurement Management.*
