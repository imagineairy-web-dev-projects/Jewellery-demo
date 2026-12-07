# BOP — Proposed Accounting Architecture

| Field | Value |
|-------|-------|
| **Document** | BOP-ACCOUNTING-ARCHITECTURE-PROPOSAL |
| **Date** | 7 December 2026 (revised — IAS Strategic Direction) |
| **Author role** | BOP Product Strategist / Specification Analyst |
| **Status** | **Strategic Direction aligned** — Hybrid IAS selected for SPEC planning; not product law until SPECs PO-approved |
| **Authority** | Does **not** amend governors or SPECs; does **not** assign a new CM number |
| **Strategic record** | [BOP-IAS-STRATEGIC-DECISION-RECORD.md](./BOP-IAS-STRATEGIC-DECISION-RECORD.md) |
| **Companion docs** | [Gap](./BOP-ACCOUNTING-SCOPE-GAP-ANALYSIS.md) · [Impact](./BOP-ACCOUNTING-MODULE-IMPACT-MATRIX.md) · [PO Decisions](./BOP-ACCOUNTING-PO-DECISIONS.md) · [SPEC Plan](./BOP-IAS-SPECIFICATION-DEVELOPMENT-PLAN.md) · [Policies](./BOP-IAS-ACCOUNTING-POLICY-CLARIFICATION-LIST.md) |

---

## 1. Intent

Define a **focused Integrated Accounting Subsystem (IAS)** for Calcutta Jewellers under the Product Owner’s **Hybrid** direction:

- BOP-owned double-entry engine is the **authoritative accounting source** for BOP-generated transactions.
- Optional external accounting via **controlled export** (and later sync where justified) — external systems must not silently alter BOP books or duplicate postings.
- Does **not** recreate a complete Tally-style package or statutory filing suite.
- Does **not** duplicate operational entry of sales, GRNs, payments, or expenses.
- Defers manufacturing / WIP / production costing, payroll, multi-company, etc.

This is a **product architecture** proposal (module ownership, event integration, books of account). It is not a technical design (no databases, APIs, or code).

---

## 2. Architecture principles (binding under Strategic Direction for SPEC drafting)

1. Operational transactions remain owned by existing modules (CM-04…CM-12).
2. Accounting **consumes** approved business events and generates accounting entries.
3. No duplicate independent recording of the same financial event.
4. The General Ledger becomes the authoritative source for **formal accounting statements**.
5. Accounting-derived P&L must **reconcile** with CM-13 operational P&L (not silently replace it without PO rule).
6. CM-14 remains presentation; it must not recalculate accounting figures.
7. CM-12 continues to own operational finance records and workflows.
8. Posted entries retain traceability to originating operational documents where applicable.
9. Reversals/corrections preserve history (no silent edit/delete of posted entries).
10. Permissions respect CJ-C3 SoD; extend roles only via PO-approved CJ-C3 amendment.
11. Store-wise reporting remains available (store dimension on postings where policy allows).
12. One legal entity for current Scope A assumption; no multi-company consolidation design.

---

## 3. Module ownership and subsystem boundary

### 3.1 Working label

**Integrated Accounting Subsystem (IAS)** — temporary product name.

**Catalogue stance:** Do **not** invent or approve a commercial module number in this pack (**DEC-NEW-02** still open for form only).

| Option | Status under Strategic Direction |
|--------|----------------------------------|
| **A — Future separately numbered commercial module** | **Recommended long-term** after SPEC maturity; number TBD by PO via CJ-C2 |
| **B — Named subsystem (IAS) without number** | **Acceptable interim** during SPEC drafting |
| **Fold into CM-12** | **Rejected** — CM-12 remains operational finance |
| **External-only (no IAS)** | **Rejected** — Hybrid with BOP IAS as books SoT selected |

Do not quietly expand CM-12 into a GL.

### 3.2 Ownership map (proposed)

```text
┌─────────────────────────────────────────────────────────────────┐
│                    OPERATIONAL LAYER (existing)                  │
│  CM-04 PO │ CM-05 GRN │ CM-07 Inventory │ CM-08 Stock Ops       │
│  CM-09 Customer │ CM-10 Sales │ CM-11 Pricing │ CM-12 Ops Fin   │
│  CM-13 Ops P&L │ CM-16 Config                                       │
└───────────────────────────────┬─────────────────────────────────┘
                                │ approved business events
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│              IAS — Integrated Accounting Subsystem (proposed)    │
│  COA │ Posting Engine │ Posted Journals │ Periods │ Books       │
│  Auto vouchers (views) │ Manual Journal │ Contra                  │
│  GL / Sub-ledgers │ TB │ Acct P&L │ Balance Sheet │ Cash/Bank Book│
└───────────────────────────────┬─────────────────────────────────┘
                                │ figures for presentation
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  CM-14 Reporting & Insights (presentation only; no GL calc)     │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 Responsibility split — CM-12 / CM-13 / IAS / CM-14

| Concern | Operational SoT | Accounting SoT (if IAS approved) |
|---------|-----------------|----------------------------------|
| Receipt / payment / refund / expense **workflows** | **CM-12** | IAS posts journals from CM-12 events |
| AR / AP **operational balances & registers** | **CM-12** | Customer/Supplier **control accounts** + sub-ledgers in IAS must reconcile to CM-12 |
| Ops cash-flow view | **CM-12** | Cash/Bank Books derive from posted cash/bank lines |
| Store operational P&L formulas | **CM-13** | Accounting P&L from income/expense/COGS accounts; reconcile |
| Formal TB / BS / Cash Book / Bank Book | N/A today | **IAS** |
| Report shells / dashboards | **CM-14** presents | CM-14 displays IAS outputs; does not recompute |

---

## 4. Double-entry posting model

### 4.1 Core rules

| Rule | Proposal |
|------|----------|
| Every posted journal | Sum(Debits) = Sum(Credits) |
| Unbalanced entry | Cannot post |
| Posted entry | Immutable; corrections via **reversing** journal (+ optional correcting journal) |
| Idempotency | One posting set per operational event ID + event type; retries must not duplicate |
| Unique reference | Accounting document number (CM-16 numbering series if approved) |
| Traceability | `sourceModule`, `sourceDocumentId`, `sourceEventType`, `postedAt`, `postedBy` |
| Store dimension | Store (or HO) attribution copied from source where available |
| Accounting date | Default = operational completion/recognition date; controlled backdate policy TBD by PO |
| Period | Must fall in open accounting period; locked periods reject new posts (except designated adjustment role if PO allows) |

### 4.2 Automatic vs manual

| Path | Use |
|------|-----|
| **Automatic** | Sale finalised, return refund completed, GRN completed (payable + inventory), supplier payment, customer receipt, expense recognised / paid, inventory COGS on sale, write-off/adjustment cost events |
| **Manual Journal** | Period-end adjustments, corrections, rare non-operational reallocations |
| **Contra** | Cash ↔ Bank transfers between cash/bank accounts |
| **Forbidden duplicate entry** | Manual “Sales Voucher” that re-keys a CM-10 invoice; manual “Purchase Voucher” that re-keys a completed GRN payable |

### 4.3 Reversal and audit

1. Cancel/reverse operational document in **owning module** (existing rules).
2. Owning module emits compensating event (or IAS listens to reversal state).
3. IAS posts **reversing** journal (full reverse of original lines) — original remains in history.
4. Manual journals: reverse-only; never delete.
5. Audit: who posted, who reversed, reason, timestamps, source refs.

---

## 5. Chart of Accounts (proposed retail skeleton)

**Principle:** Practical retail COA; control accounts + limited detail; not enterprise cost-centre forests.

### 5.1 Account types

Assets · Liabilities · Equity · Income · Expenses · Cost of Goods Sold

### 5.2 Recommended control accounts (illustrative — PO to confirm chart)

| Code (ex.) | Name | Type | Notes |
|------------|------|------|-------|
| 1000 | Cash on Hand | Asset | May have multiple cash accounts per store |
| 1010 | Bank Accounts | Asset | Control; bank masters as sub-accounts |
| 1100 | Customer Receivables | Asset | Control for customer sub-ledger |
| 1200 | Inventory | Asset | Tied to CM-07 valuation |
| 1300 | Supplier Advances | Asset | **Deferred** while CJ-34 Open |
| 2000 | Supplier Payables | Liability | Control for supplier sub-ledger |
| 2100 | Tax Payable | Liability | Detail gated on **CJ-24** |
| 2200 | Customer Advances | Liability | Only if credit/advance policies close |
| 3000 | Owner Equity / Capital | Equity | Minimal |
| 3100 | Retained Earnings | Equity | Period close |
| 4000 | Sales | Income | Net of discounts presentation TBD |
| 4100 | Sales Returns | Income (contra) | Align PL-005 |
| 4200 | Sales Discounts | Income (contra) | Align CM-10/11 |
| 5000 | Cost of Goods Sold | COGS | From CM-07 on sale |
| 5100 | Inventory Write-off / Adjust | Expense or COGS-adj | Align PL-024 / CJ-21 |
| 6000 | Operating Expenses | Expense | Map from CM-12 / CJ-33 categories |
| 6100 | HO Expenses | Expense | Visible; allocation per **CJ-32** |

**Expense categories (CJ-33 Assumed)** map into 6000-range sub-accounts (Rent, Salaries, Utilities, Packaging, Transport, Marketing, Maintenance, Other) — these are **not** today’s “Chart of Accounts”; today they are ops expense categories only.

### 5.3 Control vs subsidiary ledgers

| Control account | Subsidiary |
|-----------------|------------|
| Customer Receivables | Customer ledger (party = CM-09 customer) |
| Supplier Payables | Supplier ledger (party = CM-03 supplier) |
| Bank Accounts | Per bank account master |
| Cash on Hand | Per cash account / store till if used |
| Inventory | Quantity/value remains **CM-07**; IAS holds value control — not a second stock ledger |

CM-03 / CM-09 remain **party masters**. IAS must not invent parallel customer/supplier masters.

---

## 6. Ledgers — ownership and relationships

| Ledger | Proposed owner | Relationship |
|--------|----------------|--------------|
| General Ledger | IAS | All posted lines |
| Cash Ledger / Cash Book | IAS | Subset of GL cash accounts |
| Bank Ledger / Bank Book | IAS | Subset of GL bank accounts |
| Customer Ledger | IAS sub-ledger | Reconciles to CM-12 AR; party from CM-09 |
| Supplier Ledger | IAS sub-ledger | Reconciles to CM-12 AP; party from CM-03 |
| Expense Ledger | IAS view by expense accounts | Sourced from CM-12 expense events |
| Sales Ledger | IAS view / sales accounts | Sourced from CM-10 events |
| Tax Ledger | IAS (limited) | Gated by CJ-24; tax config from CM-16 |
| Inventory valuation | **CM-07** SoT | IAS posts value movements from CM-07/CM-05/CM-08/CM-10 events |

---

## 7. Voucher management (product rules)

**Design rule:** Prefer **auto-generated accounting vouchers** (views of posted journals) over separate voucher-entry UX.

| Voucher type | Business purpose | Creation | Source | Duplicate-entry rule |
|--------------|------------------|----------|--------|----------------------|
| **Sales** | Recognise revenue, tax, AR/cash, COGS | **Automatic** | CM-10 Finalise Sale | No manual re-entry |
| **Purchase** | Recognise inventory & AP (policy-dependent) | **Automatic** | CM-05 Complete GRN (recommended recognition point) | No manual re-entry of GRN |
| **Receipt** | Cash/bank in; AR↓ | **Automatic** (+ rare manual only if PO allows non-sale receipts) | CM-12 payment receipt / CM-10 tender | No re-key of counter tender |
| **Payment** | Cash/bank out; AP↓ or expense paid | **Automatic** | CM-12 supplier payment / expense Paid | No re-key |
| **Contra** | Cash ↔ Bank | **Manual** — **IAS owns** the Contra document (optional later deep-link from CM-12) | Explicit contra document | N/A |
| **Journal** | Adjustments | **Manual** | IAS | Approval recommended |
| **Credit Note** | Credit against sale / AR | **Deferred** | Would be CM-10 return credit path | Blocked while **CJ-27 Open**; today cash refund only |
| **Debit Note** | Supplier claim / AP reduction | **Deferred** | Purchase return / claim | OF-012a forbids inventing debit-note engines now |

### 7.1 Required fields (common)

Accounting document number · Accounting date · Period · Store/HO · Narration · Source refs · Line account · Debit/Credit · Amount · Party (if sub-ledger) · Created/posted by · Status (Draft/Posted/Reversed)

### 7.2 Approval (proposed — PO confirm)

| Type | Approval |
|------|----------|
| Auto vouchers from operational completion | No second accounting approval (operational approvals already applied) |
| Manual Journal above threshold | Approve before post (threshold via CM-16 / CJ-41) |
| Contra | Soft approval optional |
| Period unlock / backdated post | Elevated permission |

### 7.3 Lifecycle

Draft (manual only) → Posted → Reversed (if needed).  
Posted cannot be edited in place.  
Operational cancellation drives accounting reversal.

### 7.4 Permissions (direction only)

Extend CJ-C3 after PO approval: View books · Post auto (system) · Create/post manual journal · Approve journal · Lock/unlock period · Maintain COA (restricted). BR-08 remains ops finance executor; may gain View; not automatically full COA admin.

---

## 8. Operational event integration

For each integration: Source of truth · Trigger · Accounting treatment · Posting ownership · Reversal · Duplicate protection.

### 8.1 CM-04 Procurement

| Item | Proposal |
|------|----------|
| SoT | Purchase Order in CM-04 |
| Trigger | PO Open / Draft |
| Accounting | **No recognition** (commitment only) — aligns PO-003 |
| Phase | Phase 1: no PO accrual journals unless PO later demands commitment accounting |

### 8.2 CM-05 GRN

| Item | Proposal |
|------|----------|
| SoT | Completed GRN + receipt costs |
| Trigger | Complete GRN |
| Treatment (recommended default) | Dr Inventory (and/or clearing) · Cr Supplier Payables — amount per OF-012a basis |
| Ownership | Event from CM-05; payable ops record remains CM-12; IAS posts |
| Reversal | GRN reversal/correction per CM-05 rules → reversing journal |
| Duplicate | `GRN-COMPLETE:{id}` |
| **Open policy** | Exact clearing vs direct Inventory; damaged/hold value — align CJ-15, CJ-21 |

### 8.3 CM-07 Inventory

| Item | Proposal |
|------|----------|
| SoT | Cost basis / valuation / COGS amounts |
| Trigger | Cost-affecting stock events (sale COGS, restock reverse, etc.) |
| Treatment | Inventory ↔ COGS (and write-off accounts) |
| Ownership | CM-07 owns quantities & cost figures; IAS owns GL value postings |
| **Open policy** | CJ-31 FIFO Assumed |

### 8.4 CM-08 Stock Operations

| Item | Proposal |
|------|----------|
| Transfers | **No** P&L / no revenue; optional store-dimension reclass only if multi-location inventory value tracking requires it — default **no P&L post** |
| Adjustments / write-offs | Dr Write-off / Cr Inventory (or per CJ-21) when cost leaves sellable stock |
| Duplicate | `STOCK-EVENT:{id}:{type}` |

### 8.5 CM-09 Customer Management

| Item | Proposal |
|------|----------|
| SoT | Customer master |
| Accounting | Party dimension for receivables sub-ledger; outstanding display remains CM-12 for ops UX |
| No | IAS must not invent customer balances independent of postings |

### 8.6 CM-10 Sales & Billing

| Item | Proposal |
|------|----------|
| Trigger | Finalise Sale |
| Treatment (illustrative — tax detail gated CJ-24) | Dr Cash/Bank/AR · Cr Sales · Cr Tax Payable; Dr COGS · Cr Inventory |
| Returns | Complete Return: Dr Sales Returns · Cr Cash/AR; COGS reverse only on Available restock (PL-030) |
| Refund | Cash refund is CM-12 cash event — may combine with return journal or post linked receipt reverse |
| Duplicate | `SALE-FINAL:{id}` / `RETURN-COMPLETE:{id}` |
| Discounts | Reduce net sales / discount contra — from invoice facts; CM-11 changes do **not** post historically |

### 8.7 CM-11 Pricing & Discounts

| Item | Proposal |
|------|----------|
| Trigger | Price/discount master change |
| Accounting | **None** at change time (future invoices only) |

### 8.8 CM-12 Operational Finance

| Event | Treatment |
|-------|-----------|
| Payment receipt (non-embedded) | Dr Cash/Bank · Cr AR (or Income only if PO allows non-AR receipts — default AR/settlement) |
| Supplier payment | Dr AP · Cr Cash/Bank |
| Expense create | Dr Expense · Cr AP/Accrual or Cr Cash if immediately Paid — **must match OF-023 recognition rules** |
| Expense Paid | If recognition already posted: Dr Accrual/AP · Cr Cash (**once**) |
| Refund | Dr AR or Sales-return clearing · Cr Cash — **must not** double-cut revenue vs CM-13 |

CM-12 registers remain the **operational** UI. IAS does not replace Payment Register / Expense Register.

### 8.9 CM-13 Store Performance & P&L

| Item | Proposal |
|------|----------|
| Role | Continues to own **operational** P&L formulas for store management |
| IAS | Owns **accounting** P&L from posted income/expense/COGS |
| Reconciliation | **IAS produces** the period reconciliation artefact (ops vs accounting lines + variance notes); CM-13 formulas unchanged; CM-14 may present the artefact only |
| Forbidden | CM-13 must not post GL; IAS must not redefine CM-13 formulas |

### 8.10 CM-14 Reporting & Insights

| Item | Proposal |
|------|----------|
| Role | Present IAS reports (TB, BS, Cash Book, etc.) and existing ops reports |
| Forbidden | Independent recalculation of GL balances or alternate accounting P&L |

### 8.11 CM-16 Administration & Configuration

| Item | Proposal |
|------|----------|
| Extend (if PO approves) | COA maintenance permissions, accounting period calendar, voucher numbering series, period lock controls, journal approval thresholds |
| Retain | Tax config, payment modes, costing-method **label**, ops thresholds |
| Forbidden today | CFG-021 full GL invention — requires amendment if IAS proceeds |

---

## 9. Financial statements and reports

| Report | Derives from | Notes |
|--------|--------------|-------|
| Trial Balance | Posted GL | IAS |
| Accounting P&L | Income / COGS / Expense accounts | Reconcile to CM-13 |
| Management Balance Sheet | Assets / Liabilities / Equity | IAS — **not reliable** until opening balances & required A/L/E (POL-13 / DEC-NEW-06a) |
| General Ledger report | Posted lines by account | IAS |
| Cash Book | Cash accounts | IAS |
| Bank Book | Bank accounts | IAS |
| Customer Outstanding (accounting) | Sub-ledger | Must reconcile to CM-12 AR view |
| Supplier Outstanding (accounting) | Sub-ledger | Must reconcile to CM-12 AP view |
| Voucher / Journal Register | Accounting documents | IAS |
| Ops ↔ Accounting P&L reconciliation | Side-by-side Net Sales, COGS, OpEx, GP, OP + variance notes | **IAS produces** reconciliation figures; **CM-13** remains ops formula SoT; **CM-14** presents only |
| Ops cash-flow view | **Remain CM-12** | Operational, not bank recon |
| Store / consolidated ops P&L | **Remain CM-13** | Operational management view |
| Expense / profitability shells | **CM-14** presentation | Consume CM-12/13/IAS as labelled |

**Bank reconciliation:** Proposed capability only — **not** assumed approved (**DEC-NEW-08**).

**Balance Sheet framing:** Phase 1 Balance Sheet is proposed as an **internal / management book of account** derived from posted IAS entries. It is **not** a statutory filing / audited financial-statement pack (those remain Out / Deferred unless PO later expands scope — **DEC-NEW-06a**).

---

## 10. Cash and bank management

**Master vs balance SoT (F-02 fix):**

| Concern | Proposed owner |
|---------|----------------|
| Cash account / bank account **master catalogue** (name, store link, active flag) | **CM-16** configuration (or IAS admin screens under CM-16 permissions) — single catalogue |
| Cash/bank **balances** | **IAS only**, from posted lines |
| Payment **modes** (cash/card/UPI/bank/other) | **Remain CM-16 CFG-026 / CM-12 tender use** — modes are not bank account masters |

| Capability | Phase recommendation | Rationale |
|------------|----------------------|-----------|
| Multiple cash accounts | Phase 1 | Needed for Cash Book realism across stores |
| Bank account master | Phase 1 | Needed for Bank Book; owned as catalogue above |
| Cash/bank balances from postings | Phase 1 | GL-derived in IAS |
| Contra vouchers | Phase 1 | Standard retail; IAS-owned document |
| Cash Book / Bank Book | Phase 1 | Core ask |
| Bank reconciliation | Phase 2 / explicit PO (**DEC-NEW-08**) | Currently Forbidden; process-heavy; not required to prove double-entry value |

---

## 11. Transaction integrity checklist

| Control | Requirement |
|---------|-------------|
| Single economic event | One operational document → one posting set (plus reversals) |
| Cross-module atomicity | Where CM-10 already requires coordinated stock+settlement, accounting post is part of same completion contract or immediately chained with compensating reverse on failure |
| No shadow ledgers | CM-14/15/09/03 must not store independent GL balances |
| Reconciliation | CM-12 AR/AP totals ↔ IAS control accounts; CM-07 inventory value ↔ Inventory control (policy tolerances TBD) |
| Period lock | Prevents back-door edits after close |

---

## 12. Phase classification (aligned to PO direction)

### Initial IAS release (planning scope — DEC-NEW-06)

- COA (retail skeleton)
- Double-entry engine + audit + reversals + periods
- Auto-posting from CM-10/12/05/07/08 events
- Manual Journal + Contra
- GL + customer/supplier/cash/bank ledgers; sales/expense views
- TB, accounting P&L, **management** Balance Sheet (reliability gated on opening balances — DEC-NEW-06a / POL-13)
- Cash Book, Bank Book, voucher/journal registers, outstanding reports
- Basic cash/bank masters (owner DEC-NEW-08a)
- CM-13 reconciliation artefact (IAS produces)
- CM-14 presentation hooks
- Controlled **external accounting export** boundary (not full sync in prototype)
- CJ-C3 / CM-16 permission & config extensions (via SPEC programme)

### Explicitly deferred (DEC-NEW-07)

Manufacturing / RM / WIP / production costing · Payroll · Multi-company consolidation · Advanced statutory filing · Complex banking integrations · Advanced financial instruments · Advanced cost centres / budgeting · Credit/Debit Note products (until policies) · Supplier advances (CJ-34) while Open.

### Not silently decided

| Item | Register |
|------|----------|
| Bank reconciliation | **DEC-NEW-08** |
| Target external system name | **CJ-37** remains Open |

---

## 12a. External accounting integration boundary (Hybrid)

| Concern | Direction |
|---------|-----------|
| SoT for BOP-originated books | **IAS** |
| Export | Controlled extract of posted journals / balances / party refs |
| External identifiers | Optional mapping fields for future Tally/equivalent |
| Sync status | Track export/sync state; errors visible |
| Duplicate prevention | External must not create second BOP posting set |
| Write-back | **Forbidden** to silently modify IAS posted entries |
| Prototype depth | Export boundary in SPEC; **not** full integration build |

---

## 13. Conflicts with current approved law (amend deliberately)

This architecture **still conflicts** with current Approved Out/Forbidden language until S1/S3 SPECs are PO-approved:

- Blueprint §3.2 / M12; CJ-C1 §6.2 / §8; Scope Matrix full GL Out
- CM-12/13/14 Forbidden COA/journal lists; CM-16 CFG-021; CJ-C3 GL exclusion
- Logic ERP GAP-10 (avoid importing **full** statutory journal suite — still valid as non-goal)

**Path:** Strategic Direction → SPEC drafting (**DEC-NEW-27**) → Spec Reviewer → **per-artefact PO Approve** → then implementation planning.  
**CJ-37:** Not closed; Hybrid export/sync reshapes intent only.

---

## 14. Ready state

| Question | Answer |
|----------|--------|
| Architecture coherent with Strategic Direction? | **Yes** |
| Compatible with current SPECs without amendment? | **No** |
| Ready for Antigravity implementation? | **No** |
| Ready for PO review of planning pack? | **Yes** |
| Ready to draft SPECs? | After **DEC-NEW-27** |
