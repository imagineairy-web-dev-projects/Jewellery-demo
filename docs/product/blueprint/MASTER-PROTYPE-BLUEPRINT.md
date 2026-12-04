# BOP — MASTER PROTOTYPE BLUEPRINT
## Calcutta Jewellers (CJ)
**Document Type:** Master Product & Implementation Blueprint  
**Product:** BOP — Back Office Portal  
**Project:** Interactive Business Operations Prototype  
**Version:** 1.0  
**Status:** Approved Product Direction — Ready for Repository Analysis  
**Primary Audience:** Cursor, Product Owner, Development Team, QA  
**Implementation Owner:** Cursor  
**Product Owner:** IMAGINEAIRY

---

# 1. EXECUTIVE SUMMARY

## 1.1 What We Are Building

BOP (Back Office Portal) is a centralised business operations and management platform designed specifically for Calcutta Jewellers (CJ), an imitation jewellery business dealing in plated materials and fashion jewellery.

The objective is to demonstrate how CJ can manage its complete business through one integrated system.

BOP will connect:

- Product catalogue and SKU management.
- Supplier and procurement management.
- Goods receipt and inventory.
- Barcode and product identification.
- Central warehouse and multiple retail stores.
- Inter-store stock movements.
- Customer management.
- Sales and billing.
- Operational financial management.
- Store-wise profitability.
- Consolidated business reporting.
- Administration and governance.

The system must provide management with visibility into what the business owns, where its products are located, what it sells, how its stores perform, and how much profit the organisation generates.

## 1.2 Immediate Project Objective

The current deliverable is an **interactive, browser-based business simulation**, not the production ERP.

The client must be able to:

1. Enter realistic business data.
2. Create products, suppliers and customers.
3. Create purchase orders.
4. Receive goods.
5. Generate barcodes.
6. View inventory.
7. Transfer stock between stores.
8. Conduct sales.
9. Record payments and expenses.
10. View store-wise inventory and sales.
11. View store-wise Profit & Loss.
12. View consolidated organisational performance.

Actions must produce actual changes in the prototype's shared business data.

This is a functional demonstration, not a collection of static dashboard screens.

---

# 2. PRODUCT VISION AND CORE OBJECTIVE

## 2.1 Product Mission

Build a unified business operations platform that gives CJ centralised control over products, procurement, inventory, multiple stores, sales, financial operations and business performance.

## 2.2 Six Fundamental Business Questions

BOP must help CJ answer:

1. What products does the business have?
2. How much stock is available at each store and warehouse?
3. What has been purchased, received, transferred and sold?
4. How much is each store selling?
5. How much profit does each store generate?
6. What is the overall financial and operational position of the organisation?

## 2.3 Core Product Principle

Every important business transaction must update the appropriate central business record.

Every relevant module must reflect the resulting change.

Examples:

- Completing a GRN increases inventory.
- Printing a barcode does not increase inventory.
- Dispatching a transfer changes stock custody.
- Receiving a transfer updates destination stock.
- Completing a sale reduces available inventory.
- Recording a return updates inventory and financial records according to the return outcome.
- Recording an expense affects the appropriate store's financial performance.
- Consolidated reports reflect transactions from all stores.

No screen should maintain an independent, disconnected copy of business data.

---

# 3. BUSINESS CONTEXT AND PRODUCT BOUNDARIES

## 3.1 CJ Business Type

CJ deals in imitation jewellery and plated products.

BOP must be designed for this business model rather than traditional precious-metal jewellery trading.

Relevant product characteristics include:

- Product name and description.
- SKU.
- Barcode.
- Category and subcategory.
- Base material.
- Plating type and colour.
- Finish.
- Design and collection.
- Stone or decorative material.
- Size and variant.
- Purchase cost.
- Additional landed cost, where applicable.
- Selling price.
- Product images.
- Quantity and stock location.

## 3.2 Explicitly Excluded Functionality

Do not implement the following unless CJ specifically requests and validates a requirement:

- Gold and silver rate management.
- Precious-metal purity calculations.
- HUID and hallmark management.
- Old-gold exchange.
- Precious-metal valuation.
- Bullion accounting.
- Metal-weight-based pricing.
- Precious-metal manufacturing.
- Production planning.
- Job-worker and WIP management.
- HR and payroll.
- E-commerce storefront.
- Standalone general-ledger accounting suite.
- Unrelated CRM automation.

Do not introduce traditional jewellery ERP functionality merely because it exists in the legacy documentation.

## 3.3 Product Philosophy

Follow Minimum Necessary Complexity.

- Implement only meaningful business functionality.
- Prefer simple, maintainable implementations.
- Avoid unnecessary abstraction.
- Avoid duplicate business logic.
- Avoid speculative features.
- Avoid unnecessary dependencies.
- Do not create screens without an actual business purpose.
- Never compromise correctness of inventory, calculations or transactions for implementation convenience.

---

# 4. CURRENT REPOSITORY BASELINE

Cursor must treat the uploaded `Jewellery-demo` repository as the starting point.

## 4.1 Existing Pages

The current project contains five primary HTML screens:

| Existing file | Existing workflow |
|---|---|
| `index.html` | Receive Goods / GRN |
| `grn_list.html` | GRN List |
| `barcode.html` | Print Barcode |
| `inventory.html` | Inventory Overview / Stock Overview |
| `sale.html` | Quick Sale |

## 4.2 Existing JavaScript

| File | Responsibility |
|---|---|
| `app.js` | Goods receipt interactions |
| `grn_list.js` | GRN register interactions |
| `barcode.js` | Barcode and tag printing interactions |
| `inventory.js` | Inventory interactions |
| `sale.js` | Sales interactions |
| `sidebar.js` | Shared navigation |
| `styles.css` | Shared visual styling |

## 4.3 Existing Documentation

The repository contains:

Organised under `docs/product/` (see `docs/product/README.md`):

**Current CJ suite (`cj/`):**
- `docs/product/cj/CJ-C1-PRODUCT-DEFINITION.md`
- `docs/product/cj/CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md`
- `docs/product/cj/CJ-C3-ROLES-AND-PERMISSIONS.md`
- `docs/product/cj/CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md`
- `docs/product/cj/CJ-CLARIFICATION-REGISTER.md`
- Module specs under `docs/product/cj/specs/`

**Layer 0 locked demo evidence (`layer-0/`):**
- `docs/product/layer-0/BOP-PRODUCT-INTELLIGENCE.md`
- `docs/product/layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md`
- `docs/product/layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md`
- `docs/product/layer-0/05-BUSINESS-RULES-CATALOGUE.md`
- `docs/product/layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md`

**Legacy precious-jewellery docs (`legacy/`):**
- `docs/product/legacy/C1-PRODUCT-DEFINITION.md`
- `docs/product/legacy/C2-COMMERCIAL-MODULE-CATALOGUE.md`
- `docs/product/legacy/C3-ROLES-AND-PERMISSIONS.md`
- `docs/product/legacy/SRS-BOP-RELEASE-1.md`
- Module-specific PRDs and product documentation roadmap in `legacy/`.

Cursor product strategy skill remains under `.cursor/skills/`.

## 4.4 Existing Implementation Limitations

The current project is a frontend prototype.

The inspected JavaScript files do not currently implement:

- Shared persistent application state.
- Browser storage.
- Backend API communication.
- Database persistence.
- Cross-screen transaction consistency.

Several screens use hardcoded sample data and local interaction state.

Some actions demonstrate a success notification without creating a shared business transaction.

The current project also contains precious-jewellery-specific sample products, images, attributes and labels.

## 4.5 Repository Preservation Rules

Before modifying the project:

1. Inspect the complete repository.
2. Review the existing HTML, JavaScript and CSS.
3. Identify reusable components and workflows.
4. Identify hardcoded data and disconnected interactions.
5. Identify legacy precious-metal terminology and calculations.
6. Identify existing visual conventions.
7. Prepare a repository assessment.

Do not delete the existing implementation simply to create a new structure.

Do not overwrite existing approved product documentation.

Create this blueprint as a new authoritative project document.

Suggested location:

`docs/product/blueprint/MASTER-PROTYPE-BLUEPRINT.md`

The legacy documentation remains historical evidence of the earlier prototype and its original business assumptions.

For this CJ-specific prototype, this Master Blueprint takes precedence wherever the legacy documentation conflicts with the confirmed imitation jewellery business model.

---

# 5. ORGANISATIONAL AND LOCATION MODEL

## 5.1 Organisation Structure

The prototype should support one CJ organisation with multiple stores.

The initial organisational model is:

**Organisation → Central Warehouse → Retail Stores → Store Stockrooms / Sales Locations**

Each store may have one or more stock locations.

Direct supplier delivery to a store should also be supported where appropriate.

## 5.2 Initial Demo Configuration

Create realistic fictional demo locations:

- Central Warehouse.
- Park Street Store.
- Salt Lake Store.
- Gariahat Store.
- New Town Store.

These names and the initial number of stores are demonstration configurations, not verified CJ branch information.

## 5.3 Store Context

Every relevant transaction should identify:

- Organisation.
- Store or originating business location.
- Warehouse or stock location, where applicable.
- Employee or demo user.
- Transaction date.
- Transaction reference.

## 5.4 Legal Entity Assumption

For the prototype, assume one legal entity.

Do not implement multi-company accounting or inter-company financial consolidation unless the Product Owner approves it.

This assumption must be validated with CJ before production.

---

# 6. INVENTORY AND PRODUCT MODEL

## 6.1 Inventory Tracking Strategy

Use SKU-based inventory as the default.

Support optional individual-piece tracking.

This means:

- Multiple identical products can be managed by SKU and quantity.
- Products can have individual barcode identities when required.
- Individual tracking should not be mandatory for every product.
- A SKU can have multiple stock locations.
- Inventory must be calculated separately for each location.

## 6.2 Product Master

The Product Catalogue should support:

| Field | Description |
|---|---|
| Product ID | Internal unique identity |
| Product Name | Product display name |
| SKU | Product code |
| Category | Necklace, earrings, bangles, etc. |
| Subcategory | Optional classification |
| Description | Product details |
| Base Material | Alloy, brass, stainless steel, etc. |
| Plating | Gold-plated, silver-plated, etc. |
| Plating Colour | Product finish colour |
| Finish | Matte, glossy, antique, etc. |
| Stone / Decoration | Kundan, beads, crystals, etc. |
| Design / Collection | Collection classification |
| Variant | Size, colour or other variation |
| Purchase Cost | Acquisition cost |
| Landed Cost | Additional attributable cost |
| Selling Price | Retail selling price |
| Image | Product image |
| Status | Active / Inactive |

The above fields should be configurable or optional where appropriate.

Do not force irrelevant fields on every product.

## 6.3 Product and Inventory Distinction

A Product defines what the business sells.

An Inventory Record represents the quantity or individual physical units held at a specific location.

For example:

- Product: Floral Kundan Necklace.
- SKU: NK-1001.
- Park Street stock: 20 units.
- Salt Lake stock: 12 units.
- Central Warehouse stock: 45 units.

Optional serialised units may be associated with that SKU.

## 6.4 Inventory Statuses

At minimum, support:

- Available.
- Reserved.
- In Transit.
- Sold.
- Damaged.
- Hold.

Use quantity-based status tracking by default.

Individual-piece status should apply only where individual tracking is enabled.

Do not mix product catalogue availability with actual inventory status.

---

# 7. MODULE AND SCREEN ARCHITECTURE

The following modules define the target prototype scope.

## M1 — Dashboard and Business Overview

**Purpose:** Provide management with an immediate view of business performance.

Screens and capabilities:

- Organisation Dashboard.
- Today's Sales.
- Monthly Sales.
- Total Inventory Quantity.
- Total Inventory Value.
- Number of Active Stores.
- Pending Purchase Orders.
- Pending GRNs.
- Stock Transfer Activity.
- Recent Transactions.
- Business Alerts.
- Store Performance Summary.

All dashboard figures must derive from shared business data.

## M2 — Product Catalogue and SKU Management

Screens:

- Product Catalogue.
- Add Product.
- Edit Product.
- Product Details.
- Product Categories.
- Collections.
- Material and Plating Attributes.
- Variant Management.

Capabilities:

- Create and update products.
- Assign unique SKUs.
- Manage categories.
- Upload or select demo product images.
- Configure purchase and selling prices.
- Activate and deactivate products.
- Search and filter products.

Prevent duplicate SKU creation.

## M3 — Supplier Management

Screens:

- Supplier Directory.
- Add Supplier.
- Edit Supplier.
- Supplier Profile.
- Supplier Transaction History.

Capabilities:

- Supplier details.
- Contact information.
- Address.
- Payment terms.
- Supplier status.
- Purchase history.
- Outstanding balance display.

## M4 — Procurement Management

Screens:

- Purchase Requisition, if required for the demonstration.
- Purchase Order List.
- Create Purchase Order.
- Purchase Order Details.
- Purchase Approval, if enabled.
- Purchase Returns.

Capabilities:

- Select supplier.
- Select products.
- Enter quantities.
- Enter purchase prices.
- Calculate purchase totals.
- Record expected delivery.
- Save Draft.
- Submit or confirm purchase order.
- Track partial and complete fulfilment.
- Link purchase orders to GRNs.

Do not require a purchase order for every GRN. Direct receipts must remain possible when the business workflow requires them.

## M5 — Goods Receipt and GRN

Preserve and improve the existing Receive Goods and GRN List screens.

Screens:

- Receive Goods.
- GRN Register.
- GRN Details.
- Edit Draft GRN.
- GRN Print Preview.

Capabilities:

- Select supplier.
- Select originating purchase order, optionally.
- Select receiving location.
- Enter supplier invoice details.
- Add products.
- Enter received quantity.
- Enter purchase cost.
- Record additional costs where applicable.
- Calculate totals.
- Save Draft.
- Complete GRN.
- Print GRN.
- Review receipt history.

Business rules:

- Draft GRNs do not update available inventory.
- Completing a GRN updates inventory exactly once.
- Repeated completion must not duplicate stock.
- Partial receipt must be supported.
- Completed transactions must not be silently edited.
- Corrections should use appropriate reversal or adjustment actions in the simulation.

## M6 — Barcode and Tagging

Preserve the existing Print Barcode screen.

Screens:

- Print Barcode.
- Barcode Register.
- Barcode Preview.
- Tag Template Management.
- Reprint History.

Capabilities:

- Load actual GRN or inventory records.
- Select products or individual tracked units.
- Generate SKU barcodes.
- Generate individual-unit barcodes where applicable.
- Preview labels.
- Choose label templates.
- Set copy counts.
- Print labels.
- Reprint labels.

Barcode printing must never create additional stock.

Use product-specific information such as product name, SKU, barcode and selling price.

Remove HUID, precious-metal purity and other irrelevant legacy fields.

## M7 — Inventory Management

Preserve and extend the existing Inventory Overview.

Screens:

- Inventory Overview.
- Inventory Register.
- Product Inventory Details.
- Location-wise Inventory.
- Stock Valuation.
- Stock Movement History.
- Low Stock / Reorder View.

Capabilities:

- View total quantity.
- View available quantity.
- View reserved quantity.
- View in-transit quantity.
- View damaged quantity.
- Search by SKU, product name or barcode.
- Filter by category, store and warehouse.
- Inspect stock movement history.
- Inspect purchase cost and selling price.
- View stock valuation.

Inventory is the central authority for stock availability and location.

## M8 — Multi-Store and Stock Operations

Screens:

- Store Directory.
- Store Details.
- Warehouse / Stockroom Register.
- Stock Transfer Register.
- Create Stock Transfer.
- Transfer Details.
- Stock Count.
- Stock Adjustment.
- Damaged Stock Register.

Capabilities:

- Transfer stock between locations.
- Dispatch transfers.
- Receive transfers.
- Track in-transit stock.
- Record shortages or excess quantities.
- Conduct physical stock counts.
- Reconcile stock differences.
- Record damaged stock.
- Maintain complete movement history.

Transfer lifecycle:

Draft → Dispatched / In Transit → Received.

A transfer must not increase total organisation stock.

It changes stock custody and location.

For a dispatched transfer, source available stock is reduced and stock is represented as in transit. Destination available stock increases only after receipt confirmation.

## M9 — Customer Management

Screens:

- Customer Directory.
- Add Customer.
- Edit Customer.
- Customer Profile.
- Purchase History.
- Return History.

Capabilities:

- Customer name.
- Contact details.
- Address.
- Customer reference.
- Purchase history.
- Transaction history.

Walk-in sales must remain supported.

Do not make customer registration compulsory for every sale.

## M10 — Sales and Billing

Preserve and extend the existing Quick Sale screen.

Screens:

- Quick Sale / POS.
- Sales Register.
- Invoice Details.
- Invoice Print Preview.
- Estimates.
- Held Sales.
- Sales Returns.
- Refund Details.

Capabilities:

- Select store and sales counter.
- Select customer or walk-in.
- Search products.
- Scan or enter barcode.
- Add products to cart.
- Validate available quantity.
- Apply configurable discounts.
- Calculate applicable taxes.
- Support multiple payment methods.
- Save estimate.
- Hold sale.
- Finalise invoice.
- Print invoice.
- Process eligible returns and refunds.

Business rules:

- Sold quantities must not exceed available stock.
- Completing a sale must update inventory.
- Completed sales must have unique invoice references.
- Repeated submission must not duplicate the sale.
- Returns must reference an original sale wherever applicable.
- Returned goods must not automatically become available if they require inspection or are damaged.
- Discounts must follow configured demonstration limits.

## M11 — Pricing and Discount Management

Screens:

- Product Pricing.
- Price List.
- Discount Policies.
- Discount Configuration.
- Price History.

Capabilities:

- Purchase cost.
- Landed cost.
- Selling price.
- Product-level discounts.
- Configurable discount limits.
- Price change history.

Do not introduce metal rates, purity calculations or making-charge formulas.

Pricing is product-based.

## M12 — Operational Finance

Screens:

- Financial Overview.
- Payment Register.
- Customer Receivables.
- Supplier Payables.
- Expense Register.
- Add Expense.
- Store Cash / Payment Summary.
- Refund Register.
- Financial Transaction Details.

Capabilities:

- Record sales payments.
- Support cash, card, UPI, bank and other configurable payment modes.
- Support split payments.
- Record supplier payments.
- Track outstanding customer balances where applicable.
- Record refunds.
- Record store-level expenses.
- Record head-office expenses.
- View payment history.

Do not build a full accounting general ledger or standalone accounting suite.

## M13 — Store Performance and Profitability

This is a high-priority business capability.

Screens:

- Multi-Store Overview.
- Store-wise Inventory.
- Store-wise Sales.
- Store Comparison.
- Store-wise Profit & Loss.
- Consolidated Profit & Loss.
- Store Transaction History.

Management should be able to select a store and reporting period.

Required metrics:

- Total stock quantity.
- Inventory value.
- Net sales.
- Invoice count.
- Average transaction value.
- Discounts.
- Returns.
- Cost of Goods Sold.
- Gross Profit.
- Gross Margin.
- Store Expenses.
- Operating Profit.

Consolidated reporting must include all stores and separately identify head-office expenses.

## M14 — Expense Management

Screens:

- Expense Register.
- Add Expense.
- Expense Details.
- Expense Categories.

Support:

- Rent.
- Salaries and staff-related operating expenses.
- Utilities.
- Packaging.
- Transport.
- Marketing.
- Maintenance.
- Other operating expenses.

Expenses must be associated with a store or head office.

Do not create a payroll module.

## M15 — Reporting and Analytics

Screens:

- Sales Reports.
- Inventory Reports.
- Stock Movement Reports.
- Purchase Reports.
- Product Performance.
- Category Performance.
- Store Comparison.
- Expense Reports.
- Profitability Reports.

Capabilities:

- Date filtering.
- Store filtering.
- Category filtering.
- Export to CSV where useful.
- Drill down into relevant transactions.

Reports must use actual prototype transactions.

## M16 — Administration and Governance

Screens:

- Organisation Settings.
- Store Management.
- Warehouse Management.
- User Management.
- Role Management.
- Tax Configuration.
- Document Numbering.
- Business Settings.
- Audit History.

The prototype may simulate role-based views and permissions.

Do not claim that simulated roles provide production-grade authentication or security.

## M17 — Notifications and Alerts

Capabilities:

- Pending GRNs.
- Pending purchase orders.
- Low-stock alerts.
- Transfer awaiting receipt.
- Stock discrepancy.
- Pending approvals.
- Unsettled payments.

A separate large notification module is not required if a shared notification centre adequately demonstrates the functionality.

---

# 8. MULTI-STORE MANAGEMENT REQUIREMENTS

Multi-store management is a core product requirement, not an optional reporting feature.

## 8.1 Organisation Dashboard

Management must see:

- Total organisation inventory.
- Inventory value.
- Total sales.
- Gross profit.
- Operating profit.
- Store count.
- Store performance ranking.
- Pending activities.

## 8.2 Store-wise Inventory

For each store, display:

- Total products / units.
- Available stock.
- Reserved stock.
- In-transit stock.
- Damaged stock.
- Inventory value.
- Category-wise stock.
- Low-stock products.

Allow users to open a store and inspect its underlying inventory.

## 8.3 Store-wise Sales

For each store, display:

- Daily sales.
- Monthly sales.
- Sales trends.
- Invoice count.
- Average transaction value.
- Discounts.
- Returns.
- Payment collection.
- Category-wise sales.
- Product performance.

## 8.4 Store-wise Profit & Loss

The prototype must calculate:

**Net Sales = Gross Sales − Discounts − Sales Returns**, with tax excluded from revenue.

**Gross Profit = Net Sales − Cost of Goods Sold.**

**Operating Profit = Gross Profit − Store Operating Expenses − Allocated Head-Office Expenses.**

Use the provisional FIFO inventory costing assumption for demonstration.

Do not present illustrative margins as actual financial results.

All figures must be derived from transactions.

Head-office expenses must be separately visible. If an allocation is demonstrated, the allocation basis must be explicit.

## 8.5 Consolidated Reporting

The organisation-level reports must aggregate all stores without double-counting transfers.

Inter-store transfers must not be treated as purchases or sales.

---

# 9. BUSINESS DATA AND DEMONSTRATION MODEL

## 9.1 Seed Data

Provide realistic fictional data for:

- One organisation.
- One central warehouse.
- Four retail stores.
- Multiple stock locations.
- 30–50 imitation jewellery products.
- Multiple product categories.
- Several suppliers.
- 20–30 customers.
- Demo employees and roles.
- Purchase orders.
- GRNs.
- Inventory records.
- Stock transfers.
- Sales invoices.
- Payments.
- Expenses.

The exact dataset size may be adjusted for usability and performance.

## 9.2 Product Categories

Possible demonstration categories:

- Necklaces.
- Earrings.
- Bangles.
- Bracelets.
- Rings.
- Pendants.
- Jewellery Sets.
- Anklets.
- Accessories.

These are illustrative categories and can be changed after CJ validation.

## 9.3 Demo Environment

Clearly identify the application as a demonstration environment.

Provide:

- Demo environment indicator.
- Seed data.
- Reset demo data action.
- Confirmation before reset.
- Ability to restore original sample data.

Reset must restore a known, consistent initial state.

Do not mix actual CJ production data or confidential information into the demo.

---

# 10. SHARED CLIENT-SIDE DATA FOUNDATION

The prototype must use one shared source of truth.

## 10.1 Technology Constraint

For the current prototype:

- Retain HTML.
- Retain CSS.
- Retain JavaScript.
- Do not introduce a backend.
- Do not introduce a database.
- Do not introduce a production API.
- Use browser localStorage for demo persistence.

Do not migrate to Next.js, React, NestJS or PostgreSQL solely for this prototype.

If Cursor identifies a genuine limitation in the current approach, explain it before proposing a change.

## 10.2 Shared Data Responsibilities

The shared data foundation must manage:

- Organisation.
- Stores.
- Warehouses.
- Users and demo roles.
- Products.
- Categories.
- Suppliers.
- Customers.
- Purchase orders.
- GRNs.
- Inventory.
- Barcode records.
- Stock transfers.
- Stock counts.
- Sales.
- Sales returns.
- Payments.
- Expenses.
- Notifications.
- Audit/activity history.
- Configuration.

## 10.3 Persistence Requirements

- Data must survive browser refresh.
- Data must be available across all BOP screens under the same browser origin.
- A transaction created on one screen must appear on related screens.
- Browser storage must have a versioned structure.
- Existing demo data must be seeded safely.
- Reset must restore the default dataset.
- Invalid or corrupted stored data must be handled gracefully.

Remember that localStorage is limited to the browser profile and origin. It does not provide multi-user or cross-device synchronisation.

## 10.4 Transaction Processing

Business operations should be handled through centralised business functions.

Examples:

- Complete GRN.
- Create stock transfer.
- Dispatch stock transfer.
- Receive stock transfer.
- Complete sale.
- Process sales return.
- Record payment.
- Record expense.
- Reconcile stock count.

Do not let individual page scripts independently manipulate shared inventory.

For each operation:

1. Validate the input.
2. Validate business preconditions.
3. Calculate the expected result.
4. Apply the business operation.
5. Update related records consistently.
6. Persist the updated state.
7. Record the activity.
8. Notify the user of the result.

A failed operation must not leave partially updated business records.

For this prototype, perform related state updates together in one central state operation before persisting. This is a client-side simulation, not a guarantee of database-grade transactional integrity.

---

# 11. FINANCIAL CALCULATION REQUIREMENTS

All financial calculations must be centralised.

## 11.1 Purchase Cost

Capture:

- Product purchase price.
- Quantity.
- Applicable additional costs.
- Discount, if applicable.
- Configured tax treatment.

Landed cost should be calculated using the chosen demonstration rules.

Do not silently include or exclude tax and freight from inventory cost.

## 11.2 Sales Calculation

A sale must calculate:

- Item subtotal.
- Discounts.
- Applicable tax.
- Final invoice total.
- Amount received.
- Outstanding amount.
- Refund amount where applicable.

Tax rules must be configurable demonstration settings.

Do not hardcode precious-jewellery tax assumptions.

## 11.3 Inventory Valuation

Use FIFO provisionally for the prototype.

Maintain sufficient receipt-cost information to calculate the cost of units sold.

If products are returned and restocked, their cost treatment must be defined consistently.

## 11.4 Profitability

Use the financial definitions in Section 8.

All dashboard and report calculations must use the same central calculation functions.

Do not duplicate formula implementations across screens.

---

# 12. USER EXPERIENCE REQUIREMENTS

The target users include business owners, store managers, inventory staff, procurement staff and sales executives.

The interface must be usable by people who are not technically advanced.

Requirements:

- Clear navigation.
- Consistent layout.
- Clear page titles.
- Large and readable form labels.
- Simple terminology.
- Logical form grouping.
- Searchable dropdowns where useful.
- Sensible default values.
- Clear validation messages.
- Confirmation for irreversible or important actions.
- Useful empty states.
- Loading or processing feedback where appropriate.
- Responsive layout.
- Consistent tables, filters and pagination.
- Consistent modal and drawer behaviour.
- No dead buttons.
- No placeholder actions that falsely claim success.

Avoid unnecessarily complicated screens.

The existing visual design should be retained where appropriate. Redesign only when required by the expanded business workflows or usability.

---

# 13. IMPLEMENTATION ROADMAP

Cursor must analyse dependencies and refine the sequence before implementation.

The following is the recommended high-level sequence.

## Phase 0 — Repository Audit and Planning

Deliverables:

- Repository structure report.
- Existing screen and component inventory.
- Reusable code assessment.
- Legacy jewellery assumptions list.
- Current interaction and functionality audit.
- Proposed target structure.
- Module dependency map.
- Implementation backlog.
- Acceptance-test strategy.

Do not modify application code during the initial audit.

## Phase 1 — Shared Business Foundation

Deliverables:

- Shared data model.
- Seed demo dataset.
- Shared state manager.
- localStorage persistence.
- Central business calculations.
- Central transaction functions.
- Activity history.
- Demo reset.
- Common notification handling.

Acceptance: data created and updated through one screen must be accessible to other relevant screens after navigation and refresh.

## Phase 2 — Organisation, Product and Master Data

Deliverables:

- Organisation settings.
- Store management.
- Warehouse management.
- Product catalogue.
- Categories and product attributes.
- Supplier management.
- Customer management.

Acceptance: users can create and manage products, suppliers, customers, stores and stock locations.

## Phase 3 — Procurement and Goods Receipt

Deliverables:

- Purchase order register.
- Create purchase order.
- Purchase order details.
- Goods receipt.
- GRN register.
- GRN details.
- Draft and completion lifecycle.

Acceptance: completed GRNs update inventory correctly and are reflected in the GRN register.

## Phase 4 — Barcode and Inventory

Deliverables:

- Barcode generation.
- Barcode printing.
- Barcode register.
- Inventory overview.
- Location-wise inventory.
- Product inventory details.
- Stock valuation.
- Stock movement history.

Acceptance: products received through GRN appear in inventory and barcode operations use the same product and receipt records.

## Phase 5 — Multi-Store Operations

Deliverables:

- Store inventory.
- Stock transfer register.
- Create and dispatch transfers.
- Receive transfers.
- Stock count.
- Stock adjustment.
- Damaged stock.

Acceptance: transfers update source, in-transit and destination quantities correctly without changing total organisation stock.

## Phase 6 — Sales and Customer Transactions

Deliverables:

- Quick Sale.
- Customer selection.
- Product search and barcode lookup.
- Cart and discount calculation.
- Payment capture.
- Invoice generation.
- Sales register.
- Held sales.
- Estimates.
- Sales returns and refunds.

Acceptance: completed sales reduce the correct store's inventory and appear in the sales register and payment records.

## Phase 7 — Finance and Profitability

Deliverables:

- Payment register.
- Supplier payments.
- Customer outstanding balances.
- Expense register.
- Store-wise P&L.
- Consolidated P&L.
- Store comparison.

Acceptance: financial reports reflect completed sales, actual recorded product costs, returns and expenses.

## Phase 8 — Dashboard and Reporting

Deliverables:

- Organisation dashboard.
- Store dashboard.
- Sales reports.
- Inventory reports.
- Product performance.
- Category performance.
- Store comparison.
- Financial reports.
- Alerts and notifications.

Acceptance: all dashboard and reporting figures derive from the shared transaction records.

## Phase 9 — Governance and Final QA

Deliverables:

- Demo role simulation.
- Role-based screen presentation.
- Configuration screens.
- Activity history.
- Responsive testing.
- Complete end-to-end workflow testing.
- Demo reset testing.
- Defect correction.
- Client demonstration readiness.

---

# 14. CRITICAL END-TO-END ACCEPTANCE SCENARIOS

The prototype must pass these scenarios before it is considered functionally complete.

## Scenario A — Purchase to Inventory

1. Create a supplier.
2. Create a product.
3. Create a purchase order.
4. Receive goods against the purchase order.
5. Complete the GRN.
6. Verify inventory quantity.
7. Open GRN register.
8. Verify the receipt.

Expected result: one completed GRN produces the correct inventory quantity and receipt cost.

## Scenario B — Barcode

1. Open a completed GRN.
2. Load its products into barcode management.
3. Generate barcode labels.
4. Preview labels.
5. Print labels.
6. Search for the product by barcode.

Expected result: the barcode resolves to the correct product or tracked unit. Printing does not alter stock.

## Scenario C — Multi-Store Transfer

1. Receive stock into the central warehouse.
2. Create a transfer to Park Street.
3. Dispatch the transfer.
4. Verify source stock reduction.
5. Verify in-transit quantity.
6. Receive the transfer at Park Street.
7. Verify destination stock increase.
8. Verify total organisation stock.

Expected result: the same stock changes location without being duplicated or lost.

## Scenario D — Sales

1. Open Park Street Quick Sale.
2. Search for a product.
3. Add it to the cart.
4. Select a customer or walk-in.
5. Apply a discount.
6. Enter payment.
7. Finalise the invoice.
8. Open the Sales Register.
9. Open the invoice.
10. Verify inventory.

Expected result: the sale is recorded once, payment is recorded and available inventory decreases correctly.

## Scenario E — Store-wise Profitability

1. Create inventory with known purchase costs.
2. Sell products at two different stores.
3. Record expenses for both stores.
4. Record head-office expenses.
5. Open each store's P&L.
6. Open consolidated P&L.

Expected result: sales, COGS, gross profit, expenses and operating profit are calculated consistently.

## Scenario F — Sales Return

1. Open a completed invoice.
2. Initiate a return.
3. Select the returned product and quantity.
4. Record the return reason and outcome.
5. Record refund or applicable credit.
6. Update stock according to the inspection outcome.
7. Inspect financial reporting.

Expected result: sales, inventory and financial records remain consistent.

## Scenario G — Persistence and Reset

1. Create a product.
2. Create a purchase order.
3. Complete a GRN.
4. Refresh the browser.
5. Open inventory.
6. Verify the records.
7. Reset the demo.
8. Verify restoration of the original seed data.

Expected result: browser persistence works, and reset produces a known initial state.

---

# 15. QUALITY AND ENGINEERING STANDARDS

Cursor must enforce the following standards.

## Code Quality

- Reuse existing conventions where sound.
- Keep modules focused.
- Avoid duplicate logic.
- Avoid unnecessary abstractions.
- Avoid unused dependencies.
- Avoid dead code.
- Avoid global state scattered across page scripts.
- Use clear naming.
- Separate business rules from UI rendering.
- Keep calculations centralised.

## Functional Quality

- Every visible action must work.
- Every form must validate inputs.
- Every transaction must have a unique reference.
- Important operations must prevent duplicate execution.
- Invalid stock operations must be rejected.
- Reports must use real demo transactions.
- All screens must reflect shared state.

## Demo Safety

- Clearly label the environment as a demo.
- Use fictional data.
- Confirm destructive operations.
- Provide a reliable reset mechanism.
- Never represent browser-only demo persistence as secure production storage.

## Testing

At minimum, test:

- Core business calculations.
- GRN lifecycle.
- Inventory updates.
- Stock transfers.
- Sales finalisation.
- Sales returns.
- Payment calculations.
- COGS and P&L.
- Persistence.
- Reset.
- End-to-end workflows.

---

# 16. KNOWN ASSUMPTIONS AND CJ VALIDATION ITEMS

These assumptions are acceptable for the prototype but must not be presented as confirmed CJ policies.

| Item | Prototype assumption | Production validation |
|---|---|---|
| Legal structure | One legal entity | Confirm CJ structure |
| Stores | Multiple stores | Confirm actual locations |
| Warehouse | Central warehouse and store stockrooms | Confirm physical operations |
| Inventory | SKU quantity by default | Confirm individual tracking needs |
| Barcodes | SKU and optional individual labels | Confirm label requirements |
| Costing | FIFO | Confirm finance policy |
| Landed costs | Configurable additional cost treatment | Confirm allocation rules |
| Pricing | Product-level cost and selling price | Confirm pricing practices |
| Tax | Configurable demo rules | Confirm applicable tax treatment |
| Discounts | Configurable limits | Confirm approval rules |
| Transfers | Dispatch and receipt confirmation | Confirm actual transfer process |
| Returns | Inspection and stock outcome | Confirm return policy |
| Financial reporting | Operational P&L | Confirm accounting integration |
| Head-office expenses | Separately recorded and explicitly allocated if required | Confirm allocation method |
| Approvals | Demonstration workflow | Confirm actual approval authority |

Do not silently convert these assumptions into permanent business rules.

Maintain a clear list of unresolved CJ questions.

---

# 17. CURSOR'S RESPONSIBILITIES AND WORKING INSTRUCTIONS

Cursor is responsible for analysing the existing repository, converting this blueprint into a practical development plan, implementing the work and verifying the outcomes.

## Step 1 — Understand Before Coding

Read:

1. This Master Blueprint.
2. Existing repository structure.
3. Existing HTML pages.
4. Existing JavaScript files.
5. Existing stylesheet.
6. Product documentation.
7. Relevant existing business workflows and rules.

Understand what is reusable and what must change.

## Step 2 — Prepare the Repository Assessment

Provide a report containing:

- Existing implementation summary.
- Current working functionality.
- Non-functional or simulated functionality.
- Legacy precious-jewellery assumptions.
- Missing modules.
- Technical risks.
- Recommended code structure.
- Reuse versus refactor recommendations.

## Step 3 — Break the Blueprint into Working Modules

For every module, define:

- Module objective.
- Screens and capabilities.
- Dependencies.
- Business rules.
- Shared data requirements.
- Required implementation files.
- Acceptance criteria.
- Test scenarios.

Identify critical dependencies before sequencing work.

## Step 4 — Prepare the Development Backlog

Create small, independently verifiable development tasks.

Each task should specify:

- Scope.
- Expected outcome.
- Dependencies.
- Files likely to change.
- Acceptance criteria.
- Tests required.

Do not create one enormous implementation task.

## Step 5 — Implement Incrementally

Implement one foundation or module at a time.

For each delivery:

1. Review the task.
2. Implement the functionality.
3. Test it.
4. Verify cross-screen behaviour.
5. Check for regressions.
6. Report completed work.
7. Identify remaining limitations.

Do not move to dependent modules until the underlying foundation works.

## Step 6 — Maintain Product Scope

Do not independently:

- Change the product mission.
- Introduce precious-metal workflows.
- Add manufacturing.
- Add unrelated modules.
- Change confirmed inventory or costing assumptions without documenting the impact.
- Replace the existing technology stack without justification.
- Rewrite the entire project unnecessarily.

If a business requirement is unclear, document the ambiguity and propose the simplest reasonable prototype assumption.

## Step 7 — Final Verification

Run the complete acceptance scenarios in Section 14.

Provide a final report identifying:

- Completed modules.
- Working screens.
- Tested workflows.
- Known defects.
- Known limitations.
- Unresolved CJ assumptions.
- Demonstration readiness.

---

# 18. DEFINITION OF DONE

The prototype will be considered ready for client demonstration when:

1. All approved core modules are implemented.
2. Users can enter realistic business data.
3. Data persists across refreshes.
4. All operational screens share the same business state.
5. GRN, inventory, barcode and sales workflows work end to end.
6. Multiple stores and a central warehouse are represented.
7. Stock transfers work correctly.
8. Store-wise inventory and sales reports work.
9. Store-wise and consolidated P&L calculate from transactions.
10. Expenses and payments are recorded.
11. The application has no misleading success actions or dead buttons.
12. The demo can be reset reliably.
13. The complete acceptance scenarios pass.
14. The interface is sufficiently polished and understandable for CJ stakeholders.

---

# 19. FINAL PRODUCT STATEMENT

BOP is intended to become the central business operating platform for CJ's imitation jewellery business.

The prototype must demonstrate how a business can manage its products, suppliers, procurement, inventory, multiple stores, sales, expenses and financial performance through one connected system.

The primary demonstration journey is:

**Procurement → Goods Receipt → Product Identification → Inventory → Store Allocation → Sales → Payment → Expenses → Store Profitability → Consolidated Management Reporting.**

The prototype must demonstrate business behaviour, not merely visual design.

Every important operation must produce a meaningful and consistent result across the system.

**The guiding principle for all development decisions is: Build the simplest maintainable implementation that convincingly demonstrates the actual business requirements of Calcutta Jewellers.**

---

**END OF MASTER BLUEPRINT**