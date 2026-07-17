# Business Workflow Catalogue

**Product:** BOP — Back Office Portal  
**Document type:** Business process catalogue  
**Audience:** Business owners, jewellery retailers and wholesalers, project sponsors, product owners, and business analysts  
**Source:** Derived from [BOP Product Intelligence Report](./BOP-PRODUCT-INTELLIGENCE.md)

This catalogue documents every business workflow supported in the current BOP demo. It describes how jewellery operations are performed using BOP, not how the software is built.

Related documents in the product documentation suite:

| Document | Responsibility |
|----------|----------------|
| [BOP-PRODUCT-INTELLIGENCE.md](./BOP-PRODUCT-INTELLIGENCE.md) | Factual product observation source |
| **03-BUSINESS-WORKFLOW-CATALOGUE.md** | Business processes (this document) |
| [04-BUSINESS-CAPABILITY-CATALOGUE.md](./04-BUSINESS-CAPABILITY-CATALOGUE.md) | Business capabilities |
| [05-BUSINESS-RULES-CATALOGUE.md](./05-BUSINESS-RULES-CATALOGUE.md) | Business rules |

**Canonical workflow names used in this suite:** Receive Goods · GRN List · Inventory Overview · Print Barcode · Quick Sale

---

# Receive Goods

## Purpose

Receive Goods records jewellery received from a supplier into the business. The workflow creates a Goods Received Note (GRN) that captures who supplied the goods, which invoice they arrived against, where they were received, who received them, what items arrived, and how taxes and charges apply.

This is the operational entry point for new stock entering the organisation.

## Business Trigger

A supplier delivers jewellery to the warehouse, storage location, or showroom.

Typical accompanying documents include a supplier invoice and, optionally, a purchase order.

## Preconditions

Observable preconditions supported by the workflow:

- A supplier is identified (example in the demo: Shree Radhe Jewellers).
- An invoice number and invoice date are available.
- A receiving warehouse is selected (Main Warehouse, Storage B, or Showroom).
- A receiving employee is identified.
- Items to be received can be identified by barcode/item search or entered manually.
- Optional: a purchase order may already exist and be linked to the receipt.

## Primary Users

- Inventory Executive

## Business Workflow

```
Supplier Delivery
↓
Identify Supplier
↓
Record Invoice Details
↓
Link Purchase Order (optional)
↓
Select Warehouse and Receiving Employee
↓
Receive Items (scan, search, or manual entry)
↓
Adjust Quantities, Weights, and Rates as Required
↓
Apply Tax Type, Other Charges, and Discount
↓
Review Invoice Summary and Tax Calculation
↓
Save GRN
  ├── Save as Draft
  ├── Save
  └── Save and Print
```

## Business Outputs

- Goods Received Note (GRN), held as Draft or Completed on save
- Line-item receipt of jewellery (item code, description, purity, gross weight, net weight, quantity, rate, amount)
- Invoice summary including items, quantity, gross weight, tax, other charges, and total amount
- Confirmation that inventory stock has been updated (on Save)
- Optional print job associated with the saved GRN (on Save and Print)

## Downstream Process

```
Receive Goods
↓
GRN List (review, print receipt, or continue editing drafts)
↓
Print Barcode
↓
Inventory Overview
```

## Exception Cases

| Exception | Observable outcome |
|-----------|-------------------|
| Save as Draft | GRN is retained in Draft status for later completion |
| Cancel / discard | Draft receipt is discarded and the session is cleared |
| Manual item entry | An item not found by scan or search is added by description, purity, weight, quantity, and rate |
| Item correction | Quantity, gross weight, net weight, or rate for a received line can be corrected before save |
| Item removal | A received line can be removed before save |
| Purchase order cleared | Linked purchase order can be cleared so the receipt proceeds without a PO |

## Business Value

- Establishes an auditable record of jewellery entering the business.
- Links supplier, invoice, warehouse, and receiving staff in one receipt.
- Captures weights, purity, and value at the point of receipt.
- Supports incomplete receipts through drafts when verification is not finished.
- Provides a calculated tax and charges summary before the GRN is finalised.

## Business Notes

- The workflow is presented as a four-stage business process: Shipment Details → Receive Items → Review → Complete.
- Tax options include GST 18% (CGST + SGST), GST 3% (Jewellery Special), or no tax.
- Quantity is recorded in pieces (pcs).
- Weights are recorded in grams.
- Currency amounts are expressed in Indian Rupees (₹).

---

# Print Barcode

## Purpose

Print Barcode produces jewellery tags and barcode labels for items already recorded on a Goods Received Note. Labels identify each piece on the shop floor and carry business details such as barcode, item code, description, purity, weights, MRP, and HUID where required.

## Business Trigger

Jewellery has been received against a GRN and must be tagged before it is put on display, transferred, reserved, or sold.

## Preconditions

Observable preconditions supported by the workflow:

- A Goods Received Note exists and can be selected.
- A supplier associated with that GRN is available.
- Items have already been received on the selected GRN.
- A printer station is treated as connected.
- Items to print are selected and copy counts are set before print actions are enabled.

## Primary Users

- Inventory Executive

## Business Workflow

```
Select Supplier and Goods Received Note
↓
Confirm Received Date from the GRN
↓
Load Received Items from the GRN
↓
Review Items for Labelling
↓
Select Items and Set Label Copies
↓
Preview Jewellery Tag Layout
↓
Choose Label Template and Destination Printer
↓
Apply Label Options (MRP, HUID, calibration settings as required)
↓
Print Labels
  ├── Print Selected
  ├── Print All Labels
  └── Print Single Item Immediately
```

## Business Outputs

- Printed jewellery barcode labels / tags
- Updated label status for items (Pending or Printed)
- Optional saved draft of the print queue
- Print queue summary (selected items and total label copies)

Label content supported in the preview includes:

- Barcode
- Item code
- Item description
- Purity
- Gross weight
- Net weight
- MRP (when enabled)
- HUID (when enabled)
- Brand shown on tag: Calcutta Jeweller

## Downstream Process

```
Print Barcode
↓
Inventory Overview (items appear as tagged and available for custody / sale)
↓
Quick Sale
```

## Exception Cases

| Exception | Observable outcome |
|-----------|-------------------|
| Save draft print queue | Print selection and configuration can be saved as a draft queue |
| Cancel print session | Current print session is cleared |
| Items pending print | Items may remain in Pending status until printed |
| Partial print | Only selected items may be printed |
| Reprint / single print | An individual item can be printed immediately |
| Custom barcode added | A custom item can be added to the print list outside the loaded GRN lines |
| Scanner shortcut | An existing physical tag barcode can be used to find and select that item in the GRN list |
| Template change | Dual-wing, single label, or hang-tag layout can be chosen before printing |

## Business Value

- Connects receipt documents to physical item identity through barcodes and tags.
- Supports HUID and MRP printing for hallmark and retail compliance presentation.
- Allows operators to verify tag content before committing print volume.
- Supports both full-GRN and selective labelling, including multi-copy tags.

## Business Notes

- The workflow is presented as a four-stage business process: Select GRN → Review Items → Preview Label → Print.
- Later stages remain unavailable until the GRN is loaded and items are reviewed or selected.
- Label templates supported: Dual Wing Jewellery Tag (100mm × 25mm), Single Label (50mm × 25mm), Hang Tag (Classic Cardboard).
- Destination printers supported in the demo: TSC TE244, Zebra ZD220, Microsoft Print to PDF.
- GRNs available for labelling include both Draft and Completed documents.

---

# GRN List

## Purpose

GRN List provides a shipment log of Goods Received Notes. Store and inventory management use it to find receipts, inspect what was received, review financial totals, print receipt documents, continue unfinished drafts, and perform bulk actions across selected receipts.

## Business Trigger

A store manager or inventory staff member needs to review, locate, print, edit, export, or discard goods receipt records.

The workflow is also used after Receive Goods when staff return to the shipment log.

## Preconditions

Observable preconditions supported by the workflow:

- One or more Goods Received Notes exist in the shipment log.
- Receipts carry supplier, invoice, warehouse, employee, status, and valuation data.
- For edit continuation, a draft GRN may be selected.
- For discard, only Draft receipts can be discarded.

## Primary Users

- Store Manager

## Business Workflow

```
Open Shipment Log
↓
Review Receipt KPIs (total receipts, value received, completed, drafts)
↓
Search or Filter Receipts
↓
Select a Goods Received Note
↓
Inspect Receipt Metadata, Received Items, and Financial Breakdown
↓
Take Action
  ├── Print Receipt
  ├── Edit Details (continue draft in Receive Goods)
  ├── Create New GRN
  ├── Bulk Print Bills
  ├── Export Selected Receipts
  └── Discard Drafts
```

## Business Outputs

- Reviewed GRN shipment records
- Printed receipt documents (individual or bulk)
- Exported receipt logs (CSV for selected receipts)
- Discarded draft GRNs (drafts only)
- Continuation into Receive Goods for new or edited receipts

## Downstream Process

```
GRN List
├── New GRN / Edit Details → Receive Goods
├── Print Tags path (from receipt) → Print Barcode (operationally related)
└── Completed receipts support inventory and sales readiness
```

## Exception Cases

| Exception | Observable outcome |
|-----------|-------------------|
| Draft receipts | Drafts remain visible and countable in the shipment log |
| Discard drafts | Only Draft-status receipts can be discarded; Completed receipts are not discarded through this action |
| No matching receipts | Search or filters may return no receipts |
| High-value filter | Receipts can be narrowed to high-value shipments (above ₹3 lakh in the demo) |
| Sync receipts | Shipment log can be refreshed against the company accounting view presented in the demo |

## Business Value

- Gives management visibility of all goods receipts in one shipment log.
- Separates Completed receipts from unfinished Drafts.
- Supports financial oversight through receipt value and tax breakdown.
- Enables bulk operational actions across selected receipts.
- Provides a controlled path back into Receive Goods for incomplete work.

## Business Notes

- Receipt statuses observed: Completed and Draft.
- Quick operational filters include Completed, Drafts, Today, This Week, High Value, and supplier-specific shortcuts.
- Advanced filters include Supplier, Warehouse, and Status.
- Detail review includes invoice number, invoice date, warehouse, received-by employee, received items, subtotal, other charges, taxes, and total valuation.

---

# Inventory Overview

## Purpose

Inventory Overview presents live jewellery stock held across branches and locations. It allows the business to find pieces by barcode, design attributes, HUID, or status; inspect pricing and custody; follow movement history; and perform stock actions such as reserve, transfer, print tags, and export.

## Business Trigger

A store manager needs to know what stock is available, where it is held, how it is valued, or what operational action should be taken on selected pieces.

## Preconditions

Observable preconditions supported by the workflow:

- Jewellery items exist in inventory after receipt and tagging.
- Items carry barcode, category, purity, weights, branch, location, status, HUID, and pricing attributes.
- For bulk actions, one or more items are selected.
- For transfer, a destination branch is provided.

## Primary Users

- Store Manager

## Business Workflow

```
Open Inventory Overview
↓
Review Stock KPIs (total items, inventory value, available, reserved, low stock)
↓
Search or Filter Jewellery
↓
Select an Item
↓
Inspect Item Properties, Pricing, Custody, and Movement History
↓
Take Stock Action
  ├── Reserve Item(s)
  ├── Transfer Stock to Another Branch
  ├── Print Barcode Tags
  ├── Export Stock Records
  └── Export Full Inventory Valuation Report
```

## Business Outputs

- Live view of jewellery stock and valuation
- Updated stock status (for example Available ↔ Reserved, or Transferred)
- Updated branch custody after transfer
- Barcode print-queue addition for selected items
- Exported stock records / valuation report

Movement history stages observed for an item:

```
Received (GRN)
↓
Tagged and Barcoded
↓
Transferred to Showroom
↓
Available in Store
  (or Reserved / Sold / In Transit / other status outcome)
```

## Downstream Process

```
Inventory Overview
├── Print Barcode Tags → Print Barcode (operationally related)
└── Available stock → Quick Sale
```

## Exception Cases

| Exception | Observable outcome |
|-----------|-------------------|
| Reserved stock | Item status can be set to Reserved; reserved items are tracked in KPIs |
| Transferred stock | Item moves to a destination branch with Transferred status |
| Sold stock | Sold items remain visible with Sold status |
| Repair / Hold | Items may be held in Repair or Hold status |
| Low stock | Lightweight pieces are surfaced under Low Stock in the demo |
| No jewellery found | Search or filters may return no matching items |
| Sync stock | Live stock view can be refreshed |

## Business Value

- Provides a single live picture of jewellery across branches and locations.
- Improves custody control through branch and location visibility.
- Supports commercial decisions with metal value, making charge, and MRP.
- Improves traceability through movement history from receipt to current custody.
- Enables operational actions (reserve, transfer, label, export) without leaving inventory review.

## Business Notes

- Stock statuses observed: Available, Reserved, Transferred, Sold, Repair, Hold.
- Branches observed: Main Showroom, Mumbai Branch, Delhi Hub.
- Categories observed include Chain, Ring, Bangle, Pendant, Earrings, Necklace, Bracelet, and related jewellery types.
- Metals observed: Gold, Diamond, Silver.
- Purities observed include 22K, 18K, and 14K filter options.
- HUID is presented as the hallmark unique identification for the piece.

---

# Quick Sale

## Purpose

Quick Sale is the counter sales workflow for selling jewellery from live stock. It supports customer identification (registered or walk-in), product selection, cart billing with making charges and jewellery GST, split payment collection, and finalisation of the sales invoice.

## Business Trigger

A customer wishes to purchase jewellery at the counter.

## Preconditions

Observable preconditions supported by the workflow:

- Products are available in the sales catalogue (In Stock items can be added to the cart).
- Before checkout, a customer must be selected or a walk-in customer must be chosen.
- The cart must contain at least one item before checkout, hold, or estimate actions are available.
- For finalising payment, allocated payments must cover the invoice due amount.

## Primary Users

- Store Manager  
  (workflow is a sales counter operation; the demo presents this role on the Quick Sale workspace)

## Business Workflow

```
Customer Arrives at Counter
↓
Identify Customer
  ├── Search Registered Customer
  ├── Register New Customer
  └── Continue as Walk-in
↓
Search or Filter Jewellery Catalogue
↓
Add Items to Cart
↓
Review Matching Recommendations (optional upsell)
↓
Adjust Quantities and Discount
↓
Review Subtotal, Making Charges, GST, and Grand Total
↓
Proceed to Checkout
↓
Allocate Payment
  ├── Cash
  ├── UPI / QR
  ├── Card
  ├── Old Gold Exchange
  └── Gift Voucher / Coupon
↓
Confirm Remaining Balance is Settled
↓
Finalise Sale and Print Invoice
```

## Business Outputs

- Sales invoice for the completed transaction
- Printed invoice / receipt
- Settled payment allocation across one or more tender types
- Optional held sale
- Optional saved estimate
- Cleared cart and customer selection after successful finalisation

## Downstream Process

```
Quick Sale
↓
Completed Sale / Sales Invoice
↓
Inventory status impact on sold pieces (Sold status is represented in Inventory Overview)
```

Sales History is named in navigation but is not an implemented workflow in the current demo.

## Exception Cases

| Exception | Observable outcome |
|-----------|-------------------|
| Walk-in customer | Sale can proceed without a registered customer profile |
| Reserved catalogue item | Reserved items cannot be added to the cart |
| Checkout blocked without customer | Checkout does not proceed until a customer or walk-in is selected |
| Hold sale | Current sale can be placed on hold |
| Save estimate | A rough estimate can be saved and printed without completing payment |
| Partial payment | Remaining balance stays due until payment allocation covers the invoice |
| Deselect customer | Customer can be cleared and reselected before checkout |
| Birthday recognition | Birthday ribbon is shown when the selected customer’s birthday is today |
| Outstanding balance | Customer outstanding balance is visible on the profile |
| Upsell recommendations | Related jewellery recommendations appear after product interest is shown |

## Business Value

- Speeds counter billing for jewellery retail.
- Supports both known customers and walk-in trade.
- Handles jewellery-specific pricing with making charges and 3% jewellery GST.
- Supports real-world settlement through split tender, including old gold exchange and vouchers.
- Captures loyalty context and customer wishlist information during the sale conversation.

## Business Notes

- Loyalty tiers observed: Platinum Member, Gold Member, Silver Member, and General Customer (walk-in).
- Cart pricing lines include Subtotal, Making Charges, Discount (₹), GST (3% Jewellery standard), and Grand Total.
- Payment methods observed: Cash, UPI / QR Code, Card Swipe, Old Gold Exchange Value, Gift Voucher / Coupon.
- Catalogue filters include rings, chains, bangles, necklaces, diamonds, 22K gold, and 18K gold.
- Product availability shown in catalogue: In Stock or Reserved.

---

# End-to-End Business Process

The current BOP demo supports a continuous jewellery operations chain from supplier intake to counter sale.

```
Supplier
↓
Receive Goods
↓
Goods Received Note (Draft or Completed)
↓
GRN List (shipment log, review, print, edit drafts)
↓
Print Barcode
↓
Jewellery Tags / Barcodes Issued
↓
Inventory Overview
  (custody, valuation, reserve, transfer, low stock, movement history)
↓
Customer at Counter
↓
Quick Sale
↓
Split Payment Settlement
↓
Sales Invoice
```

## How the Modules Connect

| Stage | Business activity | BOP workflow |
|-------|-------------------|--------------|
| 1 | Supplier delivers jewellery | Receive Goods |
| 2 | Business records the receipt | Goods Received Note created |
| 3 | Management reviews shipment history | GRN List |
| 4 | Pieces are physically identified | Print Barcode |
| 5 | Stock is visible across branches | Inventory Overview |
| 6 | Customer purchases jewellery | Quick Sale |
| 7 | Payment is collected and invoice issued | Finalise Sale and Print Invoice |

## Operational Continuity Notes

- Receive Goods feeds the shipment log used in GRN List.
- Print Barcode starts from a selected GRN and its received items.
- Inventory Overview presents the post-receipt lifecycle: received, tagged, transferred, and current custody or sale status.
- Quick Sale sells from the jewellery catalogue that reflects stock availability.
- Reports, Purchase, Customers, Suppliers, Accounts, Stock Transfer, Stock Count, Damaged Stock, and Sales History appear as product areas in navigation but are not implemented as complete workflows in the current demo.

---

*End of Business Workflow Catalogue.*
