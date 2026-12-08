# CJ-SPEC-CM-16 — Administration & Configuration

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-16 — Administration & Configuration Management  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 7 December 2026 (amended 8 December 2026)  
**Status:** Product Owner Approved (7 December 2026) — **amendment under DEC-NEW-08a** (8 December 2026)  
**Revision note:** Initial draft after **CJ-SPEC-CM-15 Product Owner Approved** (7 December 2026). Targeted patches after Spec Reviewer findings (M1 discount-exception link-only / non-discount gates; M2 payment-mode Assumed set; Minors m1–m6). Spec Reviewer re-review **Pass with notes**. **Product Owner Approved 7 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes). CM-16 implementation authorised (Implementation Planned). **8 December 2026 amendment (PO-authorised DEC-NEW-08a Option A):** add commercial **Bank/Cash Account Master** catalogue ownership to CM-16 (**Scope B**); keep payment modes (**CFG-026**) separate; **do not** add catalogue to Scope A (prototype retains pooled Cash/Bank GL posture). No Clarification Register CJ-* closures. No application code. No technical design.

**Purpose:** Define implementation-ready **business** requirements for the **configuration and governance foundation** that makes BOP reusable across imitation-jewellery customers — tax, numbering, reason codes, **non-discount** approval-threshold *setting storage*, users/roles **container**, business settings (incl. Assumed **payment-mode** catalogue), audit policy for significant config/access events, product-attribute schema hooks, barcode-format metadata (with CM-06), pricing/discount **hooks** (editable %/₹ stay CM-11), return policies, and location-model settings (masters stay CM-01; Blueprint M16 Store/Warehouse screens remapped to **CM-01**) — without inventing an IdP/SSO/IAM suite, precious-metal settings, or treating Blueprint **demo reset** as a commercial ERP feature.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M16 Administration and Governance screens; simulated roles; Scenario G / demo reset as **prototype** concern) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** core vs config (§3); Governance core (roles, approvals, numbering, tax, audit) (§3.1); configurable-over-hard-coded (§6); tax ≠ revenue (§8) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-16 module definition + **configuration catalogue**; ownership map §3.2; demo reset = prototype concern, not commercial ERP feature |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | **Permission semantics**, BR-01–BR-09, CM-16 matrix, approval chains, SoD modes, audit attribution — CM-16 is the **roles/users container / assignment surface**, not a redefinition of CJ-C3 |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-16 **Partial / Simulate** A (essential config + demo roles) / **Required** B (full configuration management & RBAC container) |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | **Open** / **Assumed** rows touching tax, thresholds, reasons, returns, costing, roles, SoD, retention (see §16) — **none closed here** |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | **Approved** — location **masters**; CM-16 owns location-model **settings / hooks** only |
| [CJ-SPEC-CM-06](./CJ-SPEC-CM-06-BARCODE-AND-TAGGING.md) | **Approved** — print / tag execution; CM-16 co-owns format **metadata** / allowed field-set hooks |
| [CJ-SPEC-CM-08](./CJ-SPEC-CM-08-STOCK-OPERATIONS.md) | **Approved** — executes against reason codes / thresholds; lasting catalogue ownership → CM-16 |
| [CJ-SPEC-CM-10](./CJ-SPEC-CM-10-SALES-AND-BILLING.md) | **Approved** — consumes tax / return-policy / threshold hooks from CM-16 |
| [CJ-SPEC-CM-11](./CJ-SPEC-CM-11-PRICING-AND-DISCOUNTS.md) | **Approved** — owns editable discount-limit **values**; CM-16 holds **hooks/links only** (PRC-020) |
| [CJ-SPEC-CM-12](./CJ-SPEC-CM-12-OPERATIONAL-FINANCE.md) / [CJ-SPEC-CM-15](./CJ-SPEC-CM-15-NOTIFICATIONS-AND-ALERTS.md) | **Approved** — consume threshold / config hooks; CM-15 owns alert **presentation**, not threshold *setting store* |
| [CJ-SPEC-IAS](./CJ-SPEC-IAS-INTEGRATED-ACCOUNTING-SUBSYSTEM.md) | **Approved** — IAS owns cash/bank **balances**, postings, Cash/Bank Books, opening-balance journals; consumes Bank/Cash Account Master catalogue from CM-16 (**DEC-NEW-08a Option A**) |
| [PO Decision Register](../../../analysis/BOP-ACCOUNTING-PO-DECISIONS.md) | **DEC-NEW-08a** Approved Option A (8 Dec 2026); **DEC-NEW-08** bank recon remains Open |
| CJ-C3 appendix **CJ-41–CJ-48** | Programme Open / Assumed items — store hooks Assumed; **do not invent closures** |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows or Blueprint/C2 contracts — **not** final CJ policy |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-16 is the **administration and configuration** authority. It owns the **durable setting store** and **governance container** for policies that other modules consume — so BOP fits another imitation-jewellery business without baking one organisation into the product.

It answers: *Where do tax rates, document series, reason codes, **non-discount** approval-threshold settings, Assumed payment-mode catalogue, commercial **Bank/Cash Account Master** catalogue, return-policy options, attribute-schema hooks, barcode-format metadata, business switches, significant config/access audit policy, and user/role assignments live — and where do discount-exception **hooks** point (values in CM-11) — without owning day-to-day location/Store/WH masters, product values, price/discount numerics, stock ledgers, sales documents, IAS balances/books, or redefining CJ-C3 permission law?*

**Operational problems it solves**

1. Hard-coded policies that cannot fit another imitation-jewellery customer.  
2. Consuming modules inventing **parallel config ledgers** for tax, numbering, reasons, or thresholds.  
3. **CM-11 / CM-15 / CM-10** ambiguity about who stores threshold *settings* vs who owns policy *meaning* or alert *presentation*.  
4. Treating **demo personas** as production-grade security.  
5. Treating Blueprint **demo reset** as a sellable commercial ERP feature.  
6. Inventing IdP/SSO/full IAM, SIEM, or precious-metal / hallmark configuration.  
7. Silently closing Open Register items (tax, thresholds, SoD mode, retention, staffing).  
8. Letting Organisation Administrator become the default business approver of write-offs/refunds (CJ-C3 boundary).

---

## 2. Business Objectives

1. Provide Blueprint **M16** administration / governance capabilities for Scope A (**[Confirmed]** Blueprint M16 / CJ-C2).  
2. Honour Scope Matrix: Scope A = **Partial / Simulate** (essential config + demo roles); Scope B = **full configuration management & RBAC container** (**[Confirmed]**).  
3. Deliver the CJ-C2 **configuration catalogue** ownership (or co-ownership) for tax, numbering, reasons, thresholds, return policies, schema hooks, barcode metadata, location-model settings, business settings, audit policy, and users/roles container (**[Confirmed]** CJ-C2 CM-16).  
4. Keep **CJ-C3** as the owner of permission **semantics** and matrices; CM-16 provides the **assignment / container** surface (**[Confirmed]**).  
5. Honour approved adjacent SPECs’ Assumed CM-16 hooks **without amending those bodies** — define ownership here once.  
6. Preserve **CM-11 PRC-020**: discount-limit / discount-exception **numerics** editable in CM-11; CM-16 **hooks/links only** — no second conflicting editable %/₹ UI in Scope A (**[Confirmed]** CJ-SPEC-CM-11). CJ-C2 catalogue row “Discount limits” is satisfied by this **link-only** posture (values stay CM-11).  
7. Soft-handle Open tax / threshold / SoD / retention / staffing / count-variance clarifications with labelled demo settings — **do not invent** final CJ law.  
8. Provide Scope A soft/Assumed **payment-mode** settings (cash / card / UPI / bank / other; **forbid** old-gold exchange) for CM-10/CM-12 consumption (**[Assumed]**; aligns CM-12 **OF-014**).  
9. Provide commercial (**Scope B**) **Bank/Cash Account Master** catalogue ownership — multiple Active cash accounts and bank accounts; **modes ≠ account masters**; IAS owns balances (**[Confirmed]** **DEC-NEW-08a Option A**).  
10. Label **demo reset** honestly as Scope A / Blueprint only — **not** a commercial ERP capability (**[Confirmed]** CJ-C2).  
11. Exclude IdP/SSO productisation, full IAM suite, SIEM platform, payroll/HR, full GL / bank-reconciliation suite, and precious-metal settings (**bank recon remains DEC-NEW-08 Open**).

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]** / Assumed rows noted

- **Organisation Settings** surface (org identity / deployment switches at business level) (**[Confirmed]** Blueprint M16) — **essential** Scope A surface  
- **Tax Configuration** — configurable **demo** tax type/rate applicability for imitation jewellery (**[Assumed]** / **[Provisional]** values; **CJ-24 Open** — never hardcoded precious 3% special)  
- **Document Numbering** — series / convention settings for document-producing modules (PO, GRN, transfer, invoice, expense, etc.) (**[Confirmed]** CJ-C2; demo series Assumed)  
- **Business Settings** — org-level switches needed for demo integrity (e.g. allow GRN without PO narrative; costing-method **label** per **CJ-31 Assumed FIFO** — not closed finance law); soft home for **CJ-22** count-frequency / variance-tolerance **hooks** (labelled demo only); Scope A soft/Assumed **payment-mode** catalogue (cash / card / UPI / bank / other; **forbid** old-gold / scrap exchange) handed to CM-10 / CM-12 (**OF-014**)  
- **Reason codes** — controlled **demo** adjustment / related reason lists consumed by CM-08 (**CJ-19 Open** — Assumed demo labels)  
- **Approval threshold *setting storage*** — labelled demo numeric gates for **non-discount** objects only: **PO, adjustment, return/refund, expense** (and related non-discount gates) (**Open:** **CJ-14 / CJ-20 / CJ-41** and related — illustrative only). **Discount-exception / discount-limit numerics are not stored as editable %/₹ here** — **link-only to CM-11** (**PRC-020**; **CJ-25** remains Open)  
- **Return policy settings** — eligibility / outcome option hooks consumed by CM-10 / CM-07 (**CJ-28 Open** — soft Assumed demo window/conditions)  
- **Pricing / discount hooks** — links to CM-11 policies; **no** second editable discount-limit / discount-exception %/₹ UI conflicting with CM-11 (**PRC-020**). CJ-C2 “Discount limits” row = this link-only posture  
- **Product attribute schema hooks** — which catalogue fields exist / mandatory vs optional for imitation jewellery (**CJ-06 Assumed** Blueprint attribute list; values live in CM-02)  
- **Barcode / label format metadata** — template field-set / format hooks with CM-06 (**CJ-10 Assumed**; no HUID/purity)  
- **Location model settings** — type/rules/numbering hooks; **day-to-day location masters remain CM-01**. Blueprint M16 **Store Management / Warehouse Management** screens are remapped to **CM-01** — **not** CM-16 Scope A surfaces  
- **Users & roles (container)** — demo **persona / role simulation** and assignment surface (**[Confirmed]** Simulate); **not** production authentication (**[Confirmed]** Blueprint / CJ-C3 §11)  
- **Audit History viewer** + basic **audit / activity policy** for **significant configuration and access events** per **CJ-C3 §10** (identity/access, configuration, and related attributable classes as demo-adequate) — **not** a SIEM / security-operations product (**[Confirmed]** Blueprint M16 / CJ-C3 §10); retention depth **Open (CJ-40)**  
- Soft / labelled behaviour wherever Register items remain Open

### 3.2 In scope — Scope B **[Scope B]**

- **Full configuration management** across the CJ-C2 catalogue for multi-customer product readiness  
- **RBAC container** with real user/role assignment against CJ-C3 semantics (still not inventing a full IdP/SSO product in this SPEC — authentication solution design remains outside product business SPEC)  
- Confirmed tax treatment after **CJ-24**  
- Confirmed production reason catalogues after **CJ-19**  
- Confirmed production thresholds after **CJ-14 / CJ-20 / CJ-25 / CJ-41** (and related)  
- Confirmed return policy after **CJ-28**  
- Confirmed costing-method selection after **CJ-31** closes (beyond Assumed FIFO label)  
- Confirmed SoD mode selection after **CJ-39 / CJ-42**  
- Confirmed audit retention after **CJ-40**  
- Confirmed role staffing mapping after **CJ-38** (and related CJ-43+)  
- Deeper attribute-schema and barcode-format governance packs  
- Privileged role-grant workflows with Owner approval (**CJ-47 Assumed Yes** — not closed)  
- **Bank/Cash Account Master catalogue** — maintain multiple Active **cash** accounts and **bank** accounts for commercial multi-account cash/bank books; catalogue handed to IAS (balances) and to CM-10/CM-12 commercial settlement selection (**[Confirmed]** **DEC-NEW-08a Option A**). **Payment-mode catalogue remains separate (CFG-026).**

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Day-to-day **location / org structure masters** (incl. Blueprint M16 Store / Warehouse Management remapped) | **CM-01** |
| Product / SKU **values** and catalogue content | **CM-02** |
| Selling-price amounts and editable discount-limit / discount-exception **numerics** (%/₹) | **CM-11** (CM-16 = hooks/links only — **PRC-020**) |
| Applying tax / discount / return on the **invoice** | **CM-10** (consumes) |
| Stock adjustment / transfer / count **process documents** | **CM-08** (executes against config) |
| Inventory ledger / cost basis ownership | **CM-07** |
| Alert **rule presentation / notification centre** | **CM-15** (threshold *storage* stays CM-16) |
| Dashboards / report catalogue | **CM-14** |
| Permission **matrices and SoD rule text** as law | **CJ-C3** (CM-16 stores assignment + configurable mode *setting*, does not rewrite matrices) |
| **Demo reset / restore seed dataset** | **Scope A / Blueprint only** — **not** a commercial ERP feature (**[Confirmed]** CJ-C2) |
| **IdP / SSO / MFA product** or full **IAM suite** | **Forbidden** as invented Scope A/B product claim here |
| **SIEM** / security-operations platform | **Forbidden** |
| Precious-metal / HUID / purity / hallmark / metal-rate settings | **Forbidden** |
| Payroll / HR / full GL / bank-rec suite | **Out** (bank reconciliation remains **DEC-NEW-08 Open** — not part of Bank/Cash Account Master) |
| **Bank/Cash Account Master catalogue as a Scope A mandatory capability** | **Out of Scope A** — Scope A / prototype continues **pooled** Cash on Hand / Bank Accounts GL posture; catalogue is **Scope B** commercial (**DEC-NEW-08a**) |
| Cash/bank **balances**, Cash Book, Bank Book, opening-balance **journals**, GL postings | **IAS** (CM-16 owns catalogue identity only) |
| Closing Open Register / CJ-C3 appendix items by invention | **Forbidden** |

---

## 4. Ownership and Shared Data

### 4.1 Records / definitions owned by CM-16

| Record / definition | Description |
|---------------------|-------------|
| **Configuration setting** | Org-level business switches and labelled parameters in the CM-16 catalogue |
| **Tax setup** | Tax types, rates, applicability rules for imitation jewellery (values Open/Assumed until CJ-24) |
| **Numbering series** | Document series conventions consumed by document-producing modules |
| **Reason code lists** | Controlled catalogues (esp. stock adjustment reasons) — durable ownership; CM-08 executes |
| **Approval threshold settings (non-discount)** | Stored labelled demo gates for **PO, adjustment, return/refund, expense** (and related non-discount objects) — numeric law often **Open**. **Discount-exception numerics are not a second editable CM-16 master** |
| **Payment-mode catalogue** | Scope A Assumed allowed modes: **cash, card, UPI, bank, other**; **old-gold / scrap exchange forbidden** — consumed by CM-10 / CM-12 (**OF-014**); do not invent modes beyond this Assumed set. **Modes are not Bank/Cash Account Masters** |
| **Bank/Cash Account Master catalogue** | **[Scope B] [Confirmed] DEC-NEW-08a Option A** — durable catalogue of organisation **cash accounts** and **bank accounts** (multiple Active of each kind). Required business identity fields: unique master identity, display name, kind (cash \| bank), Active/Inactive. Optional fields **[Assumed]** commercial hygiene: default-per-kind flag, linked location for cash tills, customer-facing bank label / masked reference. **Does not store IAS balances.** Consumed by IAS (posting / books / OB) and by CM-10/CM-12 commercial settlement when a specific cash/bank account must be identified |
| **Return policy records** | Eligibility / outcome option configuration consumed by CM-10 / CM-07 |
| **Pricing / discount policy hooks** | Links to CM-11 policies / discount-limit values; **not** a second editable %/₹ limit master (**PRC-020**; CJ-C2 “Discount limits” = link-only here) |
| **Product attribute schema hooks** | Which fields exist / required flags for imitation catalogue (values in CM-02) |
| **Barcode / label format metadata** | Allowed field sets / format hooks (with CM-06 templates) |
| **Location model settings** | Type rules / model depth hooks (masters in CM-01; Store/WH CRUD remapped to CM-01) |
| **User / role assignment records** | Container assigning users/personas to CJ-C3 roles and location scope grants |
| **Audit / activity policy** | Which **significant config / access** action classes must write attributable history (CJ-C3 §10); viewer of those events — **not** SIEM |
| **SoD mode setting** | Selected Strict / Standard / Relaxed **configuration switch** — preferred CJ mode **Open (CJ-42)** |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Location / store / warehouse **masters** | **CM-01** |
| Product attribute **values** / SKU content | **CM-02** |
| Discount-limit / discount-exception **editable numerics** and price amounts | **CM-11** |
| Permission semantics, BR definitions, default matrices | **CJ-C3** |
| Alert rule **presentation** catalogue | **CM-15** |
| Print / issuance execution | **CM-06** |
| Adjustment / transfer / count execution | **CM-08** |
| Tender / payment / expense **execution** using allowed modes | **CM-10** / **CM-12** (consume CM-16 payment-mode catalogue; commercial settlement also consumes Bank/Cash Account Master when identifying a specific cash/bank account) |
| Cash/bank **balances**, Cash Book / Bank Book, opening-balance journals, GL postings | **IAS** |

### 4.3 Posts / exposes (outcomes others consume)

| Outcome | Consumer |
|---------|----------|
| Tax rates / applicability | CM-04, CM-05, CM-10, CM-12, CM-13, CM-14 (labelling) |
| Numbering series | All document-producing modules |
| Reason codes | CM-08 (and related) |
| Non-discount approval threshold settings | CM-04, CM-08, CM-10, CM-12, CM-15 (storage vs presentation) |
| Discount-exception / discount-limit **hooks/links** (values in CM-11) | CM-11 (edit); CM-10 / CM-15 consume |
| Payment-mode catalogue (Assumed set; no old-gold) | CM-10, CM-12 (**OF-014**) |
| Bank/Cash Account Master catalogue (Scope B; modes ≠ masters) | **IAS** (balances / books / OB); CM-10 / CM-12 (commercial settlement account selection) |
| Return policy options | CM-10 / CM-07 |
| Attribute schema hooks | CM-02 (+ downstream catalogue consumers) |
| Barcode format metadata | CM-06 |
| Location model settings | CM-01 coordination |
| Role / location assignment grants | All modules via CJ-C3 enforcement intent |
| Audit policy expectations | All modules recording significant actions |
| SoD mode setting | Owning modules + CJ-C3 SoD controls |

CM-16 does **not** post stock, sales, payments, P&L, or approve operational documents by default (BR-02 boundary).

### 4.4 Concept ownership discipline **[Confirmed]**

| Concept | CM-16 | Must not confuse with |
|---------|-------|------------------------|
| Tax **rate master** | **Owns** | Tax line on invoice (CM-10 applies) |
| Document **numbering** | **Owns** | Document content (owning modules) |
| Reason **catalogue** | **Owns** | Adjustment document (CM-08) |
| Non-discount threshold **setting storage** | **Owns** | Alert presentation (CM-15); discount-exception **numeric** edit UI (CM-11) |
| Discount-exception **hooks/links** | **Owns** links only | Second editable %/₹ master (forbidden — **PRC-020**) |
| Payment-mode **catalogue** | **Owns** Assumed set | Tender/payment execution (CM-10/CM-12); inventing modes beyond Assumed set; **Bank/Cash Account Masters** (separate catalogue) |
| Bank/Cash Account Master **catalogue** | **Owns** (Scope B; **DEC-NEW-08a A**) | IAS balances/books/OB; payment **modes** (CFG-026); bank reconciliation (**DEC-NEW-08**); Scope A pooled Cash/Bank GL requirement |
| Return **policy** options | **Owns** (hooks) | Return document (CM-10) |
| Attribute **schema** | **Owns** hooks | Attribute **values** (CM-02) |
| Barcode **format metadata** | **Co-owns** with CM-06 | Print batch / stock create (forbidden) |
| Location **model settings** | **Owns** hooks | Location **masters** / Store-WH screens (**CM-01**) |
| Users / roles **container** | **Owns** assignment | Permission **law** (CJ-C3) |
| Audit viewer (significant config/access) | **Owns** Scope A viewer | SIEM / security-ops platform (forbidden) |
| Demo **reset** | **Out** of commercial CM-16 | Blueprint Scope A utility |

### 4.5 Config vs core (CJ-C1 §3.2) **[Confirmed]** / Open items noted

| Concern | Class |
|---------|-------|
| Configurable tax, numbering, reasons, thresholds, return policies, schema, roles container, audit of significant actions | **Core** capability |
| Specific tax rates, threshold numbers, reason lists, return windows, role staffing | **[CJ Config]** / often **Open** |
| Demo personas / simulated permissions | Scope A **Simulate** |
| Full RBAC container | **Scope B** |
| Demo reset | Prototype only — **not** commercial Core |
| FIFO costing method label | **Assumed (CJ-31)** until closed |
| Audit retention period | **Open (CJ-40)** |

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Organisation Settings** | Required (essential) | Org identity / deployment switches needed for demo integrity |
| **Tax Configuration** | Required (essential) | Maintain labelled demo tax setup; consume-ready for sales/purchase paths; **CJ-24 Open** |
| **Document Numbering** | Required (essential) | Maintain demo series for key documents |
| **Business Settings** | Required (essential) | Org switches (e.g. GRN without PO allowed); costing-method **label** Assumed FIFO (**CJ-31**); soft **CJ-22** count variance / frequency hooks (labelled only); Assumed **payment-mode** catalogue (cash/card/UPI/bank/other; forbid old-gold) for CM-10/CM-12 |
| **Bank/Cash Account Masters** | **Out of Scope A** / **Required Scope B** | Maintain multiple Active cash and bank account masters (**DEC-NEW-08a Option A**); modes remain separate; balances remain IAS; bank recon out while DEC-NEW-08 Open |
| **Reason Codes** | Required (essential) | Controlled demo adjustment reasons (**CJ-19 Open**) |
| **Approval Threshold Settings** | Soft / simulate | Store labelled **non-discount** demo gates (PO, adjustment, return/refund, expense); **no** editable discount-exception %/₹ here (**CJ-14/20/41 Open**; discount → CM-11 links) |
| **Return Policy Settings** | Soft / Assumed | Eligibility/outcome hooks (**CJ-28 Open**) |
| **Pricing / Discount Hooks** | Required (boundary) | Links to CM-11 only — **no** second editable discount-exception %/₹ UI (**PRC-020**; CJ-C2 “Discount limits” = link-only) |
| **Attribute Schema Hooks** | Soft / Assumed | Blueprint-assumed field set (**CJ-06**); values in CM-02 |
| **Barcode Format Metadata** | Soft / Assumed | Field-set / format hooks with CM-06 (**CJ-10**) |
| **Location Model Settings** | Soft | Type/rules hooks; masters + Blueprint Store/WH screens remain **CM-01** |
| **User & Role Management (container)** | Simulate | Demo personas / role assignment / location grants — not production auth |
| **Audit History / Policy** | Required (viewer + basic policy) | View **significant config/access** events (CJ-C3 §10); not SIEM; retention **Open (CJ-40)** |
| **SoD Mode Setting** | Soft / Assumed | Configurable mode switch; preferred mode **Open (CJ-42)** |
| **Store / Warehouse Management screens** | **Out of CM-16 Scope A** | Remapped to **CM-01** (Blueprint M16 observation only) |
| **Full RBAC container** | Out of A / **Scope B** | Real users against CJ-C3 |
| **Demo Reset** | **Out of CM-16 commercial** | Blueprint / prototype utility only — label honestly if exposed in admin chrome |
| **IdP / SSO / IAM suite** | Out | Forbidden invention |
| **Precious-metal settings** | Out | Forbidden |

---

## 6. User Workflows

### WF-CM16-01 Maintain essential organisation / business settings

```
Authorised configurator (BR-02 G; sensitive changes may require BR-01 A per CJ-C3)
→ Open Organisation Settings (essential) / Business Settings
→ View / edit org-level switches needed for demo or customer config
→ Maintain Assumed payment-mode catalogue: cash, card, UPI, bank, other
→ Forbid / reject old-gold or scrap-exchange modes (do not invent modes beyond Assumed set)
→ Do NOT treat payment modes as Bank/Cash Account Masters (separate catalogue — WF-CM16-11; Scope B)
→ Soft-home CJ-22 count frequency / variance tolerance as labelled hooks only (Open — no invented law)
→ Do NOT edit day-to-day Store / Warehouse / location masters here (Blueprint M16 Store/WH → CM-01)
→ Record attributable audit for material config changes
→ Label Assumed / Provisional values honestly where Register Open
```

Maps to Blueprint **M16** Organisation Settings / Business Settings (Store/Warehouse Management remapped to **CM-01**).

### WF-CM16-11 Maintain Bank/Cash Account Master catalogue **[Scope B]**

```
Authorised configurator (BR-02 G; sensitive create/deactivate may require BR-01 A per CJ-C3)
→ Open Bank/Cash Account Masters (commercial configuration surface — not Scope A mandatory)
→ Create / update cash account or bank account master:
     unique identity · display name · kind (cash | bank) · Active/Inactive
     optional default-per-kind · optional linked location (cash tills) · optional bank label / masked reference
→ Enforce cutover readiness gate **[Assumed]** under **CFG-029**: at least one Active cash master and one Active bank master before commercial multi-account cutover is claimed complete (IAS owns OB checklist / reliability labelling)
→ Deactivate (do not hard-delete) masters that have commercial IAS posting / OB history
→ Reject inventing payment modes inside this catalogue; modes remain CFG-026
→ Do NOT enter or edit IAS balances, Cash Book, Bank Book, or OB journals here (IAS)
→ Do NOT claim bank reconciliation (DEC-NEW-08 Open)
→ Record attributable audit for material catalogue changes
```

Maps to commercial multi-account cash/bank books (**DEC-NEW-08a Option A**). Scope A prototype continues without this workflow.

### WF-CM16-02 Configure tax

```
BR-02 (G); BR-01 A for sensitive tax policy changes as required
→ Open Tax Configuration
→ Maintain tax types / rates / applicability for imitation jewellery
→ Reject / forbid precious-jewellery hardcoded specials (CJ-24 Open — demo configurable only)
→ Expose rates for CM-10 / related consumers
→ Audit who changed rates and when
```

### WF-CM16-03 Maintain document numbering

```
BR-02 G
→ Open Document Numbering
→ Define / adjust series conventions for document types in use
→ Consuming modules obtain next number from series — CM-16 does not create the business document
→ Audit material series changes
```

### WF-CM16-04 Maintain reason codes

```
BR-02 G
→ Open Reason Code lists (stock adjustment focus for Scope A)
→ Maintain controlled list (Assumed demo labels while CJ-19 Open)
→ CM-08 requires a code from this list on adjustments — CM-16 does not post adjustments
→ Do not treat Assumed demo list as closed commercial law
```

### WF-CM16-05 Maintain approval threshold settings (non-discount storage + discount links)

```
BR-02 G; BR-01 A for sensitive threshold / SoD policy changes (CJ-C3)
→ Open Approval Threshold Settings
→ Store labelled demo gates for **non-discount** objects only: PO, adjustment, return/refund, expense
→ Discount-exception / discount-limit **numerics** remain editable in **CM-11** only
→ CM-16 shows **hooks/links only** to CM-11 for discount exceptions — **no** second editable %/₹ UI (PRC-020; CJ-C2 “Discount limits” = link-only)
→ Non-discount numeric values labelled demo / Assumed while CJ-14 / CJ-20 / CJ-41 Open (CJ-25 Open for discount authority — values stay CM-11)
→ CM-15 may present alert rules but must not become alternate threshold ledger
→ Do NOT invent final CJ ₹/% policy
```

### WF-CM16-06 Maintain return policy settings

```
BR-02 G
→ Open Return Policy settings
→ Maintain eligibility / outcome option hooks consumed by CM-10
→ Window / conditions remain Open (CJ-28) — soft Assumed demo only
→ CM-10 owns return documents and inspection outcomes
```

### WF-CM16-07 Maintain schema / barcode format hooks

```
BR-02 G
→ Open Attribute Schema hooks → define which imitation fields exist / required (CJ-06 Assumed)
→ Open Barcode / Label format metadata → allowed field sets with CM-06 (CJ-10 Assumed; no HUID/purity)
→ CM-02 maintains values; CM-06 prints — CM-16 does not create stock by configuring formats
```

### WF-CM16-08 Assign users / roles (container) — Scope A simulate

```
BR-02 G; privileged role grants require BR-01 A (SoD-05 / CJ-47 Assumed)
→ Open User / Role Management
→ Assign demo personas / roles from CJ-C3 BR-01–BR-09 set (staffing Open CJ-38)
→ Assign location scope grants (locations defined in CM-01)
→ Simulate permission views — do NOT claim production-grade authentication or security
→ Audit role grants / changes
```

### WF-CM16-09 View audit history / maintain audit policy

```
BR-02 G (policy); BR-09 V (audit history); BR-01 oversight as needed
→ Open Audit History viewer for **significant configuration and access events** (CJ-C3 §10 — e.g. identity/access grants, configuration changes)
→ Maintain policy: which of those action classes must write history
→ Scope A viewer is demo-adequate attributable history — **not** a SIEM / security-operations product
→ Retention depth remains Open (CJ-40)
```

### WF-CM16-10 Demo reset (prototype utility — honesty label)

```
Prototype operator (Blueprint Scenario G)
→ If reset control appears in admin chrome, label it as **demo / prototype reset**
→ Confirmation before reset; restore known initial demo state
→ NOT a commercial ERP configuration feature — out of Scope B CM-16 product claim
```

Maps to Blueprint Scenario G — **excluded** from commercial CM-16 acceptance.

---

## 7. Business Rules

| ID | Rule | Evidence |
|----|------|----------|
| **CFG-001** | CM-16 owns the **configuration and governance foundation** catalogue in CJ-C2 (tax, numbering, reasons, **non-discount** threshold *settings*, discount **hooks/links**, payment-mode catalogue, return-policy hooks, schema hooks, barcode metadata, location-model settings, business settings, audit policy, users/roles container). CJ-C2 “Discount limits” = link-only here (**CFG-009**). | **[Confirmed]** CJ-C2 |
| **CFG-002** | CM-16 does **not** own day-to-day location masters (**CM-01**, incl. Blueprint M16 Store/Warehouse screens remapped), product values (**CM-02**), price / discount-exception **numerics** (**CM-11**), or operational document posting. | **[Confirmed]** |
| **CFG-003** | **CJ-C3** owns permission semantics and matrices; CM-16 is the **assignment / container** surface only — do not redefine BR matrices here. | **[Confirmed]** |
| **CFG-004** | Scope A = **Partial / Simulate** essential config + demo roles; Scope B = full configuration management & RBAC container. | **[Confirmed]** Scope Matrix |
| **CFG-005** | Tax is configurable for imitation jewellery; **never** hardcode precious-jewellery specials (**CJ-24 Open**). Tax collected is **not** revenue (CJ-C1). | **[Confirmed]** / **[Open]** |
| **CFG-006** | Document numbering series are configuration; consuming modules own documents. | **[Confirmed]** |
| **CFG-007** | Reason codes for adjustments are controlled lists; lasting ownership CM-16; execution CM-08 (**CJ-19 Open** — Assumed demo labels). | **[Confirmed]** / **[Open]** |
| **CFG-008** | **Non-discount** approval threshold **settings** (PO, adjustment, return/refund, expense, and related non-discount gates) are **stored** in CM-16 as labelled demo gates; numeric production law remains **Open** (**CJ-14 / CJ-20 / CJ-41** etc.). Demo values labelled — not closed as CJ law. **Discount-exception numerics are out of this stored set** (see **CFG-009**). | **[Open]** / **[Assumed]** |
| **CFG-009** | **Discount-exception SSoT with CM-11:** editable discount-limit / discount-exception / band **numerics** (%/₹) live in **CM-11** only; CM-16 holds **hooks/links only** — **no** second conflicting editable %/₹ UI in Scope A (**PRC-020**). CJ-C2 catalogue “Discount limits” is satisfied by this link-only posture (values stay CM-11; **CJ-25** remains Open). | **[Confirmed]** CJ-SPEC-CM-11 |
| **CFG-010** | CM-15 owns alert **presentation**; CM-16 owns **non-discount** threshold *setting storage* (plus discount hooks/links) — CM-15 must not become alternate config ledger. | **[Confirmed]** CJ-SPEC-CM-15 intent |
| **CFG-011** | Return policy **options** configured here; return **documents** owned by CM-10; eligibility window **Open (CJ-28)**. | **[Confirmed]** / **[Open]** |
| **CFG-012** | Attribute **schema** hooks here; attribute **values** in CM-02 (**CJ-06 Assumed**). | **[Confirmed]** / **[Assumed]** |
| **CFG-013** | Barcode / label **format metadata** co-owned with CM-06; print ≠ stock; no HUID/purity (**CJ-10 Assumed**). | **[Confirmed]** / **[Assumed]** |
| **CFG-014** | Location **model settings** here; location **masters** (and Blueprint M16 Store/Warehouse Management screens) in **CM-01** — not CM-16 Scope A CRUD. | **[Confirmed]** |
| **CFG-015** | Scope A roles are **simulated**; do not claim production-grade authentication or security. | **[Confirmed]** Blueprint / CJ-C3 |
| **CFG-016** | Privileged role grants require Owner approval intent (**SoD-05**; **CJ-47 Assumed Yes** — not closed). | **[Confirmed]** / **[Assumed]** |
| **CFG-017** | BR-02 configures policies; BR-02 is **not** the default approver of stock write-offs or refunds. | **[Confirmed]** CJ-C3 BR-02 boundary |
| **CFG-018** | SoD mode is a **conscious configuration** (Strict / Standard / Relaxed); preferred CJ mode **Open (CJ-39 / CJ-42)**. | **[Open]** |
| **CFG-019** | Scope A Audit History viewer covers **significant configuration and access events** per **CJ-C3 §10** (who/when/summary); retention **Open (CJ-40)** — **not** a SIEM / security-operations product. | **[Confirmed]** / **[Open]** |
| **CFG-020** | **Demo reset** is a Blueprint / Scope A prototype concern — **not** a commercial ERP feature and not a CM-16 Scope B acceptance object. | **[Confirmed]** CJ-C2 |
| **CFG-021** | No IdP/SSO/full IAM suite, precious-metal settings, payroll/HR, or full GL invented as CM-16 product law. | **[Confirmed]** |
| **CFG-022** | Costing-method **selection setting** may appear under Business Settings; Scope A label follows **CJ-31 Assumed FIFO** — not closed finance confirmation. | **[Assumed]** / **[Open]** until closed |
| **CFG-023** | Low-stock / reorder numeric thresholds may be stored as config hooks when present; law remains **Open (CJ-09)** — soft/labelled only. | **[Open]** |
| **CFG-024** | Cross-store transfer approval thresholds remain **Open (CJ-45)** — store hooks Assumed; do not invent closure. | **[Open]** |
| **CFG-025** | Organisation Administrator default stock/finance Execute rights remain **Assumed No (CJ-48)** — not closed by invention. | **[Assumed]** |
| **CFG-026** | **Payment-mode settings** (Business Settings / named payment-mode config area): Scope A Assumed allowed set = **cash, card, UPI, bank, other**. **Old-gold / scrap exchange** modes are **forbidden**. Do **not** invent modes beyond this Assumed set. Catalogue is handed to **CM-10** / **CM-12** (satisfies CM-12 **OF-014** Assumed hook); CM-16 does not execute tenders/payments. **Payment modes are not Bank/Cash Account Masters** (see **CFG-028**). | **[Assumed]** |
| **CFG-027** | **CJ-22** count frequency / variance tolerance has a **soft home** under Business Settings and/or non-discount threshold hooks — labelled demo only; **do not invent** final tolerance/frequency law (**CJ-22 Open**). | **[Open]** |
| **CFG-028** | **Bank/Cash Account Master catalogue** (**Scope B**; **DEC-NEW-08a Option A**): CM-16 owns the durable catalogue of organisation **cash accounts** and **bank accounts**. Commercial product must support **multiple** Active cash accounts and **multiple** Active bank accounts. Catalogue identity fields are business-level (unique identity, display name, kind cash\|bank, Active/Inactive, optional default-per-kind, optional location link for cash, optional bank label / masked reference). **IAS** owns balances, postings, Cash Book, Bank Book, and opening-balance journals that **reference** these masters. CM-10/CM-12 commercial settlement that moves cash/bank money must identify the applicable Active master (in addition to payment **mode**). Masters must not be hard-deleted when commercial IAS history exists — deactivate instead. **Scope A** does **not** require this catalogue; prototype may continue **pooled** Cash / Bank GL posture. Bank reconciliation remains **out** while **DEC-NEW-08 Open**. How control GL accounts relate to masters is an **engineering** question — not specified here. | **[Confirmed]** / **[Scope B]** |
| **CFG-029** | **Migration / cutover safeguard (commercial):** When moving from pooled Cash/Bank GL to multi-master commercial books, historical pooled bank (and cash) control balances must be attributed to a **designated** Active master (or an explicit Unallocated/cutover master **[Assumed]** pattern) via IAS opening-balance / cutover process — **no silent split** across invented masters. CM-16 must expose the designated default masters for that cutover and satisfy the Assumed readiness gate (at least one Active cash and one Active bank master) before multi-account cutover is claimed complete; IAS owns the balanced OB journals and reliability gating. Does **not** close **DEC-NEW-29** cutover method detail. | **[Confirmed]** / **[Scope B]** |

---

## 8. Permissions Hooks (CJ-C3)

CM-16 **does not redefine** CJ-C3. Hooks below summarise consumption of the approved matrix.

### 8.1 Module ownership (from CJ-C3)

| Aspect | Role |
|--------|------|
| Primary configurator | **BR-02** Organisation Administrator (Ops / **G**) |
| Sensitive config / privileged role grants | **BR-01** Organisation Owner (**A** / G\* within policy) |
| Operations Manager | **BR-03** View (typically) |
| Store / Inventory / Procurement / Sales / Finance | None or View-self as matrix allows — **not** org config by default |
| Auditor | **BR-09** **V** (audit history) — no Configure of operational/config masters |

### 8.2 CM-16 matrix intent (CJ-C3) **[Confirmed]**

| Role | Intent |
|------|--------|
| BR-01 | V, A, G\* (sensitive) |
| BR-02 | Ops, G |
| BR-03 | V |
| BR-04–BR-08 | None / V self as granted |
| BR-09 | V (audit history) |

\* = within configured policy — not unlimited.

### 8.3 Approval objects owned as *settings* here

| Object | Setting storage | Approver semantics |
|--------|-----------------|--------------------|
| Role / permission grant | CM-16 container | BR-01 for privileged roles |
| Sensitive tax / numbering / SoD policy change | CM-16 | BR-01 |
| Operational approvals (PO, adjust, refund, expense — **non-discount**) | Threshold **settings** stored in CM-16 | Approvers per CJ-C3 §7 — **not** executed inside CM-16 |
| Discount-exception approvals | **Hooks/links** to CM-11 numerics only (**CFG-009** / **PRC-020**) | Approvers per CJ-C3 §7 — values edited in CM-11 |
| Bank/Cash Account Master create / deactivate (Scope B) | CM-16 catalogue | BR-02 G; BR-01 for sensitive deactivate/default changes as policy |

Non-discount numeric thresholds remain **Open** (§7.3 CJ-C3 / Register). Discount-exception numerics stay in CM-11 (**CJ-25** Open).

### 8.4 SoD relevant to CM-16

| Control | Note |
|---------|------|
| **SoD-05** | Admin should not be sole reviewer of own privileged role grants; Owner approval required |
| **SoD mode setting** | Configurable; CJ preferred mode **Open (CJ-42)** |
| Dual-hat staffing | **Open (CJ-38 / CJ-39)** — follow planned matrix; small-store dual-hat likely |

---

## 9. Data / Ownership Notes (business-level)

1. **Single config foundation:** Consuming modules read CM-16 settings; they must not invent shadow tax, numbering, reason, payment-mode, or (non-discount) threshold masters.  
2. **CM-11 exception:** Discount-limit / discount-exception **numerics** are edited in CM-11; CM-16 stores **hooks/links** only (**CFG-009** / **PRC-020**); CJ-C2 “Discount limits” = link-only here.  
3. **CM-15 exception:** Alert **rules presentation** in CM-15; non-discount numeric/policy threshold **storage** in CM-16 (**CFG-010**).  
4. **CM-01 exception:** Location **masters** (incl. Blueprint Store/WH) in CM-01; model **settings** in CM-16.  
5. **Payment modes:** Assumed catalogue owned in CM-16 Business Settings (**CFG-026**); tender/payment execution in CM-10/CM-12. Modes ≠ Bank/Cash Account Masters.  
6. **Bank/Cash Account Masters (Scope B):** Catalogue owned in CM-16 (**CFG-028** / **DEC-NEW-08a A**); balances and books in IAS; commercial settlement selection in CM-10/CM-12; migration safeguards **CFG-029**. Not a Scope A mandatory surface.  
7. **Demo vs commercial:** Seeded demo tax, reasons, non-discount thresholds, payment modes, personas are **[Provisional]** / **[Assumed]** demonstration configuration — not verified CJ production policy.  
8. **No technical persistence design** in this SPEC — ownership is business-level only; control-account vs master linkage mechanism is engineering.

---

## 10. Reports / Surfaces

| Surface | Scope A | Notes |
|---------|---------|-------|
| Organisation Settings | Required (essential) | Essential org switches |
| Tax Configuration | Required | Demo tax |
| Document Numbering | Required | Series maintenance |
| Business Settings | Required | Org switches / costing label / Assumed payment modes / soft CJ-22 hooks |
| Bank/Cash Account Masters | **Scope B Required** / Out of Scope A | Commercial multi-account catalogue (**CFG-028**); not bank recon |
| Reason Codes | Required | Controlled lists |
| Approval Threshold Settings | Soft | Labelled **non-discount** demo gates + CM-11 discount **hooks/links only** |
| Return Policy Settings | Soft | Assumed demo |
| Attribute Schema / Barcode Format hooks | Soft | Assumed |
| Location Model Settings | Soft | Hooks only — Store/WH masters in CM-01 |
| User & Role Management | Simulate | Demo personas |
| Audit History | Required | Significant config/access events (CJ-C3 §10); not SIEM; retention Open |
| Store / Warehouse Management | **Out** (→ CM-01) | Blueprint M16 remapped — not CM-16 Scope A |
| Demo Reset control | Prototype only | Honesty label; not commercial feature |
| Full multi-customer config packs | **Scope B** | Beyond Partial/Simulate |

CM-16 is not a management-reporting engine (that remains CM-14 / CM-13).

---

## 11. Cross-Module Handoffs

| Direction | Handoff |
|-----------|---------|
| **CM-16 → CM-01** | Location-model settings / numbering hooks; user–location assignment container; Store/WH day-to-day remains CM-01 |
| **CM-16 → CM-02** | Attribute schema hooks (mandatory/optional fields) |
| **CM-16 ↔ CM-06** | Barcode / label format metadata; CM-06 prints |
| **CM-16 → CM-04 / CM-05** | Tax display/application rules; numbering; **PO** approval threshold settings |
| **CM-16 → CM-08** | Reason codes; adjustment/count **non-discount** threshold settings; soft CJ-22 variance hooks; SoD mode setting |
| **CM-16 → CM-10** | Tax rates; return-policy options; return/refund threshold settings; **payment-mode catalogue**; **Scope B Bank/Cash Account Master** for commercial tender settlement account selection; discount Appr via **CM-11 link** (not CM-16 %/₹ edit) |
| **CM-16 ↔ CM-11** | Pricing/discount **hooks/links only**; discount-exception numerics editable in CM-11 only (**PRC-020**) |
| **CM-16 → CM-12** | Tax/numbering/**non-discount** threshold/SoD hooks; **payment-mode catalogue** (**OF-014**) for expenses/refunds/receipts; **Scope B Bank/Cash Account Master** for commercial cash/bank settlement account selection |
| **CM-16 → IAS** | **Bank/Cash Account Master catalogue** (Scope B); IAS owns balances / Cash Book / Bank Book / OB journals referencing masters; period/numbering hooks per IAS deltas |
| **CM-16 → CM-13 / CM-14** | Tax labelling / config honesty; costing-method label Assumed |
| **CM-16 → CM-15** | Non-discount threshold *setting storage* (+ discount hooks); CM-15 presents rules/instances |
| **CM-16 ↔ CJ-C3** | Role assignment container vs permission semantics; audit classes §10 |

**Approved adjacent SPEC bodies are not amended** by this draft; handoffs above formalise what those SPECs already Assumed.

---

## 12. Transaction Integrity (where CM-16 changes are “transactions”)

Config changes are not stock/cash posts, but material administration actions still respect CJ-C1 §9 spirit:

| Element | CM-16 expectation |
|---------|-------------------|
| Preconditions | Authorised BR-02/BR-01; valid setting domain |
| Permissions | G / A per CJ-C3 CM-16 matrix |
| Validations | Reject precious-metal settings; reject second discount-exception %/₹ master conflicting with CM-11; reject old-gold payment modes / modes outside Assumed set; reject unlabelled “final law” while Open |
| State | Settings become effective for consumers after save/publish narrative **[Assumed]** Scope A immediacy |
| Affected records | Config records + audit entry |
| Inventory / financial impact | **None** directly |
| Audit | Who/when/what changed (before/after or summary) |
| Reversal | Governed correction of settings with audit — not silent overwrite of history |

Operational business documents remain owned by other modules.

---

## 13. Acceptance Criteria

### Scope A

1. Essential **Organisation Settings**, **Tax**, **Numbering**, **Business Settings**, **Reason Codes**, and **Audit History** surfaces exist for demo integrity (**CFG-001**, **CFG-005–007**, **CFG-019**).  
2. Demo **roles / personas** can be simulated via the users/roles container without claiming production security (**CFG-015**).  
3. **Non-discount** approval threshold **settings** (PO, adjustment, return/refund, expense) can be stored and labelled as demo while Opens remain Open (**CFG-008**).  
4. **CM-11 hooks/links only** for discount-exception / discount-limit **numerics** — no second conflicting editable %/₹ UI in CM-16 (**CFG-009** / **PRC-020**).  
5. Tax setup is configurable and does **not** hardcode precious 3% specials (**CFG-005**).  
6. Reason codes used by CM-08 come from the controlled CM-16 list (Assumed demo labels OK) (**CFG-007**).  
7. Location masters (incl. Blueprint Store/WH) are **not** redefined here; model settings/hooks only (**CFG-014**).  
8. Attribute schema / barcode format appear as **hooks** with honesty vs CM-02 / CM-06 (**CFG-012**, **CFG-013**).  
9. Significant **config and access** changes are attributable in the Audit History viewer — not SIEM (**CFG-019**).  
10. Privileged grants follow Owner-approval intent (**CFG-016**).  
11. **Demo reset**, if visible, is labelled as prototype utility and is **not** claimed as commercial CM-16 Scope B (**CFG-020**).  
12. No IdP/SSO/IAM suite, SIEM, or precious-metal settings invented (**CFG-021**).  
13. Assumed **payment-mode** catalogue (cash/card/UPI/bank/other; forbid old-gold) is maintainable under Business Settings and consumable by CM-10/CM-12 (**CFG-026** / **OF-014**).  
14. Open clarifications remain Open — Assumed/Provisional labels only (**§16**); soft CJ-22 home does not close **CJ-22** (**CFG-027**).  
15. **Bank/Cash Account Master catalogue is not required for Scope A acceptance** — prototype may retain pooled Cash/Bank GL posture (**CFG-028** Scope A exclusion).

### Scope B

16. Full configuration management across the CJ-C2 catalogue for multi-customer readiness.  
17. RBAC container with real user/role assignment against CJ-C3 (auth solution design still out of this business SPEC).  
18. Confirmed closures consumed after **CJ-19 / CJ-24 / CJ-28 / CJ-14 / CJ-20 / CJ-22 / CJ-25 / CJ-41 / CJ-39 / CJ-42 / CJ-40 / CJ-38** (and related) without inventing them here.  
19. Deeper schema / format / threshold / payment-mode packs as customer config.  
20. **Bank/Cash Account Master catalogue** is maintainable with **multiple** Active cash accounts and **multiple** Active bank accounts; modes remain separate; balances are not stored in CM-16 (**CFG-028** / **DEC-NEW-08a A**).  
21. Commercial cutover from pooled Cash/Bank uses designated default masters and IAS OB — no silent multi-master split (**CFG-029**).  
22. Bank reconciliation is **not** accepted as part of this catalogue capability while **DEC-NEW-08** remains Open.  
23. Masters with commercial IAS posting / OB history are **deactivated**, not hard-deleted (**CFG-028** / WF-CM16-11).

**Testing note:** This specification does **not** claim any workflow was tested. Acceptance evidence belongs to a later Antigravity QA pass only after Product Owner Approval and Implementation Planned.

---

## 14. Dependencies

| Dependency | Nature |
|------------|--------|
| **CJ-C3** | Permission semantics; CM-16 matrix; SoD; audit classes |
| **CM-01** | Location masters for assignment and model settings coordination |
| **CM-02** | Consumes attribute schema hooks; owns values |
| **CM-06** | Consumes format metadata; owns print execution |
| **CM-08 / CM-10 / CM-11 / CM-12 / CM-15** | Consume settings / hooks; must not fork config ledgers |
| **IAS** | Consumes Bank/Cash Account Master catalogue (Scope B); owns balances / books / OB |
| **Clarification Register / CJ-C3 appendix** | Constrains numeric/policy depth while Open |
| **DEC-NEW-08** | Bank reconciliation stance remains Open — not closed by CFG-028 |

CM-16 is foundational for all modules (CJ-C2 dependency map).

---

## 15. Out of Scope Recap (non-exhaustive)

- Production authentication / SSO / MFA product packaging  
- Full IAM / directory suite  
- SIEM / legal-hold platform  
- Demo reset as commercial feature  
- Precious-metal / hallmark configuration  
- Rewriting CJ-C3 matrices  
- Editing CM-11 discount-exception / discount-limit numerics inside CM-16  
- Owning CM-15 notification centre  
- Day-to-day CM-01 location / Store / Warehouse CRUD as CM-16 primary job  
- Inventing payment modes beyond Assumed set or allowing old-gold exchange  
- Treating payment modes as Bank/Cash Account Masters  
- Owning cash/bank **balances**, Cash Book, Bank Book, or OB journals (IAS)  
- Bank reconciliation suite while **DEC-NEW-08 Open**  
- Requiring Bank/Cash Account Master catalogue for **Scope A** acceptance  
- Closing Open clarifications

---

## 16. Clarifications (implementation impact)

Do **not** treat Assumed rows as Open, and do **not** close any Register / appendix item in this specification.

### 16.1 Open (Register status: Open — or programme / CJ-C3 appendix impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-09** | Low-stock / reorder rules? | Whether/how low-stock threshold settings are stored | Soft/labelled hooks if present; no final reorder law |
| **CJ-14** | PO approval thresholds and approvers? | PO gate numbers / routing depth | Store labelled demo thresholds; approvers per CJ-C3 — related **CJ-41** still Open |
| **CJ-19** | Stock adjustment reason list? | Production reason catalogue | Controlled **demo** reasons Assumed labels; not closed law |
| **CJ-20** | Adjustment / count approval thresholds? | Dual-control gates | Soft/demo thresholds; no invented %/₹ law — related **CJ-41** |
| **CJ-22** | Count frequency and variance tolerance? | Tolerance settings depth | Soft home under Business Settings / non-discount threshold hooks; labelled demo only — **no** invented tolerance law (**CFG-027**) |
| **CJ-24** | Applicable tax treatment for imitation jewellery? | Tax setup content | Configurable **demo** tax; **not** precious 3% special |
| **CJ-25** | Discount limits and approval authority? | Threshold hooks vs CM-11 values | CM-11 owns editable numerics; CM-16 **hooks/links only** (PRC-020; CJ-C2 “Discount limits” = link-only) — related **CJ-41** |
| **CJ-28** | Return eligibility window and conditions? | Return policy settings content | Soft Assumed demo window/conditions |
| **CJ-38** | Which commercial roles does CJ staff today? | Which personas to emphasise | Follow CJ-C3 planned matrix |
| **CJ-39** | Separation-of-duties constraints? | Dual-hat / self-approval behaviour | Prefer separation; small-store dual-hat likely — related **CJ-42** |
| **CJ-40** | Audit retention expectations? | How long history kept | Basic attributable history; no SIEM |
| **CJ-41** *(CJ-C3 appendix)* | Default approval threshold values? | All numeric gates | Illustrative **demo only** |
| **CJ-42** *(CJ-C3 appendix)* | Preferred SoD mode for CJ go-live? | Default SoD mode setting | Do not hard-code Strict/Standard/Relaxed as final law |
| **CJ-45** *(CJ-C3 appendix)* | Cross-store transfer approval / value? | Transfer threshold hooks | Soft/demo; no invented closure |
| **CJ-43 / CJ-44 / CJ-46** *(related)* | Ops Mgr staffing; cash-drawer split; Store Manager propose vs edit | Role container emphasis / adjacent policy | Do not invent closures; follow CJ-C3 defaults |

### 16.2 Assumed (Register status: Assumed — or programme Assumed contracts)

| ID / topic | Question | Impact if unresolved | Safe Scope A behaviour |
|------------|----------|----------------------|------------------------|
| **CJ-06** | Confirmed product attribute set? | Schema hooks content | Blueprint attribute list Assumed |
| **CJ-10** | Label content and barcode format standards? | Format metadata | Name, SKU, barcode, selling price; no HUID/purity |
| **CJ-12** | Reprint controls? | May affect future format governance with CM-06 | History in demo; commercial governance later |
| **CJ-31** | Inventory costing method? | Business Settings costing label | **FIFO** Assumed labelled — not finance confirmation |
| **CJ-47** *(CJ-C3 appendix)* | Privileged role grant always need Owner approval? | Grant workflow | Default **Yes** Assumed |
| **CJ-48** *(CJ-C3 appendix)* | Admin default stock/finance Execute? | BR-02 boundary | Default **No** Assumed |
| CM-11 PRC-020 | Who edits discount limits? | Duplicate masters | Numerics in CM-11; hooks/links in CM-16 (CJ-C2 “Discount limits” satisfied by link-only) |
| CM-15 storage split | Who stores thresholds vs presents rules? | Double ledger | CM-16 stores **non-discount** gates (+ discount links); CM-15 presents |
| CM-12 OF-014 | Where do payment modes live? | Modes unset / old-gold creep | CM-16 Assumed catalogue (cash/card/UPI/bank/other; forbid old-gold); CM-10/CM-12 consume (**CFG-026**) |
| Demo personas | Enough for Partial/Simulate? | Fake security claims | Simulate selectable personas; no production auth claim |
| Demo reset | Is reset commercial? | Scope creep | Prototype only — honesty label |

**Additional Assumed / Provisional Scope A contracts (not Register closures):**

| Topic | Safe Scope A behaviour |
|-------|------------------------|
| Numbering series content | Demo series conventions Assumed |
| Publish vs immediate settings | Scope A settings effective on save Assumed |
| Audit viewer depth | Significant config/access events (CJ-C3 §10) Assumed; not SIEM |
| Location model depth | Soft hooks; CM-01 seed structure remains authority for masters (Blueprint Store/WH → CM-01) |
| Payment-mode set | cash, card, UPI, bank, other only; old-gold forbidden (**CFG-026**) |
| Bank/Cash Account Masters vs modes | Separate catalogues; CFG-028 ≠ CFG-026 |
| Bank/Cash optional master fields | default-per-kind / location link / masked bank label = **[Assumed]** commercial hygiene (not closed DEC-NEW-29) |
| Cutover Unallocated/cutover master pattern | **[Assumed]** under CFG-029; does not close DEC-NEW-29 |

### 16.3 Programme decisions (not Clarification Register CJ-*)

| ID | Question | Status | Safe behaviour / propagation |
|----|----------|--------|------------------------------|
| **DEC-NEW-08a** | Who owns cash/bank **account master** catalogue? | **Resolved — Option A (CM-16)** (8 Dec 2026) | CM-16 owns catalogue (**CFG-028**); IAS owns balances; modes ≠ masters; Scope B multi-account; Scope A pooled; bank recon stays **DEC-NEW-08 Open** |
| **DEC-NEW-08** | Bank reconciliation in initial IAS? | **Open** | Not part of Bank/Cash Account Master; out of claim while Open |

No CJ-* Register rows are closed by this amendment.

---

## 17. Assumptions

| Item | Class |
|------|-------|
| CM-16 is foundational configuration/governance for all modules | **[Confirmed]** CJ-C2 |
| Scope A Partial/Simulate; Scope B full config + RBAC container | **[Confirmed]** Scope Matrix |
| CJ-C3 owns permission semantics; CM-16 is container/assignment | **[Confirmed]** |
| Demo reset ≠ commercial ERP feature | **[Confirmed]** CJ-C2 |
| Tax / thresholds / reasons / returns / SoD / retention / staffing often Open | **[Open]** (§16.1) |
| FIFO costing label | **[Assumed]** CJ-31 |
| Attribute / barcode format lists | **[Assumed]** CJ-06 / CJ-10 |
| CM-11 owns discount-exception numerics; CM-16 hooks/links only (CJ-C2 “Discount limits” = link-only) | **[Confirmed]** PRC-020 |
| Payment modes Assumed set for CM-10/CM-12 (OF-014); no old-gold | **[Assumed]** CFG-026 |
| Bank/Cash Account Master catalogue owned by CM-16 (Scope B); balances IAS; modes ≠ masters; Scope A pooled | **[Confirmed]** DEC-NEW-08a Option A / CFG-028 |
| Audit viewer = significant config/access (CJ-C3 §10), not SIEM | **[Confirmed]** |
| Blueprint M16 Store/WH remapped to CM-01 | **[Confirmed]** CJ-C2 / CM-01 |
| No IdP/SSO/IAM/SIEM/precious-metal product claims | **[Confirmed]** |
| Product Owner Approved — Scope A Implementation Planned (not Accepted) | **[Confirmed]** programme status |

---

## 18. Engineering Coordination (non-directive)

- Persist CM-16 **configuration settings**, tax setup, numbering series, reason lists, **non-discount** threshold settings, discount **hooks/links**, Assumed payment-mode catalogue, **Scope B Bank/Cash Account Master catalogue** (when commercial multi-account is in scope), return-policy options, schema/format hooks, role-assignment records, and audit policy — never a second stock, sales, price-value, discount-numeric, cash/bank **balance**, or P&L ledger.  
- Honour **PRC-020** / **CFG-009**: no second editable discount-exception %/₹ master.  
- Honour **CFG-026**: Assumed payment modes only; forbid old-gold; hand off to CM-10/CM-12; **do not conflate with CFG-028**.  
- Honour **CFG-028** / **CFG-029** for commercial Bank/Cash Account Masters; **do not** require masters for Scope A acceptance; do not invent bank reconciliation.  
- Honour **CM-15** split: non-discount storage (+ discount links) here, presentation there.  
- Simulate roles in Scope A; do not claim production auth.  
- Label Assumed/Open demo tax, reasons, non-discount thresholds, payment modes, and SoD mode honestly.  
- If demo reset appears, label as prototype utility — exclude from commercial CM-16 acceptance.  
- Surface Opens (§16.1) and Assumeds (§16.2) — do not hard-code final CJ tax/threshold/SoD/retention/variance law.  
- Technical design of how masters link to control GL accounts remains an **engineering** question.  
- CM-16 is **Product Owner Approved** (amended 8 Dec 2026 under DEC-NEW-08a); Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted). **Do not** implement Bank/Cash Account Master catalogue in Scope A unless separately authorised.

---

## 19. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-16 | **Product Owner Approved** (7 December 2026); **DEC-NEW-08a amendment** 8 December 2026 |
| Spec Reviewer review | Amendment review cycle — see formalisation pack reports |
| Ready for Product Owner Review? | Amendment under approved DEC-NEW-08a direction |
| Product Owner Approved? | **Yes** — base 7 December 2026; **DEC-NEW-08a Option A** 8 December 2026 |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | CJ-C2 config catalogue row aligned for Bank/Cash Account Masters (08a); no CJ-* Open closures |
| CJ-SPEC-CM-01–CM-15 bodies modified? | No — **follow-on:** CM-10/CM-12 commercial settlement consumer deltas tracked in S3 (not invented in this amendment) |
| IAS SPEC amended for 08a? | **Yes** (parallel) |
| Application code modified? | No |
| Bank/Cash Account Master (DEC-NEW-08a) | Formalisation pack **PO Approved** 8 Dec 2026; **AG Implementation Planned** |
| CM-16 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned**; 08a catalogue now **AG Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-16 — Administration & Configuration; 7 December 2026 (PO Approved) + **8 December 2026 DEC-NEW-08a amendment** |
| Modules covered | CM-16 |
| Documents referenced | Blueprint M16; CJ-C1/C2/C3; Scope Matrix; Clarification Register; CM-01/06/08/10/11/12/15; **CJ-SPEC-IAS**; **BOP-ACCOUNTING-PO-DECISIONS** (DEC-NEW-08a Option A; DEC-NEW-08 Open) |
| Self-review result | Base SPEC: Pass with notes (7 Dec). **08a amendment:** Initial Pass with notes → remediate → final **Pass** (see `BOP-DEC-NEW-08a-BANK-CASH-MASTER-FORMALISATION.md`) |
| Dependencies | CJ-C3; CM-01/02/06; CM-08/10/11/12/15; **IAS** (balances); DEC-NEW-08 Open for bank recon |
| Unresolved decisions | **Open:** CJ-09, CJ-14, CJ-19, CJ-20, CJ-22, CJ-24, CJ-25, CJ-28, CJ-38, CJ-39, CJ-40, **CJ-41**, **CJ-42**, **CJ-45** (+ CJ-43/44/46); **DEC-NEW-08** bank recon · **Assumed:** as §16.2 · **Resolved:** **DEC-NEW-08a Option A** (CM-16 catalogue; IAS balances; Scope B multi-account; Scope A pooled) |
| Acceptance criteria | §13 — Scope A criteria 1–15 (incl. catalogue exclusion); Scope B criteria 16–23 incl. **CFG-028** / **CFG-029** / deactivate-not-delete |
| Readiness status | **Product Owner Approved** (base 7 Dec 2026); **DEC-NEW-08a amendment pack PO Approved** 8 Dec 2026; Bank/Cash Account Master **AG Implementation Planned** |

### Notes
- Product Owner Approved 7 December 2026 (base).  
- **8 December 2026:** PO Approved **DEC-NEW-08a Option A** — formalised Bank/Cash Account Master catalogue ownership in this SPEC (**CFG-028**, **CFG-029**, WF-CM16-11, Scope B AC).  
- Scope A must **not** silently gain multi-bank catalogue implementation; pooled Cash/Bank GL posture retained for prototype.  
- Payment modes (**CFG-026**) remain separate from Bank/Cash Account Masters.  
- No application code. No technical design of GL-subledger linkage.

---

*End of CJ-SPEC-CM-16 — Administration & Configuration (Product Owner Approved — DEC-NEW-08a amendment 8 Dec 2026; Implementation Planned; not Accepted).*
