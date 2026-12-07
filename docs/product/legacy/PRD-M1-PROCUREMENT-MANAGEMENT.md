# PRD-M1 — Procurement Management

**Product:** BOP — Back Office Portal  
**Document type:** Product Requirements Document (module-level)  
**Module:** M1 — Procurement Management (per [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md))  
**Audience:** Product, UX, Engineering, QA, Documentation  
**Role:** Product Strategist / Product Manager  
**Date:** 19 July 2026  
**Position in suite:** Module PRD, derived under the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md) (C4 intentionally deferred)  

**Purpose:** Define **what** the Procurement Management module must do as a business product — how the business acquires jewellery inventory from suppliers through purchase orders and their lifecycle. It does **not** describe how the module is built: no architecture, UI design, APIs, database, or RBAC.

**Module philosophy.** Procurement answers *"how does the business acquire jewellery inventory from suppliers?"*. Inventory (M2) answers *"what stock exists?"*. Barcode (M5) answers *"which exact physical piece is this?"*. Sales (M6) answers *"how does an identified piece become a completed commercial transaction?"*. **M1 owns acquisition** — the decision and commitment to buy — and **triggers** Goods Receipt; it never owns stock, identity, pricing, accounting, or custody.

**Boundary statement.** This PRD stays entirely within the M1 boundary defined by C2. Responsibilities of Inventory (M2), Stock Operations (M3), Product & Catalogue (M4), Barcode & Tagging (M5), Sales (M6), Customer (M7), Supplier (M8), Pricing & Metal Rate (M9), Accounts (M10), Reporting (M11), and Administration (M13) are **referenced, never redefined**.

---

## Consumption vs Ownership (Governing Principle)

This table governs the remainder of the document. Every requirement below respects it.

| Procurement **consumes** | True owner |
|--------------------------|------------|
| Supplier master, terms, and history | M8 Supplier Management |
| Price / metal-rate references (for cost expectations) | M9 Pricing & Metal Rate |
| Item definitions (what is being bought) | M4 Product & Catalogue |
| Configuration (approval thresholds, numbering, branch/entity) | M13 Administration & Governance |

| Procurement **owns** |
|----------------------|
| Purchase Orders and purchase line items |
| Supplier quotations and confirmations captured for a purchase |
| The purchase lifecycle (open → partially fulfilled → closed / cancelled) |
| Procurement decisions and purchase-to-supplier returns |

| Procurement **triggers** | Performed by |
|--------------------------|--------------|
| Goods Receipt against a purchase | M2 Inventory |
| Accounting obligations (payables) | M10 Accounts |
| Supplier commitments | M8 supplier relationship / external supplier |

| Procurement **never** |
|-----------------------|
| Creates inventory directly or sets stock status/custody (→ M2) |
| Creates barcode identity (→ M5) |
| Defines prices or metal rates (→ M9) |
| Posts accounting entries or manages payables ledger (→ M10) |
| Owns the supplier master (→ M8) |

---

## Governance and Sources

| Source | Used for |
|--------|----------|
| [C1 — Product Definition](./C1-PRODUCT-DEFINITION.md) | Scope, principles, operating models |
| [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md) | M1 purpose, responsibilities, records, boundaries |
| [C3 — Roles & Permissions](./C3-ROLES-AND-PERMISSIONS.md) | Roles interacting with Procurement |
| [PRD-M2 — Inventory Management](./PRD-M2-INVENTORY-MANAGEMENT.md) | Goods Receipt / PO reference boundary |
| [PRD-M5 — Barcode & Tagging](./PRD-M5-BARCODE-AND-TAGGING.md) | Identity boundary |
| [PRD-M6 — Sales Management](./PRD-M6-SALES-MANAGEMENT.md) | Downstream commercial boundary |
| [Product Intelligence Report](../layer-0/BOP-PRODUCT-INTELLIGENCE.md) | Validated prototype facts (PO reference on GRN) |
| [Business Workflow Catalogue](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) | Validated receipt process referencing an optional PO |
| [Business Capability Catalogue](../layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md) | Confirms procurement is a future product area |
| [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) | BR-005 (optional PO link on a GRN) |
| [Documentation Consistency Review](../layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md) | Locked canonical terms |

**Evidence markers** (as established in C1):

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 |
| **[Planned]** | Reasonable commercial direction, not yet implemented |

**Validation status of this module.** Procurement is a **[Planned]** commercial module. The prototype does **not** implement purchasing; its only procurement-related fact is that a Goods Received Note may reference an optional Purchase Order or proceed without one (**[Validated]** as a reference field on Receive Goods — BR-005). Everything else in this PRD is **[Planned]** and must not be read as existing functionality. C2 classifies M1 as a Future Product Area realised commercially (Layer 0 "Purchase" navigation placeholder → M1).

---

## 1. Module Overview

**Purpose.** Enable the business to decide what jewellery and materials to buy and to place and manage purchase orders with suppliers, so acquisition is controlled and recorded before goods arrive. (C2 M1.) **[Planned]**

**Business value.** Replaces informal buying with controlled purchasing; creates a record of what was ordered against what is received; strengthens supplier ordering discipline; supports wholesale and chain operations where procurement is central. (C1 §4; C2 M1; C1 §7.)

**Scope (owned by M1).**
- Purchase ordering and purchase line items — **[Planned]**
- Supplier quotation and comparison captured for a purchase — **[Planned]**
- Purchase approval (approval ownership per C3) — **[Planned]**
- Purchase lifecycle: open → partially fulfilled → closed / cancelled — **[Planned]**
- Delivery expectation and partial-delivery tracking against a PO — **[Planned]**
- Goods Receipt **trigger** against a purchase — **[Planned]** (receipt performed by M2)
- Purchase returns to supplier — **[Planned]**
- Purchase search and enquiry — **[Planned]**

**Out of scope (referenced, not owned).**
- Physically receiving goods / creating the GRN → **M2 Inventory**
- Stock, status, custody, valuation → **M2 Inventory**
- Supplier master, terms, history → **M8 Supplier Management**
- Item definitions → **M4 Product & Catalogue**
- Price / metal-rate definitions → **M9 Pricing & Metal Rate**
- Physical identity / tagging → **M5 Barcode & Tagging**
- Financial posting, payables ledger, tax accounting → **M10 Accounts**
- Enterprise procurement analytics → **M11 Reporting & Insights**
- Approval thresholds, numbering, branch/entity setup → **M13 Administration & Governance**

**C2 ownership reference.** M1 owns the records: Purchase Order and purchase return (to supplier).

---

## 2. Business Objectives

**Why Procurement exists.** A jewellery business — especially a wholesaler or chain — must control what it commits to acquiring before goods arrive, and hold a reliable record of orders placed against a supplier. Procurement is the front of the value chain that ultimately feeds Goods Receipt. (C1 §4; C2 M1.)

**Problems solved (C1 §4 "fragmented surrounding operations").**
- Uncontrolled or informal buying with no order of record
- No basis to compare what was ordered versus what was received
- Weak supplier ordering discipline and unclear commitments
- No structured handling of order revisions, partial deliveries, or purchase returns

**Business outcomes.**
- Every planned acquisition is recorded as a controlled purchase order.
- Goods receipt can be matched against the originating purchase.
- Purchase commitments and their status are visible to management and finance.

**Success criteria.** (All **[Planned]**.)
1. A purchase order can be created for a supplier, approved where required, and tracked through its lifecycle.
2. Receipt of goods can be initiated against a purchase order, with the receipt itself performed by Inventory (M2).
3. Partial deliveries and order revisions are reflected in the purchase's status.
4. A purchase can be closed when fulfilled or cancelled when abandoned.
5. Purchase records are searchable and available to finance (M10) for payables.

---

## 3. Users

Roles from C3 that interact with Procurement, and why. (Authority and permissions are defined in C3, not here.)

| Role (C3) | Why they use Procurement |
|-----------|--------------------------|
| **R3 Procurement Officer** (primary owner) | Selects suppliers, creates and revises purchase orders, tracks deliveries, and records purchase returns. |
| **R1 Business Owner** (approval) | Approves high-value purchase orders and supplier terms changes (approval ownership per C3 §5). |
| **R4 Inventory Executive** (consumer) | Receives goods against a purchase order; the receipt (GRN) is performed in M2. |
| **R6 Accountant / Finance Officer** (consumer) | References purchase orders and receipts to maintain supplier payables (owned by M10). |
| **R8 Auditor / Compliance Reviewer** | Reviews purchasing activity, approvals, and order-to-receipt matching for accountability. |
| **R7 System Administrator** (configuration provider) | Provides approval thresholds, numbering, and branch/entity setup (configuration owned by M13). |

---

## 4. Business Processes

Business behaviour of each Procurement process. (Behaviour only; all **[Planned]** unless noted.)

### 4.1 Supplier Selection
A supplier is chosen for a purchase from the supplier base. The supplier master is **owned by M8**; Procurement selects and references a supplier. **[Planned]**

### 4.2 Supplier Comparison & Quotation
Quotations from one or more suppliers may be captured and compared to inform the purchase decision. Price references may be consulted from **M9**. **[Planned]**

### 4.3 Purchase Requisition
An internal request to buy may precede a purchase order (e.g. driven by low stock signalled by M2). Not implemented in the prototype. **[Planned]**

### 4.4 Purchase Order Creation
A purchase order records the supplier, items, quantities, and expected terms for an acquisition. Items reference definitions in **M4**; expected costs reference **M9**. **[Planned]**

### 4.5 Purchase Approval
A purchase order above a configured value requires approval before it is issued. Approval **ownership** is defined in C3 §5 (R1/management); thresholds are configured in **M13**. **[Planned]**

### 4.6 Order Revision
An issued purchase order may be revised (quantities, items, terms) under control, preserving a record of the change. **[Planned]**

### 4.7 Supplier Confirmation
A supplier's acceptance/confirmation of the order may be captured, establishing the commitment. **[Planned]**

### 4.8 Expected Delivery
Expected delivery timing is tracked against the purchase order to give delivery visibility. **[Planned]**

### 4.9 Partial Delivery
A purchase order may be fulfilled in parts; the order reflects partially fulfilled status until complete. **[Planned]**

### 4.10 Goods Receipt Trigger
Receipt of goods is initiated against a purchase order. The **receipt itself (GRN) is performed by M2**; a GRN may reference the originating purchase order (**[Validated]** reference — BR-005) or receipt may proceed without one. Procurement triggers; Inventory performs. **[Planned]** trigger; **[Validated]** PO-reference-on-GRN.

### 4.11 Purchase Completion
When all ordered goods are received (or the order is otherwise satisfied), the purchase order is closed. **[Planned]**

### 4.12 Purchase Cancellation
An unfulfilled or abandoned purchase order may be cancelled under control, ending its lifecycle. **[Planned]**

### 4.13 Purchase Returns to Supplier
Goods may be returned to a supplier against a purchase, recorded as a purchase return. Stock consequence is handled by **M2**; financial consequence by **M10**. **[Planned]**

### 4.14 Purchase Search
Purchase orders can be searched and inspected by supplier, status, date, or value. **[Planned]**

---

## 5. Functional Requirements

Each requirement: Purpose · Business behaviour · Expected outcome · Preconditions · Postconditions · Business exceptions · Business constraints · Acceptance criteria. No technical design. All **[Planned]** unless a validated reference is noted.

---

### FR-M1-01 — Select Supplier for a Purchase
**Purpose.** Anchor a purchase to a known supplier.  
**Business behaviour.** The user selects a supplier from the supplier base for a new purchase. **[Planned]**  
**Expected outcome.** A purchase is associated with a supplier.  
**Preconditions.** Suppliers exist (M8).  
**Postconditions.** A purchase can be built for the supplier (FR-M1-04).  
**Business exceptions.** A purchase cannot proceed without a supplier; a new supplier must be created in M8 first.  
**Business constraints.** The **supplier master is owned by M8**; Procurement selects/references a supplier and never creates or edits the master here.  
**Acceptance criteria (target).**
- A purchase can be started only against an existing supplier.
- Supplier details shown are sourced from M8, not stored by M1.

---

### FR-M1-02 — Capture & Compare Supplier Quotations
**Purpose.** Inform the buying decision.  
**Business behaviour.** One or more supplier quotations may be captured for the intended items and compared. **[Planned]**  
**Expected outcome.** A basis for choosing supplier and terms.  
**Preconditions.** Items to be bought are identified (M4).  
**Postconditions.** A quotation may inform a purchase order.  
**Business exceptions.** A purchase may proceed without a formal quotation.  
**Business constraints.** Cost/price references consulted come from **M9**; Procurement records the quotation as a purchase-supporting record only, it does not define pricing.  
**Acceptance criteria (target).**
- Quotations can be captured against items and suppliers and compared.
- Quotation figures are references, not pricing definitions.

---

### FR-M1-03 — Raise a Purchase Requisition
**Purpose.** Record an internal need to buy before ordering.  
**Business behaviour.** An internal requisition may be raised (e.g. prompted by low stock signalled by M2) and later converted to a purchase order. **[Planned]**  
**Expected outcome.** A recorded intent to purchase.  
**Preconditions.** A business need exists.  
**Postconditions.** A requisition may become a purchase order (FR-M1-04).  
**Business exceptions.** Requisition is optional; a PO may be created directly.  
**Business constraints.** Low-stock signals are **owned by M2**; Procurement consumes them and does not compute stock.  
**Acceptance criteria (target).**
- A requisition can be raised and converted to a purchase order.
- Requisitions do not create stock or purchase commitments by themselves.

---

### FR-M1-04 — Create a Purchase Order
**Purpose.** Record a controlled commitment to buy.  
**Business behaviour.** A purchase order captures supplier, items, quantities, and expected terms. **[Planned]**  
**Expected outcome.** A purchase order in an open state.  
**Preconditions.** A supplier is selected (FR-M1-01); items are identified (M4).  
**Postconditions.** The PO is available for approval (if required) and issuance.  
**Business exceptions.** Incomplete mandatory purchase details prevent issuance.  
**Business constraints.** Items reference **M4** definitions; expected costs reference **M9**; the PO is an M1 record and creates no stock (M2) and no accounting entry (M10).  
**Acceptance criteria (target).**
- A purchase order can be created with supplier, items, and quantities.
- Creating a PO does not create inventory or post financials.

---

### FR-M1-05 — Purchase Approval
**Purpose.** Control significant purchasing commitments.  
**Business behaviour.** A purchase order above a configured value requires approval before issuance; the actor is never the approver. **[Planned]**  
**Expected outcome.** High-value purchases are authorised before commitment.  
**Preconditions.** A PO exists; a threshold is configured.  
**Postconditions.** Approved POs may be issued; unapproved high-value POs cannot.  
**Business exceptions.** Below-threshold POs may not require approval.  
**Business constraints.** Approval **ownership** is defined in **C3 §5** (R1/management); thresholds are configured in **M13**. This PRD does not define permissions.  
**Acceptance criteria (target).**
- A PO above the configured value cannot be issued without approval.
- The approver is a different role from the PO creator.

---

### FR-M1-06 — Revise a Purchase Order
**Purpose.** Allow controlled change to an issued order.  
**Business behaviour.** An issued PO may be revised (items, quantities, terms) with the change recorded. **[Planned]**  
**Expected outcome.** An accurate, current purchase order with revision history.  
**Preconditions.** An issued PO exists.  
**Postconditions.** The revised PO reflects the change; prior version is traceable.  
**Business exceptions.** Revisions after partial delivery must respect what has already been received (tracked via M2 receipts).  
**Business constraints.** Revision is an M1 activity; it does not alter received stock (M2) or financial records (M10).  
**Acceptance criteria (target).**
- An issued PO can be revised with a recorded change.
- Revisions remain consistent with goods already received.

---

### FR-M1-07 — Capture Supplier Confirmation
**Purpose.** Establish the supplier's commitment.  
**Business behaviour.** A supplier's confirmation/acceptance of the order may be recorded. **[Planned]**  
**Expected outcome.** A confirmed order commitment.  
**Preconditions.** A PO is issued.  
**Postconditions.** The PO reflects supplier confirmation.  
**Business exceptions.** A PO may remain unconfirmed pending supplier response.  
**Business constraints.** Confirmation is captured against the M1 purchase; the supplier relationship is **owned by M8**.  
**Acceptance criteria (target).**
- Supplier confirmation can be recorded against a purchase order.

---

### FR-M1-08 — Track Expected Delivery
**Purpose.** Give visibility of when goods are due.  
**Business behaviour.** Expected delivery timing is tracked against the PO; overdue expectations are identifiable. **[Planned]**  
**Expected outcome.** Delivery visibility for planning and follow-up.  
**Preconditions.** An issued/confirmed PO exists.  
**Postconditions.** Delivery status is visible; overdue conditions can raise events (§10).  
**Business exceptions.** Delivery dates may be revised (FR-M1-06).  
**Business constraints.** Procurement tracks expectation; actual arrival is recorded through **M2** goods receipt.  
**Acceptance criteria (target).**
- Expected delivery timing is tracked per PO.
- Overdue deliveries can be identified.

---

### FR-M1-09 — Handle Partial Delivery
**Purpose.** Reflect orders fulfilled in parts.  
**Business behaviour.** A PO may be partially fulfilled; the order shows partially fulfilled status until complete. **[Planned]**  
**Expected outcome.** Accurate order status across multiple receipts.  
**Preconditions.** An issued PO exists; some goods received (via M2).  
**Postconditions.** Remaining quantities are tracked against the PO.  
**Business exceptions.** Over-delivery beyond ordered quantity is flagged for review.  
**Business constraints.** Received quantities are recorded by **M2** (GRN); M1 reflects fulfilment status against the order.  
**Acceptance criteria (target).**
- A PO reflects partially fulfilled status when only some goods are received.
- Remaining quantities are visible until the order is complete.

---

### FR-M1-10 — Trigger Goods Receipt Against a Purchase
**Purpose.** Initiate receiving of ordered goods.  
**Business behaviour.** Receipt is initiated against a purchase order; the GRN is created and performed by **M2**, and may reference the originating PO. Receipt may also proceed in M2 without a PO. **[Planned]** trigger; the PO-reference-on-GRN is **[Validated]** (BR-005).  
**Expected outcome.** Goods enter inventory via M2, linked to the purchase where applicable.  
**Preconditions.** An issued/confirmed PO exists (for PO-linked receipt).  
**Postconditions.** M2 records the receipt; M1 reflects fulfilment (FR-M1-09/11).  
**Business exceptions.** A receipt without a PO is valid and owned entirely by M2.  
**Business constraints.** **Goods Receipt is performed by M2** (PRD-M2 FR-M2-01/04); Procurement triggers and references it, and never creates stock or sets stock status.  
**Acceptance criteria (target).**
- Receipt can be initiated against a purchase order.
- The GRN is created in M2; M1 does not create inventory.
- A GRN can still be created in M2 without a purchase order.

---

### FR-M1-11 — Purchase Completion (Lifecycle Close)
**Purpose.** Close a satisfied purchase.  
**Business behaviour.** A PO moves open → partially fulfilled → closed as goods are received; it is closed when fulfilled or otherwise satisfied. **[Planned]**  
**Expected outcome.** A clear, current lifecycle state for every purchase.  
**Preconditions.** A PO exists with receipts recorded (M2).  
**Postconditions.** Closed POs no longer expect deliveries.  
**Business exceptions.** A PO closed with under-delivery records the shortfall.  
**Business constraints.** Fulfilment is derived from **M2** receipts; M1 owns the lifecycle state.  
**Acceptance criteria (target).**
- A PO transitions through open, partially fulfilled, and closed states.
- Closure reflects the goods actually received via M2.

---

### FR-M1-12 — Cancel a Purchase Order
**Purpose.** End an abandoned or unnecessary purchase.  
**Business behaviour.** An unfulfilled PO may be cancelled under control, recording the cancellation. **[Planned]**  
**Expected outcome.** The purchase lifecycle ends without receipt.  
**Preconditions.** A PO exists and is not fully received.  
**Postconditions.** The PO is cancelled and no longer expects delivery.  
**Business exceptions.** Cancellation of a partially received PO must respect goods already received (M2) and any payable already due (M10).  
**Business constraints.** Cancellation is an M1 action; it does not reverse stock (M2) or post financial adjustments (M10).  
**Acceptance criteria (target).**
- An unfulfilled PO can be cancelled with a recorded reason.
- Cancellation is consistent with any goods already received.

---

### FR-M1-13 — Purchase Return to Supplier
**Purpose.** Return goods to a supplier against a purchase.  
**Business behaviour.** Goods may be returned to a supplier and recorded as a purchase return. **[Planned]**  
**Expected outcome.** A controlled supplier return with correct downstream consequences.  
**Preconditions.** Goods were received against the supplier/purchase (M2).  
**Postconditions.** Return recorded; stock consequence handled by **M2**; financial consequence handled by **M10**.  
**Business exceptions.** Returns may require approval (C3 §5).  
**Business constraints.** M1 owns the purchase-return record; **stock removal is M2** and **financial credit/debit is M10**.  
**Acceptance criteria (target).**
- A purchase return can be recorded against a supplier/purchase.
- Stock and financial effects are delegated to M2 and M10.

---

### FR-M1-14 — Purchase Search & Enquiry
**Purpose.** Find and inspect purchases.  
**Business behaviour.** Purchase orders can be searched by supplier, status, date, or value, and inspected. **[Planned]**  
**Expected outcome.** Purchases are findable for follow-up and audit.  
**Preconditions.** Purchase orders exist.  
**Postconditions.** A PO is selected for review or action.  
**Business exceptions.** None material.  
**Business constraints.** Enterprise procurement analytics belong to **M11**; M1 owns operational purchase enquiry only.  
**Acceptance criteria (target).**
- Purchase orders can be searched and inspected within Procurement.

---

## 6. Business Rules

Layer 0 contains **no procurement business rules** — the validated rule set (BR-001–BR-046) covers Inventory, Barcode, and Sales only. The single procurement-related fact is:

| Rule | Ownership | Note |
|------|-----------|------|
| **BR-005** — a Purchase Order may be linked to a GRN, or receipt may proceed without one | **M2** (GRN document) | Referenced here; M1 supplies the PO that a GRN may reference. Not redefined. |

All commercial procurement rules (e.g. approval thresholds, revision control, partial-fulfilment logic, purchase-return rules) will be added by **extending Layer 0 `05`** per the roadmap — not in this PRD. This PRD introduces no new rule text.

---

## 7. Data Requirements

Business records only — purpose, ownership, lifecycle, relationships. No schema. All **[Planned]** except the PO-reference on a GRN (**[Validated]**).

| Record | Purpose | Ownership | Lifecycle | Key relationships |
|--------|---------|-----------|-----------|-------------------|
| **Purchase Order** | The controlled commitment to buy | M1 | Draft → approved (if required) → issued → partially fulfilled → closed / cancelled | References supplier (M8), items (M4), cost refs (M9); referenced by GRN (M2) |
| **Purchase line item** | Each ordered item and quantity | M1 | Created/revised with the PO | References an item definition (M4) |
| **Supplier quotation** | A captured quote informing the buy | M1 | Captured → compared → optionally converted to a PO | References supplier (M8), items (M4) |
| **Supplier confirmation** | The supplier's acceptance of the order | M1 | Captured against an issued PO | Belongs to a PO; supplier owned by M8 |
| **Delivery schedule / expectation** | Expected delivery timing for a PO | M1 | Set → tracked → satisfied via receipts | Compared against M2 receipts |
| **Purchase revision** | A recorded change to an issued PO | M1 | Appended on each revision | Belongs to a PO |
| **Purchase return (to supplier)** | A return of goods against a purchase | M1 | Created → resolved | Stock effect via M2; financial effect via M10 |
| **Goods Receipt reference** | The link from a PO to its receipt(s) | M1 (reference) | Established when receipt occurs | Points to a GRN **owned by M2** |

M1 owns purchase-side records only. It does **not** own the supplier master (M8), item definitions (M4), the GRN (M2), stock (M2), or financial postings (M10).

---

## 8. User Experience Expectations

Business behaviour expectations only — no UI mockups or layouts.

- **Fast PO creation.** Raising a purchase order should be quick, with easy supplier and item selection. **[Planned]** intent.
- **Simple supplier comparison.** Comparing quotations should be clear and support a confident decision.
- **Clear approval visibility.** Whether a PO needs approval, and its approval state, should be obvious.
- **Reliable delivery visibility.** Expected vs received quantities and overdue deliveries should be easy to see.
- **Minimal procurement effort.** Revisions, partial deliveries, and closures should be low-friction.
- **Confidence in matching.** Users should trust that receipts match the originating purchase (order-to-receipt clarity).

---

## 9. Reporting Requirements

Procurement-owned reports only. Enterprise/cross-module analytics belong to **M11**. All **[Planned]**.

- Purchase register (by period)
- Open purchase orders
- Pending / overdue deliveries
- Purchase by supplier
- Supplier performance (delivery timeliness, order accuracy) — operational view; enterprise analytics → M11
- Cancelled purchase orders

Consolidated enterprise procurement analytics are **not** defined here (→ M11). Supplier **master** analytics belong to **M8**; payables reporting belongs to **M10**.

---

## 10. Notifications

Procurement-generated business **events** only. Notification delivery infrastructure belongs to **M12**. All **[Planned]**.

- Purchase order created
- Purchase approved / rejected
- Supplier confirmed the order
- Delivery overdue
- Goods received against a purchase (receipt event originates in M2; procurement reflects fulfilment)
- Purchase cancelled / purchase return recorded

M1 defines *what events occur*; M12 owns *how* they are delivered and to whom.

---

## 11. Integration Expectations

Business interactions only — no APIs. M1 references these modules; it does not perform their work.

| Module | Business interaction |
|--------|----------------------|
| **M2 Inventory** | Procurement triggers goods receipt against a purchase; a GRN may reference the PO (BR-005); receipt and stock are owned by M2. |
| **M8 Supplier Management** | Procurement selects suppliers and captures order confirmations; the supplier master, terms, and history are owned by M8. |
| **M9 Pricing & Metal Rate** | Procurement consults cost/price references for expected purchase value; price and rate definitions are owned by M9. |
| **M4 Product & Catalogue** | Purchase items reference item definitions owned by M4. |
| **M10 Accounts** | Purchases and receipts create payables obligations; Procurement triggers, Accounts posts and manages the payables ledger. |
| **M11 Reporting & Insights** | Procurement supplies data for consolidated procurement analytics owned by M11. |
| **M13 Administration & Governance** | Approval thresholds, numbering, and branch/entity setup are configuration owned by M13. |

---

## 12. Non-Functional Expectations

Business language only.

- **Accuracy.** Purchase orders, quantities, and fulfilment status must be exact and match receipts recorded in M2.
- **Traceability.** Order → revision → confirmation → receipt → closure must be traceable for every purchase.
- **Auditability.** Purchases, approvals, revisions, cancellations, and returns must be attributable and reviewable (C3 audit principle).
- **Reliability.** No issued purchase order or its fulfilment history should be lost.
- **Business continuity.** Purchasing must remain dependable so stock replenishment is not interrupted.
- **Compliance.** Purchasing records should support tax and financial obligations handled downstream (M10), with values in ₹ consistent with Layer 0.
- **Scalability.** Behaviour must hold across high purchase volumes and multiple branches/entities (C1 §7).
- **Supplier confidence.** Clear orders, confirmations, and returns should support dependable supplier relationships.

---

## 13. Assumptions

Business assumptions only.

- Suppliers exist and are maintained in M8; Procurement selects them. **[Planned]** module, **[Validated]** that suppliers appear in prototype receipt context.
- A purchase may be received with or without a linked purchase order. **[Validated]** (BR-005)
- Goods receipt is performed by M2; Procurement triggers it. 
- Item definitions come from M4; cost references from M9; approval thresholds and numbering from M13.
- Financial obligations arising from purchases are posted by M10.
- Procurement is central to wholesale and chain operating models (C1 §7).

---

## 14. Future Enhancements

Procurement-only enhancements. No module redesign; no new modules introduced. All **[Planned]**.

- **Supplier portal** for suppliers to view/confirm orders and deliveries.
- **RFQ automation** for structured request-for-quotation cycles.
- **Vendor rating** based on delivery timeliness and order accuracy.
- **Blanket purchase orders** for recurring supply arrangements.
- **Purchase contracts** governing terms over time.
- **Import procurement** handling for overseas sourcing.
- **AI supplier recommendation** to suggest suppliers for a purchase.

---

## 15. Validation Checklist

| Check | Result |
|-------|--------|
| Fully aligned with C1 | Pass — acquisition front of the spine; jewellery/wholesale aware; marked [Planned] |
| Fully aligned with C2 M1 | Pass — purchase ordering, lifecycle, and supplier returns only |
| Fully aligned with C3 | Pass — roles referenced by why-they-use; approval ownership deferred to C3 |
| Fully aligned with PRD-M2 | Pass — Procurement triggers receipt; M2 performs it and owns stock; BR-005 reference honoured |
| Fully aligned with PRD-M5 | Pass — no identity creation by Procurement |
| Fully aligned with PRD-M6 | Pass — no sales/commercial-transaction overlap |
| No implementation details | Pass — behaviour and outcomes only |
| No UI design | Pass — UX stated as expectations, not layouts |
| No APIs | Pass — integrations are business interactions |
| No database | Pass — data section is business records only |
| No RBAC | Pass — authority deferred to C3 |
| No workflow diagrams | Pass — processes described in business prose |
| Business behaviour only | Pass |
| Module boundaries preserved | Pass — M2/M3/M4/M5/M6/M8/M9/M10/M11/M13 referenced, never redefined |
| No ownership conflicts | Pass — Procurement owns purchasing; triggers receipt/accounting; owns neither |

**Boundary reaffirmation:** Procurement owns the purchase lifecycle, purchase orders, supplier commitments, and procurement decisions. Inventory owns goods after receipt, stock, status, and custody. Barcode owns identity/labels/verification. Sales owns customer transactions/checkout/invoice. Pricing owns price policy/metal rates. Accounts owns ledger/payables/financial posting. Reporting owns enterprise analytics. Administration owns configuration.

---

## 16. Status and Next Step

| Item | Status |
|------|--------|
| PRD-M1 — Procurement Management | Created — ready for review |
| C4 — Product Roadmap | Intentionally deferred |
| Other module PRDs | PRD-M2, PRD-M5, PRD-M6 exist; M3/M4/M7–M13 not started |

Layer 0, C1, C2, C3, PRD-M2, PRD-M5, and PRD-M6 were not modified. New Procurement business rules, when needed, will be added by extending Layer 0 `05` per the roadmap — not within this PRD.

---

*End of PRD-M1 — Procurement Management.*
