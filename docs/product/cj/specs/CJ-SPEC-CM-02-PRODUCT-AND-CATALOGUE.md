# CJ-SPEC-CM-02 — Product & Catalogue Management

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-02 — Product & Catalogue Management  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Final Product Owner Approval  

**Purpose:** Define implementation-ready **business** requirements for Product & Catalogue so engineering can build Scope A (interactive CJ prototype) consistently with Scope B commercial intent — without inventing precious-metal behaviour or unresolved CJ policy.

**This is not** technical design (no APIs, database schemas, frameworks, or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** controlling specification |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** product definition |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | Module purpose, ownership, boundaries |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles and permissions |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | Scope A vs B separation |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | Open CJ questions |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint and/or approved CJ-C1/C2 |
| **[Provisional]** | Assumed for prototype / demo; not CJ-confirmed policy |
| **[Scope B]** | Commercial depth; not mandatory for current prototype acceptance unless also Blueprint-required |
| **[Open]** | Unresolved — do not invent a final business decision |

---

## 1. Module Purpose

CM-02 defines **what the business sells**: the product master, SKU identity, imitation-jewellery attributes, categories, variants, images and catalogue presence.

It answers: *What products exist, how are they identified, and which are available to buy/sell workflows?*

It does **not** answer how much stock exists (CM-07), how barcodes are printed (CM-06), or how price *policy* is governed (CM-11).

---

## 2. Business Objectives

1. Maintain a single, trustworthy product definition for imitation / plated jewellery.  
2. Enforce unique SKUs so procurement, receipt, inventory, barcode and sales refer to the same item.  
3. Capture commercially useful attributes (material, plating, finish, etc.) without precious-metal fields.  
4. Separate **catalogue status** (Active/Inactive) from **inventory on-hand status**.  
5. Support optional individual-piece tracking as a **SKU flag**, defaulting to SKU quantity.  
6. Provide enough catalogue depth for Scope A demo (≈30–50 products) and extendable Scope B governance.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Product create / edit / view / search / filter  
- Unique SKU assignment  
- Category and optional subcategory  
- Collections / design classification  
- Imitation attributes: base material, plating, plating colour, finish, stone/decorative, variant  
- Product images (upload or select demo images)  
- Reference purchase cost and selling price on the product (see cost/price ownership)  
- Landed cost **reference** field where useful for demo (actual inventory cost basis owned by CM-07 after receipt)  
- Active / Inactive lifecycle  
- Optional “individual-piece tracking enabled” flag per SKU  
- Prevent duplicate SKU  

### 3.2 In scope — Scope B **[Scope B]**

- Richer attribute schema driven by CM-16 (mandatory vs optional fields)  
- Stronger catalogue governance / approval of policy-level changes  
- Price-list integration with CM-11 beyond simple product-level selling price  
- Deeper variant structures if CJ confirms (CJ-08)  
- Catalogue performance reporting depth  

### 3.3 Exclusions **[Confirmed]**

- Gold/silver rate, purity, HUID, hallmark, old-gold, metal-weight pricing  
- Stock quantities, locations balances, movement history → **CM-07**  
- Barcode print / reprint / templates → **CM-06** (CM-02 supplies identity attributes)  
- Inventory cost basis / valuation ownership → **CM-07** (CM-05 records receipt costs)  
- Selling-price *policy* / discount policy engine → **CM-11**  
- Supplier master → **CM-03**  
- Manufacturing / BOM / WIP  

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-02

| Record | Description |
|--------|-------------|
| **Product** | Sellable item definition (may equal one SKU in simple model) |
| **SKU** | Unique commercial/stock identity code |
| **Category / Subcategory** | Classification tree |
| **Collection** | Design/collection grouping |
| **Variant descriptor (optional)** | Simple descriptive variant value on a SKU (e.g. size/colour text) — not a separate stockable identity in Scope A |
| **Optional parent / design grouping** | Lightweight association of related SKUs (e.g. collection or parent design) — does not replace SKU uniqueness |
| **Catalogue entry** | Presence/searchability of an Active product/SKU for selling/buying workflows |
| **Product image association** | Link to image asset(s); association supported, image not mandatory to save |

### 4.2 Consumes / references (does not own)

| Data | Owner |
|------|-------|
| Attribute schema (which fields exist / required) | **CM-16** |
| Document numbering for product IDs (if used) | **CM-16** |
| Selling-price policy / price lists / discount rules | **CM-11** |
| Inventory balances and cost basis | **CM-07** |
| Barcode issuance records | **CM-06** |
| Organisation / locations | **CM-01** |

### 4.3 Cost and price field ownership (critical)

| Field on product | CM-02 role | True owner of truth |
|------------------|------------|---------------------|
| **Purchase cost (reference)** | May store expected/default purchase cost for catalogue and PO defaults | Transactional receipt cost → **CM-05**; ongoing inventory cost basis → **CM-07** |
| **Landed cost (reference)** | May store attributable extra cost expectation for demo/display | Allocation on receipt → **CM-05**; basis in stock → **CM-07** |
| **Selling price (reference)** | May store current retail selling price used by sales/barcode | Price *policy* → **CM-11**; CM-02 holds the working product-level price for Scope A |

CM-02 **must not** claim ownership of inventory valuation or discount policy.

---

## 5. Submodules and Capabilities

| Submodule | Capabilities |
|-----------|--------------|
| **Product master** | Create, edit, view, deactivate/reactivate, search, filter |
| **SKU management** | Assign unique SKU; prevent duplicates; SKU as primary business key for stock/sales |
| **Classification** | Categories, subcategories, collections |
| **Attributes** | Base material, plating, plating colour, finish, stone/decorative, design |
| **Variants (Scope A)** | One stockable product = one SKU; distinct stockable variants = distinct SKUs; optional parent/design grouping only — **no complex variant engine** (advanced structures → Scope B / CJ-08) |
| **Media** | Support image association; images optional to save; demo seed preferably includes images |
| **Commercial references** | Purchase cost, landed cost reference, selling price reference |
| **Tracking flag** | Enable/disable individual-piece tracking per SKU |
| **Catalogue presence** | Active products appear in procurement/sales search; Inactive do not (except historical views) |

---

## 6. User Workflows

### WF-CM02-01 Create product

```
Authorised user opens Add Product
→ Enter name, SKU, category (± subcategory)
→ Enter imitation attributes (as configured)
→ Optionally set variant, collection, images
→ Set purchase cost reference, selling price reference
→ Set tracking flag (default: off / SKU quantity)
→ Set status Active (or save Inactive)
→ Validate uniqueness and required fields
→ Save product
→ If status is Active: product becomes available to new PO / GRN / sales / barcode selection workflows
→ If status is Inactive: product is saved and viewable in catalogue, but is not available for new transaction selection until activated
```

### WF-CM02-02 Edit product

```
Open product → Edit allowed fields → Validate → Save
→ Changes visible to downstream modules
→ SKU change: restricted (see business rules)
```

### WF-CM02-03 Maintain categories / collections

```
Create/edit category or collection → Assign products → Save
```

### WF-CM02-04 Activate / deactivate

```
Select product → Set Inactive (or Active)
→ Inactive excluded from NEW PO lines, NEW standalone GRN lines, and NEW sales cart adds
→ Existing approved PO lines for that SKU remain receivable (CM-05 may still receive against those lines)
→ Historical PO / GRN / sale / inventory documents remain accessible
→ Existing stock remains visible in inventory
```

### WF-CM02-05 Search catalogue

```
Search by name, SKU, barcode (if known), category, plating, status
→ Open details / edit / use in other modules
```

---

## 7. Roles and Permissions (CJ-C3)

Aligned with CJ-C3 matrix for CM-02:

| Role | CM-02 authority |
|------|-----------------|
| **BR-01 Organisation Owner** | View; approve policy-level catalogue decisions; configure hooks with Admin |
| **BR-02 Organisation Administrator** | View; attribute **schema** via CM-16 (not day-to-day product values) |
| **BR-03 Operations Manager** | Operational create/edit under org policy |
| **BR-04 Store Manager** | Primary day-to-day catalogue hygiene (Ops) under org policy |
| **BR-05 Inventory Executive** | View; limited edit (e.g. attributes/images) if granted — not unrestricted SKU policy |
| **BR-06 Procurement** | View (for buying) |
| **BR-07 Sales** | View (for selling) |
| **BR-08 Finance** | View |
| **BR-09 Auditor** | View only (no default Export on CM-02) |

**Open:** Whether Store Managers may edit organisation-wide catalogue freely or only propose (CJ-46).

---

## 8. Data Requirements and Field Definitions

### 8.1 Product master fields

| Field | Required (Scope A) | Notes | Evidence |
|-------|--------------------|-------|----------|
| Product ID | System | Internal unique identity | Blueprint |
| Product Name | **Yes** | Display name | **[Confirmed]** |
| SKU | **Yes** | Unique business code | **[Confirmed]** |
| Description | No | Free text | **[Confirmed]** optional |
| Category | **Yes** | From category master | **[Confirmed]** |
| Subcategory | No | Optional | **[Confirmed]** |
| Base Material | **No** (Scope A) | Alloy, brass, stainless steel, etc. — optional imitation attribute | Blueprint-supported; not Scope A mandatory |
| Plating | **No** (Scope A) | Gold-plated, silver-plated, etc. | Optional unless Blueprint later marks required |
| Plating Colour | **No** (Scope A) | Colour of plating/finish colour | Optional |
| Finish | **No** (Scope A) | Matte, glossy, antique, etc. | Optional |
| Stone / Decorative | **No** (Scope A) | Kundan, beads, crystals, etc. | Optional |
| Design / Collection | **No** (Scope A) | Optional parent/design grouping for related SKUs | Optional |
| Variant (descriptor) | **No** (Scope A) | Descriptive text only; stockable differences use distinct SKUs | Advanced variant engine → Scope B / CJ-08 |
| Purchase Cost (ref) | Recommended | Default/expected cost | **[Confirmed]** field; ownership see §4.3 |
| Landed Cost (ref) | No | Additional attributable expectation | **[Provisional]** CJ-15 |
| Selling Price (ref) | Recommended | Retail selling price for Scope A | **[Confirmed]** field; policy CM-11 |
| Image(s) | **No** | Association **must be supported**; not mandatory to save; demo seed preferably includes images | **[Confirmed]** |
| Status | **Yes** | Active / Inactive | **[Confirmed]** |
| Individual-piece tracking | **Yes** (default Off) | Flag only | **[Confirmed]** optional tracking; **[Open]** when On (CJ-05) |
| Created/Updated audit | Scope B / demo activity | Who/when | CJ-C3 audit |

**Scope A mandatory fields:** Product Name, SKU, Category (and Status).  
All other imitation-jewellery attributes are **optional** for Scope A unless the Master Prototype Blueprint explicitly requires them.  
**Configurable attribute schemas and mandatory-field governance** are **Scope B** under **CM-16** (and CJ-06 for CJ-specific mandatory sets).

### 8.2 Category master

| Field | Notes |
|-------|-------|
| Category name | Unique within organisation |
| Parent (for subcategory) | Optional hierarchy |
| Status | Active / Inactive |
| Sort order | Optional |

**Illustrative Scope A categories [Provisional]:** Necklaces, Earrings, Bangles, Bracelets, Rings, Pendants, Sets, Anklets, Accessories. **[Open]** CJ-07 for real CJ taxonomy.

### 8.3 Product, variant and SKU relationship (Scope A)

| Rule | Scope A meaning |
|------|-----------------|
| **One stockable product = one SKU** | Each stockable catalogue record is identified by exactly one unique SKU. |
| **Distinct stockable variants = distinct SKUs** | If size/colour/other difference is stocked and sold separately, create a separate product/SKU — do not share one SKU across stockable variants. |
| **Optional parent / design grouping** | Related SKUs may be associated via collection or a lightweight parent/design reference for browsing. Grouping does not create a second inventory identity. |
| **No complex variant engine in Scope A** | No nested variant matrices, option combinators, or multi-level variant BOM. |
| **CJ-08 remains open for advanced models** | The Scope A rule (one stockable product = one SKU) does **not** close or replace **CJ-08**. Advanced commercial variant structures (if any) remain **Scope B** and **subject to CJ-08** confirmation before specification or build. |

### 8.4 SKU structure **[Provisional]**

- SKU is a unique string within the organisation.  
- Format (prefix rules, length) is **configuration**, not hard-coded product law.  
- Demo may use readable codes (e.g. `NK-1001`).  
- **[Open]** whether CJ mandates a formal SKU coding standard.

### 8.5 Product type **[Provisional]**

“Product type” may be represented as:

- Category/subcategory, and/or  
- A simple type list (e.g. Ornament, Set, Accessory) if useful  

Do not invent a complex type taxonomy until CJ confirms. For Scope A, **Category is sufficient** unless PO requests an explicit Product Type field.

---

## 9. Business Rules

| ID | Rule | Scope |
|----|------|-------|
| **PR-001** | Every sellable catalogue item must have a unique SKU within the organisation. | A+B |
| **PR-002** | Duplicate SKU create/edit must be rejected. | A+B |
| **PR-003** | Catalogue status Active/Inactive is not inventory on-hand status. | A+B |
| **PR-004** | **Inactive product selection:** (a) Cannot add an Inactive product to **new PO lines**; (b) Cannot add an Inactive product to **new standalone GRN lines**; (c) Cannot add an Inactive product to **new sales cart lines**; (d) An **existing approved PO line remains receivable** even if its product becomes Inactive after PO approval; (e) **Historical** PO / GRN / sale / inventory transactions remain accessible and displayable. | A+B |
| **PR-005** | SKU-based quantity tracking is the default; individual-piece tracking only when the SKU flag is enabled. | A+B |
| **PR-006** | No precious-metal purity, HUID, hallmark, or metal-rate fields. | A+B |
| **PR-007** | **Scope A:** Product Name, SKU and Category are mandatory; other imitation attributes are optional unless the Blueprint explicitly requires them. **Scope B:** Configurable attribute schemas and mandatory-field governance sit under **CM-16**. | A / B as stated |
| **PR-012** | Scope A stockable identity: one product record ↔ one SKU; distinct stockable variants use distinct SKUs; optional parent/design grouping only; no complex variant engine. **Advanced commercial variant structures remain subject to CJ-08** and are out of Scope A until confirmed. | A; B gated by CJ-08 |
| **PR-008** | Changing SKU after the product has transactional history should be blocked or tightly controlled (prefer correction via new SKU + controlled migration — **[Provisional]** for A: block SKU edit if any GRN/sale/stock exists). | A provisional; B confirm |
| **PR-009** | Product-level purchase/selling prices are references; inventory valuation follows CM-07; discount limits follow CM-11/CM-10. | A+B |
| **PR-010** | Creating a product does **not** create inventory quantity. | A+B |
| **PR-011** | Creating a product does **not** print or issue barcodes (CM-06). | A+B |

---

## 10. Validation Rules

| ID | Validation |
|----|------------|
| **PV-001** | Product Name required. |
| **PV-002** | SKU required; trim; uniqueness check case policy **[Provisional]** case-insensitive unique. |
| **PV-003** | Category required and must be Active. |
| **PV-004** | Status must be Active or Inactive. |
| **PV-005** | Purchase cost / selling price if entered must be ≥ 0. |
| **PV-006** | If individual-piece tracking = On, downstream modules must treat unit identity as required when receiving/selling that SKU (**dependency** on CM-05/06/07/10). |
| **PV-007** | Image **association must be supported**. Images are **not mandatory** to save a product. Demo seed products should **preferably** include images. Formats/size limits are engineering constraints. |

---

## 11. Status Lifecycle

### 11.1 Product catalogue status

```
[New draft optional] → Active ⇄ Inactive
```

| Transition | Meaning | Inventory impact |
|------------|---------|------------------|
| → Active | Available for new buy/sell selection | None |
| → Inactive | Blocked from **new** PO / standalone GRN / sale selection; existing approved PO lines remain receivable; history accessible | None (existing stock remains) |

No “Sold” catalogue status. Sold is inventory movement (CM-07), not product master status.

### 11.2 Category / collection status

Active ⇄ Inactive. Inactive categories should not accept new product assignments **[Provisional]**.

---

## 12. Cross-Module Dependencies

| Module | Relationship |
|--------|--------------|
| **CM-01** | Organisation context for uniqueness of SKU |
| **CM-03** | Suppliers selected independently; optional future supplier–product link is not required for Scope A core |
| **CM-04** | New PO lines reference Active SKUs only (PR-004) |
| **CM-05** | New standalone GRN lines: Active SKUs only; receipt against existing approved PO lines allowed even if product later Inactive (PR-004); posts stock + receipt cost |
| **CM-06** | Uses product name, SKU, selling price (and barcode) on labels |
| **CM-07** | Holds qty by SKU × location; reads tracking flag |
| **CM-10** | Sales catalogue browse/search Active products |
| **CM-11** | Owns price policy; consumes/aligns selling price |
| **CM-16** | Attribute schema, numbering, audit policy |

**Shared foundation dependency (engineering):** Product master must live in the shared business data store so PO/GRN/inventory/sales all resolve the same SKU. Documented for Antigravity coordination — not an instruction to change Blueprint technology choices.

---

## 13. Reports and Operational Visibility

| Need | Scope | Notes |
|------|-------|-------|
| Product catalogue list with filters | A | Name, SKU, category, status, prices |
| Product detail view | A | Attributes, images, tracking flag |
| Counts by category | A / B | Useful on dashboard via CM-14 |
| Inactive products report | B | |
| Products missing images / prices | B / demo QA | Operational hygiene |
| Category performance | Blueprint reports | Owned as insight by **CM-14** using sales/inventory — CM-02 supplies dimensions only |

CM-02 does **not** own P&L (CM-13) or org dashboards (CM-14).

---

## 14. Notifications and Exceptions

| Event | Notification | Scope |
|-------|--------------|-------|
| Duplicate SKU attempted | Validation error to user | A |
| Product deactivated while Available stock exists | Warning **[Provisional]** — allow with confirm | A/B |
| Schema requires field missing | Validation error | B |
| Low stock | **Not** CM-02 — CM-07 / CM-15 | — |

---

## 15. Edge Cases

| Case | Expected behaviour |
|------|--------------------|
| Deactivate product with stock on hand | Allowed with warning; stock remains; cannot add to **new** sales/PO/standalone GRN; existing approved PO lines remain receivable |
| Product inactivated after PO approved | Remaining PO qty still receivable on GRN against that PO line; cannot add the SKU to a **new** PO or standalone GRN |
| Two users create same SKU | Second save fails uniqueness |
| Variant-only difference (stockable) | Create distinct SKUs; optional parent/design grouping may link them — no Scope A variant engine |
| Image missing | Allow save; association capability present; demo seed preferably includes images |
| Price zero | Allow only if explicitly permitted; default validate ≥ 0 and warn if 0 **[Provisional]** |
| Tracking flag turned On after stock exists without units | **[Open]** — block or require conversion procedure; do not invent silently |

---

## 16. Acceptance Criteria

### Scope A (prototype) — must pass

1. User can create a product with mandatory **Name, unique SKU, Category** (and Status); other attributes optional; image association available but not required to save.  
2. Duplicate SKU is rejected.  
3. User can edit product (except controlled SKU rule) and changes appear in catalogue list.  
4. User can deactivate a product; it cannot be added to **new** PO lines, **new** standalone GRN lines, or **new** sales lines; **existing approved PO lines remain receivable**; history remains accessible.  
5. Creating a product does **not** increase inventory.  
6. Active product is selectable on PO (CM-04) and GRN (CM-05) and Quick Sale (CM-10) once those flows exist on shared data.  
7. No HUID / purity / metal-rate fields are present.  
8. Individual-piece tracking defaults off; can be toggled per SKU.  
9. Catalogue supports demo volume of ~30–50 products with search/filter by name, SKU, category, status; demo seed preferably includes images.  
10. Roles behave per CJ-C3 simulation (Store Manager can maintain catalogue; Sales view-only).  
11. Distinct stockable variants use distinct SKUs; no complex variant engine in Scope A.  

### Scope B — additional

12. Attribute mandatory/optional driven by CM-16 schema.  
13. Audit of create/edit/status/price reference changes attributable to user.  
14. Governance for organisation-wide catalogue edits per approved CJ-46 decision.  
15. Advanced variant structures only if CJ-08 confirms.  

---

## 17. Open Business Clarifications

| ID | Question | Impact on CM-02 |
|----|----------|-----------------|
| **CJ-05** | When is individual-piece tracking required? | Flag policy / defaults |
| **CJ-06** | CJ-specific mandatory attributes beyond Scope A Name/SKU/Category | Scope B / CM-16 schema — not Scope A blocker |
| **CJ-07** | Real CJ category taxonomy | Seed data / masters |
| **CJ-08** | Advanced variant structures beyond distinct-SKU model | Scope B only |
| **CJ-10 / CJ-11** | Barcode content / unit barcodes | Downstream; tracking flag interplay |
| **CJ-15** | Landed cost rules | Meaning of landed cost reference on product |
| **CJ-23** | Pricing practice | Product-level price vs price lists |
| **CJ-46** | Store Manager edit vs propose | Permissions |
| **CM02-Q1** | Formal SKU coding standard? | Validation pattern |
| **CM02-Q2** | Explicit Product Type field beyond category? | Data model |
| **CM02-Q3** | SKU change policy after transactions exist? | PR-008 |

---

## 18. Assumptions and Constraints

| Item | Class |
|------|-------|
| Scope A uses Blueprint product field list; Name/SKU/Category mandatory | **[Confirmed]** |
| Other imitation attributes optional in Scope A | **[Confirmed]** this revision |
| One stockable product = one SKU; distinct stockable variants = distinct SKUs | **[Confirmed]** this revision |
| Demo categories are illustrative | **[Provisional]** |
| One organisation SKU uniqueness | **[Confirmed]** for prototype |
| Images optional to save; demo seed preferably has images | **[Confirmed]** this revision |
| No precious-metal catalogue attributes | **[Confirmed]** |
| Shared data foundation will hold product master | Engineering dependency |
| Wholesale/trade catalogue features not in this spec | Per CJ-C1 |

---

## 19. Engineering Coordination Notes (non-directive)

- Product master is a **shared dependency** for CM-04, CM-05, CM-06, CM-07, CM-10.  
- Prefer one canonical product record resolved by SKU.  
- Do not duplicate product catalogues per screen.  
- Technology choices remain under Blueprint / Antigravity foundation work.

---

## 20. Status and Next Step

| Item | Status |
|------|--------|
| CJ-SPEC-CM-02 | **Ready for Final Product Owner Approval** |
| Approved docs modified? | No (only this CM-02 spec revised) |
| Next specifications | Only when PO authorises (CM-03/CM-04 already drafted; CM-05 not started) |

---

*End of CJ-SPEC-CM-02 — Product & Catalogue Management.*
