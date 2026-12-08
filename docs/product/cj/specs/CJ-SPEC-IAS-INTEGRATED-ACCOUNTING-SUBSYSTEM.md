# CJ-SPEC-IAS — Integrated Accounting Subsystem

**Product:** BOP — Back Office Portal  
**Document type:** Named subsystem product specification (no commercial CM number)  
**Subsystem:** IAS — Integrated Accounting Subsystem  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA, CJ finance  
**Role:** Product Strategist  
**Date:** 7 December 2026 (amended 8 December 2026)  
**Status:** **Product Owner Approved** (7 December 2026) — **amendment under DEC-NEW-08a** (8 December 2026)  
**Revision note:** Initial draft under **DEC-NEW-27** / **DEC-PO-06**. Pre-approval correction pass (Findings 1–6). Spec Reviewer Pass with notes. **Product Owner Approved 7 December 2026** (explicit chat “Approved”); Antigravity may **plan and implement** Scope A IAS against this SPEC + PO-Approved amendment pack. **8 December 2026 amendment (PO-authorised DEC-NEW-08a Option A):** Cash/bank **account master catalogue** owner confirmed as **CM-16**; IAS retains balances, postings, Cash Book, Bank Book, and opening balances; commercial product requires multiple cash and bank accounts; **Scope A prototype retains pooled Cash (1000) / Bank (1010)** — catalogue not mandatory for Scope A; bank reconciliation remains **DEC-NEW-08 Open**. No Clarification Register CJ-* closures. No application code. No technical design of master↔control-account linkage.

**Purpose:** Define implementation-ready **business** requirements for a focused double-entry accounting subsystem that records the accounting consequences of BOP operational transactions — without becoming a Tally-style suite, replacing CM-12/CM-13, or inventing unresolved CJ finance policy.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Strategic Decision Record](../../../analysis/BOP-IAS-STRATEGIC-DECISION-RECORD.md) | Strategic Direction — Hybrid IAS |
| [PO Decision Register](../../../analysis/BOP-ACCOUNTING-PO-DECISIONS.md) | Settled vs Open decisions |
| [Architecture Proposal](../../../analysis/BOP-ACCOUNTING-ARCHITECTURE-PROPOSAL.md) | Product architecture reference |
| [Policy Clarification List](../../../analysis/BOP-IAS-ACCOUNTING-POLICY-CLARIFICATION-LIST.md) | Accountant validation items |
| [Governor amendment proposals](../amendments/BOP-IAS-GOVERNOR-AMENDMENT-PROPOSALS.md) | Proposed C1/C2/C3/Matrix/Blueprint deltas |
| [Module delta proposals](../amendments/BOP-IAS-MODULE-DELTA-AMENDMENT-PROPOSALS.md) | Proposed CM integration deltas |
| [Event contracts](../amendments/BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS.md) | Cross-module posting contracts |
| Blueprint / CJ-C1 / C2 / C3 / Scope Matrix / Clarification Register | Governors (live text still pre-amendment until PO Approves S1) |
| Approved CJ-SPEC-CM-05…16 | Operational SoTs; deltas proposed separately |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Settled by PO Strategic Direction / DEC-NEW-* settled set / approved adjacent contracts |
| **[Assumed]** | Safe provisional from Clarification Register Assumed or OF/PL rules — **not** final accountant confirmation |
| **[Provisional]** | Illustrative demo COA / treatment — subject to POL validation |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** |

---

## 1. Subsystem Purpose

IAS is BOP’s **focused Integrated Accounting Subsystem**. It owns the Chart of Accounts, double-entry posting engine, posted accounting vouchers/journals, General Ledger and subsidiary ledgers, accounting periods, and formal accounting statements derived from posted entries.

It answers: *Given completed retail operations in BOP, what balanced accounting books result — without re-keying sales, GRNs, payments or expenses, and without replacing operational finance or store P&L?*

**Problems it solves**

1. No authoritative double-entry trail for BOP-originated money, stock-value and P&L movements.  
2. Duplicate manual voucher entry that diverges from ops documents.  
3. Confusion between ops cash-flow, ops P&L and formal accounting statements.  
4. Uncontrolled edits to “posted” financial history.  
5. External accounting tools becoming a silent second books engine.

---

## 2. Business Objectives

1. Provide retail double-entry books for one legal entity **[Confirmed]** (DEC-NEW-23).  
2. Auto-post from approved operational events; forbid duplicate re-entry of source documents **[Confirmed]** (DEC-NEW-09).  
3. Support Sales, Purchase, Receipt, Payment, Contra and Journal vouchers **[Confirmed]**; Credit/Debit Notes **deferred** **[Confirmed]** (DEC-NEW-13).  
4. Produce Trial Balance, accounting P&L, management Balance Sheet, Cash/Bank Books, registers, outstanding reports **[Confirmed]**.  
5. Preserve CM-13 operational P&L; produce accounting P&L; **IAS owns** ops↔accounting reconciliation artefact; CM-14 presents only **[Confirmed]** (DEC-NEW-04/25).  
6. Hybrid: IAS is accounting SoT; controlled export optional; external must not silently alter IAS **[Confirmed]** (DEC-NEW-01).  
7. Opening balances and cutover must be specified so management BS reliability is gated **[Confirmed]** (DEC-NEW-06a / DEC-NEW-29).  
8. Defer manufacturing, payroll, multi-company, advanced statutory filing, and complex banking **[Confirmed]**. Bank reconciliation is **out of this draft release claim** while **DEC-NEW-08 remains Open** — planning posture **[Assumed]** Phase 2 / out-of-claim until PO decides (not silently Confirmed deferred).

---

## 3. Scope and Exclusions

### 3.1 In scope — initial IAS release **[Confirmed]**

- Chart of Accounts (retail-oriented) and control accounts  
- Double-entry engine: balance validation, unique refs, idempotency, Draft/Posted/Reversed, audit  
- Automatic postings from operational events (see §7 / event contracts)  
- Manual Journal Voucher; Contra Voucher  
- Auto accounting vouchers: Sales, Purchase, Receipt, Payment (views of postings)  
- GL; Cash/Bank/Customer/Supplier ledgers; Sales/Expense/Inventory-COGS accounting views  
- Accounting periods + lock/unlock  
- Trial Balance; accounting P&L; management Balance Sheet; GL report; Cash Book; Bank Book; Voucher/Journal registers; Customer/Supplier outstanding (accounting)  
- Opening balance / cutover journals and reliability gating for BS  
- Controlled external accounting **export** boundary (§10)  
- Permissions hooks per proposed CJ-C3 IAS family  

### 3.2 Scope B **[Scope B]**

- Fuller export/sync after **CJ-37** identifies system  
- Bank reconciliation **if** DEC-NEW-08 later Approves  
- Credit/Debit Note vouchers after **CJ-27** / purchase-return policy close  
- Bill-by-bill depth after CJ-27/34 as applicable  

### 3.3 Exclusions **[Confirmed]**

| Excluded | Note |
|----------|------|
| Operational sale/PO/GRN/payment/expense **documents & workflows** | Remain CM-04…CM-12 |
| Inventory quantity / cost **SoT** | **CM-07** (IAS posts value from events) |
| Operational P&L **formulas** | **CM-13** |
| Report presentation ownership / alternate calc | **CM-14** must not recalculate |
| Tax rate master / org / numbering ownership | **CM-16** (IAS consumes) |
| Bank/Cash Account Master **catalogue** | **CM-16** (**DEC-NEW-08a Option A Confirmed**) — IAS does **not** own the catalogue |
| Full Tally-style suite, Day Book statutory grids, TDS/GST-ISD products | Out (GAP-10 aligned) |
| Bank reconciliation | **Out of this draft release claim** — **DEC-NEW-08 Open** (PO must decide Yes / Phase 2 / Never; not Confirmed deferred) |
| Credit Note / Debit Note products | **Deferred** |
| Manufacturing / RM / WIP / production costing | Deferred |
| Payroll accounting | Out |
| Multi-company consolidation | Out |
| Precious-metal / bullion accounting | Out |
| Silent external write-back into IAS | Forbidden |

---

## 4. Ownership Boundaries

| Concern | Owner |
|---------|-------|
| Ops receipts, payments, AR/AP registers, expenses, refunds, ops cash-flow | **CM-12** |
| Ops store/consolidated P&L formulas | **CM-13** |
| Formal accounting statements from posted journals | **IAS** |
| Ops↔Accounting P&L reconciliation artefact | **IAS produces**; CM-13 formulas unchanged; **CM-14** presents |
| Party masters | **CM-09** / **CM-03** |
| Inventory qty & cost figures | **CM-07** |
| Cash/bank **balances** | **IAS** (from postings) |
| Cash/bank **account master catalogue** | **CM-16** — **[Confirmed] DEC-NEW-08a Option A** (8 Dec 2026) |
| Payment **modes** (cash/card/UPI/bank/other) | **CM-16** owns Assumed catalogue (**CFG-026**); **CM-10 / CM-12** consume — **not** bank/cash account masters |
| Commercial multi-account Cash/Bank Books & OB by master | **IAS** (references CM-16 masters) — **[Scope B]** |
| Scope A pooled Cash (1000) / Bank (1010) | **Allowed** — catalogue **not** mandatory for Scope A acceptance |

---

## 5. Chart of Accounts

### 5.1 Account types **[Confirmed]**

Assets · Liabilities · Equity · Income · Expenses · Cost of Goods Sold

### 5.2 Control accounts (illustrative skeleton) **[Provisional]** — POL-17

| Code (ex.) | Name | Type | Notes |
|------------|------|------|-------|
| 1000 | Cash on Hand | Asset | Control for cash; commercial detail per CM-16 cash masters (**Scope B**). **Scope A** may use pooled **1000** only |
| 1010 | Bank Accounts | Asset | Control for bank; commercial detail per CM-16 bank masters (**Scope B**). **Scope A** retains **pooled 1010** (no mandatory master split) |
| 1100 | Customer Receivables | Asset | Control → customer sub-ledger |
| 1200 | Inventory | Asset | Value posts from CM-05/07/08/10 events |
| 1300 | Supplier Advances | Asset | **Out of initial release** while **CJ-34 Open** |
| 2000 | Supplier Payables | Liability | Control → supplier sub-ledger |
| 2010 | Goods Received Not Invoiced (GRNI) | Liability | **[Provisional]** — used only if DEC-NEW-10 Option B; otherwise unused |
| 2100 | Tax Payable | Liability | Lines **[Assumed/Open]** per **CJ-24** / POL-04 |
| 2500 | Expense Accruals / Unpaid Expenses | Liability | Clearing for OF-023 unpaid expenses |
| 3000 | Owner Equity / Capital | Equity | Minimal **[Provisional]** POL-14 |
| 3100 | Retained Earnings | Equity | Period close |
| 3900 | Opening Balance Equity | Equity | Cutover clearing **[Confirmed]** need |
| 4000 | Sales | Income | |
| 4100 | Sales Returns | Income (contra) | Align PL-005 / CJ-36 |
| 4200 | Sales Discounts | Income (contra) | **[Assumed]** align CM-13 Net Sales — POL-05 |
| 5000 | Cost of Goods Sold | COGS | From CM-07 on sale |
| 5100 | Inventory Write-off / Adjust | Expense | **[Open]** CJ-21 / POL-08 |
| 6000–60xx | Operating Expenses | Expense | Map **CJ-33 Assumed** categories |
| 6100 | HO Expenses | Expense | Visible; allocation **CJ-32 Open** / POL-09 |

COA maintain = restricted permission (**IAS-COA**). Do not over-engineer cost centres.

### 5.3 Control vs subsidiary **[Confirmed]**

| Control | Subsidiary / detail |
|---------|---------------------|
| Customer Receivables | Customer ledger (party = CM-09) |
| Supplier Payables | Supplier ledger (party = CM-03) |
| Bank / Cash | **Scope B:** per CM-16 Bank/Cash Account Master. **Scope A:** pooled control accounts **1000** / **1010** without mandatory per-master split |
| Inventory | Accounting value only — **not** a second stock ledger |

---

## 6. Double-Entry Engine

### 6.1 Rules **[Confirmed]**

| ID | Rule |
|----|------|
| **AE-001** | Every Posted journal: Σ Debits = Σ Credits; unbalanced cannot Post |
| **AE-002** | Posted entries are immutable; corrections via Reversing journal (+ optional correcting journal) |
| **AE-003** | Unique accounting document number (series from CM-16 once delta Approves) |
| **AE-004** | Idempotency key: `sourceModule + sourceDocumentId + eventType` (+ line-set discriminator if needed); retry must not duplicate |
| **AE-005** | Traceability: source module/doc/event, accounting date, period, store/HO, actors, timestamps |
| **AE-006** | Accounting date defaults to operational completion/recognition date **[Assumed]** |
| **AE-007** | Posting requires open accounting period; locked period rejects (except authorised unlock / OB role) |
| **AE-008** | Auto-post from ops completion does not require a second accounting approval |
| **AE-009** | Manual Journal above threshold requires **IAS-Appr** before Post (**CJ-41 Open** for amount — do not invent numbers) |
| **AE-010** | System/actor audit trail retained for create, post, reverse, period lock, COA change, export |
| **AE-011** | Auto ops events use business-visible states **Pending → Posted** or **Pending → Failed** (see §6.4); do not claim cross-module atomicity unless architecture supports it |
| **AE-012** | Manual journals are **restricted** by account class (§6.5) — not free-form against inventory/control accounts |

### 6.2 Lifecycle **[Confirmed]**

| State | Applies to | Behaviour |
|-------|------------|-----------|
| Draft | Manual Journal / Contra / Opening Balance | Editable; not in TB |
| Pending | Auto ops accounting events | Ops source exists; IAS not yet Posted |
| Posted | All successful posts | In books; immutable |
| Failed | Auto ops events | Visible failure; retry idempotent; no silent hide |
| Reversed | Posted after reverse | Original retained; reverse links to original |

Auto vouchers: reach **Posted** on successful processing (may pass through Pending).

### 6.3 Opening balances & cutover **[Confirmed]** need; method **[Open]** DEC-NEW-29 / POL-13

| ID | Rule |
|----|------|
| **AE-020** | IAS must support Opening Balance journals (balanced) into Asset/Liability/Equity accounts including AR/AP control with party sub-ledger where required |
| **AE-020a** | **[Scope B]** Opening cash/bank balances must reference the applicable **CM-16 Bank/Cash Account Master**; control Cash/Bank totals must equal the sum of master opening amounts |
| **AE-020b** | **[Scope B] Migration safeguard:** When leaving a pooled Cash/Bank control posture, attribute the historical pooled control balance to a **designated** Active master (or explicit Unallocated/cutover master **[Assumed]** pattern) via balanced OB/cutover journals — **no silent split** across invented masters (**aligns CM-16 CFG-029**; does not close **DEC-NEW-29**) |
| **AE-020c** | **[Scope A]** Opening cash/bank may continue against pooled **1000** / **1010** without requiring Bank/Cash Account Master selection |
| **AE-021** | Management Balance Sheet must be labelled **unreliable / incomplete** until cutover checklist complete (opening cash/bank, AR, AP, inventory value, equity) |
| **AE-022** | Cutover checklist is a business acceptance artefact; IAS exposes status of OB completeness **[Provisional]** UX |
| **AE-023** | Opening Balance Equity (or equivalent) used as balancing account for cutover **[Provisional]** POL-14 |

### 6.4 Failed posting & reconciliation **[Confirmed]** direction

| Topic | Rule |
|-------|------|
| States | Pending / Posted / Failed for auto events |
| Retry | Idempotent on same key |
| Visibility | Failed/Pending register; drill to source doc |
| Recovery | BR-08 / IAS operators; escalate period locks |
| Alerts | Optional CM-15 notify on Failed — CM-15 does not post |
| Atomicity | **Not assumed** across ops + IAS; durable Pending + retry + reconciliation required |
| Period lock | Prefer zero Failed/Pending or explicitly accepted exceptions **[Assumed]** |

Full detail: Event Contracts §8.

### 6.5 Manual journal account restrictions **[Confirmed]** direction

| Account class | Manual Journal |
|---------------|----------------|
| General P&L / equity adjustments | Allowed (IAS-J / Appr) |
| Cash / Bank | Restricted — prefer Contra; reason code if used |
| AR / AP / GRNI controls | Restricted — party required; prefer ops events |
| Inventory | **Forbidden** (except IAS-OB cutover) — use stock events |
| Tax Payable | Restricted |
| Threshold amounts | **CJ-41 Open** |

Full detail: Event Contracts §7.

### 6.6 Purchase recognition (DEC-NEW-10) **[Open]**

| Option | At GRN Complete | Later |
|--------|-----------------|-------|
| **A Assumed** | Dr Inventory · Cr AP (2000) | Payment Dr AP · Cr Cash/Bank |
| **B Open** | Dr Inventory · Cr GRNI (2010) | Invoice: Dr GRNI · Cr AP; then payment |

Do **not** close DEC-NEW-10 without PO/accountant approval. CM-05 remains GRN SoT; CM-12 remains ops payable SoT (OF-012a); IAS posts books.

---

## 7. Vouchers

| Type | Creation | Source | Notes |
|------|----------|--------|-------|
| Sales | Auto | CM-10 Finalise Sale | No manual re-key |
| Purchase | Auto | CM-05 Complete GRN **[Assumed]** DEC-NEW-10 Option A (Option B GRNI Open) | No manual re-key of GRN |
| Receipt | Auto | Subsequent/standalone CM-12 receipt only | Sale-embedded tender posts on Sales voucher — no duplicate RCPT |
| Payment | Auto | CM-12 supplier payment / expense Paid settlement | Expense Paid clears liability — no second expense |
| Contra | Manual | IAS document | Cash ↔ Bank |
| Journal | Manual | IAS | **Restricted** account classes (§6.5) |
| Credit Note | — | — | **Deferred** |
| Debit Note | — | — | **Deferred** |

Common fields: number, date, period, store/HO, narration, source refs, lines (account, Dr/Cr, amount, party), status, actors.

---

## 8. Event Integration (summary)

Full contracts: [BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS.md](../amendments/BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS.md).

| Event | From | Accounting effect (illustrative) | Idempotency key |
|-------|------|----------------------------------|-----------------|
| PO Draft/Open | CM-04 | **None** | — |
| Complete GRN | CM-05 | **A Assumed:** Dr Inventory · Cr AP; **B Open:** Cr GRNI | `CM-05 + grnId + GRN-COMPLETE` |
| Finalise Sale | CM-10 | Cr Sales/Tax; Dr Cash/Bank and/or AR by settlement class; Dr COGS · Cr Inventory | `CM-10 + saleId + SALE-FINAL` |
| Complete Return | CM-10 (+ refund) | Snapshot-driven returns/tax/discount; cash refund ≠ second revenue cut; COGS reverse only Available | `CM-10 + returnId + RETURN-COMPLETE` |
| Payment receipt | CM-12 | Subsequent only: Dr Cash/Bank · Cr AR; embedded sale tender skipped | `CM-12 + receiptId + RCPT` |
| Supplier payment | CM-12 | Dr AP (or GRNI if B Open) · Cr Cash/Bank | `CM-12 + paymentId + SUP-PAY` |
| Expense recognise | CM-12 | Dr Expense · Cr Accrual **or** Cash (OF-023) | `CM-12 + expenseId + EXP-REC` |
| Expense Paid | CM-12 | Dr Accrual · Cr Cash — **never** second expense | `CM-12 + expenseId + EXP-PAID` |
| Stock write-off/adjust | CM-08→CM-07 | Dr Write-off · Cr Inventory **[Open]** CJ-21 | `CM-08 + docId + STOCK-{type}` |
| Transfer | CM-08 | **No P&L** (default) | — |
| Price master change | CM-11 | **None** | — |

Tax lines **[Open/Assumed]** CJ-24 / POL-04. Sale settlement classes, return payload, expense examples, GRNI options: Event Contracts §§3–6.

**Reversal:** Ops reversal → IAS reversing journal; history preserved.

---

## 9. Ledgers and Reports

### 9.1 Ledgers **[Confirmed]**

General Ledger · Cash Ledger · Bank Ledger · Customer Ledger · Supplier Ledger · Sales view · Expense view · Inventory/COGS accounting view (value posts only)

### 9.2 Statements & registers **[Confirmed]**

| Report | Rule |
|--------|------|
| Trial Balance | From Posted lines in period/range |
| Accounting P&L | From Income / COGS / Expense accounts |
| Management Balance Sheet | From A/L/E; **AE-021** reliability gate |
| GL Report | Account drill of Posted lines |
| Cash Book / Bank Book | **Scope A:** pooled Cash (**1000**) / Bank (**1010**) books. **Scope B:** filterable by CM-16 Bank/Cash Account Master; control totals must equal sum of master detail |
| Voucher / Journal Register | Accounting documents |
| Customer / Supplier Outstanding (accounting) | Sub-ledger; must be reconcilable to CM-12 ops outstanding |
| Ops↔Accounting P&L Reconciliation | **IAS produces**; side-by-side Net Sales, COGS, OpEx, GP, OP + variance notes |

Bank reconciliation screens: **not in scope** while DEC-NEW-08 Open. Bank/Cash Account Masters ≠ bank reconciliation.

### 9.3 Dual P&L **[Confirmed]**

| View | Owner |
|------|-------|
| Operational store/company P&L | CM-13 |
| Accounting P&L | IAS |
| Reconciliation | IAS |
| Presentation | CM-14 (no independent calc) |

Differences must be explainable via documented policy, timing or classification (POL list).

---

## 10. External Accounting Export Boundary (S4) **[Confirmed]** Hybrid

| ID | Rule |
|----|------|
| **EX-001** | IAS is SoT for BOP-originated accounting entries |
| **EX-002** | Controlled **export** of Posted journals / balances / party refs / document numbers supported |
| **EX-003** | Optional external identifier mapping fields for future Tally/equivalent **[Scope B / CJ-37 Open]** |
| **EX-004** | Export/synchronisation **status** and error visibility required for each export batch |
| **EX-005** | Duplicate prevention: exported batch IDs; re-export marked; must not create second IAS posting |
| **EX-006** | External systems **must not** silently modify IAS Posted entries or inject untracked BOP journals |
| **EX-007** | Full bidirectional sync productisation is **out of prototype**; design export-agnostic boundary |
| **EX-008** | Target system name remains **CJ-37 Open** — do not invent |

---

## 11. Periods, Numbering, Configuration

| Concern | Rule | Status |
|---------|------|--------|
| Accounting periods | Definable FY / periods; lock/unlock | **[Assumed]** monthly — POL-15 |
| Numbering | Distinct series for Journal, Contra, OB, Export batch | Via CM-16 delta |
| COA maintain | IAS-COA | Proposed C3 |
| Cash/bank masters | Catalogue owner **CM-16** (**DEC-NEW-08a Option A Confirmed**) | Balances always IAS; Scope B multi-account; Scope A pooled 1000/1010 allowed |
| Journal approval threshold | Demo only until CJ-41 | **[Open]** |

---

## 12. Permissions (hooks)

See governor proposal S1-e: IAS-V, IAS-J, IAS-Appr, IAS-Period, IAS-COA, IAS-Export, IAS-OB.

BR-08 retains CM-12 FinOps primary; gains IAS View / limited Journal — not automatic full COA admin.

---

## 13. Acceptance Criteria

| ID | Criterion |
|----|-----------|
| **IAS-AC-01** | Unbalanced journal cannot Post |
| **IAS-AC-02** | Posted journal cannot be edited in place; reverse creates linked reversing journal |
| **IAS-AC-03** | Same idempotency key cannot create a second Posted set |
| **IAS-AC-04** | Finalise Sale produces Sales (+ COGS) accounting effect without manual Sales voucher entry |
| **IAS-AC-05** | Complete GRN produces Purchase posting without manual voucher; treatment follows DEC-NEW-10 Assumed A or approved B |
| **IAS-AC-06** | CM-12 payment/expense/refund events post without re-key |
| **IAS-AC-06a** | Sale-embedded tender must not also post standalone `RCPT` cash/revenue for same money |
| **IAS-AC-06b** | Subsequent receipt posts Dr Cash/Bank · Cr AR only — never second Sales/Tax |
| **IAS-AC-06c** | Expense Paid after unpaid recognition clears liability without second expense (OF-023) |
| **IAS-AC-06d** | Return posting uses CM-10/CM-07 snapshot fields; IAS does not re-prorate invoice discounts |
| **IAS-AC-06e** | Manual journal cannot post free Inventory lines (except IAS-OB); AR/AP require party |
| **IAS-AC-06f** | Failed/Pending auto events are business-visible; retry is idempotent; no silent hide |
| **IAS-AC-07** | TB lists only Posted balanced activity (not Draft/Pending/Failed) |
| **IAS-AC-08** | Accounting P&L available; reconciliation artefact produced by IAS; CM-14 does not invent alternate formulas |
| **IAS-AC-09** | Management BS displays reliability warning until OB cutover complete |
| **IAS-AC-10** | Credit/Debit Note capabilities absent |
| **IAS-AC-11** | While DEC-NEW-08 remains Open, this package does not require bank reconciliation |
| **IAS-AC-11a** | Bank/Cash Account Master **catalogue** is owned by **CM-16**; IAS does not become a second master ledger (**DEC-NEW-08a Option A**) |
| **IAS-AC-11b** | **Scope A:** Cash Book / Bank Book / OB may operate on pooled **1000** / **1010** without requiring master selection |
| **IAS-AC-11c** | **Scope B:** Cash/bank postings and OB that move control Cash/Bank money reference Active CM-16 masters; Cash/Bank Books are filterable per master; control account totals equal sum of master detail |
| **IAS-AC-11d** | **Scope B migration:** Pooled historical Cash/Bank control balances are attributed via designated-master OB/cutover — no silent multi-master split (**AE-020b**) |
| **IAS-AC-12** | Export batch records status; cannot silently rewrite Posted IAS entries |
| **IAS-AC-13** | Transfers do not post revenue/COGS P&L |
| **IAS-AC-14** | Refund cash path does not second-cut revenue vs CM-13 / CJ-36 |
| **IAS-AC-15** | No precious-metal or manufacturing accounting features |
| **IAS-AC-16** | Hold/Damaged return COGS restock not applied as Available; further damaged/hold GL path remains Open where policy incomplete |

---

## 14. Open and Assumed Items (do not close here)

| ID | Item | Status |
|----|------|--------|
| DEC-NEW-08 | Bank reconciliation | **Open** |
| DEC-NEW-08a | Cash/bank master catalogue owner | **Resolved — Option A (CM-16)** (8 Dec 2026); balances remain IAS; Scope B multi-account; Scope A pooled; modes ≠ masters |
| DEC-NEW-10 | Purchase recognition: direct AP vs GRNI vs invoice | **Open** (draft Assumed Option A; Option B documented) |
| Hold/Damaged return GL beyond PL-030 | Further inventory/expense path | **Open** (CJ-21 / accountant) |
| DEC-NEW-29 | Cutover method detail | **Open** |
| CJ-15 / POL-03 | Landed cost | Assumed |
| CJ-21 / POL-08 | Damaged/write-off | Open |
| CJ-24 / POL-04 | Tax treatment | Open |
| CJ-27 / 35 | Credit sales / Credit Notes | Open — deferred product |
| CJ-31 / POL-01 | Costing method | Assumed FIFO |
| CJ-32 / POL-09 | HO allocation | Open |
| CJ-33 | Expense categories | Assumed |
| CJ-34 | Advances/terms | Open — advances out of initial release |
| CJ-36 / POL-06 | Net sales / refund | Assumed |
| CJ-37 | External system identity | Open |
| CJ-41 / 42 / 39 | Thresholds / SoD mode | Open (C3 appendix / Register) |
| POL-17 | Final COA codes/names | Provisional skeleton |

---

## 15. Non-Goals

- Recreating Tally  
- Replacing CM-12 registers or CM-13 ops P&L  
- Second inventory stock ledger  
- Payroll, manufacturing, multi-company  
- Statutory filing automation pack  

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-IAS — Integrated Accounting Subsystem; 7 Dec 2026 (PO Approved) + **8 Dec 2026 DEC-NEW-08a amendment** |
| Modules covered | IAS (named subsystem, unnumbered) |
| Documents referenced | Strategic Record; Decision Register (**DEC-NEW-08a Option A**); Architecture; Policy List; S1/S3 amendments; Event contracts; Governors; CM-05…16 (CM-16 CFG-028/029) |
| Self-review result | Base: Pass with notes (7 Dec). **08a amendment:** Initial Pass with notes → remediate → final **Pass** (see `BOP-DEC-NEW-08a-BANK-CASH-MASTER-FORMALISATION.md`) |
| Dependencies | S1/S3; CM-16 Bank/Cash Account Master catalogue (Scope B); accountant POL workshop; **DEC-NEW-08**/10/29 |
| Unresolved decisions | See §14 — **DEC-NEW-08a resolved**; DEC-NEW-08 / 10 / 29 and listed CJ-*/POL remain Open/Assumed |
| Acceptance criteria | §13 incl. **IAS-AC-11a–d** |
| Readiness status | **Product Owner Approved** (7 Dec 2026); **DEC-NEW-08a amendment pack PO Approved** 8 Dec 2026; Bank/Cash Account Master **AG Implementation Planned** (no bank recon while DEC-NEW-08 Open) |

### Notes

- Hybrid IAS Strategic Direction applied.  
- PO Approved; AG authorised to plan/implement Scope A IAS per engineering plan.  
- **DEC-NEW-08a Option A** formalised: CM-16 owns catalogue; IAS owns balances/books/OB; do **not** change Scope A pooled **1010** architecture in code under this amendment.  
- No Clarification Register CJ-* closures.  
- Technical design of master↔control-account linkage remains engineering.  

