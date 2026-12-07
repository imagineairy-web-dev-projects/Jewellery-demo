# CJ-SPEC-CM-03 — Supplier Management

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification (finalised for review)  
**Module:** CM-03 — Supplier Management  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Final Product Owner Approval  

**Purpose:** Define implementation-ready business requirements for the supplier master so procurement, goods receipt and operational finance can reference lasting supplier parties — without owning POs, GRNs, inventory cost or a duplicate supplier ledger.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) / [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | **Scope B** boundaries |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | Scope A vs B |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | Product/SKU references |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | Open CJ items |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C2 |
| **[Provisional]** | Demo assumption — not CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — do not invent a final decision |

---

## 1. Module Purpose

CM-03 maintains **suppliers as lasting trading parties**: identity, classification, contacts, addresses, payment/commercial terms, status, and **visibility** into purchase history and outstanding balances.

It answers: *Who do we buy from, on what terms, and what is our trading history/position with them?*

---

## 2. Business Objectives

1. Replace one-off supplier names on receipts with a reusable supplier master.  
2. Support PO and GRN selection of **Active** suppliers.  
3. Capture contacts, addresses and payment terms for operations.  
4. Show purchase history and outstanding payable **visibility** without owning the payables ledger.  
5. Keep supplier status distinct from document, inventory or financial document status.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Supplier directory (list, search, filter)  
- Add / edit supplier  
- Supplier profile  
- Contact information (**recommended / optional** for Scope A — not mandatory unless Blueprint later mandates)  
- Address (**recommended / optional** for Scope A)  
- Simple payment / commercial terms (**recommended / optional** for Scope A)  
- Simple classification (optional field or tag)  
- Supplier status (Active / Inactive) — **Supplier Name** and **Status** mandatory  
- Purchase history **view** (from CM-04 POs + CM-05 GRNs on shared data)  
- Outstanding balance **display** from **CM-12 only**; when CM-12 is unavailable, show an explicit **unavailable / not-yet-integrated** state (never an unverified zero presented as a confirmed balance)

### 3.2 In scope — Scope B **[Scope B]**

- Richer classification taxonomy  
- Multiple contacts / addresses  
- Versioned commercial terms  
- Supplier–product preferred links (if CJ confirms — CJ / CM03-Q3)  
- Balance ageing / richer ops finance views (still not full GL)  
- Approval on material terms changes (CJ-C3)

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner |
|----------|-------|
| Purchase Orders | **CM-04** |
| Goods Receipt / stock posting | **CM-05** / **CM-07** |
| Supplier payment execution / payable posting / AR-AP ledger | **CM-12** |
| Product / SKU master | **CM-02** |
| Inventory cost basis | **CM-07** |
| Full accounting GL | Out of product |
| Precious-metal / refining specialty workflows | Out of domain |
| Duplicate supplier financial ledger inside CM-03 | Forbidden |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-03

| Record | Description |
|--------|-------------|
| **Supplier** | Trading party master (Name + Status mandatory for Scope A) |
| **Supplier terms** | Optional/recommended payment/commercial terms |
| **Supplier contact** | Optional/recommended contact person(s) |
| **Supplier address** | Optional/recommended address |
| **Supplier classification** | Optional type/tag values used on the master |

### 4.2 Does not own (must only consume / display)

| Data | True owner |
|------|------------|
| Purchase Order / PO lines | **CM-04** |
| GRN / receipt costs | **CM-05** |
| Inventory balances / cost basis | **CM-07** |
| Payable balance, supplier payments, refunds | **CM-12** |
| Product / SKU | **CM-02** |
| Locations | **CM-01** |
| Numbering / audit policy | **CM-16** |

### 4.3 Read models (presentation only)

| View | Source of truth |
|------|-----------------|
| Purchase / transaction history | CM-04 POs + CM-05 GRNs (and later CM-12 payments) referencing the supplier ID |
| Outstanding balance | **CM-12** operational payable for that supplier |

**Rule:** CM-03 must not recalculate or store an independent supplier ledger. **CM-12 is the sole source of truth** for outstanding balance.  
- When CM-12 is implemented and returns a balance: display that value.  
- When CM-12 is **not yet implemented** or has **no available balance data**: display an explicit **Unavailable / Not yet integrated** state (or equivalent).  
- **Do not** display an unverified **0** as though it were a confirmed outstanding balance of zero.

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Supplier master** | Required | Create, edit, view, activate/deactivate; **Name** mandatory |
| **Classification** | Optional | e.g. Local / Import / Manufacturer — **[Provisional]** list |
| **Contacts** | Recommended / optional | Name, phone, email — not Scope A mandatory |
| **Addresses** | Recommended / optional | Lines, city, state/region, PIN/postal — not Scope A mandatory |
| **Payment terms** | Recommended / optional | Due days and/or free-text — **[Provisional]** until CJ-34; not Scope A mandatory |
| **Status** | Required | Active / Inactive |
| **History & balance views** | Required capability | History from CM-04/CM-05; balance from CM-12 or explicit unavailable state |
| **Supplier–product** | Not required for Scenario A | Optional preferred SKU links — **[Scope B]** / **[Open]** CM03-Q3 |

---

## 6. User Workflows

### WF-CM03-01 Create supplier

```
Authorised user → Add Supplier
→ Enter mandatory Supplier Name (+ Status, default Active)
→ Optionally enter code, classification, contact, address, payment terms (recommended, not mandatory)
→ Validate → Save
→ Active supplier becomes selectable on new PO / new direct GRN
```

### WF-CM03-02 Edit supplier

```
Open profile → Edit allowed fields → Save
→ Material terms changes: auditable; BR-01 approval may apply [Scope B / CJ-C3]
```

### WF-CM03-03 Deactivate supplier

```
Set Inactive → Confirm (warn if open POs exist — [Provisional])
→ Blocked: new PO with this supplier
→ Blocked: new direct (standalone) GRN with this supplier
→ Permitted: GRN against an existing valid Open/Partial PO for this supplier (CM-04 owns PO; CM-05 performs receipt)
→ History remains accessible; balance panel follows CM-12 / unavailable rules
```

### WF-CM03-04 View history and balance

```
Open supplier → Purchase history panel (CM-04 POs + CM-05 GRNs)
→ Outstanding balance panel:
     - If CM-12 has data: show CM-12 balance
     - If CM-12 not implemented / no data: show Unavailable / Not yet integrated
     - Never show unverified 0 as a confirmed balance
→ Drill-through to owning documents only (no CM-03 edit of foreign records)
```

---

## 7. Roles and Permissions (CJ-C3)

| Role | CM-03 authority |
|------|-----------------|
| **BR-01 Organisation Owner** | View; Approve material terms **[Scope B]** |
| **BR-02 Organisation Administrator** | View |
| **BR-03 Operations Manager** | View |
| **BR-04 Store Manager** | View |
| **BR-05 Inventory Executive** | View |
| **BR-06 Procurement Executive** | **Ops** — primary create/edit/deactivate |
| **BR-07 Sales Executive** | None or View limited |
| **BR-08 Finance Executive** | View (especially balances) |
| **BR-09 Auditor** | View only (no default Export on CM-03) |

Scope A may **simulate** these personas. Do not claim production RBAC.

---

## 8. Data Requirements

| Field | Scope A requirement | Notes |
|-------|---------------------|-------|
| Supplier ID | System | Internal unique |
| Supplier Code | Recommended / optional | Unique when provided **[Provisional]** CM03-Q4 |
| Supplier Name | **Mandatory** | Trade / legal name — only business-mandatory field beyond Status |
| Classification | Optional | Simple **[Provisional]** values |
| Contact name | Recommended / optional | Not mandatory for Scope A |
| Phone | Recommended / optional | Not mandatory for Scope A |
| Email | Optional | Validate format if present |
| Address lines / city / state / PIN | Recommended / optional | Not mandatory for Scope A |
| Payment terms text | Recommended / optional | Not mandatory for Scope A |
| Payment due days | Optional | Numeric ≥ 0 if used |
| Credit days / credit limit | Optional | **[Open]** CJ-34 |
| Tax identifiers | Optional | **[Open]** CM03-Q1 |
| Status | **Mandatory** | Active / Inactive |
| Notes | Optional | |

**Scope A mandatory set:** Supplier Name + Status. Contact, address and payment terms are **recommended/optional** (Blueprint lists them as capabilities, not as mandatory save constraints). Do not invent further mandatory CJ fields.

**Supplier–product (optional):** Supplier ID + SKU + preferred flag. **Not** required for Scope A Scenario A. PO may select any Active product from CM-02.

---

## 9. Business Rules

| ID | Rule |
|----|------|
| **SR-001** | Supplier Name required; Code unique when provided. |
| **SR-002** | **New procurement / direct receipt:** Only **Active** suppliers may be selected for **new POs** and **new direct (standalone) GRNs**. |
| **SR-003** | Inactive suppliers retain history; prefer soft-deactivate; do not hard-delete if transactional references exist **[Provisional]**. |
| **SR-004** | CM-03 does not create stock, POs, GRNs or payments. |
| **SR-005** | Outstanding balance: **CM-12 sole source of truth**. Display CM-12 value when available; otherwise explicit **Unavailable / Not yet integrated**. Never present unverified 0 as confirmed balance. No CM-03 shadow ledger. |
| **SR-006** | Purchase history is composed from CM-04/CM-05 (and CM-12 payments when available), not a duplicated store of finance facts. |
| **SR-007** | Material payment-term changes are auditable; may require BR-01 approval under Strict/Standard SoD **[Scope B]**. |
| **SR-008** | **Existing PO fulfilment after deactivation:** If a supplier becomes Inactive, existing valid **Open/Partial** POs remain receivable. CM-05 may complete a **PO-linked GRN** against those POs. New POs and new direct GRNs for that supplier remain blocked (SR-002). PO ownership stays CM-04; receipt ownership stays CM-05. |

---

## 10. Validation Rules

| ID | Validation |
|----|------------|
| **SV-001** | Name required. |
| **SV-002** | Code unique when provided. |
| **SV-003** | Status ∈ {Active, Inactive}. |
| **SV-004** | Email format if provided. |
| **SV-005** | Payment due days ≥ 0 if numeric. |

---

## 11. Status Lifecycle

```
Active ⇄ Inactive
```

| Transition | Effect on new documents | Effect on history / open POs |
|------------|-------------------------|------------------------------|
| → Active | Selectable on new PO/GRN | — |
| → Inactive | Blocked from **new PO** and **new direct GRN** | History accessible; existing Open/Partial POs remain receivable via **PO-linked GRN** (CM-04/CM-05) |

Credit-hold / block-for-purchase beyond Inactive is **[Open]** CM03-Q2 — not in Scope A.

---

## 12. Cross-Module Dependencies

| Module | CM-03 relationship |
|--------|--------------------|
| **CM-01** | Organisation context for supplier uniqueness |
| **CM-02** | Optional supplier–product links; products owned by CM-02 |
| **CM-04** | New POs require Active supplier; owns Open/Partial PO that remains receivable after supplier Inactive |
| **CM-05** | New **direct** GRN requires Active supplier; **PO-linked** GRN may fulfil existing Open/Partial PO even if supplier later Inactive |
| **CM-12** | Sole owner of payable balance and supplier payments; CM-03 only displays or shows unavailable |
| **CM-16** | Numbering, audit, SoD mode for terms approval |

**Shared foundation:** One supplier record by ID; PO/GRN store supplier ID — not permanent free-text-only supplier once master exists.

---

## 13. Reports and Operational Visibility

| Need | Scope | Notes |
|------|-------|-------|
| Supplier directory | A | CM-03 |
| Supplier profile + history | A | History from owning modules |
| Suppliers with outstanding payables | A when CM-12 ready / B | Balance from CM-12 |
| Inactive suppliers list | B | |

Cross-module report packs → **CM-14** (presentation); P&L → **CM-13**.

---

## 14. Notifications and Exceptions

| Event | Behaviour |
|-------|-----------|
| Select Inactive supplier on new PO or new direct GRN | Block |
| PO-linked GRN for Open/Partial PO after supplier Inactive | Allow (CM-05); do not treat as a new procurement supplier selection |
| Deactivate with open POs | Warn; allow **[Provisional]** |
| Balance shown ≠ CM-12 | Defect — fix CM-12 / integration, not CM-03 math |

---

## 15. Edge Cases

| Case | Expected |
|------|----------|
| Duplicate names, different codes | Allowed **[Provisional]**; warn — CM03-Q4 |
| Direct GRN without PO | Still requires Active supplier master reference |
| One-time supplier | Create minimal Active supplier; avoid free-text-only path once master exists |
| CM-12 not yet implemented / no balance data | Balance panel = **Unavailable / Not yet integrated**; do not show unverified 0 as confirmed |

---

## 16. Acceptance Criteria

### Scope A

1. Create supplier with **mandatory Name** and Active status; contact, address and payment terms may be omitted (recommended/optional).  
2. Edit and deactivate supplier.  
3. Inactive supplier cannot be selected on **new PO** or **new direct GRN**.  
4. After supplier deactivation, an existing valid **Open/Partial PO** remains receivable via **PO-linked GRN** (CM-05).  
5. Supplier appears in directory search/filter.  
6. Profile shows purchase history from shared PO/GRN data when present.  
7. Outstanding balance shows **CM-12 value** when available; otherwise explicit **Unavailable / Not yet integrated** — never unverified zero as confirmed balance; no CM-03 ledger.  
8. Simulated BR-06 (or Owner) can maintain suppliers; Auditor view-only.  
9. No precious-metal supplier workflows.

### Scope B

10. Multi-contact/address and richer classification as approved.  
11. Approval/audit on material terms changes.  
12. Supplier–product links only if confirmed (CM03-Q3).  

---

## 17. Open Clarifications (implementation impact)

| ID | Question | Impact if unresolved |
|----|----------|----------------------|
| **CJ-34** | Payment terms / advances | Keep simple terms text/due days for demo |
| **CM03-Q1** | Mandatory tax IDs? | Leave optional |
| **CM03-Q2** | Credit hold status? | Use Active/Inactive only |
| **CM03-Q3** | Supplier–product required? | Omit from Scope A UI |
| **CM03-Q4** | Unique name vs code? | Enforce unique code when present; warn on duplicate name |

---

## 18. Assumptions

| Item | Class |
|------|-------|
| Scope A needs supplier directory for Scenario A | **[Confirmed]** |
| Simple payment terms sufficient for demo | **[Provisional]** |
| No wholesale supplier portal | Excluded |
| No duplicate supplier ledger | **[Confirmed]** |

---

## 19. Engineering Coordination (non-directive)

- Persist one shared supplier master consumed by CM-04/CM-05/CM-12 screens.  
- History and balance panels are **queries** against owning modules’ data.  
- Do not implement a second payables store inside the supplier module.

---

## 20. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-03 | **Ready for Final Product Owner Approval** (not Product Owner Approved) |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |

---

*End of CJ-SPEC-CM-03 — Supplier Management.*
