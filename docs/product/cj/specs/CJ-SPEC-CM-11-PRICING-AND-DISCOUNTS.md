# CJ-SPEC-CM-11 — Pricing and Discounts

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-11 — Pricing & Discounts  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Spec Reviewer Minors 1–5 closed (5 December 2026): CM-11 editable discount-limit values vs CM-16 hooks-only; after Publish CM-02 reference **must equal** CM-11 Current; **Active SKU** hard reject for new price Ops; AC consume check + governance note moved out of behavioural AC. Spec Reviewer **Pass with notes**. **Product Owner Approved 5 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; Minors closed). CM-11 implementation authorised (Implementation Planned). **Approved CM-01–CM-10 bodies and CJ-C\* governors were not amended.** No application code.

**Purpose:** Define implementation-ready business requirements for **product-based selling-price and discount policy** — working selling prices, demo/configurable discount limits, exceptional-discount approval thresholds (policy definition), price-change history, and optional margin context from cost — without owning the product/SKU master, applying prices on the invoice, inventory cost/valuation, tax rate masters, cash settlement, or precious-metal pricing engines.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M11 Pricing and Discount Management; M10 discount limits; Scenario D discount step) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** pricing policies (**§3.2**); inventory cost vs selling price (**§8**); transaction integrity (**§9**); product-based pricing assumption (**§12**) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-11 module definition; boundaries vs CM-02 / CM-07 / CM-10 / CM-16; cost ownership chain |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-11 matrix; BR-01 primary; BR-03 / BR-04 propose; price-list/discount-policy Appr; CJ-41 / CJ-46) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-11 Required A/B; no metal rates / wholesale trade-pricing in Scope A |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | **Open:** CJ-24, CJ-25, CJ-37a · **Assumed:** CJ-23, CJ-26 · **Also Open (CJ-C3 appendix / programme):** CJ-41, CJ-42, CJ-46 |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | Product/SKU master; may hold list/selling-price **reference fields** — CM-11 owns **policy** |
| [CJ-SPEC-CM-07](./CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md) | Inventory cost basis / valuation ownership; CM-11 may read cost for margin context only |
| [CJ-SPEC-CM-10](./CJ-SPEC-CM-10-SALES-AND-BILLING.md) | Consumes selling price / discount policy; applies prices/discounts on the invoice |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows or Blueprint/C2 contracts — **not** final CJ policy |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-11 is the **selling-price and discount-policy authority**: it governs what retail selling prices and discount rules the organisation uses, records price-change history, and defines (or links) exceptional-discount approval thresholds — then **exposes** those policies for CM-10 to apply at the counter.

It answers: *What may we sell this product for, what discount bands are normal vs exceptional, who may change price or raise the limit, and what history proves the change — without inventing a second product master, owning inventory cost, applying the invoice, or introducing metal-rate / precious tax / old-gold / credit specials?*

**Operational problems it solves**

1. Sales inventing unit prices with no governed selling-price source.  
2. Discounts with no demo/policy limit or approval narrative.  
3. Silent price changes with no attributable history.  
4. Blurring **inventory cost / valuation** (CM-07) with **selling price** (this module).  
5. Shadow SKU catalogues inside Pricing that diverge from CM-02.  
6. Metal-rate, purity, making-charge or precious-jewellery tax engines entering imitation commerce.  
7. Wholesale / trade-pricing depth entering Scope A without **CJ-37a** approval.

---

## 2. Business Objectives

1. Provide Blueprint **M11** capabilities: Product Pricing, Price List (Scope A depth per **CJ-23**), Discount Policies / Discount Configuration, Price History.  
2. Govern **product-based** selling prices — **no** metal rates, purity formulas or making-charge engines (**[Confirmed]** Blueprint M11; CJ-C2).  
3. Own **discount policy and limits** consumed by **CM-10** at sale (**[Confirmed]** CJ-C2).  
4. Own **price-change history** for attributable selling-price changes (**[Assumed]** **CJ-26** — basic in demo; fuller commercial depth Scope B).  
5. Define **exceptional-discount approval thresholds** as **policy** (numeric values **Open** — **CJ-25**, **CJ-41**); CM-10 **simulates** Appr beyond limit.  
6. Allow **margin context** by **consuming** purchase / inventory cost from **CM-05 / CM-07** without owning cost or valuation (**[Confirmed]** CJ-C1 §8 / CJ-C2).  
7. Keep **CM-02** as the product/SKU master; CM-11 must **not** become a shadow catalogue (**[Confirmed]** CJ-C2 / CM-02 handoff).  
8. Honour CJ-C3: **BR-01** primary Ops/Approve/Govern; **BR-03** view + propose; **BR-04** view + propose\* under policy; Sales **view** sell price; Inventory **view** cost context; **BR-06 None** for price policy Ops.  
9. Exclude old-gold exchange pricing, precious-metal tax specials, credit/partial-pay settlement law, and wholesale trade-pricing until separately approved.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]** / Assumed rows noted

- **Product Pricing** — maintain / authorise the working **product-level selling price** used by sales and labels (**[Assumed]** **CJ-23**: product-level cost + selling price practice for prototype)  
- **Discount Policies / Discount Configuration** — configurable **demo** discount limits and bands consumed by CM-10 (**[Confirmed]** Blueprint M10/M11; numeric values **Open** — **CJ-25**, **CJ-41**)  
- **Price History** — basic attributable history of selling-price changes (**[Assumed]** **CJ-26**)  
- **Price List** — Scope A may present a **simple** list/view of product selling prices (same product-level practice); multi-list / channel / customer-tier engines are **Scope B** / subject to **CJ-23** confirmation  
- **Exceptional discount threshold policy** — define that beyond-limit discounts require Appr (simulate in Scope A); **do not invent** final production % or ₹ gates while **CJ-25 / CJ-41 Open**  
- **Margin context (optional display)** — show consumed purchase / inventory cost beside selling price for authorised viewers — **read-only** from CM-05/CM-07  
- Soft / simulate propose → approve for organisation-wide price or discount-policy changes (**CJ-46 Open** for Store Manager edit vs propose)

### 3.2 In scope — Scope B **[Scope B]**

- Confirmed multi price-list / margin-rule practice after **CJ-23** closes beyond product-level Assumed  
- Confirmed production discount limits and approval authority after **CJ-25** / **CJ-41** close  
- Fuller price-change governance and history after **CJ-26** commercial confirmation  
- Governed organisation-wide edit vs propose after **CJ-46** closes  
- Confirmed SoD mode interaction for pricing approvals after **CJ-39** / **CJ-42** close  
- Wholesale / trade-pricing capabilities **only if** **CJ-37a** is approved (not implied by this Scope A pass)  
- Richer channel / location / customer-segment price lists when product authority adds them

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Product / SKU / category **master** identity | **CM-02** (CM-11 references Active SKUs; does not shadow the catalogue) |
| Applying unit price / discount on the **invoice / cart** | **CM-10** (consumes CM-11 policy) |
| Inventory cost basis / valuation ownership | **CM-07** (CM-05 records receipt costs) |
| Tax **rate master** / document numbering / SoD mode config ownership | **CM-16** (CM-11 may link threshold hooks; tax rates not owned here) |
| Payment / AR / refund / credit-note settlement | **CM-12** / Open clarifications — **do not invent** |
| Net sales / P&L formulas (discounts as P&L inputs) | **CM-13** (reads sale facts from CM-10) |
| Metal rates, purity formulas, making charges, HUID / hallmark pricing | **Forbidden** (Blueprint M11; CJ-C2 replaces legacy M9 metal-rate module) |
| Old-gold / scrap exchange valuation as tender or price basis | **Forbidden** |
| Precious-jewellery tax specials (e.g. hardcoded 3%) | **Forbidden** (**CJ-24 Open** — tax treatment owned with CM-16 / sale path; not invented here) |
| Wholesale bulk / trade-pricing engines | **Out of Scope A**; **Open** **CJ-37a** — do not invent |
| Credit / partial-pay / credit-limit pricing specials | **Forbidden** while **CJ-27** / **CJ-35 Open** (owned with CM-10/CM-12 — do not invent in CM-11) |
| Shadow SKU master or parallel inventory cost ledger inside CM-11 | **Forbidden** |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-11

| Record | Description |
|--------|-------------|
| **Selling-price definition** | Authoritative working retail selling price for a product/SKU under current Scope A practice (aligned to CM-02 selling-price reference — see §4.3) |
| **Discount policy** | Normal discount bands / demo limits; rules describing when Appr is required |
| **Exceptional-discount threshold policy** | Policy that beyond-limit discounts need independent Appr (numeric values Open — labelled demo only) |
| **Price history** | Attributable trail of selling-price (and, when in scope, policy) changes |
| **Price list (Scope A simple / Scope B richer)** | Scope A: organised view of product selling prices; Scope B: multi-list depth after **CJ-23** |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Product / SKU identity, Active/Inactive, catalogue attributes | **CM-02** |
| Organisation / location context (if price later scoped by location) | **CM-01** (**[Provisional]** — Scope A Assumed org-wide product-level price; do not invent multi-location price engines while unconfirmed) |
| Purchase / receipt cost context | **CM-05** (read for margin context only) |
| Inventory cost basis / valuation | **CM-07** (read for margin context only) |
| Tax rates, numbering, threshold **config hooks**, SoD mode | **CM-16** (**[Assumed]** where SPEC absent) |
| Who applied a discount on a completed invoice | **CM-10** (application trail on sale; CM-11 owns **policy**, not the sale line) |

### 4.3 CM-02 alignment — policy vs catalogue field **[Confirmed]** principle

| Concern | Owner |
|---------|-------|
| Product/SKU master; category; Active/Inactive | **CM-02** |
| Working **selling-price reference field** on the product (catalogue surface / label feed) | **CM-02** may **hold** the field |
| **Selling-price / discount / price-list policy** and **price-change history** | **CM-11** |
| Unit price + discount **application** on cart/invoice | **CM-10** |

**Rules**

1. CM-11 must **not** create a shadow SKU master. Every price definition references an existing **CM-02** product/SKU.  
2. Scope A **[Assumed]** (**CJ-23**): the authoritative retail unit price for CM-10 (and label consumers such as CM-06) is the **CM-11-governed product-level selling price**, which remains **aligned** with the CM-02 selling-price reference — one commercial working price, not two competing ledgers.  
3. Changing selling price is a **CM-11 policy transaction** (with history); CM-02’s reference field is updated/aligned as the catalogue surface of that same working price — **not** an independent price authority.  
4. **After Publish:** the CM-02 selling-price reference **must equal** the CM-11 Current working selling price for that SKU. Catalogue edit of sell price is **not** an independent writable authority — edits go through CM-11 (or are treated as CM-11 publishes).  
5. Until this specification is **Product Owner Approved** and implemented, approved **CJ-SPEC-CM-10** may continue its interim consume of CM-02 product-level selling price; this draft defines the target consume contract (**CM-10 → CM-11**) without amending the approved CM-10 body.

### 4.4 Config vs core (CJ-C1 §3.2) **[Confirmed]** / Open items noted

| Concern | Class |
|---------|-------|
| Product-based selling price (no metal-rate engine) | **Core** |
| Discount policy exists; beyond-limit requires Appr narrative | **Core** principle |
| Numeric discount limits / threshold values | **CJ Config / Open** (**CJ-25**, **CJ-41**) — demo limits Assumed |
| Pricing practice (fixed product price vs multi-list / margin rules) | **Assumed** product-level for Scope A (**CJ-23**); fuller practice **Open** to confirm |
| Price-change history | **Core** principle; Scope A basic **[Assumed]** (**CJ-26**); commercial depth Scope B |
| Tax treatment | **Open** (**CJ-24**) — not owned/invented here |
| Store Manager org-wide price edit vs propose | **Open** (**CJ-46**) |
| SoD mode for pricing approvals | **Open** (**CJ-39**, **CJ-42**) |
| Wholesale / trade pricing | **Open** (**CJ-37a**) — out of Scope A |
| Location-scoped or customer-tier prices | **[Scope B]** / unconfirmed — do not invent as Scope A law |

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Product Pricing** | Required | View/set/authorise product-level selling price for Active SKUs; optional margin context from cost |
| **Price List** | Required (simple) | List/search product selling prices; Scope A = product-level practice (**CJ-23 Assumed**); multi-list engine **Scope B** |
| **Discount Policies** | Required | Define normal discount bands / demo limits; document beyond-limit → Appr |
| **Discount Configuration** | Required | Maintain labelled demo threshold **values** owned by **CM-11** and consumed by CM-10; **CM-16** holds **hooks/links only** — no second conflicting editable threshold UI in Scope A (**PRC-020**); production numbers **Open** |
| **Price History** | Required (basic) | Who/when/old→new selling price; reason **[Provisional]** optional in Scope A |
| **Margin context** | Optional display | Read-only cost from CM-05/CM-07; never edit inventory cost here |
| **Exceptional threshold policy** | Required (policy definition) | State that exceptional discounts need Appr; simulate numbers only |
| **Multi price-list / margin rules** | Out of invented Scope A depth | **[Scope B]** after **CJ-23** |
| **Trade / wholesale pricing** | Out | **CJ-37a Open** |
| **Invoice / cart pricing UX** | Out | Owned by **CM-10** |
| **Tax rate UI** | Out | Owned by **CM-16** |

---

## 6. User Workflows

### WF-CM11-01 Set / change product selling price

```
Authorised user (BR-01 Ops; or BR-03/BR-04 propose per CJ-46 Open)
→ Open Product Pricing / Price List for a CM-02 SKU
→ View current selling price (+ optional margin context from CM-07/CM-05 cost — read-only)
→ Enter new selling price (≥ 0)
→ Optionally capture change reason [Provisional]
→ If propose-only role: submit for BR-01 Approve; else Publish/Save when authorised
→ Working selling price updates; CM-02 reference aligns; Price History records old→new
→ Future CM-10 carts consume the new price; completed historical invoices unchanged
```

Maps to **this spec §11.1** (Change Selling Price) under the **CJ-C1 §9 twelve-element** standard.

### WF-CM11-02 Maintain discount policy / demo limits

```
Authorised user (BR-01 Ops/Govern; BR-03 may propose)
→ Open Discount Policies / Discount Configuration
→ Set labelled demo normal-limit band(s) (%, and/or absolute — labels only while CJ-25/41 Open)
→ Confirm rule: discount within limit → CM-10 may apply without exceptional Appr;
               discount beyond limit → CM-10 requires simulate Appr (BR-04+)
→ Save policy; audit who/when
→ Do NOT invent final production %/₹ gates as closed CJ law
```

Maps to **this spec §11.2** (Maintain Discount Policy).

### WF-CM11-03 Propose → approve price or discount-policy change (simulate)

```
Proposer (BR-03 or BR-04 propose* — CJ-46 Open for Store Manager depth)
→ Submit proposed selling-price change or discount-policy change
→ Approver (BR-01) Approve or Reject
→ On Approve: apply as Publish; write Price History / policy audit
→ Initiator must not be sole approver when Appr required (SoD intent; mode Open CJ-39/42)
```

Maps to **this spec §11.3** (Approve Price / Discount Policy Change).

### WF-CM11-04 View price history

```
Authorised viewer (per CJ-C3 matrix — typically BR-01/03/04/02; Sales view sell price)
→ Open Price History for SKU (or policy audit for discount limits)
→ Inspect prior selling prices, who changed, when, optional reason
→ No silent overwrite of history
```

### WF-CM11-05 CM-10 consume path (boundary — owned by CM-10)

```
CM-10 Quick Sale adds Active SKU
→ Unit selling price resolved from CM-11-governed working price (aligned CM-02 reference)
→ Operator applies discount within CM-11 demo/policy limit OR requests Appr beyond limit
→ CM-10 owns cart/invoice application; CM-11 is not the POS
```

Documented for boundary clarity; sale transaction maps remain in **CJ-SPEC-CM-10**.

---

## 7. Screens / Surfaces (business, not wireframes)

| Surface | Scope A intent |
|---------|----------------|
| **Product Pricing** | Maintain working selling price per SKU; optional cost/margin context |
| **Price List** | Searchable list of product selling prices (simple product-level) |
| **Discount Policies** | Narrative + band definitions for normal vs exceptional discount |
| **Discount Configuration** | Labelled demo limit values consumed by CM-10 |
| **Price History** | Attributable selling-price change trail |

Blueprint M11 screen names are authoritative for Scope A intent. Exact layout is UX/engineering.

---

## 8. Business Rules

| ID | Rule |
|----|------|
| **PRC-001** | Pricing is **product-based**. Metal rates, purity formulas, making charges, HUID/hallmark pricing are **forbidden**. |
| **PRC-002** | CM-11 owns selling-price / discount / price-list **policy** and **price history**. It does **not** own the product/SKU master (**CM-02**). |
| **PRC-003** | Every selling-price definition references an existing **CM-02** product/SKU. No orphan or shadow catalogue rows. |
| **PRC-004** | Scope A working retail unit price is the **CM-11-governed product-level selling price**, aligned with the CM-02 selling-price reference (**[Assumed]** **CJ-23**). One commercial working price — not dual competing price ledgers. **After Publish, CM-02 reference must equal CM-11 Current** for that SKU; catalogue sell-price edit is not an independent authority. |
| **PRC-005** | Selling price if set must be **≥ 0**. |
| **PRC-006** | **CM-10** consumes and **applies** prices/discounts on the invoice; CM-11 must not own cart/invoice documents. |
| **PRC-007** | Discount **within** demo/normal policy limit may be applied by authorised sales operators without exceptional Appr. |
| **PRC-008** | Discount **beyond** demo/normal limit requires **Appr** (simulate BR-04+ at sale — owned in application by **CM-10**; policy definition owned by **CM-11**). Numeric limits **Open** (**CJ-25**, **CJ-41**) — labelled demo thresholds only. |
| **PRC-009** | CM-11 **must not** invent final production discount % or ₹ gates while **CJ-25 / CJ-41 Open**. |
| **PRC-010** | Price changes write **Price History** (who, when, old value, new value; reason **[Provisional]** optional in Scope A) — **[Assumed]** **CJ-26**. |
| **PRC-011** | Completed historical **CM-10** invoices retain the prices/discounts as sold; later CM-11 price changes do **not** rewrite completed sale lines. |
| **PRC-012** | CM-11 may **consume** purchase/inventory cost for **margin context** only; it **must not** own or edit inventory cost basis / valuation (**CM-07** / receipt costs **CM-05**). |
| **PRC-013** | Tax rates are **not** owned by CM-11 (**CM-16**); do **not** hardcode precious-jewellery tax specials (**CJ-24 Open**). |
| **PRC-014** | Old-gold / scrap exchange valuation and tender pricing are **forbidden**. |
| **PRC-015** | Wholesale / trade-pricing engines are **out of Scope A** (**CJ-37a Open**) — do not invent. |
| **PRC-016** | Credit-note, store-credit, or credit-limit **pricing specials** are **not** inventable here while **CJ-27 / CJ-35 Open**. |
| **PRC-017** | **New** selling-price Ops (create/change Current) are allowed only for **Active** CM-02 SKUs; rejected for Inactive. Historical price history for later-Inactive SKUs remains viewable. |
| **PRC-018** | Price list / discount **policy** changes: **BR-01** Approve/Govern; **BR-03** (and **BR-04** propose\* per matrix) may propose — **[Open]** **CJ-46** for Store Manager edit vs propose depth. |
| **PRC-019** | When Appr is required for a policy/price publish, the proposer must **not** be the **sole** approver (SoD intent; mode **Open** — **CJ-39**, **CJ-42**). Scope A simulates Standard-like separation. |
| **PRC-020** | **Threshold SSoT:** CM-11 owns editable discount-limit / band **values** (demo-labelled while Open). **CM-16** holds **hooks/links only** to those policies — **no** second conflicting editable %/₹ threshold UI in Scope A. |
| **PRC-021** | Net sales treats discounts as a P&L input via **CM-13** reading **CM-10** facts — CM-11 does not recalculate store P&L. |

### 8.1 Approval authority (price / discount policy) **[Confirmed]** intent / **[Open]** mode & numbers

| Action needing Appr | Typical initiator | Typical independent Appr | Self-approval |
|---------------------|-------------------|--------------------------|---------------|
| Publish organisation selling-price change (when propose path used) | **BR-03** / **BR-04** propose\* | **BR-01** | Proposer ≠ sole approver (**PRC-019**) |
| Discount policy / limit configuration change | **BR-01** Ops or **BR-03** propose | **BR-01** | Same when dual-control required |
| Exceptional discount **at sale** (beyond limit) | **BR-07** via **CM-10** | **BR-04** → **BR-03** → **BR-01** | Per CJ-SPEC-CM-10 **SR-030** (sale path — not re-owned here) |

Numeric thresholds remain **Open** (**CJ-25**, **CJ-41**). Store Manager propose vs edit remains **Open** (**CJ-46**). SoD mode remains **Open** (**CJ-39**, **CJ-42**). Do not invent final commercial SoD or threshold law in this specification.

---

## 9. Validation Rules

| ID | Validation |
|----|------------|
| **PRCV-001** | Selling-price save rejected if SKU missing or not a CM-02 product. |
| **PRCV-001a** | **New** selling-price create/change rejected if CM-02 SKU is **Inactive** (**PRC-017**). |
| **PRCV-002** | Selling price &lt; 0 rejected. |
| **PRCV-003** | Discount-policy save that omits a beyond-limit → Appr rule narrative rejected for Scope A (policy must state exceptional path). |
| **PRCV-004** | Invented metal-rate / purity / making-charge fields rejected / not offered. |
| **PRCV-005** | Invented old-gold exchange price basis rejected / not offered. |
| **PRCV-006** | Propose→Approve publish rejected if sole approver = proposer when separation is required (**PRC-019**). |
| **PRCV-007** | Silent overwrite of Price History entries rejected. |
| **PRCV-008** | Edit of inventory cost / valuation from CM-11 surfaces rejected (read-only margin context only). |
| **PRCV-009** | Wholesale / trade-price list engine features rejected in Scope A while **CJ-37a Open**. |
| **PRCV-010** | Production %/₹ thresholds presented as final CJ law rejected while **CJ-25 / CJ-41 Open** — demo labels only. |

---

## 10. Permissions (CJ-C3) **[Confirmed]** matrix intent

| Role | CM-11 intent (summary) |
|------|------------------------|
| **BR-01 Owner** | Ops, Approve, Govern — primary pricing authority |
| **BR-02 Org Admin** | View; Govern hooks (with CM-16) — not day-to-day price Ops by default |
| **BR-03 Operations Manager** | View; Execute propose (price/policy) |
| **BR-04 Store Manager** | View; Execute propose\* under policy (**CJ-46 Open** — edit vs propose not closed) |
| **BR-05 Inventory Executive** | View cost context (margin) — not selling-price Ops |
| **BR-06 Procurement** | View (cost/context as allowed) — **None** for price policy Ops |
| **BR-07 Sales Executive** | View sell price (consume at sale via CM-10) — cannot Configure unrestricted price policy |
| **BR-08 Finance** | View |
| **BR-09 Auditor** | View |

Prototype may **simulate** roles. Do not claim production security.

---

## 11. Significant Transactions — CJ-C1 §9

Each map below is mandatory for build-ready integrity under the **CJ-C1 §9 twelve-element** standard. **§11.1–§11.3** are sections of **this specification** (C1 §11 is the organisation model — not these maps).

### 11.1 Change Selling Price

Transaction documented: **Change Selling Price**.

| Element | Definition for Change Selling Price |
|---------|-------------------------------------|
| **1. Transaction name** | Change Selling Price |
| **2. Owning module** | **CM-11** — Pricing & Discounts |
| **3. Business purpose** | Authorise a new working retail selling price for a product/SKU so future sales and labels use a governed price with attributable history |
| **4. Preconditions** | CM-02 product/SKU exists; user authorised to Ops or propose; if propose path, BR-01 Appr recorded before publish; new price ≥ 0 |
| **5. Permissions** | Ops/Publish: **BR-01**; Propose: **BR-03** / **BR-04** propose\* (**CJ-46 Open**); Approve: **BR-01**; **BR-06 None** for policy Ops. Scope A may simulate |
| **6. Validations** | **§9** PRCV-001–002, PRCV-004–008: SKU exists; price ≥ 0; no metal/old-gold fields; no cost edit; Appr separation when required |
| **7. State transitions** | Prior working selling price → **Current** working selling price (previous retained in Price History). Propose Draft → Approved/Published or Rejected when propose path used (labels **[Provisional]**) |
| **8. Affected records** | Selling-price definition; Price History entry; CM-02 selling-price **reference alignment**; consumers (CM-10 future carts; CM-06 labels) read new working price |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | **None** at change time (no cash, no inventory cost rewrite). Future CM-10 invoices may use the new selling price; completed invoices unchanged. Margin context display only |
| **11. Audit requirements** | Who changed/proposed/approved and when; SKU; old price; new price; optional reason; Appr identity if used |
| **12. Reversal / correction rules** | No silent history rewrite; correct via a **new** Change Selling Price (further history row) or governed Reject of an unpublishing proposal — never erase audit |

### 11.2 Maintain Discount Policy

Transaction documented: **Maintain Discount Policy**.

| Element | Definition for Maintain Discount Policy |
|---------|-----------------------------------------|
| **1. Transaction name** | Maintain Discount Policy |
| **2. Owning module** | **CM-11** |
| **3. Business purpose** | Define normal discount limits/bands and the rule that beyond-limit discounts require independent approval at sale |
| **4. Preconditions** | Authorised user; Scope A uses **labelled demo** limit values only while **CJ-25 / CJ-41 Open** |
| **5. Permissions** | Ops/Govern: **BR-01**; Propose: **BR-03** (and BR-04 propose\* per **CJ-46**); Approve sensitive policy publish: **BR-01** |
| **6. Validations** | Beyond-limit → Appr rule present (**PRCV-003**); no invented production gates as closed law (**PRCV-010**); no metal/old-gold/credit specials |
| **7. State transitions** | Prior policy version → **Current** policy (prior retained in audit/history as available) |
| **8. Affected records** | Discount policy / Discount Configuration; optional link to CM-16 threshold hooks |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | **None** at policy save. Future CM-10 discounts apply under the new policy; CM-13 later sees discount facts from sales — CM-11 does not post P&L |
| **11. Audit requirements** | Who saved/approved and when; prior vs new limit labels; Appr identity if used |
| **12. Reversal / correction rules** | Correct via a new Maintain Discount Policy change with audit; do not silently overwrite prior policy audit |

### 11.3 Approve Price / Discount Policy Change

Transaction documented: **Approve Price / Discount Policy Change**.

| Element | Definition for Approve Price / Discount Policy Change |
|---------|-------------------------------------------------------|
| **1. Transaction name** | Approve Price / Discount Policy Change |
| **2. Owning module** | **CM-11** |
| **3. Business purpose** | Independently accept or reject a proposed selling-price or discount-policy change so configuration remains governed |
| **4. Preconditions** | Open proposal exists; approver authorised (**BR-01**); proposer ≠ sole approver when separation required (**PRC-019**) |
| **5. Permissions** | Approve/Reject: **BR-01** (Owner); mode Strict/Standard/Relaxed **Open** (**CJ-39**, **CJ-42**) — Scope A simulates Standard-like separation |
| **6. Validations** | Proposal still pending; Appr ≠ sole proposer when required (**PRCV-006**); payload still valid (price ≥ 0; SKU exists; policy complete) |
| **7. State transitions** | Proposal **Pending** → **Approved/Published** (then §11.1 or §11.2 effects) or **Rejected** (no working-price/policy change) |
| **8. Affected records** | Proposal status; on Approve — same records as §11.1 or §11.2 |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | **None** at approval time |
| **11. Audit requirements** | Who approved/rejected and when; link to proposal; resulting publish reference if Approved |
| **12. Reversal / correction rules** | Rejected proposals do not change working price/policy; Approved publishes corrected only by a subsequent governed change — no silent undo without audit |

---

## 12. Status Lifecycle

### 12.1 Working selling price

```
(none / prior Current) → Current working selling price
Optional propose path: Proposal Pending → Approved/Published → Current
                      → Rejected (no change to Current)
```

| State | Effect on CM-10 |
|-------|-----------------|
| Current | Future carts resolve this unit price |
| Proposal Pending | Working price unchanged until Approve |
| Rejected proposal | Working price unchanged |

### 12.2 Discount policy

```
Current policy → (optional Proposal) → Current policy (new version)
```

Completed sale discounts already captured on CM-10 invoices are not retroactively rewritten.

Richer commercial versioning labels remain **[Provisional]** / Scope B.

---

## 13. Cross-Module Dependencies

| Module | CM-11 relationship |
|--------|--------------------|
| **CM-02** | SKU master; holds selling-price **reference field**; CM-11 owns **policy** and aligns the working price — **no shadow catalogue** |
| **CM-01** | Org/location context if future location-scoped prices confirmed — Scope A Assumed org-wide product-level |
| **CM-05** | Receipt cost **read** for margin context only |
| **CM-07** | Inventory cost basis **read** for margin context only; never edited here |
| **CM-06** | May print/show selling price from working price / CM-02 reference — does not own policy |
| **CM-10** | **Consumes** selling price + discount limits; **applies** on invoice; exceptional discount Appr at sale |
| **CM-12** | No direct price ownership; settlement/credit out of inventable CM-11 rules |
| **CM-13** | Consumes discount **facts from sales** (CM-10) for net sales — not from CM-11 recalculation |
| **CM-16** | Tax rates; numbering; threshold **hooks**; SoD mode — **[Assumed]** where SPEC absent |

**Dependency honesty:** CM-10 is **Product Owner Approved** and already documents an **interim** consume of CM-02 product-level selling price until CM-11 exists. This specification (still **In Progress**) defines the target **CM-11 policy ownership** and consume contract. Until **Product Owner Approved** + implemented, do not treat this draft as authorising Antigravity CM-11 build or as silently amending approved CM-10 wording.

**Shared foundation:** One working retail selling price per SKU under Scope A Assumed practice; CM-07 remains sole inventory cost authority; CM-10 remains sole invoice application authority; CM-02 remains sole product master.

### 13.1 Assumed consume contract published to CM-10 **[Assumed]** / target

| Consume item | CM-11 provides | CM-10 does |
|--------------|----------------|------------|
| Unit selling price | Current working product-level selling price (aligned CM-02 reference) | Applies on cart/invoice lines |
| Normal discount limit | Labelled demo/policy band | Allows discount without exceptional Appr |
| Beyond-limit rule | Requires Appr | Simulates BR-04+ Appr (CJ-SPEC-CM-10) |
| Price history | Owned in CM-11 | Not duplicated as a sales price ledger |
| Multi-list / trade price | Out / Open | Must not invent |

---

## 14. Boundaries vs Adjacent Modules

| Module | Boundary |
|--------|----------|
| **CM-02** | Owns what a product *is* and may hold selling-price **fields**. CM-11 owns price/discount **policy** and history — **not** a second SKU master. |
| **CM-10** | Owns cart/invoice and **applies** price/discount. CM-11 owns **policy** consumed at sale. |
| **CM-07** | Owns inventory cost basis/valuation. CM-11 may **read** cost for margin context only. |
| **CM-05** | Records receipt costs. CM-11 does not own them. |
| **CM-16** | Owns tax rate masters and config hooks. CM-11 owns discount-limit **policy meaning**; may link hooks without duplicating tax. |
| **CM-12 / CM-13** | Cash/AR/refund and P&L formulas — not price policy. |
| **Legacy metal-rate module** | **Replaced** by product-based CM-11 (CJ-C2) — do not revive. |

---

## 15. Reports and Operational Visibility

| Need | Scope | Notes |
|------|-------|-------|
| Product Pricing / Price List | A | CM-11 |
| Discount Policies / Configuration | A | CM-11 |
| Price History | A (basic) | CM-11; fuller **[Scope B]** / **CJ-26** |
| Margin context (price vs cost) | A optional | Cost from CM-07/CM-05 — display only |
| Discount exception audit at sale | B / with CM-10 | Application trail on invoice + Appr |
| Net sales impact of discounts | A when CM-13 ready | **CM-13** owns formulas; facts from CM-10 |

Cross-module packs → **CM-14**.

---

## 16. Notifications and Exceptions

| Event | Behaviour |
|-------|-----------|
| Selling price &lt; 0 | Block save |
| Missing CM-02 SKU | Block |
| Beyond-limit discount at sale | CM-10 requires simulate Appr (policy from CM-11) |
| Propose without independent Appr when required | Block publish (**PRC-019**) |
| Attempt to edit inventory cost in CM-11 | Block — read-only context |
| Metal-rate / purity / making-charge request | Reject / not offered |
| Old-gold valuation request | Reject / not offered |
| Wholesale trade-price engine ask | Out while **CJ-37a Open** |
| Production threshold asked as final law | Demo labels only (**CJ-25 / CJ-41 Open**) |
| Completed invoice price rewrite via new list price | Forbidden — history + future only |

---

## 17. Edge Cases

| Case | Expected |
|------|----------|
| SKU becomes Inactive after priced | History remains; **new** price Ops rejected (**PRC-017** / **PRCV-001a**); historical sales unchanged |
| Price changed after estimate saved | Estimate/held-sale refresh vs freeze **[Provisional]** — do not invent silent rewrite of completed invoices; coordinate with CM-10 without amending approved CM-10 body in this draft |
| Cost missing for margin context | Show selling price; margin context unavailable — do not invent cost |
| Concurrent propose on same SKU | Later Approve must validate still-sensible payload; no silent double-publish without audit (**[Provisional]** conflict UX) |
| CM-16 threshold hook vs CM-11 policy disagree | Escalate — do not invent a third master; CM-11 owns policy meaning |
| Store Manager direct edit vs propose | Follow matrix propose\* until **CJ-46** closes — do not hard-close |
| Franchise / multi-entity price books | Escalate — do not invent while **CJ-04a** Open |
| Credit customer special price list | Out while credit law Open — do not invent |

---

## 18. Acceptance Criteria

### Scope A

1. Operator can open **Product Pricing** / **Price List** and view product-level selling prices for CM-02 SKUs.  
2. Authorised **BR-01** can set/change selling price (≥ 0) for a SKU; working price updates; **Price History** records old→new (who/when).  
3. CM-02 selling-price reference remains **aligned** with the CM-11-governed working price — **no shadow SKU master** and no second competing price ledger.  
4. **Discount Policies / Discount Configuration** expose labelled **demo** limits and state that beyond-limit discounts require Appr.  
5. Numeric limits are explicitly **demo / Open** (**CJ-25**, **CJ-41**) — not presented as closed production law.  
6. Optional margin context may show consumed cost from CM-05/CM-07 as **read-only**; cost cannot be edited in CM-11.  
7. No metal-rate, purity, making-charge, HUID/hallmark, or old-gold valuation workflows.  
8. No precious-jewellery tax specials invented in CM-11 (**CJ-24** remains Open with CM-16/sale path).  
9. No wholesale / trade-pricing engine in Scope A (**CJ-37a Open**).  
10. No credit-note / credit-limit / old-gold pricing specials invented.  
11. **Change Selling Price** maps to **this spec §11.1** under **CJ-C1 §9**.  
12. **Maintain Discount Policy** maps to **this spec §11.2** under **CJ-C1 §9**.  
13. Propose→Approve path (**§11.3**) can be **simulated**; proposer ≠ sole approver when Appr required; **CJ-39 / CJ-42 / CJ-46** remain Open.  
14. Simulated CJ-C3 matrix: **BR-01** primary Ops/Appr/Govern; **BR-07** views sell price (applies via CM-10); **BR-06** has None for price policy Ops.  
15. **Consume check:** a future CM-10 cart unit price for a SKU equals the CM-11 Current working selling price (or the aligned CM-02 reference that **must equal** CM-11 Current after Publish).  
16. **New** price Ops on an **Inactive** SKU are rejected; Price History for that SKU remains viewable (**PRC-017**).  
17. Discount Configuration editable values live in **CM-11**; CM-16 shows hooks/links only — no second conflicting editable threshold master in Scope A (**PRC-020**).

### Scope B

18. Confirmed multi-list / margin-rule practice after **CJ-23**.  
19. Confirmed production discount limits / authority after **CJ-25** / **CJ-41**.  
20. Fuller price-change governance after **CJ-26** commercial confirmation.  
21. Confirmed Store Manager edit vs propose after **CJ-46**.  
22. Trade-pricing only if **CJ-37a** approved.  
23. Confirmed SoD mode after **CJ-39** / **CJ-42**.

---

## 19. Clarifications (implementation impact)

Split by **Clarification Register** (and CJ-C3 appendix where noted). Do **not** treat Assumed rows as Open, and do **not** close any Register item in this specification.

### 19.1 Open (Register status: Open — or programme Open pending Register merge)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-24** | Applicable tax treatment for imitation jewellery? | Tax amounts risk (sale/config) | **Do not invent** tax specials in CM-11; tax with CM-16 / CM-10 |
| **CJ-25** | Discount limits and approval authority? | Limit values / authority unclear | Labelled **demo** limits; beyond-limit → Appr policy; simulate at CM-10 |
| **CJ-37a** | Wholesale bulk-ordering and trade-pricing required? | Trade-price engine risk | **Out of Scope A**; do not invent trade pricing |
| **CJ-39** | Separation-of-duties constraints / mode? | Dual-hat vs strict Appr | Prefer separable Appr (**PRC-019**); simulate Standard-like; do **not** close mode |
| **CJ-41** | Default approval threshold values (discount %, etc.)? | Threshold numbers | Illustrative **demo only** until answered |
| **CJ-42** | Preferred SoD mode for CJ go-live? | Strict/Standard/Relaxed | Do not hard-code final mode |
| **CJ-46** | Store Managers edit org-wide catalogue/prices or only propose? | BR-04 price Ops depth | Matrix allows propose/edit under policy — **do not close**; Scope A simulate propose\* + BR-01 Approve for sensitive publishes |

### 19.2 Assumed (Register status: Assumed)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-23** | Pricing practice (fixed sell price, price lists, margin rules)? | Multi-list / margin depth | **Product-level** cost + selling price; simple Price List view; no invented multi-list engine |
| **CJ-26** | Price change governance / history requirements? | History depth | **Basic** Price History in demo (who/when/old→new); fuller commercial governance Scope B |

None of the above clarifications are closed by this specification.

---

## 20. Assumptions

| Item | Class |
|------|-------|
| Scope A needs Product Pricing, Price List (simple), Discount Policies/Configuration, Price History (basic) | **[Confirmed]** Blueprint M11 / Scope Matrix / CJ-C2 |
| Records owned: selling-price definition, discount policy, price history (+ simple price list) | **[Confirmed]** CJ-C2 |
| Product-based pricing only — no metal-rate module | **[Confirmed]** Blueprint / CJ-C1 / CJ-C2 |
| CM-11 does not own inventory cost; may consume for margin context | **[Confirmed]** CJ-C1 §8 / CJ-C2 |
| CM-10 applies prices/discounts; CM-11 owns policy | **[Confirmed]** CJ-C2 / CJ-SPEC-CM-10 handoff |
| CM-02 holds catalogue + selling-price reference; CM-11 owns policy — no shadow SKU master | **[Confirmed]** CJ-C2 / CJ-SPEC-CM-02 |
| Product-level selling price practice for Scope A | **[Assumed]** CJ-23 |
| Basic price history in demo | **[Assumed]** CJ-26 |
| Demo discount limits + beyond-limit Appr policy | **[Assumed]** / **[Open]** CJ-25, CJ-41 |
| Tax not owned/invented here | **[Open]** CJ-24 |
| No wholesale trade pricing in Scope A | **[Open]** CJ-37a |
| Store Manager edit vs propose not closed | **[Open]** CJ-46 |
| SoD mode not closed | **[Open]** CJ-39, CJ-42 |
| No credit / old-gold / precious tax specials invented | **[Confirmed]** exclusions |
| CJ-C3 CM-11 matrix: BR-01 primary | **[Confirmed]** intent |
| Ready for Product Owner Review — implementation not authorised until PO Approved | **[Confirmed]** programme status |

---

## 21. Engineering Coordination (non-directive)

- Persist selling-price definitions, discount policies/limits, and price history as **CM-11-owned** business records referencing **CM-02** SKUs — never a second product master.  
- On Publish, set CM-02 selling-price reference **equal** to CM-11 Current; keep a single commercial working retail price under Scope A Assumed practice.  
- Expose consume interfaces for **CM-10** (unit price + limit/beyond-limit rule); do not implement POS/cart inside CM-11.  
- Keep inventory cost **read-only** for margin context from CM-05/CM-07.  
- Own editable demo discount thresholds in CM-11; CM-16 = hooks/links only (**PRC-020**).  
- Label all demo discount thresholds as demo while **CJ-25 / CJ-41 Open**.  
- Reject new price Ops on Inactive SKUs (**PRC-017**).  
- Simulate BR-01 / propose→approve paths; enforce proposer ≠ sole approver when Appr required.  
- Surface CJ-23/26 as **Assumed** and CJ-24/25/37a/39/41/42/46 as **Open** — do not hard-code final commercial multi-list, threshold, trade-price or SoD-mode law.  
- CM-11 is **Product Owner Approved**; Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 22. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-11 | **Product Owner Approved** (5 December 2026) |
| Spec Reviewer review | **Pass with notes**; Minors 1–5 closed |
| Ready for Product Owner Review? | **Yes** — closed by PO Approval |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-10 bodies modified? | No |
| Application code modified? | No |
| CM-11 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-11 — Pricing and Discounts; 5 December 2026 (Product Owner Approved) |
| Modules covered | CM-11 |
| Documents referenced | Blueprint M11 / M10 discount limits / Scenario D discount step; CJ-C1 §3.2 / §8 / §9 / §12; CJ-C2 CM-11 (+ CM-02/07/10/16 boundaries; cost ownership); CJ-C3 CM-11 matrix + price/discount Appr + CJ-41/46; Scope Matrix CM-11; Clarification Register Assumed CJ-23/26 + Open CJ-24/25/37a + programme Open CJ-41/42/46; CJ-SPEC-CM-02/07/10 handoffs |
| Self-review result | Spec Reviewer **Pass with notes**; Minors 1–5 closed; Product Owner Approved 5 December 2026 |
| Dependencies | CM-02 SKU + selling-price reference alignment; CM-07/CM-05 cost read (margin only); CM-10 consume/apply (approved SPEC; interim CM-02 note remains in CM-10 until this SPEC is implemented); CM-16 tax/threshold hooks Assumed; CM-13 discount facts via CM-10 |
| Unresolved decisions | **Open:** CJ-24, CJ-25, CJ-37a, CJ-39, CJ-41, CJ-42, CJ-46 · **Assumed:** CJ-23, CJ-26 (safe Scope A behaviours stated; none closed; no invented multi-list engines, production %/₹ gates, trade pricing, credit/old-gold/precious tax specials, or final SoD/edit-vs-propose law) |
| Acceptance criteria | §18 — Product Pricing / simple Price List / Discount Policies / basic Price History; consume + Active-SKU + threshold SSoT ACs; CJ-C1 §9 maps §11.1–§11.3; CJ-C3 permissions |
| Readiness status | **Product Owner Approved** (5 December 2026); Antigravity may plan/implement CM-11 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 5 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; Minors closed).  
- CM-11 implementation authorised — Scope A **Implementation Planned** (not Accepted).  
- Approved CM-01–CM-10 bodies and CJ-C\* governors were **not** amended; no Open/Assumed clarifications closed.  
- No application code.  
- Credit / old-gold / precious tax specials were not invented.

---

*End of CJ-SPEC-CM-11 — Pricing and Discounts.*
