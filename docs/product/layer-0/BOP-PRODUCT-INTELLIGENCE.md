# BOP Product Intelligence Report

## Documentation Alignment Note

This report is the factual observation source for the BOP documentation suite.

**Canonical workflow names** used across the business documentation suite:

| Canonical workflow name | UI labels observed in the demo |
|-------------------------|--------------------------------|
| Receive Goods | Page title: Receive Goods (GRN); browser title includes Receive Goods (GRN) |
| GRN List | Page title: Goods Received Notes (GRN); navigation: GRN List |
| Inventory Overview | Page heading: Inventory Overview; navigation and browser title: Stock Overview |
| Print Barcode | Page title / navigation: Print Barcode |
| Quick Sale | Page title / navigation: Quick Sale |

**Canonical capability names:** Inventory Management · Barcode Management · Sales Management  
**Canonical user roles:** Inventory Executive · Store Manager  

Where this report records UI wording that differs from a canonical name (for example navigation label **Stock Overview**), the difference is intentional observation of the demo and does not create an alternate workflow.

---

## 1. Project Overview

| Attribute | Fact |
|-----------|------|
| Product name | BOP — Back Office Portal |
| Purpose of the demo | Jewellery back-office operations: goods receipt (GRN), barcode/label printing, stock overview, GRN listing, and point-of-sale quick sale |
| Total number of implemented modules (screens with HTML) | 5 |
| Total number of HTML pages | 5 |
| Shared CSS files | 1 — `styles.css` |
| Shared JavaScript files | 1 shared layout script — `sidebar.js`; 5 page-specific scripts — `app.js`, `barcode.js`, `grn_list.js`, `inventory.js`, `sale.js` |
| Images | 4 PNG product images — `gold_chain.png`, `gold_bangle.png`, `gold_necklace.png`, `diamond_ring.png` |
| Icons | Lucide Icons via CDN (`unpkg.com/lucide@latest`); brand logo is an inline SVG hexagon |
| External fonts | Google Fonts — Inter (weights 300, 400, 500, 600, 700) |
| Overall navigation approach | Persistent left sidebar on every page; breadcrumbs in header; submenu under Inventory and Sales; several sidebar items are present as labels only (`href="#"`) |

**Page titles (browser):**

| Page | Title |
|------|-------|
| Receive Goods | Receive Goods (GRN) \| BOP - Back Office Portal |
| Print Barcode | Print Barcode \| BOP - Back Office Portal |
| GRN List | GRN List \| BOP - Back Office Portal |
| Inventory Overview | Stock Overview \| BOP - Back Office Portal |
| Quick Sale | Quick Sale \| BOP - Back Office Portal |

---

## 2. Module Inventory

| Module | Screen | HTML File | Primary Purpose |
|--------|--------|-----------|-----------------|
| Inventory | Receive Goods | `index.html` | Create / edit a Goods Received Note with shipment details, line items, taxes, and save actions |
| Inventory | Inventory Overview | `inventory.html` | Browse live jewellery stock with search, filters, detail panel, and bulk actions (navigation label: Stock Overview) |
| Inventory | GRN List | `grn_list.html` | List, search, filter, and inspect Goods Received Notes |
| Barcode | Print Barcode | `barcode.html` | Select a GRN, choose items, preview jewellery tags, and print labels |
| Sales | Quick Sale | `sale.html` | POS-style sale: select customer, browse catalog, cart, checkout with split payment |

**Sidebar entries present but not implemented as pages in this demo:** Dashboard, Stock, Stock Transfer, Stock Count, Damaged Stock, Reports (appears twice), Purchase, Sales History, Customers, Suppliers, Accounts, Settings, Inventory → Drafts.

---

## 3. Navigation Structure

### Sidebar

- Brand block: hexagonal gold SVG logo + text **BOP**
- Dark navy sidebar (`#0f172a`), fixed width 260px
- Menu items (top to bottom):
  1. Dashboard
  2. Inventory (expandable) → Receive Goods, Stock Overview (canonical workflow: Inventory Overview), GRN List, Drafts
  3. Stock
  4. Stock Transfer
  5. Stock Count
  6. Barcode → links to `barcode.html`
  7. Damaged Stock
  8. Reports (with chevron)
  9. Separator
  10. Purchase (with chevron)
  11. Sales (expandable) → Quick Sale, Sales History
  12. Customers
  13. Suppliers
  14. Accounts (with chevron)
  15. Reports (with chevron) — second occurrence
  16. Settings
- Expandable parents toggle `active-group` / `active-parent` via `sidebar.js`
- Mobile: hamburger opens/closes sidebar; click outside closes sidebar when viewport ≤ 768px

### Header

Present on all five pages:

- Left: menu toggle, breadcrumbs (parent › current screen)
- Right: notification bell with badge **8**, help icon, user profile (avatar initial **A**, name **Amit Kumar**, role varies by page)

**User roles shown by page:**

| Page | Role label |
|------|------------|
| Receive Goods | Inventory Executive |
| Print Barcode | Inventory Executive |
| GRN List | Store Manager |
| Inventory Overview | Store Manager |
| Quick Sale | Store Manager |

### Navigation hierarchy (working links)

```
BOP
├── Inventory
│   ├── Receive Goods → index.html
│   ├── Inventory Overview → inventory.html (nav label: Stock Overview)
│   └── GRN List → grn_list.html
├── Barcode → barcode.html
└── Sales
    └── Quick Sale → sale.html
```

### Cross-page navigation

| From | Action | To |
|------|--------|----|
| GRN List | **New GRN** button | `index.html` |
| GRN List detail panel | **Edit Details** | `index.html` (after toast, 1s delay) |
| Any page | Sidebar links | Corresponding HTML pages listed above |

### Entry points

- Default entry for Receive Goods: open `index.html`
- No login / landing splash page in the demo
- README contains only project name: `# Jewellery-demo`

---

## 4. Shared Layout Pattern

### Pattern A — Form / List workspace pages (Receive Goods, Print Barcode)

```
Sidebar
↓
Header (menu, breadcrumbs, notifications, user)
↓
Page Title + Status Badge + Title Actions
↓
Stepper (4 steps)
↓
Two-column layout
  ├── Main Column (cards: forms, tables, advanced accordion)
  └── Summary Column (sticky summary / preview / print settings)
↓
Sticky Footer Actions Bar
↓
Toast Container
```

### Pattern B — List + detail pages (GRN List, Inventory Overview)

```
Sidebar
↓
Header
↓
Page Title + Status Badge + Title Actions
↓
KPI Cards Row
↓
Search Hero + Quick Filter Chips
↓
Advanced Filters Panel (collapsible, hidden by default)
↓
Two-column layout
  ├── Main Column (data table + empty state)
  └── Summary Column (detail panel / empty state)
↓
Floating Bulk Action Bar (appears when rows checked)
↓
Toast Container
```

### Pattern C — Sales POS (Quick Sale)

```
Sidebar
↓
Header
↓
Three-column Sales Workspace
  ├── Customer Card
  ├── Catalog Search + Product Grid + Upsell Tray
  └── Current Cart + Totals + Checkout Actions
↓
Checkout Modal Overlay (opened from cart)
↓
Toast Container
```

---

## 5. Screen Inventory

### 5.1 Receive Goods

**Purpose:** Capture a Goods Received Note: supplier/shipment metadata, received line items, taxes/charges, and save.

**Primary Workflow:** Shipment Details → Receive Items → Review (summary) → Complete (Save / Save & Print / Draft)

**Main Sections:**

- Page title: Receive Goods (GRN)
- Status badge: Draft
- Stepper: 1 Shipment Details · 2 Receive Items · 3 Review · 4 Complete
- Shipment Details card
- Receive Items card (scanner + table)
- Advanced Options accordion
- Invoice Summary sticky card
- Footer actions

**Cards:** Shipment Details; Receive Items; Advanced Options; Invoice Summary

**Tables:** Items table — columns: #, Item Code, Description, Purity, Gross Wt. (g), Net Wt. (g), Quantity, Rate (₹), Amount (₹), Actions; footer totals for gross, net, qty, amount

**Forms:** Supplier (readonly search-style input), Invoice No., Invoice Date, Purchase Order (select, clearable), Warehouse, Receiving Employee, Notes; Qty with unit badge **pcs**; Tax Type, Other Charges, Discount (%)

**Summary Panels:** Invoice Summary — Total Items, Total Quantity, Total Gross Weight, Invoice Amount, Total Tax, Total Amount; collapsible View Calculation (Items Subtotal, CGST 9%, SGST 9%, Other Charges)

**KPIs:** None on this screen

**Buttons:** Print Preview; More Actions; Add Item; Add Manual Item; Advanced Options trigger; Edit (summary); View Calculation; Cancel; Save as Draft (F4); Save & Print (F9) + split chevron; Save (F2); row Edit / Delete

**Dropdowns:** Purchase Order; Warehouse; Receiving Employee; Tax Type

**Search:** Scan barcode / Search item (F3) with autocomplete from catalog

**Filters:** None

**Dialogs / Modals:** Browser `prompt` for manual item and row edit; `confirm` on Cancel

**Hidden Panels:** Advanced Options content (collapsed until opened); Calculation details (collapsed until opened)

**Advanced Sections:** Advanced Options — Tax Type, Other Charges (₹), Discount (%)

**Keyboard Shortcuts:** F3 focus scanner search; F4 Save as Draft; F9 Save & Print; F2 Save

**Scanner Inputs:** Item search input with scan icon and placeholder “Scan barcode / Search item (F3)”

**Status Indicators:** Draft badge on title; toast notifications (success/info)

**Badges:** Draft status badge; qty unit badge **pcs**; notification badge **8**

**Progress Indicators:** Visual stepper (steps 1–4); step 1 shown active in markup

**Review Sections:** Invoice Summary + View Calculation

**Footer Actions:** Cancel · Save as Draft · Save & Print · Save

**Preloaded mock line items (5):** Gold Chain 22K, Gold Ring 22K, Gold Bangle 22K, Gold Pendant 18K, Gold Earrings 22K

---

### 5.2 Print Barcode

**Purpose:** Load items from a GRN, select items and copy counts, preview jewellery tag layout, and send print jobs.

**Primary Workflow:** Select GRN → Review Items → Preview Label → Print

**Main Sections:**

- Page title: Print Barcode
- Status badge: Station Connected
- Workflow stepper (4 steps)
- Step 1 card: Select GRN Document
- Step 2 card: Review & Select Items to Print (locked until GRN loaded)
- Advanced Label Calibration & Printer Settings accordion
- Step 3 card: Preview Label (locked until row clicked)
- Step 4 card: Print Labels (locked until selection)
- Footer actions

**Cards:** Select GRN Document; Review & Select Items; Advanced settings; Preview Label; Print Labels

**Tables:** Barcode items table — Checkbox, Barcode, Item Description, Category, Purity, Gross Wt (g), Net Wt (g), Status, Copies, Actions; empty state until GRN loaded

**Forms:** Supplier; GRN Number; Received Date (readonly, auto-filled); item filter search; scan-to-select; calibration fields; label template; destination printer

**Summary Panels:** Print queue stats — Selected Items, Total Label Copies

**KPIs:** None (queue stats only)

**Buttons:** Calibrate Printer; More Settings; Load Items from GRN; Select All; Clear Selection; Add Custom Barcode to List; Cancel; Save Draft Queue (F4); Print Selected (F2); Print All Labels (F9); row Print Tag Now / Remove

**Dropdowns:** Supplier; GRN Number; Sensor Type; Label Template; Destination Printer

**Search:** Filter items in this GRN (by description, code, or barcode)

**Filters:** Supplier + GRN selection as Step 1 filters

**Dialogs / Modals:** `prompt` for custom barcode item; `confirm` on Cancel

**Hidden Panels:** Scanner shortcut `<details>` panel (optional); Advanced settings accordion; Step 2–4 cards start locked

**Advanced Sections:** Horizontal/Vertical Offset (mm), Print Darkness / Density, Sensor Type, Print MRP checkbox, Print HUID checkbox

**Keyboard Shortcuts:** F3 open scanner panel & focus scan field; F4 Save Draft Queue; F2 Print Selected; F9 Print All Labels

**Scanner Inputs:** Optional “Scan to select item in list” field

**Status Indicators:** Station Connected; item status Pending / Printed; workflow step badges; footer workflow hint text

**Badges:** Station Connected (live); workflow Step 1–4 badges; Pending/Printed status badges

**Progress Indicators:** Workflow stepper; step cards lock/unlock as workflow advances

**Review Sections:** Item selection table; live dual-wing jewellery tag preview (brand **CALCUTTA JEWELLER**)

**Footer Actions:** Cancel · Save Draft Queue · Print Selected · Print All Labels

**Label preview fields shown:** Barcode, Item Code, Description, Purity, Gross Wt, Net Wt, MRP, HUID

**Label templates:** Dual Wing Jewelry Tag (100mm × 25mm); Single Label (50mm × 25mm); Hang Tag (Classic Cardboard)

**Printers listed:** TSC TE244 (USB-001); Zebra ZD220 (IP: 192.168.1.185); Microsoft Print to PDF

**Mock GRNs:** GRN-4587/24-25 (Draft); GRN-4211/24-25 (Completed)

---

### 5.3 GRN List

**Purpose:** Browse Goods Received Notes with KPIs, search/filters, table, and receipt detail panel.

**Primary Workflow:** Search/Filter → Select receipt → Inspect detail → Print / Edit / Bulk actions

**Main Sections:**

- Page title: Goods Received Notes (GRN)
- Status badge: Shipment Log
- KPI grid (4 cards)
- Search hero + quick chips
- Advanced Search Filters panel
- GRN table + detail panel
- Floating bulk action bar

**Cards:** KPI cards; filter accordion card; items table card; detail panel card; detail empty state card

**Tables:** GRN table — Checkbox, GRN Number, Date, Supplier, Invoice No., Items Qty, Total Wt (g), Invoice Amount (₹), Status, Actions; nested detail items table — Description, Qty, Net Wt, Amount

**Forms:** Advanced filters — Supplier, Warehouse, Status

**Summary Panels:** Detail panel — Receipt Metadata, Received Items, Financial Breakdown

**KPIs:** Total Receipts; Total Value Received; Completed; Drafts (animated counters; mock targets 8 / ₹15,27,500 / 5 / 3)

**Buttons:** Sync Receipts; New GRN; Filters; Reset All Filters; Clear Search & Filters; Print Receipt; Edit Details; Bulk Print Bills; Export Selected (CSV); Discard Drafts; Clear selection; row View / Print

**Dropdowns:** Adv Supplier; Adv Warehouse; Adv Status

**Search:** Hero search — GRN #, supplier, invoice code, receiving employee (F3)

**Filters:** Quick chips — Completed, Drafts, Today, This Week, High Value (> ₹3L), Shree Radhe; advanced supplier/warehouse/status

**Dialogs / Modals:** `confirm` for Discard Drafts

**Hidden Panels:** Advanced filters (display none until toggled); detail empty state when no selection; floating bar until selection

**Advanced Sections:** Advanced Search Filters

**Keyboard Shortcuts:** F3 focus search; F4 toggle filters; F2 print active receipt; Escape clear bulk selection

**Scanner Inputs:** None

**Status Indicators:** Completed / Draft badges; skeleton loading (~800ms) on load/sync

**Badges:** Shipment Log; status badges; filter count badge; notification **8**

**Progress Indicators:** Skeleton rows; KPI count-up animation

**Review Sections:** Detail panel financial breakdown and items list

**Footer Actions:** Floating bar — Bulk Print Bills, Export Selected (CSV), Discard Drafts

**Mock data:** 8 GRN receipts (mix of Completed and Draft)

---

### 5.4 Inventory Overview

**Purpose:** View live jewellery inventory with search, chips, advanced filters, item table, detail panel with movement timeline, and bulk stock actions.

**Primary Workflow:** Search/Filter → Select item → Inspect detail / Movement History → Bulk Reserve / Transfer / Print / Export

**Main Sections:**

- Page title: Inventory Overview
- Navigation / browser title label: Stock Overview
- Status badge: Live Stock
- KPI grid (5 cards)
- Search hero + quick chips
- Advanced Search Filters
- Inventory table + detail panel
- Floating bulk action bar

**Cards:** KPI cards; filter card; table card; detail panel (image, properties, pricing, custody, timeline); detail empty state

**Tables:** Inventory table — Checkbox, Image, Barcode, Item Name, Category, Purity, Gross Wt (g), Net Wt (g), Current Branch, Location, Status, Actions

**Forms:** Advanced filters — Category, Metal, Purity, Current Branch, Status

**Summary Panels:** Detail panel — Item Properties; Pricing Details; Current Custody; Movement History timeline

**KPIs:** Total Items; Inventory Value; Available; Reserved; Low Stock (targets 12 / ₹7,85,600 / 9 / 2 / 1)

**Buttons:** Sync Stock; Export Reports; Filters; Reset All Filters; Clear Search & Filters; Reserve / Transfer / Print / Export on bulk bar; row Inspect / Reserve / Transfer

**Dropdowns:** Category; Metal; Purity; Current Branch; Status

**Search:** Barcode, design code, product name, HUID, customer order (F3)

**Filters:** Chips — 22K, 18K, Diamond, Ring, Necklace, Bangle, Pendant, Silver, Recently Added, Reserved, Low Stock; advanced filters as above

**Dialogs / Modals:** `prompt` for transfer destination branch

**Hidden Panels:** Advanced filters; detail empty state; floating bulk bar

**Advanced Sections:** Advanced Search Filters

**Keyboard Shortcuts:** F3 focus search; F4 toggle filters; Escape clear bulk selection

**Scanner Inputs:** None dedicated (search field used for barcode/HUID text)

**Status Indicators:** Available, Reserved, Transferred, Sold, Repair, Hold; Live Stock badge; skeleton load

**Badges:** Live Stock; status badges; filter count; purity tags in related sale UI (not this table)

**Progress Indicators:** Skeleton rows; KPI animations; timeline nodes with completed / pulse states

**Review Sections:** Detail panel pricing and Movement History (Received GRN → Tagged & Barcoded → Transferred to Showroom → Available in Store / status-specific final node)

**Footer Actions:** Floating — Reserve Items, Transfer Stock, Print Barcode Tags, Export CSV

**Mock data:** 12 inventory items with product images

---

### 5.5 Quick Sale

**Purpose:** Point-of-sale quick sale with customer selection, visual product catalog, cart, and split-payment checkout.

**Primary Workflow:** Select Customer (or Walk-in) → Search/Filter Products → Add to Cart → Adjust discount → Proceed to Checkout → Allocate Payment → Finalize Sale & Print Invoice

**Main Sections:**

- Customer card (left)
- Sales search + chips + product grid (center)
- Upsell Recommendations tray (shown after product card click)
- Current Cart (right)
- Split Payment Checkout modal

**Cards:** Customer card; product cards in grid; upsell tray; sales cart card; checkout modal card

**Tables:** None (list/grid based)

**Forms:** Customer search; sales search; cart discount (₹); modal payment fields — Cash, UPI/QR, Card, Old Gold Exchange, Gift Voucher/Coupon

**Summary Panels:** Cart summary — Subtotal, Making Charges, Discount (₹), GST (3% Jewelry standard), Grand Total; modal Order Details + Payment Allocation + balance card

**KPIs:** None

**Buttons:** Register; Continue as Walk-in; Purchase History; Deselect Customer; category chips; Add to Cart; Proceed to Checkout (F2); Hold Sale; Save Estimate; modal close; Finalize Sale & Print Invoice; cart qty +/− / remove

**Dropdowns:** None

**Search:** Customer phone/name; product barcode/name/HUID/design code (F3)

**Filters:** Chips — All Items, Rings, Chains, Bangles, Necklaces, Diamonds, 22K Gold, 18K Gold

**Dialogs / Modals:** Split Payment Checkout modal; `prompt` for Register Name / Phone

**Hidden Panels:** Customer profile (hidden until selected); upsell tray (hidden until product clicked); cart empty state when cart empty; checkout modal closed by default

**Advanced Sections:** None labeled as advanced

**Keyboard Shortcuts:** F3 focus product search; F4 Continue as Walk-in; F2 Proceed to Checkout; Escape close checkout modal

**Scanner Inputs:** Product search field supports barcode-style entry (placeholder mentions barcode)

**Status Indicators:** Product In Stock / Reserved; loyalty badges; birthday ribbon; toast messages

**Badges:** Platinum / Gold / Silver Member; birthday ribbon “Customer Birthday Today!”; purity tag on product image; notification **8**

**Progress Indicators:** None dedicated

**Review Sections:** Checkout modal Order Details and Payment Allocation balance (Total Invoice Due, Total Amount Paid, Remaining Balance)

**Footer Actions:** Cart actions serve as primary actions (no sticky page footer)

**Mock catalog:** 8 products; mock customers: Suresh Kumar (Platinum, birthday today), Priyal Shah (Gold), Rohan Sharma (Silver)

---

## 6. User Journey

### Receive Goods

```
Open Receive Goods
↓
Enter / review Supplier, Invoice No., Invoice Date, PO, Warehouse, Employee, Notes
↓
Scan or search item (F3) → set Qty → Add Item
  (or Add Manual Item via prompts)
↓
Optionally open Advanced Options (Tax, Other Charges, Discount)
↓
Review Invoice Summary / View Calculation
↓
Save as Draft (F4)  OR  Save & Print (F9)  OR  Save (F2)
  (or Cancel → confirm discard)
```

### Print Barcode

```
Open Print Barcode
↓
Select Supplier / GRN Number → Received Date auto-fills
↓
Load Items from GRN
↓
Filter / Select All / Clear / set Copies / optional scan to select
↓
Click row → Preview Label (template optional)
↓
Choose Destination Printer
↓
Save Draft Queue (F4)  OR  Print Selected (F2)  OR  Print All Labels (F9)
```

### GRN List

```
Open GRN List
↓
Skeleton load → KPI animation → table of receipts
↓
Search and/or Quick Chips and/or Advanced Filters
↓
Click row → Detail panel (metadata, items, financial breakdown)
↓
Print Receipt  OR  Edit Details → Receive Goods
  OR check rows → Bulk Print / Export CSV / Discard Drafts
```

### Inventory Overview

```
Open Inventory Overview
↓
Skeleton load → KPI animation → inventory table
↓
Search and/or Chips and/or Advanced Filters
↓
Click row → Detail panel (image, properties, pricing, custody, timeline)
↓
Row Reserve / Transfer  OR  bulk Reserve / Transfer / Print Tags / Export CSV
```

### Quick Sale

```
Open Quick Sale
↓
Search customer OR Register OR Continue as Walk-in (F4)
↓
Search / chip-filter catalog → Add to Cart
  (optional: click product → Upsell Recommendations → add)
↓
Adjust qty / discount in cart
↓
Proceed to Checkout (F2) — requires customer selected
↓
Allocate Cash / UPI / Card / Old Gold Exchange / Voucher
↓
When Remaining Balance ≈ 0 → Finalize Sale & Print Invoice
↓
Cart and customer reset; toast confirms invoice printed
```

---

## 7. Interactive Components

### Global / shared

| Component | Where used |
|-----------|------------|
| Sidebar brand & nav | All pages |
| Menu toggle | All pages |
| Breadcrumbs | All pages |
| Notification bell + badge | All pages |
| Help icon button | All pages |
| User profile display | All pages |
| Toast notifications | All pages |
| Primary / outline buttons | All pages |
| Status badges | All pages |
| Cards | All pages |
| Form controls / selects | Most pages |
| Lucide icons | All pages |

### By type

| Type | Inventory of instances |
|------|------------------------|
| **Buttons** | Print Preview, More Actions, Add Item, Add Manual Item, Edit summary, View Calculation, Cancel, Save as Draft, Save & Print, Save, Calibrate Printer, More Settings, Load Items from GRN, Select All, Clear Selection, Add Custom Barcode, Print Selected, Print All, Sync Receipts, New GRN, Filters, Reset Filters, Print Receipt, Edit Details, Bulk actions, Sync Stock, Export Reports, Register, Walk-in, Purchase History, Deselect, Add to Cart, Checkout, Hold Sale, Save Estimate, Finalize Sale, qty +/−, row action icon buttons |
| **Text inputs** | Supplier, Invoice No., Invoice Date, Notes, item/barcode search fields, Received Date, offsets, darkness, customer search, sales search, cart discount, payment amounts, copies per row |
| **Number inputs** | Qty, Other Charges, Discount %, offsets, darkness, copies, payment fields, cart discount |
| **Dropdowns / selects** | PO, Warehouse, Employee, Tax Type, Supplier, GRN, Sensor Type, Template, Printer, Category, Metal, Purity, Branch, Status (various screens) |
| **Checkboxes** | Header/row select (barcode, GRN list, inventory); Print MRP; Print HUID |
| **Radio buttons** | None present |
| **Date pickers** | Invoice Date and Received Date shown as text inputs with calendar icon (no native date picker widget observed) |
| **Tabs** | None present |
| **Search boxes** | Item scan search; barcode filter search; GRN hero search; inventory hero search; customer search; sales hero search |
| **Tables** | Receive items; barcode items; GRN list; GRN detail items; inventory |
| **Cards** | Shipment, items, advanced, summary, KPI, detail, customer, product, cart, upsell, modal |
| **Dialogs** | Browser `prompt` / `confirm` used for several edit/add/cancel flows |
| **Modals** | Split Payment Checkout (`sale.html`) |
| **Drawers** | Right detail/summary columns act as persistent side panels (not slide-in drawers) |
| **Accordions** | Advanced Options (GRN); View Calculation; Advanced Label Calibration; Advanced Search Filters (toggle panel); Scanner shortcut `<details>` |
| **Expandable panels** | Sidebar submenus; filter panels; calculation panel; scanner shortcut |
| **Keyboard shortcuts** | F2, F3, F4, F9, Escape (roles vary by screen — see Screen Inventory) |
| **Scanner inputs** | Receive Goods item search; Print Barcode optional scan field; sales product search (barcode-capable placeholder) |
| **Chips** | GRN List; Inventory Overview; Quick Sale category chips |
| **Stepper** | Receive Goods; Print Barcode |
| **Floating action bar** | GRN List; Inventory Overview |
| **Skeleton loaders** | GRN List; Inventory Overview |
| **Timeline** | Inventory Overview Movement History |
| **Product image thumbs** | Inventory Overview; Quick Sale catalog & cart |

---

## 8. Business Data Dictionary

| Field Name | Appears On Screen(s) | Purpose (observable) |
|------------|----------------------|----------------------|
| Supplier | Receive Goods, Print Barcode, GRN List | Identifies the goods supplier for receipt / print / list |
| Supplier Code (e.g. S-00125) | Receive Goods, Print Barcode | Supplier identifier shown with name |
| Invoice No. / Invoice Number | Receive Goods, GRN List | Supplier invoice reference on GRN |
| Invoice Date | Receive Goods, GRN List | Date of supplier invoice |
| Purchase Order (PO) | Receive Goods | Optional linked purchase order |
| Warehouse | Receive Goods, GRN List | Receiving / storage location |
| Receiving Employee / Received By / Employee | Receive Goods, GRN List | Person who received goods |
| Notes | Receive Goods | Optional text about the receipt |
| GRN Number / GRN | Print Barcode, GRN List, Inventory Overview (timeline) | Goods Received Note identifier |
| Received Date / Date | Print Barcode, GRN List | Date goods were received |
| Item Code | Receive Goods, Print Barcode, Inventory Overview | Internal item SKU (e.g. ITM-000125) |
| Description / Item Description / Item Name | All item screens | Product description |
| Purity | All item/catalog screens | Metal purity (e.g. 22K, 18K) |
| Gross Weight / Gross Wt (g) | Receive Goods, Print Barcode, Inventory Overview, Quick Sale | Gross weight in grams |
| Net Weight / Net Wt (g) | Receive Goods, Print Barcode, GRN List, Inventory Overview, Quick Sale | Net weight in grams |
| Quantity / Qty | Receive Goods, GRN List, Quick Sale cart | Count of pieces |
| Rate (₹) | Receive Goods | Unit rate |
| Amount (₹) | Receive Goods, GRN List detail | Line or receipt amount |
| Tax Type | Receive Goods | GST 18%, GST 3% Jewelry Special, or No Tax |
| Other Charges (₹) | Receive Goods, GRN List detail | Additional charges on receipt |
| Discount (%) | Receive Goods | Percentage discount on GRN |
| Discount (₹) | Quick Sale | Absolute discount on cart |
| CGST | Receive Goods (calculation) | Central GST component |
| SGST | Receive Goods (calculation) | State GST component |
| Total Tax / Taxes (CGST/SGST) | Receive Goods, GRN List | Tax total |
| Invoice Amount / Invoice Summary totals | Receive Goods, GRN List | Monetary totals for receipt |
| Total Amount / Grand Total / Total Valuation | Receive Goods, GRN List, Quick Sale | Final payable / valuation |
| Items Subtotal / Subtotal | Receive Goods, GRN List, Quick Sale | Sum before/without certain charges |
| Barcode | Print Barcode, Inventory Overview, Quick Sale | Item barcode (e.g. BC-000125) |
| Category | Print Barcode, Inventory Overview, Quick Sale | Jewellery category (Chain, Ring, etc.) |
| Status (item / GRN / stock) | Print Barcode, GRN List, Inventory Overview, Quick Sale | Workflow or stock state |
| Copies | Print Barcode | Number of labels to print |
| HUID / Hallmark Unique Identification | Print Barcode, Inventory Overview | Hallmark unique ID on tag/item |
| MRP / Maximum Retail Price | Print Barcode, Inventory Overview, Quick Sale | Retail price |
| Horizontal Offset (mm) | Print Barcode | Label print horizontal offset |
| Vertical Offset (mm) | Print Barcode | Label print vertical offset |
| Print Darkness / Density | Print Barcode | Printer density setting |
| Sensor Type | Print Barcode | Gap / Black Mark / Continuous |
| Label Template | Print Barcode | Dual wing / single / hang tag |
| Destination Printer | Print Barcode | Target printer device |
| Selected Items / Total Label Copies | Print Barcode | Print queue statistics |
| Metal | Inventory Overview, Quick Sale filters | Gold / Diamond / Silver |
| Current Branch / Branch | Inventory Overview | Branch holding the item |
| Location | Inventory Overview | Physical location (counter/tray/locker) |
| Making Charge | Inventory Overview, Quick Sale | Making charge amount |
| Metal Value (Estim.) | Inventory Overview | Estimated metal value |
| Movement History dates | Inventory Overview | Received, Tagged, Transferred, Final dates |
| Customer Name | Quick Sale | Selected customer identity |
| Phone No. | Quick Sale | Customer phone |
| Loyalty (Platinum/Gold/Silver Member) | Quick Sale | Customer loyalty tier |
| Visits count | Quick Sale | Visit count display |
| Last Purchase / Last Visit | Quick Sale | Recency of purchase |
| Outstanding Balance | Quick Sale | Customer balance due |
| Customer Wishlist | Quick Sale | Wishlist text |
| Cash Payment | Quick Sale checkout | Cash portion of payment |
| UPI / QR Code Payment | Quick Sale checkout | UPI portion |
| Card Swipe Payment | Quick Sale checkout | Card portion |
| Old Gold Exchange Value | Quick Sale checkout | Exchange credit |
| Gift Voucher / Coupon Value | Quick Sale checkout | Voucher credit |
| Total Invoice Due / Total Amount Paid / Remaining Balance | Quick Sale checkout | Split payment balance |
| GST (3% Jewelry standard) | Quick Sale | Sales GST line |

---

## 9. Business Terminology

- BOP
- Back Office Portal
- GRN
- Goods Received Note / Goods Received Notes
- Receive Goods
- Shipment Details
- Receive Items
- Supplier
- Invoice
- Purchase Order
- Warehouse
- Receiving Employee
- Inventory Overview (navigation label in demo: Stock Overview)
- Live Stock
- Stock Transfer
- Stock Count
- Damaged Stock
- Barcode
- Print Barcode
- Jewelry Tag / Dual Wing Jewelry Tag / Hang Tag
- HUID
- Hallmark Unique Identification
- MRP
- Maximum Retail Price
- Gross Weight / Gross Wt
- Net Weight / Net Wt
- Purity
- 22K / 18K / 14K
- 916 / 750 / 585
- Gold
- Diamond
- Silver
- Platinum (as metal filter label “Diamond (Platinum/Gold)”)
- Chain
- Ring
- Bangle
- Pendant
- Earrings
- Nose Pin / Nosepin
- Bracelet
- Necklace
- Mangalsutra
- Making Charge / Making Charges
- Metal Value
- CGST
- SGST
- GST
- GST 3% (Jewelry Special) / Jewelry standard
- Other Charges
- Showroom
- Main Warehouse / Storage B
- Main Showroom / Mumbai Branch / Delhi Hub
- Counter / Tray / Locker / Drawer
- Tagged & Barcoded
- Reserved
- Transferred
- Sold
- Repair
- Hold
- Available
- Pending (print)
- Printed
- Draft
- Completed
- Quick Sale
- Walk-in
- Loyalty / Platinum Member / Gold Member / Silver Member
- Upsell / Matching Recommendations
- Old Gold Exchange
- Gift Voucher / Coupon
- Split Payment
- UPI
- Card Swipe
- Estimate
- Hold Sale
- Shipment Log
- Design code
- pcs (pieces)
- Station Connected
- Calibrate Printer
- Sensor Type (Gap / Transmissive, Black Mark / Reflective, Continuous Media)

---

## 10. Workflow Dependencies

### Documented / supported in demo UI

```
Receive Goods (create GRN)
↓
GRN List (view / edit draft / print receipt)
↓
Print Barcode (load GRN → print tags)
↓
Inventory Overview (items appear with Received → Tagged → Available timeline)
↓
Quick Sale (sell tagged stock from catalog)
```

```
GRN List → New GRN / Edit Details → Receive Goods
```

```
Inventory Overview bulk “Print Barcode Tags” → toast states items added to Barcode Print Queue
(does not navigate to barcode.html)
```

```
GRN List row print → toast states barcode printer queued for GRN items
(does not navigate to barcode.html)
```

```
Quick Sale requires Customer or Walk-in before Checkout modal opens
```

```
Print Barcode Step 2–4 remain locked until prior step conditions are met
(GRN loaded → item previewed → items selected)
```

---

## 11. Shared Components

| Component | Observable reuse |
|-----------|------------------|
| Sidebar + brand logo | All 5 pages |
| Header (menu, breadcrumbs, bell, help, user) | All 5 pages |
| Status chips / badges | Titles, tables, detail panels |
| Primary / outline buttons | All pages |
| Cards (white panels) | All pages |
| Form grid + form-control inputs | Form screens |
| Select wrappers with chevron | Form screens |
| Search input wrappers | Multiple screens |
| Scanner-styled input | Receive Goods, Print Barcode |
| Data tables (items-table) | Receive Goods, Barcode, GRN List, Inventory |
| Table empty states | Barcode, GRN List, Inventory |
| Stepper | Receive Goods, Print Barcode |
| Accordion / collapsible advanced section | Receive Goods, Barcode, list filter panels |
| Sticky summary / detail column | Receive Goods, Barcode, GRN List, Inventory |
| Sticky footer actions | Receive Goods, Print Barcode |
| Floating bulk action bar | GRN List, Inventory |
| KPI cards | GRN List, Inventory |
| Search hero + quick chips | GRN List, Inventory, Quick Sale (variant) |
| Toast container | All pages |
| Skeleton loading rows | GRN List, Inventory |
| Detail panel with specs / pricing | GRN List, Inventory |
| Keyboard shortcut labels on buttons | Receive Goods, Barcode, Quick Sale |

---

## 12. Design Tokens (Observable)

### Typography

- Font family: **Inter** (Google Fonts), fallbacks: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif
- Weights loaded: 300, 400, 500, 600, 700
- Brand name: 20px, weight 700, white
- Nav items: 14px, weight 500
- Page titles: large h1 in page title section

### Layout conventions

- Sidebar width: 260px
- Header height: 64px
- Footer height: 72px
- Main background: `#f8fafc` (slate-50)
- Two-column `layout-grid` (main + summary) on GRN / Barcode / List / Inventory
- Three-column `sales-workspace-grid` on Quick Sale
- Content body padding with space reserved for sticky footer where used

### Color usage (CSS variables)

| Token | Value | Role |
|-------|-------|------|
| `--primary-color` | `#2563eb` | Primary buttons, active nav indicator |
| `--primary-hover` | `#1d4ed8` | Primary hover |
| `--primary-light` | `#eff6ff` | Light blue backgrounds |
| `--dark-sidebar-bg` | `#0f172a` | Sidebar |
| `--sidebar-text` | `#94a3b8` | Inactive nav text |
| `--bg-main` | `#f8fafc` | Page background |
| `--card-bg` | `#ffffff` | Cards |
| `--border-color` | `#e2e8f0` | Borders |
| `--text-main` | `#0f172a` | Primary text |
| `--text-muted` | `#64748b` | Secondary text |
| `--success-bg` / `--success-text` | `#e6f4ea` / `#137333` | Success / draft-style badges |
| `--danger-bg` / `--danger-text` | `#fee2e2` / `#991b1b` | Danger actions / alerts |
| `--gold-accent` | `#f59e0b` | Gold accent |
| Brand logo stroke/fill | `#FBBF24` | Hexagon logo |

### Button styles

- `.btn-primary` — blue fill, white text, small shadow
- `.btn-outline` — bordered, medium text
- Split primary button group (Save & Print + chevron)
- Link-style buttons (`.btn-link`) for secondary actions
- Disabled state used on checkout / print actions until prerequisites met

### Card styles

- White background, border, rounded corners, light shadow (`--shadow-sm` / `--shadow-md`)
- Card titles and small card titles

### Table styles

- Compact header/body rows
- Right-aligned numeric columns
- Monospace-style item codes
- Hover / `preview-active` row highlight when selected for detail/preview
- Skeleton shimmer placeholders on list pages

### Status colors (observable classes)

- Draft, Completed, Pending, Printed, Available, Reserved, Transferred, Sold, Repair, Hold, Live / Station Connected
- KPI icon containers: default, gold, green, blue, red variants

### Icons

- Lucide stroke icons throughout navigation and actions
- Brand hexagonal SVG (gold)

### Badges

- Status badges (pill/chip style)
- Notification count badge on bell
- Filter count badge on Filters button
- Unit badge `pcs`
- Loyalty badges (platinum/gold)
- Product purity tag overlay on catalog images

### Spacing patterns

- Sidebar padding ~24px horizontal for brand/nav
- Content body ~32px padding
- Form grids with col-2 / col-3 / col-4 / col-6 / col-12 spans
- Consistent 8–16px gaps in action rows and detail sections

---

## 13. Demo Limitations

Observable from the demo behaviour and markup:

| Limitation | Evidence |
|------------|----------|
| No authentication / login | No login page; user profile is static display |
| Static / in-memory mock data | Data arrays in page JS; refresh reloads initial mocks (except in-session edits) |
| No server persistence | Save / Draft / Print / Export / Sync actions show toasts only; no backend calls observed |
| Placeholder / non-linked navigation | Many sidebar items use `href="#"` and have no pages |
| Drafts submenu has no page | Inventory → Drafts links to `#` |
| Sales History has no page | Links to `#` |
| Print Preview / More Actions (Receive Goods) | Present in UI; no dedicated handlers observed beyond other save flows |
| More Settings (Barcode) | Button present without dedicated settings panel beyond accordion |
| Purchase History (Quick Sale) | Button present; no history view observed |
| Edit Summary (Receive Goods) | Button present; no edit mode beyond advanced options observed |
| Supplier field on Receive Goods | Readonly; not a live searchable picker beyond displayed value |
| Date fields | Text inputs with calendar icon; not a calendar widget |
| Manual item / edit / register flows | Use browser `prompt` / `confirm` dialogs |
| Cross-module print queue | Toasts claim queueing; Print Barcode does not receive those selections automatically |
| No multi-user or role switching | Role label differs by page HTML only |
| External CDN dependency | Lucide and Google Fonts loaded from CDN |
| README non-descriptive | Contains only project title |

---

## 14. File Inventory

```
Jewellery-demo/
├── index.html              # Receive Goods (GRN)
├── barcode.html            # Print Barcode
├── grn_list.html           # GRN List
├── inventory.html          # Inventory Overview
├── sale.html               # Quick Sale
├── styles.css              # Shared stylesheet
├── sidebar.js              # Shared sidebar behaviour
├── app.js                  # Receive Goods logic
├── barcode.js              # Print Barcode logic
├── grn_list.js             # GRN List logic
├── inventory.js            # Inventory Overview logic
├── sale.js                 # Quick Sale logic
├── gold_chain.png          # Product image
├── gold_bangle.png         # Product image
├── gold_necklace.png       # Product image
├── diamond_ring.png        # Product image
├── README.md               # Project title only
└── docs/
    └── product/
        └── BOP-PRODUCT-INTELLIGENCE.md   # This report
```

### Grouped by type

| Group | Files |
|-------|-------|
| **HTML** | `index.html`, `barcode.html`, `grn_list.html`, `inventory.html`, `sale.html` |
| **CSS** | `styles.css` |
| **JavaScript** | `sidebar.js`, `app.js`, `barcode.js`, `grn_list.js`, `inventory.js`, `sale.js` |
| **Images** | `gold_chain.png`, `gold_bangle.png`, `gold_necklace.png`, `diamond_ring.png` |
| **Other** | `README.md`, `docs/product/BOP-PRODUCT-INTELLIGENCE.md` |

### External resources (CDN)

- Google Fonts: Inter
- Lucide Icons (`unpkg.com/lucide@latest`)

---

*End of BOP Product Intelligence Report. Document scope: observable facts from the demo only.*
```