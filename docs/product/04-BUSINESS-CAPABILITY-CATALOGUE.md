# Business Capability Catalogue

**Product:** BOP — Back Office Portal  
**Document type:** Business capability catalogue  
**Audience:** Business owners, ERP buyers, jewellery retailers and wholesalers, project sponsors, and business analysts  
**Source:** Derived from the [BOP Product Intelligence Report](./BOP-PRODUCT-INTELLIGENCE.md) and the [Business Workflow Catalogue](./03-BUSINESS-WORKFLOW-CATALOGUE.md)

This catalogue describes **what business capabilities BOP currently provides**. Capabilities are organised independently of individual screens. Detailed process steps are documented in the Business Workflow Catalogue and are referenced here rather than repeated.

Related documents in the product documentation suite:

| Document | Responsibility |
|----------|----------------|
| [BOP-PRODUCT-INTELLIGENCE.md](./BOP-PRODUCT-INTELLIGENCE.md) | Factual product observation source |
| [03-BUSINESS-WORKFLOW-CATALOGUE.md](./03-BUSINESS-WORKFLOW-CATALOGUE.md) | Business processes |
| **04-BUSINESS-CAPABILITY-CATALOGUE.md** | Business capabilities (this document) |
| [05-BUSINESS-RULES-CATALOGUE.md](./05-BUSINESS-RULES-CATALOGUE.md) | Business rules |

**Canonical workflow names used in this suite:** Receive Goods · GRN List · Inventory Overview · Print Barcode · Quick Sale

---

# Inventory Management

## Business Goal

Maintain accurate jewellery inventory from supplier receipt through live stock custody and operational stock actions.

## Business Purpose

Inventory Management enables the organisation to:

- Record jewellery received from suppliers against invoices and warehouses
- Maintain a shipment log of Goods Received Notes
- View live stock across branches and locations
- Inspect item identity, weights, purity, pricing, and movement history
- Reserve stock, transfer stock between branches, and export stock records

This capability is the operational foundation for knowing what jewellery the business holds, where it is held, and at what value.

## Supported Workflows

- Receive Goods
- GRN List
- Inventory Overview

See [Business Workflow Catalogue](./03-BUSINESS-WORKFLOW-CATALOGUE.md) for process detail.

## Primary Users

- Inventory Executive
- Store Manager

## Business Records Managed

- Goods Received Note (GRN)
- GRN line items (received jewellery)
- Inventory item / stock piece
- Stock status (Available, Reserved, Transferred, Sold, Repair, Hold)
- Branch and location custody
- Movement history (Received → Tagged & Barcoded → Transferred → Current custody / outcome)
- Receipt and inventory valuation summaries

## Business Value

- Improves stock accuracy from the point of supplier receipt
- Reduces reliance on manual shipment and stock registers
- Improves traceability of jewellery through receipt, custody, and status change
- Supports management visibility of inventory value, availability, reservations, and low stock
- Enables controlled operational actions such as reserve, transfer, and stock export

## Capability Boundaries

**Included**

- Goods receipt and GRN creation (including draft and completed receipts)
- Shipment log review, search, filter, print, export, and draft discard
- Live inventory visibility across branches and locations
- Stock inspection (properties, pricing, HUID, movement history)
- Stock actions supported within Inventory Overview: reserve, transfer, print-tag queueing, and export

**Not included**

- Dedicated procurement or purchase-order management as a complete capability
- Dedicated stock count / physical verification capability
- Dedicated damaged stock handling capability
- Manufacturing or job-work production management
- Standalone Stock Transfer module (present only as a navigation product area)

---

# Barcode Management

## Business Goal

Identify jewellery pieces physically through barcode labels and jewellery tags linked to received goods.

## Business Purpose

Barcode Management enables the organisation to:

- Select a Goods Received Note as the source of items to label
- Review received items and decide which pieces require tags
- Preview jewellery tag content before printing
- Print one or many barcode labels to a connected label printer
- Include business-critical tag details such as barcode, purity, weights, MRP, and HUID

This capability connects the goods receipt record to the physical piece used on the shop floor.

## Supported Workflows

- Print Barcode

See [Business Workflow Catalogue](./03-BUSINESS-WORKFLOW-CATALOGUE.md) for process detail.

## Primary Users

- Inventory Executive

## Business Records Managed

- Barcode / jewellery tag
- Print queue (selected items and label copies)
- Label print status (Pending, Printed)
- Label template selection (dual-wing tag, single label, hang tag)
- Printer destination assignment
- Tag attributes: barcode, item code, description, purity, gross weight, net weight, MRP, HUID

## Business Value

- Improves physical identification of jewellery on the shop floor
- Supports hallmark and retail presentation through HUID and MRP on tags
- Reduces labelling errors by allowing tag preview before print
- Supports both full-receipt and selective labelling, including multiple copies per piece
- Strengthens the link between GRN documents and tagged inventory

## Capability Boundaries

**Included**

- GRN-based barcode and jewellery tag printing
- Item selection, copy control, and print queue handling
- Tag preview and template choice
- Printer selection and basic label calibration options
- Optional scan-assisted selection of an item already on the GRN print list

**Not included**

- Independent barcode design studio beyond the supported templates
- Automatic transfer of print selections from Inventory Overview or GRN List into the Print Barcode queue as a completed hand-off
- Standalone barcode inventory outside GRN-linked labelling

---

# Sales Management

## Business Goal

Complete jewellery counter sales from live stock through customer identification, billing, payment collection, and invoice issue.

## Business Purpose

Sales Management enables the organisation to:

- Identify a registered customer or proceed with a walk-in customer
- Select jewellery from the sales catalogue
- Build a sale with making charges, discount, and jewellery GST
- Collect payment across multiple tender types in a single settlement
- Finalise the sale and print the sales invoice
- Optionally hold a sale or save an estimate

This capability supports front-of-house jewellery retail trading.

## Supported Workflows

- Quick Sale

See [Business Workflow Catalogue](./03-BUSINESS-WORKFLOW-CATALOGUE.md) for process detail.

## Primary Users

- Store Manager

## Business Records Managed

- Customer selection context (registered customer or walk-in)
- Sales cart / sale lines
- Making charges, discount, GST, and grand total
- Split payment allocation (Cash, UPI / QR, Card, Old Gold Exchange, Gift Voucher / Coupon)
- Sales invoice
- Optional held sale
- Optional estimate

Customer attributes used during sale include phone, loyalty tier, visits, last purchase, outstanding balance, wishlist, and birthday recognition where applicable.

## Business Value

- Speeds counter billing for jewellery retail
- Supports both known customers and walk-in trade
- Handles jewellery-specific commercial terms (making charges and jewellery GST)
- Supports real-world settlement through split tender, including old gold exchange and vouchers
- Provides customer context (loyalty, balance, wishlist) during the sale conversation

## Capability Boundaries

**Included**

- Counter sale (Quick Sale)
- Customer search, walk-in handling, and inline customer registration during sale
- Catalogue browsing and cart billing
- Split payment settlement and invoice finalisation
- Hold sale and save estimate actions within the sale session

**Not included**

- Dedicated Customer master management as a complete capability
- Sales History as a complete post-sale enquiry capability
- Accounts receivable or full ledger posting as a complete capability
- Dedicated old-gold purchase workflow outside payment allocation within checkout

---

# Capability Relationship Map

The supported capabilities follow the jewellery business flow from intake to sale.

```
Inventory Management
(Receive goods, maintain GRN shipment log, manage live stock)
↓
Barcode Management
(Tag and identify received jewellery)
↓
Inventory Management
(Tagged stock visible in live custody and valuation)
↓
Sales Management
(Sell jewellery and issue invoice)
```

## Relationship Summary

| From | To | Business relationship |
|------|----|------------------------|
| Inventory Management | Barcode Management | Received GRN items become the source for jewellery tagging |
| Barcode Management | Inventory Management | Tagged pieces are represented in live stock custody and movement history |
| Inventory Management | Sales Management | Available stock supports counter catalogue and sale |
| Sales Management | Inventory Management | Completed sales align with sold stock outcomes visible in inventory status |

Inventory Management participates both before and after barcoding because receipt creates stock identity, while live overview continues to manage custody after tags are issued.

---

# Product Coverage Summary

| Capability | Status | Supported Workflows | Primary Users |
|------------|--------|---------------------|---------------|
| Inventory Management | Implemented | Receive Goods, GRN List, Inventory Overview | Inventory Executive, Store Manager |
| Barcode Management | Implemented | Print Barcode | Inventory Executive |
| Sales Management | Implemented | Quick Sale | Store Manager |

## Status Definitions Used

| Status | Meaning |
|--------|---------|
| Implemented | A complete business capability with one or more operable workflows in the demo |
| Partially Implemented | A capability area with meaningful but incomplete business coverage |
| Navigation Placeholder | A named product area visible in navigation without an implemented capability |

No supported capability in the current demo is classified as Partially Implemented. Incomplete product areas are listed separately below as navigation placeholders rather than partial capabilities.

---

# Future Product Areas

The following product areas appear in BOP navigation but are **not implemented as complete business capabilities** in the current demo.

They are recorded here for product-scope clarity only. No functionality is implied.

| Product area | Observation |
|--------------|-------------|
| Dashboard | Present in navigation; no implemented workflow |
| Stock | Present in navigation as a top-level area; distinct from implemented Inventory Overview |
| Stock Transfer | Present in navigation; transfer actions exist only within Inventory Overview, not as a standalone capability |
| Stock Count | Present in navigation; no implemented workflow |
| Damaged Stock | Present in navigation; no implemented workflow |
| Drafts | Present under Inventory navigation; draft handling exists inside Receive Goods / GRN List, but no standalone Drafts capability |
| Purchase | Present in navigation; no implemented purchase capability |
| Sales History | Present under Sales navigation; no implemented post-sale history capability |
| Customers | Present in navigation; customer use is limited to Quick Sale context only |
| Suppliers | Present in navigation; supplier use is limited to receipt and labelling context only |
| Accounts | Present in navigation; no implemented accounts capability |
| Reports | Present in navigation (appears more than once); no implemented reporting capability |
| Settings | Present in navigation; no implemented settings capability |

---

# Capability Coverage Statement

In the current demo, BOP provides three implemented business capabilities:

1. **Inventory Management** — receive jewellery, manage GRNs, and oversee live stock  
2. **Barcode Management** — label and identify received jewellery  
3. **Sales Management** — sell jewellery at the counter and issue invoices  

Together these capabilities support the core commercial path:

**Supplier receipt → Tagging → Live inventory → Counter sale → Invoice**

Additional named product areas exist in navigation for future expansion and are not part of the implemented capability set.

---

*End of Business Capability Catalogue.*
