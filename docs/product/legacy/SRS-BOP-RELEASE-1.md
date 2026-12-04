# Software Requirements Specification — BOP (Back Office Portal)

**Product:** BOP — Back Office Portal
**Document type:** Software Requirements Specification (SRS)
**Release:** Release 1
**Audience:** Business owners, product team, developers, QA, UI/UX, project managers
**Date:** 19 July 2026
**Status:** Draft for client approval

**Purpose of this document:** Consolidate the approved product documentation suite into a single, client-facing specification that describes the complete BOP software product for Release 1 — what it is, the capabilities it provides, and the requirements it satisfies. This is a Software Requirements Specification, not a Product Requirements Document and not a Technical Design Document. It describes business behaviour and business outcomes only. It contains no database, API, framework, code-architecture, or deployment detail.

---

## 1. Document Control

### 1.1 Document Identity

| Attribute | Value |
|-----------|-------|
| Title | Software Requirements Specification — BOP (Back Office Portal) |
| Release covered | Release 1 |
| Product | BOP — Back Office Portal (jewellery business operations platform) |
| Document owner | Product Team |
| Classification | Client-facing specification |

### 1.2 Authoritative Sources

This SRS consolidates — and never contradicts — the following approved documents. Where this SRS summarises them, the source document remains authoritative for its own domain.

| Layer | Source document | Authoritative for |
|-------|-----------------|-------------------|
| Layer 0 | Product Intelligence Report | Observable prototype facts |
| Layer 0 | Business Workflow Catalogue (`03`) | Implemented processes |
| Layer 0 | Business Capability Catalogue (`04`) | Implemented capabilities |
| Layer 0 | Business Rules Catalogue (`05`, BR-001–BR-046) | Implemented business behaviour |
| Layer 0 | Documentation Consistency Review | Locked canonical terminology |
| Commercial | C1 — Product Definition | Scope, vision, principles, operating models |
| Commercial | C2 — Commercial Module Catalogue | Module architecture and ownership (M1–M13) |
| Commercial | C3 — Roles & Permissions | Business authorization model (R1–R8) |
| Module PRD | PRD-M1 — Procurement Management | Procurement behaviour |
| Module PRD | PRD-M2 — Inventory Management | Inventory behaviour |
| Module PRD | PRD-M5 — Barcode & Tagging | Identity and tagging behaviour |
| Module PRD | PRD-M6 — Sales Management | Counter-sale behaviour |

C4 (Product Roadmap) is intentionally deferred. This SRS introduces no roadmap or release-sequencing information beyond the Release 1 scope defined in §7.

### 1.3 Evidence Convention

Every capability statement in this document carries one of two markers. This discipline is inherited unchanged from the source suite and is never relaxed.

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 documentation |
| **[Planned]** | Reasonable commercial direction, defined but not yet implemented |

No **[Planned]** statement describes existing functionality. **[Planned]** functionality is never presented as delivered, and is never silently upgraded to **[Validated]**.

### 1.4 Revision History

| Version | Date | Author | Summary |
|---------|------|--------|---------|
| 1.0 | 19 July 2026 | Product Team | First complete SRS for BOP Release 1, consolidating Layer 0, C1–C3, and PRD-M1/M2/M5/M6 |

---

## 2. Introduction

BOP (Back Office Portal) is a jewellery business operations platform for the trade of gold, diamond, and other precious jewellery. It is the operational system of record for a jewellery retailer or wholesaler: it connects the point where jewellery **enters** the business to the point where it is **sold**, keeping an accurate account of stock, value, and status along the way.

This SRS defines BOP as a complete software product for Release 1. Rather than repeating each module's individual requirements, it organises the product by business capability, states what the delivered system does today, identifies what is planned, and traces each capability back to its owning module and primary source.

The prototype has **[Validated]** the core commercial spine end to end — supplier receipt → tagging → live inventory → counter sale → invoice. Release 1 delivers this validated spine and defines the supporting platform capabilities that surround it. Capabilities that are defined but not yet implemented are marked **[Planned]** throughout and are consolidated in §22 (Future Scope).

This document is deliberately business-first. It avoids technical depth so that business owners, product managers, developers, QA, and UI/UX practitioners can all rely on it as the single master software specification for Release 1.

---

## 3. Purpose

The purpose of this SRS is to serve as the single, agreed statement of the BOP software product for Release 1, suitable for:

- **Client approval** — a business-readable description of the software being purchased.
- **Project delivery** — a shared definition of scope, capabilities, and requirements.
- **Development reference** — an implementation-independent statement of required behaviour.
- **QA reference** — a basis for verifying delivered behaviour against agreed requirements.
- **Future maintenance** — a durable record of what the system does and why.

The document answers three questions for Release 1:

1. **What is the delivered system?** (§4–§12)
2. **What capabilities does it provide?** (§11–§15)
3. **What requirements does it satisfy?** (§15–§16, §24)

It intentionally does **not** define how the system is built. Architecture, data models, interfaces, and deployment are the responsibility of downstream technical roles and are out of scope for this specification.

---

## 4. Product Overview

BOP is defined by the business outcomes it supports, not by any screen, technology, or module. Its purpose is to give a jewellery business trustworthy control over what it holds, what it is worth, and how it moves.

At its heart is the **operational spine** — a continuous, jewellery-native chain that Release 1 delivers as validated functionality:

```
Supplier receipt  →  Tagging & identity  →  Live inventory  →  Counter sale  →  Invoice
   (Inventory)        (Barcode)              (Inventory)        (Sales)         (Sales)
```

Around this spine, BOP is structured as a set of coherent business modules that together make up a complete jewellery ERP. Release 1 delivers the validated spine and establishes the supporting platform capabilities (procurement, stock operations, product/catalogue, customer, supplier, pricing, accounts, reporting, notifications, and administration) as defined product capabilities, marked **[Planned]** where not yet implemented.

BOP is **jewellery-native**: purity, weight, making charges, hallmark/HUID, metal-rate sensitivity, and old-gold exchange are treated as core business concerns rather than afterthoughts. It is not a generic retail or accounting suite; it wins by being specifically good at jewellery operations.

**Delivered highlights for Release 1 (validated):**

- Record goods receipt from suppliers as Goods Received Notes (GRN), with jewellery-accurate detail (purity, weights, quantity, rate, tax, charges). **[Validated]**
- Maintain a searchable shipment log of all receipts. **[Validated]**
- Hold a live, valued view of stock across branches and locations with full movement history. **[Validated]**
- Give every piece a physical identity through barcode labels and jewellery tags. **[Validated]**
- Sell at the counter with jewellery-aware billing and real settlement, including old-gold exchange, and issue an invoice. **[Validated]**

**Defined supporting capabilities for Release 1 (planned):** procurement lifecycle, stock operations, customer and supplier masters, pricing and metal-rate governance, operational accounts, consolidated reporting, alerts, and system administration/governance. **[Planned]**

---

## 5. Business Context

Jewellery businesses handle high-value, individually distinct pieces. Each piece carries purity, weight, and often a hallmark identity (HUID), and its value moves with the metal rate. This makes manual registers error-prone and costly, and it makes trustworthy operational control a primary business need.

BOP exists to solve the operational problems a jewellery business faces daily. The following are business problems, not technology problems, and each is addressed within the product's module structure.

| Business problem | Why it matters | BOP response (Release 1) |
|------------------|----------------|--------------------------|
| Inaccurate stock records | High-value, distinct pieces make manual registers unreliable | Live inventory from point of receipt. **[Validated]** |
| Weak traceability of individual pieces | Each piece must be traced from receipt to sale | Barcode identity + movement history. **[Validated]** |
| Slow or inconsistent goods receipt | Receiving with correct weights, purity, tax, and charges is complex | Structured GRN capture. **[Validated]** |
| Disconnected counter selling | Sales must reflect true availability and jewellery pricing | Jewellery-aware counter sale. **[Validated]** |
| Limited visibility of stock value and movement | Owners need value on hand, availability, reservations, low stock | Inventory Overview (single view). **[Validated]**; multi-branch consolidation **[Planned]** |
| Fragmented surrounding operations | Procurement, stock control, customers, suppliers, pricing, and accounts are often handled outside any single system | Defined as supporting modules. **[Planned]** |
| Lack of governance and oversight | Growing businesses need role-appropriate access and an auditable trail | Authorization model + audit-friendly behaviour. **[Planned]** |

The unifying problem BOP addresses: a jewellery business needs **one trustworthy operational account** of its stock, value, and trade, instead of scattered registers, spreadsheets, and disconnected tools.

---

## 6. Product Vision

BOP becomes the dependable operational backbone for jewellery businesses — from a single store to a multi-branch chain — giving owners and staff accurate, real-time control over stock, value, and trade, with governance they can trust.

The vision is grounded and incremental:

- **Start from the validated core.** Receipt, tagging, inventory, and counter sale already work as a continuous chain. **[Validated]**
- **Grow outward into surrounding business functions** a jewellery operation needs to run completely, rather than adding unrelated breadth. **[Planned]**
- **Favour configurable business behaviour** so the same product serves different jewellery business models without bespoke rebuilds. **[Planned]**
- **Remain jewellery-native**, treating purity, weight, making charges, hallmark/HUID, metal-rate sensitivity, and old-gold exchange as first-class business concerns. **[Validated]** in the prototype's sale and receipt behaviour.

The product's guiding principles, which govern how Release 1 and later releases behave, are: business-first, jewellery-native, modular, configurable over hard-coded, scalable across business size, role-based, audit-friendly, and accuracy of stock and value. Where trade-offs arise, **business-first** and **accuracy of stock and value** are the tie-breakers.

---

## 7. Scope

### 7.1 Release 1 Scope Statement

Release 1 consists of the **validated commercial operational spine** together with the **supporting platform capabilities** defined in C1–C3. It is delivered as a single jewellery operations product.

**Delivered and validated in Release 1 — the operational spine:**

| Capability area | Owning module | Evidence |
|-----------------|---------------|----------|
| Bringing jewellery into the business (goods receipt / GRN) | M2 Inventory Management | **[Validated]** |
| Holding accurate live inventory (custody, status, valuation, movement) | M2 Inventory Management | **[Validated]** (single-view; multi-branch **[Planned]**) |
| Identifying and tagging pieces (barcode/tag identity) | M5 Barcode & Tagging | **[Validated]** |
| Selling at the counter (jewellery-aware billing, settlement, invoice) | M6 Sales Management | **[Validated]** |

**Defined as supporting platform capabilities in Release 1 (planned):** the surrounding modules that complete the jewellery ERP — Procurement (M1), Stock Operations (M3), Product & Catalogue (M4), Customer (M7), Supplier (M8), Pricing & Metal Rate (M9), Accounts & Financial Oversight (M10), Reporting & Insights (M11), Notifications & Alerts (M12), and System Administration & Governance (M13). These are specified so that their business behaviour, ownership, and boundaries are agreed, and are marked **[Planned]** wherever not yet implemented. **[Planned]**

### 7.2 Scope Boundaries

- The SRS covers **Release 1 only**.
- Validated functionality is delivered; planned functionality is specified but not delivered as part of the validated spine.
- No future module is promised as implemented. Future capabilities are clearly identified as **[Planned]** and consolidated in §22.
- No roadmap, phasing, or release-sequencing content is asserted (C4 deferred).

---

## 8. Out of Scope

The following are intentionally excluded from the product and from Release 1. They must not be read as present or implied.

### 8.1 Excluded from the Product (per C1 §5.2)

| Excluded area | Reason |
|---------------|--------|
| Non-jewellery retail / general-merchandise ERP | Outside the jewellery domain |
| Standalone financial accounting / general-ledger suite | BOP addresses accounts at an operational level and integrates outward for full accounting |
| Manufacturing / production-line management (heavy discipline) | Out of scope as a product; light job-work is only a future consideration |
| Human-resources, payroll, and workforce management | Out of scope |
| Customer-facing e-commerce storefront built and hosted by BOP | Out of scope as a product; online channels are only a business touchpoint |
| Any technical concern (infrastructure, deployment, data model, APIs, UI design) | Belongs to other roles; not a product responsibility |

### 8.2 Future Considerations (not committed, not in Release 1)

Named for transparency only; not approved and not defined as capabilities in this SRS: repair / light job-work handling, savings / purchase schemes and advances, manufacturing / job-work production, standalone old-gold buyback trading, deeper franchise governance, and advanced analytics / business intelligence. These are parked candidates that a future roadmap (C4) would sequence; they are **not** part of Release 1.

### 8.3 Planned-but-Not-Delivered in Release 1

All capabilities marked **[Planned]** in this document are defined for agreement but are **not** delivered as validated functionality in Release 1. §22 consolidates them.

---

## 9. Operating Models

BOP supports the business environments in which jewellery trade operates. These are business environments, not deployment architectures. The product preserves one operational identity — the jewellery-native intake-to-sale spine — across all of them, extended with the governance and breadth each larger model requires.

| Operating model | Business environment | Release 1 support |
|-----------------|----------------------|-------------------|
| Single-store operation | One location performing receipt, stock custody, and counter sales as one continuous operation | Core spine **[Validated]** |
| Multi-branch operation | Multiple stores under one business needing shared stock visibility, inter-branch movement, and consolidated oversight | Branch-aware structure defined; live consolidation **[Planned]** |
| Wholesale operation | Trade selling in volume to business customers, with procurement and supplier relationships central | **[Planned]** |
| Chain operation | Larger, centrally governed multi-location business needing standardised process and central reporting | **[Planned]** |
| Franchise operation | Central brand with independently operated outlets under shared standards and controls | **[Planned]** |

In a single store, one person may hold several business roles, subject to the separation-of-duties limits in §10.4. In multi-branch and chain operations, operational roles replicate per branch and central variants of management, pricing, and administration emerge. In franchise operations, roles are scoped to a business entity under central governance. The role *set* stays stable; its *distribution* scales.

---

## 10. Users and Roles

### 10.1 Authorization Model

BOP is role-based: work and authority align to business roles so people see and do only what their role warrants. Authority attaches to the role, not the individual. The model is governed by business ownership, least privilege, separation of duties, an approval hierarchy, auditability, delegation, and configurable authority. In the prototype there is **no authentication or access enforcement**, so the authorization model as a whole is **[Planned]**; the two prototype roles are preserved and extended.

### 10.2 Role Catalogue

Eight business roles cover all product responsibilities. Each role exists because specific module responsibilities require an owner.

| Role | Authority level | Primary responsibility | Evidence |
|------|-----------------|------------------------|----------|
| R1 Business Owner / Proprietor | Executive | Pricing authority (M9), management reporting (M11), governance authority (M13) | **[Planned]** |
| R2 Store / Branch Manager | Managerial | Product & catalogue (M4); oversight of Inventory, Stock Operations, Sales; branch-level approvals | **[Validated]** |
| R3 Procurement Officer | Managerial–Operational | Procurement (M1) and supplier management (M8) | **[Planned]** |
| R4 Inventory Executive | Operational | Goods receipt and live stock (M2); tagging (M5); executes stock operations (M3) | **[Validated]** |
| R5 Sales Executive | Operational | Counter sales (M6) and customer management (M7) | **[Planned]** |
| R6 Accountant / Finance Officer | Support | Operational financial oversight (M10) | **[Planned]** |
| R7 System Administrator | System | Administration & governance (M13), notifications platform (M12), reporting platform (M11) | **[Planned]** |
| R8 Auditor / Compliance Reviewer | Support (independent) | Independent review across all modules; owns no transacting responsibility | **[Planned]** |

The two prototype roles — **Store Manager** (R2) and **Inventory Executive** (R4) — are **[Validated]** and preserved; the remaining roles are **[Planned]** commercial roles.

### 10.3 Permission Philosophy

Permissions are expressed as **business authorities**, not screen actions. Each authority attaches to roles through their responsibilities: **View**, **Operate**, **Approve**, **Override**, **Configure**, **Audit**, and **Export**. Scope of authority is always bounded by the role's responsibilities, the branch/entity the role operates in, and configured thresholds. A role never holds an authority for a module it has no responsibility in, except View/Audit where oversight requires it.

### 10.4 Separation of Duties and Approvals

Responsibilities that create business risk if combined are held by different roles, and the actor of a sensitive action is never its approver. Key separations and approvals (all **[Planned]** as an enforced model):

- Placing purchases (R3) vs paying suppliers (R6).
- Ordering goods (R3) vs receiving goods (R4).
- Executing a stock adjustment/write-off (R4) vs approving it (R2/R1).
- Selling (R5) vs approving discounts or returns on that sale (R2).
- Creating customer/supplier masters (R5/R3) vs financial settlement to them (R6).
- Administering configuration/roles (R7) vs auditing them (R8).

Approvals apply to out-of-policy discounts, sales returns, stock adjustments and write-offs, high-value transfers, metal-rate and price changes, high-value purchase orders, supplier-terms changes, and configuration/role changes. Thresholds are business-configurable within System Administration & Governance (M13).

---

## 11. Functional Overview

Release 1 is presented here by **business capability**. Each capability names its owning module so responsibilities never blur. Detailed requirements appear in §15 and traceability in §24.

| # | Capability | Owning module | What it does | Release 1 evidence |
|---|-----------|---------------|--------------|--------------------|
| 1 | **Procurement** | M1 Procurement Management | Decide what to buy and place/track purchase orders with suppliers | **[Planned]** |
| 2 | **Inventory** | M2 Inventory Management | Receive goods (GRN) and maintain live stock — custody, status, valuation, movement | **[Validated]** |
| 3 | **Stock Operations** | M3 Stock Operations | Transfers, counts, and adjustments that change stock beyond receipt and sale | **[Planned]** |
| 4 | **Product & Catalogue** | M4 Product & Catalogue Management | Define items, categories, metal/purity, and the sellable catalogue | **[Planned]** (attributes/catalogue **[Validated]**) |
| 5 | **Barcode & Identity** | M5 Barcode & Tagging | Give each piece a unique physical identity and printable tag | **[Validated]** |
| 6 | **Sales** | M6 Sales Management | Complete counter sales with jewellery billing, settlement, and invoice | **[Validated]** |
| 7 | **Customer** | M7 Customer Management | Maintain the customer master, loyalty, and history | **[Planned]** (context **[Validated]**) |
| 8 | **Supplier** | M8 Supplier Management | Maintain the supplier master, terms, and history | **[Planned]** (context **[Validated]**) |
| 9 | **Pricing** | M9 Pricing & Metal Rate Management | Govern metal rates, making charges, price lists/MRP, and discount policy | **[Planned]** (concepts **[Validated]**) |
| 10 | **Accounts** | M10 Accounts & Financial Oversight | Operational receivables, payables, settlement records, and outward accounting feed | **[Planned]** |
| 11 | **Reporting** | M11 Reporting & Insights | Cross-module and consolidated reporting and dashboards | **[Planned]** |
| 12 | **Notifications** | M12 Notifications & Alerts | Operational alerts and reminders across modules | **[Planned]** (indicator concept **[Validated]**) |
| 13 | **Administration** | M13 System Administration & Governance | Branches/entities, configuration, tax setup, document numbering | **[Planned]** |

**Ownership discipline (fixed across the product):** Procurement owns acquisition. Inventory owns stock. Barcode owns identity. Sales owns customer transactions. Pricing owns pricing. Accounts owns accounting. Reporting owns enterprise analytics. Administration owns configuration. No capability listed above may absorb another's responsibility.

---

## 12. Module Overview

Each module has exactly one business purpose, one primary role owner, and mutually exclusive record ownership. For modules with a standalone PRD (M1, M2, M5, M6) the SRS summarises; for other modules it summarises from C2 only and adds no new functional depth.

### 12.1 M1 — Procurement Management **[Planned]**
Decide what jewellery and materials to buy and place purchase orders with suppliers, controlling commitment before goods arrive. Owns purchase orders, purchase line items, and purchase returns to supplier, and the purchase lifecycle (open → partially fulfilled → closed / cancelled). Triggers goods receipt (performed by M2) and payables (owned by M10); never owns stock, identity, pricing, or accounting. Primary owner: R3. Supporting overall; core for wholesale/chain.

### 12.2 M2 — Inventory Management **[Validated]**
Bring jewellery into the business and maintain one trustworthy account of live stock from receipt onward. Owns the GRN and line items, the inventory item/stock piece, stock status, custody/location assignment, movement history, and inventory valuation snapshot. Owns goods receipt, live custody and valuation, status (Available, Reserved, Transferred, Sold, Repair, Hold), and traceability. Primary owner: R4; oversight R2. Core — the operational heart of the ERP and the most validated part of the prototype.

### 12.3 M3 — Stock Operations **[Planned]**
Govern the controlled activities that change stock beyond receipt and sale — inter-branch transfers, physical counts, adjustments, and damaged/lost stock handling — so the live inventory record stays accurate over time. Owns stock transfer, stock count, stock adjustment, and damage/loss records; triggers status/custody changes in M2. Primary owner (executes): R4; approvals R2/R1. Supporting; essential for multi-branch accuracy.

### 12.4 M4 — Product & Catalogue Management **[Planned]** (attributes/catalogue **[Validated]**)
Define what jewellery the business deals in — descriptive identity, categorisation, jewellery attributes (metal, purity), and the sellable catalogue. Owns the item/product master, product category, metal/purity definition, and catalogue entry. Primary owner: R2. Core master-data foundation referenced by Inventory, Barcode, Pricing, and Sales.

### 12.5 M5 — Barcode & Tagging **[Validated]**
Give every jewellery piece a unique physical identity through barcode labels and jewellery tags linked to received goods. Owns tag/label definition and template selection, print queue/batch, and label print status (Pending, Printed). Owns identity only — not stock, valuation, status, or custody. Primary owner: R4. Core — physical identity underpins accurate inventory and sale of individual pieces.

### 12.6 M6 — Sales Management **[Validated]**
Sell jewellery at the counter with jewellery-aware billing and settlement, and manage the trade around the sale. Owns the sales invoice, sale transaction / cart session, estimate, and sales return/credit. Consumes stock availability, identity, pricing, customer, and accounting; triggers the Sold outcome (owned by M2) and settlement records (owned by M10); never owns them. Primary owner: R5; oversight R2. Core — it realises revenue and completes the operational spine.

### 12.7 M7 — Customer Management **[Planned]** (context **[Validated]**)
Maintain customers as a lasting relationship — identity, history, and loyalty — beyond a single sale. Owns the customer master, loyalty profile, and wishlist. Primary owner: R5. Supporting; the counter can transact walk-in without it.

### 12.8 M8 — Supplier Management **[Planned]** (context **[Validated]**)
Maintain suppliers as a lasting relationship — identity, terms, and history — supporting procurement and receipt. Owns the supplier master and supplier terms. Primary owner: R3. Supporting; receipt can record a supplier reference without the full master.

### 12.9 M9 — Pricing & Metal Rate Management **[Planned]** (concepts **[Validated]**)
Govern how jewellery is priced — metal rates, making charges, price lists/MRP, and discount policy — so pricing is consistent, current, and jewellery-native. Owns the metal rate, making-charge/pricing scheme, price list/MRP definition, and discount policy. Primary owner: R1. Core — a defining jewellery-native concern that directly enables Sales.

### 12.10 M10 — Accounts & Financial Oversight **[Planned]**
Provide operational financial oversight of the trade — receivables, payables, settlement records, and the feed to full accounting — without becoming a standalone accounting suite. Owns the payment/receipt record, receivable, payable, and operational financial entry. Primary owner: R6. Supporting; the spine can run before full financial oversight is present.

### 12.11 M11 — Reporting & Insights **[Planned]**
Give management cross-module visibility through consolidated reports and dashboards spanning modules and locations. Owns report and dashboard definitions and the enterprise-wide reporting platform capability; it does not own per-module reports (which belong to their owning module) or source data. Primary consumer: R1; platform maintained by R7. Supporting.

### 12.12 M12 — Notifications & Alerts **[Planned]** (indicator concept **[Validated]**)
Keep staff and customers informed of business events through timely operational alerts and reminders. Owns the notification/alert rule and alert event log and the cross-module notification platform capability; the business data that triggers alerts is owned by the source modules. Primary owner: R7. Supporting.

### 12.13 M13 — System Administration & Governance **[Planned]**
Provide the foundational setup that lets the business operate under BOP across one or many locations and entities — organisational structure, business configuration, tax setup, and document numbering. Owns the branch/location, business entity, configuration setting, tax setup, and document numbering series. Provides the container within which the C3 authorization model is applied. Primary owner (executes): R7; governance authority R1. Core (foundational).

### 12.14 Module Relationships (business dependencies only)

```
                 M13 System Administration & Governance
              (branches, entities, configuration, tax) — foundation
                                   │ underpins
                                   ▼
  M8 Supplier ─▶ M1 Procurement ─────────┐
                                          ▼
  M4 Product & Catalogue ─▶  M2 Inventory Management  ◀─ M3 Stock Operations
            │                     │        ▲
            └────▶ M5 Barcode & Tagging ───┘ (tagged, held stock)
                                   │
  M9 Pricing & Metal Rate ─▶ M6 Sales Management ◀─ M7 Customer
                                   │
                                   ▼
                     M10 Accounts & Financial Oversight

  M11 Reporting & Insights   ◀─ reads ─   all operational & master modules
  M12 Notifications & Alerts ◀─ events ─  all operational & master modules
```

---

## 13. Business Workflows

Release 1 delivers the five validated workflows that form the continuous jewellery operations chain. Each is described in business language. Detailed process steps and rules live in the Business Workflow Catalogue and Business Rules Catalogue and are referenced, not restated.

### 13.1 The End-to-End Operational Spine **[Validated]**

```
Supplier
  ↓
Receive Goods            → Goods Received Note (Draft or Completed)
  ↓
GRN List                 → shipment log: review, print, edit drafts
  ↓
Print Barcode            → jewellery tags / barcodes issued
  ↓
Inventory Overview       → custody, valuation, reserve, transfer, low stock, movement history
  ↓
Quick Sale               → counter sale, split-payment settlement
  ↓
Sales Invoice
```

### 13.2 Receive Goods **[Validated]**
Records jewellery received from a supplier as a GRN capturing supplier, invoice, warehouse, receiving employee, an optional purchase-order reference, received line items (purity, weights, quantity, rate), and applicable taxes/charges, producing a receipt valuation. A GRN may be saved as Draft, saved as Completed, or completed with a print action. On completion, stock is recorded as received. Primary user: Inventory Executive.

### 13.3 GRN List (Shipment Log) **[Validated]**
A searchable, filterable log of all GRNs with receipt KPIs (total receipts, value received, completed, drafts). Users locate receipts; inspect metadata, items, and the financial breakdown; and act — print, bulk print, export selected, discard drafts (drafts only), reopen a draft, or start a new receipt. Primary user: Store Manager.

### 13.4 Print Barcode **[Validated]**
From a selected GRN, loads the received pieces for labelling; the operator selects items, sets label copies, chooses a template, previews the tag, selects a destination printer with calibration, and prints (selected, all, or a single item). Printing marks items Printed and is reflected as a "Tagged & Barcoded" stage in inventory movement history. Primary user: Inventory Executive.

### 13.5 Inventory Overview **[Validated]**
A live view of stock across branches and locations with stock KPIs (total items, inventory value, available, reserved, low stock). Users find pieces by barcode, category, purity, HUID, or status; inspect properties, custody, valuation, and movement history; and take in-module actions such as reserve/unreserve and export. Primary user: Store Manager.

### 13.6 Quick Sale **[Validated]**
The counter-sales workflow: identify a customer (registered, inline-registered, or walk-in); find jewellery by catalogue search or tag scan; add available pieces to the cart; bill with making charges, rupee discount, and 3% jewellery GST; optionally hold the sale or save an estimate; check out with split payment (Cash, UPI/QR, Card, Old Gold Exchange, Gift Voucher/Coupon); and finalise the invoice only when fully settled. On completion, the sold pieces are reflected as Sold in inventory. Primary user: Store Manager (counter operation).

### 13.7 Planned Workflow Extensions
Commercial workflows for the planned modules (procurement lifecycle, transfers/counts/adjustments, customer and supplier management, pricing governance, accounts, reporting, notifications, administration) are **[Planned]** and will be added by extending the Business Workflow Catalogue when their owning module is delivered. They are not part of the validated Release 1 spine.

---

## 14. Major Use Cases

Business scenarios in business language. Validated use cases are delivered in Release 1; planned use cases are defined for agreement.

### 14.1 Procure Inventory — **[Planned]**
A Procurement Officer selects a supplier, creates a purchase order for required items and quantities, obtains approval where the value exceeds a configured threshold, and tracks the order through its lifecycle until goods are received or the order is cancelled. Owning module: M1.

### 14.2 Receive Inventory — **[Validated]**
An Inventory Executive records a supplier delivery as a GRN — capturing invoice, warehouse, received items with weights and purity, and applicable tax and charges — reviews the receipt valuation, and completes the receipt so the pieces enter live stock. Receipt may reference a purchase order or proceed without one. Owning module: M2.

### 14.3 Create Barcode Identity — **[Validated]**
An Inventory Executive selects the source GRN, reviews the received pieces, chooses a tag template and content options (optionally MRP and HUID), previews the tag, and prints labels — giving each piece a physical identity and marking it Printed. Owning module: M5.

### 14.4 Search Inventory — **[Validated]**
A Store Manager searches live stock by barcode, category, purity, HUID, or status; inspects a piece's properties, custody, valuation, and movement history; and reserves or releases a piece as needed. Owning module: M2.

### 14.5 Sell Products — **[Validated]**
A counter operator identifies the customer (or walk-in), adds available pieces to the cart, applies jewellery pricing and any in-policy discount, and reviews the total. Owning module: M6 (consuming M2 availability, M5 identity, M9 pricing, M7 customer context).

### 14.6 Generate Invoice — **[Validated]**
On full settlement, the operator finalises the sale, which issues the sales invoice, clears the counter session, and triggers the Sold outcome in inventory. Owning module: M6.

### 14.7 Record Payment — **[Validated]** (capture) / **[Planned]** (financial posting)
At checkout, the operator allocates payment across supported tender types — including old-gold value as a tender — until the balance is covered. Sales captures the tender as a business process; financial posting and receivables are owned by Accounts (M10) and are **[Planned]**. Owning module: M6 (capture); M10 (posting).

### 14.8 Additional Planned Use Cases
Transfer stock between branches, perform a physical stock count, record a stock adjustment (M3); register/maintain a customer or supplier (M7/M8); set metal rates and pricing (M9); reconcile receivables and payables (M10); view consolidated management reports (M11); receive low-stock and threshold alerts (M12); configure branches, tax, and numbering (M13). All **[Planned]**.

---

## 15. Functional Requirements

Functional requirements are organised by business capability and reference module ownership. To avoid duplication, they are stated at capability level rather than re-listing every module PRD requirement; the module PRDs remain authoritative for full requirement detail, and §24 provides traceability. Each requirement carries an evidence marker.

### 15.1 Procurement (M1) — **[Planned]**

| ID | Requirement | Evidence |
|----|-------------|----------|
| FR-PROC-01 | Select a supplier and create a purchase order with items, quantities, and expected terms | **[Planned]** |
| FR-PROC-02 | Require approval for purchase orders above a configured value; the actor is never the approver | **[Planned]** |
| FR-PROC-03 | Track the purchase lifecycle (open → partially fulfilled → closed / cancelled), including revisions and partial delivery | **[Planned]** |
| FR-PROC-04 | Trigger goods receipt against a purchase order; the receipt is performed by Inventory, and a GRN may reference the originating PO or proceed without one | **[Planned]** trigger; PO-reference-on-GRN **[Validated]** (BR-005) |
| FR-PROC-05 | Record purchase returns to supplier, delegating stock effect to Inventory and financial effect to Accounts | **[Planned]** |
| FR-PROC-06 | Search and inspect purchase orders by supplier, status, date, or value | **[Planned]** |

### 15.2 Inventory (M2) — **[Validated]**

| ID | Requirement | Evidence |
|----|-------------|----------|
| FR-INV-01 | Create a GRN with required shipment fields (Supplier, Invoice Number, Invoice Date, Warehouse) and optional PO, receiving employee, and notes | **[Validated]** (BR-004, BR-005) |
| FR-INV-02 | Record received line items by scan/search or manual entry, with quantity in pieces and gross/net weight in grams; editable/removable before save | **[Validated]** (BR-006, BR-007, BR-009, BR-010) |
| FR-INV-03 | Compute a receipt valuation with tax type (GST 18%, GST 3% jewellery, or No Tax), other charges, and discount, taxed on the discounted subtotal plus other charges; amounts in ₹ | **[Validated]** (BR-008, BR-011, BR-012, BR-013) |
| FR-INV-04 | Save a GRN as Draft, Completed, or Completed-with-print; on completion, record received stock in live inventory; discard in-progress drafts | **[Validated]** (BR-001, BR-002, BR-003, BR-014) |
| FR-INV-05 | Present a searchable, filterable shipment log with receipt KPIs and per-receipt detail; act on receipts (print, bulk print, export, reopen draft, discard draft) | **[Validated]** (BR-014–BR-017) |
| FR-INV-06 | Provide a live inventory view searchable by barcode, category, purity, HUID, or status, with stock KPIs and per-piece detail | **[Validated]** (BR-018) |
| FR-INV-07 | Manage stock status: reserve an Available piece and release a Reserved one; reflect Sold, Transferred, Repair, and Hold set by owning activities | **[Validated]** (BR-018, BR-019) |
| FR-INV-08 | Maintain stock valuation and export a full inventory valuation report | **[Validated]** |
| FR-INV-09 | Maintain movement history for each piece (Received → Tagged & Barcoded → Transferred → current custody/outcome) | **[Validated]** (BR-022) |
| FR-INV-10 | Identify low stock (validated demo heuristic: gross weight below 5.0 g); configurable threshold planned | **[Validated]** heuristic (BR-021); configurable rule **[Planned]** |
| FR-INV-11 | Export selected stock records and the valuation report | **[Validated]** |

### 15.3 Barcode & Identity (M5) — **[Validated]**

| ID | Requirement | Evidence |
|----|-------------|----------|
| FR-BAR-01 | Begin a print session from a selected GRN (Draft or Completed), inheriting the read-only received date | **[Validated]** (BR-023, BR-024, BR-025) |
| FR-BAR-02 | Load and review the GRN's pieces for labelling with barcode, attributes, weights, and label status | **[Validated]** |
| FR-BAR-03 | Assign each piece a unique physical identity; automatic unique generation and duplicate prevention planned | Issuance **[Validated]**; unique generation **[Planned]** |
| FR-BAR-04 | Select items, set label copies per item, and show a running copy total; print actions require a selection | **[Validated]** (BR-027, BR-028) |
| FR-BAR-05 | Compose the tag from a chosen template with barcode, item code, description, purity, weights, and brand, and optional MRP and HUID lines; preview before printing | **[Validated]** (BR-029, BR-030) |
| FR-BAR-06 | Select destination printer and job-level calibration | **[Validated]** |
| FR-BAR-07 | Print selected, all, or a single item immediately; printing sets label status to Printed and is reflected as a tagging stage in inventory | **[Validated]** (BR-026, BR-032) |
| FR-BAR-08 | Save a draft print queue and resume it later; add a custom barcode item beyond loaded GRN lines | **[Validated]** (BR-031, BR-033) |
| FR-BAR-09 | Scan a tag to identify the matching piece; reprint a single tag | **[Validated]** in-list scan; broader verification and controlled replacement **[Planned]** |
| FR-BAR-10 | Detect and prevent assigning or printing a duplicate identity | **[Planned]** |

### 15.4 Sales (M6) — **[Validated]**

| ID | Requirement | Evidence |
|----|-------------|----------|
| FR-SAL-01 | Identify the buyer before checkout: select a registered customer, register inline, or continue walk-in; show registered-customer context | **[Validated]** (BR-034, BR-035, BR-036) |
| FR-SAL-02 | Find jewellery by catalogue search/filter or by scanning a tag | **[Validated]** search; scan-to-identify consumes M5 |
| FR-SAL-03 | Add only In-Stock pieces to the cart; refuse Reserved pieces | **[Validated]** (BR-037) |
| FR-SAL-04 | Bill the cart with Subtotal, Making Charges, rupee Discount, 3% jewellery GST (on the discounted base), and Grand Total | **[Validated]** (BR-039, BR-040) |
| FR-SAL-05 | Place a sale on hold or save a priced estimate without payment (non-empty cart required) | **[Validated]** (BR-038, BR-041, BR-042) |
| FR-SAL-06 | Allocate split payment across Cash, UPI/QR, Card, Old Gold Exchange, and Gift Voucher/Coupon, showing amount paid and remaining balance; old-gold is a tender only | **[Validated]** (BR-043) |
| FR-SAL-07 | Finalise only when fully settled; issue the invoice, clear the session, and trigger the Sold outcome in inventory; partial payment cannot finalise | **[Validated]** (BR-044, BR-045, BR-046) |
| FR-SAL-08 | Clear an in-progress sale without side effects on stock or finance | **[Validated]** (BR-046) |
| FR-SAL-09 | Fulfil a reservation into a sale for the reserving customer | **[Planned]** |
| FR-SAL-10 | Record a sales return/credit against a completed sale, delegating stock and financial effects | **[Planned]** |
| FR-SAL-11 | Search and inspect completed sales and invoices | **[Planned]** |

### 15.5 Supporting Platform Capabilities — **[Planned]**

Stated at capability level from C2; no new functional depth is introduced beyond the source documents.

| ID | Capability requirement | Owning module | Evidence |
|----|------------------------|---------------|----------|
| FR-STK-01 | Perform inter-branch transfers, physical counts, adjustments, and damaged/lost stock handling, changing the inventory record under approval | M3 | **[Planned]** |
| FR-PRD-01 | Define items, categories, metal/purity, and the sellable catalogue as shared master data | M4 | **[Planned]** (attributes/catalogue **[Validated]**) |
| FR-CUS-01 | Maintain the customer master, loyalty, and wishlist beyond the sale moment | M7 | **[Planned]** (context **[Validated]**) |
| FR-SUP-01 | Maintain the supplier master, terms, and history | M8 | **[Planned]** (context **[Validated]**) |
| FR-PRC-01 | Govern metal rates, making charges, price lists/MRP, and discount policy | M9 | **[Planned]** (concepts **[Validated]**) |
| FR-ACC-01 | Maintain receivables, payables, settlement records, and the outward accounting feed | M10 | **[Planned]** |
| FR-REP-01 | Provide cross-module and consolidated multi-branch reporting and dashboards | M11 | **[Planned]** |
| FR-NOT-01 | Raise operational alerts and reminders (e.g. low stock, pending actions, thresholds) across modules | M12 | **[Planned]** (indicator concept **[Validated]**) |
| FR-ADM-01 | Configure branches/entities, business configuration, tax setup, and document numbering; host the authorization model | M13 | **[Planned]** |

---

## 16. Business Rules Summary

Release 1 behaviour is governed by the **46 validated business rules (BR-001–BR-046)** in the Business Rules Catalogue, which remain the authoritative source and are referenced, not redefined, here. Coverage:

| Capability | Rules | Count | Evidence |
|------------|-------|-------|----------|
| Inventory Management (M2) | BR-001 – BR-022 | 22 | **[Validated]** |
| Barcode & Tagging (M5) | BR-023 – BR-033 | 11 | **[Validated]** |
| Sales Management (M6) | BR-034 – BR-046 | 13 | **[Validated]** |

Rule categories: Document, Status, Tax, Validation, Workflow, Inventory, Barcode, Sales, Customer, and Payment rules. Illustrative anchors that shape Release 1 behaviour:

- A GRN requires Supplier, Invoice Number, Invoice Date, and Warehouse; a purchase order is optional (BR-004, BR-005).
- Received quantity is in pieces; weights are in grams; monetary values are in ₹ (BR-006, BR-007, BR-008).
- A GRN is Draft or Completed; only Drafts can be discarded and reopened (BR-014, BR-015, BR-016).
- A stock piece holds exactly one status among Available, Reserved, Transferred, Sold, Repair, Hold (BR-018).
- Tagging begins from a GRN; label status is Pending or Printed, distinct from stock status (BR-023, BR-026).
- Checkout requires a selected or walk-in customer; only In-Stock pieces are sellable (BR-034, BR-035, BR-037).
- Sales billing applies making charges and 3% jewellery GST; a sale finalises only when fully settled (BR-039, BR-044, BR-045).

New commercial rules for planned modules are **[Planned]** and will be added by extending the Business Rules Catalogue (continuing the BR-nnn numbering) when their owning module is delivered. This SRS introduces no new rule text.

---

## 17. Non-Functional Requirements

Stated in business language. These qualities apply to delivered functionality and are targets for planned functionality.

| # | Quality | Requirement |
|---|---------|-------------|
| NFR-01 | **Accuracy** | Stock counts, custody, status, valuation, billing, tender allocation, and invoice totals must reflect reality; accuracy of stock and value takes priority over convenience. |
| NFR-02 | **Traceability** | Any piece must be traceable from receipt through custody to sale or current outcome; purchases must be traceable order-to-receipt when procurement is delivered. |
| NFR-03 | **Auditability** | Significant business actions (receipt, status change, tagging, sale, discount, adjustment, approval) must be attributable and reviewable, supporting oversight of high-value goods. |
| NFR-04 | **Reliability** | No completed receipt, tag record, or completed sale/invoice should be lost; drafts, held sales, and estimates must be safely resumable. |
| NFR-05 | **Performance** | Goods receipt, inventory lookup, tag printing, and counter transactions should feel immediate for typical shipment, stock, and transaction sizes. |
| NFR-06 | **Business continuity** | Receiving, stock lookup, labelling, and counter selling are operational essentials and must remain dependable during business hours. |
| NFR-07 | **Scalability** | Behaviour must hold across high volumes and multiple branches and entities; multi-branch live consolidation is **[Planned]**. |
| NFR-08 | **Security & authorization** | Access aligns to business roles with least privilege, separation of duties, and approval hierarchy; authentication and enforcement are **[Planned]** (absent in the prototype). |
| NFR-09 | **Compliance (jewellery context)** | Respect weights in grams, values in ₹, HUID hallmark identity, and applicable jewellery tax context; issue compliant invoices. |
| NFR-10 | **Identity uniqueness** | No two pieces may share an active barcode identity; automatic unique generation and duplicate prevention are **[Planned]**. |
| NFR-11 | **Usability** | Workflows should be fast, forgiving, and unambiguous — clear Draft/Completed and Pending/Printed states, obvious required vs optional fields, and confident review before committing print or settlement. |
| NFR-12 | **Configurability** | Business behaviour (tax, pricing, branch rules, thresholds, numbering) should be adjustable to the business rather than hard-coded; configuration is owned by Administration (M13) and is **[Planned]**. |

---

## 18. Assumptions

- The business trades primarily in jewellery (gold, diamond, precious pieces).
- Individual pieces carry business-significant attributes (purity, weights, HUID, making charges). **[Validated]**
- Weights are recorded in grams and monetary values in Indian Rupees. **[Validated]** (BR-007, BR-008)
- The business operates under a jewellery tax and hallmark environment (e.g. GST, HUID). **[Validated]** as context
- Old-gold exchange is a normal part of settlement. **[Validated]**
- Receiving may occur with or without a purchase order. **[Validated]** (BR-005)
- A business may hold stock across one or many branches/locations under shared ownership or brand.
- Business roles differ in authority and responsibility.
- Stock and value accuracy are the business's primary trust requirement.
- Master data and configuration (items, pricing, branches, tax, numbering) are supplied by their owning modules (M4, M9, M13); several of these are **[Planned]**.

---

## 19. Constraints

- **Prototype nature of the validated baseline.** The prototype used in-session mock data with no persistence, simulated print output, placeholder scanner/search input, and no authentication. Validated behaviour is demonstrated behaviour; true persistence, live multi-branch data, device integration, and access enforcement are **[Planned]**.
- **Ownership discipline.** Each responsibility belongs to exactly one module; capabilities must not absorb one another (see §11, §12).
- **Evidence discipline.** Validated and Planned markers must be preserved; Planned functionality is never presented as delivered.
- **Documentation authority.** This SRS must not contradict Layer 0, C1–C3, or PRD-M1/M2/M5/M6; those remain authoritative for their domains.
- **No technical design.** This document excludes database, API, framework, code-architecture, and deployment content by design.
- **Jewellery domain boundary.** The product is jewellery-specific; non-jewellery retail, full accounting, manufacturing, HR/payroll, and BOP-hosted e-commerce are excluded (§8).
- **C4 deferred.** No release sequencing or roadmap content is asserted.

---

## 20. Dependencies

### 20.1 Internal (inter-module) Dependencies
The operational spine depends on master and configuration modules that are **[Planned]**: Inventory and Barcode reference item definitions (M4); Sales consumes pricing (M9), customer context (M7), availability and identity (M2/M5); all modules reference branch/tax/numbering configuration (M13); Accounts (M10) consumes settlement and receipt outcomes; Reporting (M11) and Notifications (M12) read from all modules. Where a dependency is **[Planned]**, the validated spine operates with the demonstrated behaviour (e.g. pricing and tax as demonstrated in the prototype) until the owning module is delivered.

### 20.2 External Business Touchpoints
BOP interacts with outside systems and devices as **business integrations** (business need and outcome only; no technical interface is defined here).

| Touchpoint | Business purpose | Evidence |
|------------|------------------|----------|
| Barcode / label printers | Print jewellery tags so pieces carry identity | Concept **[Validated]** (print simulated); device integration **[Planned]** |
| Barcode scanners | Identify pieces during receipt, labelling, and sale | Concept **[Validated]** (placeholder input); device integration **[Planned]** |
| Payment ecosystem | Accept and settle counter payments | Methods **[Validated]**; gateway connection **[Planned]** |
| GST / tax ecosystem | Apply and account for jewellery tax | Context **[Validated]**; external connection **[Planned]** |
| Accounting systems | Pass operational financial outcomes to full books | **[Planned]** |
| SMS / email / messaging | Communicate with customers and staff | **[Planned]** |
| E-commerce / online channels | Reflect stock and trade with online channels | **[Planned]** |
| Weighing scales | Capture accurate weights | **[Planned]** (weight is **[Validated]** as core data) |

The presence of a touchpoint defines a business need, not a commitment to a specific integration in Release 1.

---

## 21. Risks

| # | Risk | Business impact | Mitigation |
|---|------|-----------------|------------|
| R-01 | Planned functionality misread as delivered | Client expectation mismatch | Strict **[Validated]**/**[Planned]** marking; §22 consolidates planned scope |
| R-02 | No persistence in the validated baseline | Data not retained until commercial build | Persistence is a defined **[Planned]** requirement for delivery |
| R-03 | Absence of authentication/access enforcement in the baseline | High-value operations lack access control | Authorization model (C3) is **[Planned]** for the commercial build; enforce before production use |
| R-04 | Duplicate barcode identities | Two pieces sharing an identity breaks traceability | Duplicate-identity detection (FR-BAR-10) is a defined **[Planned]** guarantee |
| R-05 | Multi-branch inaccuracy before live consolidation | Stock drift across locations | Stock Operations (M3) and live consolidation are **[Planned]**; single-store spine is validated first |
| R-06 | Fixed demo values (e.g. 5.0 g low-stock heuristic, ₹3 lakh high-value filter) treated as final policy | Misaligned thresholds | Configurable thresholds via M13 are **[Planned]** |
| R-07 | Device integration gaps (printers, scanners, scales) | Manual workarounds at receipt/label/sale | Touchpoints are defined; device integration is **[Planned]** |
| R-08 | Ownership blur across modules during delivery | Duplicated or conflicting behaviour | Ownership discipline fixed in §11–§12 and traceability in §24 |

---

## 22. Future Scope

The following are defined but **[Planned]** (not delivered as validated functionality in Release 1). They are consolidated here for transparency and must not be read as present.

### 22.1 Planned Modules and Capabilities
Procurement lifecycle (M1); stock operations — transfers, counts, adjustments, damage/loss (M3); product & catalogue master (M4); customer master, loyalty, wishlist (M7); supplier master and terms (M8); pricing and metal-rate governance (M9); operational accounts — receivables, payables, settlement, accounting feed (M10); consolidated reporting and dashboards (M11); notifications and alerts (M12); system administration & governance — branches/entities, configuration, tax, numbering, and the authorization model (M13).

### 22.2 Planned Enhancements to Validated Modules
- **Inventory:** configurable low-stock definition; live multi-branch consolidated stock; live valuation from current metal rates; batch/lot and multi-invoice receipts; richer traceability timeline. **[Planned]**
- **Barcode:** automatic unique generation with duplicate prevention; controlled tag replacement; broader tag verification; QR/RFID/NFC options; mobile and networked printing. **[Planned]**
- **Sales:** reservation fulfilment; returns/credits; sales history and enquiry; digital receipts; loyalty and gift cards at the counter. **[Planned]**

### 22.3 Future Considerations (not committed)
Repair / light job-work; savings/purchase schemes and advances; manufacturing / job-work production; standalone old-gold buyback trading; deeper franchise governance; advanced analytics / BI. These are parked candidates for a future roadmap (C4) and are neither approved nor defined as capabilities here.

---

## 23. Glossary

Canonical terms are locked by the Documentation Consistency Review and C1; they are not redefined here, only listed for reader convenience.

| Term | Meaning |
|------|---------|
| BOP (Back Office Portal) | The jewellery business operations platform defined by this document |
| Operational spine | The core intake-to-sale flow: supplier receipt → tagging → live inventory → counter sale → invoice |
| Jewellery-native | Behaviour treating purity, weight, making charges, hallmark/HUID, metal-rate sensitivity, and old-gold exchange as core concerns |
| Operating model | A business environment BOP supports (single-store, multi-branch, wholesale, chain, franchise) |
| Branch / location | A physical place where the business holds stock or trades |
| Business entity | A distinct operating unit under ownership or franchise |
| GRN (Goods Received Note) | The record of a supplier shipment and its valuation |
| Receive Goods | The workflow that records a supplier delivery as a GRN |
| GRN List | The shipment log of all Goods Received Notes |
| Inventory Overview | The live stock view (navigation label in the prototype: Stock Overview) |
| Print Barcode | The workflow that issues jewellery tags/labels from a GRN |
| Quick Sale | The counter-sales workflow |
| HUID | Hallmark Unique Identification of a jewellery piece |
| MRP | Maximum Retail Price |
| Making charges | The labour/craftsmanship component of jewellery price |
| Old-gold exchange | Old-gold value accepted as a tender at checkout |
| Stock status | Available · Reserved · Transferred · Sold · Repair · Hold |
| Label status | Pending · Printed |
| GRN status | Draft · Completed |
| Sales catalogue availability | In Stock · Reserved |
| Walk-in | A counter buyer not registered in the customer base |
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 |
| **[Planned]** | Reasonable commercial direction, not yet implemented |

---

## 24. Traceability Matrix

### 24.1 Capability → Owning Module → Primary Source

| Business capability | Owning module | Primary source | Release 1 evidence |
|---------------------|---------------|----------------|--------------------|
| Procurement lifecycle | M1 | PRD-M1 | **[Planned]** |
| Inventory availability & receipt | M2 | PRD-M2 | **[Validated]** |
| Stock operations (transfer/count/adjust) | M3 | C2 (M3) | **[Planned]** |
| Product & catalogue master | M4 | C2 (M4) | **[Planned]** (attributes/catalogue **[Validated]**) |
| Barcode identity | M5 | PRD-M5 | **[Validated]** |
| Sales completion | M6 | PRD-M6 | **[Validated]** |
| Customer relationship | M7 | C2 (M7) | **[Planned]** (context **[Validated]**) |
| Supplier relationship | M8 | C2 (M8) | **[Planned]** (context **[Validated]**) |
| Pricing & metal rate | M9 | C2 (M9) | **[Planned]** (concepts **[Validated]**) |
| Accounts & financial oversight | M10 | C2 (M10) | **[Planned]** |
| Reporting & insights | M11 | C2 (M11) | **[Planned]** |
| Notifications & alerts | M12 | C2 (M12) | **[Planned]** |
| Administration & governance | M13 | C2 (M13) | **[Planned]** |

### 24.2 Requirement Group → Module → Rules → Source

| Requirement group | Module | Governing rules | Primary source |
|-------------------|--------|-----------------|----------------|
| FR-PROC-01…06 | M1 | (planned; BR-005 referenced) | PRD-M1 |
| FR-INV-01…11 | M2 | BR-001 – BR-022 | PRD-M2 |
| FR-BAR-01…10 | M5 | BR-023 – BR-033 | PRD-M5 |
| FR-SAL-01…11 | M6 | BR-034 – BR-046 | PRD-M6 |
| FR-STK / PRD / CUS / SUP / PRC / ACC / REP / NOT / ADM | M3, M4, M7–M13 | (planned; to extend `05`) | C2 |

### 24.3 Validated Workflow → Capability → Module → Source

| Validated workflow | Capability | Module | Source |
|--------------------|-----------|--------|--------|
| Receive Goods | Inventory | M2 | Workflow Catalogue / PRD-M2 |
| GRN List | Inventory | M2 | Workflow Catalogue / PRD-M2 |
| Inventory Overview | Inventory | M2 | Workflow Catalogue / PRD-M2 |
| Print Barcode | Barcode & Identity | M5 | Workflow Catalogue / PRD-M5 |
| Quick Sale | Sales | M6 | Workflow Catalogue / PRD-M6 |

### 24.4 Role → Primary Module Ownership → Source

| Role | Primary module(s) | Source |
|------|-------------------|--------|
| R1 Business Owner | M9 (pricing), M11 (reporting consumer), M13 (governance authority) | C3 |
| R2 Store / Branch Manager | M4; oversight of M2, M3, M6 | C3 |
| R3 Procurement Officer | M1, M8 | C3 |
| R4 Inventory Executive | M2, M5; executes M3 | C3 |
| R5 Sales Executive | M6, M7 | C3 |
| R6 Accountant / Finance Officer | M10 | C3 |
| R7 System Administrator | M13, M12, M11 (platform) | C3 |
| R8 Auditor / Compliance Reviewer | Independent review of M1–M13 | C3 |

---

## 25. Appendix

### 25.1 Source Document Register

| Ref | Document | Role in this SRS |
|-----|----------|------------------|
| Layer 0 | Product Intelligence Report | Observable prototype facts |
| Layer 0 | Business Workflow Catalogue (`03`) | Validated workflows |
| Layer 0 | Business Capability Catalogue (`04`) | Validated capabilities |
| Layer 0 | Business Rules Catalogue (`05`) | BR-001–BR-046 |
| Layer 0 | Documentation Consistency Review | Canonical terminology lock |
| C1 | Product Definition | Scope, vision, principles, operating models |
| C2 | Commercial Module Catalogue | Modules M1–M13, ownership, relationships |
| C3 | Roles & Permissions | Roles R1–R8, authorization model |
| PRD-M1 | Procurement Management | M1 requirements |
| PRD-M2 | Inventory Management | M2 requirements |
| PRD-M5 | Barcode & Tagging | M5 requirements |
| PRD-M6 | Sales Management | M6 requirements |

### 25.2 Release 1 Delivery Summary

| Area | Status in Release 1 |
|------|---------------------|
| Operational spine (M2 Inventory, M5 Barcode, M6 Sales) | **[Validated]** — delivered |
| Business rules BR-001–BR-046 | **[Validated]** — govern delivered behaviour |
| Validated roles (R2 Store Manager, R4 Inventory Executive) | **[Validated]** as roles; enforcement **[Planned]** |
| Supporting platform modules (M1, M3, M4, M7–M13) | **[Planned]** — defined, not delivered as validated |
| Persistence, authentication/access control, device integration | **[Planned]** |
| C4 roadmap / release sequencing | Deferred — not asserted |

### 25.3 Evidence Discipline Statement

Every capability in this SRS is marked **[Validated]** or **[Planned]**. Validated items are demonstrated in the prototype and recorded in Layer 0. Planned items are defined commercial direction and are not delivered as validated functionality in Release 1. No Planned item has been upgraded to Validated, and no evidence has been invented. Where this SRS summarises a source document, that source remains authoritative for its domain.

---

*End of Software Requirements Specification — BOP (Back Office Portal), Release 1.*
