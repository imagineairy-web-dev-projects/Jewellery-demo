# CJ-C2 — Commercial Module Catalogue

**Product:** BOP — Back Office Portal  
**Document type:** Commercial business architecture (module catalogue)  
**Audience:** Product leadership, solution architects, UX designers, delivery leads, QA, documentation specialists  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Product Owner Approval  
**Position in suite:** Second CJ commercial successor document  

**Purpose:** Define the complete commercial **business module architecture** for BOP as a configurable imitation-jewellery platform — module purpose, capabilities, boundaries, dependencies, configuration ownership, and inventory/finance governance hooks. This is the structural reference for later workflows, rules, roles, PRDs and build sequencing.

**This is not** a screen catalogue, software architecture, or set of full module specifications.

**Document authority by scope** (no single global precedence hierarchy):

| Scope | Governing authority |
|-------|---------------------|
| **Scope A** — Interactive CJ Prototype | [Master Prototype Blueprint](../blueprint/MASTER-PROTYPE-BLUEPRINT.md) |
| **Scope B** — Commercial BOP ERP | [CJ-C1 — Product Definition](./CJ-C1-PRODUCT-DEFINITION.md) (product definition) + **this document** (module architecture) |

**Scope separation reference:** [Prototype vs Commercial Scope Matrix](./CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md).

---

## 1. Governance and Numbering

### 1.1 Module identification scheme

**Commercial module IDs for all new CJ work:** **CM-01 to CM-16**.

Historical numbering in legacy documents (Blueprint M1–M17, legacy C2 M1–M13) is **preserved as historical**. Do not renumber those files. New documentation and backlog items use **CM-xx** only.

| CM ID | Module | Tier | Importance | Prototype (Scope A) | Commercial (Scope B) |
|-------|--------|------|------------|---------------------|----------------------|
| CM-01 | Organisation & Locations | Foundation | Core | Demo org/locations | Full configurable model |
| CM-02 | Product & Catalogue | Master | Core | Required | Full |
| CM-03 | Supplier Management | Master | Supporting | Required | Full |
| CM-04 | Procurement | Operational | Supporting (Core for wholesale/chain) | PO lifecycle for demo | Full + returns/approvals |
| CM-05 | Goods Receipt (GRN) | Operational | Core | Required | Full + corrections |
| CM-06 | Barcode & Tagging | Operational | Core | Required | Full |
| CM-07 | Inventory Management | Operational | Core | Required | Full governance |
| CM-08 | Stock Operations | Operational | Supporting / Core multi-store | Required | Full controls |
| CM-09 | Customer Management | Master | Supporting | Required | Full |
| CM-10 | Sales & Billing | Operational | Core | Required | Full |
| CM-11 | Pricing & Discounts | Foundation | Core | Required | Full policies |
| CM-12 | Operational Finance | Operational | Supporting | Payments + expenses | Full ops finance |
| CM-13 | Store Performance & P&L | Cross-cutting | Core (management) | Required | Full |
| CM-14 | Reporting & Insights | Cross-cutting | Supporting | Key reports/dashboard | Broader |
| CM-15 | Notifications & Alerts | Cross-cutting | Supporting | Notification centre | Full rules |
| CM-16 | Administration & Configuration | Foundation | Core | Simulated roles + config | Full governance |

### 1.2 Mapping from historical catalogues

| Legacy C2 (precious) | CJ CM | Notes |
|----------------------|-------|-------|
| M13 Admin | CM-01 + CM-16 | Locations split to CM-01; config/governance in CM-16 |
| M4 Product | CM-02 | Attributes become plating/material — not metal/purity |
| M8 Supplier | CM-03 | Retained intent |
| M1 Procurement | CM-04 | Retained intent |
| M2 Inventory (incl. GRN) | CM-05 + CM-07 | GRN separated for clarity |
| M5 Barcode | CM-06 | Strip HUID/purity |
| M3 Stock Operations | CM-08 | Retained intent |
| M7 Customer | CM-09 | Retained intent |
| M6 Sales | CM-10 | No old-gold tender |
| M9 Pricing & Metal Rate | **CM-11** | **Replaced** — product-based pricing only |
| M10 Accounts | CM-12 | Ops finance with clarified concepts |
| — | CM-13 | Store P&L elevated (Blueprint priority) |
| M11 Reporting | CM-14 | |
| M12 Notifications | CM-15 | |
| — | CM-16 | Expanded configuration management |

Blueprint section numbers (M1 Dashboard … M17 Notifications) remain historical labels inside the Blueprint only.

### 1.3 Evidence markers

As in CJ-C1: **[Validated]** · **[Planned]** · **[Core]** · **[CJ Config]**.

---

## 2. How This Catalogue Was Derived

1. Applied CJ-C1 scope (imitation jewellery; exclusions; core vs config).
2. Retained the approved CM-01–CM-16 scheme from the Product Owner decision.
3. Incorporated PO amendments: configuration depth, inventory governance, operational finance distinctions, transaction integrity standard.
4. Mapped Blueprint prototype modules into CM-xx without rewriting the Blueprint.
5. Rejected precious-metal modules and workflows.

---

## 3. Cross-Cutting Standards (apply to every module)

### 3.1 Transaction integrity

Any transaction owned or triggered by a module must be specified using the **twelve-element standard** in [CJ-C1 §9](./CJ-C1-PRODUCT-DEFINITION.md): preconditions, permissions, validations, state transitions, affected records, inventory impact, financial impact, audit history, reversal/correction.

### 3.2 Configuration ownership

| Configuration class | Primary owner | Consumed by |
|---------------------|---------------|-------------|
| Product attribute schema (which fields exist) | CM-16 (schema) + CM-02 (values/use) | CM-04,05,06,07,10,11 |
| Locations / org structure | CM-01 | All location-aware modules |
| Barcode / label formats | CM-16 + CM-06 | CM-05,07,10 |
| Pricing policies & discount limits | CM-11 | CM-10 |
| Tax rules | CM-16 | CM-04,05,10,12,13 |
| Stock adjustment reasons | CM-16 + CM-08 | CM-07,08 |
| Return policies | CM-16 + CM-10 | CM-07,12 |
| Approval thresholds | CM-16 | CM-04,08,10,11,12 |
| Numbering conventions | CM-16 | All document-producing modules |
| Bank/Cash Account Master catalogue | **CM-16** (**DEC-NEW-08a Option A**); balances owned by **IAS** | IAS; CM-10/CM-12 commercial settlement |

### 3.3 Inventory governance (summary)

Owned jointly:

- **CM-07** — stock record, statuses, valuation, movement history ledger.
- **CM-08** — governed operations that change stock beyond receipt/sale.
- **CM-16** — reason codes, thresholds, approval policy.

Full status and control model: §5 (CM-07 / CM-08).

### 3.4 Operational finance distinctions

Per [CJ-C1 §8](./CJ-C1-PRODUCT-DEFINITION.md): cash-flow view, payment receipts, supplier payments, customer receivables, supplier payables, refunds, expenses, inventory costs and profitability remain **separate concepts**. CM-12 and CM-13 must not collapse them.

**Cost ownership:** CM-05 records receipt costs → CM-07 owns inventory cost basis and valuation → CM-11 may consume cost for margin context only and must not duplicate inventory cost ownership.  
**Reporting ownership:** CM-13 owns P&L calculations and store/consolidated profitability; CM-14 owns dashboards and cross-module reporting.

---

## 4. Module Definitions

Each module: Business Purpose · Problems Solved · Responsibilities · Capabilities · Records · Configuration · Dependencies · Boundaries · Importance · Scope notes.

---

### CM-01 — Organisation & Locations

**Business Purpose**  
Define the configurable organisational and location model so stock, sales and P&L can be attributed correctly — without hard-coding one customer's structure.

**Problems Solved**  
Ambiguous “where” for stock and performance; software that only fits one shop layout.

**Responsibilities**  
Own organisation and physical-location masters and their hierarchy within a deployment. Respect the CJ-C1 distinction between **customer/tenant**, **legal entity**, **organisation** and **physical locations**. Multi-entity and multi-tenant behaviour are **not fully defined** and must not be assumed complete.

**Capabilities**  
- Organisation profile (operating structure for the deployment)  
- Store directory and status  
- Warehouse / stockroom register  
- Location hierarchy (organisation → warehouse/stores → stock locations)  
- Store operating attributes needed for reporting (e.g. active/inactive)  
- Optional legal-entity reference when a single entity is configured (multi-entity **not** fully specified)

**Records Owned**  
Organisation · Store · Warehouse / Stock location · Location hierarchy links

**Configuration**  
Location model depth and codes are **[CJ Config]** / customer config. Product provides the model **[Core]**.

**Dependencies**  
CM-16 (numbering, access container)

**Boundaries**  
- Included: organisation structure and where the business holds/sells stock.  
- Not included: users/roles (CM-16 / future CJ-C3); inventory quantities (CM-07); fully defined multi-tenant or multi-entity platform behaviour.

**Importance**  
Core foundational.  
**Scope A:** Demo organisation + central warehouse + sample stores under one legal-entity assumption.  
**Scope B:** Configurable multi-location model; multi-entity / multi-tenant only if later defined and approved.

---

### CM-02 — Product & Catalogue Management

**Business Purpose**  
Define what the business sells: SKU identity, descriptive and plating attributes, categories, variants, images and catalogue presence.

**Problems Solved**  
Inconsistent product definitions; buying/selling against ambiguous items.

**Responsibilities**  
Own product master and sellable catalogue definition.

**Capabilities**  
- Product create/update  
- Unique SKU assignment  
- Category / subcategory / collection  
- Configurable imitation attributes (base material, plating, plating colour, finish, stone/decorative, design, size/variant)  
- Images  
- Active / inactive  
- Search and filter  
- Optional flag: individual-piece tracking enabled for SKU

**Records Owned**  
Product / SKU · Category · Collection · Variant · Catalogue entry

**Configuration**  
Which attribute fields are mandatory or shown is **[CJ Config]** via CM-16 attribute schema; values maintained in CM-02.

**Dependencies**  
CM-01 (optional default locations) · CM-16 (attribute schema, numbering) · CM-11 (price values may be maintained with product or via price list — boundary: CM-11 owns policy)

**Boundaries**  
- Included: what a product *is*.  
- Not included: stock quantity (CM-07); barcodes as physical issuance (CM-06); price policy engine (CM-11).

**Importance**  
Core.  
**Scope A:** Create/manage 30–50 imitation products.  
**Scope B:** Full catalogue governance.

---

### CM-03 — Supplier Management

**Business Purpose**  
Maintain suppliers as lasting trading parties for procurement and receipt.

**Capabilities**  
Supplier directory · profile · contacts · address · payment terms · status · purchase history view

**Records Owned**  
Supplier · Supplier terms

**Dependencies**  
CM-16

**Boundaries**  
Not PO (CM-04), not GRN (CM-05), not supplier payment posting (CM-12).

**Importance**  
Supporting.  
**Scope A/B:** Required master; depth grows in Scope B.

---

### CM-04 — Procurement Management

**Business Purpose**  
Decide and record what to buy before (or independent of) physical receipt.

**Capabilities**  
- Purchase order create / draft / submit / confirm  
- PO lifecycle (open, partial, closed, cancelled)  
- Expected delivery  
- Link PO lines to GRNs  
- Purchase returns to supplier **[Planned]** commercial depth  
- Approval when value exceeds threshold **[CJ Config]**

**Records Owned**  
Purchase Order · PO lines · Purchase return (to supplier)

**Dependencies**  
CM-03 · CM-02 · CM-11 (expected selling/context only) · CM-16 (approvals, numbering, tax display rules) — purchase expectation may reference cost without CM-11 owning inventory cost

**Boundaries**  
- Included: commitment to purchase.  
- Not included: physical receipt (CM-05); paying supplier (CM-12).  
- Direct GRN without PO remains allowed.

**Importance**  
Supporting overall; Core for multi-store/chain buying discipline. Wholesale/distributor depth (e.g. bulk ordering patterns, trade pricing) is **directional for Scope B** and **not committed to Scope A** — see CJ-C1 wholesale note.  
**Scope A:** PO list/create/fulfilil enough for Scenario A.  
**Scope B:** Approvals, returns, richer lifecycle; wholesale-specific capabilities only when separately approved.

**Transaction note**  
PO submit/approve/cancel and purchase return must use CJ-C1 §9 standard.

---

### CM-05 — Goods Receipt (GRN)

**Business Purpose**  
Record supplier deliveries into stock with correct quantities, costs and location.

**Capabilities**  
- Receive against PO or direct  
- Draft / complete GRN  
- Partial receipt  
- Invoice reference capture  
- Line quantities and purchase cost  
- Additional landed cost where applicable  
- GRN register, print/preview  
- Correction path for completed GRNs (no silent overwrite)

**Records Owned**  
GRN · GRN lines · Receipt cost elements (purchase cost, additional landed cost as recorded on receipt)

**Inventory impact**  
Draft: none. Complete: increase stock at receiving location **once**.

**Financial / cost impact**  
**Records receipt costs** on the GRN and posts cost information into inventory so **CM-07 can own the inventory cost basis and valuation**. Contributes to supplier payable obligation as configured (CM-12). CM-05 does **not** remain the long-term owner of inventory valuation.

**Dependencies**  
CM-02 · CM-03 · CM-04 (optional) · CM-01 · CM-07 · CM-16 (tax, numbering)

**Boundaries**  
Not barcode print (CM-06); not live stock ledger or ongoing inventory cost basis ownership (CM-07); not selling-price policy (CM-11).

**Importance**  
Core. Preserve/improve existing Receive Goods & GRN List in Scope A.

---

### CM-06 — Barcode & Tagging

**Business Purpose**  
Give products (and optional units) physical identity without changing stock quantity.

**Capabilities**  
- Load from GRN or inventory  
- SKU barcode generation  
- Optional individual-unit barcodes  
- Template selection / preview / print / reprint  
- Print status (e.g. Pending, Printed)

**Records Owned**  
Barcode / tag issuance record · Print batch · Print status

**Inventory impact**  
**None.** Printing must never create stock.

**Configuration**  
Label field sets and barcode formats **[CJ Config]** (CM-16 + CM-06). No HUID, purity or precious-metal fields.

**Dependencies**  
CM-02 · CM-05 · CM-07

**Importance**  
Core. Scope A: strip legacy precious fields from existing Print Barcode.

---

### CM-07 — Inventory Management

**Business Purpose**  
Maintain the single trustworthy account of stock: quantity (or units) by location, status, cost basis and movement history.

**Problems Solved**  
Inaccurate stock; no location view; no valuation; no audit trail of how stock changed.

**Responsibilities**  
Own the inventory record and inventory governance ledger. Consume stock-changing events from CM-05, CM-08, CM-10 (and returns).

**Capabilities**  
- Location-wise **stock balances** (and optional unit records)  
- On-hand **current statuses** (see below)  
- Availability checks for sale and transfer  
- Stock valuation (**owns inventory cost basis** received from CM-05 and maintained thereafter)  
- **Movement history** (complete trail of stock-affecting events)  
- Low-stock / reorder visibility  
- Search by SKU, name, barcode, location, on-hand status

#### Stock balances vs statuses vs movement history

| Concept | Owned here as |
|---------|----------------|
| **Stock balance** | On-hand quantity for SKU × location × on-hand status |
| **Current status** | On-hand condition of quantity (or unit) still in custody |
| **Movement history** | Event trail that explains how balances changed |

#### On-hand statuses (minimum)

| Status | Meaning |
|--------|---------|
| **Available** | Sellable / transferable at location |
| **Reserved** | Held for a pending sale or allocation |
| **In Transit** | Dispatched on transfer; not available at source or destination |
| **Damaged** | Unsellable pending write-off, return-to-supplier, or other disposition |
| **Hold** | Temporarily blocked from sale/transfer |

**Sold is not an on-hand balance status for SKU-level inventory.** A completed sale is a **movement** that **reduces** the stock balance. It is recorded in movement history (and may mark an individually tracked unit as terminal “Sold” for traceability). Sold quantity must not remain in Available or any other on-hand sellable bucket.

SKU-level tracking uses **quantities by on-hand status at location**. Piece-level tracking uses **per-unit status** only when enabled on the SKU.

Do not confuse catalogue “active/inactive” with inventory status.

#### Inventory governance controls

| Control | Requirement |
|---------|-------------|
| Movement history | Every stock-affecting event posts a history entry (receipt, transfer dispatch/receive, sale, return restock, adjustment, count variance, damage) |
| Reconciliation | System quantity is the baseline for physical count; variances resolve via CM-08 adjustments |
| Adjustment authority | CM-07 reflects adjustments; CM-08 owns the adjustment transaction; CM-16 owns reasons/thresholds |
| Correction of completed intake | Completed GRNs are not silently edited; corrections follow defined reversal/adjusting procedures |
| Dual control | Material adjustments and high-value corrections require approval per configuration |

**Records Owned**  
Inventory balance (SKU × location × on-hand status) · Optional unit record · Movement history · Inventory cost basis / valuation snapshot

**Financial impact**  
**Owns inventory cost basis and valuation** (fed by CM-05 receipt costs). Supplies COGS inputs to CM-13 when stock is sold. Does not record cash. Does not own selling-price policy (CM-11).

**Dependencies**  
CM-01 · CM-02 · CM-05 · CM-06 · CM-08 · CM-10 · CM-16

**Boundaries**  
- Included: stock balances, on-hand statuses, inventory cost basis/valuation, movement history.  
- Not included: transfer/count/adjust process documents (CM-08); selling (CM-10); selling-price/discount policy (CM-11); receipt document ownership (CM-05).

**Importance**  
Core.

---

### CM-08 — Stock Operations

**Business Purpose**  
Govern stock-changing operations other than supplier receipt and customer sale: transfer, count, adjustment, damage.

**Capabilities**  
- Stock transfer (Draft → Dispatched / In Transit → Received)  
- Transfer shortages / discrepancies on receipt  
- Physical stock count and reconciliation  
- Stock adjustment with reason codes  
- Damaged stock register and disposition path  
- Approval of adjustments / counts when thresholds require it

**Records Owned**  
Stock Transfer · Stock Count · Stock Adjustment · Damaged stock record

**Inventory impact**  
- Transfer dispatch: reduce source Available; increase In Transit (org total unchanged)  
- Transfer receive: reduce In Transit; increase destination Available  
- Adjustment / count variance: controlled qty change with reason  
- Damage: move to Damaged or write off per policy  

**Financial impact**  
Damage/write-off and shrinkage may affect inventory cost and P&L; transfers do **not** create sales/purchase or cash.

**Configuration**  
Adjustment reasons, count tolerances, approval thresholds **[CJ Config]** (CM-16).

**Dependencies**  
CM-07 · CM-01 · CM-16

**Boundaries**  
Does not own the live stock ledger (CM-07); triggers changes to it.

**Importance**  
Supporting for single-store; Core for multi-store. Required in Scope A for transfer scenarios; count/adjust/damage included per Blueprint.

**Transaction note**  
Each of transfer dispatch, transfer receive, count complete, adjustment post, damage post requires full CJ-C1 §9 specification in later detail work.

---

### CM-09 — Customer Management

**Business Purpose**  
Maintain customers as lasting relationships beyond a single sale; support walk-in without forced registration.

**Capabilities**  
Directory · profile · contacts · purchase/return history views · walk-in handling at sale

**Records Owned**  
Customer master

**Boundaries**  
Not the sale (CM-10); not receivables balance ownership (CM-12).

**Importance**  
Supporting. Scope A: directory + sale linkage.

---

### CM-10 — Sales & Billing

**Business Purpose**  
Sell at the counter with product-based pricing, configured tax and discounts, settlement, and governed returns.

**Capabilities**  
- Store/counter context  
- Customer or walk-in  
- Search / scan add to cart  
- Availability validation  
- Discounts within policy  
- Tax per configuration  
- Estimates / held sales  
- Finalise invoice  
- Split payment capture (configured modes — **no old-gold exchange**)  
- Sales register  
- Returns / refunds with inspection outcomes  

**Records Owned**  
Sales invoice · Cart/session · Estimate · Hold · Sales return

**Inventory impact**  
Complete sale reduces Available at selling location. Returns restock or hold/damage per return outcome — never automatic blind restock of damaged goods.

**Financial impact**  
Creates payment receipts and/or receivables; on return, records the **sales return** (revenue impact via CM-13 net sales) and may trigger a **refund** cash movement in CM-12 — the refund must not reduce revenue a second time.

**Configuration**  
Discount limits, return policy, payment modes, tax application **[CJ Config]** via CM-11 / CM-16.

**Dependencies**  
CM-02 · CM-07 · CM-09 · CM-11 · CM-12 · CM-01 · CM-16

**Importance**  
Core. Scope A: extend Quick Sale; include returns for Scenario F.

---

### CM-11 — Pricing & Discounts

**Business Purpose**  
Govern **product-based** selling-price and discount policy.  
**Explicitly excludes** metal rates, purity formulas and making-charge engines.

**Capabilities**  
- Selling price / price list  
- Discount policies and limits  
- Price change history  
- Approval thresholds for exceptional discounts (policy definition)  
- May **consume** purchase / inventory cost information (from CM-05/CM-07) for margin context only

**Records Owned**  
Price list / selling price definition · Discount policy · Price history

**Dependencies**  
CM-02 · CM-16 (tax interacts at sale; tax rates owned in CM-16) · may read cost from CM-07 (and receipt context from CM-05) without owning it

**Boundaries**  
- Included: selling prices and discount rules.  
- Not included: **inventory cost basis or valuation** (CM-07 owns; CM-05 records receipt costs); applying price on the invoice (CM-10 consumes); tax rate master (CM-16).  
- **Must not duplicate inventory cost ownership.**

**Importance**  
Core.

---

### CM-12 — Operational Finance

**Business Purpose**  
Provide operational financial management of money movement and obligations arising from trade — without becoming a general-ledger suite.

**Problems Solved**  
Scattered view of what was collected, paid, owed, refunded or expensed; confusion between cash, cost and profit.

#### Concept ownership (mandatory distinctions)

| Concept | CM-12 role |
|---------|------------|
| **Payment receipt** | Owns the receipt record against sale/customer |
| **Supplier payment** | Owns payment to supplier |
| **Customer receivable** | Owns operational outstanding customer balance |
| **Supplier payable** | Owns operational outstanding supplier balance |
| **Refund** | Owns refund record linked to return/overpay |
| **Expense** | Owns expense register entries (store or head office) |
| **Cash flow (ops view)** | Provides period movement views from the above — not bank reconciliation |
| **Inventory cost** | **Does not own** — CM-07 owns cost basis/valuation; CM-05 records receipt costs; CM-12 may read for context only |
| **Profitability / P&L** | **Does not own** — CM-13 owns P&L calculations; CM-14 may present them |

**Capabilities**  
- Payment register  
- Customer receivables view  
- Supplier payables view  
- Expense register and categories  
- Refund register  
- Store cash / payment summary  
- Head-office vs store expense attribution  

**Records Owned**  
Payment receipt · Supplier payment · Receivable balance · Payable balance · Refund · Expense

**Dependencies**  
CM-10 · CM-04/CM-05 · CM-09 · CM-03 · CM-01 · CM-16 · (reads inventory cost from CM-07 for context only)

**Boundaries**  
- Included: operational money and obligations.  
- Not included: full GL, bank reconciliation suite, payroll.  
- Not included: P&L statement ownership (CM-13).

**Importance**  
Supporting for spine; required for meaningful P&L demo.  
**Scope A:** sales payments, expenses, basic outstanding views.  
**Scope B:** fuller receivable/payable discipline and correction procedures.

---

### CM-13 — Store Performance & Profitability

**Business Purpose**  
Own store-wise and consolidated **Profit & Loss calculations** and profitability views derived from real transactions.

**Capabilities**  
- Multi-store overview  
- Store-wise inventory and sales summaries (performance context)  
- Store comparison  
- Store-wise P&L  
- Consolidated P&L  
- Period selection  

**Minimum P&L logic (business definitions)**  
- **Net Sales = Gross Sales − Discounts − Sales Returns.**  
- **Net sales exclude tax collected.** Tax collected is not revenue.  
- **Sales returns reduce revenue** through this net-sales calculation.  
- **Refunds are cash movements** (CM-12) and must **not** cause a second reduction in revenue.  
- Gross Profit = Net Sales − COGS (COGS from CM-07 inventory cost basis)  
- Operating Profit = Gross Profit − Store Operating Expenses − Allocated Head-Office Expenses (allocation basis explicit if used)  

Transfers excluded from sales/purchases. Figures from transactions only.

**Records Owned**  
P&L calculation definitions and store/consolidated profitability views (not source transactions)

**Dependencies**  
Reads CM-07, CM-10, CM-12 (and masters as needed)

**Boundaries**  
- Included: **P&L calculations** and store/consolidated profitability.  
- Not included: general dashboards and other cross-module operational reports (CM-14); posting stock or payments.  
- CM-14 may **present** profitability outputs but must not redefine CM-13 formulas.

**Importance**  
Core for management value. Required in Scope A.

---

### CM-14 — Reporting & Insights

**Business Purpose**  
Own **dashboards and cross-module operational reporting** beyond a single module’s local register and beyond P&L calculation ownership.

**Capabilities**  
Organisation dashboard · sales/inventory/purchase/stock-movement/product/category/store/expense reports · filters · export where useful · presentation of profitability outputs produced by CM-13

**Boundaries**  
- Included: dashboards and cross-module reports.  
- Not included: **P&L calculation ownership** (CM-13); module-specific working registers (stay with owning modules).  
- When showing profitability, CM-14 consumes CM-13 results — it does not invent alternate net-sales or profit formulas.

**Importance**  
Supporting. Scope A: dashboard + key reports from shared data.

---

### CM-15 — Notifications & Alerts

**Business Purpose**  
Surface operational events that need attention.

**Capabilities**  
Pending PO/GRN · low stock · transfer awaiting receipt · stock discrepancy · pending approvals · unsettled payments  

May be delivered via a shared notification centre rather than a heavy standalone app area.

**Importance**  
Supporting.

---

### CM-16 — Administration & Configuration Management

**Business Purpose**  
Provide the configuration and governance foundation that makes BOP reusable across customers — roles container, policies, tax, numbering, reason codes and audit — without baking one organisation into the product.

**Problems Solved**  
Hard-coded policies; inability to fit another imitation-jewellery business; weak control of who may do what; no consistent document numbering or audit.

#### Configuration catalogue (owned or co-owned here)

| Configuration area | CM-16 responsibility |
|--------------------|----------------------|
| **Product attribute schema** | Which catalogue fields exist / are required for imitation jewellery |
| **Locations model settings** | Rules for location types; works with CM-01 masters |
| **Barcode / label formats** | Template metadata and allowed field sets (with CM-06) |
| **Pricing policy hooks** | Links to CM-11 policies; stores approval thresholds for discount exceptions |
| **Discount limits** | Threshold configuration consumed by CM-10/CM-11 |
| **Tax rules** | Tax types, rates, applicability for imitation jewellery |
| **Stock adjustment reasons** | Controlled reason list for CM-08 |
| **Return policies** | Eligibility and outcome options consumed by CM-10/CM-07 |
| **Approval thresholds** | PO, discount, adjustment, return, expense limits |
| **Numbering conventions** | Document series for PO, GRN, transfer, invoice, expense, etc. |
| **Users & roles (container)** | Role assignment; enforcement detail owned by future CJ-C3 |
| **Business settings** | Org-level switches (e.g. allow GRN without PO; costing method selection) |
| **Payment-mode catalogue** | Assumed tender modes (cash/card/UPI/bank/other) — **not** Bank/Cash Account Masters |
| **Bank/Cash Account Master catalogue** | Commercial multiple cash and bank account identities (**DEC-NEW-08a Option A**); **IAS** owns balances |
| **Audit / activity policy** | Which actions must write audit history |

**Capabilities**  
Organisation settings · user/role management (commercial) / demo role simulation (prototype) · tax configuration · document numbering · policy editors above · commercial Bank/Cash Account Masters · audit history viewer · demo reset is a prototype concern (Blueprint), not a commercial ERP feature

**Records Owned**  
Configuration setting · Tax setup · Numbering series · Reason code lists · Policy records · Payment-mode catalogue · Bank/Cash Account Master catalogue (commercial) · Audit/activity entries (or policy for them) · User/role assignment records

**Dependencies**  
Foundational for all modules; CJ-C3 will define permission semantics; IAS consumes Bank/Cash Account Masters for balances/books.

**Boundaries**  
- Included: configuration and governance foundation.  
- Not included: price values themselves (CM-11); location master data entry day-to-day (CM-01); inventing precious-metal settings; cash/bank **balances** or bank reconciliation (IAS / **DEC-NEW-08**).

**Importance**  
Core foundational.  
**Scope A:** simulate roles; expose essential config needed for demo integrity; **Bank/Cash Account Master catalogue not mandatory** (pooled Cash/Bank GL allowed).  
**Scope B:** full configuration management for multi-customer product readiness, including multiple cash and bank account masters.

---

## 5. Module Dependency Map (Business Process)

```
                         ┌──────────────────────────────────────┐
                         │ CM-16 Administration & Configuration │
                         │ (policies, tax, numbering, approvals)│
                         └──────────────────────────────────────┘
                                            │
                         ┌──────────────────┴──────────────────┐
                         ▼                                     ▼
                  CM-01 Organisation & Locations        (underpins all)
                         │
         CM-02 Product    CM-03 Supplier
              │                │
              └───────┬────────┘
                      ▼
                 CM-04 Procurement ──optional──▶ CM-05 GRN ──▶ CM-07 Inventory
                      │                            │               ▲
                 CM-11 Pricing                     ▼               │
                      │                       CM-06 Barcode ───────┘
                      │                            │
                      │              CM-08 Stock Operations ───────▶ CM-07
                      │                            │
                 CM-09 Customer ──▶ CM-10 Sales ───┴──▶ CM-07
                      │                │
                      │                ▼
                      └────────▶ CM-12 Operational Finance
                                       │
                                       ▼
                               CM-13 Store Performance & P&L

               CM-14 Reporting  ◀── reads ── all modules
               CM-15 Alerts     ◀── events ── all modules
```

| From | To | Relationship |
|------|----|--------------|
| CM-03 | CM-04 | Orders placed on suppliers |
| CM-04 | CM-05 | Optional fulfilment by receipt |
| CM-05 | CM-07 | Receipt increases stock |
| CM-06 | CM-07 | Identity only; no qty change |
| CM-08 | CM-07 | Transfer/count/adjust/damage change custody/qty |
| CM-11 | CM-10 | Prices and discount rules applied at sale |
| CM-10 | CM-07 | Sale/return change stock |
| CM-10 / CM-05 | CM-12 | Settlements and payables/receivables |
| CM-12 expenses + CM-10 + CM-07 costs | CM-13 | Profitability |
| CM-16 | All | Configuration and governance |

---

## 6. End-to-End Workflow Index (Catalogue Level)

Detailed steps belong in future extensions of [`layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md`](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) (not authored in this batch). Index only:

| ID | Workflow | Primary modules |
|----|----------|-----------------|
| WF-01 | Product & supplier onboarding | CM-02, CM-03 |
| WF-02 | Procure to receive | CM-04, CM-05, CM-07 |
| WF-03 | Direct receive (no PO) | CM-05, CM-07 |
| WF-04 | Tag / barcode after receipt | CM-06 |
| WF-05 | Warehouse to store transfer | CM-08, CM-07 |
| WF-06 | Stock count & reconcile | CM-08, CM-07 |
| WF-07 | Adjustment / damage | CM-08, CM-07, CM-12/13 as applicable |
| WF-08 | Counter sale to settlement | CM-10, CM-11, CM-12, CM-07 |
| WF-09 | Sales return & refund | CM-10, CM-07, CM-12 |
| WF-10 | Supplier payment | CM-12 |
| WF-11 | Expense recording | CM-12 |
| WF-12 | Store & consolidated P&L | CM-13 |
| WF-13 | Correction of completed stock/finance document | Owning module + CM-16 audit |

Each workflow’s transactions must later satisfy CJ-C1 §9.

---

## 7. Rejected and Future Candidates

### 7.1 Rejected

| Candidate | Reason |
|-----------|--------|
| Metal rate / purity / HUID / old-gold modules | Outside CJ-C1 domain |
| Full GL / payroll / e-commerce storefront / manufacturing ERP | CJ-C1 out of scope |
| Hard-coded single-customer org module | Violates core vs config principle |

### 7.2 Future (not modules yet)

Repair/light service · advances/schemes · deeper franchise multi-entity · advanced BI · external accounting/payment integrations (touchpoints).

---

## 8. Quality Checklist

| Check | Result |
|-------|--------|
| CM-01–CM-16 used as commercial IDs | Pass |
| Historical numbering preserved in legacy docs | Pass — not modified |
| No metal-rate module | Pass — CM-11 product-based |
| Configuration management expanded in CM-16 | Pass |
| Inventory governance explicit; Sold not on-hand SKU status | Pass |
| Cost ownership CM-05 / CM-07 / CM-11 separated | Pass |
| CM-13 P&L vs CM-14 dashboards/reporting separated | Pass |
| Operational finance concepts distinct in CM-12/CM-13 | Pass |
| Transaction integrity standard referenced | Pass — CJ-C1 §9 |
| Core vs CJ config called out | Pass |
| Full per-module PRDs not produced in this batch | Pass |

---

## 9. Status and Next Step

| Item | Status |
|------|--------|
| CJ-C2 | **Ready for Product Owner Approval** |
| After approval | CJ-C3 Roles; selective workflow/rule extensions; then module depth for build-priority modules only. Do not start until approval is given. |

---

*End of CJ-C2 — Commercial Module Catalogue.*
