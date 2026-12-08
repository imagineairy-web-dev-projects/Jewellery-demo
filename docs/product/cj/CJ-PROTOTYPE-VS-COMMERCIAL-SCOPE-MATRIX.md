# Prototype vs Commercial Scope Matrix

**Product:** BOP — Back Office Portal  
**Document type:** Scope separation matrix  
**Audience:** Product Owner, delivery leads, Antigravity / implementation agents, QA  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Product Owner Approval  

**Purpose:** Keep two scopes permanently distinct so demonstration work is not confused with commercial ERP completeness.

### Document authority by scope

There is **no single global precedence hierarchy**. Each scope has its own governor:

| Scope | Name | Governing authority |
|-------|------|---------------------|
| **A** | Interactive CJ Prototype | [Master Prototype Blueprint](../blueprint/MASTER-PROTYPE-BLUEPRINT.md) |
| **B** | Commercial BOP ERP | [CJ-C1](./CJ-C1-PRODUCT-DEFINITION.md) + [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) |

This matrix **separates** the scopes; it does not override either governor. The Clarification Register records open questions; it does not govern Scope A or Scope B.

**Rules:**

1. Scope A must be demonstrable as an interactive browser simulation with shared business data, per the Blueprint.  
2. Scope B defines the sellable product per CJ-C1/CJ-C2; not everything in B is required in A.  
3. Nothing excluded by CJ-C1 (precious-metal features, full GL, etc.) enters A or B without PO + customer validation.  
4. Demo locations, seed data and simulated roles are **configuration for A**, not permanent product law for B.  
5. Wholesale extras (bulk ordering, trade pricing) are **not committed to Scope A**.  
6. Legacy precious-jewellery docs are historical only.

---

## 1. Matrix Legend

| Marker | Meaning |
|--------|---------|
| **Required** | Must be present for scope acceptance |
| **Partial** | Limited depth acceptable for the scope |
| **Simulate** | Behaviour shown; not production-grade |
| **Later** | Commercial intent; not required for current prototype acceptance |
| **Out** | Not in scope |

---

## 2. Capability Matrix by Module

| CM | Module | Scope A — Interactive Prototype | Scope B — Commercial ERP |
|----|--------|----------------------------------|---------------------------|
| CM-01 | Organisation & Locations | **Required** — demo org, 1 WH, sample stores | **Required** — configurable location model |
| CM-02 | Product & Catalogue | **Required** — create/edit imitation SKUs | **Required** — full catalogue + attribute schema |
| CM-03 | Supplier Management | **Required** — directory + profile | **Required** — terms, status, history depth |
| CM-04 | Procurement | **Required** — PO create/lifecycle for Scenario A; **not** wholesale bulk/trade-pricing depth | **Required** — approvals, returns, richer lifecycle; wholesale extras only if approved |
| CM-05 | Goods Receipt | **Required** — draft/complete, partial, register | **Required** — governed corrections/reversals |
| CM-06 | Barcode & Tagging | **Required** — print/preview; no stock create; no precious fields | **Required** — formats, reprint governance |
| CM-07 | Inventory | **Required** — balances, on-hand statuses, valuation, history; sale reduces qty (Sold ≠ on-hand SKU status) | **Required** — full inventory governance |
| CM-08 | Stock Operations | **Required** — transfer dispatch/receive; count/adjust/damage per Blueprint | **Required** — full controls & approvals |
| CM-09 | Customer Management | **Required** — directory + sale link; walk-in | **Required** — fuller relationship history |
| CM-10 | Sales & Billing | **Required** — sale, payment, invoice; returns for Scenario F | **Required** — estimates/holds/returns policy depth |
| CM-11 | Pricing & Discounts | **Required** — selling prices + demo discount limits; may consume cost, does not own inventory cost | **Required** — price lists, policies, history |
| CM-12 | Operational Finance | **Required** — payment receipts, expenses; basic AR/AP views | **Required** — distinct AR/AP/refunds/expenses/cash-flow views |
| CM-13 | Store Performance & P&L | **Required** — owns store + consolidated P&L calculations (net sales excl. tax; returns reduce revenue; refunds ≠ second revenue cut) | **Required** — fuller period/comparison analytics |
| CM-14 | Reporting & Insights | **Required** — dashboards + cross-module reports (presents CM-13 outputs; does not own P&L formulas) | **Required** — broader report set |
| CM-15 | Notifications & Alerts | **Partial** — centre for pending/low-stock/transfer alerts | **Required** — configurable alert rules |
| CM-16 | Admin & Configuration | **Partial / Simulate** — essential config + demo roles; **Bank/Cash Account Master catalogue not mandatory** (pooled Cash/Bank GL allowed) | **Required** — full configuration management & RBAC container **incl. Bank/Cash Account Master catalogue** (**DEC-NEW-08a Option A**); modes ≠ masters; balances in IAS |

---

## 3. Cross-Cutting Concerns

| Concern | Scope A | Scope B |
|---------|---------|---------|
| Shared transactional data | **Required** (browser persistence per Blueprint) | **Required** (production system of record) |
| Transaction integrity (CJ-C1 §9) | **Required** for demo transactions (permissions/audit may be simulated) | **Required** fully |
| Inventory governance | **Required** at Blueprint depth | **Required** with approvals & correction procedures |
| Operational finance distinctions | **Required** — do not blur cash, cost, profit | **Required** — complete separation in UX and reports |
| Core vs customer configuration | Demo uses **[CJ Config]** sample values | Product ships **[Core]** + configuration tooling |
| Multi-user concurrency / security | **Out** / **Simulate** only | **Required** |
| External device & accounting integrations | **Simulate** | **Later** / sequenced |
| Precious-metal rates, HUID, old-gold | **Out** | **Out** |
| Manufacturing, HR, e-commerce, full Tally-style GL suite | **Out** | **Out** |
| Focused IAS (posted books from ops) | **In** where CJ-SPEC-IAS Scope A authorised | **In** (commercial depth per CJ-SPEC-IAS) |
| Bank/Cash Account Masters (multi-account) | **Out** of Scope A mandatory (pooled 1000/1010 OK) | **Required** — catalogue **CM-16**; balances **IAS** (**DEC-NEW-08a A**) |
| Bank reconciliation | **Out** while **DEC-NEW-08 Open** | **Out** until DEC-NEW-08 Approves |
| Designed only around CJ org chart | **Out** — demo config only | **Out** — configurable model |

---

## 4. Acceptance Anchors (Scope A)

Blueprint end-to-end scenarios remain the acceptance spine for the prototype:

| Scenario | Primary CMs | Must prove |
|----------|-------------|------------|
| A Purchase → Inventory | 03,04,05,07 | One completed GRN → correct qty & cost |
| B Barcode | 05,06,07 | Labels resolve; print ≠ stock create |
| C Multi-store transfer | 08,07,01 | Custody changes; org total unchanged |
| D Sales | 10,09,07,12 | Invoice once; stock down; payment recorded |
| E Store-wise profitability | 10,12,13,07 | Store + consolidated P&L from transactions |
| F Sales return | 10,07,12 | Stock & finance follow return outcome |
| G Persist + reset | Foundation | Refresh keeps data; reset restores seed |

Scope B acceptance is **not** defined by these scenarios alone; it requires commercial completeness, configuration depth, enforcement of permissions, and production-grade integrity beyond the simulation.

---

## 5. What Implementers Must Not Do

| Anti-pattern | Why forbidden |
|--------------|---------------|
| Treat legacy C1/C2/SRS precious features as Scope A work | Domain superseded for CJ |
| Claim Scope B complete when only Scope A demo works | Confuses commercial readiness |
| Hard-code Park Street / demo stores as product structure | Violates core vs config |
| Add metal rate / old-gold because Layer 0 showed them | Explicitly excluded |
| Ship screens that toast success without shared state updates | Violates Blueprint transaction principle |
| Collapse expenses, COGS and payment receipts into one “finance number” | Violates CJ-C1 §8 |

---

## 6. Document Authority Quick Reference

| Question | Governing answer |
|----------|------------------|
| What must the demo do now? (Scope A) | **Master Prototype Blueprint** (this matrix lists A vs B; does not govern A) |
| What is the commercial product? (Scope B) | **CJ-C1 + CJ-C2** |
| What is still unknown about CJ? | [CJ Clarification Register](./CJ-CLARIFICATION-REGISTER.md) — does not govern A or B |
| What did the old demo actually contain? | Layer 0 suite (historical) |

---

## 7. Status

| Item | Status |
|------|--------|
| This matrix | **Ready for Product Owner Approval** |
| Locked docs modified? | No |

---

*End of Prototype vs Commercial Scope Matrix.*
