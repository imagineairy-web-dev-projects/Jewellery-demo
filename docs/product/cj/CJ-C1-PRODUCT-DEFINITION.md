# CJ-C1 — Product Definition

**Product:** BOP — Back Office Portal  
**Document type:** Strategic product definition (CJ successor)  
**Audience:** Product leadership, business sponsors, solution architects, UX designers, delivery leads, documentation specialists  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Product Owner Approval  
**Position in suite:** First CJ commercial successor document  

**Purpose:** Define commercial BOP as a **configurable imitation-jewellery business management platform**, initially validated through Calcutta Jewellers (CJ). Establish product boundaries, principles, operating models, and the standards that later documents must respect.

**This is a strategic document, not a functional specification.** It does not prescribe screens, technical design, or complete module detail. Module shape is owned by [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md).

---

## Governance and Sources

### Document authority by scope

Authority is **scope-specific**. There is **no single global precedence hierarchy** across Scope A and Scope B.

| Scope | What it covers | Governing authority |
|-------|----------------|---------------------|
| **Scope A** — Interactive CJ Prototype | What the current browser demonstration must do | [Master Prototype Blueprint](../blueprint/MASTER-PROTYPE-BLUEPRINT.md) |
| **Scope B** — Commercial BOP ERP | What the sellable commercial product is | **This document (CJ-C1)** for product definition; [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) for module architecture |

Supporting references (not governing either scope):

| Source | Role |
|--------|------|
| [Prototype vs Commercial Scope Matrix](./CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | Separates Scope A from Scope B; does not override either governing authority |
| [CJ Clarification Register](./CJ-CLARIFICATION-REGISTER.md) | Open assumptions and questions; does not override Scope A or Scope B governors |
| Layer 0 suite | Locked historical record of the earlier precious-jewellery demo |
| Legacy C1 / C2 / C3 / PRDs / SRS | **Historical references only** — not authoritative for Scope A or Scope B |

Where a legacy precious-jewellery document conflicts with Scope A work, the **Blueprint** prevails for that scope. Where it conflicts with Scope B work, **CJ-C1 / CJ-C2** prevail for that scope.

**Evidence markers:**

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the current or prior prototype and recorded in Layer 0 or the Blueprint |
| **[Planned]** | Approved commercial direction; not yet implemented |
| **[CJ Config]** | Capability is core; specific values/structure are CJ configuration, not hard product law |
| **[Core]** | Reusable product capability intended for any imitation-jewellery operator |

No **[Planned]** statement describes existing functionality.

---

## 1. Product Overview

BOP (Back Office Portal) is a **configurable imitation-jewellery business management platform**. It is designed for businesses that trade in plated, fashion and imitation jewellery — not precious-metal jewellery.

BOP is the operational system of record connecting:

- What the business sells (catalogue and SKU).
- How it buys and receives stock.
- Where stock is held and how it moves.
- How it identifies products (barcodes / tags).
- How it sells and settles.
- How it tracks operational money movement and profitability.
- How management governs and oversees the business.

**Initial validation customer:** Calcutta Jewellers (CJ).  
**Commercial intent:** A reusable product whose **core capabilities** serve imitation-jewellery retailers and multi-store operators, with **configuration** used to fit each customer's organisation, policies and attribute model.

CJ is the first proving ground. The commercial product must **not** be designed exclusively around CJ's current organisational structure, store list, or temporary demo assumptions.

---

## 2. Product Vision

**Vision:** BOP becomes the dependable operational backbone for imitation-jewellery businesses — from a single store to a multi-branch chain — giving owners accurate control over catalogue, stock, sales, operational finance and store performance, with configuration and governance they can trust.

Vision principles:

- Start from a clear intake-to-sale operational spine: product → procure → receive → identify → hold/move stock → sell → settle → measure profit.
- Grow as coherent business modules with clear ownership.
- Prefer **configuration** over bespoke rebuilds for each customer.
- Remain **imitation-jewellery native**: plated materials, fashion attributes, SKU commerce and optional piece tracking — not gold-rate, purity or hallmark workflows.
- Separate **what the product can do** (core) from **how a customer runs** (configuration).

---

## 3. Core Capabilities vs Customer Configuration

This separation is mandatory for all later documentation and design.

### 3.1 Reusable core capabilities **[Core]**

Capabilities every imitation-jewellery operator may need, independent of any one customer's org chart:

| Domain | Core capability |
|--------|-----------------|
| Catalogue | SKU-based product definition; categories; variants; images; active/inactive |
| Buying | Supplier records; purchase orders; optional PO-linked or direct receipt |
| Stock | Location-wise quantity; optional individual-piece tracking; statuses; movement history |
| Identity | Barcode / tag issuance that never creates stock |
| Movement | Transfers, counts, adjustments, damage — with controlled custody change |
| Selling | Counter sale; walk-in or registered customer; discounts within policy; returns |
| Money (ops) | Payment receipts; supplier payments; receivables/payables at operational level; refunds; expenses |
| Performance | Store-wise and consolidated operational P&L |
| Governance | Roles, approvals, numbering, tax setup, audit of significant actions |
| Insight | Operational reports, dashboards, alerts |

### 3.2 Customer-specific configuration **[CJ Config]**

Configured per customer (initially CJ), not hard-coded as universal product law:

| Configuration area | Examples |
|--------------------|----------|
| Organisation structure | Number of legal entities; warehouse vs store model; stockroom layout |
| Location master | Actual store and warehouse names, codes, hierarchies |
| Product attribute model | Which plating, material, finish, stone, collection fields are used |
| Barcode / label formats | Template fields, SKU vs unit barcode policy |
| Pricing policies | Price lists, margin rules, discount limits and approval thresholds |
| Tax rules | Applicable tax treatments and rates for imitation jewellery |
| Stock policies | Adjustment reasons; count tolerance; damage handling; when individual tracking is required |
| Return policies | Eligibility, inspection outcomes, restock rules |
| Approval thresholds | PO value, discount %, adjustment quantity/value, return value |
| Numbering conventions | Document series for PO, GRN, invoice, transfer, expense |
| Costing method | e.g. FIFO for demo; confirm for production |
| Expense categories & HO allocation | Categories and whether/how head-office costs are allocated |
| Roles in use | Which commercial roles are staffed; dual-hat patterns in small stores |

Demo values in the Master Prototype Blueprint (e.g. Park Street, Salt Lake, fictional suppliers) are **demonstration configuration**, not confirmed CJ master data.

### 3.3 Design rule

- **Do not** encode a single customer's org chart as product structure.
- **Do** encode location, policy and attribute **models** that any customer can configure.
- When a requirement is only known for CJ, record it in the [Clarification Register](./CJ-CLARIFICATION-REGISTER.md) as **[CJ Config]** until generalised or confirmed as core.

---

## 4. Target Customers

| Segment | Fit |
|---------|-----|
| Single imitation-jewellery retailer | Core |
| Multi-branch imitation-jewellery retailer | Strong — needs transfers, store P&L |
| Imitation-jewellery wholesaler / distributor | **Directional fit for Scope B** — see wholesale note below |
| Regional chain | Strong — central catalogue, governance, consolidated reporting |
| Franchise / multi-entity imitation brand | Fit with controls — only if multi-entity is later configured; **not** assumed or fully defined |

**Wholesale / distributor note:** Wholesalers and distributors are recognised target segments for the **commercial** product direction. Full wholesale suitability requires **additional capabilities** such as bulk ordering patterns and trade pricing. Those capabilities are **not committed to Scope A** and are **not yet specified as committed Scope B module depth**. They remain future commercial expansion unless separately approved.

**Primary validation customer:** Calcutta Jewellers.  
**Not a target:** precious-metal jewellery specialists requiring rate/purity/HUID/old-gold workflows; non-jewellery general merchandise ERP; pawn/finance-only operators; pure e-commerce without back-office stock operations.

---

## 5. Business Problems

| Business problem | Why it matters |
|------------------|----------------|
| Unclear catalogue and SKU discipline | Plated ranges are high-volume; without SKU control, buying and selling diverge |
| Weak multi-location stock visibility | Stock in warehouse vs stores is invisible without location-wise quantity |
| Informal buying and receipt | Orders and receipts not linked → cost and quantity drift |
| Uncontrolled stock movement | Transfers, losses and damage without custody trail destroy trust in stock |
| Counter selling disconnected from stock | Oversell, wrong price, or unrecorded sales |
| Operational money not tied to store performance | Payments, expenses and COGS must connect to store and consolidated P&L |
| No single management view | Owners cannot answer stock, sales and profit questions from one system |
| Rigid software that mirrors one shop's structure | Blocks reuse; every new customer becomes a rewrite |

---

## 6. Product Scope

### 6.1 In scope

- Product catalogue and SKU management for imitation / plated jewellery **[Core]**
- Supplier and procurement management **[Core]**
- Goods receipt (GRN), including optional PO reference and direct receipt **[Core]**
- Barcode and tagging (SKU and optional unit) **[Core]**
- Inventory by location with optional individual-piece tracking **[Core]**
- Stock transfers, counts, adjustments and damaged stock under inventory governance **[Core]**
- Customer management with walk-in support **[Core]**
- Sales, billing, estimates/holds and returns **[Core]**
- Product-based pricing and discount policy (no metal rates) **[Core]**
- Operational financial management (see §8) **[Core]**
- Store-wise and consolidated operational Profit & Loss **[Core]**
- Reporting, alerts and administration / configuration management **[Core]**
- Multi-location operation under a configurable organisation model **[Core]**

Precise module ownership: [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md).

### 6.2 Out of scope

Unless a customer later requests and validates a requirement:

- Gold and silver rate management  
- Precious-metal purity calculations  
- HUID / hallmark management  
- Old-gold exchange  
- Precious-metal valuation / bullion accounting  
- Metal-weight-based pricing  
- Precious-metal manufacturing, production planning, job-worker / WIP  
- HR and payroll  
- Customer-facing e-commerce storefront as a BOP-built product  
- Standalone general-ledger accounting suite  
- Unrelated CRM automation  
- Designing the product exclusively around one customer's current org chart  

### 6.3 Future consideration (not committed)

| Area | Note |
|------|------|
| Repair / light service handling | Only if scoped as operations, not manufacturing |
| Customer advances / simple schemes | Common in retail; revisit on demand |
| Deeper multi-entity / franchise governance | Beyond baseline configurable locations |
| Advanced analytics / BI | Beyond core operational reporting |
| External accounting, payment and messaging integrations | Business touchpoints; sequenced later |

---

## 7. Product Principles

| Principle | Meaning |
|-----------|---------|
| **Business-first** | Features exist to solve imitation-jewellery operating problems |
| **Imitation-jewellery native** | Plating, material, finish, SKU commerce and fashion attributes are first-class; precious-metal mechanics are not |
| **Configurable over hard-coded** | Organisation, attributes, policies, tax, approvals and numbering are configuration |
| **Core vs config separation** | Reusable capabilities stay stable; customer specifics live in configuration |
| **SKU-first inventory** | Quantity by SKU and location is default; individual-piece tracking is optional |
| **Transaction integrity** | Every significant business transaction follows the standard in §9 |
| **Inventory accuracy** | Prefer trustworthy stock and cost over convenience shortcuts |
| **Operational finance clarity** | Cash movement, obligations, costs and profitability are distinct concepts (§8) |
| **Modular ownership** | One business responsibility, one owning module |
| **Audit-friendly** | Significant actions are attributable and reviewable |
| **Minimum necessary complexity** | No speculative breadth; no screens without business purpose |

---

## 8. Operational Finance Distinctions

BOP provides **operational financial management**, not a full accounting ledger. The following concepts must remain distinct in all product documentation and later specifications:

| Concept | Meaning | Typical owner |
|---------|---------|---------------|
| **Cash flow (operational view)** | Movement of money in and out through recorded payments, receipts, refunds and expenses over a period — a management view, not bank reconciliation | CM-12 owns; CM-14 may display in dashboards/reports |
| **Payment receipt** | Money received against a sale or customer balance (cash, card, UPI, bank, other configured modes) | CM-12 (record); triggered by CM-10 |
| **Supplier payment** | Money paid to a supplier against payables or advances | CM-12 |
| **Customer receivable** | Amount a customer still owes after sale/settlement | CM-12 |
| **Supplier payable** | Amount the business still owes a supplier after purchase/receipt | CM-12 |
| **Refund** | Money returned to a customer arising from a return or over-payment — a **cash movement**, not a second revenue reduction | CM-12; triggered by CM-10 |
| **Expense** | Operating cost recorded against a store or head office (rent, utilities, packaging, etc.) — not COGS | CM-12 (and expense register capability) |
| **Inventory cost** | Acquisition / landed cost of stock held or sold (basis for valuation and COGS) | **CM-05** records receipt costs; **CM-07** owns inventory cost basis and valuation; **CM-11** may consume cost for margin context but does **not** own inventory cost |
| **Net sales** | Gross sales − discounts − sales returns; **excludes tax collected** | CM-13 (P&L calculation) |
| **Profitability** | Store-wise and consolidated operational P&L: net sales, COGS, gross profit, expenses, operating profit | **CM-13** owns P&L calculations; CM-14 may present related reports/dashboards without redefining the formulas |

**Rules:**

- Inter-store transfers are **not** sales, purchases, or cash events.
- Recording an expense is **not** the same as inventory cost or COGS.
- A payment receipt is **not** automatically “profit.”
- **Net sales exclude tax collected.** Tax collected is not revenue.
- **Sales returns reduce revenue** (via the net-sales calculation). **Refunds are cash movements** and must **not** cause a second reduction in revenue.
- P&L metrics must derive from transactions, not illustrative margins.
- Full general-ledger posting remains out of scope; BOP may later **feed** an external accounting system.

Detailed module boundaries: CJ-C2 (CM-05, CM-07, CM-11, CM-12, CM-13, CM-14).

---

## 9. Business Transaction Specification Standard

Every significant business transaction defined in later workflows, rules, PRDs or module specifications **must** document the following elements. Incomplete transaction definitions are not acceptable for build-ready product work.

| Element | Required content |
|---------|------------------|
| **1. Transaction name** | Stable business name |
| **2. Owning module** | CM-xx owner |
| **3. Business purpose** | Why the business performs it |
| **4. Preconditions** | What must already be true |
| **5. Permissions** | Which business roles may initiate, approve, complete |
| **6. Validations** | Business checks before acceptance |
| **7. State transitions** | From-status → to-status for the primary document/record |
| **8. Affected records** | Masters and documents created/updated |
| **9. Inventory impact** | Quantity, location, status changes — or explicit “none” |
| **10. Financial impact** | Payments, receivables, payables, refunds, expenses, inventory cost, P&L — or explicit “none” |
| **11. Audit history** | What must be attributable (who, when, what changed) |
| **12. Reversal / correction procedure** | How errors are corrected without silent overwrite of completed transactions |

**Illustrative application (not a full spec):**

| Element | Completing a GRN (example) |
|---------|----------------------------|
| Preconditions | Draft GRN with valid supplier, location, lines |
| Permissions | Inventory Executive (complete); Store Manager (oversight/approve if configured) |
| Inventory impact | Increases stock at receiving location once |
| Financial impact | Records receipt costs for CM-07 inventory cost basis; supplier payable obligation as configured |
| Reversal | No silent re-edit of completed GRN; use defined correction / adjustment path |

This standard applies to both Scope A (prototype) and Scope B (commercial ERP). The prototype may **simulate** permissions and audit; it must still respect inventory and financial impact rules defined for demonstration.

---

## 10. Inventory Governance Principles

Inventory is the operational heart of BOP. Later CM-07 / CM-08 specifications must honour:

### 10.1 Distinguish balances, statuses and history

| Concept | Meaning |
|---------|---------|
| **Stock balance** | Quantity on hand for a SKU at a location, by on-hand status bucket (e.g. Available, Reserved, In Transit, Damaged, Hold) |
| **Current status** | The on-hand condition of quantity still in custody (or of an individually tracked unit still in custody) |
| **Movement history** | The audit trail of events that changed balances or unit custody (receipt, transfer, sale, return, adjustment, etc.) |

**Sold is not an on-hand stock balance status for SKU-level inventory.** A completed sale is an inventory **movement** that **reduces** on-hand quantity. For optional individual-piece tracking, a unit may carry a terminal “Sold” marker to show it left custody; that marker is not an available on-hand bucket and must not appear as sellable stock.

### 10.2 Governance controls

| Principle | Requirement |
|-----------|-------------|
| **On-hand statuses** | Explicit controlled on-hand statuses (at minimum: Available, Reserved, In Transit, Damaged, Hold). Quantity-based by default; piece-level only when individual tracking is enabled |
| **Completed sale movement** | Sale reduces stock balance; recorded in movement history — not retained as Available |
| **Movement history** | Every receipt, transfer, sale, return, adjustment, count variance and damage event leaves a reviewable trail |
| **Reconciliation** | Physical count results reconcile to system on-hand quantity; variances become controlled adjustments |
| **Adjustment controls** | Adjustments require reason codes; material adjustments require approval per configuration |
| **Approval requirements** | Thresholds for quantity/value are configurable; actors and approvers should be separable where risk warrants |
| **Transaction correction** | Completed stock-affecting documents are not silently edited; corrections use reversal, adjusting transactions, or governed amendment procedures |

Barcode printing never creates stock. Transfers never change total organisation quantity. Sales cannot exceed available quantity at the selling location.

---

## 11. Organisation Model and Operating Models

### 11.1 Organisation model terms

These terms are distinct. Multi-entity and multi-tenant capability are **not** assumed to be fully defined.

| Term | Meaning |
|------|---------|
| **Customer / tenant (product sense)** | A business that adopts BOP (e.g. CJ as validation customer). Configuration is scoped to that customer. Multi-tenant product packaging is a commercial deployment concern and is **not fully defined** here. |
| **Legal entity** | A legal company under which trade and obligations are recognised. CJ prototype assumes **one** legal entity **[CJ Config]**. Multi-entity accounting/consolidation is **not** committed or fully specified. |
| **Organisation** | The configured operating business structure inside BOP (identity, settings, reporting umbrella) for that customer’s deployment. |
| **Physical locations** | Warehouses, stores and stockrooms where stock is held or sold (owned as masters under CM-01). |

Do not collapse tenant, legal entity, organisation and location into one concept. Do not design Scope B as if multi-entity or multi-tenant behaviour is already complete.

### 11.2 Operating models

| Operating model | Support |
|-----------------|---------|
| Single-store | Core spine without transfers |
| Multi-branch / multi-store under one organisation / legal entity | Core — transfers, store P&L, consolidated view |
| Wholesale / trade supply of imitation jewellery | Directional for Scope B; **bulk ordering and trade pricing not committed to Scope A** and not yet fully specified |
| Chain with central catalogue and governance | Core with CM-16 configuration depth |
| Franchise / multi-entity | Future consideration — **not fully defined**; product should remain configurable toward it, not hard-wired |

CJ Scope A assumes **one legal entity**, one organisation configuration, and multiple physical locations for demonstration **[CJ Config]** — subject to clarification.

---

## 12. Assumptions

| Assumption | Type | Notes |
|------------|------|-------|
| Primary trade is imitation / plated / fashion jewellery | Core domain | Confirmed for CJ validation |
| SKU quantity by location is the default inventory mode | Core | Individual tracking optional |
| Pricing is product-based (selling price and discounts; inventory cost owned separately) | Core | No metal rates; CM-11 does not own inventory cost |
| Walk-in sales are allowed without mandatory customer registration | Core | |
| One shared operational account of stock and trade per configured organisation | Core | |
| Prototype uses fictional demo locations and data | Prototype | Not production CJ data |
| Exact tax, costing, return and approval policies | **[CJ Config]** | See Clarification Register |
| Production authentication and multi-user security | Commercial | Prototype may simulate roles only |

---

## 13. Business Glossary (CJ commercial terms)

Layer 0 canonical terms (GRN, Receive Goods, Inventory Overview, Print Barcode, Quick Sale, Inventory Executive, Store Manager, etc.) remain as locked in the Documentation Consistency Review for historical prototype reference.

| Term | Meaning in CJ commercial suite |
|------|--------------------------------|
| **BOP** | Configurable imitation-jewellery business management platform |
| **Core capability** | Reusable product behaviour not owned by one customer's structure |
| **Customer / tenant (product)** | A business adopting BOP; configuration scoped to that customer |
| **Customer configuration** | Per-customer policy, master and attribute setup (**[CJ Config]** when referring to CJ) |
| **Legal entity** | Legal company under which trade is recognised; multi-entity not fully defined |
| **Organisation** | Configured operating structure inside BOP for a deployment |
| **Physical location** | Warehouse, store or stockroom where stock is held or sold |
| **SKU-based inventory** | Stock held and moved primarily as quantities per SKU per location |
| **Stock balance** | On-hand quantity for a SKU at a location by on-hand status |
| **Individual-piece tracking** | Optional per-unit identity under a SKU |
| **Operational finance** | Payments, obligations, expenses and operational P&L — not full GL |
| **Inventory cost** | Cost basis of stock for valuation and COGS (owned by CM-07; receipt costs recorded by CM-05) |
| **Net sales** | Gross sales − discounts − sales returns; excludes tax collected |
| **Refund** | Cash returned to a customer; does not itself reduce revenue a second time |
| **Profitability** | Store-wise / consolidated operational P&L derived from transactions (CM-13) |
| **Transaction integrity standard** | The twelve-element specification required in §9 |
| **Scope A** | Interactive prototype — governed by the Master Prototype Blueprint |
| **Scope B** | Commercial BOP ERP — governed by CJ-C1 and CJ-C2 |
| **CM-xx** | Commercial module ID under CJ-C2 |

---

## 14. External Business Touchpoints

| Touchpoint | Business purpose | Evidence |
|------------|------------------|----------|
| Barcode / label printers | Physical product identity | Concept **[Validated]**; device integration **[Planned]** |
| Scanners / scan input | Fast identify at receipt, stock, sale | Concept **[Validated]**; device integration **[Planned]** |
| Payment ecosystem | Counter settlement modes | Business modes **[Planned]** for CJ imitation context |
| Tax ecosystem | Apply configured tax rules | **[CJ Config]** / **[Planned]** |
| Accounting systems | Outward feed of operational outcomes | **[Planned]** — BOP is not the GL |
| Messaging (SMS/email) | Confirmations and alerts | **[Planned]** |

---

## 15. Relationship to the Interactive Prototype

| Topic | Authority |
|-------|-----------|
| What the CJ interactive prototype must demonstrate (Scope A) | [Master Prototype Blueprint](../blueprint/MASTER-PROTYPE-BLUEPRINT.md) |
| What the commercial product is (Scope B) | This document + [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) |
| What is demo-now vs ERP-later | [Scope Matrix](./CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) |
| Open questions | [Clarification Register](./CJ-CLARIFICATION-REGISTER.md) |

Scope A and Scope B have separate governors (see Governance). The prototype validates the product spine with shared demo data. It does not equal the full commercial ERP, and it must not invent precious-metal behaviour excluded here.

---

## 16. Validation Checklist

| Check | Result |
|-------|--------|
| Imitation-jewellery domain (not precious-metal) | Pass |
| Authority by scope (no global precedence hierarchy) | Pass |
| Core vs CJ configuration distinguished | Pass |
| Org model terms distinct; multi-entity/tenant not fully defined | Pass |
| Wholesale extras not committed to Scope A | Pass |
| Not exclusively designed around CJ org chart | Pass |
| Operational finance + net sales/refund rules | Pass |
| Transaction integrity standard defined | Pass |
| Inventory balances/statuses/history; Sold not on-hand SKU status | Pass |
| Layer 0 / legacy docs not rewritten | Pass — referenced only |
| No technical architecture | Pass |
| Module IDs deferred to CJ-C2 (CM-01–CM-16) | Pass |

---

## 17. Status and Next Step

| Item | Status |
|------|--------|
| CJ-C1 — Product Definition | **Ready for Product Owner Approval** |
| CJ-C2 — Commercial Module Catalogue | Ready for Product Owner Approval (same batch) |
| Next after approval | Roles (CJ-C3), workflow/rule extensions, then selected module depth — **not** all module specs at once. Do not start until approval is given. |

---

*End of CJ-C1 — Product Definition.*
