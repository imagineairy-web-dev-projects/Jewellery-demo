# Logic ERP Reference Study — BOP Benchmarking Report (Inventory & Accounts)

**Prepared For:** Product Owner, Calcutta Jewellers (CJ) — Back Office Portal (BOP)  
**Target Reference Software:** Logic Business-Ultimate (`https://b.logicerpcloud.com/db3pos3/`)  
**Reference Account:** `AAURIKAA LIFESTYLES PVT LTD | 2026-2027` (User: `ALPD_1`)  
**Inspection Date:** 7 December 2026  
**Mode:** Strict Read-Only Reference Study (no transactions created, saved, modified, deleted, or printed)

---

## 1. Executive Summary

This benchmarking study evaluates **Inventory** and **Accounts** in **Logic Business-Ultimate ERP** against BOP's approved 16-module architecture (`CM-01`–`CM-16`), focusing on **CM-06** (Barcode & Tagging), **CM-07** (Inventory Management), **CM-08** (Stock Operations), **CM-12** (Operational Finance), and **CM-13** (Store Performance & P&L).

Because the user explicitly scoped this study to **Inventory** and **Accounts**—and because the `ALPD_1` account only had a subset of Inventory and Accounts screens enabled—this is a **scoped, partial benchmark** covering **9 enabled screens across 2 modules** (plus submenu/report availability checks), backed by **11 screenshots**.

**Key Takeaways for CJ:**
1. **BOP's architectural separation is cleaner for CJ than Logic ERP's:** BOP cleanly separates live stock ledger (`CM-07`) from governed operational documents (`CM-08`: transfers, counts, adjustments, damage) and separates operational finance (`CM-12`) from store P&L (`CM-13`). Logic ERP's `ALPD_1` role exposes transaction-heavy vouchers (`Issue Register`, `Receipts Register`, `Cash/Bank Receipts & Payments`, `Journal Voucher`) without enabled stock/financial summary reports.
2. **High-value capabilities BOP should adopt (adapted for CJ):**
   - **Bill-by-bill reconciliation (`Adjust Bills Receivable/Payable`)** with manual + **FIFO** auto-adjustment, narration search, and **ledger vs. dues discrepancy audit** (`List Accounts with Diff in Ledger / Dues and Ageing`).
   - **Bulk opening stock import** (`Enter From Text File`) for onboarding store/warehouse SKUs cleanly into `CM-07` / `CM-05`.
   - **Supporting document attachment** (`Attach Documents`) and **reusable voucher templates** (`Template`) on operational finance entries (`CM-12`).
   - **Cheque/DD/UTR instrument tracking** (`DD/CHEQUE`, `DD/CHQ/RECEIPT NO.`, `DD/CHQ DATE`) on bank receipts and supplier payments (`CM-12`).
   - **Unified Cash/Bank voucher pattern** with separate auto-numbering series (`CR-`, `PY-`, `BR-`, `BP-`) and optional reason/remarks fields.
3. **What BOP must NOT import from Logic ERP:**
   - Raw-material calculation (`F8=Calculate and Retrieve Raw Material`) and manufacturing/process fields (`Machine Name`, `Process Name`).
   - Weight-based stock tracking (`Total Weight`, `Weight(Kgs)`).
   - Full General Ledger / Chart of Accounts / Journal Voucher complexity (`Day Book`, `GST-ISD`, `TDS/TCS` cess/surcharge grids) that violates BOP's `CM-12` non-GL operational finance boundary.
   - Salon/unrelated vertical fields (`Appointment Id`, `Stylist Name`).

---

## 2. Scope and Inspection Methodology

### 2.1 Coverage Matrix (Explicit Scope & Limitations)

| Module | Inspection Status | Screens Inspected | Screens Not Present / Not Enabled in `ALPD_1` |
|---|---|---|---|
| **Inventory** (Priority 1.B) | **Completed (within `ALPD_1` permissions)** | `Enter Opening Stock`, `Issue Register`, `Receipts Register`, Inventory Submenu | `Stock Summary`, `Item-wise Stock Ledger`, `Location-wise Stock`, `Stock Transfer`, `Stock Adjustment`, `Physical Stock Verification`, `Stock Valuation`, `Reports > STOCK REPORTS` (empty) |
| **Accounts** (Priority 1.D) | **Completed (within `ALPD_1` permissions)** | `Cash Receipts`, `Cash Payments`, `Bank Receipts`, `Bank Payments`, `Journal Voucher`, `Adjust Bills Receivable/Payable`, Accounts Submenu | `Cash/Bank Book`, `Expense Register`, `Supplier Outstanding` (standalone), `Customer Outstanding` (standalone), `Reports > FINANCIAL REPORTS` (empty) |
| **Purchase** (Priority 1.A) | **Not Inspected** (Out of user-requested scope) | — | — |
| **Billing** (Priority 1.C) | **Not Inspected** (Out of user-requested scope) | — | — |
| **Setup, Reports, Order Processing, Utilities** (Priority 2) | **Not Inspected** (Out of user-requested scope) | — | — |

### 2.2 Evidence Classification
- **Observed:** Directly visible in the live browser UI or DOM of `https://b.logicerpcloud.com/db3pos3/`.
- **Inferred:** Reasonable interpretation of observed UI controls, button labels, or DOM columns.
- **Unverified:** Multi-step screens, save validations, and ledger/stock posting effects that could not be tested without saving/submitting transactions.

---

## 3. Logic ERP Module Structure (Observed)

- **Observed:** Top-level navigation provides `MAIN MENU`, `MY MENU`, and `Reports`.
- **Observed:** `MAIN MENU > Inventory` and `MY MENU > INVENTORY` expose identical 3-item lists: `Enter Opening Stock`, `Issue Register`, `Receipts Register`. `Reports > STOCK REPORTS` exists as a header with no child links enabled.
- **Observed:** `MAIN MENU > Accounts > A/C Vouchers` exposes 6 screens (`Cash Receipts`, `Cash Payments`, `Bank Receipts`, `Bank Payments`, `Journal Voucher`, `Adjust Bills Receivable/Payable`). `MY MENU > ACCOUNTS` omits `Journal Voucher`. `Reports > FINANCIAL REPORTS` exists as a header with no child links enabled.
- **Observed:** A bottom quick-switch bar allows switching between recently opened screens without losing tab context.

---

## 4. Purchase Module Findings

*Not inspected — excluded per user instruction to focus solely on Inventory and Accounts.*

---

## 5. Inventory Module Findings

### 5.1 Enter Opening Stock (`screenshots/02-inventory/enter-opening-stock.png`)

| Attribute | Details |
|---|---|
| **Screen** | `Enter Opening Stock` (`/db3pos3/frmenteropeningstocks/frmenteropeningstocks`) |
| **Purpose** | Capture or bulk-import opening stock quantities, locations (godowns), lots, and cost/sale rates for the financial year. |
| **Workflow** | **Observed:** Opens directly into an editable Wijmo grid; user can type rows or click `Enter From Text File`, then `Save`. **Unverified:** Save validation and posting to stock ledger. |
| **Inputs** | Mode (`CL-OP`), checkboxes (`Item`, `Lot`), buttons (`Configuration`, `Enter From Text File`, `Refresh`, `Save`, `Close`). |
| **Outputs** | Grid columns: `SNO.`, `ITEM NAME`, `PACK / SIZE`, `COMPANY NAME`, `LOT NUMBER`, `GODOWN NAME`, `TOTAL QTY`, `RATE IN`, `BASIC RATE`, `SALE RATE`, `PURCHASE RATE`, `MRP`, `EXPIRY DATE`. Footer: `Total Qty.`, `Total Weight`, `Total Packs`, `Total Loose`. |
| **Validations** | **Unverified** (requires save). |
| **Integrations** | **Inferred:** Connects Item Master, Godown/Location, Lot, and multi-rate pricing (`BASIC`, `PURCHASE`, `SALE`, `MRP`). |
| **UX** | Bulk text-file import (`Enter From Text File`) is practical for initial store/warehouse onboarding. `Weight` and `Expiry Date` columns are unnecessary clutter for CJ imitation jewellery. |
| **BOP Comparison** | **CM-07** (Inventory Management) & **CM-05** (GRN cost basis). BOP `CM-07` owns SKU × location × status balances and FIFO cost basis, but lacks a bulk opening-stock import utility in Scope A. |
| **Finding** | **Important Enhancement (Scope B / Onboarding):** Support CSV/text-file opening-stock import into `CM-07` (SKU, location, qty, unit cost) without exposing weight/expiry/metal fields. |

### 5.2 Issue Register (`screenshots/02-inventory/issue-register.png`)

| Attribute | Details |
|---|---|
| **Screen** | `Issue Register` (`/db3pos3/issueregister/list`) |
| **Purpose** | Record outward stock issues (to party, department, machine, or raw material) and retrieve past issue vouchers. |
| **Workflow** | **Observed:** Opens directly to a new-entry form (`Document No. = 0`) despite `/list` URL. Existing records require `Retrieve...`. **Unverified:** Posting impact on stock/GST. |
| **Inputs** | `Issued To`, `Party Name`, `Issue Date`, `Issue Time`, `Document No.` (prefix + number), `Issue Nature`, `Tax Region`, plus DOM-present `Issue Reason`, `Department Name`, `Machine Name`, `Godown Name`, `Appointment Id`, `Stylist Name`, `Customer Name`. Buttons: `Configuration...`, `Remarks...`, `Item Details`, `F8=Calculate and Retrieve Raw Material`, `Retrieve...`, `Items for Issue...`, `Save`, `Print`, `Close`. |
| **Outputs** | DOM grid columns: `SNO.`, `ITEM NAME`, `PACK / SIZE`, `LOT NUMBER`, `GODOWN NAME`, `TOTAL QTY`, `RATE/PACK`, `AMOUNT`; secondary grid includes `Qty(Units)`, `Weight(Kgs)` and GST totals (`Tot CGST Amt`, `Tot SGST Amt`, `Tot IGST Amt`). |
| **Validations** | **Unverified** (requires save). |
| **Integrations** | **Inferred:** Links Godown, Party, Raw Material BOM (`F8`), and GST Tax Region. |
| **UX** | Opening straight into a blank entry form (hiding the list behind `Retrieve...`) makes browsing/auditing past transactions slower than BOP's register-first pattern. Contains manufacturing (`Machine Name`, `F8` raw material) and salon (`Stylist Name`, `Appointment Id`) noise. |
| **BOP Comparison** | **CM-08** (Stock Operations). BOP separates Transfers, Counts, Adjustments, and Damage into explicit, governed process documents with Draft → Dispatched → Received lifecycles. |
| **Finding** | BOP's `CM-08` design is superior for CJ. However, BOP should ensure `CM-08` adjustment/issue views clearly retain `Issue Reason` and `Remarks` and keep a register-first list with quick "New" action. |

### 5.3 Receipts Register (`screenshots/02-inventory/receipts-register.png`)

| Attribute | Details |
|---|---|
| **Screen** | `Receipts Register` (`Receipts Register New`, `/db3pos3/receiptregisternew/receiptregisternew`) |
| **Purpose** | Record inward stock receipts from parties/departments/processes and retrieve past receipt vouchers. |
| **Workflow** | **Observed:** Opens to blank entry form (`Document No. = 0`); items entered via `Item Details`; existing records via `Retrieve...`. **Unverified:** Save/stock posting. |
| **Inputs** | `Received From`, `Party Name`, `Document No.`, `Receipt Date`, `Receipt Nature` (`Normal`), plus DOM-present `Customer Ref. No.`, `Receipt Time`, `Department Name`, `Transporter`, `Vehicle No.`, `Transport Mode`, `Driver Name`, `Receipt Reason`, `Process Name`. |
| **Outputs** | Grid (`SNO.` visible; item details in sub-view), footer `Total Units` (`0.00`), `Total Amount` (`0.00`). |
| **Validations** | **Unverified** (requires save). |
| **Integrations** | **Inferred:** Links to transport/logistics metadata and process/department tracking. |
| **UX** | Transport metadata (`Transporter`, `Vehicle No.`, `Transport Mode`, `Driver Name`) is useful for inter-location/warehouse dispatch-receipt tracking, though `Process Name` is manufacturing-oriented. |
| **BOP Comparison** | **CM-05** (GRN) & **CM-08** (Stock Transfer Receive). |
| **Finding** | **Optional / UX Enhancement:** Adding optional lightweight courier/dispatch reference fields (e.g., `Courier / Mode`, `Reference / Waybill No.`) on `CM-08` Stock Transfers can improve warehouse-to-store transit traceability for CJ. |

### 5.4 Missing / Disabled Inventory Capabilities in `ALPD_1`
- **Observed:** `Stock Summary`, `Item-wise Stock Ledger`, `Location-wise Stock`, `Stock Transfer`, `Stock Adjustment`, `Physical Stock Verification`, and `Stock Valuation` were **not visible/enabled** for user `ALPD_1`, and `Reports > STOCK REPORTS` was empty.
- **Comparison:** BOP's `CM-07` + `CM-08` already explicitly cover all 7 of these capabilities in Scope A (Overview, Register, Product Details, Location-wise Inventory, Valuation, Movement History, Transfers, Physical Count, Adjustments, Damaged Stock).

---

## 6. Billing Module Findings

*Not inspected — excluded per user instruction to focus solely on Inventory and Accounts.*

---

## 7. Accounts Module Findings

### 7.1 Cash & Bank Vouchers (`Cash Receipts`, `Cash Payments`, `Bank Receipts`, `Bank Payments`)
*Screenshots:* `screenshots/04-accounts/cash-receipts.png`, `cash-payments.png`, `bank-receipts.png`, `bank-payments.png`

| Attribute | Details |
|---|---|
| **Screens** | `Cash Receipts` (`CR-`), `Cash Payments` (`PY-`), `Bank Receipts` (`BR-`), `Bank Payments` (`BP-`) — all powered by `/frmcashbankvouchers`. |
| **Purpose** | Record cash and bank money inflows/outflows against party accounts with optional discounts, bank charges, TDS/TCS, document attachments, and bill-by-bill adjustment. |
| **Workflow** | **Observed:** 2-step wizard (`< Back`, `Next >`, `Finish`). Step 1 captures voucher header (`Configuration`, `Bank/Cash A/c`, auto-generated `Voucher Date No.`, `Narration`, `Remarks-1/2`, `Attach Documents`). **Unverified:** Step 2 grid and `Finish` posting. |
| **Inputs** | `Current Branch`, `Configuration`, `Bank/Cash A/c` (`CASH IN HAND` or `BANK A/C`), `Current Balance`, `Discount A/c`, `Bank Charges A/c`, `TDS Receivable A/c`, `Voucher Date No.` (date + series + `...` lookup), `Discount Amount`, `Narration`, `Discount Narration`, `Remarks-1`, `Remarks-2`, `Attach Documents`. |
| **Outputs** | Step 2 DOM columns: `SNO.`, `ENTRY MODE`, `AMOUNT`, `DISCOUNT`, `ACCOUNT NAME`, `RECEIPT NO.` / `CM NO.` (cash) or `DD/CHEQUE`, `DD/CHQ/RECEIPT NO.`, `DD/CHQ DATE` (bank), `NARRATION`, `ADJUST BR/BP`. Footer totals include `Total Amount`, `Total Discount`, `Total Adj Amt`, `Grand Totals`, `Total Bank Chg`, `Total TDS/TCS`. |
| **Validations** | **Observed:** `Next >` and `Finish` disabled until required Step 1 fields are satisfied. **Unverified:** Actual save/balance validations. |
| **Integrations** | **Inferred:** Direct link to `ADJUST BR/BP` (bill-by-bill reconciliation) and party ledger balances (`Current Balance`). |
| **UX** | Reusing one consistent 2-step wizard across all 4 cash/bank voucher types reduces learning curve. `Attach Documents` (e.g., UPI/bank slip/supplier receipt) and live `Current Balance` display are very practical. |
| **BOP Comparison** | **CM-12** (Operational Finance: Payment receipts, Supplier payments, Ops cash-flow view). |
| **Finding** | **Important Enhancement:** BOP `CM-12` should support: (1) **document attachments** on payments/expenses/receipts, (2) **bank instrument fields** (Cheque/DD/UTR No., Instrument Date) on bank/cheque payment modes, and (3) **inline bill/invoice settlement linking** (equivalent to `ADJUST BR/BP`) when recording customer receipts or supplier payments. |

### 7.2 Journal Voucher (`screenshots/04-accounts/journal-voucher.png`)

| Attribute | Details |
|---|---|
| **Screen** | `Journal Voucher` (`Journal Voucher New`, `/db3pos3/jvouchersnew/jvouchersnew`) |
| **Purpose** | Create/modify/delete journal entries, credit notes, and debit notes with GST/GSTR metadata and bill adjustment. |
| **Workflow** | **Observed:** Single-screen form with `Account Details` grid and `Save`, `Modify`, `Delete`, `Save As`, `GSTR`, `Template`, `Print`, `Refresh`, `New Voucher`, `Close`. **Unverified:** Posting behavior. |
| **Inputs** | `Configuration` (defaults to `CREDIT NOTE`), `Day Book`, `Voucher Date & No.`, `Doc. Number`, `Party Name`, `Bill No.`, `Bill Date`, `G.R. Number`, `Transport`, `Place Of Supply`, `Attach Documents`, plus DOM `Reverse Charge`, `GST-ISD`. |
| **Outputs** | DOM grid: `SNO.`, `DEBIT / CREDIT`, `AMOUNT`, `ACCOUNT NAME`, `DUE DATE`, `NARRATION`, `HSN CODE`, `ADJUST AGAINST BILL/REC.`. Footer: `Current Balance`, `Cost E. Budget`, `Balance Bdgt`, `Total Dr/Cr`. |
| **Validations** | **Observed:** `Delete` and `Save As` disabled on blank form; fields dynamically disabled based on `Configuration` (`CREDIT NOTE`). |
| **UX** | `Template` reuse and configuration-driven field locking are strong UX patterns, though full GL/journal/GST-ISD complexity is out of scope for BOP `CM-12`. |
| **BOP Comparison** | **CM-12** explicitly excludes a full General Ledger / journal suite. |
| **Finding** | **Not Applicable (GL/Journal)** for BOP `CM-12`, except **UX Enhancement**: reusable **Voucher/Expense Templates** (`Template`) for recurring store expenses (rent, electricity, housekeeping). |

### 7.3 Adjust Bills Receivable/Payable (`screenshots/04-accounts/adjust-bills-brbp.png`)

| Attribute | Details |
|---|---|
| **Screen** | `Adjust Bills Receivable/Payable` (`/db3pos3/adjustbrbpbase/adjustbrbpbase`) |
| **Purpose** | Match pending customer/supplier bills against unadjusted receipts/payments (manually or via FIFO) and detect ledger vs. dues/ageing discrepancies. |
| **Workflow** | **Observed:** Filter by account (`Choose Accounts`), branch, date range, company, and narration → `Refresh` / `List Un-Adjusted Accounts Only` → select bills & receipts → `Adjust Entry` or `Adjust All(FIFO)` → `Update BR/BP`. **Unverified:** Live adjustment save (grids empty on load). |
| **Inputs** | `Choose Accounts`, `Choose Branch`, `Bill Date` / `To`, `Narration Filter As`, `Choose Company`, `Show Bills/Rec of all branches`, `Prompt for Adjustment Amount`, `Multi Select`. Actions: `Adjust Entry`, `Adjust All(FIFO)`, `Undo Adjustments`, `Update BR/BP`, `Zoom Down To Voucher`, `Zoom Down To Ledger`, `List Accounts with Diff in Ledger / Dues and Ageing`. |
| **Outputs** | Dual panes: `List of Bills` (`Bill No.`, `Day Book`, `Bill Date`, `Bill Amount`, `Pending Amount`, `Narration`, `Branch_Name`, `Company`) and `List of Receipts` (`Receipt No.`, `Day Book`, `Receipt Date`, `Receipt Amt`, `Pending Amount`, ...). Footer totals (`Total Bill Amt`, `Total Rec. Amt`, `Selected Bill Amt`, `Selected Rec. Amt`). |
| **Validations** | **Observed:** `Top 2000 records displayed` cap; `Re-Construct` and `Select All` disabled when empty. |
| **UX** | Best-in-class operational reconciliation screen: side-by-side pending bills vs. unallocated receipts, FIFO auto-match, drill-down (`Zoom Down To Voucher` / `Ledger`), and built-in integrity audit (`List Accounts with Diff in Ledger / Dues and Ageing`). |
| **BOP Comparison** | **CM-12** (Customer Receivables & Supplier Payables). Currently BOP tracks outstanding views and basic supplier payments/receipts without a dedicated dual-pane bill-by-bill FIFO reconciliation or discrepancy check. |
| **Finding** | **Critical / Important Enhancement:** Introduce bill-by-bill AR/AP matching (manual + FIFO) and a receivables/payables integrity check in `CM-12` (Scope B) so partial payments and on-account receipts never drift from invoice/GRN balances. |

### 7.4 Missing / Disabled Accounts Capabilities in `ALPD_1`
- **Observed:** `Cash/Bank Book`, `Expense Register`, standalone `Supplier Outstanding` / `Customer Outstanding`, and `Reports > FINANCIAL REPORTS` were not enabled for `ALPD_1`.
- **Comparison:** BOP `CM-12` + `CM-13` already provide dedicated `Expense Register`, `Store Cash / Payment Summary`, `Customer Receivables`, `Supplier Payables`, `Refund Register`, and `Store-wise / Consolidated P&L`.

---

## 8. Supporting Module Findings

*Setup, Reports/Queries, Order Processing, and Utilities were not inspected per user-scoped instructions.*

---

## 9. UX and Workflow Observations

1. **Form-first vs. Register-first:** Logic ERP's Inventory screens (`Issue Register`, `Receipts Register`) open directly into blank entry forms, hiding historical records behind `Retrieve...`. BOP's **register-first** pattern (list/search/filter with a "+ New" button) is cleaner for store managers and auditors.
2. **Unified Wizard Template:** Logic ERP's 4 cash/bank voucher screens share a single 2-step wizard, reducing UI inconsistency.
3. **Configuration-driven Field Control:** `Journal Voucher` dynamically disables irrelevant fields based on `Configuration` (`CREDIT NOTE`), preventing bad inputs.
4. **Reconciliation Ergonomics:** `Adjust Bills Receivable/Payable` combines dual-pane comparison, narration search, FIFO auto-allocation, and drill-down links (`Zoom Down To Voucher`) in one workspace.
5. **Clutter from Multi-Industry Bloat:** Fields like `Stylist Name`, `Appointment Id`, `Weight(Kgs)`, `Machine Name`, and `F8=Calculate Raw Material` illustrate why BOP must **not** copy Logic ERP's UI verbatim.

---

## 10. BOP Capability Comparison (Inventory & Accounts)

| Capability Area | Logic ERP (Observed in `ALPD_1`) | BOP Existing (`CM-06`–`CM-08`, `CM-12`–`CM-13`) | Assessment |
|---|---|---|---|
| **Live Stock Ledger & Valuation** | Opening stock grid only; Stock Summary/Ledger/Valuation disabled in `ALPD_1` | `CM-07` owns SKU × location × status balances, FIFO valuation, movement history | **BOP Stronger** (cleaner scope & visibility) |
| **Bulk Opening Stock Import** | `Enter From Text File` on `Enter Opening Stock` | Not in `CM-07` Scope A spec | **Logic ERP Stronger** |
| **Stock Transfers / Counts / Adjustments** | Generic `Issue Register` / `Receipts Register` | `CM-08` dedicated governed docs (Transfer Draft→Dispatch→Receive, Count, Adjust, Damage) | **BOP Stronger** (better controls & SoD) |
| **Cash/Bank Receipts & Payments** | 4 unified wizards with attachments, live balance, cheque/DD fields, `ADJUST BR/BP` | `CM-12` payment receipts, supplier payments, split tender | **Logic ERP Stronger** on attachments, bank instrument details, & bill matching |
| **Bill-by-Bill AR/AP Reconciliation** | Dedicated `Adjust Bills Receivable/Payable` with FIFO & ledger diff check | `CM-12` basic outstanding views (Scope B terms/matching pending `CJ-34`/`CJ-27`) | **Logic ERP Stronger** |
| **Expense Management & Store P&L** | Not enabled (`Expense Register` / `FINANCIAL REPORTS` absent in `ALPD_1`) | `CM-12` Expense Register (Paid/Unpaid separation) + `CM-13` Store & Consolidated P&L | **BOP Stronger** |

---

## 11. Identified Gaps

*(Detailed classification in `BOP-LOGIC-ERP-GAP-ANALYSIS.md`.)*
- **Important Enhancements:** Bill-by-bill AR/AP reconciliation with FIFO (`CM-12`), bulk opening-stock import (`CM-07`), document attachments on financial vouchers (`CM-12`), bank/cheque instrument tracking (`CM-12`), and AR/AP ledger discrepancy audit (`CM-12`).
- **UX Enhancements:** Reusable templates for recurring expenses (`CM-12`), optional courier/waybill reference on stock transfers (`CM-08`), and live party balance display during receipt/payment entry (`CM-12`).

---

## 12. Recommended Improvements (CJ-Relevant Only)

1. Add **Bill-by-Bill AR/AP Adjustment (Manual + FIFO)** and **Balance Integrity Check** to `CM-12` (Scope B once `CJ-27` / `CJ-34` close).
2. Add **Supporting Document Attachment** (UPI/bank slip/expense bill) to `CM-12` payments, receipts, and expenses.
3. Add **Bank/Cheque Instrument Fields** (Instrument No., Instrument Date, Bank Name) for non-cash modes in `CM-12`.
4. Add **Bulk Opening Stock Import (CSV/Text)** to `CM-07` for store/warehouse onboarding.
5. Add **Recurring Expense Templates** in `CM-12` and optional **Courier/Waybill Reference** on `CM-08` Stock Transfers.

---

## 13. Features Not Relevant to CJ (Explicitly Excluded)

- **Raw Material / Manufacturing:** `F8=Calculate and Retrieve Raw Material`, `Machine Name`, `Process Name`, `Select Job Order`.
- **Weight-Based & Precious Metal Tracking:** `Total Weight`, `Weight(Kgs)`, gold/silver rates, purity, HUID, bullion, old-gold exchange.
- **Full General Ledger / Statutory Tax Suite:** `Journal Voucher` `Day Book`, `GST-ISD Branch/Doc Type`, `TDS/TCS` cess/surcharge grids (outside `CM-12` operational finance scope).
- **Unrelated Vertical Fields:** `Appointment Id`, `Stylist Name`, `Expiry Date` (for non-perishable imitation jewellery).

---

## 14. Limitations and Unverified Findings

1. **Scope Limitation:** Only **Inventory** and **Accounts** were inspected per user request; Purchase, Billing, Setup, Reports/Queries, Order Processing, and Utilities were not inspected.
2. **Account Permission Limitation (`ALPD_1`):** `Reports > STOCK REPORTS` and `Reports > FINANCIAL REPORTS` had no enabled child reports; `Stock Summary`, `Stock Ledger`, `Stock Valuation`, `Cash/Bank Book`, `Expense Register`, and standalone `Outstanding` reports were unavailable in this account.
3. **Read-Only Constraint:** No transactions were saved or submitted; therefore, Step 2 grids of Cash/Bank wizards, save validations, and live stock/ledger posting effects remain **Unverified**.
4. **Empty Initial Views:** `Enter Opening Stock`, `Issue Register`, `Receipts Register`, and `Adjust Bills Receivable/Payable` loaded with empty grids (`No data to display` or `Document No. = 0`).

---

## 15. Recommended BOP Refinement Priorities

1. **Priority 1 (High Operational Value):** `CM-12` Bill-by-Bill AR/AP Adjustment (Manual + FIFO) & Balance Discrepancy Check (aligned with `CJ-27` / `CJ-34` closure).
2. **Priority 2 (Audit & Traceability):** `CM-12` Document Attachments + Cheque/Bank Instrument Fields + Live Party Balance on entry.
3. **Priority 3 (Onboarding Efficiency):** `CM-07` Bulk Opening Stock Import (CSV) for multi-store rollout.
4. **Priority 4 (Convenience):** `CM-12` Recurring Expense Templates & `CM-08` Optional Courier/Waybill Reference on Stock Transfers.
