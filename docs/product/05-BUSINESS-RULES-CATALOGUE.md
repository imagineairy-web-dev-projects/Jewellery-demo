# Business Rules Catalogue

**Product:** BOP — Back Office Portal  
**Document type:** Business rules catalogue  
**Audience:** Business owners, ERP buyers, project sponsors, business analysts, and quality assurance teams  
**Source:** Derived from the [BOP Product Intelligence Report](./BOP-PRODUCT-INTELLIGENCE.md), [Business Workflow Catalogue](./03-BUSINESS-WORKFLOW-CATALOGUE.md), [Business Capability Catalogue](./04-BUSINESS-CAPABILITY-CATALOGUE.md), and the current BOP demo

This catalogue defines the **business rules currently enforced or supported by BOP**. Rules describe business behaviour only. They do not describe screens, technical design, or future product intent.

Related documents:

| Document | Responsibility |
|----------|----------------|
| [BOP-PRODUCT-INTELLIGENCE.md](./BOP-PRODUCT-INTELLIGENCE.md) | Factual product observation source |
| [03-BUSINESS-WORKFLOW-CATALOGUE.md](./03-BUSINESS-WORKFLOW-CATALOGUE.md) | Business processes |
| [04-BUSINESS-CAPABILITY-CATALOGUE.md](./04-BUSINESS-CAPABILITY-CATALOGUE.md) | Business capabilities |
| **05-BUSINESS-RULES-CATALOGUE.md** | Business rules (this document) |

**Canonical workflow names used in this suite:** Receive Goods · GRN List · Inventory Overview · Print Barcode · Quick Sale

Rules are organised by capability. Numbering is sequential across the full catalogue (**BR-001** onward).

Each rule is tagged with one primary category for summary reporting:

| Category | Meaning |
|----------|---------|
| Document Rules | Rules governing business documents such as GRNs and invoices |
| Status Rules | Rules governing business statuses |
| Tax Rules | Rules governing tax treatment |
| Validation Rules | Rules governing required or conditional data |
| Workflow Rules | Rules governing process sequence or enabling conditions |
| Inventory Rules | Rules governing stock custody and stock actions |
| Barcode Rules | Rules governing labelling and print readiness |
| Sales Rules | Rules governing counter sales |
| Customer Rules | Rules governing customer handling in sales |
| Payment Rules | Rules governing payment settlement |

---

# Inventory Management

## Business Rules

### Rule BR-001

**Rule**

A Goods Received Note may be saved as Draft before completion.

**Category:** Document Rules

**Business Rationale**

Receiving may need to pause when shipment verification is incomplete, while still retaining the work in progress.

**Observed Behaviour**

Receive Goods supports Save as Draft. Draft status appears on the receipt and in GRN List.

---

### Rule BR-002

**Rule**

A Goods Received Note may be completed by Save, or by Save and Print.

**Category:** Document Rules

**Business Rationale**

The business may finalise receipt with or without an immediate print action.

**Observed Behaviour**

Receive Goods provides Save and Save & Print as completion actions. Save confirms inventory stock update. Save & Print confirms save plus a print job.

---

### Rule BR-003

**Rule**

A Goods Received Note in progress may be cancelled and discarded.

**Category:** Document Rules

**Business Rationale**

Incomplete or incorrect receipts must be removable before they enter the completed shipment record set.

**Observed Behaviour**

Cancel asks for confirmation and discards the current GRN draft session.

---

### Rule BR-004

**Rule**

Supplier, Invoice Number, Invoice Date, and Warehouse are required shipment fields on a Goods Received Note.

**Category:** Validation Rules

**Business Rationale**

A receipt must identify who supplied the goods, which invoice they arrived against, when the invoice is dated, and where the goods were received.

**Observed Behaviour**

These fields are marked as required on Receive Goods. Purchase Order, Receiving Employee, and Notes are not marked as required.

---

### Rule BR-005

**Rule**

A Purchase Order may be linked to a Goods Received Note, or the receipt may proceed without a Purchase Order.

**Category:** Document Rules

**Business Rationale**

Not every supplier delivery is tied to a purchase order at the time of receipt.

**Observed Behaviour**

Purchase Order can be selected, set to None, or cleared. Receipt continues with or without a PO link.

---

### Rule BR-006

**Rule**

Received item quantity is recorded in pieces (pcs), and item quantity is required when adding an item.

**Category:** Validation Rules

**Business Rationale**

Jewellery receipt counting is piece-based for operational control.

**Observed Behaviour**

Quantity uses a pcs unit and is marked as required in the receive-items step.

---

### Rule BR-007

**Rule**

Gross weight and net weight on received items are recorded in grams.

**Category:** Inventory Rules

**Business Rationale**

Jewellery valuation and stock control depend on weight measurement in grams.

**Observed Behaviour**

Receive Goods, GRN List, Inventory Overview, and Print Barcode present weights in grams (g).

---

### Rule BR-008

**Rule**

Monetary amounts on receipts and sales are expressed in Indian Rupees (₹).

**Category:** Document Rules

**Business Rationale**

The demonstrated commercial context is Indian jewellery trade pricing and settlement.

**Observed Behaviour**

Rates, amounts, taxes, MRP, cart totals, and payments are shown in ₹.

---

### Rule BR-009

**Rule**

Items may be added to a Goods Received Note by scan/search or by manual entry.

**Category:** Workflow Rules

**Business Rationale**

Receiving must continue when an item is not found through barcode or catalogue search.

**Observed Behaviour**

Receive Goods supports scan/search add and Add Manual Item entry of description, purity, weights, quantity, and rate.

---

### Rule BR-010

**Rule**

Received line items may be corrected or removed before the Goods Received Note is saved.

**Category:** Document Rules

**Business Rationale**

Shipment verification may require quantity, weight, or rate correction before the receipt becomes final.

**Observed Behaviour**

Receive Goods allows edit of quantity, gross weight, net weight, and rate, and allows deletion of a received line before save.

---

### Rule BR-011

**Rule**

Goods Received Note tax may be GST 18% (CGST + SGST), GST 3% (Jewellery Special), or No Tax.

**Category:** Tax Rules

**Business Rationale**

Different receipts may attract different tax treatments.

**Observed Behaviour**

Receive Goods Tax Type offers GST 18% (9% CGST + 9% SGST), GST 3% (Jewellery Special), and No Tax. The invoice summary recalculates tax accordingly.

---

### Rule BR-012

**Rule**

Other charges and percentage discount may be applied to a Goods Received Note before total calculation.

**Category:** Tax Rules

**Business Rationale**

Receipt valuation may include additional charges and commercial discount.

**Observed Behaviour**

Advanced Options allow Other Charges (₹) and Discount (%). Invoice Summary and calculation view reflect the adjusted totals.

---

### Rule BR-013

**Rule**

GST on a Goods Received Note is calculated on the discounted item subtotal plus other charges.

**Category:** Tax Rules

**Business Rationale**

Taxable receipt value includes commercial adjustments before tax.

**Observed Behaviour**

Invoice calculation uses discounted subtotal plus other charges as the taxable base, then applies the selected tax type.

---

### Rule BR-014

**Rule**

A Goods Received Note has one of two shipment statuses: Draft or Completed.

**Category:** Status Rules

**Business Rationale**

The business distinguishes unfinished receipts from finalised receipts.

**Observed Behaviour**

GRN List shows Draft and Completed statuses and counts both in shipment KPIs.

---

### Rule BR-015

**Rule**

Only Draft Goods Received Notes may be discarded from the shipment log.

**Category:** Document Rules

**Business Rationale**

Completed receipts remain part of the shipment record; unfinished drafts may be removed.

**Observed Behaviour**

Discard Drafts rejects the action when no selected receipt is in Draft status, and removes only selected drafts when confirmed.

---

### Rule BR-016

**Rule**

A Draft Goods Received Note may be reopened for continued editing.

**Category:** Workflow Rules

**Business Rationale**

Incomplete receiving work must be resumable from the shipment log.

**Observed Behaviour**

GRN List Edit Details continues into Receive Goods for the selected receipt.

---

### Rule BR-017

**Rule**

High-value Goods Received Notes may be identified as receipts exceeding ₹3 lakh.

**Category:** Document Rules

**Business Rationale**

Management may focus review on high-value shipments.

**Observed Behaviour**

GRN List provides a High Value (> ₹3L) filter that retains receipts with total amount above ₹300,000.

---

### Rule BR-018

**Rule**

An inventory item may hold one of the following stock statuses: Available, Reserved, Transferred, Sold, Repair, or Hold.

**Category:** Status Rules

**Business Rationale**

Jewellery custody and commercial readiness must be distinguishable in live stock.

**Observed Behaviour**

Inventory Overview displays and filters these statuses. Detail and KPI views reflect Available and Reserved counts.

---

### Rule BR-019

**Rule**

An Available inventory item may be reserved, and a Reserved item may be returned to Available.

**Category:** Inventory Rules

**Business Rationale**

Stock may be held for a customer or commercial commitment without completing a sale.

**Observed Behaviour**

Inventory Overview reserve actions toggle item status between Reserved and Available. Reserved count updates in stock KPIs.

---

### Rule BR-020

**Rule**

Transferring stock assigns a destination branch and sets the item status to Transferred.

**Category:** Inventory Rules

**Business Rationale**

Inter-branch movement must update both custody location and stock status.

**Observed Behaviour**

Inventory Overview transfer asks for a destination branch, updates the item branch, and sets status to Transferred.

---

### Rule BR-021

**Rule**

Low stock may be identified using a weight-based threshold of gross weight below 5 grams.

**Category:** Inventory Rules

**Business Rationale**

The demo surfaces lightweight pieces as low-stock attention items.

**Observed Behaviour**

Inventory Overview Low Stock filter and KPI treat items with gross weight below 5.0 g as low stock.

---

### Rule BR-022

**Rule**

Inventory movement history follows the business sequence: Received (GRN) → Tagged & Barcoded → Transferred to Showroom → Current custody or outcome.

**Category:** Workflow Rules

**Business Rationale**

Traceability requires a clear lifecycle from receipt to current custody or sale outcome.

**Observed Behaviour**

Inventory Overview Movement History presents these stages. Final outcome labels change with status (for example Available in Store, Reserved / Customer Hold, Sold / Dispatched, or In Transit).

---

# Barcode Management

## Business Rules

### Rule BR-023

**Rule**

Barcode printing begins from a selected Goods Received Note.

**Category:** Workflow Rules

**Business Rationale**

Jewellery tags are issued against received goods, not as an unlinked labelling activity.

**Observed Behaviour**

Print Barcode requires supplier/GRN selection and Load Items from GRN before the item review stage becomes available.

---

### Rule BR-024

**Rule**

Both Draft and Completed Goods Received Notes may be used as sources for barcode printing.

**Category:** Document Rules

**Business Rationale**

Labelling may be required before or after the receipt is fully completed.

**Observed Behaviour**

Print Barcode GRN options include Draft and Completed GRN documents.

---

### Rule BR-025

**Rule**

Received Date on the print session is taken from the selected Goods Received Note and is not manually entered.

**Category:** Validation Rules

**Business Rationale**

Label printing inherits receipt timing from the source GRN.

**Observed Behaviour**

Received Date is auto-filled from the selected GRN and shown as read-only.

---

### Rule BR-026

**Rule**

Items loaded for printing carry a label status of Pending or Printed.

**Category:** Status Rules

**Business Rationale**

The business must distinguish pieces still awaiting tags from pieces already labelled.

**Observed Behaviour**

Print Barcode item list shows Pending or Printed status. Printing updates status to Printed.

---

### Rule BR-027

**Rule**

Label print actions become available only after one or more items are selected for printing.

**Category:** Workflow Rules

**Business Rationale**

Print volume must be intentional; an empty selection must not release labels.

**Observed Behaviour**

Save Draft Queue, Print Selected, and Print All Labels remain unavailable until items are selected. Footer guidance asks the operator to select items before printing.

---

### Rule BR-028

**Rule**

Each selected item may specify the number of label copies to print.

**Category:** Barcode Rules

**Business Rationale**

Some pieces may require multiple physical tags.

**Observed Behaviour**

Print Barcode allows a copies value per item. Total Label Copies reflects the sum of selected copy counts.

---

### Rule BR-029

**Rule**

MRP may optionally be printed on the jewellery tag.

**Category:** Barcode Rules

**Business Rationale**

Retail price display on the physical tag may be required or omitted by business choice.

**Observed Behaviour**

Print MRP can be enabled or disabled. The tag preview shows or hides the MRP line accordingly.

---

### Rule BR-030

**Rule**

HUID may optionally be printed on the jewellery tag.

**Category:** Barcode Rules

**Business Rationale**

Hallmark unique identification may be included on the physical tag by business choice.

**Observed Behaviour**

Print HUID can be enabled or disabled. The tag preview shows or hides the HUID line accordingly.

---

### Rule BR-031

**Rule**

A print queue may be saved as a draft without completing printing.

**Category:** Document Rules

**Business Rationale**

Labelling work may be paused and resumed without losing the prepared selection.

**Observed Behaviour**

Print Barcode supports Save Draft Queue after items are selected.

---

### Rule BR-032

**Rule**

An individual item may be printed immediately without waiting for a full-queue print.

**Category:** Barcode Rules

**Business Rationale**

Operators may need to issue a single tag during verification or reprint.

**Observed Behaviour**

Print Barcode supports Print Tag Now for a single row and updates that item to Printed.

---

### Rule BR-033

**Rule**

A custom barcode item may be added to the print list in addition to GRN-loaded items.

**Category:** Barcode Rules

**Business Rationale**

Occasional labelling needs may fall outside the loaded GRN lines.

**Observed Behaviour**

After items are loaded, Add Custom Barcode to List allows creation of an additional print item.

---

# Sales Management

## Business Rules

### Rule BR-034

**Rule**

Checkout requires a selected customer or a walk-in customer.

**Category:** Customer Rules

**Business Rationale**

Every completed sale must be associated with a buyer identity, even if the buyer is not a registered customer.

**Observed Behaviour**

Proceed to Checkout does not open settlement until a customer or walk-in is selected. The operator is prompted to select a customer or walk-in.

---

### Rule BR-035

**Rule**

A sale may proceed with a walk-in customer when no registered customer is used.

**Category:** Customer Rules

**Business Rationale**

Counter trade includes customers who are not registered in the customer base.

**Observed Behaviour**

Quick Sale supports Continue as Walk-in and treats the walk-in as the active customer for checkout.

---

### Rule BR-036

**Rule**

A new customer may be registered during the sale session.

**Category:** Customer Rules

**Business Rationale**

Counter staff may enrol a buyer at the point of sale without leaving the sale.

**Observed Behaviour**

Quick Sale Register captures name and phone and selects the newly registered customer for the current sale.

---

### Rule BR-037

**Rule**

Only In Stock catalogue items may be added to the sales cart.

**Category:** Sales Rules

**Business Rationale**

Reserved jewellery is not available for immediate sale through the cart.

**Observed Behaviour**

Reserved catalogue items show Reserved and cannot be added to the cart. In Stock items can be added.

---

### Rule BR-038

**Rule**

Checkout, Hold Sale, and Save Estimate require at least one item in the cart.

**Category:** Validation Rules

**Business Rationale**

Sale actions apply only when there is commercial content to bill, hold, or estimate.

**Observed Behaviour**

These actions remain unavailable while the cart is empty and become available after items are added.

---

### Rule BR-039

**Rule**

Sales billing includes making charges and applies GST at 3% jewellery standard.

**Category:** Tax Rules

**Business Rationale**

Jewellery counter pricing separates making charges and applies the jewellery GST treatment used in the demo.

**Observed Behaviour**

Cart and checkout show Subtotal, Making Charges, Discount, GST (3% Jewellery standard), and Grand Total. GST is calculated at 3% on the taxable sale amount after discount.

---

### Rule BR-040

**Rule**

A rupee discount may be applied to the sales cart before tax and grand total calculation.

**Category:** Sales Rules

**Business Rationale**

Counter promotions or negotiated reductions may reduce the billable amount.

**Observed Behaviour**

Quick Sale Discount (₹) reduces the taxable amount used for GST and Grand Total.

---

### Rule BR-041

**Rule**

A sale may be placed on Hold without completing payment.

**Category:** Sales Rules

**Business Rationale**

Counter work may pause a sale while preserving the current billing session outcome as a held sale.

**Observed Behaviour**

Hold Sale is available when the cart has items and confirms that the sale is placed on the hold queue.

---

### Rule BR-042

**Rule**

An estimate may be saved and printed without completing payment.

**Category:** Sales Rules

**Business Rationale**

Customers may request a priced estimate before committing to purchase.

**Observed Behaviour**

Save Estimate is available when the cart has items and confirms that a rough estimate is saved and printed.

---

### Rule BR-043

**Rule**

Payment may be split across Cash, UPI / QR, Card, Old Gold Exchange, and Gift Voucher / Coupon.

**Category:** Payment Rules

**Business Rationale**

Jewellery settlement often combines multiple tender types in one invoice.

**Observed Behaviour**

Checkout Payment Allocation accepts values for each of these tender types and totals them as Amount Paid.

---

### Rule BR-044

**Rule**

A sale may be finalised only when allocated payments cover the invoice due amount.

**Category:** Payment Rules

**Business Rationale**

The invoice must be settled before the sale is completed and printed.

**Observed Behaviour**

Finalize Sale & Print Invoice remains unavailable while Remaining Balance is due. When allocated payments cover the invoice due amount, finalisation becomes available and completing it issues the invoice and clears the sale session.

---

### Rule BR-045

**Rule**

Partial payment leaves a remaining balance and does not finalise the sale.

**Category:** Payment Rules

**Business Rationale**

Under-settled invoices must remain open until fully allocated.

**Observed Behaviour**

Checkout shows Remaining Balance while Amount Paid is less than invoice due, and finalisation stays unavailable.

---

### Rule BR-046

**Rule**

After a sale is finalised, the cart and customer selection are cleared for the next transaction.

**Category:** Workflow Rules

**Business Rationale**

Each completed invoice closes the current counter session before the next sale begins.

**Observed Behaviour**

Successful finalisation resets cart contents, discount, customer selection, and related sale session content.

---

# Rule Coverage Summary

| Rule Category | Number of Rules | Rule IDs |
|---------------|-----------------|----------|
| Document Rules | 10 | BR-001, BR-002, BR-003, BR-005, BR-008, BR-010, BR-015, BR-017, BR-024, BR-031 |
| Status Rules | 3 | BR-014, BR-018, BR-026 |
| Tax Rules | 4 | BR-011, BR-012, BR-013, BR-039 |
| Validation Rules | 4 | BR-004, BR-006, BR-025, BR-038 |
| Workflow Rules | 6 | BR-009, BR-016, BR-022, BR-023, BR-027, BR-046 |
| Inventory Rules | 4 | BR-007, BR-019, BR-020, BR-021 |
| Barcode Rules | 5 | BR-028, BR-029, BR-030, BR-032, BR-033 |
| Sales Rules | 4 | BR-037, BR-040, BR-041, BR-042 |
| Customer Rules | 3 | BR-034, BR-035, BR-036 |
| Payment Rules | 3 | BR-043, BR-044, BR-045 |
| **Total** | **46** | **BR-001 to BR-046** |

## Capability Coverage

| Capability | Rules |
|------------|-------|
| Inventory Management | BR-001 to BR-022 |
| Barcode Management | BR-023 to BR-033 |
| Sales Management | BR-034 to BR-046 |

---

# Rule Catalogue Statement

This catalogue contains **46 observable business rules** governing the three implemented BOP capabilities.

Rules were sourced only from:

- The current BOP demo behaviour
- The Product Intelligence Report
- The Business Workflow Catalogue
- The Business Capability Catalogue

No external jewellery-industry norms were introduced beyond what the demo itself demonstrates.

This catalogue is intended as the authoritative reference for business behaviour in UAT scenario design and for inclusion in the client-facing Software Requirements Specification.

---

*End of Business Rules Catalogue.*
