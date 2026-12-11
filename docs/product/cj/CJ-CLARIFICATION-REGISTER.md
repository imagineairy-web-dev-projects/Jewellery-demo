# CJ Clarification Register

**Product:** BOP — Back Office Portal  
**Document type:** Open assumptions and clarification register  
**Audience:** Product Owner, CJ stakeholders, delivery leads  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Product Owner Approval — living document after approval  

**Purpose:** Record unresolved business knowledge, prototype assumptions, and configuration items that must not be silently treated as confirmed CJ policy or universal product law.

**Related:** [CJ-C1](./CJ-C1-PRODUCT-DEFINITION.md) · [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) · [Scope Matrix](./CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) · Blueprint §16  

**Authority note:** This register does **not** govern Scope A or Scope B. Scope A is governed by the Master Prototype Blueprint; Scope B by CJ-C1/CJ-C2.

**Rules:**

1. Prototype may proceed on stated assumptions for demonstration only.  
2. Assumptions must not be presented to CJ as confirmed business policy.  
3. Production / commercial decisions require an answer or an explicit “defer with config default.”  
4. Distinguish **Core product questions** from **CJ configuration questions**.  
5. Do not modify locked Layer 0 documents to “resolve” items here.

---

## 1. Status Legend

| Status | Meaning |
|--------|---------|
| **Open** | No confirmed answer |
| **Assumed for prototype** | Safe for Scope A demo; not production-confirmed |
| **Answered** | Confirmed — record date and source |
| **Deferred** | Explicitly postponed; default noted |

| Type | Meaning |
|------|---------|
| **CJ Config** | Customer-specific setup for Calcutta Jewellers |
| **Core** | Affects reusable product behaviour |
| **Both** | Core capability with CJ-specific values |

---

## 2. Organisation and Locations

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-01 | Legal entity structure (one company vs multiple)? | CJ Config | One legal entity; multi-entity **not fully defined** in product | Confirm before any multi-entity design | Assumed for prototype |
| CJ-02 | Actual warehouses, stores and stockrooms? | CJ Config | 1 central WH + Park Street, Salt Lake, Gariahat, New Town (fictional demo) | Real location master | Assumed for prototype |
| CJ-03 | Can suppliers deliver directly to stores as well as warehouse? | Both | Allowed where appropriate | Confirm operating practice | Assumed for prototype |
| CJ-04 | Is franchise / multi-entity required for CJ? | CJ Config | No; multi-entity not fully defined | Confirm long-term | Open — default Out for CJ |
| CJ-04a | Is multi-tenant product packaging required for first commercial release? | Core | Not assumed / not fully defined | Confirm commercial packaging | Open |
| CJ-04b | Confirm mapping of customer/tenant vs legal entity vs organisation vs physical locations for CJ | Both | One customer (CJ), one legal entity, one organisation, many locations | Confirm vocabulary with CJ | Assumed for prototype |

---

## 3. Catalogue and Inventory Model

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-05 | When is individual-piece tracking required vs SKU quantity only? | Both | Optional; SKU quantity default | Policy per category/SKU | Open |
| CJ-06 | Confirmed product attribute set (material, plating, finish, etc.)? | CJ Config | Blueprint attribute list | Finalise mandatory vs optional fields | Assumed for prototype |
| CJ-07 | Category taxonomy used by CJ? | CJ Config | Illustrative categories (necklaces, earrings, …) | CJ taxonomy | Open |
| CJ-08 | Variant model (size/colour) depth? | Both | Simple variant field | Confirm complexity | Assumed for prototype |
| CJ-09 | Low-stock / reorder rules? | Both | Visibility of low stock; thresholds configurable | CJ thresholds | Open |

---

## 4. Barcode and Labelling

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-10 | Label content and barcode format standards? | CJ Config | Name, SKU, barcode, selling price; no HUID/purity | CJ template approval | Assumed for prototype |
| CJ-11 | SKU barcode only, or unit barcodes for some lines? | Both | Both supported; unit optional | Policy | Open |
| CJ-12 | Reprint controls and accountability? | Core | Allow reprint with history in demo | Commercial governance | Assumed for prototype |

---

## 5. Procurement and Receipt

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-13 | Are purchase requisitions used before POs? | CJ Config | Optional / not mandatory for demo | Confirm | Open |
| CJ-14 | PO approval thresholds and approvers? | CJ Config | Demonstration workflow | Real authority matrix | Open |
| CJ-15 | Landed cost components and allocation method? | Both | Configurable additional costs; explicit treatment | Finance policy | Assumed for prototype |
| CJ-16 | Partial receipt and over-receipt rules? | Both | Partial receipt supported; over-receipt policy TBD | Confirm tolerance | Open |
| CJ-17 | Correction procedure for completed GRNs? | Core | No silent edit; use adjustment/correction path | Standardise | Assumed for prototype |
| CJ-49 | What GRN cost-tolerance value applies, and what happens while it is unset? | Both | Do not invent a percentage or amount. CM-16 owns the setting. While unset, a PO-linked cost difference is not treated as silently routine | Confirm value and unset behaviour | Open |
| CJ-50 | Who is the Central Operations audience for informational GRN notifications? | CJ Config | Map to BR-03 Operations Manager oversight, with BR-01 View. CJ-C3 has no role named Central Operations | Confirm audience | Open |
| CJ-51 | When is location tracking required for a Non-Saleable Item? | Both | Record location on receipt; track quantity when the item is held; never make it sellable | Confirm operating practice | Open |

---

## 6. Stock Operations and Governance

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-18 | Transfer process (who dispatches / who receives)? | CJ Config | Dispatch then destination receipt | Role mapping | Assumed for prototype |
| CJ-19 | Stock adjustment reason list? | CJ Config | Controlled demo reasons | CJ reason codes | Open |
| CJ-20 | Adjustment / count approval thresholds? | CJ Config | Material changes need approval in demo narrative | Numeric thresholds | Open |
| CJ-21 | Damaged stock disposition paths? | Both | Damaged status; write-off/return paths shown simply | Full policy | Open |
| CJ-22 | Count frequency and variance tolerance? | CJ Config | Ad hoc counts in demo | Operating policy | Open |

---

## 7. Pricing, Tax and Discounts

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-23 | Pricing practice (fixed sell price, price lists, margin rules)? | Both | Product-level cost + selling price | Confirm | Assumed for prototype |
| CJ-24 | Applicable tax treatment for imitation jewellery? | Both | Configurable demo tax — **not** hardcoded precious 3% jewellery special | Legal/tax confirmation | Open |
| CJ-25 | Discount limits and approval authority? | CJ Config | Configurable demo limits | Real limits | Open |
| CJ-26 | Price change governance / history requirements? | Core | Show history in commercial; basic in demo | Confirm | Assumed for prototype |

---

## 8. Sales and Returns

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-27 | Credit / partial-payment sales allowed? | Both | Outstanding amount possible where not fully settled — confirm UX rules | Policy | Open |
| CJ-28 | Return eligibility window and conditions? | CJ Config | Return references original sale; inspection outcome required | CJ return policy | Open |
| CJ-29 | Return outcomes (restock Available / Hold / Damaged)? | Both | Outcome-driven; damaged not auto-available | Confirm | Assumed for prototype |
| CJ-30 | Estimates and held-sale expiry rules? | CJ Config | Supported in Blueprint; expiry TBD | Confirm | Open |

---

## 9. Operational Finance and Profitability

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-31 | Inventory costing method (FIFO vs other)? | Both | **FIFO** for prototype | Finance confirmation | Assumed for prototype |
| CJ-32 | How are head-office expenses allocated to stores? | CJ Config | Separately visible; allocation only if explicit basis shown | Confirm method or “no allocation” | Open |
| CJ-33 | Expense categories used by CJ? | CJ Config | Rent, salaries (ops), utilities, packaging, transport, marketing, maintenance, other | CJ chart of expense categories | Assumed for prototype |
| CJ-34 | Supplier payment terms and advance handling? | CJ Config | Basic payables / payments | Confirm | Open |
| CJ-35 | Customer credit limits? | CJ Config | Not enforced beyond outstanding view unless confirmed | Confirm | Open |
| CJ-36 | P&L tax presentation (gross vs net of tax)? | Both | **Net sales exclude tax collected**; sales returns reduce revenue; refunds are cash only (no second revenue cut) — per CJ-C1/CJ-C2 | Confirm with finance | Assumed for prototype |
| CJ-37 | External accounting system to feed later? | Core | Out of prototype; touchpoint planned | Identify system | Open |
| CJ-37a | Are wholesale bulk-ordering and trade-pricing capabilities required for CJ commercial release? | Both | **Not committed to Scope A**; directional only for Scope B until approved | Confirm need and timing | Open |

---

## 10. Roles, Approvals and Audit

| ID | Question | Type | Prototype assumption | Production need | Status |
|----|----------|------|----------------------|-----------------|--------|
| CJ-38 | Which commercial roles does CJ staff today? | CJ Config | Inventory Executive + Store Manager observed historically; wider set planned | Confirm CJ org roles | Open |
| CJ-39 | Separation-of-duties constraints (e.g. same person cannot create and approve adjustment)? | Both | Prefer separation in commercial model; small-store dual-hat likely | Confirm | Open |
| CJ-40 | Audit retention expectations? | Core | Activity history in prototype; retention TBD | Confirm | Open |

---

## 11. Documentation / Product Conflicts (Internal)

These are not CJ business questions; they track suite governance.

| ID | Item | Resolution |
|----|------|------------|
| DOC-01 | Legacy C1/C2/C3/SRS/PRDs assume precious jewellery | **Superseded for CJ** by CJ-C1/CJ-C2; retain as historical |
| DOC-02 | Blueprint vs legacy module numbering | **CM-01–CM-16** for new work; preserve historical numbers in old files |
| DOC-03 | Roadmap file still says C1–C5 “not created” | Stale relative to legacy suite; CJ successor suite is authoritative for CJ — update roadmap only when PO requests |
| DOC-04 | Layer 0 describes HUID/purity/old-gold behaviour | Historical demo fact; **not** CJ product direction |

---

## 12. Priority for Product Owner / CJ Workshops

Suggested order to unblock commercial clarity (prototype can continue on assumptions):

1. **CJ-24** Tax treatment  
2. **CJ-31** Costing method  
3. **CJ-05 / CJ-11** Piece tracking and barcode policy  
4. **CJ-02** Real locations (when available)  
5. **CJ-28 / CJ-29** Return policy  
6. **CJ-32** HO expense allocation  
7. **CJ-14 / CJ-20 / CJ-25** Approval thresholds  
8. **CJ-38** Role staffing  

---

## 13. Change Log

| Date | Change |
|------|--------|
| 4 Dec 2026 | Initial register created from Blueprint §16 + PO-approved strategy amendments |
| 4 Dec 2026 | Targeted revision: scope authority note; org-model items CJ-04a/04b; net sales/refund rule on CJ-36; wholesale item CJ-37a |
| 8 Dec 2026 | Programme cross-ref: **DEC-NEW-08a** Answered Option A (CM-16) — no CJ-* row invented; DEC-NEW-08 remains Open |
| 11 Dec 2026 | Added Open items **CJ-49**, **CJ-50**, **CJ-51** for prototype Hybrid GRN / non-catalogue planning. No existing Open item closed. CJ-16 and CJ-17 remain Open / Assumed as previously recorded |

---

## 14. Related programme decisions (not CJ-* rows)

Accounting programme decisions live in [`BOP-ACCOUNTING-PO-DECISIONS.md`](../../analysis/BOP-ACCOUNTING-PO-DECISIONS.md). They are **not** Clarification Register **CJ-*** IDs and must not be silently invented as Register closures.

| Programme ID | Topic | Status | Notes |
|--------------|-------|--------|-------|
| **DEC-NEW-08a** | Cash/bank **account master catalogue** owner | **Answered — Option A (CM-16)** (8 Dec 2026); formalisation pack **PO Approved**; **AG Implementation Planned** | Balances/books/OB = **IAS**; payment modes remain separate; multi-account required; bank recon stays **DEC-NEW-08 Open**. Propagated to CJ-SPEC-CM-16, CJ-SPEC-IAS, CJ-C2, Scope Matrix. |
| **DEC-NEW-08** | Bank reconciliation | **Open** | Not closed by DEC-NEW-08a |

---

## 15. Status

| Item | Status |
|------|--------|
| Clarification Register | **Ready for Product Owner Approval** |
| Locked documentation modified? | No |
| DEC-NEW-08a cross-ref recorded? | **Yes** (8 Dec 2026) — programme decision; no new CJ-* invent |

When an item is answered, update Status to **Answered**, add date/source, and propagate into the owning CJ document (CJ-C1 assumption, CJ-C2 configuration note, or later module spec) — do not leave answers only in chat history.

---

*End of CJ Clarification Register.*
