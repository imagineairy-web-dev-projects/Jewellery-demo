# BOP — IAS Cross-Module Accounting Event Contracts

| Field | Value |
|-------|-------|
| **Document** | BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS |
| **Date** | 7 December 2026 (pre-approval correction pass) |
| **Status** | **Product Owner Approved** (7 December 2026) — binding posting contracts for AG |
| **Authority** | DEC-NEW-27; does not amend live SPECs until deltas PO-Approved |
| **Related** | [CJ-SPEC-IAS](../specs/CJ-SPEC-IAS-INTEGRATED-ACCOUNTING-SUBSYSTEM.md) · [Module deltas](./BOP-IAS-MODULE-DELTA-AMENDMENT-PROPOSALS.md) |

---

## 1. Contract principles **[Confirmed]**

| # | Principle |
|---|-----------|
| 1 | Operational document SoT remains the owning CM |
| 2 | IAS Posted journals are accounting SoT |
| 3 | One economic event → one Posted set (plus reversals) |
| 4 | Idempotency key prevents duplicates |
| 5 | Auto voucher = projection of posting; no re-key of source |
| 6 | Ops reversal → IAS reversing journal; history kept |
| 7 | External export reads IAS; never silent write-back |
| 8 | IAS does **not** invent discount/tax/cost figures — consumes completed ops snapshots |
| 9 | Ops commit and IAS post may be **sequenced**; do not claim cross-store atomicity unless production architecture supports it (see §6) |

---

## 2. Standard event envelope (business fields)

| Field | Meaning |
|-------|---------|
| `sourceModule` | e.g. CM-10 |
| `sourceDocumentId` | Stable business id |
| `eventType` | e.g. SALE-FINAL |
| `eventId` | Unique emit id (for audit) |
| `occurredAt` / `accountingDate` | Default ops completion date |
| `storeOrHo` | Location attribution where applicable |
| `partyType` / `partyId` | Customer or supplier when relevant |
| `amounts` / structured snapshot | Money and classification facts from **owning module** |
| `settlementClass` | For sales: `FULL_TENDER` / `PARTIAL` / `CREDIT_OPEN` (**CJ-27**) |
| `tenderLines[]` | Mode + amount (cash/card/UPI/bank/other) — from CM-10/CM-12 |
| `embeddedInSaleId` | Set on CM-12 receipt when money was already on SALE-FINAL |
| `reversesEventKey` | Set when compensating |
| `accountingState` | Target lifecycle hint (see §6) |

Idempotency key = `sourceModule + sourceDocumentId + eventType` unless noted.

---

## 3. Finding 1 — GRN, inventory, GRNI, invoice, payable, payment

### 3.1 Concept separation **[Confirmed]** as distinctions; recognition policy **[Open]** DEC-NEW-10

| Concept | Owner | Meaning |
|---------|-------|---------|
| Goods receipt | **CM-05** | Physical/qty acceptance document |
| Inventory recognition (qty + cost basis) | **CM-07** (from CM-05 costs) | Stock and valuation SoT |
| Goods Received Not Invoiced (GRNI) | **IAS control account (optional)** | Liability/clearing until supplier invoice recognised |
| Supplier invoice recognition | **Not a BOP CM-05 document today** | Would be a future commercial invoice doc if DEC-NEW-10 Option B |
| Supplier payable (ops) | **CM-12** | Operational obligation per OF-012a |
| Supplier payable (accounting) | **IAS** | GL control / sub-ledger |
| Supplier payment | **CM-12** → IAS Payment voucher | Settles payable / GRNI per policy |

### 3.2 DEC-NEW-10 options (do **not** close)

| Option | At Complete GRN | Later | Notes |
|--------|-----------------|-------|-------|
| **A — Direct AP (current Assumed drafting posture)** | Dr Inventory · **Cr Supplier Payables (2000)** | Payment: Dr AP · Cr Cash/Bank | Aligns OF-012a ops payable; simplest |
| **B — GRNI clearing** | Dr Inventory · **Cr GRNI (e.g. 2010)** | On supplier invoice (new doc): Dr GRNI · Cr Supplier Payables; Payment: Dr AP · Cr Cash/Bank | Better matches “received not invoiced”; needs invoice artefact |
| **C — Payment-only liability** | Inventory only / no liability at GRN | Liability at payment or invoice | **Not recommended** — breaks OF-012a |

**Drafting Assumed:** Option **A** for examples until PO/accountant decides.  
**GRNI account 2010:** Provisional in COA skeleton — used only if Option B chosen; not Confirmed.

### 3.3 E-01 — CM-05 Complete GRN

| Item | Contract |
|------|----------|
| Trigger | GRN status Complete |
| Ops | CM-07 stock+cost; CM-12 payable contribution per OF-012a (ops SoT unchanged) |
| IAS Option A **[Assumed]** | Dr Inventory · Cr Supplier Payables — Σ(per-unit receipt cost × Accepted+Damaged+Hold) |
| IAS Option B **[Open]** | Dr Inventory · Cr GRNI — same amount; AP posted later on invoice event |
| Landed cost | **[Assumed]** CJ-15 / POL-03 — figures from CM-05/CM-07 only |
| Key | `CM-05 + grnId + GRN-COMPLETE` |
| Reverse | GRN void/correct → reversing journal |

### 3.4 Relationship CM-05 ↔ CM-12 ↔ IAS

```text
CM-05 Complete GRN
   ├─▶ CM-07 inventory qty/cost (ops valuation SoT)
   ├─▶ CM-12 supplier payable ops balance (OF-012a)
   └─▶ IAS Purchase posting (Assumed A: Cr AP | Open B: Cr GRNI)
CM-12 Supplier Payment
   └─▶ IAS: Dr AP (or Dr GRNI if still open under B — policy Open) · Cr Cash/Bank
```

CM-12 does **not** own GL; IAS must remain reconcilable to CM-12 AP totals (explain GRNI timing if Option B).

### E-00 — CM-04 Purchase Order

| Item | Contract |
|------|----------|
| Trigger | PO Draft / Open / Cancel |
| IAS effect | **None** (commitment only) |

### E-05 — CM-12 Supplier Payment

| Item | Contract |
|------|----------|
| Trigger | Supplier payment recorded |
| IAS (Option A) | Dr AP · Cr Cash/Bank |
| IAS (Option B) | Dr AP (after invoice) or Dr GRNI if paying against uninvoiced receipt — **[Open]** policy |
| Key | `CM-12 + paymentId + SUP-PAY` |
| Guard | Cannot double-apply same payment id |

---

## 4. Finding 2 — Sale and receipt double-post prevention

### 4.1 Settlement classes on SALE-FINAL

| Class | When | SALE-FINAL Dr side | Later RCPT |
|-------|------|--------------------|------------|
| **FULL_TENDER** | Tender lines sum to invoice due | Dr Cash/Bank by mode (split OK); AR = 0 | **No** standalone RCPT for same tender money |
| **PARTIAL** | Some tender + remainder due | Dr Cash/Bank for tendered; Dr AR for remainder | Subsequent RCPT: Dr Cash/Bank · Cr AR **only** for later receipts |
| **CREDIT_OPEN** | No/insufficient tender creating outstanding | Dr AR for open amount (and any partial tender) | Subsequent RCPT settles AR only |
| **Credit-sale product** | Full credit-sale UX | **[Open] CJ-27** — do not invent product; if outstanding allowed under Assumed ops, treat as CREDIT_OPEN/PARTIAL | Same |

### 4.2 Multiple tender modes

SALE-FINAL may include multiple `tenderLines` (cash, card, UPI, bank, other). Each mode maps to the corresponding Cash/Bank IAS account. Revenue/tax/discount recognised **once** on SALE-FINAL.

### 4.3 Sale-embedded vs standalone receipt

| Rule ID | Rule |
|---------|------|
| **SR-01** | Money captured on Finalise Sale is posted **only** via `SALE-FINAL` tender lines |
| **SR-02** | CM-12 must mark settlement receipts with `embeddedInSaleId` when created as part of sale coordination |
| **SR-03** | `RCPT` with `embeddedInSaleId` set → IAS **skips** cash/revenue posting (audit/link only; event may still be recorded as non-posting) |
| **SR-04** | Standalone `RCPT` (no embed / subsequent collection) → Dr Cash/Bank · Cr AR only — **never** Cr Sales / Tax again |
| **SR-05** | Idempotency: same sale cannot post two FULL_TENDER cash sets |

### 4.4 E-02 — CM-10 Finalise Sale

| Item | Contract |
|------|----------|
| Trigger | Finalise Sale success (coordinated CM-07 + CM-12) |
| Credit side | Cr Sales; Cr Tax Payable; Cr Discount contra or net per POL-05 **[Assumed]** |
| Debit side | Per settlement class §4.1 |
| COGS | Dr COGS · Cr Inventory — amounts from **CM-07 only** |
| Key | `CM-10 + saleId + SALE-FINAL` |

### 4.5 E-04 — CM-12 Payment Receipt

| Item | Contract |
|------|----------|
| Trigger | Receipt recorded |
| If embedded in sale | **No** second cash/revenue journal (SR-03) |
| If subsequent / standalone | Dr Cash/Bank · Cr AR (SR-04) |
| Key | `CM-12 + receiptId + RCPT` |

---

## 5. Finding 3 — Expense recognition and settlement (OF-023)

### 5.1 Examples **[Confirmed]** align OF-023

**Example A — Paid immediately**

1. `EXP-REC` with Paid-at-create: Dr Expense · Cr Cash/Bank  
2. `EXP-PAID` → **no additional post** (or no-op if emitted)

**Example B — Recorded Unpaid**

1. `EXP-REC`: Dr Expense · Cr Expense Accrual / AP (liability)  
2. Books show expense recognised; cash not yet out

**Example C — Subsequently Paid**

1. Prior B posted  
2. `EXP-PAID`: Dr Expense Accrual/AP · Cr Cash/Bank  
3. **Must not** Dr Expense again

**Example D — Duplicate payment prevention**

- Same `EXP-PAID` key posts once  
- Second Paid transition rejected at ops (CM-12) and/or IAS idempotent no-op

**Example E — Reversal / correction**

- Correct via CM-12 expense correction rules → compensating event → IAS reversing journal of EXP-REC and/or EXP-PAID as applicable  
- Never silent edit of Posted expense journals

### 5.2 E-06 / E-07

| Event | Treatment |
|-------|-----------|
| E-06 EXP-REC | Dr Expense · Cr Accrual **or** Cr Cash if immediately Paid |
| E-07 EXP-PAID | Cash settlement of liability **only** if unpaid recognition already posted; never second expense |

Keys: `CM-12 + expenseId + EXP-REC` / `EXP-PAID`.

---

## 6. Finding 4 — Returns, discounts, taxes (payload from CM-10 + CM-07)

### 6.1 Authoritative snapshot (IAS consumes — does not recalculate)

`RETURN-COMPLETE` payload **must** carry from CM-10 completed return + original invoice snapshot + CM-07 cost outcomes:

| Field | Source |
|-------|--------|
| Original line selling prices | CM-10 invoice snapshot |
| Allocated invoice-level discount (already allocated by CM-10) | CM-10 snapshot |
| Line-level discount | CM-10 snapshot |
| Tax amounts to reverse | CM-10 snapshot / CM-16 rates as applied on original |
| Actual refund amount | CM-12 refund / CM-10 completion |
| Inspection outcome per line/unit | CM-10 (Available / Hold / Damaged) |
| Inventory restock / cost reverse values | **CM-07** |
| Partial / multi-line return identifiers | CM-10 return lines |
| Original sale id | CM-10 |

**IAS-AC:** IAS must **not** independently re-prorate invoice discounts.

### 6.2 Accounting treatment

| Element | Treatment |
|---------|-----------|
| Revenue | Dr Sales Returns (and discount/tax reversals per snapshot) — **once** |
| Cash refund | Cr Cash (refund amount) — **cash only**; **≠** second revenue cut (**CJ-36**) |
| AR adjustment | If return reduces outstanding rather than cash — Cr AR per snapshot |
| COGS / Inventory | Reverse COGS · Dr Inventory **only** when outcome **Available** (PL-030) |
| Hold | Net sales still reduced; **COGS not** Available-restock reversed; further inventory/expense path **[Open]** CJ-21 / accountant |
| Damaged | Same as Hold for COGS restock; write-off / damaged accounting **[Open]** CJ-21 / POL-08 |
| Credit Note voucher | **Not used** while CJ-27 Open |

### 6.3 Partial / multiple returns

Each completed return document = one `RETURN-COMPLETE` set keyed by return id. Multiple returns on one sale = multiple events; each uses its line snapshot; cumulative must not exceed original invoice quantities/amounts per CM-10 rules.

### 6.4 E-03 / E-08 coordination

Prefer **one coherent Posted set** for return+refund when completed together. If refund posts separately: E-08 adjusts cash only and must not re-hit Sales Returns.

---

## 7. Finding 5 — Manual journal restrictions

### 7.1 E-12 Manual Journal — not unrestricted

| Account class | Manual Journal | Requirement |
|---------------|----------------|-------------|
| P&L expense/income (non-control), equity adjustments | **Allowed** (with IAS-J / Appr) | Balanced lines; narration |
| Cash / Bank | **Restricted** | Prefer **Contra** for cash↔bank; manual cash lines require explicit reason code; SoD |
| Customer Receivables control / sub-ledger | **Restricted** | Party **required**; prefer ops receipt/refund/sale events; manual only for approved corrections |
| Supplier Payables / GRNI | **Restricted** | Party **required**; prefer GRN/payment/invoice events |
| Inventory valuation | **Forbidden** via free journal | Use CM-08/CM-07 stock events → IAS auto-post; OB cutover excepted under IAS-OB |
| Tax Payable | **Restricted** | Prefer sale/return tax lines; manual tax only with reason; **CJ-24 Open** |
| Opening Balance Equity | **IAS-OB** only in cutover | Not general journal |

Threshold amounts for Appr remain **CJ-41 Open** — do not invent numbers; demo placeholders only.

### 7.2 E-11 Contra

Cash ↔ Bank only; balanced; IAS owns document.

### 7.3 Permissions / SoD

IAS-J executor ≠ IAS-Appr for same journal when SoD requires separation (**CJ-39/42 Open**). Align CJ-C3 proposal.

---

## 8. Finding 6 — Failed posting and reconciliation

### 8.1 Accounting event states (business-visible)

| State | Meaning |
|-------|---------|
| **Pending** | Ops source committed (or event emitted); IAS posting not yet successfully Posted |
| **Posted** | Balanced journal in books; immutable except via reverse |
| **Failed** | Posting attempted and rejected/errored; visible to authorised finance users |

Draft remains for manual journals only (not auto ops events).

### 8.2 Behaviour

| Topic | Rule |
|-------|------|
| Retry | Idempotent on same key; success → Posted; repeated Fail stays Failed with last error |
| Idempotency | AE-004; never two Posted sets for one key |
| Visibility | Failed/Pending queue or register; drill to source document |
| Recovery ownership | **BR-08 / IAS operators** investigate; fix ops data if needed; retry; escalate Owner for period/policy blocks |
| Alerts | CM-15 may notify on Failed accounting events **[Scope B / optional]** — CM-15 does not post |
| Ops↔IAS reconciliation | Report of Pending/Failed counts + AR/AP/Inventory/P&L tie-outs; **IAS produces** financial reconciliation artefact |
| Atomicity | **Do not claim** single-transaction atomicity across ops DB and IAS unless production architecture explicitly supports it; require durable Pending + retry + reconciliation instead |
| Silent inconsistency | Forbidden — Failed/Pending must not be hidden |

### 8.3 Locked period / validation fails

Missing party, unbalanced lines, locked period → **Failed** (or reject before Pending); require unlock / correction.

---

## 9. Remaining event catalogue (summary)

| ID | Event | Key points |
|----|-------|------------|
| E-09 | Stock write-off/adjust | Dr Write-off · Cr Inventory **[Open]** CJ-21 |
| E-10 | CM-11 price change | None |
| E-13 | Opening Balance | IAS-OB; AE-021 gate |

---

## 10. Reconciliation expectations

| Pair | Expectation |
|------|-------------|
| CM-12 AR ↔ IAS AR control | Timing/cutover/Pending explainable |
| CM-12 AP ↔ IAS AP (+ GRNI if Option B) | Same |
| CM-07 inventory value ↔ IAS Inventory | CJ-31 Assumed |
| CM-13 ops P&L ↔ IAS accounting P&L | IAS reconciliation artefact |
| Pending/Failed events | Zero or explicitly accepted exceptions before period lock **[Assumed]** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Document | BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS — 7 Dec 2026 Draft (correction pass) |
| Readiness status | **Ready for Product Owner Review** |
| Unresolved | DEC-NEW-10 (A Assumed / B GRNI Open); CJ-21/24/27/31/36; CJ-41 thresholds; Hold/Damaged return accounting Open |
