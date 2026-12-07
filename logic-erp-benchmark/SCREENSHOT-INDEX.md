# Screenshot Index — Logic Business-Ultimate ERP Reference Study

**Target Environment:** `https://b.logicerpcloud.com/db3pos3/` (`AAURIKAA LIFESTYLES PVT LTD | 2026-2027`, user `ALPD_1`)  
**Scope Inspected:** Inventory (`02-inventory/`) and Accounts (`04-accounts/`) — Read-Only Mode  
**Total Screenshots Captured:** 11  

---

## Inventory (`screenshots/02-inventory/`)

| Filename | Module | Screen Name | What It Demonstrates | Limitations / Redactions |
|---|---|---|---|---|
| `screenshots/02-inventory/inventory-submenu.png` | Inventory | Main Dashboard / Inventory Submenu | Visible `MAIN MENU > Inventory` and `MY MENU > INVENTORY` items (`Enter Opening Stock`, `Issue Register`, `Receipts Register`) and empty `STOCK REPORTS` node for user `ALPD_1`. | `Reports > STOCK REPORTS` has no child items enabled for this account; company/user header visible, no customer/financial secrets exposed. |
| `screenshots/02-inventory/enter-opening-stock.png` | Inventory | Enter Opening Stock | Editable Wijmo grid for opening stock entry (`SNO.`, `ITEM NAME`, `PACK / SIZE`, `COMPANY NAME`, `LOT NUMBER`, `GODOWN NAME`, `TOTAL QTY`, `RATE IN`, `BASIC RATE`, `SALE RATE`, `PURCHASE RATE`, `MRP`, `EXPIRY DATE`), `CL-OP` mode, `Enter From Text File` bulk import, and footer totals. | Empty grid (1 blank row); save/validation behavior unverified in read-only mode. |
| `screenshots/02-inventory/issue-register.png` | Inventory | Issue Register | Stock issue entry screen (`Issued To`, `Party Name`, `Issue Date`, `Issue Time`, `Document No.`, `Issue Nature`, `Tax Region`), `Retrieve...` button for loading saved records, `F8=Calculate and Retrieve Raw Material`, and `Configuration...` / `Remarks...` / `Item Details`. | Blank new-entry state (`Document No. = 0`); saved records not opened; save/posting behavior unverified. |
| `screenshots/02-inventory/receipts-register.png` | Inventory | Receipts Register (`Receipts Register New`) | Inward stock receipt entry screen (`Received From`, `Party Name`, `Document No.`, `Receipt Date`, `Receipt Nature`), `Item Details`, `Retrieve...`, and footer totals (`Total Units`, `Total Amount`). | Blank new-entry state (`Document No. = 0`); saved records not opened; save/posting behavior unverified. |

---

## Accounts (`screenshots/04-accounts/`)

| Filename | Module | Screen Name | What It Demonstrates | Limitations / Redactions |
|---|---|---|---|---|
| `screenshots/04-accounts/accounts-submenu.png` | Accounts | Accounts Submenu & Reports Check | `MAIN MENU > Accounts > A/C Vouchers` (`Cash Receipts`, `Cash Payments`, `Bank Receipts`, `Bank Payments`, `Journal Voucher`, `Adjust Bills Receivable/Payable`) and `MY MENU > ACCOUNTS`. | `Reports > FINANCIAL REPORTS` has no child items enabled for user `ALPD_1`. |
| `screenshots/04-accounts/cash-receipts.png` | Accounts | Cash Receipts | 2-step voucher wizard (`< Back`, `Next >`, `Finish`) with `Configuration` (`CASH RECIPET`), `Bank/Cash A/c` (`CASH IN HAND`), auto-numbered `CR-2026-12-07-1`, `Discount A/c`, `Bank Charges A/c`, `TDS Receivable A/c`, `Narration`, `Remarks-1/2`, and `Attach Documents`. | Blank Step 1 wizard; Step 2 line-item grid and save behavior unverified without submitting. |
| `screenshots/04-accounts/cash-payments.png` | Accounts | Cash Payments | 2-step voucher wizard with `Configuration` (`CASH PAYMENTS`), `Bank/Cash A/c` (`CASH IN HAND`), auto-numbered `PY-2026-12-07-1`, `Discount A/c`, `Bank Charges A/c`, `TDS Receivable A/c`, and `Attach Documents`. | Blank Step 1 wizard; Step 2 line-item grid and save behavior unverified without submitting. |
| `screenshots/04-accounts/bank-receipts.png` | Accounts | Bank Receipts | 2-step voucher wizard with `Configuration` (`BANK RECEIPTS`), `Bank/Cash A/c` (`BANK A/C`), auto-numbered `BR-2026-12-07-1`, and shared voucher header/attachment controls. | Blank Step 1 wizard; Step 2 cheque/DD instrument grid (`DD/CHEQUE`, `DD/CHQ/RECEIPT NO.`, `DD/CHQ DATE`) inspected via DOM only, save unverified. |
| `screenshots/04-accounts/bank-payments.png` | Accounts | Bank Payments | 2-step voucher wizard with `Configuration` (`BANK PAYMENTS`), `Bank/Cash A/c` (`BANK A/C`), auto-numbered `BP-2026-12-07-1`, and shared voucher header/attachment controls. | Blank Step 1 wizard; Step 2 cheque/DD grid and save behavior unverified. |
| `screenshots/04-accounts/journal-voucher.png` | Accounts | Journal Voucher (`Journal Voucher New`) | Single-screen voucher form (`CREDIT NOTE` default configuration), `Day Book`, `Voucher Date & No.`, `Doc. Number`, `Party Name`, `Bill No.`, `G.R. Number`, `Place Of Supply`, `GSTR`, `Template`, `Account Details`, `Modify`/`Delete`/`Save As`. | Blank new voucher (`Doc. Number = 0`); several fields disabled by `CREDIT NOTE` configuration; save/posting behavior unverified. |
| `screenshots/04-accounts/adjust-bills-brbp.png` | Accounts | Adjust Bills Receivable/Payable | Dual-pane bill-by-bill reconciliation screen (`List of Bills` vs `List of Receipts`), account/branch/date/narration filters, `Adjust Entry`, `Adjust All(FIFO)`, `Undo Adjustments`, `Update BR/BP`, `Zoom Down To Voucher`, `Zoom Down To Ledger`, and `List Accounts with Diff in Ledger / Dues and Ageing`. | Initial load shows `"No data to display"` in both grids; live reconciliation behavior unverified without modifying records. |
