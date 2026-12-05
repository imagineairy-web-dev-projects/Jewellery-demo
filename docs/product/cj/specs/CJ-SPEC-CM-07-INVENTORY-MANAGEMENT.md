# CJ-SPEC-CM-07 — Inventory Management

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-07 — Inventory Management  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Spec Reviewer Major + Minors closed (5 December 2026): **Reserved** = Available↔Reserved only via authorised **CM-10** held-sale/allocation posts (CM-07 reflects only; Scope A may show zero Reserved until CM-10; movement event type + WF/§11 note; **no** CM-07-native Reserve UI); category filter via CM-02; BR-05 Ops = ledger surfaces + apply/reflect only; count baseline = system on-hand (variances CM-08 reflect); Scenario B acceptance = CM-06 Register + print≠stock even if CM-07 present; optional selling-price display; §3.1 primary Scenario B resolve = CM-06 Register; submission updated. **Product Owner Approved 5 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; findings closed). CM-07 implementation authorised (Implementation Planned). **Approved CM-01–CM-06 bodies and CJ-C* governors were not amended.**

**Purpose:** Define implementation-ready business requirements for the single trustworthy account of stock — quantity (or optional units) by location and on-hand status, inventory cost basis and valuation, and a complete movement history — by **receiving and reflecting** stock-affecting posts from CM-05, CM-08 and CM-10 (returns, held-sale/allocation). CM-07 does not own GRNs, barcode print, transfer/count/adjust process documents, sales/held-sale documents, CM-07-native Reserve UI, cash or selling-price policy.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M7; Scenario A qty/cost after Complete GRN; views) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** inventory governance (§10); transaction integrity (§9); cost ownership |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-07 module definition; on-hand statuses; Sold ≠ on-hand SKU status |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-07 matrix) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-07 Required A/B; Scenario A |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | CJ-05, 09, 11, 15, 16, 17, 19, 20, 21, 22, 24, 29, 30, 31 |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | Locations |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | Products/SKUs; piece-tracking flag |
| [CJ-SPEC-CM-05](./CJ-SPEC-CM-05-GOODS-RECEIPT.md) | Completed GRN posts qty + receipt cost once |
| [CJ-SPEC-CM-06](./CJ-SPEC-CM-06-BARCODE-AND-TAGGING.md) | Print ≠ stock; Scenario B resolve via CM-06 Register |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows (not final CJ policy) |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-07 is the **live stock ledger**: what is on hand, where, in which on-hand condition, at what inventory cost, and how every change happened.

It answers: *How much of each SKU do we hold at each location by on-hand status, what is it worth on inventory cost basis, can we sell or move it, and what events explain every change?*

**Operational problems it solves**

1. No single trustworthy quantity by location after receipts, moves and sales.  
2. Confusion between catalogue Active/Inactive and real on-hand condition.  
3. Treating **Sold** as if it were still an on-hand bucket (Blueprint §6.4 listing conflict — resolved below).  
4. Blurring receipt cost (CM-05), ongoing valuation (CM-07), selling price (CM-11) and cash (CM-12).  
5. Printing barcodes or saving Draft GRNs as if they created stock.  
6. No attributable movement trail when stock changes.

---

## 2. Business Objectives

1. Support Blueprint **Scenario A**: after **Complete GRN**, inventory quantity and cost basis at the receiving location are correct.  
2. Own **SKU × location × on-hand-status** balances as the sole quantity authority.  
3. Own **inventory cost basis and valuation** (fed by CM-05 receipt costs; maintained thereafter) — **FIFO Assumed** for prototype (**CJ-31**).  
4. Maintain **movement history** for every stock-affecting event; **consume / reflect** posts from CM-05, CM-08, CM-10 (and returns) — never duplicate process documents.  
5. Provide Scope A inventory surfaces: overview, register, details, location-wise, valuation, history, low-stock visibility; search/filter by SKU / name / barcode / location / status / **category (CM-02)**.  
6. Honour CJ-C1 §10: Available / Reserved / In Transit / Damaged / Hold as on-hand buckets; **Sold is not** an on-hand SKU balance status; Reserved only via CM-10 held-sale/allocation reflect.  
7. Keep piece-tracking **Off** by default; when On, coordinate with CM-05/CM-06 without inventing full unit UX (**CJ-05 Open**).  
8. Exclude GRN ownership, barcode print, transfer/count/adjust docs, sales/held-sale docs, CM-07-native Reserve UI, cash and selling-price policy.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Inventory Overview (totals / availability snapshot)  
- Inventory Register (list, search, filter)  
- Product Inventory Details  
- Location-wise Inventory  
- Stock Valuation (inventory cost basis view)  
- Stock Movement History  
- Low Stock / Reorder **visibility** (**CJ-09** — Assumed visibility; thresholds Open)  
- Search / filter by SKU, product name, barcode, location, on-hand status, and **category** (category identity from **CM-02**)  
- View quantity by on-hand status (Available, Reserved, In Transit, Damaged, Hold) — Reserved qty may be **zero** until CM-10 posts holds/allocations  
- Availability context for sale and transfer consumers (read model)  
- **Receive** inventory + cost basis from **completed** GRN posts (CM-05)  
- **Reflect** stock changes from CM-08 and CM-10 (and returns / held-sale / allocation) when those modules post  
- Optional unit custody records when piece-tracking On (coordinate only — no full unit UX)  
- **Scope A Scenario B — primary resolve remains CM-06 Register** (print ≠ stock). CM-07 may be present without changing Scenario B acceptance. Stock-view barcode resolve in CM-07 (when present) is supportive only; **later** primary stock resolve for stock surfaces is Scope B / later Scope A depth — it does **not** replace CM-06 Register as Scenario B acceptance authority  

### 3.2 In scope — Scope B **[Scope B]**

- Full commercial inventory governance (approvals thresholds, dual control, richer correction discipline)  
- Stronger low-stock / reorder policy after **CJ-09** closes  
- Richer damaged disposition coordination with CM-08 after **CJ-21**  
- Deeper unit-lifecycle custody when **CJ-05** / **CJ-11** close  
- Primary stock barcode resolve as default for stock surfaces (CM-06 Register remains issuance authority; Scenario B acceptance still satisfied by Register + print≠stock)  
- COGS supply discipline to CM-13 with confirmed costing method after **CJ-31**  
- Cross-location valuation and governance analytics  

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Goods Receipt document / Complete action ownership | **CM-05** (CM-07 receives the post) |
| Barcode / tag print, issuance Register | **CM-06** (print ≠ stock) |
| Transfer / count / adjust / damage **process documents** | **CM-08** (CM-07 reflects resulting balance changes) |
| Sales / billing / return / held-sale / allocation **documents** | **CM-10** (CM-07 reflects stock impact) |
| **CM-07-native Reserve / Unreserve UI or documents** | **Forbidden** — Available↔Reserved only via authorised CM-10 held-sale/allocation posts |
| Selling price / discount policy | **CM-11** (optional display context only; does not own it) |
| Cash, payables, receivables, refunds | **CM-12** |
| Product / SKU master; piece-tracking flag; **category master** | **CM-02** (CM-07 filters by category; does not own taxonomy) |
| Location master | **CM-01** |
| Adjustment reason codes / thresholds as config ownership | **CM-16** (+ CM-08 execution) |
| Gold/silver rates, purity, HUID, bullion, manufacturing stock | Out of domain |
| Creating stock by printing a barcode | **Forbidden** |
| Treating Sold as an on-hand SKU balance bucket | **Forbidden** (CJ-C1/C2 override Blueprint §6.4) |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-07

| Record | Description |
|--------|-------------|
| **Stock balance** | On-hand quantity for **SKU × location × on-hand status** |
| **Optional unit record** | Per-unit custody / on-hand or terminal marker when piece-tracking On |
| **Movement history** | Attributable trail of every stock-affecting event |
| **Inventory cost basis / valuation** | Cost layers / basis fed by CM-05 receipt costs; valuation snapshot for stock held |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Location identity | **CM-01** |
| Product / SKU identity; category; catalogue Active/Inactive; piece-tracking flag | **CM-02** |
| Completed GRN post (qty by bucket + receipt/landed cost) | **CM-05** |
| Barcode issuance / print status; Scenario B resolve Register | **CM-06** |
| Transfer / count / adjust / damage document outcomes | **CM-08** (when present) |
| Sale / return / held-sale / allocation document outcomes | **CM-10** (when present) |
| Selling price (display context only) | **CM-02** / **CM-11** |
| Numbering, tax display hooks, SoD mode, threshold config hooks | **CM-16** |

### 4.3 Cost ownership chain **[Confirmed]**

| Layer | Owner |
|-------|-------|
| PO line purchase **commitment** price | **CM-04** |
| Receipt / landed cost **on the GRN** | **CM-05** |
| Ongoing inventory **cost basis / valuation** | **CM-07** |
| Selling price / discount policy | **CM-11** |
| Cash / payable / receivable | **CM-12** |
| COGS / Gross Profit consumption | **CM-13** reads CM-07 cost basis |

CM-07 must not record cash or redefine selling-price policy. CM-11 may **read** cost for margin context only.

### 4.4 Balances vs statuses vs history **[Confirmed]**

| Concept | Owned here as |
|---------|----------------|
| **Stock balance** | On-hand quantity for SKU × location × on-hand status |
| **Current status** | On-hand condition of quantity (or unit) still in custody |
| **Movement history** | Event trail that explains how balances changed |

Do **not** confuse catalogue Active/Inactive (CM-02) with inventory on-hand status (CM-07).

### 4.5 Config vs core (CJ-C1 §3.2) **[Confirmed]**

| Concern | Class |
|---------|-------|
| On-hand status set (Available, Reserved, In Transit, Damaged, Hold); Sold not on-hand SKU status | **Core** |
| Movement history for every stock event | **Core** |
| Cost basis ownership after receipt | **Core** |
| FIFO as demo costing method | **Assumed** (**CJ-31**) until finance confirms |
| Low-stock thresholds / reorder rules | **CJ Config / Open** (**CJ-09**) — visibility Assumed |
| Piece-tracking when commercially mandatory | **Open** (**CJ-05**) |
| Adjustment reasons / approval thresholds | **CM-16 / CM-08**; Open (**CJ-19**, **CJ-20**) |

---

## 5. Blueprint §6.4 Sold vs CJ-C1 / CJ-C2 — Resolution Note **[Confirmed]**

**Conflict:** Blueprint §6.4 lists **Sold** among “inventory statuses” alongside Available, Reserved, In Transit, Damaged and Hold.

**Commercial authority:** CJ-C1 §10 and CJ-C2 CM-07 explicitly state:

> **Sold is not an on-hand stock balance status for SKU-level inventory.** A completed sale is an inventory **movement** that **reduces** on-hand quantity. For optional individual-piece tracking, a unit may carry a terminal “Sold” marker for traceability; that marker is **not** an available on-hand bucket and must not appear as sellable stock.

**Resolution for this specification and for Scope A/B build against CJ governors:**

| Layer | Rule |
|-------|------|
| **SKU-level on-hand statuses (CM-07)** | **Available, Reserved, In Transit, Damaged, Hold only** |
| **Completed sale** | Movement that **decreases** the appropriate on-hand bucket (normally Available, or Reserved if reserved qty is released/consumed per sale policy) — recorded in **movement history** |
| **Optional tracked unit** | May show terminal **Sold** as a **non-on-hand** unit marker after sale — never as SKU balance still “on hand” |
| **Blueprint §6.4 “Sold” listing** | Treated as **historical / superseded wording** for CJ commercial inventory; **CJ-C1 / CJ-C2 prevail** |
| **Scope Matrix** | Aligns: sale reduces qty; Sold ≠ on-hand SKU status |

Do **not** implement Sold as a filterable on-hand balance bucket in the Inventory Register. Do **not** keep sold qty inside Available.

---

## 6. On-Hand Statuses

### 6.1 Minimum on-hand set **[Confirmed]**

| Status | Meaning | Sellable? |
|--------|---------|-----------|
| **Available** | Sellable / transferable at location | Yes (subject to policy) |
| **Reserved** | Held for a pending sale or allocation — **qty only moves Available↔Reserved via authorised CM-10 held-sale/allocation posts**; CM-07 reflects | Not freely sellable to another cart without release |
| **In Transit** | Dispatched on transfer; not available at source or destination | No |
| **Damaged** | Unsellable pending write-off, return-to-supplier, or other disposition (**CJ-21 Open**) | No |
| **Hold** | Temporarily blocked from sale/transfer | No |

### 6.2 Quantity mode vs piece mode **[Confirmed]** / **[Open]**

- Default: **SKU quantity** by on-hand status at location (piece-tracking **Off** — CM-02).  
- When piece-tracking **On**: optional **per-unit** on-hand / terminal status — coordinate with CM-05 capture and CM-06 identity; **do not invent full unit UX** or close **CJ-05**.  
- Unit barcodes optional when tracking On (**CJ-11 Open**).

### 6.3 Reserved — ownership and Scope A behaviour **[Confirmed]**

| Rule | Statement |
|------|-----------|
| Who posts Available↔Reserved | **CM-10** only — authorised held-sale / allocation (and release / consume) outcomes |
| CM-07 role | **Reflect** balance bucket changes + movement history; never invent a parallel hold |
| CM-07 UI | **No** native Reserve / Unreserve action, document or screen |
| Scope A until CM-10 | Inventory surfaces **may show Reserved = 0** (or empty Reserved column) — still a valid on-hand status in the set |
| Sale of reserved qty | Consumed/released per CM-10 sale policy; CM-07 reflects; do not leave sold qty in Reserved or Available |

Held-sale expiry / estimate rules remain **CJ-30 Open** — do not invent expiry automation in CM-07.

---

## 7. Submodules and Capabilities

| Submodule | Scope | Capabilities |
|-----------|-------|--------------|
| **Inventory Overview** | A | Totals / availability snapshot across locations (scoped by role) |
| **Inventory Register** | A | List balances; search/filter SKU, name, barcode, location, on-hand status, **category (CM-02)** |
| **Product Inventory Details** | A | Per-SKU breakdown by location and status; cost basis visibility per permission; **optional** selling-price display context from CM-02/CM-11 |
| **Location-wise Inventory** | A | Stock at a selected location by SKU / status |
| **Stock Valuation** | A | Inventory value on **cost basis** (not selling price); FIFO Assumed (**CJ-31**) |
| **Movement History** | A | Trail of receipt / transfer / sale / return / reserve-release / adjustment / count / damage posts |
| **Low Stock / Reorder View** | A visibility | Show low-stock candidates (**CJ-09 Assumed** visibility; threshold rules Open) |
| **Ledger receive (GRN)** | A | Apply CM-05 Complete post once |
| **Ledger reflect (ops / sales / holds)** | A soft / B full | Apply CM-08 / CM-10 posts when those modules exist (incl. held-sale/allocation → Reserved) |
| **Availability check (read)** | A | Consumers (CM-10 / CM-08) read Available (and related) without owning balances |

---

## 8. Workflows

### WF-CM07-01 View Inventory Overview / Register / Details

```
Preconditions: User authorised to View (per §10)
→ Open Overview or Register
→ Search / filter by SKU, name, barcode, location, on-hand status, category (CM-02)
→ Open Product Inventory Details or Location-wise view
→ Show quantities by on-hand status (Reserved may be zero until CM-10); cost fields only if role may V cost (BR-08 etc.)
→ Selling price may appear optionally as display context from CM-02/CM-11 — not owned, edited, or required for acceptance
→ No Reserve / Unreserve control on CM-07 surfaces
```

### WF-CM07-02 View Valuation

```
Open Stock Valuation
→ Present inventory value from CM-07 cost basis (FIFO Assumed — CJ-31)
→ Do not use selling price as valuation
→ Do not post cash
```

### WF-CM07-03 View Movement History

```
Open Movement History (global or filtered by SKU / location / source doc)
→ Show attributable events: receipt, transfer dispatch/receive, sale, return, Reserve/Release (held-sale/allocation), adjustment, count variance, damage
→ Link to source document reference (CM-05 / CM-08 / CM-10) without owning those documents
```

### WF-CM07-04 Low-stock visibility **[Assumed]** via **CJ-09**

```
Open Low Stock / Reorder View
→ Show SKUs/locations below a configurable visibility threshold when configured
→ If thresholds not yet configured: provide a demo visibility list without inventing commercial reorder automation
→ Do not close CJ-09; do not invent mandatory reorder documents in CM-07
```

### WF-CM07-05 Receive stock from Completed GRN (ledger apply)

```
Trigger: CM-05 Complete GRN (exactly once)
→ CM-07 receives post: qty by bucket at receiving location + receipt/landed cost into cost basis
→ Default path (split unused): qty received → Available
→ If split used: accepted → Available; damaged → Damaged; held → Hold
→ Append movement history attributable to GRN reference
→ Idempotent: repeated Complete on same GRN must not double-post
```

Satisfies Scenario A and CJ-C1 §9 ledger receive map (§11.1).

### WF-CM07-06 Reflect stock operation post (CM-08)

```
Trigger: authorised completed CM-08 transfer / count / adjust / damage outcome
→ CM-07 reflects balance / status changes only (does not own the process document)
→ Count baseline = **system on-hand** quantity (SKU × location × on-hand status) as held by CM-07 at count time
→ Physical count document and variance calculation live in **CM-08**; CM-07 only **reflects** authorised variance outcomes (no CM-07-native count/adjust document)
→ Examples (CJ-C2):
     Transfer dispatch: Available↓ source; In Transit↑ (org total unchanged)
     Transfer receive: In Transit↓; Available↑ destination
     Adjustment / count variance / damage: per document outcome + reason/approval owned outside CM-07
→ Movement history entry required
→ Material approval thresholds remain CJ-19/CJ-20 Open — do not invent numeric limits here
```

### WF-CM07-07 Reflect sale / return post (CM-10)

```
Trigger: completed sale or return outcome from CM-10
→ Sale: reduce on-hand (normally Available, or Reserved if reserved qty is released/consumed per CM-10 sale policy); movement history; optional unit → terminal Sold marker
→ Return: restock or Hold/Damaged per return outcome (**CJ-29 Assumed** — damaged not auto-Available)
→ Never leave sold qty in Available or Reserved
→ Never treat Sold as an on-hand SKU balance row
```

### WF-CM07-08 Barcode resolve for stock (Scenario B + later)

```
Scope A Scenario B acceptance: primary resolve = **CM-06 Register**; print ≠ stock — **unchanged** even if CM-07 is present
CM-07 may be present for inventory surfaces without becoming Scenario B acceptance authority
When CM-07 present: stock views may optionally resolve barcode → SKU/unit + on-hand context using CM-06 issuance identity (supportive)
Later primary stock resolve for stock surfaces does not replace CM-06 issuance ownership or Scenario B Register acceptance
```

### WF-CM07-09 Reflect held-sale / allocation → Reserved (CM-10)

```
Trigger: authorised completed CM-10 held-sale / allocation (or release) outcome
→ CM-07 reflects Available↔Reserved bucket moves only — no CM-07-native Reserve UI or document
→ Hold: Available↓; Reserved↑ (same location; org total on-hand unchanged)
→ Release / cancel hold: Reserved↓; Available↑
→ Consume on sale: Reserved↓ (and/or Available↓ per CM-10 policy); sale movement as WF-CM07-07
→ Movement history event type: Reserve / Release (held-sale or allocation) — source CM-10 reference required
→ Scope A until CM-10 posts: Reserved may remain zero; do not invent demo Reserve buttons in CM-07
→ Held-sale expiry (**CJ-30 Open**) not invented here
```

---

## 9. Cost Basis and Valuation

### 9.1 Principles **[Confirmed]**

| Topic | Rule |
|-------|------|
| Ownership | CM-07 owns inventory cost basis and valuation after receipt |
| Feed | CM-05 Complete posts receipt / landed costs into CM-07 |
| Method (prototype) | **FIFO Assumed** (**CJ-31 Assumed**) — not final finance confirmation |
| Not selling price | Valuation and cost basis ≠ CM-11 selling price |
| Not cash | No cash, payment or payable posting in CM-07 |
| COGS | When stock is sold, CM-07 supplies cost basis inputs; CM-13 consumes for Gross Profit |
| Landed cost detail | Allocation richness remains **CJ-15 Assumed** — consume what CM-05 recorded; do not invent new formulae in CM-07 |

### 9.2 Scope A valuation view **[Confirmed]**

- Show stock value from inventory cost basis for on-hand quantities.  
- Cost read authority follows CJ-C3 (**BR-08 V cost read**; Ops roles as matrix — do not expose cost edit as price policy).  
- Tax treatment of inventory display follows configurable demo tax — **not** precious 3% jewellery special (**CJ-24 Open**).

---

## 10. Roles and Permissions (CJ-C3)

Aligned to the approved CJ-C3 matrix for **CM-07**:  
`BR-01: V` · `BR-02: V` · `BR-03: V (multi)` · `BR-04: V (assigned)` · `BR-05: Ops` · `BR-06: V` · `BR-07: V avail.` · `BR-08: V cost read` · `BR-09: V`

**No approval rights invented beyond CJ-C3.** Location scope applies where the matrix indicates assigned / multi-location view.

| Role | CM-07 authority (per CJ-C3) |
|------|-----------------------------|
| **BR-01 Organisation Owner** | View |
| **BR-02 Organisation Administrator** | View |
| **BR-03 Operations Manager** | View (multi-location) |
| **BR-04 Store Manager** | View (assigned locations); oversight consumer |
| **BR-05 Inventory Executive** | **Ops** — operates CM-07 **ledger surfaces** (views, search/filter, history, valuation context) and the **apply/reflect** of authorised posts from CM-05/CM-08/CM-10; **does not** create CM-07-native adjust, transfer, sale, count or Reserve documents |
| **BR-06 Procurement Executive** | View |
| **BR-07 Sales Executive** | **View availability** (Available / sellable context) — not unrestricted cost |
| **BR-08 Finance Executive** | **View cost read** (valuation / cost basis context) — does not own cost basis policy |
| **BR-09 Auditor** | View |

**Primary owner / executor (module Ops):** BR-05 (CJ-C3 module ownership table).  

**BR-05 Ops meaning for CM-07 (clarified):** Ops = use of inventory ledger **surfaces** + responsibility that authorised stock posts are **applied/reflected** correctly into balances, cost basis and movement history. It is **not** authority to invent CM-07-native stock-changing documents (adjust / transfer / sale / count / Reserve). Those documents remain **CM-05** (GRN), **CM-08** (ops) and **CM-10** (sales / held-sale / allocation).

**Approvals for material adjustments / write-offs:** sit on **CM-08** documents (BR-04 / BR-03 / BR-01 by threshold) — CM-07 **reflects** approved outcomes; does not invent a parallel approval workflow.

**Segregation notes**

- BR-07 may see availability for selling; must not silently gain full cost Ops.  
- BR-08 may read cost/valuation; must not redefine inventory cost ownership or posting rules.  
- SoD mode (Strict / Standard / Relaxed) is organisation config (CJ-C3 §8). Scope A may **simulate** permissions.  
- Silent overwrite of posted movements is forbidden.

Scope A may simulate personas. Do not claim production RBAC in the prototype.

---

## 11. Significant Ledger Behaviours — CJ-C1 §9

CM-07 does **not** own GRN / Transfer / Sale **documents**. It owns the **ledger receive and reflect** behaviours those documents trigger. The following maps are mandatory for build-ready integrity.

### 11.1 Receive inventory from Completed GRN

Transaction documented: **Receive Inventory Post (from Completed GRN)**. Elements map 1:1 to [CJ-C1 §9](../CJ-C1-PRODUCT-DEFINITION.md).

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Receive Inventory Post (from Completed GRN) |
| **2. Owning module** | **CM-07** — Inventory Management (ledger apply); **triggered by** CM-05 Complete |
| **3. Business purpose** | Increase on-hand stock at the receiving location and establish / extend inventory cost basis exactly once for that GRN |
| **4. Preconditions** | Source GRN is **Completed** (not Draft/Cancelled); receiving location valid (CM-01); SKU identity present (CM-02); receipt qty and cost present on GRN; post not already applied for this GRN |
| **5. Permissions** | Initiated by CM-05 Complete authority (**BR-05 Ops/X**; BR-04 X* as CM-05); CM-07 applies ledger under same completion event — no separate “approve inventory” invented for routine receipt |
| **6. Validations** | GRN Completed; qty > 0; costs ≥ 0 as recorded; location valid; bucket split coherent (accepted + damaged + held = received when split used); idempotency (no second apply); piece-tracked lines have unit identities when flag On |
| **7. State transitions** | No CM-07 document status — **balance** increases; cost basis updated; movement history entry **Posted** |
| **8. Affected records** | Stock balances (SKU × location × status); cost basis / layers; movement history; optional unit custody records |
| **9. Inventory impact** | Increase once: accepted → Available; damaged → Damaged; held → Hold; default unsplit received → Available |
| **10. Financial impact** | Inventory cost basis updated from GRN receipt/landed costs; **no cash**; payables remain CM-12 |
| **11. Audit requirements** | Who completed GRN / when; GRN reference on movement; attributable qty and cost |
| **12. Reversal / correction rules** | No silent un-post; corrections via governed CM-05 Reverse/Correct (**CJ-17 Assumed**) and/or CM-08 adjusting paths — each produces audited reversing/adjusting movements |

### 11.2 Reflect stock operation (CM-08)

Transaction documented: **Reflect Stock Operation Post**.

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Reflect Stock Operation Post |
| **2. Owning module** | **CM-07** (ledger reflect); **triggered by** completed CM-08 transfer/count/adjust/damage |
| **3. Business purpose** | Keep the live ledger aligned with authorised custody/quantity changes without owning the operational document |
| **4. Preconditions** | Valid completed CM-08 outcome; locations/SKUs valid; approvals satisfied when thresholds require (**CJ-20 Open** — do not invent numbers); for **count**, baseline qty is the **system on-hand** balance in CM-07 at count time |
| **5. Permissions** | CM-08 executors/approvers per CJ-C3; CM-07 applies reflect only for authorised completed outcomes |
| **6. Validations** | Source document completed; qty/status changes coherent (e.g. transfer: org total unchanged on dispatch/receive); reason present for adjustments (**CJ-19 Open** — demo controlled reasons Assumed at CM-08/CM-16); count variance reflect only from authorised CM-08 outcome (no CM-07-native variance post) |
| **7. State transitions** | Balances/status buckets update per operation type; history entry Posted |
| **8. Affected records** | Stock balances; optional units; movement history; valuation as qty/cost layers change |
| **9. Inventory impact** | As per operation (transfer / adjust / count variance / damage) — never invent a second ledger; count variances change on-hand only via CM-08 reflect |
| **10. Financial impact** | Cost basis / write-off effects as defined by operation and costing method; **no cash** |
| **11. Audit requirements** | Source CM-08 reference; who/when; qty and status from→to; count baseline reference when applicable |
| **12. Reversal / correction rules** | No silent overwrite of completed ops; governed reversing/adjusting documents — history preserved |

**Count baseline note:** Physical count **compares to system on-hand** (CM-07). Variance documents and approval live in **CM-08**; CM-07 **reflects** only.

### 11.3 Reflect sale / return (CM-10)

Transaction documented: **Reflect Sale / Return Inventory Post**.

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Reflect Sale / Return Inventory Post |
| **2. Owning module** | **CM-07** (ledger reflect); **triggered by** completed CM-10 sale or return |
| **3. Business purpose** | Reduce (sale) or restock/hold/damage (return) on-hand stock and release cost basis to COGS inputs as applicable |
| **4. Preconditions** | Completed sale/return; sufficient Available (or reserved) qty at selling location for sale; return outcome specified (**CJ-29 Assumed**) |
| **5. Permissions** | CM-10 executors/approvers per CJ-C3; CM-07 reflects only completed authorised outcomes |
| **6. Validations** | Sale qty ≤ available sellable qty at location; Sold not written as on-hand balance; return outcome drives bucket (Available / Hold / Damaged — damaged not auto-Available) |
| **7. State transitions** | On-hand balances decrease (sale) or increase/move buckets (return); optional unit → terminal Sold on sale |
| **8. Affected records** | Stock balances; movement history; cost basis / COGS inputs; optional unit terminal marker |
| **9. Inventory impact** | Sale reduces on-hand; return per outcome; **Sold ≠ on-hand SKU status** |
| **10. Financial impact** | Cost basis consumed for COGS input; **no cash** (cash/refund = CM-12); selling price remains CM-11/CM-10 |
| **11. Audit requirements** | Sale/return reference; location; qty; cost basis consumed; who/when |
| **12. Reversal / correction rules** | No silent restock without return document; corrections via governed CM-10/CM-08 paths |

### 11.4 Reflect held-sale / allocation — Available↔Reserved (CM-10)

Transaction documented: **Reflect Held-Sale / Allocation Inventory Post**.

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Reflect Held-Sale / Allocation Inventory Post |
| **2. Owning module** | **CM-07** (ledger reflect); **triggered by** authorised completed CM-10 held-sale / allocation / release |
| **3. Business purpose** | Move qty between Available and Reserved for a pending sale or allocation without inventing a CM-07 Reserve document |
| **4. Preconditions** | Valid completed CM-10 hold/allocation/release outcome; sufficient Available (for hold) or Reserved (for release/consume) at location; SKU/location valid |
| **5. Permissions** | CM-10 executors/approvers per CJ-C3; CM-07 reflects only authorised completed outcomes — **no** CM-07-native Reserve authority |
| **6. Validations** | Source document completed; Available↔Reserved coherent (org total on-hand unchanged on hold/release); no Reserve post without CM-10 reference |
| **7. State transitions** | Available↔Reserved buckets update; history entry Posted (event type Reserve / Release) |
| **8. Affected records** | Stock balances; movement history; optional unit hold marker if piece-tracking On (coordinate — do not invent full unit UX) |
| **9. Inventory impact** | Hold: Available↓ Reserved↑; Release: Reserved↓ Available↑; Consume on sale: per WF-CM07-07 / §11.3 |
| **10. Financial impact** | **None** on hold/release alone (cost basis unchanged until sale consumes); **no cash** |
| **11. Audit requirements** | CM-10 held-sale/allocation reference; who/when; qty; from→to status |
| **12. Reversal / correction rules** | Release or governed CM-10 correction only; no silent Unreserve in CM-07; **CJ-30** expiry not invented here |

Scope A may show **zero Reserved** until CM-10 posts — still compliant.

### 11.5 Non-posting events **[Confirmed]**

| Event | Inventory impact |
|-------|------------------|
| CM-05 Draft / Cancelled GRN | **None** |
| CM-06 Generate / Print / Reprint | **None** |
| Viewing CM-07 screens | **None** |
| Catalogue Active → Inactive | **None** to on-hand qty (history retained) |
| Any CM-07-native “Reserve” attempt without CM-10 post | **Rejected / not offered** |

---

## 12. Movement History

### 12.1 Requirement **[Confirmed]**

Every stock-affecting event **must** post a reviewable movement history entry.

Minimum event types:

| Event | Typical source |
|-------|----------------|
| Goods receipt | CM-05 Complete |
| Transfer dispatch / receive | CM-08 |
| Sale | CM-10 |
| Return restock / hold / damage | CM-10 (+ outcome) |
| **Reserve / Release (held-sale or allocation)** | **CM-10** (Available↔Reserved) — **not** CM-07-native |
| Adjustment | CM-08 |
| Count variance | CM-08 (baseline = system on-hand in CM-07) |
| Damage disposition / write-off | CM-08 (policy **CJ-21 Open**) |
| Governed reverse/correct of intake | CM-05 Z* / adjusting (**CJ-17 Assumed**) |

### 12.2 Entry content (business-level)

| Field | Required | Notes |
|-------|----------|-------|
| Movement reference | System | Unique |
| Event type | Yes | From controlled set above |
| SKU / optional unit | Yes | |
| Location(s) | Yes | From / to as applicable |
| On-hand status from → to | Yes | Or qty delta per bucket |
| Quantity | Yes | |
| Cost basis effect | As applicable | Per FIFO Assumed / method |
| Source module + document reference | Yes | CM-05 / CM-08 / CM-10 |
| Who / when | Yes | Audit |
| Notes / reason reference | Conditional | Adjustments require reason via CM-08/CM-16 |

---

## 13. Piece-Tracking Coordination

### 13.1 Default **[Confirmed]**

- Individual-piece tracking flag default **Off** (CM-02).  
- Scope A default mode: SKU quantity balances only.

### 13.2 When On **[Confirmed]** coordination / **[Open]** policy

| Topic | Rule |
|-------|------|
| Commercial “when mandatory” | **CJ-05 Open** — do not close |
| GRN Complete | CM-05 captures unit identities for received qty; CM-07 may hold unit custody after post |
| Barcode | CM-06 optional unit barcodes (**CJ-11 Open**); print never creates units in stock |
| CM-07 UX | May show unit custody in details when identities exist — **do not invent full unit lifecycle UX** |
| Sale | Unit may receive terminal **Sold** marker; qty leaves on-hand |

**Do not** create a third unit master outside CM-05/CM-06/CM-07 coordination.

---

## 14. Barcode Resolve vs Print Boundary

| Concern | Owner | Rule |
|---------|-------|------|
| Print / reprint / issuance Register | **CM-06** | Never changes CM-07 qty |
| Scope A Scenario B search/resolve (**acceptance**) | **CM-06 Register** | Primary resolve for Scenario B; **print ≠ stock**; acceptance **unchanged** if CM-07 is also present |
| Supportive stock-view resolve (when CM-07 present) | **CM-07** (optional) | May show on-hand context using CM-06 issuance identity — **not** Scenario B acceptance authority |
| Later primary **stock** resolve | **CM-07** | Consumes CM-06 issuance identity + on-hand context; does not replace CM-06 issuance |
| Later sales resolve consumer | **CM-10** | Out of CM-07 ownership |

**Resolve rule:** Finding a barcode must not be interpreted as creating stock. CM-06 print ≠ stock remains absolute. Scenario B acceptance = CM-06 Register resolve + print≠stock — **whether or not** CM-07 screens exist.

---

## 15. Low-Stock Visibility (**CJ-09**)

| Item | Treatment |
|------|-----------|
| Register status | **Open** |
| Prototype assumption | Visibility of low stock; thresholds configurable |
| Safe Scope A behaviour **[Assumed]** | Provide **Low Stock / Reorder View** as visibility; allow configurable threshold when present; if absent, demo visibility without inventing automated PO creation or commercial reorder law |
| Blocks build? | **No** — visibility Assumed; do not invent final CJ thresholds |

---

## 16. Data Requirements

### 16.1 Stock balance

| Field | Required | Notes |
|-------|----------|-------|
| SKU | Yes | CM-02 |
| Location | Yes | CM-01 |
| On-hand status | Yes | Available / Reserved / In Transit / Damaged / Hold only |
| Quantity on hand | Yes | ≥ 0 |
| Cost basis aggregate / layers | Yes for valuation | FIFO Assumed (**CJ-31**) |
| Last movement reference | Recommended | |

**Sold is not a balance row.**

### 16.2 Optional unit record (piece-tracking On)

| Field | Required | Notes |
|-------|----------|-------|
| Unit identity | Yes | Coordinated with CM-05/CM-06 |
| SKU | Yes | |
| Location | Yes while on-hand | |
| On-hand or terminal marker | Yes | Terminal Sold after sale — not an on-hand bucket |
| Barcode issuance link | Optional | CM-06 |

### 16.3 Valuation snapshot (view)

| Field | Notes |
|-------|-------|
| Quantity on hand (by location/status as filtered) | |
| Inventory cost basis value | Not selling price |
| Method label | FIFO Assumed until CJ-31 closes |

---

## 17. Business Rules

| ID | Rule |
|----|------|
| **INV-001** | CM-07 owns stock balances (SKU × location × on-hand status), optional unit custody, movement history and inventory cost basis/valuation. |
| **INV-002** | On-hand statuses are Available, Reserved, In Transit, Damaged, Hold only. |
| **INV-003** | **Sold is not** an on-hand SKU balance status (CJ-C1/C2 override Blueprint §6.4). |
| **INV-004** | Completed sale reduces on-hand qty and posts movement history; optional unit terminal Sold marker allowed. |
| **INV-005** | Every stock-affecting event posts movement history. |
| **INV-006** | Draft/Cancelled GRNs do not change inventory. |
| **INV-007** | Completed GRN posts inventory **exactly once**; repeated apply forbidden. |
| **INV-008** | CM-06 Print/Reprint never changes quantity, location or on-hand status. |
| **INV-009** | Transfer/count/adjust/damage **documents** are owned by CM-08; CM-07 only reflects outcomes. Count **baseline** = system on-hand in CM-07; variances post only via CM-08 reflect. |
| **INV-010** | Sales/return/held-sale/allocation **documents** are owned by CM-10; CM-07 only reflects outcomes. |
| **INV-011** | Inventory cost basis is fed by CM-05 receipt costs and maintained by CM-07; not selling price; not cash. |
| **INV-012** | Prototype costing method is **FIFO Assumed** (**CJ-31**); do not invent alternate production method as closed policy. |
| **INV-013** | Damaged and Hold must not silently become Available. |
| **INV-014** | Permissions follow CJ-C3: BR-05 Ops (= ledger surfaces + apply/reflect; **no** CM-07-native adjust/transfer/sale/count/Reserve docs); BR-07 V avail.; BR-08 V cost read; others View as matrix. |
| **INV-015** | Piece-tracking default Off; when On, coordinate with CM-05/CM-06; do not invent full unit UX or close **CJ-05**. |
| **INV-016** | Scope A Scenario B **acceptance** primary resolve = **CM-06 Register** + print≠stock; remains true if CM-07 is present. CM-07 later primary stock resolve for stock surfaces only. |
| **INV-017** | Low-stock view provides **visibility** (**CJ-09 Assumed**); do not invent closed commercial reorder automation. |
| **INV-018** | Catalogue Active/Inactive must not be mixed with on-hand status. |
| **INV-019** | No precious-metal / HUID / bullion inventory logic. |
| **INV-020** | Availability for sale/transfer is read from CM-07; consumers must not maintain a second quantity store. |
| **INV-021** | Return restock follows outcome (**CJ-29 Assumed**); damaged goods are not auto-Available. |
| **INV-022** | Completed stock-affecting posts are not silently overwritten (**CJ-17** alignment for intake corrections). |
| **INV-023** | Available↔Reserved moves **only** via authorised CM-10 held-sale/allocation posts; CM-07 reflects; **no** CM-07-native Reserve UI; Scope A may show zero Reserved until CM-10. |
| **INV-024** | Inventory Register supports **category** filter using CM-02 category identity (CM-07 does not own category taxonomy). |
| **INV-025** | Selling-price display on inventory surfaces is **optional** context from CM-02/CM-11 — not owned, edited, or required for CM-07 acceptance. |

---

## 18. Validation Rules

| ID | Validation |
|----|------------|
| **INVV-001** | Balance key must include SKU, location and an allowed on-hand status (not Sold). |
| **INVV-002** | Quantity on hand cannot go negative. |
| **INVV-003** | GRN receive post rejected if GRN not Completed or already applied. |
| **INVV-004** | Sale reflect rejected if sellable qty at location insufficient. |
| **INVV-005** | Transfer reflect must preserve organisation total on dispatch/receive (Available ↔ In Transit). |
| **INVV-006** | Cost basis valuation view must not substitute selling price as inventory value. |
| **INVV-007** | BR-07 must not receive unrestricted cost Ops through CM-07; availability view only. |
| **INVV-008** | When piece-tracking Off, unit-balance paths are not required. |
| **INVV-009** | When piece-tracking On and units claimed, unit identities must exist (coordinated) — do not invent at reflect time. |
| **INVV-010** | Movement history entry required for every accepted stock-affecting post. |
| **INVV-011** | Print/Reprint events must not be accepted as inventory posts. |
| **INVV-012** | Available↔Reserved posts rejected unless sourced from authorised completed CM-10 held-sale/allocation (or release). |
| **INVV-013** | Count variance posts rejected unless sourced from authorised completed CM-08 outcome (baseline = system on-hand). |

---

## 19. Cross-Module Dependencies

| Module | Relationship |
|--------|--------------|
| **CM-01** | Location master for all balances |
| **CM-02** | SKU identity; category; piece-tracking flag; catalogue status ≠ inventory status |
| **CM-05** | Posts qty + receipt cost on Complete; corrections via CJ-17 path |
| **CM-06** | Identity/print; Scenario B **acceptance** resolve; never writes qty; issuance identity for later/supportive stock resolve |
| **CM-08** | Owns transfer/count/adjust/damage docs; count baseline = CM-07 system on-hand; CM-07 reflects variances |
| **CM-10** | Owns sale/return/held-sale/allocation docs; CM-07 reflects (incl. Available↔Reserved) |
| **CM-11** | Selling price / discounts — **optional** display context in inventory only |
| **CM-12** | Cash/payables — not owned here |
| **CM-13** | Consumes CM-07 cost basis for COGS / Gross Profit |
| **CM-15** | Optional low-stock / movement notifications |
| **CM-16** | Config hooks (thresholds, reasons with CM-08, tax display, SoD) |

**Shared foundation:** One live ledger of balances + history + cost basis. Process documents live in CM-05/CM-08/CM-10; CM-07 never forks a second quantity store for screens.

---

## 20. Reports and Notifications

### Scope A

| Item | Notes |
|------|-------|
| Inventory Overview | Management snapshot |
| Inventory Register | Operational list/filter |
| Location-wise Inventory | Per-location stock |
| Stock Valuation | Cost-basis value (FIFO Assumed) |
| Movement History | Audit trail |
| Low Stock / Reorder View | Visibility (**CJ-09 Assumed**) |

### Scope B

| Item | Notes |
|------|-------|
| Valuation by location / status analytics | |
| Slow-moving / aged stock | After policy |
| Damaged stock aging / disposition | After **CJ-21** |
| COGS detail extracts for CM-13 | After **CJ-31** confirmation |

### Notifications (CM-15)

| Event | Scope |
|-------|-------|
| Low-stock visibility threshold crossed | A optional / B |
| Material negative-attempt / blocked sale for stock | B optional |
| Large valuation movement | B optional |

---

## 21. Edge Cases

| Case | Expected behaviour |
|------|--------------------|
| Complete GRN then expect stock | Qty + cost basis updated once at receiving location (Scenario A) |
| Second apply of same GRN | Block — no duplicate stock |
| Print barcode after receipt | Labels may print (CM-06); qty unchanged |
| User looks for “Sold” on-hand filter | Not offered as on-hand status; use movement history / sales docs |
| Sale attempts qty > Available | Block at CM-10 using CM-07 availability |
| Return damaged goods | Restock to Damaged/Hold per outcome — not auto-Available (**CJ-29 Assumed**) |
| Piece-tracking Off | SKU qty only |
| Piece-tracking On; no unit UX depth | Coordinate identities; no invented full unit console; **CJ-05** remains Open |
| CM-08 not yet built | Receive-from-GRN and views still required for Scenario A; reflect paths defined for later; no CM-07-native count/adjust |
| CM-10 not yet built | Sale / Reserved reflect defined; **Reserved may be zero**; do not invent CM-07 “manual sell” or Reserve bypass |
| Cost vs sell price confusion | Valuation uses cost basis only; sell price display is **optional** context |
| Zero on-hand after sale | Balance row may be zero or absent; history retained |
| Inactive SKU with remaining stock | Stock remains visible/historical; catalogue Inactive ≠ auto-write-off |
| Over-receipt / GRN correction | Intake rules stay CM-05 (**CJ-16** / **CJ-17**); CM-07 applies/reverses via governed posts only |
| Low stock without thresholds | View may show empty or demo candidates — do not invent closed CJ thresholds |
| Category filter without CM-02 category | Filter unavailable until category identity exists — do not invent a second taxonomy in CM-07 |
| Scenario B with CM-07 present | Acceptance still CM-06 Register resolve + print≠stock |
| Physical count | Baseline = system on-hand; variance only via CM-08 reflect |

---

## 22. Acceptance Criteria

### Scope A (Blueprint Scenario A + module rules)

1. After **Complete GRN**, inventory **quantity** at the receiving location matches accepted/default received qty (Scenario A).  
2. After **Complete GRN**, inventory **cost basis / valuation** reflects GRN receipt costs (Scenario A).  
3. Draft and Cancelled GRNs leave inventory unchanged.  
4. Repeated Complete / receive-apply on the same GRN does **not** duplicate stock.  
5. Inventory Overview, Register, Product Details, Location-wise, Valuation, Movement History and Low-Stock visibility surfaces exist as Scope A capabilities.  
6. Search / filter works by SKU, product name, barcode, location, on-hand status and **category (CM-02)**.  
7. On-hand statuses shown: Available, Reserved, In Transit, Damaged, Hold — **not** Sold as an on-hand bucket; Reserved may be zero until CM-10.  
8. Movement history records the GRN receipt event with source reference; Reserve/Release event type defined for CM-10 held-sale/allocation.  
9. CM-06 Print does not change CM-07 quantity (Scenario B / CM-06 alignment) — holds whether or not CM-07 is present.  
10. Scope A Scenario B **acceptance**: primary barcode resolve = **CM-06 Register** + print≠stock; **unchanged** if CM-07 is present. CM-07 is not required for Scenario B acceptance.  
11. Valuation uses inventory **cost basis**, not selling price; no cash posting in CM-07.  
12. Costing method labelled / applied as **FIFO Assumed** (**CJ-31**) without claiming final finance closure.  
13. Permissions match the **full CJ-C3 CM-07 matrix in §10** (`BR-01: V` · `BR-02: V` · `BR-03: V (multi)` · `BR-04: V (assigned)` · `BR-05: Ops` · `BR-06: V` · `BR-07: V avail.` · `BR-08: V cost read` · `BR-09: V`); BR-05 Ops = ledger surfaces + apply/reflect only.  
14. Piece-tracking Off by default; when On, coordinate with CM-05/CM-06 without inventing full unit UX or closing **CJ-05**.  
15. Low-stock view provides visibility (**CJ-09 Assumed**) without inventing closed reorder automation.  
16. Explicit Blueprint §6.4 Sold vs CJ-C1/C2 resolution is honoured in behaviour and UI filters.  
17. Boundaries held: not GRN (CM-05), not barcode print (CM-06), not transfer/count/adjust docs (CM-08), not sales/held-sale docs (CM-10); **no** CM-07-native Reserve UI.  
18. CJ-C1 §9 receive/reflect maps in §11 are satisfied for GRN receive (and defined for CM-08/CM-10 reflect including Reserved).  
19. Available↔Reserved only via authorised CM-10 held-sale/allocation posts; CM-07 reflects only (§6.3, WF-CM07-09, §11.4).  
20. Count baseline = system on-hand; count variances only via CM-08 reflect (no CM-07-native count/adjust).  
21. **Soft / optional:** Selling price may be shown as display context from CM-02/CM-11 — **not** required for CM-07 Scope A acceptance; never editable as price policy here.

### Scope B

22. Full governance depth (thresholds, dual control, richer corrections) after related CJ opens close.  
23. CM-07 primary stock barcode resolve as default for stock surfaces (Scenario B acceptance still satisfiable via CM-06 Register + print≠stock).  
24. Confirmed costing method after **CJ-31**; richer landed-cost consumption after **CJ-15**.  
25. Damaged disposition and count/adjust policy depth after **CJ-19 / CJ-20 / CJ-21 / CJ-22**.

---

## 23. Open Clarifications (implementation impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour | Blocks implementation? |
|----|----------|----------------------|------------------------|------------------------|
| **CJ-05** | When is individual-piece tracking required commercially? | When unit mode is mandatory | Flag default **Off**; when On, coordinate with CM-05/CM-06; **do not** invent full unit UX or close CJ-05 | No |
| **CJ-09** | Low-stock / reorder rules? | Thresholds / automation | **Visibility** of low stock; configurable thresholds when present — **[Assumed]** visibility | No |
| **CJ-11** | SKU barcode only, or unit barcodes for some lines? | Unit path policy | Both supported; unit optional when tracking On; resolve via CM-06 Register for Scenario B | No |
| **CJ-15** | Landed cost components and allocation method? | Cost layer richness | Consume costs as recorded on CM-05 GRN; no new CM-07 formulae — **[Assumed]** | No |
| **CJ-16** | Partial / over-receipt rules? | Intake qty edge cases | Remain CM-05 gated; CM-07 posts only authorised completed qty | No |
| **CJ-17** | Correction procedure for completed GRNs? | Reversal path | No silent un-post; governed reverse/adjust movements — **[Assumed]** | No |
| **CJ-19** | Stock adjustment reason list? | Adjust reflect metadata | Reasons owned with CM-08/CM-16; controlled demo reasons — do not invent final CJ list in CM-07 | No |
| **CJ-20** | Adjustment / count approval thresholds? | Dual control | Reflect only authorised completed CM-08 outcomes; no invented numeric thresholds | No |
| **CJ-21** | Damaged stock disposition paths? | Damaged lifecycle | Support Damaged on-hand status; further write-off/return paths wait for CM-08 / policy | No |
| **CJ-22** | Count frequency and variance tolerance? | Count reflect policy | Ad hoc counts when CM-08 present; tolerance not invented here | No |
| **CJ-24** | Tax treatment for imitation jewellery? | Valuation/tax display | Configurable demo tax — **not** precious 3% special | No |
| **CJ-29** | Return outcomes (Available / Hold / Damaged)? | Return reflect buckets | Outcome-driven; damaged not auto-Available — **[Assumed]** | No |
| **CJ-30** | Estimates and held-sale expiry rules? | Auto-release of Reserved | Reflect CM-10 hold/release when posted; **do not** invent expiry automation in CM-07 | No |
| **CJ-31** | Inventory costing method (FIFO vs other)? | Valuation / COGS | **FIFO** for prototype — **[Assumed]**; await finance confirmation | No |

**Do not close or alter Clarification Register decisions in this specification.**

---

## 24. Assumptions

| Item | Class |
|------|-------|
| Scenario A: Complete GRN → correct qty & cost at receiving location | **[Confirmed]** Blueprint / Scope Matrix |
| On-hand statuses: Available, Reserved, In Transit, Damaged, Hold | **[Confirmed]** CJ-C1 / CJ-C2 |
| Sold ≠ on-hand SKU status (overrides Blueprint §6.4 listing) | **[Confirmed]** CJ-C1 / CJ-C2 / Scope Matrix |
| Movement history for every stock event | **[Confirmed]** CJ-C1 / CJ-C2 |
| Cost ownership: CM-05 records → CM-07 owns basis/valuation; not CM-11; no cash | **[Confirmed]** CJ-C1 / CJ-C2 |
| FIFO for prototype | **[Assumed]** via CJ-31 Assumed |
| Low-stock visibility without closed reorder law | **[Assumed]** via CJ-09 |
| Return outcomes outcome-driven; damaged not auto-Available | **[Assumed]** via CJ-29 |
| Piece-tracking default Off; On coordinates without full unit UX | **[Confirmed]** via CM-02/CM-05/CM-06; **CJ-05** Open |
| Scenario B acceptance primary resolve = CM-06 Register + print≠stock (even if CM-07 present); CM-07 later/supportive stock resolve | **[Confirmed]** CM-06 / this spec |
| Print ≠ stock | **[Confirmed]** CJ-C1 / CM-06 |
| BR-05 Ops = ledger surfaces + apply/reflect; no CM-07-native stock docs; BR-07 V avail.; BR-08 V cost read; others V as matrix | **[Confirmed]** CJ-C3 / this spec |
| CM-08/CM-10 process docs excluded; CM-07 reflects only | **[Confirmed]** CJ-C2 |
| Available↔Reserved only via CM-10 held-sale/allocation; no CM-07 Reserve UI; Scope A may show zero Reserved | **[Confirmed]** this spec / CJ-C1–C2 status set |
| Count baseline = system on-hand; variances via CM-08 reflect only | **[Confirmed]** CJ-C1 reconciliation / this spec |
| Category filter via CM-02 | **[Confirmed]** this spec |
| Optional selling-price display (soft AC) | **[Confirmed]** this spec |

---

## 25. Engineering Coordination (non-directive)

- Persist a single shared balance + movement-history + cost-basis account — no screen-local duplicate qty stores.  
- Apply CM-05 Complete posts idempotently; guard Print paths so qty cannot change.  
- Honour Sold ≠ on-hand SKU status in filters, aggregates and availability checks.  
- Available↔Reserved only from CM-10 held-sale/allocation posts; no CM-07-native Reserve control.  
- Expose availability read models for CM-10/CM-08 without letting those modules own balances.  
- When piece-tracking On, coordinate unit custody with CM-05/CM-06 — do not invent a third unit master or full unit UX.  
- Surface CJ-09 / CJ-30 / CJ-31 (and related opens) as Assumed/Open rather than hard-coding final commercial law.  
- CM-07 is **Product Owner Approved** (5 December 2026); Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 26. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-07 | **Product Owner Approved** (5 December 2026) |
| Spec Reviewer Major + Minors | Closed (5 December 2026) — Spec Reviewer Pass with notes; findings closed |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-06 bodies modified? | No |
| Application code modified? | No |
| CM-07 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-07 — Inventory Management; 5 December 2026 (Product Owner Approved) |
| Modules covered | CM-07 |
| Documents referenced | Blueprint M7 / §6.4 / Scenario A/B; CJ-C1 §9 / §10; CJ-C2 CM-07; CJ-C3 CM-07 matrix; Scope Matrix; Clarification Register CJ-05/09/11/15/16/17/19/20/21/22/24/29/30/31; CJ-SPEC-CM-01/02/05/06 |
| Self-review result | Pass with notes — Spec Reviewer Major + Minors closed; Product Owner Approved 5 December 2026 |
| Dependencies | CM-01 locations; CM-02 SKU/category/piece-tracking; CM-05 Complete post (qty+cost); CM-06 issuance/print≠stock + Scenario B Register acceptance resolve; CM-08 count/ops reflect (baseline = system on-hand); CM-10 sale/return/held-sale/allocation reflect (Available↔Reserved); CM-11 optional price display; CM-12/13 cash/COGS consumers; CM-16 config hooks |
| Unresolved decisions | CJ-05, CJ-09, CJ-11, CJ-15, CJ-16, CJ-17, CJ-19, CJ-20, CJ-21, CJ-22, CJ-24, CJ-29, CJ-30, CJ-31 (safe Scope A behaviours stated; none close Open items or invent Sold-as-on-hand, stock-from-print, CM-07-native Reserve, or cash-in-CM-07) |
| Acceptance criteria | §22 (incl. Blueprint Scenario A; Scenario B acceptance via CM-06 Register + print≠stock; Reserved via CM-10 only; count baseline; category filter; soft sell-price AC; full §10 permissions; CJ-C1 §9 maps) |
| Readiness status | **Product Owner Approved** (5 December 2026); Antigravity may plan/implement CM-07 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 5 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; findings closed).  
- CM-07 implementation authorised; Scope A status = Implementation Planned (not module Accepted).  
- Do not amend approved CM-01–CM-06 bodies or CJ-C* governors.  
- Blueprint §6.4 Sold listing is explicitly overridden by CJ-C1/C2 for CJ delivery (§5).

---

*End of CJ-SPEC-CM-07 — Inventory Management.*
