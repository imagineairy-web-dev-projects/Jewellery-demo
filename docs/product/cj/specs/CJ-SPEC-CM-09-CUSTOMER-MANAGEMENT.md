# CJ-SPEC-CM-09 — Customer Management

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-09 — Customer Management  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Spec Reviewer Minors 1–6 closed (5 December 2026): §19 split Open vs Assumed (CJ-29, CJ-04b Assumed); CJ-C1 §9 citation wording fixed (§11.1/§11.2 are this spec); Blueprint “transaction history” = composed purchase/return (+ CM-12 visibility when present); outstanding panel = CM-03-style visibility (not C2-listed owned capability); credit-limit field Provisional/non-mandatory while CJ-35 Open; Scenario D / Inactive-on-sale E2E noted joint with CM-10. **Product Owner Approved 5 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; Minors closed). CM-09 implementation authorised (Implementation Planned). **Approved CM-01–CM-08 bodies and CJ-C* governors were not amended.**

**Purpose:** Define implementation-ready business requirements for the **customer master** so counter sales can recognise lasting buyers, preserve walk-in freedom, and show composed trading history and receivables **visibility** — without owning sales documents, receivables posting, or CRM automation.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M9; Scenario D step 4 — customer or walk-in) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** selling / walk-in (**§3**); exclusions (CRM automation); transaction integrity (**§9**); customer receivable (**§8**) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-09 module definition; boundaries vs CM-10 / CM-12 |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-09 matrix; BR-07 primary; BR-04 merges/overrides; BR-06 None) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-09 Required A/B; Scenario D sales path |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | **Open:** CJ-35, CJ-27, CJ-28, CJ-30 · **Assumed:** CJ-29, CJ-04b |
| [CJ-SPEC-CM-03](./CJ-SPEC-CM-03-SUPPLIER-MANAGEMENT.md) | Master-data hygiene pattern (Active/Inactive; composed history; CM-12 balance display) |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | Organisation / location context; CJ-04b vocabulary |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows or Blueprint/C2 contracts where the owning module spec is not yet approved — **not** final CJ policy |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-09 maintains **customers as lasting trading parties**: identity, contacts, address, customer reference, Active/Inactive status, and **visibility** into purchase/return history and outstanding balance.

It answers: *Who buys from us (when we know them), how do we find and maintain that relationship, and what is our trading history/position with them — without forcing every counter sale to register a customer?*

**Operational problems it solves**

1. One-off buyer names with no reusable customer master for known shoppers.  
2. Forced registration blocking walk-in sales (Blueprint M9 forbids compulsory registration).  
3. Shadow sale or AR ledgers inside the customer module.  
4. Presenting an unverified **0** outstanding as a confirmed balance when CM-12 is absent.  
5. Blurring retail **Customer** (buyer master) with product **customer/tenant** packaging vocabulary (**CJ-04b**).

---

## 2. Business Objectives

1. Provide a **Customer Directory** and **Customer Profile** for lasting buyer identity.  
2. Capture **contacts**, **address** and **customer reference** for operations.  
3. Support **walk-in sales** without compulsory registration (**[Confirmed]** Blueprint M9).  
4. Show **purchase history** and **return history** as **composed views** from owning sales/finance modules — not duplicated ledgers.  
5. Show **outstanding balance** from **CM-12 only**, or an explicit unavailable state.  
6. Keep **Active / Inactive** customer status distinct from sale, payment or inventory document status.  
7. Honour CJ-C3: **BR-07** day-to-day Ops; **BR-04** Ops; merges/overrides sensitive to **BR-04**; **BR-06 None**.  
8. Leave credit-limit enforcement, credit/partial-pay UX, and return-policy depth to Open clarifications and owning modules — **do not invent**.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]** / walk-in **[Confirmed]**

- Customer Directory (list, search, filter)  
- Add Customer / Edit Customer  
- Customer Profile  
- Contact details (**recommended / optional** for Scope A — Blueprint lists capability; not a mandatory-save set beyond Name + Status unless later mandated)  
- Address (**recommended / optional** for Scope A)  
- Customer reference (**recommended / optional** when provided; uniqueness **[Provisional]** when present)  
- Customer status **Active / Inactive** — **Customer Name** and **Status** mandatory for Scope A master hygiene (align CM-03 pattern) **[Confirmed]** principle / Active↔Inactive **[Provisional]** labels for Scope A until richer lifecycle confirmed  
- Purchase history **view** composed from **CM-10** sales documents referencing the customer (**[Assumed]** consume-contract — CM-10 spec not yet approved)  
- Return history **view** composed from **CM-10** returns (and refund visibility from **CM-12** when present) (**[Assumed]**)  
- Blueprint M9 “**Transaction history**” for Scope A = the composed **purchase + return** history views above (+ **CM-12** refund/receipt visibility when present) — **not** a separate CM-09 transaction ledger  
- Outstanding balance **display panel** — **CM-03-style visibility** only (CJ-C1 §8 customer receivable + CM-03 pattern); **not** a CJ-C2-listed CM-09 owned capability (C2: not receivables ownership — **CM-12**; Blueprint M9 screens list Purchase/Return History, not a named balance screen). Display from **CM-12 only**; when CM-12 is unavailable, show explicit **Unavailable / Not yet integrated** (never unverified **0** as confirmed)  
- Walk-in path at sale: registration **not** compulsory (**[Confirmed]** Blueprint M9; sale UX owned by **CM-10**)  
- Soft / simulate duplicate handling and merge narrative for Scope A — **do not invent full merge UX** (**[Provisional]**; sensitive approval **BR-04** per CJ-C3)

### 3.2 In scope — Scope B **[Scope B]**

- Richer relationship attributes (multi-contact / multi-address)  
- Confirmed credit-limit enforcement after **CJ-35** closes  
- Confirmed credit / partial-payment customer UX after **CJ-27** closes (with CM-10 / CM-12)  
- Confirmed return-eligibility presentation after **CJ-28** / outcome rules after **CJ-29**  
- Held-sale / estimate customer context depth after **CJ-30** (owned by CM-10; CM-09 only displays links)  
- Governed customer merge / override with full commercial audit  
- Loyalty / wishlist / marketing automation **only if** later product authority adds them — **not** implied by this Scope A pass (CJ-C1 excludes unrelated CRM automation)

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Sale / cart / invoice / estimate / held sale | **CM-10** |
| Payment receipt / refund posting / customer receivable ledger | **CM-12** |
| Inventory / stock / Sold qty | **CM-07** (via CM-10) |
| Selling price / discount policy | **CM-11** |
| Unrelated CRM automation (campaigns, drip, marketing suite) | **Out of product** (CJ-C1) |
| Supplier master | **CM-03** |
| Franchise / multi-tenant customer isolation | **Forbidden** while **CJ-04a** Open — do not invent |
| Shadow sale history store or AR ledger inside CM-09 | **Forbidden** |
| Enforcing credit limits beyond outstanding **view** while **CJ-35** Open | **Forbidden** (Assumed: not enforced) |
| Inventing credit / partial-pay settlement UX while **CJ-27** Open | **Forbidden** (belongs with CM-10 / CM-12) |
| Inventing return window / eligibility law while **CJ-28** Open | **Forbidden** (CM-10) |
| Precious-metal / hallmark customer specialty workflows | Out of domain |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-09

| Record | Description |
|--------|-------------|
| **Customer** | Buyer / relationship master (Name + Status mandatory for Scope A) |
| **Customer contact** | Optional/recommended contact person(s) / phone / email |
| **Customer address** | Optional/recommended address |
| **Customer reference** | Optional/recommended external or internal reference code |

### 4.2 Does not own (must only consume / display)

| Data | True owner |
|------|------------|
| Sale / invoice / estimate / held sale | **CM-10** (**[Assumed]** until CM-10 approved) |
| Sales return document | **CM-10** |
| Payment receipt, refund, customer receivable balance | **CM-12** |
| Locations / organisation | **CM-01** |
| Product / SKU | **CM-02** |
| Numbering / audit policy hooks | **CM-16** |

### 4.3 Read models (presentation only)

| View | Source of truth |
|------|-----------------|
| Purchase history | **CM-10** sales / invoices referencing Customer ID (walk-in sales may have no Customer ID) |
| Return history | **CM-10** returns referencing Customer ID / original sale; refund cash movement from **CM-12** when present |
| Outstanding balance | **CM-12** operational customer receivable for that customer |

**Rule:** CM-09 must not recalculate or store an independent sale or receivables ledger. **CM-12 is the sole source of truth** for outstanding balance. The customer outstanding panel is a **CM-03-style visibility pattern** (CJ-C1 §8 + CM-03), **not** a CJ-C2-listed CM-09 owned capability.  
- When CM-12 is implemented and returns a balance: display that value.  
- When CM-12 is **not yet implemented** or has **no available balance data**: display an explicit **Unavailable / Not yet integrated** state (or equivalent).  
- **Do not** display an unverified **0** as though it were a confirmed outstanding balance of zero.  
(Same pattern as CM-03 supplier outstanding vs payables.)

### 4.4 Config vs core (CJ-C1 §3.2) **[Confirmed]** / Open items noted

| Concern | Class |
|---------|-------|
| Customer master identity; directory; profile | **Core** |
| Walk-in without compulsory registration | **Core** (Blueprint M9) |
| Active / Inactive hygiene | **Core** principle; Scope A labels **[Provisional]** |
| Composed history views (no shadow ledger) | **Core** |
| Outstanding balance visibility from CM-12 or unavailable (CM-03-style panel; not C2-owned capability) | **Core** visibility pattern |
| Credit limit field / enforcement | Field **[Provisional]** / non-mandatory Scope A; enforcement **Open** (**CJ-35**) — Assumed: not enforced beyond view |
| Credit / partial-pay UX | **Open** (**CJ-27**) — do not invent in CM-09 |
| Return eligibility / outcomes presentation depth | **Open** (**CJ-28**, **CJ-29**) — CM-10 owns; CM-09 may link |
| Estimates / held-sale expiry | **Open** (**CJ-30**) — CM-10 owns |
| Org-wide master vs store-only customers | **Assumed** org-wide master with location assignment for operate **[Provisional]** — not franchise multi-tenant |

### 4.5 Vocabulary note — CJ-04b **[Assumed]** mapping

| Term | Meaning in this spec |
|------|----------------------|
| **Customer (CM-09)** | A **retail buyer** / lasting trading party on the customer master |
| **Customer / tenant (product)** | A business adopting BOP (CJ-C1 / **CJ-04b**) — **not** a CM-09 record |

Do **not** collapse these. Scope A continues **CJ-04b Assumed**: one adopting customer (CJ), one legal entity, one organisation, many locations. CM-09 does not invent multi-entity or multi-tenant buyer isolation.

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Customer master** | Required | Create, edit, view, activate/deactivate; **Name** mandatory |
| **Contacts** | Recommended / optional | Name, phone, email — not Scope A mandatory-save |
| **Addresses** | Recommended / optional | Lines, city, state/region, PIN/postal — not Scope A mandatory-save |
| **Customer reference** | Recommended / optional | Unique when provided **[Provisional]** |
| **Status** | Required | Active / Inactive |
| **History views** | Required capability | Purchase/return history from CM-10 (+ CM-12 refunds when available); Scope A “transaction history” = these composed views (not a CM-09 ledger) |
| **Balance view** | Visibility pattern (not C2-owned capability) | CM-03-style panel from CM-12 or explicit unavailable — display only; CM-12 owns balance |
| **Walk-in support** | Required (sale path) | Registration not compulsory; walk-in selection owned at **CM-10** |
| **Merge / override** | Soft / simulate only | BR-04 sensitive; **do not invent** full merge UX for Scope A |
| **Loyalty / CRM** | Not in Scope A | Excluded unless later authority adds |

---

## 6. User Workflows

### WF-CM09-01 Create customer

```
Authorised user (BR-07 or BR-04 Ops) → Add Customer
→ Enter mandatory Customer Name (+ Status, default Active)
→ Optionally enter customer reference, contact, address
→ Validate → Save
→ Active customer becomes selectable on CM-10 sale (Assumed sale-link contract)
```

Maps to **this spec §11.1** (Create / Update Customer) under the **CJ-C1 §9 twelve-element** transaction-integrity standard (C1 §11 is the organisation model — not this map).

### WF-CM09-02 Edit customer (Update)

```
Open profile → Edit allowed fields → Save
→ Material / override changes: auditable; BR-04 may apply for sensitive overrides [CJ-C3]
→ Do not rewrite historical sale/return references silently
```

Maps to **this spec §11.1** (Create / Update Customer) under the **CJ-C1 §9 twelve-element** transaction-integrity standard.

### WF-CM09-03 Activate / Deactivate customer

```
Set Inactive → Confirm (warn if open estimates/held sales reference customer — [Provisional]; CM-10 owns those docs)
→ Blocked: selecting this customer on **new** sales as a registered buyer [Assumed consume-contract with CM-10]
→ Permitted: history remains accessible; balance panel follows CM-12 / unavailable rules
→ Walk-in sales remain available regardless of any customer Inactive state
→ Re-Activate restores selectable Active customer
```

Maps to **this spec §11.2** (Activate / Deactivate Customer) under the **CJ-C1 §9 twelve-element** transaction-integrity standard.

### WF-CM09-04 View history and balance

```
Open customer → Purchase history panel (CM-10 sales/invoices for Customer ID)
→ Return history panel (CM-10 returns; CM-12 refunds when present)
→ Outstanding balance panel:
     - If CM-12 has data: show CM-12 balance
     - If CM-12 not implemented / no data: show Unavailable / Not yet integrated
     - Never show unverified 0 as a confirmed balance
→ Drill-through to owning documents only (no CM-09 edit of foreign records)
→ Credit limit field is Provisional / non-mandatory while CJ-35 Open — informational only if present; not enforced at sale in CM-09
```

### WF-CM09-05 Walk-in at sale (owned by CM-10; CM-09 constraint)

```
CM-10 Quick Sale / POS (Scenario D)
→ Operator may Select registered customer OR continue as walk-in
→ Registration is NOT compulsory [Confirmed Blueprint M9]
→ Walk-in sale does not require a CM-09 Customer record
→ Inline registration (if offered) creates/uses CM-09 master — sale still owns the sale document [Assumed]
```

### WF-CM09-06 Soft merge / duplicate handling **[Provisional]** Scope A

```
When duplicate customers are suspected:
→ Soft warn / simulate merge or link narrative under BR-04 oversight
→ Do NOT invent full commercial merge UX, automatic survivor rules, or silent history rewrite
→ Prefer keeping both records Active/Inactive hygiene until Scope B merge is specified
→ CJ-C3: merges/overrides = BR-04 sensitive
```

---

## 7. Roles and Permissions (CJ-C3)

Aligned to the approved CJ-C3 matrix for **CM-09**:  
`BR-01: V` · `BR-02: V` · `BR-03: V` · `BR-04: Ops` · `BR-05: V limited` · `BR-06: None` · `BR-07: Ops` · `BR-08: V` · `BR-09: V`

**Primary business owner / day-to-day:** **BR-07** Sales Executive.  
**Typical co-executor:** **BR-04** Store Manager (Ops).  
**Sensitive merges / overrides:** **BR-04** (approver intent per CJ-C3 ownership map).  
**BR-06 Procurement:** **None** on CM-09.

| Role | CM-09 authority (per CJ-C3) |
|------|-----------------------------|
| **BR-01 Organisation Owner** | View |
| **BR-02 Organisation Administrator** | View |
| **BR-03 Operations Manager** | View |
| **BR-04 Store Manager** | **Ops**; sensitive **merges / overrides** |
| **BR-05 Inventory Executive** | View limited |
| **BR-06 Procurement Executive** | **None** |
| **BR-07 Sales Executive** | **Ops** — primary create/edit/deactivate |
| **BR-08 Finance Executive** | View (especially balances when CM-12 present) |
| **BR-09 Auditor** | View only (no default Export on CM-09) |

Scope A may **simulate** these personas. Do not claim production RBAC.

**Location operate scope [Provisional]:** Master is **org-wide**; day-to-day operate may be attributed to assigned store context for BR-07 / BR-04 without inventing franchise multi-tenant partitions.

---

## 8. Data Requirements

| Field | Scope A requirement | Notes |
|-------|---------------------|-------|
| Customer ID | System | Internal unique |
| Customer reference / code | Recommended / optional | Unique when provided **[Provisional]** |
| Customer Name | **Mandatory** | Display / legal trade name for the buyer |
| Contact name | Recommended / optional | Not mandatory for Scope A |
| Phone | Recommended / optional | Not mandatory for Scope A |
| Email | Optional | Validate format if present |
| Address lines / city / state / PIN | Recommended / optional | Not mandatory for Scope A |
| Credit limit | **Non-mandatory** — not Scope A build-required | **[Provisional]** while **CJ-35 Open** — informational only if present; Assumed **not enforced** at sale; **not** a committed master attribute until CJ-35 closes |
| Status | **Mandatory** | Active / Inactive |
| Preferred / home location | Optional | Assignment for operate **[Provisional]** — not multi-tenant isolation |
| Notes | Optional | |
| Created / updated attribution | System | Audit minimum |

**Scope A mandatory set:** Customer Name + Status. Contact, address and customer reference are **recommended/optional** (Blueprint lists them as capabilities, not as mandatory save constraints). Do not invent further mandatory CJ fields.

**Walk-in:** No Customer master record is required. CM-10 may record a walk-in marker / anonymous buyer on the sale document (**[Assumed]**).

---

## 9. Business Rules

| ID | Rule |
|----|------|
| **CR-001** | Customer Name required; Customer reference unique when provided. |
| **CR-002** | **New registered-customer selection on sale:** Only **Active** customers may be selected as the registered buyer on **new** CM-10 sales (**[Assumed]** consume-contract until CM-10 approved). |
| **CR-003** | **Walk-in:** A sale may complete without a CM-09 Customer record. Registration is **not** compulsory (**[Confirmed]** Blueprint M9). |
| **CR-004** | Inactive customers retain history; prefer soft-deactivate; do not hard-delete if transactional references exist **[Provisional]**. |
| **CR-005** | CM-09 does not create sales, returns, payments, refunds or inventory movements. |
| **CR-006** | Outstanding balance: **CM-12 sole source of truth**. Display CM-12 value when available; otherwise explicit **Unavailable / Not yet integrated**. Never present unverified 0 as confirmed balance. No CM-09 shadow AR ledger. |
| **CR-007** | Purchase and return history are **composed** from CM-10 (and CM-12 refunds when available), not a duplicated store of sale/AR facts. |
| **CR-008** | Credit limits (**CJ-35 Open**): field itself **[Provisional]** / non-mandatory for Scope A; Assumed **not enforced** beyond outstanding view; CM-09 must not invent sale-blocking credit logic. |
| **CR-009** | Credit / partial-payment UX (**CJ-27 Open**): owned with **CM-10 / CM-12** — do not invent settlement rules in CM-09. |
| **CR-010** | Return eligibility (**CJ-28 Open**) / outcomes (**CJ-29 Assumed**): owned by **CM-10**; CM-09 shows composed return history only. |
| **CR-011** | Estimates / held-sale expiry (**CJ-30 Open**): owned by **CM-10** — do not invent expiry automation in CM-09. |
| **CR-012** | Sensitive merges / overrides require **BR-04** intent; Scope A soft/simulate only — no invented full merge UX. |
| **CR-013** | Customer master is **org-wide** for Scope A (**[Assumed]** / **[Provisional]** operate assignment); do not invent franchise multi-tenant customer silos (**CJ-04a** remains Open). |
| **CR-014** | Retail **Customer** (this module) ≠ product **customer/tenant** (**CJ-04b** vocabulary). |

---

## 10. Validation Rules

| ID | Validation |
|----|------------|
| **CV-001** | Name required. |
| **CV-002** | Customer reference unique when provided. |
| **CV-003** | Status ∈ {Active, Inactive}. |
| **CV-004** | Email format if provided. |
| **CV-005** | If a **[Provisional]** credit-limit field is present: value ≥ 0 when numeric — still **not enforced** at sale and **not** Scope A build-mandatory while CJ-35 Open. |

---

## 11. Significant Transactions — CJ-C1 §9

Each map below is mandatory for build-ready integrity under the **CJ-C1 §9 twelve-element** standard. **§11.1** and **§11.2** are sections of **this specification** (C1 §11 is the organisation model). CM-09 owns the **customer master**; it does **not** own sale or AR postings.

### 11.1 Create / Update Customer

Transaction documented: **Create / Update Customer**. Elements map 1:1 to the [CJ-C1 §9](../CJ-C1-PRODUCT-DEFINITION.md) twelve-element standard.

| Element | Definition for Create / Update Customer |
|---------|------------------------------------------|
| **1. Transaction name** | Create / Update Customer |
| **2. Owning module** | **CM-09** — Customer Management |
| **3. Business purpose** | Establish or amend a lasting buyer identity so sales can select a registered customer and operations can maintain contacts, address and reference without forcing walk-in registration |
| **4. Preconditions** | Organisation context exists; user authorised (BR-07 or BR-04 Ops); uniqueness rules for reference when provided |
| **5. Permissions** | **BR-07** Ops (primary); **BR-04** Ops; sensitive overrides: **BR-04**; **BR-06 None**. Scope A may simulate |
| **6. Validations** | **§10** (CV-001–CV-005): Name required; Status Active/Inactive; reference unique when present; email format if present |
| **7. State transitions** | New customer created as **Active** (default) or **Inactive**; Update retains status unless a separate Activate/Deactivate is performed |
| **8. Affected records** | Customer master; optional contact / address / reference; **historical** sale/return/payment references **unchanged** |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | **None** directly — does not post receivable, receipt or refund; outstanding remains CM-12 |
| **11. Audit requirements** | Who created/updated and when; before/after material attribute changes attributable |
| **12. Reversal / correction rules** | Correct descriptive fields via further Update; status via Activate/Deactivate; do not silently delete customers with transactional history; no silent rewrite of historical sale/AR references; merge only via governed soft/simulate path under BR-04 — no invented auto-merge |

### 11.2 Activate / Deactivate Customer

Transaction documented: **Activate / Deactivate Customer**.

| Element | Definition for Activate / Deactivate Customer |
|---------|-----------------------------------------------|
| **1. Transaction name** | Activate / Deactivate Customer |
| **2. Owning module** | **CM-09** — Customer Management |
| **3. Business purpose** | Control whether a customer remains eligible for **new registered-customer selection** on sales while preserving history and walk-in freedom |
| **4. Preconditions** | Customer exists; user authorised; optional soft warn if open CM-10 estimates/held sales reference the customer **[Provisional]** |
| **5. Permissions** | **BR-07** Ops; **BR-04** Ops; Scope A may simulate |
| **6. Validations** | Customer exists; target status differs from current; deactivation must not invent a requirement that future walk-in sales register |
| **7. State transitions** | **Active → Inactive** or **Inactive → Active** only |
| **8. Affected records** | Customer status; consumers’ eligible-pick lists for registered buyers; historical documents unchanged |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | **None** from the status change itself; outstanding balance display still follows CM-12 / unavailable rules |
| **11. Audit requirements** | Who changed status and when; reason recommended for Deactivate **[Provisional]** |
| **12. Reversal / correction rules** | Re-Activate if deactivated in error; do not hard-delete; do not silently edit Completed sales that used the customer |

### 11.3 Non-master events **[Confirmed]**

| Event | CM-09 ownership |
|-------|-----------------|
| Walk-in selection on sale | **CM-10** (CM-09 constraint: must remain allowed) |
| Finalise sale / return | **CM-10** |
| Payment receipt / refund / receivable post | **CM-12** |
| Viewing directory / history / unavailable balance | Presentation only — **no** inventory or financial post |

---

## 12. Status Lifecycle

```
Active ⇄ Inactive
```

| Transition | Effect on new registered selection | Effect on history / walk-in |
|------------|------------------------------------|-----------------------------|
| → Active | Selectable as registered buyer on new CM-10 sales **[Assumed]** | — |
| → Inactive | Blocked from **new** registered-customer selection **[Assumed]** | History accessible; walk-in sales remain allowed; balance panel follows CM-12 / unavailable |

Richer statuses (credit hold, blocked, VIP tiers) are **[Open]** / not in Scope A — do not invent while CJ-35 Open.

**Marker note:** Active/Inactive as the Scope A customer hygiene lifecycle is **[Confirmed]** as the required pattern (align CM-03); the two-state model is **[Provisional]** until commercial lifecycle depth is confirmed.

---

## 13. Cross-Module Dependencies

| Module | CM-09 relationship |
|--------|--------------------|
| **CM-01** | Organisation context; optional preferred/home location assignment; CJ-04b vocabulary |
| **CM-10** | Selects Active customer or walk-in; owns sale/return/estimate/held-sale; may trigger inline create into CM-09 (**[Assumed]** — CM-10 not yet approved) |
| **CM-12** | Sole owner of customer receivable balance, receipts and refunds; CM-09 only displays or shows unavailable |
| **CM-11** | Pricing/discounts — not owned by CM-09; may appear on sale context only via CM-10 |
| **CM-07** | Inventory outcomes of sale/return — not owned by CM-09 |
| **CM-16** | Numbering / audit hooks when present |
| **CM-03** | Pattern peer (supplier master) — not a data dependency |

**Shared foundation:** One customer record by ID; CM-10 stores Customer ID when registered — walk-in sales may omit Customer ID. No second AR or sale ledger in CM-09.

**Dependency honesty:** There is **no approved CJ-SPEC-CM-10** yet. Sale-link contracts in this document are **[Assumed]** from Blueprint M9/M10 and CJ-C2. Do not treat Assumed sale UX as PO-approved CM-10 law. **End-to-end Scenario D** and **Inactive-on-sale** proof are **joint with CM-10**; CM-09 alone proves the customer master and the walk-in / non-compulsory registration constraint.

---

## 14. Boundaries vs Adjacent Modules

| Module | Boundary |
|--------|----------|
| **CM-10** | Owns sale, return, estimate, held sale, walk-in selection UX. CM-09 owns the customer master and walk-in **policy constraint** (registration not compulsory). |
| **CM-12** | Owns receivable balance, payment receipt, refund. CM-09 may show a CM-03-style visibility panel (or unavailable) — never posts AR; outstanding panel is not a C2-listed CM-09 owned capability. |
| **CM-11** | Owns selling price / discount policy. |
| **CM-07** | Owns live stock ledger reflects from sale/return. |
| **CM-01** | Owns organisation / locations. |
| **CRM automation** | Out of product (CJ-C1). |

---

## 15. Reports and Operational Visibility

| Need | Scope | Notes |
|------|-------|-------|
| Customer directory | A | CM-09 |
| Customer profile + history | A | History from owning modules |
| Customers with outstanding receivables | A when CM-12 ready / B | Balance from CM-12 |
| Inactive customers list | B | |
| Walk-in vs registered sale mix | B / CM-14 | Presentation; facts from CM-10 |

Cross-module report packs → **CM-14** (presentation); P&L → **CM-13**.

---

## 16. Notifications and Exceptions

| Event | Behaviour |
|-------|-----------|
| Select Inactive customer as registered buyer on new sale | Block **[Assumed]** CM-10 consume-contract |
| Walk-in with no Customer record | Allow |
| Deactivate with open estimates/held sales | Warn; allow **[Provisional]** |
| Balance shown ≠ CM-12 | Defect — fix CM-12 / integration, not CM-09 math |
| Credit limit exceeded | **No CM-09 enforcement** while CJ-35 Open; field itself Provisional/non-mandatory (informational only if present) |
| Suspected duplicate customers | Soft warn / simulate under BR-04 — no invented auto-merge |

---

## 17. Edge Cases

| Case | Expected |
|------|----------|
| Duplicate names, different references | Allowed **[Provisional]**; warn |
| One-time known buyer | Create minimal Active customer; or use walk-in if registration declined |
| CM-12 not yet implemented / no balance data | Balance panel = **Unavailable / Not yet integrated**; do not show unverified 0 as confirmed |
| CM-10 not yet specified/approved | Keep Assumed sale-link contracts; do not invent CM-10 settlement or return law here |
| Inline registration from sale | Creates/updates CM-09 master; sale document remains CM-10 **[Assumed]** |
| Customer Active but preferred location Inactive | Customer remains selectable org-wide **[Provisional]**; location eligibility is CM-01/CM-10 concern |
| Franchise / multi-brand ask | Escalate — do not invent multi-tenant customer partitions |

---

## 18. Acceptance Criteria

### Scope A

1. Create customer with **mandatory Name** and Active status; contact, address and customer reference may be omitted (recommended/optional).  
2. Edit customer (Update) with audit minimum; historical sale references unchanged.  
3. Activate / Deactivate customer; Inactive customer cannot be selected as registered buyer on **new** sale (**[Assumed]** CM-10 link). **E2E Inactive-on-sale proof is joint with CM-10**; CM-09 alone proves Active/Inactive master behaviour and the walk-in/non-compulsory constraint.  
4. Walk-in sale path remains available **without** compulsory registration (**[Confirmed]** Blueprint M9 / Scenario D step 4).  
5. **Scenario D — customer/walk-in step:** From Park Street Quick Sale narrative, after cart add, operator can **select a customer or walk-in** before discount/payment/finalise (Blueprint Scenario D step 4). CM-09 supplies the registered-customer master; walk-in does not require a CM-09 record. **End-to-end Scenario D sale-path proof is joint with CM-10**; CM-09 alone proves master + walk-in policy constraint.  
6. Customer appears in directory search/filter.  
7. Profile shows purchase history composed from CM-10 data when present; return history composed from CM-10 (and CM-12 refunds when present). Scope A Blueprint “transaction history” = these composed purchase/return views (+ CM-12 visibility when present) — not a CM-09 ledger.  
8. Outstanding balance **visibility panel** (CM-03-style; not a C2-listed CM-09 owned capability) shows **CM-12 value** when available; otherwise explicit **Unavailable / Not yet integrated** — never unverified zero as confirmed balance; no CM-09 AR ledger.  
9. Simulated **BR-07** (or **BR-04**) can maintain customers; **BR-06** has None; Auditor view-only.  
10. Soft/simulate duplicate handling only — no invented full merge UX; merges/overrides attributed to **BR-04** intent.  
11. Credit-limit field is **[Provisional]** / non-mandatory for Scope A and not enforced at sale from CM-09 while **CJ-35** Open.  
12. No CRM automation suite; no precious-metal customer workflows.  
13. Create/Update Customer and Activate/Deactivate Customer map under the **CJ-C1 §9 twelve-element standard** to **this spec §11.1** and **§11.2** (C1 §11 is the organisation model — not these maps).

### Scope B

14. Multi-contact/address and governed merge after commercial confirmation.  
15. Credit-limit enforcement only after **CJ-35** closes.  
16. Credit/partial-pay and return-policy depth only with approved CM-10/CM-12 and closed **CJ-27 / CJ-28** (and confirmed **CJ-29** outcomes beyond Assumed).  

---

## 19. Clarifications (implementation impact)

Split by **Clarification Register** status. Do **not** treat Assumed rows as Open, and do **not** close any Register item in this specification.

### 19.1 Open (Register status: Open)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-35** | Customer credit limits? | Enforcement / committed master attribute unclear | Assumed **not enforced** beyond outstanding view; credit-limit field itself **[Provisional]** / non-mandatory for Scope A |
| **CJ-27** | Credit / partial-payment sales allowed? | Settlement UX risk | Do **not** invent UX in CM-09; settlement rules stay with CM-10 / CM-12 |
| **CJ-28** | Return eligibility window and conditions? | Eligibility law risk | CM-09 shows composed return history only; eligibility owned by CM-10 |
| **CJ-30** | Estimates and held-sale expiry rules? | Expiry automation risk | Owned by CM-10; CM-09 may link only — no expiry automation here |

### 19.2 Assumed (Register status: Assumed)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-29** | Return outcomes (Available / Hold / Damaged)? | Outcome presentation depth | Outcome-driven elsewhere (**Assumed** in inventory/sales specs); CM-09 does not redefine outcomes |
| **CJ-04b** | Vocabulary: customer/tenant vs legal entity vs organisation vs locations | Vocabulary drift | Keep retail Customer ≠ product customer/tenant; continue Assumed one-org mapping; do not invent multi-tenant CM-09 |

None of the above clarifications are closed by this specification.

---

## 20. Assumptions

| Item | Class |
|------|-------|
| Scope A needs customer directory + sale linkage | **[Confirmed]** Blueprint / CJ-C2 / Scope Matrix |
| Walk-in without compulsory registration | **[Confirmed]** Blueprint M9 |
| Purchase/return history composed from CM-10 (+ CM-12 when present); Blueprint “transaction history” = those views | **[Confirmed]** ownership / **[Assumed]** sale-link detail until CM-10 approved |
| Outstanding visibility panel from CM-12 or unavailable (never unverified 0); CM-03-style, not C2-owned capability | **[Confirmed]** pattern (align CM-03 / CJ-C1 §8) |
| Active/Inactive hygiene for Scope A | **[Confirmed]** principle / **[Provisional]** two-state model |
| Org-wide master with location assignment for operate | **[Assumed]** / **[Provisional]** |
| Sale-link contracts without approved CM-10 | **[Assumed]** from Blueprint / CJ-C2 |
| Credit-limit field Provisional/non-mandatory; not enforced beyond view | **[Provisional]** field / **[Assumed]** non-enforcement via CJ-35 Open |
| Soft/simulate merge only | **[Provisional]** |
| No duplicate customer AR/sale ledger | **[Confirmed]** |
| No CRM automation in Scope A | **[Confirmed]** CJ-C1 exclusion |

---

## 21. Engineering Coordination (non-directive)

- Persist one shared customer master consumed by CM-10 (and CM-12 displays).  
- History and balance panels are **queries** against owning modules’ data.  
- Do not implement a second receivables or sales store inside the customer module.  
- Preserve walk-in completion without requiring a Customer ID.  
- Surface CJ-35 / CJ-27 / CJ-28 / CJ-30 as **Open** and CJ-29 / CJ-04b as **Assumed** — do not hard-code final commercial credit, partial-pay, return-window or multi-tenant law.  
- Soft-simulate merge/override under BR-04; do not invent full merge UX for Scope A.  
- CM-09 is **Product Owner Approved** (5 December 2026); Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 22. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-09 | **Product Owner Approved** (5 December 2026) |
| Spec Reviewer Minors 1–6 | **Closed** (5 December 2026) — Spec Reviewer Pass with notes; no Majors |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-08 bodies modified? | No |
| Application code modified? | No |
| CM-09 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-09 — Customer Management; 5 December 2026 (Product Owner Approved) |
| Modules covered | CM-09 |
| Documents referenced | Blueprint M9 / Scenario D step 4; CJ-C1 §3 / §8 / §9 (CRM exclusion); CJ-C2 CM-09 / CM-10 / CM-12; CJ-C3 CM-09 matrix + BR-07/BR-04/BR-06; Scope Matrix CM-09; Clarification Register Open CJ-35/27/28/30 + Assumed CJ-29/04b; CJ-SPEC-CM-03 pattern; CJ-SPEC-CM-01 vocabulary |
| Self-review result | Pass with notes — Spec Reviewer Minors 1–6 closed; Product Owner Approved 5 December 2026 |
| Dependencies | CM-01 org/location context; CM-10 sale/return consume-contract (**Assumed** — no approved CM-10 yet; Scenario D / Inactive-on-sale E2E joint with CM-10); CM-12 receivable visibility; CM-16 hooks when present |
| Unresolved decisions | **Open:** CJ-35, CJ-27, CJ-28, CJ-30 · **Assumed:** CJ-29, CJ-04b (safe Scope A behaviours stated; none closed; no invented credit enforcement, partial-pay UX, return windows, expiry automation, or multi-tenant customer silos) |
| Acceptance criteria | §18 — Scenario D customer/walk-in (E2E joint CM-10); walk-in non-compulsory; composed transaction history; CM-03-style CM-12 balance/unavailable; CJ-C1 §9 maps in this spec §11.1/§11.2; CJ-C3 permissions |
| Readiness status | **Product Owner Approved** (5 December 2026); Antigravity may plan/implement CM-09 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 5 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; Minors closed).  
- CM-09 implementation authorised; Scope A status = Implementation Planned (not module Accepted).  
- Spec Reviewer Minors 1–6 closed 5 December 2026 (no Majors).  
- Outstanding panel retained as CM-03-style visibility only (not C2-listed owned capability).  
- Credit-limit field Provisional/non-mandatory while CJ-35 Open.  
- Approved CM-01–CM-08 bodies and CJ-C* governors were **not** amended.  
- No application code.

---

*End of CJ-SPEC-CM-09 — Customer Management.*
