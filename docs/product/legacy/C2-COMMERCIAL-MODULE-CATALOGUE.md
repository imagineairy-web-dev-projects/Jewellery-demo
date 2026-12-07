# C2 — Commercial Module Catalogue

**Product:** BOP — Back Office Portal  
**Document type:** Commercial business architecture (module catalogue)  
**Audience:** Product leadership, solution architects, UX designers, delivery leads, QA, documentation specialists  
**Role:** Product Strategist  
**Date:** 19 July 2026  
**Position in suite:** Second commercial document (C2) under the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md)  

**Purpose:** Define the complete commercial **business architecture** of BOP — the set of business modules that make up the ERP, why each exists, what it owns, and how they depend on one another. This is the permanent structural reference from which future workflow extensions, rule extensions, roles, permissions, roadmap, and PRD derive.

**This is not** a screen catalogue, software architecture, or implementation design. It defines **business responsibility**, not technology.

---

## Governance and Sources

**[C1 — Product Definition](./C1-PRODUCT-DEFINITION.md) is the governing document.** Every module below satisfies C1's approved Product Scope (C1 §5). Any candidate outside that scope is rejected and recorded in §7, not defined as a module.

| Source | Used for |
|--------|----------|
| [C1 — Product Definition](./C1-PRODUCT-DEFINITION.md) | Governing scope, principles, operating models |
| [Product Intelligence Report](../layer-0/BOP-PRODUCT-INTELLIGENCE.md) | Observable prototype facts |
| [Business Workflow Catalogue](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) | Implemented processes |
| [Business Capability Catalogue](../layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md) | Implemented capabilities |
| [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) | Implemented behaviour |
| [Documentation Consistency Review](../layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md) | Locked canonical terms |
| [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md) | Suite structure |

**Evidence markers** (as established in C1):

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 |
| **[Planned]** | Reasonable commercial direction, not yet implemented |

No **[Planned]** statement describes existing functionality.

---

## How This Catalogue Was Derived

1. **Reviewed C1 Product Scope.** Each In-Scope area in C1 §5.1 must be owned by exactly one module. Out-of-Scope areas (C1 §5.2) produce no module. Future Consideration areas (C1 §5.3) are parked in §7.
2. **Reviewed the validated prototype.** The three Layer 0 capabilities — Inventory Management, Barcode Management, Sales Management — and their five workflows are preserved and mapped (see §5).
3. **Identified implemented modules.** Inventory Management, Barcode & Tagging, and Sales Management carry validated capability.
4. **Identified missing commercial modules** required to run a complete jewellery business per C1 (procurement, stock operations, product/catalogue, customer, supplier, pricing, accounts, reporting, notifications, administration/governance).
5. **Designed the complete structure** so that every business responsibility has exactly one owner, with no overlap.

A note on decomposition: C1 §5.1 lists scope areas, not modules. Some modules below (for example **Product & Catalogue Management** and **System Administration & Governance**) are structural decompositions **derived from** in-scope C1 areas rather than named verbatim in C1. Each such derivation is justified in the module's purpose. No module introduces scope beyond C1.

---

## Module Index

| # | Module | Tier | Commercial Importance | Validation |
|---|--------|------|-----------------------|------------|
| M1 | Procurement Management | Operational | Supporting (Core for wholesale/chain) | [Planned] |
| M2 | Inventory Management | Operational | Core | [Validated] |
| M3 | Stock Operations | Operational | Supporting | [Planned] |
| M4 | Product & Catalogue Management | Foundational master | Core | [Planned] (attributes/catalogue [Validated]) |
| M5 | Barcode & Tagging | Operational | Core | [Validated] |
| M6 | Sales Management | Operational | Core | [Validated] |
| M7 | Customer Management | Master | Supporting | [Planned] (context [Validated]) |
| M8 | Supplier Management | Master | Supporting | [Planned] (context [Validated]) |
| M9 | Pricing & Metal Rate Management | Foundational master | Core | [Planned] (pricing concepts [Validated]) |
| M10 | Accounts & Financial Oversight | Operational | Supporting | [Planned] |
| M11 | Reporting & Insights | Cross-cutting | Supporting | [Planned] |
| M12 | Notifications & Alerts | Cross-cutting | Supporting | [Planned] (bell concept [Validated]) |
| M13 | System Administration & Governance | Cross-cutting foundation | Core (foundational) | [Planned] |

**Commercial Importance definitions:** **Core** — the jewellery ERP is not itself without it. **Supporting** — adds significant completeness and value; the operational spine can begin without its full depth. **Optional** — valuable to some segments only (none currently). **Future** — parked per C1 §5.3 (see §7).

**Cross-cutting reconciliation with the roadmap:** the [roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md) rejects standalone Reporting/Notification *documents*, folding report/alert specifics into each owning module. C2 honours this: each operational module owns its own module-specific reports and alerts (captured in that module's later detail). **M11** and **M12** own only the **cross-module reporting/notification platform capability** and consolidated, enterprise-wide outputs — not the per-module report lists.

---

## Module Definitions

Each module follows the same template: Business Purpose · Business Problems Solved · Primary Business Responsibilities · Business Capabilities · Business Records Owned · Dependencies · Module Boundaries · Commercial Importance.

---

### M1 — Procurement Management

**Business Purpose**  
Decide what jewellery and materials to buy and place orders with suppliers, so the business controls what it commits to acquiring before goods arrive.

**Business Problems Solved**  
Uncontrolled or informal buying; no record of what was ordered versus received; weak supplier ordering discipline (C1 §4 "fragmented surrounding operations"). **[Planned]**

**Primary Business Responsibilities**  
Own the act of ordering from suppliers — the intent to purchase and its lifecycle up to the point goods are received.

**Business Capabilities**  
- Purchase ordering  
- Purchase order lifecycle tracking (open, partially fulfilled, closed)  
- Purchase returns to supplier  

**Business Records Owned**  
- Purchase Order  
- Purchase return (to supplier)  

**Dependencies**  
- Supplier Management (who to order from)  
- Product & Catalogue Management (what is being ordered)  

**Module Boundaries**  
- *Included:* deciding and recording purchase orders; supplier-facing returns.  
- *Not included:* physically receiving goods (M2); supplier master records (M8); paying suppliers (M10); pricing definitions (M9).

**Commercial Importance**  
Supporting overall; **Core for wholesale and chain** operating models (C1 §7) where procurement is a central activity. The validated spine can begin with direct goods receipt (the prototype receives without a mandatory purchase order), so procurement is not a prerequisite for the minimum spine.

---

### M2 — Inventory Management

**Business Purpose**  
Bring jewellery into the business and maintain a single, trustworthy account of live stock — what is held, where, in what status, and at what value — from receipt onward. Preserves the Layer 0 **Inventory Management** capability.

**Business Problems Solved**  
Inaccurate stock records; weak traceability of individual pieces; slow or inconsistent goods receipt; limited visibility of stock value and movement (C1 §4). **[Validated]**

**Primary Business Responsibilities**  
Own the physical stock reality of the business: recording goods receipt (GRN), and maintaining custody, status, valuation, and movement history of every piece.

**Business Capabilities**  
- Goods receipt (GRN creation and shipment log) — **[Validated]** (Receive Goods, GRN List)  
- Live stock custody and valuation — **[Validated]** (Inventory Overview)  
- Stock status management (Available, Reserved, Transferred, Sold, Repair, Hold) — **[Validated]**  
- Stock movement history — **[Validated]**  

(See Layer 0 [Capability](../layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md) and [Workflow](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) catalogues for validated detail; not repeated here.)

**Business Records Owned**  
- Goods Received Note (GRN) and GRN line items  
- Inventory item / stock piece  
- Stock status  
- Stock custody and location assignment (record of current holding)  
- Movement history  
- Inventory valuation snapshot  

**Dependencies**  
- Product & Catalogue Management (item definitions)  
- Supplier Management (source of received goods)  
- Procurement Management (optional purchase order reference on receipt)  
- Barcode & Tagging (physical identity of held pieces)  
- Stock Operations (movements/adjustments that change stock state)  
- System Administration & Governance (branch/location structure)  

**Module Boundaries**  
- *Included:* goods receipt; live stock record; status; valuation; movement history.  
- *Not included:* deciding purchases (M1); inter-branch transfer / physical count / adjustment / damage processes (M3); defining what a product is (M4); printing tags (M5); selling stock (M6); financial posting of stock value (M10).

**Commercial Importance**  
Core. It is the operational heart of the ERP and the most validated part of the prototype.

---

### M3 — Stock Operations

**Business Purpose**  
Govern the controlled activities that change stock beyond receipt and sale — moving stock between locations, verifying it physically, and adjusting it for loss or damage — so the live inventory record stays accurate over time.

**Business Problems Solved**  
Stock drift between locations; unreconciled physical counts; unaccounted loss or damage; multi-location inaccuracy (C1 §4, §5.1 "stock control operations"). **[Planned]**

**Primary Business Responsibilities**  
Own the governed stock-changing operations that are distinct from receipt (M2) and sale (M6): transfers, counts, and adjustments.

**Business Capabilities**  
- Inter-branch / inter-location stock transfer  
- Physical stock count and reconciliation  
- Stock adjustment  
- Damaged / lost stock handling  

**Business Records Owned**  
- Stock Transfer  
- Stock Count  
- Stock Adjustment  
- Damaged / loss record  

**Dependencies**  
- Inventory Management (the stock being operated on)  
- System Administration & Governance (locations/branches involved)  

**Module Boundaries**  
- *Included:* transfer, count, adjustment, damage/loss processes and their records.  
- *Not included:* the live stock record itself (owned by M2); receipt (M2); status definitions (M2 owns the status values, M3 triggers changes through its operations).

**Commercial Importance**  
Supporting. Essential for multi-branch accuracy (C1 §7) but not required for a single-store minimum spine. In the prototype, reserve/transfer *actions* appeared inside Inventory Overview; commercial transfer/count/damage as complete operations are **[Planned]** and owned here.

---

### M4 — Product & Catalogue Management

**Business Purpose**  
Define what jewellery the business deals in and offers — the descriptive identity of items and their presence in a sellable catalogue. Derived from C1's jewellery-native principle and the inventory and sales scope areas (C1 §5.1); a distinct master so Inventory (M2) is not overloaded with product definition.

**Business Problems Solved**  
Inconsistent item definitions; unclear product identity; no shared catalogue basis for selling and stock (C1 §4 "fragmented surrounding operations"). **[Planned]** (item attributes and catalogue browsing are **[Validated]** in the prototype).

**Primary Business Responsibilities**  
Own the definition of products/items: descriptive identity, categorisation, jewellery attributes (metal, purity), and the sellable catalogue.

**Business Capabilities**  
- Item / product definition  
- Category, metal, and purity definition  
- Sellable catalogue management — catalogue browsing **[Validated]** in Quick Sale  

**Business Records Owned**  
- Item / product master  
- Product category  
- Metal / purity definition  
- Catalogue entry  

**Dependencies**  
- System Administration & Governance (foundational reference setup)  

**Module Boundaries**  
- *Included:* what an item *is* and how it is categorised and presented for sale.  
- *Not included:* physical stock of items (M2); item pricing and metal rates (M9); tags/barcodes (M5).

**Commercial Importance**  
Core. It is the master-data foundation that Inventory, Barcode, Pricing, and Sales all reference.

---

### M5 — Barcode & Tagging

**Business Purpose**  
Give every jewellery piece a physical identity through barcode labels and jewellery tags linked to received goods. Preserves the Layer 0 **Barcode Management** capability.

**Business Problems Solved**  
Pieces that cannot be identified on the shop floor; weak link between receipt records and physical stock; labelling errors (C1 §4 traceability). **[Validated]**

**Primary Business Responsibilities**  
Own the physical identification of pieces: tag/label definition, issuance, and print readiness status.

**Business Capabilities**  
- Label / jewellery tag design and templates — **[Validated]**  
- Barcode / tag issuance and printing — **[Validated]** (Print Barcode)  
- Tag print status tracking (Pending, Printed) — **[Validated]**  

**Business Records Owned**  
- Label / jewellery tag definition and template selection  
- Print queue / print batch  
- Label print status  

**Dependencies**  
- Inventory Management (received pieces to tag)  
- Product & Catalogue Management (item attributes shown on tags)  

**Module Boundaries**  
- *Included:* GRN-linked tagging, template choice, print readiness (per Layer 0 boundaries).  
- *Not included:* physical stock custody (M2); pricing shown on tags is sourced from M9; a standalone barcode design studio beyond supported templates (Layer 0 exclusion, retained).

**Commercial Importance**  
Core. Physical identity underpins accurate inventory and sale of individual pieces.

---

### M6 — Sales Management

**Business Purpose**  
Sell jewellery at the counter with jewellery-aware billing and settlement, and manage the trade around the sale (estimates, holds, returns, history). Preserves the Layer 0 **Sales Management** capability.

**Business Problems Solved**  
Disconnected counter selling; sales not reflecting true availability or jewellery pricing; incomplete settlement handling including old-gold exchange (C1 §4). **[Validated]** for counter sale; history/returns **[Planned]**.

**Primary Business Responsibilities**  
Own the counter sale event end to end: billing, tender/settlement, and the sale-side trade records (estimate, hold, return, invoice).

**Business Capabilities**  
- Counter sales and billing — **[Validated]** (Quick Sale)  
- Settlement / tender handling, including old-gold exchange as tender — **[Validated]**  
- Estimates and hold-sale handling — **[Validated]**  
- Sales returns — **[Planned]**  
- Sales history enquiry — **[Planned]**  

**Business Records Owned**  
- Sales Invoice  
- Sale transaction / cart session  
- Estimate  
- Sales return / credit  

**Dependencies**  
- Inventory Management (availability and stock outcome)  
- Product & Catalogue Management (catalogue)  
- Pricing & Metal Rate Management (prices, making charges, applicable tax)  
- Customer Management (customer identity and context)  
- Accounts & Financial Oversight (settlement outcome, receivables)  

**Module Boundaries**  
- *Included:* the sale event, its settlement, and sale-side documents; old-gold value *as a tender* at checkout.  
- *Not included:* stock status change mechanics (M2 owns status; sale triggers it); price/tax definition (M9 / M13); customer master (M7); financial posting and outstanding-balance ownership (M10); standalone old-gold buyback trading (see §7 Future).

**Commercial Importance**  
Core. It realises revenue and completes the operational spine.

---

### M7 — Customer Management

**Business Purpose**  
Maintain customers as a lasting business relationship — identity, history, and loyalty — beyond the moment of a single sale.

**Business Problems Solved**  
Customers known only transiently at the counter; no retained history, loyalty, or relationship context (C1 §4). **[Planned]** (in the prototype, customer context exists only inside Quick Sale — **[Validated]** as context only).

**Primary Business Responsibilities**  
Own the customer master and the customer relationship record.

**Business Capabilities**  
- Customer master management  
- Loyalty management  
- Customer history and wishlist — wishlist/loyalty **[Validated]** as sale context  

**Business Records Owned**  
- Customer master  
- Loyalty profile  
- Customer wishlist  

**Dependencies**  
- System Administration & Governance (foundational setup)  

**Module Boundaries**  
- *Included:* who the customer is and their relationship record.  
- *Not included:* the sale itself (M6); customer financial balances/receivables (M10).

**Commercial Importance**  
Supporting. Strongly enhances retail value; the counter can transact walk-in without it (**[Validated]** walk-in behaviour).

---

### M8 — Supplier Management

**Business Purpose**  
Maintain suppliers as a lasting business relationship — identity, terms, and history — supporting procurement and receipt.

**Business Problems Solved**  
Suppliers known only in the context of a single receipt; no retained terms or relationship record (C1 §4). **[Planned]** (prototype uses supplier only as receipt context — **[Validated]** as context only).

**Primary Business Responsibilities**  
Own the supplier master and supplier relationship record.

**Business Capabilities**  
- Supplier master management  
- Supplier terms management  
- Supplier history  

**Business Records Owned**  
- Supplier master  
- Supplier terms  

**Dependencies**  
- System Administration & Governance (foundational setup)  

**Module Boundaries**  
- *Included:* who the supplier is and their relationship record.  
- *Not included:* purchase orders (M1); goods receipt (M2); supplier payments (M10).

**Commercial Importance**  
Supporting. Essential for disciplined procurement (especially wholesale/chain); receipt can record a supplier reference without the full master.

---

### M9 — Pricing & Metal Rate Management

**Business Purpose**  
Govern how jewellery is priced — metal rates, making charges, price lists/MRP, and discount policy — so pricing is consistent, current, and jewellery-native. Directly in C1 scope (C1 §5.1 "Pricing and metal-rate handling").

**Business Problems Solved**  
Inconsistent or manual pricing; pricing not tracking metal-rate movement; ad-hoc discounts (C1 §4, §6 jewellery-native principle). **[Planned]** (making charges, jewellery GST, and MRP appear as pricing concepts in the prototype — **[Validated]**).

**Primary Business Responsibilities**  
Own the definitions and rules that determine a piece's price.

**Business Capabilities**  
- Metal rate management  
- Making-charge and pricing schemes  
- Price list / MRP management  
- Discount policy  

**Business Records Owned**  
- Metal rate  
- Making-charge / pricing scheme  
- Price list / MRP definition  
- Discount policy  

**Dependencies**  
- Product & Catalogue Management (items being priced)  
- System Administration & Governance (tax setup consumed alongside pricing)  

**Module Boundaries**  
- *Included:* how prices are defined and derived.  
- *Not included:* applying price during a sale (M6 consumes it); tax rate setup (M13); item definition (M4).

**Commercial Importance**  
Core. Jewellery pricing is a defining, jewellery-native concern (C1 §6) and directly enables Sales.

---

### M10 — Accounts & Financial Oversight

**Business Purpose**  
Provide operational financial oversight of the trade — money owed to and by the business, settlement records, and the feed to full accounting — without becoming a standalone accounting suite (excluded by C1 §5.2).

**Business Problems Solved**  
Fragmented view of receivables and payables; no operational financial reconciliation of sales and purchases (C1 §4). **[Planned]**

**Primary Business Responsibilities**  
Own operational financial records: receivables, payables, and settlement/payment records, and the outward feed to accounting.

**Business Capabilities**  
- Receivables (customer outstanding)  
- Payables (supplier dues)  
- Settlement / payment records  
- Operational financial reporting feed / outward accounting integration  

**Business Records Owned**  
- Payment / receipt record  
- Receivable (customer outstanding balance)  
- Payable (supplier due)  
- Operational financial entry  

**Dependencies**  
- Sales Management (sale settlement outcomes)  
- Procurement Management / Inventory Management (purchase and receipt obligations)  
- Customer Management (party for receivables)  
- Supplier Management (party for payables)  

**Module Boundaries**  
- *Included:* operational-level financial oversight and outward integration to accounting systems (C1 §10).  
- *Not included:* a full general-ledger accounting suite (C1 §5.2 out of scope); capturing tender at the counter (M6 captures tender; M10 owns the financial record and outstanding balance).

**Commercial Importance**  
Supporting. Adds essential financial completeness; the operational spine can run before full financial oversight is present.

---

### M11 — Reporting & Insights

**Business Purpose**  
Give management cross-module visibility of the business through consolidated reports and dashboards spanning modules and locations.

**Business Problems Solved**  
No consolidated view across operations; limited management oversight, especially across branches (C1 §4 governance/oversight, §7). **[Planned]** (a reporting product area is named but unimplemented in the prototype).

**Primary Business Responsibilities**  
Own the cross-module reporting/insight platform capability and enterprise-wide consolidated outputs.

**Business Capabilities**  
- Cross-module operational reporting  
- Management dashboards  
- Consolidated multi-branch / multi-entity reporting  

**Business Records Owned**  
- Report definition  
- Dashboard definition  

**Dependencies**  
- Reads from all operational and master modules (M1–M10, M13)  

**Module Boundaries**  
- *Included:* cross-module and consolidated reporting; the reporting platform capability.  
- *Not included:* module-specific reports that belong to their owning module's own detail (see §Module Index reconciliation); source data ownership (owned by each module); advanced BI beyond core reporting (§7 Future).

**Commercial Importance**  
Supporting. High management value; not part of the minimum transacting spine.

---

### M12 — Notifications & Alerts

**Business Purpose**  
Keep staff and customers informed of business events through timely operational alerts and reminders.

**Business Problems Solved**  
Business events (low stock, pending actions, thresholds) go unnoticed; no structured alerting (C1 §4). **[Planned]** (a notification indicator exists in the prototype header — **[Validated]** as a concept only).

**Primary Business Responsibilities**  
Own the cross-module notification/alert platform capability and the definition of alert events and audiences.

**Business Capabilities**  
- Operational event alerts  
- Reminders  
- Threshold / low-stock alerts  

**Business Records Owned**  
- Notification / alert rule  
- Alert event log  

**Dependencies**  
- Receives events from all operational and master modules (M1–M10, M13)  

**Module Boundaries**  
- *Included:* the notification platform capability; cross-module alert rules.  
- *Not included:* the business data that triggers alerts (owned by source modules); external messaging providers (C1 §10 touchpoint; integration detail with M13/M10 as applicable).

**Commercial Importance**  
Supporting. Improves responsiveness; not part of the minimum transacting spine.

---

### M13 — System Administration & Governance

**Business Purpose**  
Provide the foundational setup that lets the business operate under BOP across one or many locations and entities — organisational structure, business configuration, and tax setup — realising C1's configurable principle and multi-branch/chain/franchise operating models (C1 §5.1, §6, §7).

**Business Problems Solved**  
No way to configure the product to the business; no multi-branch/entity structure; inconsistent tax and document setup (C1 §7 operating models, §6 configurable principle). **[Planned]**

**Primary Business Responsibilities**  
Own the organisational and configuration foundation: branches/locations, business entities, business configuration, and tax setup.

**Business Capabilities**  
- Branch / location and business-entity setup (multi-branch, chain, franchise)  
- Business configuration  
- Tax setup  
- Document numbering and policies  

**Business Records Owned**  
- Branch / location  
- Business entity  
- Configuration setting  
- Tax setup  
- Document numbering series  

**Dependencies**  
- Foundational: most modules depend on it for branch/location, configuration, and tax reference.  

**Module Boundaries**  
- *Included:* organisational structure, configuration, tax and numbering setup.  
- *Not included:* **user roles and permissions**, which are deferred to **C3 — Roles & Permissions** (this module will provide the container within which C3's model is applied, but C2 does not define permissions); pricing definitions (M9); any technical/infrastructure administration (C1 §5.2 out of scope).

**Commercial Importance**  
Core (foundational). Deeper franchise governance beyond baseline multi-entity is **Future** (§7, C1 §5.3).

---

## 5. Layer 0 → C2 Traceability

Every validated prototype capability and workflow is preserved and owned by exactly one C2 module.

| Layer 0 capability | Layer 0 workflow(s) | Owning C2 module |
|--------------------|---------------------|------------------|
| Inventory Management | Receive Goods, GRN List, Inventory Overview | M2 Inventory Management |
| Barcode Management | Print Barcode | M5 Barcode & Tagging |
| Sales Management | Quick Sale | M6 Sales Management |

Prototype "Future Product Areas" (Layer 0) map to commercial modules as follows: Purchase → M1; Stock Transfer / Stock Count / Damaged Stock → M3; Customers → M7; Suppliers → M8; Accounts → M10; Reports → M11; Dashboard → M11; Settings → M13. These were navigation placeholders in the prototype and are **[Planned]** commercial modules here.

---

## 6. Module Relationships

Business dependencies only — not software architecture, data flow, or call sequence.

```
                    ┌─────────────────────────────────────────────┐
                    │   M13 System Administration & Governance     │
                    │   (branches, entities, configuration, tax)   │
                    │        — foundation for all modules —        │
                    └─────────────────────────────────────────────┘
                                        │ underpins
                                        ▼
   M8 Supplier ──▶ M1 Procurement ─────┐
                                        ▼
   M4 Product & Catalogue ───▶  M2 Inventory Management  ◀── M3 Stock Operations
            │                        │        ▲
            │                        │        │ (tagged, held stock)
            └────────▶ M5 Barcode & Tagging ──┘
                                        │
   M9 Pricing & Metal Rate ───▶ M6 Sales Management ◀── M7 Customer
                                        │
                                        ▼
                          M10 Accounts & Financial Oversight

   M11 Reporting & Insights   ◀── reads ──   all operational & master modules
   M12 Notifications & Alerts ◀── events ──  all operational & master modules
```

### Relationship Summary

| From | To | Business relationship |
|------|----|-----------------------|
| M8 Supplier | M1 Procurement | Orders are placed on known suppliers |
| M1 Procurement | M2 Inventory | Orders are fulfilled by goods receipt (optional PO reference) |
| M4 Product & Catalogue | M2 Inventory | Stock is held against defined items |
| M4 Product & Catalogue | M5 Barcode | Tags present defined item attributes |
| M2 Inventory | M5 Barcode | Received pieces are tagged |
| M5 Barcode | M2 Inventory | Tagged pieces are identifiable in live stock |
| M3 Stock Operations | M2 Inventory | Transfers/counts/adjustments change the stock record |
| M9 Pricing & Metal Rate | M6 Sales | Sales apply defined prices, making charges, and tax |
| M4 Product & Catalogue | M6 Sales | Sales draw from the catalogue |
| M2 Inventory | M6 Sales | Sales sell from available stock and set stock outcome |
| M7 Customer | M6 Sales | Sales are attributed to a customer or walk-in |
| M6 Sales | M10 Accounts | Settlements produce financial records and receivables |
| M1 Procurement / M2 Inventory | M10 Accounts | Purchases and receipts produce payables |
| all modules | M11 Reporting | Modules supply data for consolidated reporting |
| all modules | M12 Notifications | Modules raise events that drive alerts |
| M13 Administration & Governance | all modules | Provides branch/entity, configuration, and tax foundation |

---

## 7. Rejected and Future Candidate Modules

### 7.1 Rejected (outside C1 scope)

Per C1 §5.2, the following are **not** modules and are not defined:

| Candidate | Reason rejected |
|-----------|-----------------|
| General-merchandise / non-jewellery retail module | Outside jewellery domain (C1 §5.2) |
| Standalone accounting / general-ledger suite | Excluded; BOP integrates outward instead (C1 §5.2, M10 boundary) |
| Manufacturing / production-line module | Out of scope as a heavy discipline (C1 §5.2) |
| HR / payroll / workforce module | Out of scope (C1 §5.2) |
| E-commerce storefront module | Out of scope as a product BOP builds/hosts; connects as a touchpoint only (C1 §5.2, §10) |
| Any technology/UI/infrastructure module | Not a business responsibility; belongs to other roles (C1 §5.2) |

### 7.2 Future candidates (parked per C1 §5.3)

Named for transparency only. **Not** approved, **not** defined as modules, and **not** to be built until C1 scope is extended and C4 sequences them.

| Future candidate | Note (per C1 §5.3) |
|------------------|--------------------|
| Repair / light job-work | Candidate if scoped as operations, not manufacturing |
| Savings / purchase schemes & advances | Common in jewellery retail; later inclusion |
| Manufacturing / job-work production | Only if a clear jewellery-operations boundary holds |
| Standalone old-gold buyback trading | Beyond old-gold-as-tender (which is in M6); needs scope approval |
| Advanced analytics / BI | Beyond M11 core reporting |
| Deeper franchise governance | Beyond baseline multi-entity in M13 |

---

## 8. Quality Checklist

| Check | Result |
|-------|--------|
| Every module has a unique purpose | Pass — 13 distinct business purposes |
| No duplicated responsibility | Pass — boundaries and record ownership are mutually exclusive |
| Every responsibility belongs to one module | Pass — see boundaries and §5/§6 |
| Every module aligns with C1 | Pass — each traces to a C1 §5.1 in-scope area; out-of-scope rejected (§7.1) |
| Prototype modules preserved | Pass — M2, M5, M6 preserve Layer 0 capabilities (§5) |
| Commercial modules extend the prototype naturally | Pass — planned modules surround the validated spine |
| Complete but not bloated | Pass — 13 modules cover C1 scope with no redundant module |
| Could support development for many years | Pass — modular, master-data-founded, cross-cutting concerns isolated |
| No screens / DB / API / permissions / workflows / rules defined | Pass — responsibility-level only; permissions deferred to C3 |

---

## 9. Status and Next Step

| Item | Status |
|------|--------|
| C2 — Commercial Module Catalogue | Created — ready for review |
| C3 — Roles & Permissions | Not started |
| PRD (C5) | Not started |

Per the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md), later documents derive from this architecture: workflow extensions (`03`), rule extensions (`05`), roles & permissions (C3), roadmap (C4), and PRD (C5). Layer 0 was not modified.

---

*End of C2 — Commercial Module Catalogue.*
