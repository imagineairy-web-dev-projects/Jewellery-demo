# CJ-SPEC-CM-06 — Barcode & Tagging

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-06 — Barcode & Tagging  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Spec Reviewer findings closed (5 December 2026): removed incorrect CM-02 catalogue-barcode claims; softened Assumed CJ-10/CJ-12 markers; clarified BR-04 View-only matrix vs Scope A reprint Ops; Scenario B resolve via CM-06 Register; Generate → Pending issuance; inventory load without CM-07; AC #13 → full §7 matrix. **Product Owner Approved 5 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes). CM-06 implementation authorised (Implementation Planned). **CM-02–CM-05 bodies not amended.**

**Purpose:** Define implementation-ready business requirements for giving products (and optional individually tracked units) **physical identity** through barcodes and tags — load from completed receipts or catalogue/SKU identity (and inventory when CM-07 is present), generate labels, preview, print and reprint — **without creating or changing stock quantity**. CM-06 does not own products, GRNs, inventory balances or precious-metal / HUID fields. **Barcode values are issued and registered by CM-06** — approved CM-02 has **no** catalogue barcode attribute.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M6; Scenario B) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** identity; transaction integrity (§9); print ≠ stock (§10) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-06 module definition |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-06 matrix) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-06 Required A/B; Scenario B |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | CJ-05, CJ-10, CJ-11, CJ-12 |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | Product identity, selling price, piece-tracking flag (**no** barcode field) |
| [CJ-SPEC-CM-05](./CJ-SPEC-CM-05-GOODS-RECEIPT.md) | Completed GRN load source; GR-018; unit identity coordination |
| [Dependency report CM-01→CM-05](../CJ-CROSS-MODULE-DEPENDENCY-CM01-CM05.md) | Print never writes inventory |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows (not final CJ policy) |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-06 gives stock a **physical scan identity**: barcodes and tags that can be printed, previewed, reprinted and searched — so warehouse and store staff can label goods and later resolve a scanned code to the correct product (or optional tracked unit) via the **CM-06 issuance Register** (Scope A), with CM-07 / CM-10 as later consumers for stock and sales resolve.

It answers: *Which items need labels, what appears on the label, has it been printed, and can we find the product by barcode — without pretending that printing created stock?*

**Operational problems it solves**

1. Goods received or held in inventory with no usable physical tag.  
2. Ambiguity between “we printed a label” and “we created stock.”  
3. Labels that carry precious-metal / HUID fields irrelevant to imitation jewellery.  
4. No reprint history when a tag is damaged or lost (**CJ-12** Assumed for prototype).  
5. Fragmented label content that diverges from the shared product master (CM-02).

---

## 2. Business Objectives

1. Support Blueprint **Scenario B**: Load completed GRN → generate → preview → print → search/resolve by barcode — **printing does not alter stock**.  
2. Load printable items from a **completed GRN** (CM-05) or from **catalogue/SKU identity** (and inventory context when CM-07 is present) without inventing stock.  
3. Generate **SKU barcodes** as the default identity mode; support **optional unit barcodes** when individual-piece tracking is On (**CJ-11 Open** — both supported; unit optional).  
4. Provide template selection, label preview, copy counts, print and reprint with **Pending / Printed** status and reprint history (**CJ-12 Assumed**).  
5. Keep inventory impact of all CM-06 actions as **none** — align with CM-05 **GR-018** and CJ-C1 inventory governance.  
6. Exclude HUID, purity, precious-metal rate fields and any stock-create path from labelling.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Print Barcode (primary operational surface)  
- Barcode Register (list, search, filter by status / source / SKU) — **Scope A resolve authority** for Scenario B  
- Barcode Preview  
- Tag / label template selection (basic set)  
- Reprint History (who / when / what — demo accountability) (**CJ-12 Assumed**)  
- Load products from a **completed** GRN  
- Load products from catalogue/SKU identity; use inventory on-hand context **only when CM-07 is present** — never fabricate qty  
- Generate **SKU** barcodes (creates **Pending** issuance)  
- Generate **optional individual-unit** barcodes where piece-tracking is On for that SKU (**CJ-11** — unit optional; do not mandate unit mode commercially)  
- Preview labels (name, SKU, barcode, selling price per **CJ-10 Assumed**)  
- Choose label template; set copy counts  
- Print labels; mark issuance **Pending → Printed**  
- Reprint labels with history (**CJ-12 Assumed**); Scope A executor = **BR-05** Ops  
- Search / resolve product (or tracked unit) by barcode via **CM-06 Register** for Scenario B  
- Strip HUID, purity and other legacy precious fields from label content  

### 3.2 In scope — Scope B **[Scope B]**

- Richer barcode / label **format standards** and approved template catalogues (**CJ-10**)  
- Stronger **reprint governance** (reason codes, limits, approvals where policy requires — **CJ-12**)  
- Device / printer integration beyond demo preview (**CJ-C1** Planned for devices)  
- Deeper unit-identity lifecycle policy when **CJ-05** / **CJ-11** close  
- Cross-location reprint accountability and richer issuance analytics  
- **CM-07** primary resolve for stock views; **CM-10** consume resolve for sales  

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Product / SKU master, selling price ownership, piece-tracking flag definition | **CM-02** (CM-06 consumes) — **no** catalogue barcode field in approved CM-02 |
| Goods receipt / stock post on Complete | **CM-05** (CM-06 loads completed GRN only) |
| Inventory balances, valuation, movement posting | **CM-07** (later primary stock resolve; print never changes qty) |
| Creating stock by printing a barcode | **Forbidden** — never CM-06 |
| Purchase Orders | **CM-04** |
| Supplier master | **CM-03** |
| Sales execution / cart scan UX beyond resolve contract | **CM-10** (later consumer of resolve) |
| Label format system settings (numbering hooks, allowed field sets with CM-06) | **CM-16** + CM-06 config |
| HUID, purity, metal rate, old-gold, bullion fields on tags | Out of domain |
| Multi-entity / multi-tenant labelling domains | Out — not assumed |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-06

| Record | Description |
|--------|-------------|
| **Barcode / tag issuance record** | Identity issued for print: SKU (and optional unit), **barcode value** (CM-06-owned), source (GRN / catalogue / inventory), status, template used |
| **Print batch** | Group of labels printed together (copy counts, template, timestamp, operator) |
| **Print status** | Pending / Printed (minimum Scope A lifecycle) |
| **Reprint history** | Auditable reprint events against an issuance (**CJ-12 Assumed**) |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Product name, SKU, selling price | **CM-02** (approved CM-02 has **no** barcode attribute — do not amend CM-02) |
| Individual-piece tracking flag (default Off) | **CM-02** (PR-005 / PV-006) |
| Completed GRN header/lines (and unit identities when captured at receipt) | **CM-05** |
| Inventory existence / on-hand qty for “load from inventory” | **CM-07** (when present); without CM-07, load is catalogue/SKU identity only |
| Barcode → product / unit for stock views and sales | **CM-07** / **CM-10** later consumers; Scope A Scenario B resolve = **CM-06 Register** |
| Label field-set / format configuration hooks | **CM-16** + CM-06 |

### 4.3 Inventory and identity boundary **[Confirmed]**

| Concern | Owner | Rule |
|---------|-------|------|
| Physical label print / reprint; barcode **issuance** and Register | **CM-06** | Never creates or adjusts quantity; owns barcode values |
| Stock quantity by location | **CM-07** | Unchanged by Print / Reprint |
| Unit identity capture at GRN Complete when piece-tracking On | **CM-05** coordinates with **CM-06** / **CM-07** | CM-06 does **not** invent full unit UX or close **CJ-05** |
| Resolve scanned barcode (Scope A / Scenario B) | **CM-06 Register** | Sufficient for Blueprint Scenario B search/resolve |
| Resolve for stock / sales (later) | **CM-07** primary stock resolve; **CM-10** sales consumer | Do not require CM-07 for Scenario B acceptance |

**Non-duplication rule:** One issuance / print-status trail for labels. Screen-local “fake stock from print” stores are forbidden. Do **not** invent a CM-02 catalogue barcode field.

### 4.4 Config vs core (CJ-C1 §3.2) **[Confirmed]**

| Aspect | Classification |
|--------|----------------|
| Print ≠ stock; Pending/Printed; reprint with history capability | **[Core]** |
| SKU barcode as default; unit barcode optional when tracking On | **[Core]** model; **[Open]** when unit required (**CJ-11**) |
| Label field set (name, SKU, barcode, selling price; no HUID/purity) | **[CJ Config]** / **[Assumed]** via **CJ-10 Assumed** for prototype |
| Exact barcode symbology / printer formats | **[CJ Config]** / **[Scope B]** depth with CM-16 |

---

## 5. Submodules and Capabilities

| Submodule | Scope | Capabilities |
|-----------|-------|--------------|
| **Print Barcode** | A | Load GRN or catalogue/inventory; select lines/units; generate (**Pending**); template; copies; print |
| **Barcode Register** | A | List, search, filter; open issuance details; status Pending/Printed; **Scenario B resolve** |
| **Barcode Preview** | A | Preview label content before print |
| **Tag Template Management** | A basic / B rich | Select from authorised templates; Scope B richer format governance |
| **Reprint History** | A | Record and view reprints (**CJ-12 Assumed**); B enforces stronger controls |
| **Resolve / search by barcode** | A | Find product or tracked unit via CM-06 Register for Scenario B |

---

## 6. Workflows

### WF-CM06-01 Load from completed GRN and print (Scenario B core)

```
Preconditions: Completed GRN exists (CM-05); user authorised (typically BR-05)
→ Open Print Barcode / barcode management
→ Choose source: Completed GRN
→ Select eligible Completed GRN (Draft/Cancelled excluded)
→ System loads GRN lines (SKU, qty context for copy guidance; optional unit identities if piece-tracking On)
→ Select products (and optional units) to label
→ Generate SKU barcodes (default); optionally generate unit barcodes where tracking On and units available (**CJ-11**)
   → Creates issuance records in status **Pending**
→ Choose label template; set copy counts
→ Preview labels (name, SKU, barcode, selling price — no HUID/purity)
→ Print → issuance status Pending → Printed; print batch recorded
→ Inventory quantity unchanged (CM-07 when present)
→ Later: search/resolve by barcode via **CM-06 Register** → correct product or tracked unit
```

### WF-CM06-02 Load from catalogue / inventory and print

```
Preconditions: Product/SKU exists (CM-02); user authorised (BR-05)
→ Open Print Barcode
→ Choose source: Catalogue / Inventory
→ When CM-07 is **absent**: select catalogue/SKU identity only — **do not** fabricate on-hand qty; **block** any qty-based load path that would invent quantities
→ When CM-07 is **present**: may use on-hand / location context for selection guidance — still no qty invent and no stock create
→ Select SKUs (and optional units when piece-tracking On and identities exist)
→ Generate / confirm barcodes → creates **Pending** issuance → template → preview → print
→ No stock create; no quantity change
```

### WF-CM06-03 Preview only

```
Preconditions: Issuance selection prepared (from GRN or catalogue/inventory); Generate has created **Pending** issuance (or equivalent prepared Pending selection)
→ Preview labels without committing print
→ Status remains Pending until Print executes
→ No inventory impact
```

### WF-CM06-04 Reprint with history

```
Preconditions: Prior Printed (or printable) issuance exists; user authorised (**BR-05** Ops / X for Scope A reprint)
→ Select issuance from Register
→ Reprint (Scope A: allowed with history — **CJ-12 Assumed**; executor = BR-05)
→ Record reprint event (who, when, reason recommended **[Provisional]**)
→ Inventory quantity unchanged
→ Scope B / when **CJ-12** closes commercially: may require reason code / limits / **Approve** (e.g. BR-04) — **not enforced** in Scope A while CJ-C3 matrix for CM-06 is View-only for BR-04
```

### WF-CM06-05 Register search / resolve (Scenario B)

```
Preconditions: Issuance exists in **CM-06 Register** (barcode value from CM-06 issuance — not a CM-02 catalogue attribute)
→ Open Barcode Register
→ Search by barcode, SKU, status, source GRN
→ Open details; confirm identity resolves to correct product / unit
→ Used for Scenario B step 6 and operational lookup — does not post stock
→ CM-07 / CM-10 may later consume the same issuance identity for stock/sales resolve — not required for Scenario B
```

Full CJ-C1 §9 maps for Print and Reprint: **§10**.

---

## 7. Roles and Permissions

CJ-C3 CM-06 matrix row (commercial intent — **authoritative for Scope A grants**):

`BR-01: V` · `BR-02: V, G templates` · `BR-03: V` · `BR-04: V` · `BR-05: Ops, X` · `BR-06: None` · `BR-07: V limited` · `BR-08: None` · `BR-09: V`

| Role | CM-06 intent (matrix) | Scope A operational note |
|------|----------------------|---------------------------|
| **BR-01 Business Owner** | View | View |
| **BR-02 Organisation Administrator** | View; **Configure (G) templates** | Template config |
| **BR-03 Operations Manager** | View | View |
| **BR-04 Store Manager** | **View only** | CJ-C3 ownership table lists BR-04 as typical **exceptions** approver — **Approve exceptions are not enforced** for Scope A reprint until **CJ-12** / commercial policy defines them. Matrix cell remains **V**. |
| **BR-05 Inventory Executive** | **Ops + Execute (X)** | Primary load, generate, preview, print, **reprint** |
| **BR-06 Procurement Executive** | **None** | No access |
| **BR-07 Sales Associate** | View limited (e.g. resolve context) | Limited view |
| **BR-08 Finance Executive** | **None** | No access |
| **BR-09 Auditor** | View | View |

**Primary owner / executor:** BR-05 (CJ-C3 module ownership table).  
**Template configuration:** BR-02 G.  
**Scope A reprint:** BR-05 Ops — **not** gated on BR-04 Approve.  
**BR-04 Approve exceptions:** aspirational / ownership-table intent only until CJ-12 or commercial policy closes; do not invent Store Manager Ops or unlimited exception print.

Scope A may **simulate** permissions; inventory impact rules remain absolute (print never creates stock).

---

## 8. Piece-Tracking and Unit Barcodes

### 8.1 Default mode **[Confirmed]**

- Scope A default inventory mode is **SKU quantity** (CM-02 / CJ-C1).  
- Individual-piece tracking flag default **Off** (CM-02 PR-005).  
- When flag is **Off**: CM-06 generates / prints **SKU** barcodes only; unit barcode path is not required.

### 8.2 When piece-tracking is On **[Confirmed]** coordination / **[Open]** policy

| Topic | Rule |
|-------|------|
| Unit barcodes | **Optional** — supported when tracking On (**CJ-11 Open**: both SKU and unit supported; unit not mandatory for every line) |
| GRN Complete | CM-05 may require unit identity capture for that line’s received qty (PV-006 / GR-020); coordinate storage/issuance with CM-06 / CM-07 |
| CM-06 UX | May offer unit selection for print when identities exist — **do not invent full unit lifecycle UX** or close **CJ-05** |
| Resolve | Barcode may resolve to SKU or to a tracked unit via CM-06 Register (Scope A); CM-07 owns stock custody semantics later |

**Do not** treat printing a unit barcode as creating a unit in stock. Unit existence / custody remains a CM-05 / CM-07 concern.

---

## 9. Label Content and Templates

### 9.1 Scope A label content **[Assumed]** via **CJ-10 Assumed** (not final commercial law)

| Field | On label? |
|-------|-----------|
| Product name | Yes |
| SKU | Yes |
| Barcode (value / scannable representation) | Yes — value from **CM-06 issuance** |
| Selling price | Yes (from CM-02) |
| HUID | **No** |
| Purity / precious-metal fields | **No** |
| Metal rate | **No** |

Exact symbology, paper size and printer drivers are configuration / Scope B depth — not invented as hard product law here.

### 9.2 Templates

- Scope A: user **selects** from an authorised basic template set (BR-02 maintains via G).  
- Scope B: richer format standards, approved catalogues and field-set governance with **CM-16** (**CJ-10**).

---

## 10. Significant Transactions — CJ-C1 §9

### 10.1 Print / Issue Barcode

Transaction documented: **Print / Issue Barcode**. Elements map 1:1 to [CJ-C1 §9](../CJ-C1-PRODUCT-DEFINITION.md).

| Element | Definition for Print / Issue Barcode |
|---------|--------------------------------------|
| **1. Transaction name** | Print / Issue Barcode |
| **2. Owning module** | **CM-06** — Barcode & Tagging |
| **3. Business purpose** | Produce physical (or previewed) labels so goods can be identified and later resolved by barcode — without creating stock |
| **4. Preconditions** | User authorised; source is a **Completed** GRN and/or valid catalogue/SKU selection (inventory on-hand only when CM-07 present — no fabricated qty); product identity available from CM-02; if unit barcodes requested, piece-tracking On and unit identities available as coordinated with CM-05/CM-07; **Generate has created Pending issuance**; template selected; copy count ≥ 1 |
| **5. Permissions** | **BR-05** Ops / Execute (X); **BR-02** Configure templates (G); **BR-01/03/04/09** View as matrix (**BR-04 = V only** in Scope A); **BR-06/08** None. BR-04 Approve exceptions **not** required for Scope A Print |
| **6. Validations** | Business checks in **§14** (BCV-001–BCV-011): completed GRN only when GRN-sourced; SKU present; no HUID/purity fields; template authorised; unit path only when tracking allows; copy count valid; no fabricated inventory qty |
| **7. State transitions** | **Generate** creates issuance **Pending**; successful **Print** moves **Pending → Printed**; Preview alone leaves Pending |
| **8. Affected records** | Issuance record (CM-06 barcode value); print batch; print status; optional link to source GRN / SKU / unit; **CM-02 / CM-05 / CM-07 masters and balances not rewritten as stock creates**; CM-02 not given a barcode attribute |
| **9. Inventory impact** | **None** — quantity, location and on-hand status unchanged |
| **10. Financial impact** | **None** — selling price may appear on the label as display from CM-02; no sale, payable or valuation post |
| **11. Audit requirements** | Who printed, when, which SKUs/units, template, copy count, source GRN if any |
| **12. Reversal / correction rules** | Misprints corrected by **Reprint** (audited) or void/supersede of issuance status **[Provisional]** — never by inventing negative stock; no silent deletion of Printed history |

### 10.2 Reprint Barcode

Transaction documented: **Reprint Barcode**.

| Element | Definition for Reprint Barcode |
|---------|--------------------------------|
| **1. Transaction name** | Reprint Barcode |
| **2. Owning module** | **CM-06** — Barcode & Tagging |
| **3. Business purpose** | Replace damaged/lost tags while retaining accountability for how many times identity was reprinted |
| **4. Preconditions** | Prior issuance exists (typically Printed); user authorised (**BR-05** Ops for Scope A); Scope A allows reprint with history (**CJ-12 Assumed**) |
| **5. Permissions** | **BR-05** Ops / Execute (X) for Scope A reprint; **BR-04** remains matrix **V** — Approve exceptions **not enforced** until **CJ-12** / commercial policy; Scope B may add Approve\* when CJ-12 closes |
| **6. Validations** | Issuance exists; reprint permitted under policy; reason recommended (**[Provisional]** Scope A) / required (**[Scope B]** aspirational) |
| **7. State transitions** | Issuance remains Printed (or equivalent); **reprint history** gains an entry; optional reprint-count increment |
| **8. Affected records** | Reprint history; print batch for the reprint event; issuance audit fields |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | **None** |
| **11. Audit requirements** | Who reprinted, when, which issuance, reason if captured |
| **12. Reversal / correction rules** | Further reprints remain audited; Scope B may cap or require approval — do not invent hard commercial limits or BR-04 Approve gates while **CJ-12** is Assumed/Open for production governance |

---

## 11. Print Status Lifecycle

Keep statuses minimal for Scope A:

```
Generate → Pending → Printed
```

| Status | Meaning | Inventory |
|--------|---------|-----------|
| **Pending** | **Created by Generate** (and may be previewed); not yet successfully printed | None |
| **Printed** | Print executed; labels issued | None |

Reprint does **not** return an issuance to a stock-affecting state; it appends history under **CJ-12 Assumed** (**[Assumed]** accountability behaviour — not final commercial reprint law).

**Not introduced for Scope A as default:** Pending Approval for every print.  
**Scope B optional:** Pending Approval / restricted reprint states if CJ adopts them under **CJ-12**.

---

## 12. Data Requirements

### 12.1 Issuance / label line

| Field | Required | Notes |
|-------|----------|-------|
| Issuance reference | System | Unique |
| SKU / Product | Yes | From CM-02 |
| Barcode value | Yes | **Owned by CM-06 issuance** (SKU-level and/or unit-level) — not a CM-02 catalogue field |
| Identity mode | Yes | SKU or Unit |
| Unit identity reference | Conditional | When unit barcode / piece-tracking On |
| Source type | Yes | Completed GRN / Catalogue / Inventory (Inventory only with CM-07 context) |
| Source GRN reference | Conditional | Required when loaded from GRN |
| Template | Yes at Print | Authorised template |
| Copy count | Yes at Print | ≥ 1 |
| Status | Yes | Pending / Printed — **Pending on Generate** |
| Product name / selling price snapshot | Display | From CM-02 at print time **[Provisional]** snapshot vs live — prefer consistent resolve to CM-02 for price display |
| Created / printed by & timestamps | Audit | |

### 12.2 Print batch

| Field | Required | Notes |
|-------|----------|-------|
| Batch reference | System | |
| Operator | Yes | |
| Print timestamp | Yes | |
| Template | Yes | |
| Lines / copy totals | Yes | |

### 12.3 Reprint history entry

| Field | Required | Notes |
|-------|----------|-------|
| Issuance reference | Yes | |
| Reprinted by / when | Yes | |
| Reason | Recommended A / stronger B | **CJ-12 Assumed** for Scope A history; commercial controls **[Open]** / Scope B |

Do not store HUID, purity or metal-rate attributes on issuance records.

---

## 13. Business Rules

| ID | Rule |
|----|------|
| **BC-001** | CM-06 owns barcode/tag **issuance** (including barcode values), print batches, print status and reprint history. Approved CM-02 has **no** catalogue barcode attribute — do not amend CM-02. |
| **BC-002** | Printing or reprinting **never** creates, increases, decreases or relocates stock (**CJ-C1**; Scope Matrix Scenario B). |
| **BC-003** | CM-05 does not print barcodes; CM-06 may load a **completed** GRN (**GR-018** alignment). |
| **BC-004** | Draft or Cancelled GRNs are not valid load sources for print. |
| **BC-005** | Label content uses product name, SKU, barcode and selling price; **no** HUID, purity or precious-metal fields (**CJ-10 Assumed** — **[Assumed]** Scope A field set). |
| **BC-006** | SKU barcodes are the default; unit barcodes are **optional** when piece-tracking is On (**CJ-11 Open** — support both; do not mandate unit-only). |
| **BC-007** | Piece-tracking commercial “when On is mandatory” remains **CJ-05 Open** — coordinate with CM-05/CM-07; do not invent full unit UX or close CJ-05. |
| **BC-008** | Print status includes at least **Pending** and **Printed**; **Generate creates Pending** issuance. |
| **BC-009** | Reprint is allowed in Scope A with **history** (**CJ-12 Assumed** — **[Assumed]**); richer governance is Scope B. Scope A reprint executor = **BR-05** Ops. |
| **BC-010** | Permissions follow CJ-C3 matrix: BR-05 Ops,X; BR-02 G templates; BR-01/03/04/09 V (BR-04 = **V only**); BR-07 V limited; BR-06/BR-08 None. BR-04 Approve exceptions **not enforced** until CJ-12/commercial policy. |
| **BC-011** | Scope A Scenario B resolve uses the **CM-06 Register**. CM-07 (and later CM-10) may consume the same issuance identity for stock/sales resolve; resolution must not imply that print posted qty. |
| **BC-012** | Creating a product in CM-02 does not by itself print or issue barcodes (CM-02 PR-011). |
| **BC-013** | Template configuration is BR-02 Configure (G); day-to-day print and reprint execution is BR-05. |
| **BC-014** | No multi-entity / multi-tenant barcode domains assumed. |
| **BC-015** | Load from inventory: when CM-07 is absent, allow **catalogue/SKU identity selection only** — do **not** fabricate quantities; **block** qty-based load that invents on-hand. When CM-07 is present, on-hand context may guide selection without fabricating qty. |

---

## 14. Validation Rules

| ID | Validation |
|----|------------|
| **BCV-001** | When source = GRN, GRN must exist and status = **Completed**. |
| **BCV-002** | At least one SKU (or unit) selected before Print. |
| **BCV-003** | Copy count ≥ 1. |
| **BCV-004** | Template required and from authorised set. |
| **BCV-005** | Label field set must not include HUID, purity or precious-metal attributes. |
| **BCV-006** | Unit barcode generation blocked when piece-tracking flag is Off for that SKU. |
| **BCV-007** | When unit barcodes requested and tracking On, unit identities must be present (as coordinated with CM-05/CM-07) — do not invent units at print time. |
| **BCV-008** | Print must not be accepted as a stock-create substitute (no path that posts CM-07 qty). |
| **BCV-009** | BR-06 / BR-08 must not execute Print (None). |
| **BCV-010** | Reprint references an existing issuance; history entry required on reprint (**CJ-12 Assumed**); Scope A does not require BR-04 Approve. |
| **BCV-011** | Inventory / qty-based load blocked when CM-07 is absent or when the path would fabricate on-hand quantity — catalogue/SKU identity selection remains allowed. |

---

## 15. Cross-Module Dependencies

| Module | Relationship |
|--------|--------------|
| **CM-02** | Product identity, SKU, selling price, piece-tracking flag; **no** barcode field; no print on product create |
| **CM-05** | Load completed GRN; GR-018; unit identity at Complete when tracking On — coordinate, don’t duplicate |
| **CM-07** | Owns qty; **no qty change from print**; later **primary** stock resolve; soft dependency — **not** required for Scenario B Register resolve |
| **CM-10** | Later consumer of barcode resolve for sales — out of CM-06 ownership |
| **CM-16** | Label/format hooks, numbering, configuration with CM-06 templates |
| **CM-01** | Location context may appear for inventory-sourced selection when CM-07 present; CM-06 does not own locations |
| **CM-15** | Optional notifications (e.g. print batch completed) |

**Shared foundation:** Issuance records are the single label audit trail and Scope A barcode resolve source; inventory remains solely CM-07’s quantity account.

---

## 16. Reports and Notifications

### Scope A

| Item | Notes |
|------|-------|
| Barcode Register | Operational list/filter by status, SKU, source; Scenario B resolve |
| Reprint History | Accountability view (**CJ-12 Assumed**) |
| Print Preview | Pre-print verification |

### Scope B

| Item | Notes |
|------|-------|
| Issuance / reprint analytics | |
| Template usage audit | |
| Exception reprint report | After richer **CJ-12** |

### Notifications (CM-15)

| Event | Scope |
|-------|-------|
| Print batch completed | A optional / B |
| Reprint performed | B optional |

---

## 17. Edge Cases

| Case | Expected behaviour |
|------|--------------------|
| Print against Draft GRN | Block — Completed only |
| Print against Cancelled GRN | Block |
| User expects stock to increase after print | Must not — qty unchanged; communicate print ≠ stock |
| Piece-tracking Off; user requests unit barcodes | Block unit path; SKU barcodes allowed |
| Piece-tracking On; units not captured yet | Do not invent units at print; coordinate with CM-05 capture / CM-07 — provisional message **[Provisional]** |
| Reprint without history | Forbidden under **CJ-12 Assumed** |
| Label template includes HUID | Reject / strip — out of domain |
| BR-06 attempts Print | No module access |
| Product Inactive but historical GRN line exists | Allow label from completed GRN identity snapshot / retained SKU reference **[Provisional]** — do not require re-activation solely to reprint tags for already received goods |
| Same SKU printed twice (two batches) | Allowed; each batch audited; still no stock create |
| Search barcode unknown | No match in CM-06 Register — do not create product or stock |
| CM-07 not yet built | Scenario B resolve via **CM-06 Register** remains valid; inventory qty-based load **blocked**; catalogue/SKU identity load allowed; CM-07 later for stock resolve |
| Expectation of CM-02 “catalogue barcode” field | Invalid — barcode lives on CM-06 issuance; do not amend CM-02 |

---

## 18. Acceptance Criteria

### Scope A (Blueprint Scenario B + module rules)

1. Open a **completed** GRN and load its products into barcode management.  
2. Generate barcode labels for selected products (SKU barcodes at minimum) — **Generate creates Pending issuance**.  
3. Preview labels showing name, SKU, barcode and selling price — **without** HUID/purity/precious fields.  
4. Print labels — issuance moves **Pending → Printed**; print batch recorded.  
5. Search / resolve by barcode via **CM-06 Register** → correct product (or tracked unit when applicable). CM-07 not required for this Scenario B step.  
6. **Printing does not alter stock quantity** (Scenario B expected result).  
7. Load from catalogue/SKU identity works without fabricating qty; when CM-07 absent, qty-based inventory load is blocked.  
8. Draft/Cancelled GRN cannot be used as print source.  
9. Print status supports **Pending** and **Printed**; Pending is created on Generate.  
10. Reprint allowed with **history** visible (**CJ-12 Assumed**); Scope A reprint by **BR-05** Ops.  
11. When piece-tracking Off: SKU barcodes only; unit path not required.  
12. When piece-tracking On: optional unit barcodes supported without inventing full unit UX or closing **CJ-05** / **CJ-11**.  
13. Permissions match the **full CJ-C3 CM-06 matrix in §7** (`BR-01: V` · `BR-02: V, G templates` · `BR-03: V` · `BR-04: V` · `BR-05: Ops, X` · `BR-06: None` · `BR-07: V limited` · `BR-08: None` · `BR-09: V`); BR-04 Approve exceptions not enforced for Scope A.  
14. CM-05 Complete still does not perform barcode printing (**GR-018**); CM-06 is the print owner.  
15. No stock-create path exists from Print or Reprint (CJ-C1 §9 inventory impact = none).  
16. End-to-end Blueprint **Scenario B** satisfied (resolve via CM-06 Register).  
17. Barcode values are owned by CM-06 issuance — no dependency on a CM-02 catalogue barcode attribute.

### Scope B

18. Richer label/format standards and template governance with CM-16 (**CJ-10**).  
19. Stronger reprint controls (reason, limits, approvals) when **CJ-12** commercial governance is defined.  
20. Device integration beyond demo preview as later validated.  
21. CM-07 primary stock resolve and CM-10 sales resolve consume CM-06 issuance identity.

---

## 19. Open Clarifications (implementation impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour | Blocks implementation? |
|----|----------|----------------------|------------------------|------------------------|
| **CJ-05** | When is individual-piece tracking required commercially? | When unit mode is mandatory | Flag default **Off**; when On, coordinate unit identity with CM-05/CM-07; optional unit barcodes; **do not** invent full unit UX or close CJ-05 | No |
| **CJ-10** | Label content and barcode format standards? | Template/format depth | Name, SKU, barcode, selling price; no HUID/purity; basic templates — **[Assumed]** | No |
| **CJ-11** | SKU barcode only, or unit barcodes for some lines? | Unit path policy | **Both supported**; unit **optional** when tracking On | No |
| **CJ-12** | Reprint controls and accountability? | Approval/limits | Allow reprint **with history** in demo (**[Assumed]**); BR-05 Ops; richer governance / BR-04 Approve = Scope B | No |

**Do not close or alter Clarification Register decisions in this specification.**

---

## 20. Assumptions

| Item | Class |
|------|-------|
| Scenario B: load completed GRN → generate → preview → print → resolve; print ≠ stock | **[Confirmed]** Blueprint |
| Inventory impact of Print/Reprint is none | **[Confirmed]** CJ-C1 / CJ-C2 / Scope Matrix |
| Label fields: name, SKU, barcode, selling price; no HUID/purity | **[Assumed]** via CJ-10 Assumed / Blueprint M6 guidance |
| SKU + optional unit barcodes; unit optional | **[Confirmed]** support model via CJ-C2; unit policy detail **[Open]** CJ-11 |
| Reprint with history for prototype | **[Assumed]** via CJ-12 Assumed |
| Pending / Printed minimum status set; Generate → Pending | **[Confirmed]** CJ-C2 + this spec |
| Piece-tracking default Off; On coordinates with CM-05/CM-07 | **[Confirmed]** via CM-02 / CM-05; **CJ-05** remains Open |
| BR-05 primary executor; BR-02 templates; BR-04 = V; BR-06/08 None | **[Confirmed]** CJ-C3 matrix |
| Scope A Scenario B resolve = CM-06 Register (CM-07 later for stock) | **[Confirmed]** this spec / Scenario B sufficiency |
| Barcode values owned by CM-06; no CM-02 catalogue barcode field | **[Confirmed]** approved CM-02 |
| Multi-entity / multi-tenant not assumed | **[Confirmed]** exclusion |

---

## 21. Engineering Coordination (non-directive)

- Persist shared issuance / print-batch / reprint-history records consumed by Register and audit — do not fork screen-local stock.  
- Guard every Print/Reprint path so CM-07 quantities cannot change as a side effect.  
- Load Completed GRNs only; align with CM-05 GR-018.  
- Consume CM-02 identity and selling price only — **do not** invent or require a CM-02 barcode attribute; strip precious legacy fields from any inherited demo templates.  
- Generate must create **Pending** issuance before Print.  
- When CM-07 is absent, catalogue/SKU load only; block fabricated qty paths.  
- When piece-tracking On, coordinate unit references with CM-05 capture and CM-07 custody — do not invent a third unit master.  
- Surface CJ-10 / CJ-11 / CJ-12 as Assumed/Open rather than hard-coding final commercial label law.  
- CM-06 is **Product Owner Approved** (5 December 2026); Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 22. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-06 | **Product Owner Approved** (5 December 2026) |
| Spec Reviewer findings closed? | Yes (5 December 2026) — major + minors listed in revision note |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-05 bodies modified? | No |
| Application code modified? | No |
| CM-06 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-06 — Barcode & Tagging; 5 December 2026 (Product Owner Approved) |
| Modules covered | CM-06 |
| Documents referenced | Blueprint M6 / Scenario B; CJ-C1 §9 / §10; CJ-C2 CM-06; CJ-C3 CM-06 matrix; Scope Matrix; Clarification Register CJ-05/10/11/12; CJ-SPEC-CM-02 (no barcode field); CJ-SPEC-CM-05 (GR-018); dependency report |
| Self-review result | Pass with notes — Spec Reviewer Major + Minors closed; Product Owner Approved 5 December 2026 |
| Dependencies | CM-02 identity/price/piece-tracking (no barcode attribute); CM-05 completed GRN load + unit coord; CM-06 Register for Scenario B resolve; CM-07 soft (qty/load context + later stock resolve); CM-10 later sales resolve; CM-16 formats |
| Unresolved decisions | CJ-05, CJ-10, CJ-11, CJ-12 (safe Scope A behaviours stated as Assumed/Provisional where derived from Assumed opens; none invent stock-from-print, CM-02 barcode field, or close Open items) |
| Acceptance criteria | §18 (incl. Blueprint Scenario B via CM-06 Register; AC #13 → full §7 matrix) |
| Readiness status | **Product Owner Approved** (5 December 2026); freeze lifted — Antigravity may plan/implement CM-06 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 5 December 2026 (explicit chat “Approved” after Ready for Product Owner Review).  
- CM-06 implementation authorised; Scope A status = Implementation Planned (not module Accepted).  
- Do not amend approved CM-01–CM-05 bodies for barcode ownership.

---

*End of CJ-SPEC-CM-06 — Barcode & Tagging.*
