# C1 — Product Definition

**Product:** BOP — Back Office Portal  
**Document type:** Strategic product definition  
**Audience:** Product leadership, business sponsors, solution architects, UX designers, delivery leads, documentation specialists  
**Role:** Product Strategist  
**Date:** 19 July 2026  
**Position in suite:** First commercial document (C1) under the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md)  

**Purpose:** Define commercial BOP as a product — what it is, who it serves, the problems it solves, the boundaries it holds, and the principles that govern future product decisions. This document establishes the product boundary that all later documentation (C2 onward) must respect.

**This is a strategic document, not a functional specification.** It does not define modules, capabilities, workflows, rules, requirements, or any technical design.

---

## Sources and Evidence Basis

This document draws only on the approved suite and treats it as verified fact:

| Source | Used for |
|--------|----------|
| [Product Intelligence Report](../layer-0/BOP-PRODUCT-INTELLIGENCE.md) | Observable prototype facts |
| [Business Workflow Catalogue](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) | Implemented processes |
| [Business Capability Catalogue](../layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md) | Implemented capabilities and named future areas |
| [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) | Implemented business behaviour |
| [Documentation Consistency Review](../layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md) | Locked canonical terminology |
| [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md) | Scope and structure of this document |

**Evidence convention used throughout this document:**

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 documentation |
| **[Planned]** | Reasonable commercial product direction; not yet implemented |

No **[Planned]** statement should be read as existing functionality.

---

## 1. Product Overview

BOP (Back Office Portal) is a **jewellery business operations platform** for the trade of gold, diamond, and other precious jewellery. It exists to run the day-to-day back-office of a jewellery business: bringing stock into the business, identifying and tracking each piece, holding accurate live inventory, and selling at the counter.

In business terms, BOP is the operational system of record for a jewellery retailer or wholesaler. It connects the point where jewellery **enters** the business to the point where it is **sold**, keeping an accurate account of stock, value, and status along the way.

The prototype has **[Validated]** the core commercial spine of this idea end to end: supplier receipt → tagging → live inventory → counter sale → invoice. The commercial product extends this same spine into a complete ERP that governs the surrounding operations a jewellery business depends on — procurement, stock control, customer and supplier management, pricing, accounts, and management oversight — **[Planned]**.

BOP is defined by the **business outcomes** it supports, not by any screen, technology, or module. Its purpose is to give a jewellery business trustworthy control over what it holds, what it is worth, and how it moves.

---

## 2. Product Vision

**Vision:** BOP becomes the dependable operational backbone for jewellery businesses — from a single store to a multi-branch chain — giving owners and staff accurate, real-time control over stock, value, and trade, with governance they can trust.

The vision is grounded and incremental:

- Start from the **[Validated]** operational core (receipt, tagging, inventory, counter sale) that already works as a continuous chain.
- Grow outward into the surrounding business functions a jewellery operation needs to run completely, rather than adding unrelated breadth **[Planned]**.
- Favour **configurable business behaviour** so the same product serves different jewellery business models without bespoke rebuilds **[Planned]**.
- Remain **jewellery-native**: purity, weight, making charges, hallmark/HUID, metal-rate sensitivity, and old-gold exchange are first-class business concerns, not afterthoughts **[Validated]** as commercial concerns in the prototype's sale and receipt behaviour.

The vision deliberately avoids becoming a generic retail or accounting suite. BOP wins by being **specifically good at jewellery operations**, not by being broad.

---

## 3. Target Customers

BOP is intended for businesses whose primary trade is jewellery. The following segments fit the product vision:

| Segment | Description | Fit |
|---------|-------------|-----|
| **Single jewellery retailer** | One store handling receipt, stock, and counter sales | Core fit — matches the **[Validated]** operational spine directly |
| **Multi-branch retailer** | Several stores under one business needing shared stock visibility and transfers | Strong fit — requires branch-aware operations **[Planned]** |
| **Jewellery wholesaler** | Supplies jewellery to trade customers in volume | Strong fit — requires trade-oriented purchase and sale handling **[Planned]** |
| **Jewellery chain** | Larger multi-location operation needing central control and standardised process | Strong fit — requires central governance and reporting **[Planned]** |
| **Franchise operation** | Central brand with independently operated outlets under shared standards | Fit with controls — requires multi-entity governance and standardised configuration **[Planned]** |

**Primary business personas** observed in the prototype are the **Inventory Executive** and the **Store Manager** **[Validated]**. The commercial product will serve additional business roles (for example ownership, purchase, accounts, and counter sales staff), defined later in **C3 — Roles & Permissions**. This document does not enumerate roles.

**Not a target:** businesses outside the jewellery trade, pure e-commerce sellers with no back-office stock operations, and pawn/finance-only operators. These fall outside the product vision.

---

## 4. Business Problems

BOP addresses operational problems that jewellery businesses face daily. These are business problems, not technology problems.

| Business problem | Why it matters to a jewellery business |
|------------------|----------------------------------------|
| **Inaccurate stock records** | High-value, individually distinct pieces make manual registers error-prone and costly; the business must know exactly what it holds. **[Validated]** intake and live stock address this at the core. |
| **Weak traceability of individual pieces** | Each piece has purity, weight, and often HUID; the business must trace a piece from receipt through custody to sale. **[Validated]** through receipt → tagging → inventory movement history. |
| **Slow or inconsistent goods receipt** | Receiving against supplier invoices with correct weights, purity, tax, and charges is complex and must be consistent. **[Validated]** in Receive Goods. |
| **Disconnected counter selling** | Selling must reflect true availability, jewellery pricing (making charges, metal value, GST), and real settlement including old-gold exchange. **[Validated]** in Quick Sale. |
| **Limited visibility of stock value and movement** | Owners need to see value on hand, availability, reservations, and low stock across locations. **[Validated]** in Inventory Overview for a single view; multi-branch breadth is **[Planned]**. |
| **Fragmented surrounding operations** | Procurement, stock transfers/counts, customer and supplier records, returns, pricing, and accounts are often handled outside any single system, causing reconciliation pain. Addressing this cohesively is **[Planned]**. |
| **Lack of governance and oversight** | Growing businesses need role-appropriate access, approvals, and an auditable trail of who did what. **[Planned]** as a commercial concern. |

The unifying problem: a jewellery business needs **one trustworthy operational account** of its stock, value, and trade — instead of scattered registers, spreadsheets, and disconnected tools.

---

## 5. Product Scope

This section defines the **product boundary** for all future documentation. C2 and later documents must operate within it.

### 5.1 In Scope

The commercial product covers the operational running of a jewellery business:

- **Bringing jewellery into the business** — receiving goods from suppliers with jewellery-accurate detail. **[Validated]**
- **Identifying and tagging pieces** — barcode/tag identity linking physical stock to records. **[Validated]**
- **Holding accurate live inventory** — custody, status, valuation, and movement of stock. **[Validated]** for a single view; multi-location breadth **[Planned]**.
- **Selling at the counter** — jewellery-aware billing and settlement, including old-gold exchange. **[Validated]**
- **Procurement and supplier trade** — purchasing and supplier relationships as complete operations. **[Planned]**
- **Stock control operations** — transfers, counts, and adjustments as complete operations. **[Planned]**
- **Customer management** — customer records and history as a complete operation beyond the sale moment. **[Planned]**
- **Pricing and metal-rate handling** — governing how jewellery is priced. **[Planned]**
- **Accounts and financial oversight of operations** — at a business-operations level. **[Planned]**
- **Management reporting and operational alerts** — visibility and notification of business events. **[Planned]**
- **Multi-branch, chain, and franchise operation** — running the above across locations and entities under shared governance. **[Planned]**

Precise module and capability definitions for these areas belong to **C2**, not here.

### 5.2 Out of Scope

The following are intentionally excluded from the product vision:

- **Non-jewellery retail or general merchandise ERP.**
- **Standalone financial accounting suite** intended to replace a full accounting/GL package; BOP addresses accounts at an operational level and integrates outward for full accounting (see §10).
- **Manufacturing plant / production-line management** as a heavy discipline (light job-work handling may be a Future Consideration — see §5.3).
- **Human-resources, payroll, and general workforce management.**
- **Customer-facing e-commerce storefront** as a product BOP itself builds and hosts (BOP may connect to such channels as a touchpoint — see §10).
- **Any technical concern** — infrastructure, deployment, data model, APIs, and UI design are out of scope for the product definition and belong to other roles.

### 5.3 Future Consideration

Areas that may fit the vision but are not committed until validated by strategy and demand:

| Area | Note |
|------|------|
| **Repair and light job-work handling** | Common in jewellery retail; may be included if scoped as operations, not manufacturing. |
| **Savings/purchase schemes and advances** | Widely used in jewellery retail; candidate for later inclusion. |
| **Manufacturing / job-work production** | Only if a clear jewellery-operations boundary can be held. |
| **Deeper franchise governance** | Beyond baseline multi-entity operation, subject to demand. |
| **Advanced analytics / business intelligence** | Beyond core operational reporting. |

Future Consideration items are **not** promises. They are parked candidates, revisited when C4 (Product Roadmap) sequences releases.

---

## 6. Product Principles

These principles govern future product decisions. They are business principles, not implementation directives.

| Principle | Meaning for the product |
|-----------|-------------------------|
| **Business-first** | Every feature must solve a real jewellery-business problem. Business value drives inclusion, not technical possibility. |
| **Jewellery-native** | Purity, weight, making charges, hallmark/HUID, metal-rate sensitivity, and old-gold exchange are treated as core business concerns, not add-ons. |
| **Modular** | The product grows as coherent business modules with clear purpose and boundaries, so the business adopts what it needs. |
| **Configurable over hard-coded** | Business behaviour (tax, pricing, branch rules, document handling) should be adjustable to the business, avoiding bespoke rebuilds for each customer. |
| **Scalable across business size** | The same product serves a single store through to a multi-branch chain or franchise, without changing its operational identity. |
| **Role-based** | Work and authority align to business roles, so people see and do only what their role warrants. |
| **Audit-friendly** | Significant business actions are traceable, supporting trust, accountability, and oversight of high-value goods. |
| **Accuracy of stock and value** | Where trade-offs arise, the product favours a trustworthy account of stock and value over convenience shortcuts. |

When future product decisions conflict, these principles are the tie-breakers — led by **business-first** and **accuracy of stock and value**.

---

## 7. Operating Models

BOP must support the business environments in which jewellery trade operates. These are **business environments**, not deployment architectures.

| Operating model | Business environment BOP must support |
|-----------------|----------------------------------------|
| **Single-store operation** | One location performing receipt, stock custody, and counter sales as one continuous operation. **[Validated]** as the core spine. |
| **Multi-branch operation** | Multiple stores under one business needing shared stock visibility, inter-branch movement, and consolidated oversight. **[Planned]** |
| **Wholesale operation** | Trade selling in volume to business customers, with procurement and supplier relationships as central activities. **[Planned]** |
| **Chain operation** | Larger, centrally governed multi-location business needing standardised process and central reporting. **[Planned]** |
| **Franchise operation** | Central brand with independently operated outlets under shared standards and controls, requiring multi-entity governance. **[Planned]** |

Across all models, the product should preserve one operational identity: the same jewellery-native intake-to-sale spine, extended with the governance and breadth each larger model requires. How that governance is expressed (roles, permissions, configuration) belongs to C2 and C3.

---

## 8. Business Assumptions

Only assumptions necessary to define the product are listed. Implementation assumptions are excluded.

| Assumption | Rationale |
|------------|-----------|
| The business trades primarily in jewellery (gold, diamond, precious pieces). | Defines the product's domain and its jewellery-native principle. |
| Individual pieces carry business-significant attributes (purity, weight, HUID, making charges). | **[Validated]** in prototype receipt, tagging, and sale behaviour; underpins traceability and pricing. |
| The business operates under a jewellery tax and hallmark environment (e.g. GST, HUID). | **[Validated]** as commercial context (3% jewellery GST, HUID handling in prototype). |
| Old-gold exchange is a normal part of settlement. | **[Validated]** in prototype checkout; a defining jewellery-trade behaviour. |
| A business may operate one or many locations under shared ownership or brand. | Justifies multi-branch, chain, and franchise operating models. |
| Business roles differ in authority and responsibility. | Justifies role-based governance as a product principle; detail deferred to C3. |
| Stock and value accuracy are the business's primary trust requirement. | Sets the guiding trade-off for future product decisions. |

Assumptions that cannot yet be confirmed for a given customer (for example the exact tax regime or franchise governance depth) are handled through the **configurable** principle rather than hard-coded here.

---

## 9. Business Glossary

This section **extends** the locked prototype glossary only where commercial terminology is required. It does **not** redefine canonical terms already fixed in the [Documentation Consistency Review](../layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md) (e.g. GRN, Receive Goods, GRN List, Inventory Overview, Print Barcode, Quick Sale, Inventory Management, Barcode Management, Sales Management, Inventory Executive, Store Manager, and the locked status values). Those remain authoritative as defined there.

Commercial terms introduced at product-definition level:

| Term | Commercial meaning (product-level) |
|------|-----------------------------------|
| **BOP (Back Office Portal)** | The jewellery business operations platform defined by this document. |
| **Operating model** | A business environment BOP supports (single-store, multi-branch, wholesale, chain, franchise). |
| **Operational spine** | The core intake-to-sale flow: supplier receipt → tagging → live inventory → counter sale → invoice. |
| **Jewellery-native** | Product behaviour that treats purity, weight, making charges, hallmark/HUID, metal-rate sensitivity, and old-gold exchange as core business concerns. |
| **Branch / location** | A physical place where the business holds stock or trades; basis for multi-location operating models. |
| **Business entity** | A distinct operating unit under ownership or franchise, for multi-entity governance. |
| **External business touchpoint** | A business-level interaction between BOP and an outside system or device (see §10). |
| **Validated (evidence marker)** | Demonstrated in the prototype and recorded in Layer 0. |
| **Planned (evidence marker)** | Reasonable commercial direction, not yet implemented. |

Definitions of module-, capability-, workflow-, or rule-level terms are deferred to their owning documents.

---

## 10. External Business Touchpoints

BOP interacts with outside systems and devices to run jewellery operations. These are described purely as **business integrations** — the business need and the business outcome. No technical interface, protocol, or API is defined here; those belong to the Solution Architect, and integration detail belongs to the owning module in C2.

| Touchpoint | Business purpose | Evidence |
|------------|------------------|----------|
| **Barcode / label printers** | Print jewellery tags and labels so physical pieces carry business identity. | Tag preview and printer selection are **[Validated]** as business concepts; the prototype simulated print output (no actual print integration), so device integration is **[Planned]**. |
| **Barcode scanners / scanner input** | Identify pieces quickly during receipt, labelling, and sale. | Scan-capable input fields are **[Validated]** as a business concept; the prototype used placeholder search input, so device integration is **[Planned]**. |
| **Payment ecosystem** | Accept and settle counter payments (cash, card, UPI/QR, vouchers, old-gold value). | **[Validated]** as business settlement methods; external gateway connection is **[Planned]**. |
| **GST / tax ecosystem** | Apply and account for jewellery tax obligations correctly. | **[Validated]** as tax context; external tax-system connection is **[Planned]**. |
| **Accounting systems** | Pass operational financial outcomes to the business's accounting for full books. | **[Planned]** |
| **SMS / email / messaging providers** | Communicate with customers and staff (e.g. confirmations, alerts). | **[Planned]** |
| **E-commerce / online sales channels** | Reflect stock and trade with online channels the business may operate. | **[Planned]** |
| **Weighing scales** | Capture accurate weights for jewellery during operations. | **[Planned]** (weight is **[Validated]** as core data; direct device capture is planned). |

The presence of a touchpoint here defines a **business need**, not a commitment to a specific integration in a specific release. Sequencing of integrations is governed by C4.

---

## 11. Validation Checklist

| Check | Result |
|-------|--------|
| No duplicate information from Layer 0 | Pass — Layer 0 is referenced, not restated; canonical terms are not redefined |
| No module-level functional behaviour | Pass — no modules, capabilities, workflows, or rules defined |
| No implementation details | Pass — no architecture, data, API, or UI content |
| Product boundaries are clear | Pass — §5 defines In Scope / Out of Scope / Future Consideration as the governing boundary |
| Vision aligns with a commercial jewellery ERP | Pass — §2 and §7 target jewellery operations across operating models |
| Every statement supported or marked planned | Pass — **[Validated]** / **[Planned]** applied throughout |

---

## 12. Status and Next Step

| Item | Status |
|------|--------|
| C1 — Product Definition | Created — ready for review |
| C2 — Commercial Module Catalogue | Not started (do not begin until C1 is approved) |

Per the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md), no further commercial document is authored until C1 is approved. C1 establishes the product boundary that C2 must respect.

---

*End of C1 — Product Definition.*
