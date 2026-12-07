# PRD-M2 — Inventory Management

**Product:** BOP — Back Office Portal  
**Document type:** Product Requirements Document (module-level)  
**Module:** M2 — Inventory Management (per [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md))  
**Audience:** Product, UX, Engineering, QA, Documentation  
**Role:** Product Strategist / Product Manager  
**Date:** 19 July 2026  
**Position in suite:** First module PRD, derived under the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md) (C4 intentionally deferred)  

**Purpose:** Define **what** the Inventory Management module must do as a product. It specifies business behaviour, user expectations, and business outcomes for M2. It does **not** describe how the module is built — no architecture, UI design, APIs, database, or RBAC implementation.

**Boundary statement:** This PRD stays entirely within the M2 boundary defined by C2. Responsibilities of Procurement (M1), Product & Catalogue (M4), Barcode & Tagging (M5), Sales (M6), Stock Operations (M3), and Accounts (M10) are **referenced, never redefined**.

---

## Governance and Sources

| Source | Used for |
|--------|----------|
| [C1 — Product Definition](./C1-PRODUCT-DEFINITION.md) | Scope, principles, operating models |
| [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md) | M2 purpose, responsibilities, records, boundaries |
| [C3 — Roles & Permissions](./C3-ROLES-AND-PERMISSIONS.md) | Roles interacting with Inventory |
| [Product Intelligence Report](../layer-0/BOP-PRODUCT-INTELLIGENCE.md) | Validated prototype facts |
| [Business Workflow Catalogue](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) | Validated Inventory processes |
| [Business Capability Catalogue](../layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md) | Validated Inventory capabilities |
| [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) | Inventory rules (BR-001–BR-022) |
| [Documentation Consistency Review](../layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md) | Locked canonical terms |

**Evidence markers** (as established in C1):

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 |
| **[Planned]** | Reasonable commercial direction, not yet implemented |

The prototype demonstrated Inventory behaviour with in-session mock data and no persistence (Layer 0 Demo Limitations). Behaviours below are **[Validated]** as demonstrated; true persistence, live multi-branch data, and configurable behaviour are **[Planned]**.

---

## 1. Module Overview

**Purpose.** Bring jewellery into the business and maintain one trustworthy account of live stock — what is held, where, in what status, and at what value — from goods receipt onward. (C2 M2.)

**Business value.** Accurate stock and value from the point of receipt; reliable traceability of each piece; reduced reliance on manual registers; management visibility of availability, reservations, valuation, and low stock. (C1 §4; C2 M2.)

**Scope (owned by M2).**
- Goods receipt and Goods Received Note (GRN) creation and shipment log — **[Validated]**
- Live stock custody, status, and valuation view — **[Validated]**
- Stock status management (Available, Reserved, Transferred, Sold, Repair, Hold) — **[Validated]**
- Stock movement history / traceability — **[Validated]**
- Low-stock identification — **[Validated]** (demo heuristic; commercial rule **[Planned]**)
- Stock and valuation record export — **[Validated]**

**Out of scope (referenced, not owned).**
- Deciding/ordering purchases → **M1 Procurement**
- Defining what an item is (item master, category, purity definitions) → **M4 Product & Catalogue**
- Printing barcodes/tags → **M5 Barcode & Tagging**
- Selling stock → **M6 Sales**
- Executing transfers, physical counts, adjustments, damage handling as complete operations → **M3 Stock Operations**
- Financial posting of stock/receipt value (payables) → **M10 Accounts**
- Pricing/metal-rate definitions → **M9 Pricing & Metal Rate**
- Branch/entity master and configuration → **M13 System Administration & Governance**

**C2 ownership reference.** M2 owns the records: GRN and GRN line items, inventory item/stock piece, stock status, custody/location assignment, movement history, inventory valuation snapshot.

---

## 2. Business Objectives

**Why Inventory exists.** A jewellery business must know exactly what stock it holds, where, and at what value, from the moment goods arrive. Inventory Management is the operational system of record for physical stock reality. (C1 §1, §4.)

**Business problems solved (C1 §4).**
- Inaccurate stock records for high-value, individually distinct pieces
- Weak traceability of individual pieces from receipt to current custody
- Slow or inconsistent goods receipt
- Limited visibility of stock value, availability, reservations, and low stock

**Success criteria.**
1. Every received shipment is recorded as a GRN with correct supplier, invoice, warehouse, items, weights, quantities, taxes, and total value. **[Validated]** behaviour; persistence **[Planned]**.
2. Live stock reflects true status and custody for every piece, and can be found by barcode, attributes, HUID, or status. **[Validated]**
3. Inventory value, available count, reserved count, and low-stock count are visible at a glance. **[Validated]**
4. Any piece can be traced through its lifecycle from receipt to current custody or outcome. **[Validated]**
5. No completed receipt is lost; unfinished receipts are resumable. **[Validated]** (Draft/Completed lifecycle).

---

## 3. Users

Roles from C3 that interact with Inventory Management, and why. (Authority and permissions are defined in C3, not here.)

| Role (C3) | Why they use Inventory |
|-----------|------------------------|
| **R4 Inventory Executive** (primary owner) | Records goods receipt, keeps the live stock record accurate, and performs stock status changes such as reserve/unreserve. |
| **R2 Store / Branch Manager** (oversight) | Reviews stock availability, valuation, and low stock; inspects receipts and movement history; oversees exceptions. |
| **R1 Business Owner** | Consumes inventory value and stock oversight for management decisions. |
| **R5 Sales Executive** (consumer) | Checks availability of pieces and may request that a piece be reserved for a customer. |
| **R3 Procurement Officer** (consumer) | References receipts against purchase orders to confirm what arrived. |
| **R6 Accountant / Finance Officer** (consumer) | References receipt valuation to support supplier payables (owned by M10). |
| **R8 Auditor / Compliance Reviewer** | Independently reviews stock records, receipts, and movement history for accuracy and accountability. |

---

## 4. Business Processes

Business behaviour of each Inventory process. (Process detail preserved from Layer 0; not implementation.)

### 4.1 Goods Receipt
Records jewellery received from a supplier as a GRN capturing supplier, invoice, warehouse, receiving employee, optional purchase-order reference, received line items (with purity, weights, quantity, rate), and applicable taxes/charges, producing a receipt valuation. Receipt may be saved as Draft, saved as Completed, or completed with a print action. On completion, stock is recorded as received. **[Validated]**

### 4.2 GRN Lifecycle
A GRN exists as **Draft** (in progress) or **Completed** (finalised). Drafts may be reopened and continued; only Drafts may be discarded; Completed receipts remain part of the shipment record. **[Validated]** (BR-001, BR-002, BR-003, BR-014, BR-015, BR-016.)

### 4.3 Shipment Log (GRN List)
A searchable, filterable log of all GRNs with receipt KPIs (total receipts, value received, completed, drafts). Users locate receipts, inspect metadata, items, and financial breakdown, and take actions: print receipt, bulk print, export selected, discard drafts, reopen a draft, or start a new receipt. **[Validated]**

### 4.4 Inventory Overview
A live view of jewellery stock across branches and locations with stock KPIs (total items, inventory value, available, reserved, low stock). Users find pieces by barcode, category, purity, HUID, or status; inspect properties, custody, valuation, and movement history; and take in-module stock actions. **[Validated]**

### 4.5 Stock Status Management
Each piece holds one status: Available, Reserved, Transferred, Sold, Repair, or Hold. An Available piece may be Reserved and a Reserved piece returned to Available within Inventory. Sold, Transferred, Repair, and Hold statuses are reflected here but are **set as outcomes of other modules' activities** (Sale → M6; Transfer → M3). **[Validated]** (BR-018, BR-019.)

### 4.6 Stock Valuation
Each piece carries valuation-relevant attributes (weights, purity, and pricing attributes sourced from M9), contributing to inventory value. A full inventory valuation report can be exported. **[Validated]** (pricing definitions owned by M9).

### 4.7 Movement History (Traceability)
Each piece has a movement history following the business sequence Received (GRN) → Tagged & Barcoded → Transferred → Current custody/outcome, with the final label reflecting current status. **[Validated]** (BR-022.)

---

## 5. Functional Requirements

Each requirement: Purpose · Business behaviour · Expected outcome · Preconditions · Postconditions · Business exceptions · Business constraints · Acceptance criteria. No technical design.

---

### FR-M2-01 — Create Goods Received Note
**Purpose.** Record a supplier shipment as a GRN.  
**Business behaviour.** The user records shipment metadata: Supplier, Invoice Number, Invoice Date, and Warehouse (required); Purchase Order, Receiving Employee, and Notes (optional). A Purchase Order reference may be selected, set to none, or cleared. **[Validated]**  
**Expected outcome.** A GRN header exists ready to receive items.  
**Preconditions.** A supplier is identified; an invoice number and date are available; a receiving warehouse is chosen.  
**Postconditions.** GRN exists in Draft until saved/completed.  
**Business exceptions.** Missing required shipment fields prevent completion; a receipt may proceed without a purchase order.  
**Business constraints.** BR-004 (required shipment fields), BR-005 (optional PO). Purchase Order definitions are owned by **M1**; M2 only references a PO.  
**Acceptance criteria.**
- A GRN cannot be completed without Supplier, Invoice Number, Invoice Date, and Warehouse.
- A GRN can be created and completed with no purchase order linked.
- A linked purchase-order reference can be changed or removed before completion.

---

### FR-M2-02 — Manage Received Line Items
**Purpose.** Record which jewellery pieces arrived and their measured detail.  
**Business behaviour.** Items are added by barcode scan/search or by manual entry (description, purity, gross/net weight, quantity, rate). Quantity is in pieces (pcs); weights are in grams. Line items may be edited or removed before the GRN is saved. **[Validated]**  
**Expected outcome.** An accurate set of received line items with weights, quantities, and rates.  
**Preconditions.** A GRN header exists.  
**Postconditions.** Line items contribute to the receipt valuation (FR-M2-03).  
**Business exceptions.** An item not found by scan/search can still be received via manual entry; incorrect lines can be corrected or deleted before save.  
**Business constraints.** BR-006 (quantity in pcs, required), BR-007 (weights in grams), BR-009 (scan/search or manual), BR-010 (editable/removable before save). Item **definitions** (catalogue identity) are owned by **M4**; M2 records the received pieces.  
**Acceptance criteria.**
- An item can be added by scan/search and by manual entry.
- Quantity is captured in pieces and is required per line.
- Gross and net weight are captured in grams.
- A line can be edited or deleted before the GRN is saved; not after completion.

---

### FR-M2-03 — Receipt Valuation Summary
**Purpose.** Compute the financial value of the receipt for the GRN.  
**Business behaviour.** The receipt summarises total items, total quantity, total gross weight, item subtotal, other charges, discount, tax, and total amount. Tax type may be GST 18% (CGST+SGST), GST 3% (Jewellery Special), or No Tax; other charges (₹) and a percentage discount may be applied; tax is computed on the discounted subtotal plus other charges. Amounts are in ₹. **[Validated]**  
**Expected outcome.** A correct receipt total reflecting items, adjustments, and tax.  
**Preconditions.** At least one line item exists.  
**Postconditions.** GRN total is available for the shipment log and for reference by Accounts (M10).  
**Business exceptions.** No-tax receipts produce no tax component; discount/other charges are optional.  
**Business constraints.** BR-008 (₹), BR-011 (tax types), BR-012 (other charges/discount), BR-013 (tax base). Tax **rates/setup** are owned by **M13**; pricing definitions by **M9**; financial posting by **M10**. M2 records the receipt valuation only.  
**Acceptance criteria.**
- Selecting each tax type recalculates the tax and total accordingly.
- Applying other charges and a discount adjusts the taxable base as specified by BR-013.
- The receipt total equals discounted subtotal + other charges + applicable tax.

---

### FR-M2-04 — GRN Save & Completion Lifecycle
**Purpose.** Control the transition of a receipt from unfinished to finalised.  
**Business behaviour.** A GRN may be Saved as Draft, Saved (Completed), or Saved & Printed (Completed with a print action). On completion, stock is recorded as received. An in-progress GRN may be cancelled/discarded. **[Validated]**  
**Expected outcome.** A Draft or Completed GRN; on completion, received stock enters the live inventory record.  
**Preconditions.** Required shipment fields present for completion.  
**Postconditions.** Completed GRN appears in the shipment log; received pieces become part of live stock (available for tagging via M5 and sale via M6).  
**Business exceptions.** A Draft may be saved with incomplete verification; cancellation discards the working GRN.  
**Business constraints.** BR-001, BR-002, BR-003, BR-014. The print action is executed by **M5**; M2 owns the completion event. Actual persistence of the saved GRN is **[Planned]**.  
**Acceptance criteria.**
- The three completion actions (Draft, Save, Save & Print) are available and produce the correct status.
- Completing a receipt records its items in live stock.
- An in-progress GRN can be discarded before completion.

---

### FR-M2-05 — Shipment Log Review (GRN List)
**Purpose.** Give the business a single log of all goods receipts.  
**Business behaviour.** The log presents receipt KPIs (total receipts, value received, completed, drafts) and supports search and quick/advanced filters (Completed, Drafts, Today, This Week, High Value > ₹3 lakh, supplier; advanced: Supplier, Warehouse, Status). Selecting a receipt shows its metadata, items, and financial breakdown. **[Validated]**  
**Expected outcome.** Users can find and inspect any receipt.  
**Preconditions.** One or more GRNs exist.  
**Postconditions.** A receipt is selected for action (FR-M2-06).  
**Business exceptions.** Search/filters may return no receipts; a High Value filter narrows to receipts above ₹3 lakh.  
**Business constraints.** BR-014, BR-017. High-value threshold is a validated demo value; a configurable threshold is **[Planned]** (via M13).  
**Acceptance criteria.**
- KPIs reflect the current set of receipts.
- Each documented filter narrows the list as described.
- Selecting a receipt reveals supplier, invoice, warehouse, received-by, items, and valuation breakdown.

---

### FR-M2-06 — Shipment Log Actions
**Purpose.** Let users act on receipts from the log.  
**Business behaviour.** From the log, users can print a receipt, bulk print bills for selected receipts, export selected receipts, discard drafts, reopen a draft to continue in Goods Receipt, or start a new receipt. Only Draft receipts can be discarded. **[Validated]**  
**Expected outcome.** The chosen action is performed on the selected receipt(s).  
**Preconditions.** For bulk/export/discard, one or more receipts are selected; for discard, at least one is a Draft.  
**Postconditions.** Reopened draft continues in Goods Receipt (FR-M2-01/02); discarded drafts are removed.  
**Business exceptions.** Discard is rejected if no selected receipt is a Draft; Completed receipts cannot be discarded.  
**Business constraints.** BR-015 (only Drafts discardable), BR-016 (drafts reopenable). Printing is executed via **M5**/print; export content is stock/receipt data owned by M2.  
**Acceptance criteria.**
- Only Draft receipts can be discarded; attempting to discard non-Drafts is refused.
- A Draft can be reopened and continued.
- Selected receipts can be exported and bulk-printed.

---

### FR-M2-07 — Live Inventory Lookup & Inspection
**Purpose.** Provide a live, searchable view of stock.  
**Business behaviour.** Inventory Overview presents stock KPIs (total items, inventory value, available, reserved, low stock) and supports finding pieces by barcode, category, purity, HUID, or status. Selecting a piece shows properties, custody (branch/location), valuation attributes, and movement history. **[Validated]**  
**Expected outcome.** Users can locate any piece and understand its state.  
**Preconditions.** Pieces exist in inventory after receipt and tagging.  
**Postconditions.** A piece is selected for a stock action (FR-M2-08) or review.  
**Business exceptions.** Search/filters may return no pieces.  
**Business constraints.** BR-018 (statuses). Item attributes such as category/purity are **defined** in M4; HUID is a jewellery hallmark identity; pricing attributes are sourced from **M9**. Multi-branch live data is **[Planned]**.  
**Acceptance criteria.**
- Stock can be found by barcode, category, purity, HUID, and status.
- KPIs reflect current stock counts and value.
- A selected piece shows properties, custody, valuation, and movement history.

---

### FR-M2-08 — Stock Status Management (Reserve / Unreserve)
**Purpose.** Allow stock to be held without completing a sale, and reflect all custody statuses.  
**Business behaviour.** An Available piece can be Reserved and a Reserved piece returned to Available. The reserved count updates in stock KPIs. Statuses Sold, Transferred, Repair, and Hold are displayed here but are set as outcomes of other modules' activities. **[Validated]**  
**Expected outcome.** Accurate, current status for every piece.  
**Preconditions.** For reserve, the piece is Available; for unreserve, the piece is Reserved.  
**Postconditions.** Status and reserved KPI reflect the change.  
**Business exceptions.** A reservation may be requested by Sales (M6) for a customer; M2 owns the status change.  
**Business constraints.** BR-018, BR-019. Setting **Transferred** is the outcome of an **M3** transfer; **Sold** is the outcome of an **M6** sale; M2 does not perform those operations, only reflects their status.  
**Acceptance criteria.**
- Reserve moves an Available piece to Reserved and updates the reserved count.
- Unreserve returns a Reserved piece to Available.
- Sold/Transferred/Repair/Hold statuses are shown when set by their owning activity.

---

### FR-M2-09 — Stock Valuation & Valuation Export
**Purpose.** Show what stock is worth and allow valuation reporting.  
**Business behaviour.** Each piece contributes valuation-relevant attributes to a total inventory value KPI; a full inventory valuation report can be exported. **[Validated]**  
**Expected outcome.** Reliable inventory value visibility and an exportable valuation record.  
**Preconditions.** Pieces exist with valuation attributes.  
**Postconditions.** Valuation figures are available for management (M11) and finance (M10) reference.  
**Business exceptions.** Pieces with missing pricing attributes rely on M9-sourced values.  
**Business constraints.** Pricing/metal-rate **definitions** are owned by **M9**; enterprise consolidated valuation reporting belongs to **M11**. M2 owns the item valuation record and inventory value view. Live valuation from current metal rates is **[Planned]**.  
**Acceptance criteria.**
- Inventory value reflects the valuation attributes of current stock.
- A full inventory valuation report can be exported.

---

### FR-M2-10 — Movement History & Traceability
**Purpose.** Trace each piece from receipt to current custody or outcome.  
**Business behaviour.** Each piece presents a movement history: Received (GRN) → Tagged & Barcoded → Transferred → current custody/outcome, with the final label reflecting current status (e.g. Available in Store, Reserved / Customer Hold, Sold / Dispatched, In Transit). **[Validated]**  
**Expected outcome.** Clear lifecycle traceability for any piece.  
**Preconditions.** The piece was received (and typically tagged).  
**Postconditions.** History reflects the latest status change.  
**Business exceptions.** Not-yet-tagged pieces show history up to their current stage.  
**Business constraints.** BR-022. Tagging events originate in **M5**; transfer events in **M3**; sale outcomes in **M6**; M2 assembles the traceability record.  
**Acceptance criteria.**
- Every piece shows a movement history in the defined sequence.
- The final stage matches the piece's current status.

---

### FR-M2-11 — Low-Stock Identification
**Purpose.** Surface pieces needing attention.  
**Business behaviour.** Low stock is identified and shown in a KPI and filter. In the prototype the heuristic is gross weight below 5.0 g. **[Validated]** (demo heuristic).  
**Expected outcome.** Low-stock pieces are easy to find.  
**Preconditions.** Stock exists.  
**Postconditions.** Low-stock items are listed for review.  
**Business exceptions.** None material.  
**Business constraints.** BR-021 documents the validated demo heuristic. A **[Planned]** commercial enhancement is a configurable low-stock definition (e.g. per category/quantity threshold) configured via **M13**.  
**Acceptance criteria.**
- A low-stock KPI and filter are available.
- The current (demo) rule treats gross weight below 5.0 g as low stock; the rule is intended to become configurable.

---

### FR-M2-12 — Stock Records Export
**Purpose.** Allow stock data to be taken out for external business use.  
**Business behaviour.** Selected stock records and the full inventory valuation report can be exported. **[Validated]**  
**Expected outcome.** An external file of stock records/valuation.  
**Preconditions.** For selected export, one or more pieces are selected.  
**Postconditions.** Exported data leaves M2 for external use.  
**Business exceptions.** None material.  
**Business constraints.** Sensitive exports are attributable and may require approval (authority per C3 §6). Enterprise reporting belongs to **M11**.  
**Acceptance criteria.**
- Selected stock records can be exported.
- A full inventory valuation report can be exported.

---

## 6. Business Rules

Inventory rules are owned in Layer 0 [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) as **BR-001 through BR-022** and are **referenced, not redefined**, here.

| Area | Rules | Note |
|------|-------|------|
| GRN document & lifecycle | BR-001, BR-002, BR-003, BR-005, BR-010, BR-014, BR-015, BR-016, BR-017 | Owned by M2 (GRN). BR-005 references a PO from **M1** but governs the GRN document. |
| Receipt data & measurement | BR-004, BR-006, BR-007, BR-008, BR-009 | Required fields, pcs, grams, ₹, add methods. |
| Receipt tax & valuation | BR-011, BR-012, BR-013 | Tax **setup** owned by **M13**; M2 records the receipt valuation. |
| Stock status & custody | BR-018, BR-019, BR-020 | M2 owns status; BR-020 transfer is **executed by M3**, M2 reflects the resulting status/custody. |
| Low stock | BR-021 | Validated demo heuristic; configurable rule **[Planned]**. |
| Traceability | BR-022 | Movement history sequence. |

New commercial Inventory rules will be added by **extending Layer 0 `05`** (per the roadmap), not in this PRD. This PRD introduces no new rule text.

---

## 7. Data Requirements

Business records only — purpose, ownership, lifecycle, relationships. No database design.

| Record | Purpose | Ownership | Lifecycle | Key relationships |
|--------|---------|-----------|-----------|-------------------|
| **Goods Received Note (GRN)** | Record a supplier shipment and its valuation | M2 | Draft → Completed (Drafts discardable/reopenable) | References Supplier (M8), optional Purchase Order (M1); contains GRN line items |
| **GRN line item** | Record each received piece's measured detail | M2 | Created/edited/removed before completion; fixed after | Belongs to a GRN; references item identity (M4) |
| **Inventory item / stock piece** | Represent a physical piece held by the business | M2 | Received → Tagged (M5) → held/reserved/transferred/sold | Derived from GRN receipt; priced via M9; identified via M5; sold via M6 |
| **Stock status** | Express custody/commercial state of a piece | M2 | Available ↔ Reserved (M2); Transferred (M3), Sold (M6), Repair, Hold set by owning activity | Attached to a stock piece |
| **Custody / location assignment** | Record where a piece is currently held | M2 | Updated on receipt and on movements | References Branch/Location (master owned by M13) |
| **Movement history** | Provide traceability across the lifecycle | M2 | Appended as stages occur | Assembled from receipt (M2), tagging (M5), transfer (M3), sale (M6) |
| **Inventory valuation snapshot** | Represent stock value at item and total level | M2 | Reflects current valuation attributes | Uses pricing from M9; consumed by M10/M11 |

---

## 8. User Experience Expectations

Business behaviour expectations only — no UI mockups or layouts.

- **Fast goods receipt.** Receiving a shipment should be quick, with easy line entry by scan/search or manual, and clear running totals. **[Validated]** intent.
- **Easy inventory lookup.** Finding a piece by barcode, attribute, HUID, or status should be immediate and obvious.
- **Reliable traceability.** A user should always be able to see where a piece came from and where it is now.
- **Clear status at a glance.** Available, Reserved, and other statuses, plus KPIs (value, available, reserved, low stock), should be immediately understandable.
- **Efficient bulk handling.** Acting on many receipts or pieces at once (print, export) should be straightforward.
- **Minimal operator confusion.** Draft vs Completed, required vs optional fields, and the effect of each action should be unambiguous.
- **Trust in accuracy.** The user should trust that what BOP shows is what the business actually holds and what it is worth.

---

## 9. Reporting Requirements

Inventory-owned reports only. Enterprise/cross-module reporting belongs to **M11**.

- Inventory valuation report (item-level and total) — **[Validated]** export
- Stock status / availability listing (by status, branch, category, purity) — **[Validated]** view; formal report **[Planned]**
- Shipment / GRN listing with valuation breakdown — **[Validated]**
- Low-stock listing — **[Validated]**
- Movement / traceability record for a piece — **[Validated]**

Consolidated multi-branch/enterprise inventory analytics are **not** defined here (→ M11).

---

## 10. Notifications

Inventory-generated business **events** only. Notification delivery infrastructure belongs to **M12**.

- Low-stock condition reached for a piece/category
- GRN completed (stock received)
- Draft GRN pending / awaiting completion
- Piece reserved / reservation released
- Piece moved out of Available (e.g. transferred out, sold) — event raised for awareness

M2 defines *what events occur*; M12 owns *how* they are delivered and to whom.

---

## 11. Integration Expectations

Business interactions only — no APIs. M2 references these modules; it does not perform their work.

| Module | Business interaction |
|--------|----------------------|
| **M1 Procurement** | A GRN may reference a purchase order to confirm what was ordered vs received. |
| **M4 Product & Catalogue** | Received and held pieces reference item definitions (category, purity, description) owned by M4. |
| **M5 Barcode & Tagging** | Received pieces are tagged by M5; tagging is a stage in M2 movement history; print actions are executed by M5. |
| **M6 Sales** | Sales sell from Available stock; a sale sets a piece to Sold; Sales may request a reservation, which M2 fulfils as a status change. |
| **M3 Stock Operations** | Transfers, counts, adjustments, and damage handling are executed by M3 and change the M2 stock record (status/custody/quantity). |
| **M10 Accounts** | Receipt valuation is referenced by Accounts for supplier payables; M2 does not post financials. |
| **M9 Pricing & Metal Rate** | Valuation attributes derive from pricing/metal rates defined in M9. |
| **M13 Administration & Governance** | Branch/location master, tax setup, and configurable thresholds are provided by M13. |

---

## 12. Non-Functional Expectations

Business language only.

- **Accuracy.** Stock counts, custody, status, and valuation must reflect physical reality; accuracy takes priority over convenience (C1 §6).
- **Auditability.** Significant inventory actions (receipt, status change, adjustments reflected from M3) must be attributable and reviewable; movement history supports this (C3 audit principle).
- **Business continuity.** Goods receipt and stock lookup are operational essentials; the business must be able to continue receiving and consulting stock reliably during business hours.
- **Performance expectations.** Receipt entry and inventory lookup should feel immediate for typical shipment and stock sizes.
- **Scalability.** The record model must remain accurate as stock volume grows and across multiple branches and entities (C1 §7). Multi-branch live consolidation is **[Planned]**.
- **Reliability.** No completed receipt or stock record should be lost; drafts must be safely resumable.
- **Compliance.** Jewellery context must be respected: weights in grams, values in ₹, HUID hallmark identity, and applicable jewellery tax context (setup owned by M13).

---

## 13. Assumptions

Business assumptions only.

- Each piece is individually significant and carries jewellery attributes (purity, weights, HUID). **[Validated]**
- Weights are recorded in grams and monetary values in Indian Rupees. **[Validated]** (BR-007, BR-008)
- Item definitions (category, purity, description) are provided by M4; pricing by M9; branch/location and tax setup by M13.
- Barcode/tag identity for pieces is provided by M5.
- Receiving may occur with or without a purchase order. **[Validated]** (BR-005)
- A business may hold stock across one or many branches/locations (C1 §7).
- Reservation represents a hold for a customer or commercial commitment, not a completed sale. **[Validated]** (BR-019)

---

## 14. Future Enhancements

Inventory-only enhancements. No module redesign; no new modules introduced.

- **Configurable low-stock definition** (per category/quantity/threshold) rather than a fixed weight heuristic. **[Planned]**
- **Live multi-branch consolidated stock** view with real, persisted data across branches and entities. **[Planned]**
- **Live valuation** from current metal rates (sourced from M9) reflected in inventory value. **[Planned]**
- **Batch/lot and multi-invoice receipt** handling for larger shipments. **[Planned]**
- **Richer traceability timeline** with timestamps and responsible role per stage. **[Planned]**
- **Cycle-ready stock snapshots** to support periodic review (execution of counts remains M3). **[Planned]**

---

## 15. Validation Checklist

| Check | Result |
|-------|--------|
| Fully aligned with C1 | Pass — jewellery-native, accuracy-first, operating-model aware |
| Fully aligned with C2 M2 | Pass — stays within M2 records and boundaries |
| Fully aligned with C3 | Pass — roles referenced by why-they-use; no permissions defined |
| No implementation details | Pass — behaviour and outcomes only |
| No UI design | Pass — UX stated as expectations, not layouts |
| No APIs | Pass — integrations are business interactions |
| No database | Pass — data section is business records only |
| No RBAC | Pass — authority deferred to C3 |
| No workflow diagrams | Pass — processes described in business prose |
| Complete business specification | Pass — objectives, processes, FRs, rules, data, UX, reporting, notifications, integration, NFRs, assumptions, future |
| No cross-module absorption | Pass — M1/M3/M4/M5/M6/M9/M10/M13 referenced, never redefined |

---

## 16. Status and Next Step

| Item | Status |
|------|--------|
| PRD-M2 — Inventory Management | Created — ready for review |
| C4 — Product Roadmap | Intentionally deferred |
| Other module PRDs | Not started |

Layer 0, C1, C2, and C3 were not modified. New Inventory business rules, when needed, will be added by extending Layer 0 `05` per the roadmap — not within this PRD.

---

*End of PRD-M2 — Inventory Management.*
