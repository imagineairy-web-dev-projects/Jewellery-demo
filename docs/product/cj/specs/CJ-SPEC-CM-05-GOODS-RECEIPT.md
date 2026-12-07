# CJ-SPEC-CM-05 — Goods Receipt (GRN)

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-05 — Goods Receipt (GRN)  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Product Owner Approved 5 December 2026 (explicit “Approved” after Spec Reviewer Pass with notes, no Majors, Ready for PO Approval). Major Spec Reviewer findings (CJ-C1 §9 transaction map, CM05-Q2 reconciliation, piece-tracking dependency) were addressed prior to approval.

**Purpose:** Define implementation-ready business requirements for recording physical supplier deliveries into stock — with or without a Purchase Order — including quantities, receipt costs, destination location, discrepancy capture and a single inventory post on completion. CM-05 does not own POs, inventory valuation thereafter, barcode issuance or supplier payables.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M5; Scenario A) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) / [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | **Scope B** boundaries; cost ownership |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-05 matrix) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | Scope A vs B |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | Products/SKUs; PR-004 Inactive/PO receivable |
| [CJ-SPEC-CM-03](./CJ-SPEC-CM-03-SUPPLIER-MANAGEMENT.md) | Suppliers; SR-002 / SR-008 |
| [CJ-SPEC-CM-04](./CJ-SPEC-CM-04-PROCUREMENT.md) | POs; PO-013 / PO-015 / PO-016 |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | CJ-15, CJ-16, CJ-17, CJ-21, CJ-24, etc. |
| [Dependency report CM-01→CM-05](../CJ-CROSS-MODULE-DEPENDENCY-CM01-CM05.md) | Ownership map |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C2 / approved CM-02–CM-04 |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-05 records **that goods physically arrived** from a supplier: which items, how many, at what receipt cost, into which location, with what discrepancies, and whether the receipt is still draft or has posted into inventory.

It answers: *What was received, against which commitment (if any), into which location, at what cost, and has stock been updated?*

**Operational problems it solves**

1. Informal “we got stock” with no lasting receipt document.  
2. Confusion between ordered qty and received qty.  
3. Inventory increasing before receipt is confirmed (or increasing twice).  
4. Blurring PO commitment price, receipt cost and ongoing inventory valuation.  
5. Treating PO-linked fulfilment the same as a brand-new direct buy.

---

## 2. Business Objectives

1. Support Blueprint **Scenario A**: Create PO → Receive against PO → Complete GRN → inventory correct.  
2. Keep **direct GRN without PO** fully supported (Blueprint M4/M5; CM-04 PO-001).  
3. Keep **PO-linked GRN** and **direct GRN** as distinct workflows with distinct Active-status rules.  
4. Post inventory **exactly once** on Complete; Draft and Cancelled never post stock.  
5. Drive CM-04 fulfilment (Partial / Complete) from **completed** GRN quantities only.  
6. Record receipt / landed-cost information for CM-07 cost basis without owning long-term valuation.  
7. Exclude precious-metal / rate / HUID / bullion / manufacturing workflows.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Receive Goods (create GRN)  
- GRN Register (list, search, filter)  
- GRN Details / view  
- Edit Draft GRN  
- GRN print / preview  
- Select supplier  
- Optionally select originating Open/Partial PO (**PO-linked**)  
- Select receiving location (CM-01)  
- Capture supplier invoice / bill reference (recommended)  
- Add product lines; enter received quantity and purchase / receipt cost  
- Record additional / landed cost where applicable (**CJ-15** — see §9 / §17)  
- Calculate line and document totals  
- Save Draft; Complete GRN; Cancel Draft  
- Partial receipt against a PO; multiple completed GRNs against one PO  
- Discrepancy / notes capture (qty variance vs ordered; free-text)  
- Optional split of accepted / damaged / held quantities on a line (see §8 — default Available post when unused)  
- Activity / receipt history visibility  

### 3.2 In scope — Scope B **[Scope B]**

- Enforced exception approvals for material over-receipt / correction (**CJ-16**, CJ-C3 Appr*)  
- Governed Reverse/Correct (Z) of completed GRNs with full audit (**CJ-17**)  
- Richer inspection / QC workflows and disposition paths (**CJ-21**)  
- Stronger payable hand-off discipline with CM-12  
- Richer GRN reporting and discrepancy analytics  
- Multi-step pending-inspection states if CJ adopts them  

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Purchase Order master / fulfilment counters | **CM-04** (CM-05 updates fulfilment via completed qty only) |
| Supplier master | **CM-03** |
| Product / SKU master | **CM-02** |
| Inventory balances, ongoing cost basis, valuation | **CM-07** |
| Barcode / tag print | **CM-06** (may load from completed GRN) |
| Supplier payable posting / payments | **CM-12** |
| Stock transfers, counts, adjustments as process docs | **CM-08** |
| Selling price / discount policy | **CM-11** |
| Gold/silver rates, purity, HUID, old-gold, bullion, manufacturing | Out of domain |
| Making PO mandatory for every receipt | Forbidden |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-05

| Record | Description |
|--------|-------------|
| **GRN (header)** | Receipt document: type (PO-linked / Direct), supplier, optional PO, location, dates, invoice refs, status, totals, audit |
| **GRN line** | SKU, quantities (received / accepted / damaged / held as used), costs, optional PO line link, discrepancy notes |
| **Receipt cost elements** | Purchase/receipt unit cost and additional landed-cost amounts **as recorded on the GRN** |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Supplier identity / status | **CM-03** |
| PO / PO lines / fulfilment state | **CM-04** |
| Product / SKU / catalogue status | **CM-02** |
| Receiving location | **CM-01** |
| Product / SKU / catalogue status; individual-piece tracking flag (default Off) | **CM-02** (PR-005 / PV-006) |
| Document numbering, tax display config, SoD mode | **CM-16** |
| Payable balance | **CM-12** (may later consume GRN for obligation; CM-05 does not store a ledger) |

### 4.3 Cost ownership chain **[Confirmed]**

| Layer | Owner |
|-------|-------|
| PO line purchase **commitment** price | **CM-04** |
| Receipt / landed cost **on the GRN** | **CM-05** |
| Ongoing inventory cost basis / valuation | **CM-07** |
| Supplier payable / payment | **CM-12** |

CM-05 must not create a supplier ledger or an independent inventory valuation engine.

### 4.4 Two receipt modes (must remain distinct) **[Confirmed]**

| Mode | Meaning | Supplier / product Active rules |
|------|---------|----------------------------------|
| **PO-linked GRN** | Fulfils an existing valid **Open** or **Partial** PO | Supplier/product may already be **Inactive**; receipt still permitted for remaining approved PO line qty (CM-03 SR-008; CM-02 PR-004; CM-04 PO-013 / PO-016) |
| **Direct GRN** | New receipt transaction with **no** PO | Supplier **must be Active**; every new line SKU **must be Active** (SR-002; PR-004) |

PO-linked receipt is **not** a new supplier/product selection event for Active-status gating.

---

## 5. Submodules and Capabilities

| Submodule | Scope | Capabilities |
|-----------|-------|--------------|
| **GRN Register** | A | List, search, filter by supplier, status, date, PO-linked vs Direct; open details |
| **Receive Goods — PO-linked** | A | Select eligible PO; load outstanding lines; enter received qty/cost; Complete |
| **Receive Goods — Direct** | A | Select Active supplier & Active SKUs; enter qty/cost/location; Complete |
| **Draft editing** | A | Edit Draft only; Cancel Draft |
| **Completion / posting** | A | Complete once → CM-07 stock + cost; update CM-04 fulfilment if PO-linked |
| **Discrepancy / inspection capture** | A basic / B rich | Notes + optional accepted/damaged/held qty; see §8 |
| **Print / preview** | A | GRN print preview |
| **Correction / reverse** | A simulate / B enforce | No silent edit of Completed; Z path per CJ-17 / CJ-C3 |

---

## 6. Workflows

### WF-CM05-01 Create PO-linked GRN (Workflow A)

```
Preconditions: CM-04 PO exists in Open or Partial; user authorised (typically BR-05)
→ Start Receive Goods → Choose mode: PO-linked
→ Select eligible PO (Open/Partial only; Cancelled blocked — PO-009)
→ Supplier and PO identity retained from PO (not a free new supplier pick for Active gating)
→ Select receiving location (CM-01)
→ Optionally enter supplier invoice / bill reference, receipt date, notes
→ System presents eligible PO lines with:
     ordered qty | previously received (completed GRNs only) | outstanding qty
→ Enter current received qty per line (≤ outstanding unless over-receipt policy applies — CJ-16)
→ Default / enter receipt unit cost (may default from PO commitment price; editable per CJ-15)
→ Enter current received qty on selected lines (subset of PO lines allowed; omitted lines stay outstanding)
→ Received qty ≤ outstanding unless over-receipt policy applies — CJ-16
→ Optionally enter accepted / damaged / held split and discrepancy notes (§8)
→ Save Draft (no inventory; no PO fulfilment change)
   OR Complete GRN (§10)
→ On Complete:
     - Post inventory once via CM-07
     - Update PO received qty from this GRN’s completed quantities
     - PO status → Partial or Complete per CM-04 rules
```

**Inactive after PO approval:** If supplier or line product became Inactive after the PO was Open/Partial, PO-linked receipt **remains allowed** for outstanding approved qty. Do not force re-selection of an Active supplier/SKU.

### WF-CM05-02 Create Direct GRN (Workflow B)

```
Preconditions: Active supplier (CM-03); Active SKUs (CM-02); receiving location (CM-01)
→ Start Receive Goods → Choose mode: Direct (no PO)
→ Select Active supplier only (Inactive blocked — SR-002)
→ Select receiving location
→ Optionally enter supplier invoice reference, receipt date, notes
→ Add lines: Active SKU only (Inactive blocked — PR-004)
→ Enter received qty (> 0), receipt unit cost, optional landed cost, discrepancy fields
→ Save Draft OR Complete
→ On Complete: post inventory once via CM-07; no CM-04 fulfilment update
```

Direct GRN must never be treated as “receive against PO with blank PO.”

### WF-CM05-03 Edit Draft GRN

```
Open Draft GRN → Edit allowed header/line fields → Save
→ Mode (PO-linked vs Direct) should not silently flip after lines exist [Provisional: block mode change after first line]
→ Still no inventory / no PO fulfilment change
```

### WF-CM05-04 Complete GRN

```
Open Draft with ≥1 valid line and required header fields
→ Validate quantities, costs, Active rules for mode, PO eligibility if PO-linked
→ Complete (Execute / X — typically BR-05; BR-04 X* within scope)
→ Inventory impact applied exactly once (CM-07)
→ PO fulfilment updated if PO-linked (completed qty only)
→ Document becomes Completed; further edit blocked
→ Repeated Complete on same GRN must not duplicate stock
```

Satisfies CJ-C1 §9 transaction integrity (see §10.3).

### WF-CM05-05 Cancel Draft GRN

```
Open Draft → Cancel → Confirm
→ Status Cancelled; no inventory; no PO fulfilment change
```

### WF-CM05-06 Correct / Reverse completed GRN **[Scope B / CJ-17]**

```
Completed GRN cannot be silently edited
→ Authorised Reverse/Correct (Z*) initiates governed correction
→ Produces adjusting / reversing effect with audit (inventory and PO fulfilment as defined)
→ Scope A: simulate or stub the path; do not allow silent overwrite of Completed
```

Exact commercial correction procedure remains **CJ-17** (Assumed for prototype — no silent edit).

### WF-CM05-07 View register and details

```
Open GRN Register → Filter/search → Open GRN Details
→ Show mode, supplier, PO (if any), location, lines, costs, status, audit
→ Print / preview when required
```

---

## 7. Roles and Permissions (CJ-C3)

Aligned to the approved CJ-C3 matrix for **CM-05**:  
`BR-01: V, Z*` · `BR-02: V` · `BR-03: V, Appr*, Z*` · `BR-04: V, Appr*, X*` · `BR-05: Ops, X` · `BR-06: V` · `BR-07: None` · `BR-08: V` · `BR-09: V`  

**No approval rights invented beyond CJ-C3.** `\*` = within configured policy / threshold / location scope.

| Role | CM-05 authority (per CJ-C3) |
|------|-----------------------------|
| **BR-01 Organisation Owner** | View; Reverse/Correct\* (exceptional) |
| **BR-02 Organisation Administrator** | View |
| **BR-03 Operations Manager** | View; Approve\* exceptions/corrections; Reverse/Correct\* |
| **BR-04 Store Manager** | View; Approve\* exceptions/corrections scoped; Complete\* within assigned location policy |
| **BR-05 Inventory Executive** | **Ops + Complete (X)** — primary create/edit Draft, cancel Draft, complete GRN |
| **BR-06 Procurement Executive** | View only (does not own GRN execution) |
| **BR-07 Sales Executive** | None |
| **BR-08 Finance Executive** | View (receipt cost / payable context) |
| **BR-09 Auditor** | View only (no default Export on CM-05) |

**Primary owner / executor:** BR-05 (CJ-C3 module ownership table).  
**Sensitive approvers for exceptions/corrections:** BR-04 / BR-03 (and Z\* for BR-01/BR-03).

**Segregation notes**

- Routine GRN Complete is an **Execute (X)** action for BR-05; CJ-C3 does **not** require every GRN to enter a Pending Approval state.  
- Material over-receipt, quarantine decisions or completed-document corrections may require **Appr\*** / **Z\*** per policy — thresholds **[Open]** (do not invent rupee/qty limits).  
- SoD mode (Strict / Standard / Relaxed) is organisation config (**CJ-C3 §8**; often referenced as CJ-42 in module notes). Scope A may **simulate** Standard-like behaviour. Relaxed self-approved exceptions remain audited.  
- Completed GRNs: **no silent overwrite** (SoD-07 / CJ-17).

Scope A may simulate personas. Do not claim production RBAC in the prototype.

---

## 8. Inspection, Discrepancy and Available Stock

### 8.1 Principle

**Received quantity ≠ automatically Available inventory.**  
CJ-C1 inventory governance recognises on-hand buckets including Available, Hold and Damaged. Blueprint and returns policy already require that damaged / inspection-held goods must not silently become sellable.

### 8.2 Scope A behaviour **[Confirmed + Provisional]**

| Concept | Scope A requirement |
|---------|---------------------|
| **Qty received** | Physical count taken on the delivery (required on each line) |
| **Qty accepted → Available** | Portion that may become sellable/on-hand Available on Complete |
| **Qty damaged** | Optional; if entered, posts to **Damaged** (not Available) via CM-07 |
| **Qty held / inspection hold** | Optional; if entered, posts to **Hold** (not Available) via CM-07 |
| **Discrepancy notes** | Recommended free-text for short/over/damage/other |
| **Default when split unused** | If damaged/held not used: **qty accepted = qty received** and Complete posts that qty to **Available** at the receiving location — required so Scenario A remains achievable without a mandatory QC gate |

### 8.3 Quantity identity on a line

```
qty received = qty accepted + qty damaged + qty held   (when split is used)
```

If the split is not used, only `qty received` is captured and it posts as Available (default path).

### 8.4 Unresolved inspection policy **[Open]**

| ID | Question | Safe Scope A behaviour | Blocks build? |
|----|----------|------------------------|---------------|
| **CJ-21** | Full damaged disposition paths? | Allow Damaged qty on GRN; further write-off/return paths wait for CM-08 / policy | No |
| **CM05-Q1** | Is inspection mandatory before Complete? | **No** for Scope A — optional capture only | No |
| **CM05-Q2** | Can Accepted < Received with remainder unexplained? | Prefer force split or treat unexplained as Hold **[Provisional]**; flag for PO | Soft |

| **CM05-Q2** | Unexplained shortfall / Accepted less than Received? | When split is used: accepted + damaged + held must equal received (**GRV-008**). When split is **not** used: qty received posts to Available. For **PO-linked** variance of received vs ordered outstanding, require discrepancy notes. Do **not** invent mandatory Hold for unexplained shortfall vs PO. **[Provisional]** | Soft |

---

## 9. Quantity Reconciliation

| Case | Behaviour |
|------|-----------|
| **Partial receipt** | Allowed. Outstanding remains receivable on later GRNs against same Open/Partial PO. |
| **Complete receipt** | When cumulative **completed** received qty meets ordered (per policy), PO → Complete. |
| **Under-receipt** | Allowed as Partial; short-close of PO is CM-04 / **CM04-Q2** — not invented here. |
| **Subset of PO lines** | A PO-linked GRN may receive against some PO lines only; omitted lines stay outstanding and remain receivable on later GRNs. |
| **Complete receipt** | When cumulative **completed** received qty meets ordered (per policy), PO → Complete. |
| **Under-receipt** | Allowed as Partial; short-close of PO is CM-04 / **CM04-Q2** — not invented here. |
| **Over-receipt** | **[Open] CJ-16** — do **not** invent tolerance %. Scope A safe behaviour: **warn** + configurable **allow / block**; no invented %. Label provisional until CJ-16 closes. |
| **Cancelled / invalid PO** | Cannot create or Complete PO-linked GRN against Cancelled/Draft/Rejected PO. |
| **Multiple GRNs** | One PO may have many completed GRNs; fulfilment = sum of completed linked qty. |
| **Draft / Cancelled GRN** | Do **not** count toward PO received qty. |
| **Supplier Inactive after PO** | PO-linked still allowed; Direct blocked. |
| **Product Inactive after PO** | Existing approved PO line still receivable; cannot add that SKU as a **new Direct** line. |

---

## 10. Stock Posting and Transaction Integrity

### 10.1 Inventory impact by status

| GRN status | Inventory (CM-07) | PO fulfilment (CM-04) |
|------------|-------------------|------------------------|
| **Draft** | **None** | **None** |
| **Completed** | Increase once at receiving location by accepted / damaged / held buckets as recorded | Add this GRN’s completed quantities to PO received (if PO-linked) |
| **Cancelled** | **None** | **None** |

### 10.2 Posting rules **[Confirmed]**

| ID | Rule |
|----|------|
| **GR-POST-01** | Draft GRNs do not update available (or any) inventory. |
| **GR-POST-02** | Completing a GRN updates inventory **exactly once**. |
| **GR-POST-03** | Repeated completion must not duplicate stock. |
| **GR-POST-04** | Completed GRNs must not be silently edited; corrections use Reverse/Correct or adjusting procedures (**CJ-17**). |
| **GR-POST-05** | Activity / movement history must be attributable to the GRN reference (via CM-07 movement history). |
| **GR-POST-06** | PO fulfilment updates only from **completed** GRN quantities (**PO-015**). |

### 10.3 CJ-C1 §9 — Completing a GRN (required elements)

| Element | Definition for Complete GRN |
|---------|------------------------------|
Transaction documented: **Complete Goods Receipt (GRN)**. Elements map 1:1 to [CJ-C1 §9](../CJ-C1-PRODUCT-DEFINITION.md).

| Element | Definition for Complete GRN |
|---------|------------------------------|
| **1. Transaction name** | Complete Goods Receipt (GRN) |
| **2. Owning module** | **CM-05** — Goods Receipt |
| **3. Business purpose** | Confirm that goods physically arrived at the receiving location and update inventory and receipt cost exactly once |
| **4. Preconditions** | GRN is **Draft**; supplier present; receiving location valid; ≥1 valid line; if PO-linked, PO is **Open** or **Partial** and lines reference that PO; mode-specific Active rules satisfied (Direct: Active supplier/SKUs; PO-linked: Inactive still allowed per CM-02/CM-03/CM-04); if a line SKU has individual-piece tracking **On**, unit identities are captured for that line’s received qty |
| **5. Permissions** | **BR-05** Ops / Complete (X); **BR-04** Complete\* within scoped policy; exception **Appr\*** only if configured policy requires it |
| **6. Validations** | Business checks in **§14** (including GRV-001–GRV-011): lines present; qty received > 0; costs ≥ 0; location; mode Active rules; PO eligibility; over-receipt gate (CJ-16); if split used, accepted + damaged + held = received (**GRV-008**); piece-tracking identity when required (**GRV-011**) |
| **7. State transitions** | **Draft → Completed** only (see **§15**). Draft and Cancelled never post stock or change PO fulfilment |
| **8. Affected records** | GRN header and lines (status Completed; costs frozen as recorded); **CM-07** inventory balances and movement history at receiving location; if PO-linked, **CM-04** PO received quantities and PO status (Partial / Complete); optional CM-15 notification hooks |
| **9. Inventory impact** | Increase stock **once** at receiving location: accepted → Available, damaged → Damaged, held → Hold; when split unused, qty received → Available |
| **10. Financial impact** | Receipt / landed costs recorded on the GRN for **CM-07** cost basis; supplier payable obligation **as configured** for **CM-12** (CM-05 does not post a payable ledger) |
| **11. Audit requirements** | Who completed and when; GRN reference on attributable inventory movements (via CM-07); Completed document not silently overwritten |
| **12. Reversal / correction rules** | No silent edit of Completed; governed Reverse/Correct (**Z\***) / adjusting path per **CJ-17** and CJ-C3 |

## 11. Cost and Financial Treatment

| Topic | Rule |
|-------|------|
| PO commitment price | Owned by CM-04; may **default** GRN receipt unit cost on PO-linked lines |
| Receipt unit cost | Required on GRN line (≥ 0); editable — variance vs PO is allowed and visible |
| Additional landed cost | Optional capture on GRN (**CJ-15** Assumed for prototype: configurable additional costs; allocation method not invented — simple header and/or equal/line entry **[Provisional]**) |
| Tax on GRN | Configurable demo tax via CM-16 — **not** precious 3% jewellery special (**CJ-24 Open**) |
| Inventory valuation | After post, **CM-07** owns cost basis |
| Supplier payable | **CM-12** owns; GRN may contribute obligation context when CM-12 exists — CM-05 does not maintain payables balances |

Do not invent CJ-specific landed-cost formulae beyond provisional demo behaviour while **CJ-15** remains open.

---

## 12. Data Requirements

### 12.1 GRN header

| Field | Required | Notes |
|-------|----------|-------|
| GRN Number | System / CM-16 | Unique |
| Receipt mode | Yes | **PO-linked** or **Direct** |
| Supplier | Yes | From PO if PO-linked; must be Active if Direct |
| PO reference | Conditional | Required if PO-linked; empty if Direct |
| Receiving location | Yes | CM-01 |
| Receipt date | Yes | Default today |
| Supplier invoice / bill ref | Recommended | |
| Status | Yes | Draft / Completed / Cancelled |
| Notes | No | |
| Additional landed cost (header) | Optional | CJ-15 |
| Totals | Calculated | Goods + additional costs (+ tax if configured) |
| Created by / Completed by / timestamps | Audit | |

### 12.2 GRN line

| Field | Required | Notes |
|-------|----------|-------|
| SKU / Product | Yes | Active required for **new Direct** lines; PO-linked uses PO line SKU (may be Inactive) |
| PO line reference | Conditional | Required when PO-linked |
| Description snapshot | Display | From CM-02 / PO |
| Qty ordered (display) | PO-linked | From PO |
| Qty previously received (display) | PO-linked | Sum of **completed** GRNs for that PO line |
| Qty outstanding (display) | PO-linked | ordered − previously received |
| Qty received | Yes | > 0 |
| Qty accepted | Optional / derived | See §8 |
| Qty damaged | Optional | |
| Qty held | Optional | |
| Receipt unit cost | Yes | ≥ 0 |
| Line additional cost | Optional | CJ-15 |
| Line amount | Calculated | |
| Discrepancy note | Recommended when variance | |

| Discrepancy note | Recommended when variance; **required** for PO-linked received vs ordered-outstanding variance (CM05-Q2 provisional) | |
| Unit identities (piece-tracked SKUs) | Conditional | Required at Complete when CM-02 individual-piece tracking flag = **On** for that SKU — one identity per received unit qty; coordinate capture/storage with **CM-06** / **CM-07**. Do not invent full unit UX here. Flag default remains **Off** (PR-005). **CJ-05** stays Open for when On is mandatory commercially. |

Supplier and product references on completed GRNs remain intact even if masters later become Inactive. Do not rewrite history to free text.

---

## 13. Business Rules

| ID | Rule |
|----|------|
| **GR-001** | Direct GRN without PO remains allowed; PO is never mandatory for every receipt. |
| **GR-002** | PO-linked and Direct modes are distinct; rules must not be collapsed. |
| **GR-003** | New Direct GRN: supplier must be **Active** (CM-03 SR-002). |
| **GR-004** | New Direct GRN lines: SKU must be **Active** (CM-02 PR-004). |
| **GR-005** | PO-linked GRN: PO must be **Open** or **Partial**; Cancelled/Draft/Rejected blocked (CM-04 PO-009). |
| **GR-006** | PO-linked GRN after supplier Inactive: **permitted** for existing Open/Partial PO (SR-008 / PO-013). |
| **GR-007** | PO-linked GRN after product Inactive: existing approved PO line **remains receivable** (PR-004 / PO-012). |
| **GR-008** | Draft: no inventory change; no PO fulfilment change. |
| **GR-009** | Complete: inventory updates exactly once; PO fulfilment updates from this GRN if linked. |
| **GR-010** | Cancelled Draft: no inventory; no PO fulfilment change. |
| **GR-011** | Only **completed** GRN quantities update PO received qty (PO-015). |
| **GR-012** | One PO may be fulfilled by multiple completed GRNs. |
| **GR-013** | No silent overwrite of Completed GRNs (CJ-17 / SoD-07). |
| **GR-014** | Receipt costs recorded on GRN; inventory cost basis thereafter owned by CM-07. |
| **GR-015** | CM-05 does not own supplier payables or payments (CM-12). |
| **GR-016** | Over-receipt hard tolerance not invented; follow CJ-16 safe Scope A behaviour (§9). |
| **GR-017** | Qty accepted/damaged/held: damaged and held must not post as Available. |
| **GR-016** | Over-receipt hard tolerance not invented; follow CJ-16 safe Scope A behaviour (§9): warn + configurable allow/block; no invented %. |
| **GR-017** | Qty accepted/damaged/held: damaged and held must not post as Available. |
| **GR-018** | Barcode printing is not performed by CM-05 (CM-06 may load completed GRN). |
| **GR-019** | No precious-metal rate, purity, HUID, old-gold, bullion or manufacturing receipt logic. |
| **GR-020** | Individual-piece tracking: Scope A default is **Off** per SKU (CM-02 PR-005). When flag is **On**, Complete requires unit identity capture for that line’s received qty (CM-02 PV-006); coordinate with CM-06/CM-07. Direct vs PO-linked **Active** rules are unchanged. Do not close **CJ-05**. |

## 14. Validation Rules

| ID | Validation |
|----|------------|
| **GRV-001** | ≥ 1 line required to Complete. |
| **GRV-002** | Qty received > 0 per line present at Complete. |
| **GRV-003** | Receipt unit cost ≥ 0. |
| **GRV-004** | Receiving location required and valid (CM-01). |
| **GRV-005** | Direct: supplier Active; each SKU Active. |
| **GRV-006** | PO-linked: PO exists and is Open/Partial; lines reference that PO’s lines. |
| **GRV-007** | PO-linked: received qty should not exceed outstanding unless over-receipt allowed (CJ-16). |
| **GRV-008** | If qty split used: accepted + damaged + held = received. |
| **GRV-009** | Cannot Complete an already Completed or Cancelled GRN. |
| **GRV-010** | Cannot edit Completed/Cancelled as if Draft. |

---
| **GRV-011** | If line SKU has individual-piece tracking **On**: unit identity count must equal qty received for that line before Complete (CM-02 PV-006). When flag **Off**, no unit-identity requirement. |

## 15. Status Lifecycle and Transitions

Keep statuses minimal:

```
Draft → Completed
Draft → Cancelled
```

| Status | Meaning | Inventory | PO fulfilment |
|--------|---------|-----------|---------------|
| **Draft** | Editable WIP | None | None |
| **Completed** | Posted receipt | Posted once | Updated if PO-linked |
| **Cancelled** | Abandoned Draft | None | None |

**Not introduced for Scope A:** Pending Approval as a default GRN state (CJ-C3 treats routine Complete as Execute).  
**Scope B optional:** Pending Inspection / Pending Exception Approval if CJ adopts mandatory QC or over-receipt approval.

Correction of Completed uses **Reverse/Correct** producing audited adjusting effects — not a return to Draft by silent edit.

---

## 16. Cross-Module Dependencies

| Module | Relationship |
|--------|--------------|
| **CM-01** | Receiving location master |
| **CM-02** | SKU identity; Active for Direct; Inactive still receivable on approved PO lines |
| **CM-03** | Supplier identity; Active for Direct; Inactive still OK on PO-linked |
| **CM-02** | SKU identity; Active for Direct; Inactive still receivable on approved PO lines; piece-tracking flag (PR-005 / PV-006) |
| **CM-03** | Supplier identity; Active for Direct; Inactive still OK on PO-linked |
| **CM-04** | Optional PO; owns fulfilment counters updated from completed GRNs |
| **CM-05** | Owns GRN + receipt cost elements; requires unit identity at Complete when piece-tracking On |
| **CM-06** | May load products/units from completed GRN; printing does not change stock; coordinates unit identity when piece-tracking On |
| **CM-07** | Receives stock and cost basis on Complete; owns balances thereafter; may hold unit-level stock identity when piece-tracking On |
| **CM-16** | Numbering, tax display, SoD mode, business switches (e.g. allow Direct GRN) |

**Shared foundation:** One GRN record consumed by register, inventory movements, PO fulfilment and (later) finance — no screen-local duplicate receipt stores.

---

## 17. Reports and Notifications

### Scope A

| Item | Notes |
|------|-------|
| GRN Register | List/filter as operational report surface |
| GRN Details / print | Document review |
| Receipt history on supplier profile | Via CM-03 read model of CM-05 data |
| Pending Draft GRNs | Optional simple filter / CM-15 hook |

### Scope B

| Item | Notes |
|------|-------|
| Receipt vs PO variance report | |
| Landed-cost analysis | After CJ-15 |
| Damaged/held intake report | After inspection policy |
| Payable matching views | With CM-12 |

### Notifications (CM-15)

| Event | Scope |
|-------|-------|
| GRN completed | A optional / B |
| Discrepancy / over-receipt warning | A/B |
| Draft GRN ageing | B |

---

## 18. Edge Cases

| Case | Expected behaviour |
|------|--------------------|
| Receive against Cancelled PO | Block |
| Second Complete on same GRN | No duplicate stock |
| Two users Complete same Draft | One succeeds; other sees already Completed / conflict — no double post **[Provisional]** |
| Supplier inactivated mid-Draft Direct | Block Complete until Active supplier or convert policy — prefer block Complete **[Provisional]** |
| Supplier inactivated; PO-linked Draft already created | Allow Complete (PO-linked rules) |
| Product inactivated; Direct Draft line | Block Complete for that line / require removal |
| Product inactivated; PO-linked line | Allow Complete for remaining approved qty |
| Over-receipt | Warn / config gate — CJ-16; no invented % |
| Zero-price receipt | Warn; allow if permitted **[Provisional]** |
| Direct GRN then user tries to attach PO later | Prefer block after save **[Provisional]**; create new PO-linked GRN instead |
| CM-07 not yet available in build | Complete must still be defined; stock post is a hard dependency for Scenario A acceptance |
| CM-12 not yet available | Do not invent payable balances inside CM-05 |

---

## 19. Acceptance Criteria

### Scope A (Blueprint Scenario A + Direct path)

1. Create PO-linked GRN against an Open PO; save Draft — inventory unchanged; PO fulfilment unchanged.  
2. Complete that GRN — inventory at receiving location increases **once** by accepted/received qty; receipt cost visible; PO → Partial or Complete correctly.  
3. GRN Register shows the completed GRN; Details and print/preview work.  
4. Partial receipt: first completed GRN receives less than ordered → PO Partial; second completed GRN can receive remaining qty.  
5. Direct GRN without PO: Active supplier + Active SKU → Complete → inventory increases; no PO fulfilment side effect.  
6. Inactive supplier blocked on **new Direct** GRN; **PO-linked** receipt still allowed for existing Open/Partial PO.  
7. Inactive product blocked on **new Direct** line; existing approved PO line still receivable on PO-linked GRN.  
8. Cancelled PO cannot be received against.  
9. Draft and Cancelled GRNs do not update inventory or PO received qty.  
10. Repeated Complete does not duplicate stock.  
11. Completed GRN cannot be silently edited.  
12. Damaged/held qty (when entered) do not increase Available.  
13. Permissions match CJ-C3: BR-05 Ops+Complete; BR-04 Appr*/X*; BR-03 Appr*/Z*; BR-01 Z*; BR-06 View.  
14. No precious-metal receipt behaviours.  
15. End-to-end: Supplier → Product → PO → PO-linked GRN Complete → inventory qty & receipt cost correct (Blueprint Scenario A).

15. End-to-end: Supplier → Product → PO → PO-linked GRN Complete → inventory qty & receipt cost correct (Blueprint Scenario A).  
16. Cancel Draft GRN — status Cancelled; inventory unchanged; PO fulfilment unchanged.  
17. Optional additional / landed cost can be captured on the GRN (header and/or line) and remains visible after Complete; CM-07 owns ongoing valuation thereafter.  
18. PO-linked GRN may receive a subset of PO lines; omitted lines remain outstanding on the PO.  
19. When SKU piece-tracking is Off (default), Complete does not require unit identities. When On for a line SKU, Complete requires unit identity capture for that line’s received qty (without inventing full CM-06/CM-07 unit UX).

### Scope B

20. Governed Reverse/Correct of completed GRN with audit and inventory/PO reconciliation.  
21. Enforced over-receipt / exception approval per closed CJ-16 + thresholds.  
22. Richer inspection disposition per closed CJ-21.  
23. Payable recognition hand-off verified with CM-12.

## 20. Open Clarifications (implementation impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour | Blocks implementation? |
|----|----------|----------------------|------------------------|------------------------|
| **CJ-15** | Landed cost components & allocation? | Allocation ambiguity | Capture optional additional cost; simple provisional allocation; CM-07 owns basis after post | No |
| **CJ-16** | Over-receipt policy / tolerance? | Warn vs block | Partial OK; over-receipt **warn**; hard tolerance not invented | No (soft gate) |
| **CJ-05** | When is individual-piece tracking required commercially? | Flag On policy | Scope A: flag default **Off** (CM-02 PR-005). When On: Complete requires unit identity for that line’s received qty (PV-006); coordinate with CM-06/CM-07. Do **not** invent full unit UX or close CJ-05. Direct/PO-linked Active rules unchanged | No |
| **CJ-15** | Landed cost components & allocation? | Allocation ambiguity | Capture optional additional cost; simple provisional allocation; CM-07 owns basis after post | No |
| **CJ-16** | Over-receipt policy / tolerance? | Warn vs block | Partial OK; over-receipt **warn** + configurable **allow / block**; **no invented %** | No (soft gate) |
| **CJ-17** | Correction procedure detail? | Correction UX | No silent edit; stub/simulate Z path | No for Draft/Complete happy path |
| **CJ-21** | Damaged disposition beyond intake? | Post-intake paths | Record Damaged qty on GRN; further paths later | No |
| **CJ-24** | Tax treatment? | Tax on totals | Configurable demo tax; not precious 3% | No |
| **CJ-C3 SoD / CJ-42** | SoD mode default? | Who may Complete exceptions | Simulate Standard-like; routine Complete by BR-05 | No |
| **CM05-Q1** | Mandatory inspection before Complete? | Extra status | **Not mandatory** in Scope A | No |
| **CM05-Q2** | Unexplained shortfall vs ordered on a receipt line? | Hold vs note-only | When split is used: accepted + damaged + held = received (**GRV-008**). When split is **not** used: qty received posts to Available. For PO-linked variance vs ordered outstanding, require discrepancy notes — do **not** invent mandatory Hold for unexplained shortfall vs PO. **[Provisional]** | No |
**Do not close or alter Clarification Register decisions in this specification.**

---

## 21. Assumptions

| Item | Class |
|------|-------|
| Scenario A requires PO-linked receive + Complete → inventory | **[Confirmed]** |
| Direct GRN remains allowed | **[Confirmed]** |
| Default post to Available when damaged/held unused | **[Provisional]** / Scenario A necessity |
| Landed-cost capture simple until CJ-15 closes | **[Provisional]** |
| Purchase returns are CM-04 Scope B / not required for CM-05 Scenario A | **[Confirmed]** |
| Individual-piece tracking default Off; On requires unit identity at Complete | **[Confirmed]** via CM-02 PR-005 / PV-006; **CJ-05** remains Open |
| CM-07 exists as stock owner for Complete posting | **[Confirmed]** dependency |

---

## 22. Engineering Coordination (non-directive)

- Persist one shared GRN store consumed by register, CM-04 fulfilment, CM-07 movements and later CM-12.  
- Distinguish `receiptMode = PO_LINKED | DIRECT` in behaviour, not only in labels.  
- Default receipt cost from PO on linked lines; keep editable.  
- Post inventory only on transition Draft → Completed, guarded against double post.  
- Surface CJ-15 / CJ-16 rather than hard-coding CJ finance policy.  
- Coordinate with Antigravity CM-03/CM-04 shared supplier and PO records — do not fork masters.

---

## 23. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-05 | **Ready for Product Owner Review** (not Product Owner Approved) |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-05 | **Product Owner Approved** (5 December 2026) |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CM-02 / CM-03 / CM-04 modified? | No |
| Application code modified? | No |
| CM-06 or later module specs started? | No |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-05 — Goods Receipt (GRN); revision 5 December 2026 |
| Modules covered | CM-05 |
| Documents referenced | Blueprint; CJ-C1/C2/C3; Scope Matrix; Clarification Register; CJ-SPEC-CM-02/03/04; dependency CM-01→CM-05 |
| Self-review result | Pass with notes — Major findings remapped; Minors (CJ-16 wording, Cancel Draft / landed-cost / subset-line ACs) applied |
| Dependencies | CM-01 location; CM-02 SKU/Active/piece-tracking; CM-03 supplier; CM-04 PO fulfilment; CM-07 stock post; CM-06/CM-07 unit identity when piece-tracking On; CM-12 payable later |
| Unresolved decisions | CJ-05, CJ-15, CJ-16, CJ-17, CJ-21, CJ-24, CM05-Q1 (closed as not mandatory), CM05-Q2 (Open with single provisional safe behaviour), CM04-Q2 |
| Acceptance criteria | §19 |
| Readiness status | **Product Owner Approved** (5 December 2026); CM-05 implementation freeze lifted |

### Notes
- Implementation freeze lifted upon Product Owner Approval; Antigravity may plan and implement CM-05 against this approved spec.
- Next Cursor priority: CM-01.

*End of CJ-SPEC-CM-05 — Goods Receipt (GRN).*
