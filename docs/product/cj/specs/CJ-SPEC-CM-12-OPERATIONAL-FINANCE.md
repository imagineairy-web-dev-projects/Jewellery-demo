# CJ-SPEC-CM-12 — Operational Finance

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-12 — Operational Finance  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Final pre-PO clarification (5 December 2026): (1) GRN→payable multiplies **per-unit** receipt cost × (Accepted+Damaged+Hold) — not an already-extended line total; numerical example under **OF-012a**; (2) **Unpaid→Paid** expense transition posts cash-out **once**, records mode/date/actor/audit, does **not** re-recognise expense. Spec Reviewer re-review **Pass with notes**; cosmetic Minors closed. Prior expense≠cash and GRN→payable refinements retained. **Product Owner Approved 5 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; refinements closed). CM-12 implementation authorised (Implementation Planned). **Approved CM-01–CM-11 bodies and CJ-C\* governors were not amended.** No application code.

**Purpose:** Define implementation-ready business requirements for **operational money movement and obligations** — payment receipts, customer receivables, supplier payables and payments, cash refunds, expenses, and operational cash-flow views — without becoming a general-ledger suite, owning inventory cost/valuation, or owning store P&L formulas.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M12 Operational Finance; M10 Refund Details ownership map; Scenario D payment; Scenario F refund) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** money ops (**§3.1**); operational finance distinctions (**§8**); transaction integrity (**§9**) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-12 module definition; concept ownership; boundaries vs CM-10 / CM-05 / CM-07 / CM-09 / CM-13 |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-12 matrix; BR-08 primary; refund SoD-03 / SoD-03a; expense / supplier-payment Appr) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-12 Required A/B |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | **Open:** CJ-27, CJ-32, CJ-34, CJ-35, CJ-37 · **Assumed:** CJ-33, CJ-36 · **Also Open (CJ-C3 appendix / programme):** CJ-39, CJ-41, CJ-42 |
| [CJ-SPEC-CM-10](./CJ-SPEC-CM-10-SALES-AND-BILLING.md) | Triggers tender / AR / cash refund; §11.6 coordination; §13.1 Assumed payload minimums; Refund Details = CM-12 |
| [CJ-SPEC-CM-09](./CJ-SPEC-CM-09-CUSTOMER-MANAGEMENT.md) | Outstanding visibility from CM-12 only (or explicit unavailable) |
| [CJ-SPEC-CM-03](./CJ-SPEC-CM-03-SUPPLIER-MANAGEMENT.md) | Supplier payable visibility from CM-12 only (or explicit unavailable) |
| [CJ-SPEC-CM-05](./CJ-SPEC-CM-05-GOODS-RECEIPT.md) | May contribute supplier payable obligation; does not own payables ledger |
| [CJ-SPEC-CM-07](./CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md) | Owns inventory cost basis / valuation — CM-12 read-only context only |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | Store / organisation context for receipts, expenses, cash summary |
| [CJ-SPEC-CM-11](./CJ-SPEC-CM-11-PRICING-AND-DISCOUNTS.md) | No settlement ownership — boundary only |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows or Blueprint/C2 contracts — **not** final CJ policy |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-12 is the **operational finance authority** for money collected, paid, owed, refunded and expensed in day-to-day trade. It owns payment receipts, customer receivables, supplier payables and supplier payments, refunds, expenses, and an operational cash-flow view — then **exposes** balances and movement facts to CM-03 / CM-09 panels, CM-10 settlement coordination, and later CM-13 expense / cash inputs.

It answers: *What money moved, what is still owed by customers or to suppliers, what was refunded or expensed, and how do those concepts stay distinct from inventory cost and store profit — without inventing a GL, credit-sale law, or a second P&L engine?*

**Operational problems it solves**

1. Sales keeping a shadow cash / AR / refund ledger.  
2. Treating a **cash refund** as a second cut to revenue (after the sales return).  
3. Confusing **payment receipt** with profit, or **expense** with inventory cost / COGS.  
4. Customer or supplier masters inventing outstanding balances that diverge from finance truth.  
5. Collapsing receivables, payables, refunds, expenses and P&L into one undifferentiated “accounts” screen.  
6. Building a full general ledger or bank-reconciliation suite inside the ops ERP.  
7. Inventing credit-note / credit-sale / credit-limit enforcement while clarifications remain Open.

---

## 2. Business Objectives

1. Provide Blueprint **M12** surfaces: Financial Overview, Payment Register, Customer Receivables, Supplier Payables, Expense Register / Add Expense, Store Cash / Payment Summary, Refund Register, Financial Transaction Details — plus Blueprint M10 **Refund Details** ownership (**CM-10 triggers / deep-links only**).  
2. Own CJ-C1 §8 concepts assigned to CM-12: payment receipt, supplier payment, customer receivable, supplier payable, refund, expense, operational cash-flow view (**[Confirmed]**).  
3. Honour **CM-10** handoffs: receive tender / AR / cash-refund triggers; participate in **coordinated Finalise Sale / Complete Return** (**CJ-SPEC-CM-10 §11.6**); do **not** invent credit-note product while **CJ-27 Open**.  
4. Provide **sole source of truth** outstanding balances for **CM-09** (customer) and **CM-03** (supplier) visibility panels.  
5. Accept **supplier payable obligation contribution** from **CM-05** Completed GRNs as configured — without CM-05 owning a payables ledger.  
6. **Read** inventory cost from **CM-07** for context only; never own valuation or COGS (**[Confirmed]** CJ-C1 §8 / CJ-C2).  
7. Feed expense and cash-movement facts to **CM-13** without owning P&L formulas (**[Confirmed]**).  
8. Honour CJ-C3: **BR-08** FinOps primary; refund **execution** separable from independent refund **Appr** (**SoD-03**); refunds are cash only and ≠ second revenue cut (**SoD-03a** / **CJ-36 Assumed**).  
9. Exclude full GL, bank reconciliation suite, payroll, old-gold tender settlement, and precious-jewellery tax specials.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]** / Assumed rows noted

- **Payment receipts** against sales (and against customer outstanding where underpayment creates AR view) — modes: cash, card, UPI, bank, other **configured** modes; **split payments** supported (**[Confirmed]** Blueprint M12)  
- **Payment Register** and payment / financial transaction details  
- **Customer receivables** operational outstanding **view** (and updates driven by sale settlement / later receipts) — **no** inventable credit-account / instalment / credit-note product while **CJ-27 Open**  
- **Supplier payables** operational outstanding **view** fed by configured GRN / purchase obligation contribution (**[Assumed]** basic; **CJ-34 Open** for terms/advances)  
- **Supplier payments** reducing payables (basic Scope A)  
- **Cash refunds** linked to sales returns (and over-payment where demonstrated) — **cash movement only**; **Refund Register** + **Refund Details** owned here  
- **Expense register** — store-level and head-office expenses; categories per **CJ-33 Assumed**  
- **Store cash / payment summary** and **Financial Overview** (ops cash movement — **not** bank reconciliation)  
- Soft / simulate Appr for above-threshold refund, above-threshold expense, exceptional financial correction (**CJ-41 Open** for numbers; **CJ-39 / CJ-42 Open** for SoD mode)  
- Coordinated settlement with CM-10 Finalise / Complete Return (**no partial outcomes**; idempotent retry)

### 3.2 In scope — Scope B **[Scope B]**

- Confirmed credit / partial-payment / credit-note settlement UX after **CJ-27** closes (with CM-10)  
- Confirmed customer credit-limit enforcement after **CJ-35** closes  
- Confirmed supplier payment terms, advances, and matching discipline after **CJ-34** closes  
- Confirmed HO expense **allocation** method after **CJ-32** closes (CM-13 consumes; CM-12 records attribution)  
- Fuller receivable/payable correction procedures and Z\* financial packs  
- External accounting feed after **CJ-37** closes  
- Confirmed SoD mode and production refund/expense thresholds after **CJ-39** / **CJ-41** / **CJ-42**

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Sales invoice / cart / estimate / hold / sales-return **documents** | **CM-10** (CM-12 receives settlement triggers) |
| Customer / supplier **master** identity | **CM-09** / **CM-03** (CM-12 owns balances; masters display) |
| Inventory balances / cost basis / valuation / COGS | **CM-07** (receipt costs **CM-05**; CM-12 read-only context only) |
| Selling-price / discount **policy** | **CM-11** |
| Net sales / P&L **formulas** and profitability ownership | **CM-13** (reads CM-12 expenses / cash facts as inputs — does not redefine §8) |
| Tax **rate master** / numbering / SoD mode config ownership | **CM-16** (CM-12 may consume hooks) |
| Full general ledger / chart of accounts / journal suite | **Forbidden** (Blueprint M12; CJ-C2) |
| Bank reconciliation suite | **Forbidden** (ops cash view ≠ bank recon) |
| Payroll | **Out** |
| **Credit-note / store-credit / credit-sale settlement product** while **CJ-27 Open** | **Forbidden** to invent |
| **Sale-blocking credit limits** while **CJ-35 Open** | **Forbidden** (Assumed: outstanding view only) |
| Inventing supplier **advance / terms engines** as closed law while **CJ-34 Open** | **Forbidden** (basic payables/payments Assumed) |
| Old-gold / scrap exchange as tender or settlement | **Forbidden** |
| Shadow sale, stock or P&L ledger inside CM-12 | **Forbidden** |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-12

| Record | Description |
|--------|-------------|
| **Payment receipt** | Money received against a sale and/or customer outstanding (mode, amount, references, who/when, store/counter) |
| **Supplier payment** | Money paid to a supplier against payable (and later advances when **CJ-34** closes) |
| **Customer receivable** | Operational outstanding customer balance (sole SoT for CM-09 panel) |
| **Supplier payable** | Operational outstanding supplier balance (sole SoT for CM-03 panel) |
| **Refund** | Cash returned to a customer from return or over-payment — cash movement record; Refund Details / Refund Register |
| **Expense** | Operating-cost **recognition** against store or head office (not COGS; not automatically a cash movement) |
| **Expense payment fields (Scope A)** | When status = **Paid**: payment mode + payment date on the **same expense record** (cash-out fact) — **not** a separate expense-payment document / AP engine |
| **Ops cash-flow view** | Period aggregation of **cash movements** (receipts, supplier payments, refunds, **Paid** expense cash-outs) — management view, not bank recon; **Unpaid** expenses excluded |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Organisation / store / counter context | **CM-01** |
| Completed sale / return documents; tender capture UX shell | **CM-10** (triggers CM-12) |
| Customer identity / walk-in marker | **CM-09** |
| Supplier identity | **CM-03** |
| GRN / receipt cost facts contributing payable obligation | **CM-05** (obligation **as configured**; no CM-05 ledger) |
| Inventory cost / valuation | **CM-07** (read-only context) |
| Tax collected amounts on sale (for “tax ≠ revenue” discipline) | **CM-10** / **CM-16** (**[Assumed]** where CM-16 SPEC absent) |
| Expense allocation **method** into store P&L | **CM-13** / **CJ-32 Open** — CM-12 records store vs HO attribution |
| Threshold / SoD mode hooks | **CM-16** (**[Assumed]**) |

### 4.3 Posts / exposes (outcomes others consume)

| Outcome | Consumer |
|---------|----------|
| Payment receipt / AR outstanding | **CM-10** Finalise coordination; **CM-09** outstanding panel |
| Cash refund | **CM-10** Complete Return coordination; Refund Details; **CM-09** refund visibility |
| Supplier payable / payment | **CM-03** outstanding / history panels; later CM-14 |
| Expenses (store / HO) | **CM-13** operating-expense inputs |
| Ops cash movement facts | **CM-14** may display; **CM-13** must not treat refund as second revenue cut |

### 4.4 Concept ownership — CJ-C1 §8 discipline **[Confirmed]**

| Concept | CM-12 | Must not confuse with |
|---------|-------|------------------------|
| Payment receipt | Owns | Profit / net sales |
| Customer receivable | Owns | Credit-note product (Open) / credit-limit enforcement (Open) |
| Supplier payable / payment | Owns | Inventory cost |
| Refund | Owns (cash) | Second revenue reduction |
| Expense | Owns | COGS / inventory cost |
| Ops cash-flow view | Owns | Bank reconciliation / GL |
| Inventory cost | **Read-only** | — owned by CM-07 |
| Net sales / P&L | **Does not own** | — owned by CM-13 |

### 4.5 Config vs core (CJ-C1 §3.2) **[Confirmed]** / Open items noted

| Concern | Class |
|---------|-------|
| Distinct cash vs revenue vs cost vs expense concepts | **Core** |
| Payment receipt on Finalise; cash refund on Complete Return | **Core** (coordination with CM-10) |
| Refund ≠ second revenue cut | **Assumed** (**CJ-36**) / **Confirmed** CJ-C1 §8 / SoD-03a |
| Outstanding customer/supplier views | **Core** visibility |
| Credit / partial-pay / credit-note UX | **Open** (**CJ-27**) |
| Customer credit-limit enforcement | **Open** (**CJ-35**) — Assumed view only |
| Supplier terms / advances | **Open** (**CJ-34**) — basic Assumed |
| Expense categories | **Assumed** (**CJ-33**) |
| HO expense allocation method | **Open** (**CJ-32**) |
| Refund / expense threshold numbers | **CJ Config / Open** (**CJ-41**) |
| SoD mode | **Open** (**CJ-39**, **CJ-42**) |
| External accounting feed | **Open** (**CJ-37**) |

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Financial Overview** | Required | Ops summary of receipts, refunds, expenses, outstanding highlights — not P&L |
| **Payment Register** | Required | List/search payment receipts; open details |
| **Customer Receivables** | Required (basic) | Outstanding view by customer; links to sale/receipt; **no** credit-account product while CJ-27 Open |
| **Supplier Payables** | Required (basic) | Outstanding view by supplier; obligation from configured GRN contribution |
| **Supplier Payments** | Required (basic) | Record payment reducing payable |
| **Expense Register / Add Expense** | Required | Store and HO expense recognition; payment status Unpaid/Paid; categories (**CJ-33 Assumed**); no expense-AP engine |
| **Store Cash / Payment Summary** | Required | Period cash in/out by mode / store — ops view |
| **Refund Register / Refund Details** | Required | Cash refunds linked to returns (Blueprint M10 Refund Details lives here) |
| **Financial Transaction Details** | Required | Drill into receipt / payment / refund / expense |
| **Credit-note / credit-sale UX** | Out of invented Scope A | **CJ-27 Open** |
| **P&L / net-sales engine** | Out | **CM-13** |
| **Inventory valuation** | Out | **CM-07** |
| **Bank recon / GL** | Out | Forbidden |

---

## 6. User Workflows

### WF-CM12-01 Record payment receipt (from Finalise Sale)

```
CM-10 Finalise Sale succeeds validations and reaches coordinated settlement step
→ CM-12 receives tender payload (sale link; mode(s); amount(s); store/counter; who/when)
→ Create Payment receipt(s); if tender total < invoice total, update Customer receivable outstanding [Assumed view; CJ-27 Open — no credit-account UX]
→ Return success to CM-10 coordination (§11.6 / this spec §11.6)
→ On failure: no committed receipt/AR for that attempt
```

Maps to **this spec §11.1** (Record Payment Receipt) under the **CJ-C1 §9 twelve-element** standard.

### WF-CM12-02 Post cash refund (from Complete Return)

```
CM-10 Complete Return with refund amount > 0
→ Appr recorded if above-threshold refund (§9.1; SoD-03)
→ CM-12 creates Refund (cash only); Refund Details / Register entry
→ Must NOT post a second revenue reduction (CJ-36 Assumed / CJ-C1 §8 / SoD-03a)
→ No credit-note / store-credit product path while CJ-27 Open
→ Coordinated success/failure with CM-10 / CM-07 (§11.6)
```

Maps to **this spec §11.2** (Post Cash Refund).

### WF-CM12-03 Record supplier payment

```
Authorised user (BR-08 FinOps; Appr if above threshold)
→ Open Supplier Payables / Payment
→ Select Active supplier (CM-03); enter amount, mode, optional reference; link payable context
→ Post Supplier payment; reduce Supplier payable
→ Audit who/when; reject old-gold modes
```

Maps to **this spec §11.3** (Record Supplier Payment).

### WF-CM12-04 Record expense (recognition; optional pay at create)

```
Authorised user (BR-08 FinOps; BR-04 expense* per matrix; Appr if above threshold)
→ Add Expense: category (CJ-33 Assumed), amount, store or HO attribution, expense date, notes
→ Set payment status: Unpaid OR Paid
   - If Paid at create: capture payment mode + payment date (required); cash-out once
   - If Unpaid: do NOT require payment mode/date; do NOT post a cash movement
→ Save; Expense Register lists entry (recognition fact for CM-13 — once)
→ Ops cash-flow includes this expense ONLY when Paid (cash-out)
→ Do NOT treat as inventory cost / COGS; do NOT invent expense-payables / AP engine
→ HO → store allocation method remains Open (CJ-32) — record attribution only
```

Maps to **this spec §11.4** (Record Expense).

### WF-CM12-04a Mark Unpaid expense as Paid (subsequent payment)

```
Authorised user opens an existing Posted expense with payment status = Unpaid
→ Mark Paid: capture payment mode + payment date (required)
→ Record actor (who) and when; append audit history (Unpaid → Paid)
→ Post ops cash-out **exactly once** for this expense amount
→ Do NOT create a second expense recognition / do NOT double-feed CM-13 expense amount
→ Reject if already Paid (no second cash-out)
```

Maps to **this spec §11.4** (Record Expense — payment-status transition) + **OF-023d**.

### WF-CM12-05 Recognise supplier payable from GRN (configured)

```
CM-05 Completes GRN (per-unit receipt costs + Accepted/Damaged/Hold qty posted to CM-07)
→ CM-12 recognises / increases Supplier payable once per GRN completion [Assumed Scope A amount — §11.5 / OF-012a]
→ Amount = Σ over GRN lines of (per-unit receipt cost × qty in Accepted + Damaged + Hold as posted)
   — NOT (already-extended line total × qty)
→ CM-03 outstanding panel reads CM-12 balance (never unverified 0)
→ CM-05 does not store a payables ledger; no supplier invoice-matching engine
```

Maps to **this spec §11.5** (Recognise Supplier Payable Obligation).

### WF-CM12-06 View receivables / payables / cash summary

```
Authorised viewer (per CJ-C3)
→ Open Customer Receivables / Supplier Payables / Store Cash Summary / Financial Overview
→ Inspect outstanding and period cash movements
→ Unpaid expenses visible on Expense Register / Overview expense facts — NOT as cash-out in Store Cash Summary
→ Drill to Financial Transaction Details
→ No GL journals; no bank recon; no invented credit-sale screens
```

### WF-CM12-07 Approve above-threshold refund / expense / correction (simulate)

```
Executor (often BR-08 for refund execute; or BR-07 assist path via CM-10 trigger)
→ Independent Approver (BR-04 / BR-03 / BR-01, or another Finance user who did NOT execute) Approve/Reject
→ Executor ≠ independent approver when Appr required (SoD-03)
→ Mode Strict/Standard/Relaxed remains Open (CJ-39 / CJ-42)
```

Maps to **this spec §11.6** coordination notes + §9.1.

---

## 7. Screens / Surfaces (business, not wireframes)

| Surface | Scope A intent |
|---------|----------------|
| **Financial Overview** | Ops finance snapshot — cash movements, outstanding highlights — **not** store P&L |
| **Payment Register** | Payment receipts list/search |
| **Customer Receivables** | Operational customer outstanding |
| **Supplier Payables** | Operational supplier outstanding |
| **Expense Register / Add Expense** | Record and list expenses |
| **Store Cash / Payment Summary** | Period cash in/out by store/mode |
| **Refund Register / Refund Details** | Cash refunds; Blueprint M10 Refund Details owned here |
| **Financial Transaction Details** | Single receipt / payment / refund / expense detail |

Blueprint M12 (+ M10 Refund Details ownership) names are authoritative for Scope A intent. Exact layout is UX/engineering.

---

## 8. Business Rules

| ID | Rule |
|----|------|
| **OF-001** | CM-12 owns **payment receipt**, **supplier payment**, **customer receivable**, **supplier payable**, **refund**, **expense**, and **ops cash-flow view**. It does **not** own inventory cost/valuation (**CM-07**) or P&L formulas (**CM-13**). |
| **OF-002** | **Cash**, **revenue**, **inventory cost**, **expense**, and **profit** remain distinct (**CJ-C1 §8**). A payment receipt is **not** automatically profit. An expense is **not** COGS. |
| **OF-003** | **Sales returns** reduce revenue via **CM-13** net sales. **Refunds are cash movements** and must **not** cause a second revenue reduction (**[Confirmed]** CJ-C1 §8; **[Assumed]** **CJ-36**; CJ-C3 **SoD-03a**). |
| **OF-004** | **Tax collected** is not revenue; CM-12 must not treat tax as net sales (**CJ-36 Assumed** / CJ-C1 §8). |
| **OF-005** | **CM-10** triggers settlement; CM-12 **creates** receipts / AR / cash refunds. CM-10 must not persist a shadow cash/AR/refund ledger (**CJ-SPEC-CM-10 SR-012**). |
| **OF-006** | **Refund Details / Refund Register** are **CM-12** surfaces. CM-10 may deep-link / trigger only. |
| **OF-007** | Scope A Complete Return settlement path is **cash refund**. **Customer credit / credit-note / store-credit** product paths are **out of invented Scope A rules** while **CJ-27 Open** (**CJ-SPEC-CM-10 SR-028**). |
| **OF-008** | **Customer receivable** outstanding may exist when tender &lt; invoice total (**[Assumed]** view). **Do not invent** instalments, credit accounts, or credit-sale UX while **CJ-27 Open**. |
| **OF-009** | **Customer credit limits** (**CJ-35 Open**): Assumed **not enforced** beyond outstanding view — no sale-blocking limits invented in CM-12. |
| **OF-010** | **CM-09** displays customer outstanding from **CM-12 only**, or explicit **Unavailable / Not yet integrated** — never unverified **0** as confirmed balance. |
| **OF-011** | **CM-03** displays supplier outstanding from **CM-12 only**, or explicit unavailable — never unverified **0**. |
| **OF-012** | **CM-05** may **contribute** supplier payable obligation on Completed GRN; CM-05 does **not** own the payables ledger. |
| **OF-012a** | **Assumed Scope A GRN→payable amount (**[Assumed]** / Provisional):** On each Completed GRN that contributes obligation, payable increase = Σ over GRN lines of (**per-unit receipt cost** × **qty posted for that line to Available (Accepted) + Damaged + Hold**). The cost factor is the **per-unit** receipt-cost value recorded on the Completed CM-05 GRN line (or equivalent unit rate derived for that line) — **not** an already-extended line total (unit cost × qty already multiplied). When CM-05 split is unused, qty = qty received posted to Available. Authoritative amount/qty source = **Completed CM-05 GRN receipt facts** (not PO price, not later CM-07 revaluation). **Damaged** and **Hold** qty still increase payable under this Assumed (goods received from supplier) unless a later Open policy closes otherwise. Idempotent once per GRN completion. **Do not invent** supplier invoice-matching, three-way match, or debit-note engines. **Numerical example (acceptance):** Line A — per-unit receipt cost ₹100; Accepted 7, Damaged 2, Hold 1 → payable for line = 100 × (7+2+1) = **₹1,000**. If the GRN already shows an extended line total of ₹1,000, CM-12 must **not** compute 1,000 × 10. |
| **OF-013** | Supplier **payment terms and advances** depth remains **Open** (**CJ-34**). Scope A supports **basic** payables and payments only — do not invent advance engines as closed law. |
| **OF-014** | Payment modes are configurable (cash, card, UPI, bank, other). **Old-gold / scrap exchange** modes are **forbidden**. |
| **OF-015** | **Split payments** (multiple modes on one sale) are supported in Scope A. |
| **OF-016** | CM-12 may **read** inventory cost for context; it must **not** edit inventory cost basis or valuation. |
| **OF-017** | Inter-store transfers are **not** cash events (**CJ-C1 §8**). |
| **OF-018** | **Coordinated completion** with CM-10 Finalise Sale / Complete Return: required CM-12 posts succeed **once** with the Completed commercial document, or the attempt leaves **no** lasting finance side-effect (**§11.6**; aligns CJ-SPEC-CM-10 §11.6). |
| **OF-019** | **Idempotent retry:** re-trigger against an already successfully posted settlement/refund for a Completed CM-10 document must **not** create a second receipt/refund effect. |
| **OF-020** | Above-threshold **cash refund** requires independent **Appr**; **refund executor ≠ independent approver** when Appr required (**SoD-03**). Numeric thresholds **Open** (**CJ-41**) — demo labels only. |
| **OF-021** | **BR-08** may **execute** refunds; the same Finance user must not also supply the independent approval for that refund when SoD requires one. |
| **OF-022** | Above-threshold **expense** and **exceptional financial corrections** require Appr per CJ-C3; corrections are audited — **no silent overwrite** of completed finance documents. |
| **OF-023** | Expense categories follow **CJ-33 Assumed** demo set (rent, salaries ops, utilities, packaging, transport, marketing, maintenance, other) until confirmed. |
| **OF-023a** | **Expense recognition ≠ cash movement:** Recording an expense creates an operating-cost fact (CM-12 owns the expense; **CM-13** owns P&L formulas that consume it). It does **not** by itself reduce ops cash. |
| **OF-023b** | Scope A expense **payment status** ∈ {**Unpaid**, **Paid**}. **Paid** requires **payment mode** + **payment date**. **Unpaid** forbids inventing an expense-payables / AP sub-ledger engine — unpaid is a status on the expense record only. |
| **OF-023c** | Ops **cash-flow summary** includes expense cash-out **only for Paid** expenses (and other true cash movements: receipts, supplier payments, refunds). **Unpaid** expenses must **not** reduce the operational cash-flow summary. |
| **OF-023d** | **Unpaid → Paid transition:** An already-recognised **Unpaid** Posted expense may later be marked **Paid** on the **same** expense record. Required: payment mode, payment date, actor (who), when. Append audit history of the status change. Post ops **cash-out exactly once**. Do **not** create a second expense recognition or second CM-13 expense amount. Reject transition if already **Paid** (no duplicate cash-out). Still **not** an expense-AP engine. |
| **OF-024** | HO vs store expense **attribution** is recorded in Scope A; **allocation method** into store P&L remains **Open** (**CJ-32**) — do not invent a silent allocation formula as closed law. |
| **OF-025** | Ops **cash-flow view** aggregates **cash movements** over a period (receipts in; supplier payments out; cash refunds out; **Paid** expense cash-outs) — **not** bank reconciliation, **not** a GL trial balance, and **not** unpaid expense recognition. |
| **OF-026** | Full GL, payroll, and external accounting feed productisation remain out / **Open** (**CJ-37**) — do not invent as Scope A law. |
| **OF-027** | Walk-in sales: receipts and refunds may reference walk-in marker; customer receivable for walk-in without Customer ID is **[Provisional]** limited (outstanding view tied to invoice) — do not invent a walk-in credit account. |

### 8.1 Approval authority (finance) **[Confirmed]** intent / **[Open]** mode & numbers

| Action needing Appr | Typical executor / initiator | Typical independent Appr | Self-approval |
|---------------------|------------------------------|--------------------------|---------------|
| Above-threshold **cash refund** | **BR-08** execute (and/or BR-07 assist via CM-10 trigger) | **BR-04** → **BR-03** → **BR-01**, or another authorised Finance user who did **not** execute | Executor ≠ independent approver when Appr required (**SoD-03**) |
| Above-threshold **expense** | **BR-08** / **BR-04** expense\* | **BR-03** → **BR-01** | Per matrix / SoD mode Open |
| Exceptional financial correction | **BR-08** | **BR-01** (mandatory above soft limit) | Always audited |
| Supplier payment above threshold | **BR-08** | Per policy (**SoD-04** intent — Procurement not sole payer) | Mode Open |

Numeric thresholds remain **Open** (**CJ-41**). SoD mode remains **Open** (**CJ-39**, **CJ-42**). Do not invent final commercial SoD or threshold law in this specification. Scope A simulates Standard-like separation.

---

## 9. Validation Rules

| ID | Validation |
|----|------------|
| **OFV-001** | Payment receipt / AR / cash-refund post rejected if required Assumed minimum payload fields from **§13.1** are missing (e.g. sale/invoice link on Finalise tender; return + sale links + cash mode on refund). |
| **OFV-002** | Payment / refund / supplier-payment / expense amount ≤ 0 rejected (refund amount &gt; 0 required when refund path selected). |
| **OFV-003** | Unknown or forbidden payment mode (including old-gold exchange) rejected. |
| **OFV-004** | Cash refund that would be posted as a second revenue cut / net-sales adjustment rejected — refund is cash only (**OF-003**). |
| **OFV-005** | Credit-note / store-credit issuance path rejected while **CJ-27 Open**. |
| **OFV-006** | Refund Appr rejected if approver = refund executor when separation required (**OF-020** / **OF-021**). |
| **OFV-007** | Duplicate settlement/refund post for an already successfully coordinated Completed CM-10 document rejected (**OF-019**). |
| **OFV-008** | Supplier payment without supplier identity (CM-03) rejected. |
| **OFV-009** | Expense without category / amount / attribution (store or HO) / expense date rejected. |
| **OFV-009a** | Expense with payment status **Paid** (at create or via Unpaid→Paid) rejected without payment mode and payment date (**OF-023b** / **OF-023d**). |
| **OFV-009b** | Ops cash-flow calculation that would treat **Unpaid** expense amount as cash-out rejected (**OF-023c**). |
| **OFV-009c** | Invented expense-payables / expense-AP engine features rejected in Scope A (**OF-023b**). |
| **OFV-009d** | Unpaid→Paid rejected if expense missing/not Posted, already Paid, or would double cash-out / double expense recognition (**OF-023d**). |
| **OFV-012a** | GRN payable recognition rejected if Completed GRN link missing, supplier missing, or amount cannot be derived from Assumed **per-unit** contract (**OF-012a**); rejected if computed by multiplying an already-extended line total by qty again; second recognition for same GRN completion rejected (idempotent). |
| **OFV-010** | Edit of inventory cost / valuation from CM-12 surfaces rejected (read-only context only). |
| **OFV-011** | Silent overwrite of completed receipt / payment / refund / expense rejected — use governed correction / Z\*. |
| **OFV-012** | Invented bank-reconciliation or GL journal suite features rejected in Scope A. |
| **OFV-013** | Sale-blocking credit-limit checks invented as closed law rejected while **CJ-35 Open**. |
| **OFV-014** | Coordinated Finalise/Complete attempt rejected (no lasting CM-12 commit) if required finance post fails mid-attempt (**§11.6**). |

---

## 10. Permissions (CJ-C3) **[Confirmed]** matrix intent

| Role | CM-12 intent (summary) |
|------|------------------------|
| **BR-01 Owner** | View; Appr; Z\* exceptional corrections |
| **BR-02 Org Admin** | View; config hooks with CM-16 — not day-to-day FinOps by default |
| **BR-03 Operations Manager** | View; Appr\* |
| **BR-04 Store Manager** | View; expense\*; refund Appr\* (not sole executor+approver when SoD requires) |
| **BR-05 Inventory Executive** | **None** |
| **BR-06 Procurement** | View payables (not sole above-threshold payer — **SoD-04**) |
| **BR-07 Sales Executive** | View own tenders; refund assist (execution remains CM-12 path) |
| **BR-08 Finance Executive** | **FinOps**, execute (X†), Z\* — primary CM-12 operator; refund execute ≠ independent Appr for same refund when required |
| **BR-09 Auditor** | View |

† = BR-08 may **execute** refunds; must not also supply the **independent approval** for the same refund when SoD requires one.

Prototype may **simulate** roles. Do not claim production security.

---

## 11. Significant Transactions — CJ-C1 §9

**§11.1–§11.5** are mandatory **CJ-C1 §9 twelve-element** maps (sections of **this specification** — C1 §11 is the organisation model, not these maps). **§11.6** is shared **coordination integrity** with CM-10 — **not** a twelfth twelve-element transaction map.

### 11.1 Record Payment Receipt

Transaction documented: **Record Payment Receipt**.

| Element | Definition for Record Payment Receipt |
|---------|---------------------------------------|
| **1. Transaction name** | Record Payment Receipt |
| **2. Owning module** | **CM-12** — Operational Finance |
| **3. Business purpose** | Record money received against a completed (or completing) sale / customer outstanding so cash and receivable remain accurate without Sales owning a cash ledger |
| **4. Preconditions** | Valid CM-10 settlement trigger (or authorised standalone receipt against known outstanding **[Provisional]** depth); payment mode(s) configured; amounts &gt; 0; store/counter known; customer Active **or** walk-in marker as supplied |
| **5. Permissions** | Created primarily via **CM-10** Finalise coordination; FinOps oversight **BR-08**; **BR-07** captures tender in Sales shell |
| **6. Validations** | **§9** OFV-001–003, OFV-007, OFV-014: payload complete; modes allowed; no old-gold; no duplicate post; coordination failure leaves no commit |
| **7. State transitions** | No receipt → **Posted** receipt (linked to sale). Customer receivable outstanding may **open/increase** when tender &lt; invoice total, or **reduce** when receipt applies to prior outstanding (**[Assumed]**; no credit-account product) |
| **8. Affected records** | Payment receipt; Customer receivable (as applicable); Payment Register; ops cash-flow facts; CM-09 outstanding visibility |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | Cash in (ops); receivable outstanding update as applicable; **not** revenue recognition (revenue is CM-10/CM-13 sale facts); tax collected distinct from revenue |
| **11. Audit requirements** | Who/when; sale link; modes/amounts; references; store/counter; coordination attempt id **[Provisional]** |
| **12. Reversal / correction rules** | No silent overwrite; correct via governed adjusting/Z\* path; failed coordinated attempt leaves no lasting receipt (**§11.6**) |

### 11.2 Post Cash Refund

Transaction documented: **Post Cash Refund**.

| Element | Definition for Post Cash Refund |
|---------|---------------------------------|
| **1. Transaction name** | Post Cash Refund |
| **2. Owning module** | **CM-12** |
| **3. Business purpose** | Return cash to the customer for a completed sales return (or demonstrated over-payment) as a **cash movement**, with Refund Details attributable, without cutting revenue a second time |
| **4. Preconditions** | CM-10 Complete Return trigger with refund amount &gt; 0 (or authorised over-pay refund); above-threshold **Appr identity** present when required (typically **captured on CM-10 Complete Return** path per CJ-SPEC-CM-10 §9.1 — CM-12 **records** Appr id and **executes** cash post); mode = **cash** for Scope A return refunds (**CJ-36** / CJ-C1 §8); return and original sale links present; payload per **§13.1** |
| **5. Permissions** | Execute/post: **BR-08** (Sales may assist trigger via CM-10); Independent Appr: **BR-04** / **BR-03** / **BR-01** or other Finance non-executor (**SoD-03**) — executor ≠ independent approver when Appr required |
| **6. Validations** | **§9** OFV-002–007, OFV-014: amount &gt; 0; cash-only Scope A return path; no credit-note product; executor ≠ approver when required; no duplicate; coordination failure safe |
| **7. State transitions** | No refund → **Posted** cash refund (Refund Register / Refund Details). Optional receivable reduction if refund settles against outstanding **[Provisional]** — must not invent credit-note balances |
| **8. Affected records** | Refund; Refund Register / Refund Details; ops cash-flow; CM-09 refund visibility; **no** CM-13 second revenue cut |
| **9. Inventory impact** | **None** (stock already handled by CM-10 → CM-07 on Complete Return) |
| **10. Financial impact** | **Cash out only**. Sales return already affects net sales via CM-13. Refund must **not** reduce revenue again (**OF-003**) |
| **11. Audit requirements** | Who executed; who approved (if any); when; return + sale links; amount; mode; threshold Appr id |
| **12. Reversal / correction rules** | No silent un-post; failed attempt leaves no lasting refund (**§11.6**); further corrections via governed Z\*; never post credit-note product while CJ-27 Open |

### 11.3 Record Supplier Payment

Transaction documented: **Record Supplier Payment**.

| Element | Definition for Record Supplier Payment |
|---------|----------------------------------------|
| **1. Transaction name** | Record Supplier Payment |
| **2. Owning module** | **CM-12** |
| **3. Business purpose** | Pay a supplier against operational payable so obligations and cash remain accurate |
| **4. Preconditions** | Active supplier (CM-03); amount &gt; 0; allowed payment mode; payable context available or basic unallocated payment **[Provisional]** while **CJ-34 Open**; Appr if above threshold |
| **5. Permissions** | Ops/Execute: **BR-08**; View payables: **BR-06**; Appr per policy (**SoD-04** intent) |
| **6. Validations** | **§9** OFV-002–003, OFV-008, OFV-011: supplier present; amount &gt; 0; no old-gold; no silent overwrite |
| **7. State transitions** | Payable outstanding → reduced by payment (or payment recorded with payable link). Payment **Draft** → **Posted** if draft used (**[Provisional]** labels) |
| **8. Affected records** | Supplier payment; Supplier payable; CM-03 outstanding visibility; ops cash-flow |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | Cash out; payable decrease; **not** inventory cost change |
| **11. Audit requirements** | Who/when; supplier; amount; mode; payable/GRN links if present; Appr id if used |
| **12. Reversal / correction rules** | No silent overwrite; governed correction/Z\*; do not invent advance-settlement engines while **CJ-34 Open** |

### 11.4 Record Expense

Transaction documented: **Record Expense**.

| Element | Definition for Record Expense |
|---------|-------------------------------|
| **1. Transaction name** | Record Expense |
| **2. Owning module** | **CM-12** |
| **3. Business purpose** | **Recognise** an operating expense against a store or head office (and optionally record that it was **Paid**) so CM-13 has expense inputs without treating the expense as inventory cost or inventing an expense-AP engine |
| **4. Preconditions** | **Create:** authorised user; category (**CJ-33**); amount &gt; 0; store or HO attribution; expense date; payment status Unpaid or Paid; if Paid → mode + payment date. **Unpaid→Paid:** existing Posted Unpaid expense; mode + payment date; actor. Appr if above threshold |
| **5. Permissions** | **BR-08** FinOps; **BR-04** expense\*; Appr **BR-03** / **BR-01** when required |
| **6. Validations** | **§9** OFV-002, OFV-009–009d, OFV-011: create fields; Paid requires mode+date; Unpaid→Paid once only; no double recognition/cash-out; no inventory-cost edit; no expense-AP engine |
| **7. State transitions** | None → **Posted** recognition with status **Unpaid** or **Paid**. Later: **Unpaid → Paid** on same record (**OF-023d**). Already **Paid** → no further Paid transition |
| **8. Affected records** | Expense (same record); Expense Register; ops cash-flow on Paid (create or transition) **once**; CM-13 expense recognition **once** at create (Unpaid→Paid does not re-post expense amount) |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | **Expense recognition once** at create for CM-13. **Cash out once** when first becoming **Paid** (at create or via Unpaid→Paid). **Not** COGS. Unpaid does **not** reduce ops cash-flow. No expense-payables ledger. HO→store allocation **Open** (**CJ-32**) |
| **11. Audit requirements** | Create: who/when; category; amount; store vs HO; expense date; initial payment status; if Paid: mode + payment date. Transition: who marked Paid; when; mode; payment date; prior status Unpaid |
| **12. Reversal / correction rules** | Governed correction/Z\*; no silent rewrite; no second Paid cash-out; do not invent HO allocation law or expense-AP matching |

### 11.5 Recognise Supplier Payable Obligation

Transaction documented: **Recognise Supplier Payable Obligation**.

| Element | Definition for Recognise Supplier Payable Obligation |
|---------|------------------------------------------------------|
| **1. Transaction name** | Recognise Supplier Payable Obligation |
| **2. Owning module** | **CM-12** |
| **3. Business purpose** | Reflect that the business owes a supplier after goods receipt (as configured), without CM-05 keeping a payables ledger and without a supplier invoice-matching engine |
| **4. Preconditions** | Completed **CM-05** GRN with supplier and recorded receipt-cost + qty buckets; configuration enables obligation contribution **[Assumed]** basic |
| **5. Permissions** | System/configured post from CM-05 completion; FinOps oversight **BR-08**; Procurement views payables |
| **6. Validations** | GRN Completed once; supplier present; no duplicate obligation for same GRN completion (**idempotent**); amount derivable per **OF-012a** (**OFV-012a**) |
| **7. State transitions** | Payable balance **increases** (or payable document **Posted**) linked to GRN |
| **8. Affected records** | Supplier payable; CM-03 outstanding visibility |
| **9. Inventory impact** | **None** (stock/cost basis already CM-05 → CM-07) |
| **10. Financial impact** | Supplier payable obligation up by **Assumed** amount (**OF-012a**): Σ (**per-unit** receipt cost × Accepted/Available + Damaged + Hold qty) — not extended-total × qty. **Inventory cost ownership remains CM-07**. Not a cash movement |
| **11. Audit requirements** | GRN link; supplier; calculated amount; qty/cost basis summary; who/when of source completion; CM-12 recognition time |
| **12. Reversal / correction rules** | Align to governed GRN correction paths; no silent payable rewrite; **no** invoice-matching engine; richer terms/matching **[Scope B]** / **CJ-34** |

### 11.6 Coordinated settlement with CM-10 **[Confirmed]** integrity / **[Assumed]** cross-module contract

Applies when CM-10 **Finalise Sale** or **Complete Return** requires a CM-12 post. Mirrors **CJ-SPEC-CM-10 §11.6** from the finance side — **does not amend** the approved CM-10 body.

| Element | Definition |
|---------|------------|
| **Success condition** | Required CM-12 tender/AR and/or cash-refund post for that attempt succeeds **once**, and only alongside successful CM-10 document completion + CM-07 stock reflect for that attempt. |
| **No partial outcomes** | Forbidden to leave a Posted CM-12 receipt/refund without the matching Completed CM-10 document for that attempt, or a Completed CM-10 document missing its required CM-12 post. |
| **Failure recovery** | If CM-12 post fails: no lasting CM-12 commit for that attempt; CM-10 remains non-Completed per CM-10 §11.6. |
| **Idempotent retry** | Already-successful coordination → reject duplicate CM-12 effect (**OF-019**). |
| **Optional CM-12** | If tender = 0 and no AR outstanding view required, or refund amount = 0, CM-12 step may be skipped without breaking stock+document coordination. |
| **Inventory impact** | **None** from CM-12 itself |
| **Financial impact** | As §11.1 / §11.2 |
| **Credit-note** | Still **out** while **CJ-27 Open** |

---

## 12. Status Lifecycle

### 12.1 Payment receipt / refund / supplier payment / expense

```
(none) → Posted
Optional [Provisional]: Draft → Posted | Cancelled (no cash effect)
```

| State | Effect |
|-------|--------|
| Draft | Capture only; no cash/obligation effect until Posted |
| Posted | Cash and/or obligation effect applied once |
| Cancelled Draft | No finance effect |

Completed/Posted finance documents are not silently overwritten (**OF-022**). Scope A = **block silent overwrite** + audited reject of illegal edits (**OFV-011**). Fuller governed Z\* / adjusting **correction procedure** depth remains **[Scope B]** (AC 30) unless a thin correction map is later authorised.

**Expense payment-status overlay (Posted expense):** **Unpaid** | **Paid** on the same expense record (**OF-023b/d**). Unpaid→Paid posts cash-out once; does not create a second Posted expense.

### 12.2 Customer receivable / supplier payable (operational balance)

```
Zero / none → Outstanding (amount > 0) → Reduced by receipts/payments/refunds → Zero
```

Richer ageing, credit-account, and instalment states remain **[Open]** (**CJ-27**, **CJ-34**, **CJ-35**) — do not invent.

---

## 13. Cross-Module Dependencies

| Module | CM-12 relationship |
|--------|--------------------|
| **CM-01** | Store / organisation context for receipts, expenses, cash summary |
| **CM-03** | Supplier identity; displays payable from CM-12 or unavailable |
| **CM-04** | Optional upstream procurement of the PO that **CM-05** receives — not a direct CM-12 settlement path |
| **CM-05** | Contributes payable obligation on Completed GRN; receipt costs feed CM-07 not CM-12 valuation |
| **CM-07** | Inventory cost **read-only** context; never edited here |
| **CM-09** | Customer identity / walk-in; displays receivable from CM-12 or unavailable |
| **CM-10** | Triggers tender / AR / cash refund; coordinates §11.6; owns commercial docs; Refund Details **not** owned by Sales |
| **CM-11** | No settlement ownership |
| **CM-13** | Consumes expenses and must treat refunds as cash only (not second revenue); owns P&L formulas |
| **CM-14** | May present cash/outstanding packs without redefining CM-12 ownership |
| **CM-16** | Payment-mode / threshold / SoD hooks — **[Assumed]** where SPEC absent |

**Dependency honesty:** **CJ-SPEC-CM-10** is Product Owner Approved and already documents **Assumed** CM-12 trigger minimums (§13.1) and coordination (§11.6). This specification is **Product Owner Approved** and defines the target **CM-12 ownership** and settlement contracts. Antigravity may plan/implement CM-12 (**Implementation Planned**; not Accepted). Do not silently amend approved CM-10 / CM-09 / CM-05 wording.

**Shared foundation:** CM-12 is sole cash/AR/AP/refund/expense authority when present; CM-10 is sole sale/return document authority; CM-07 is sole inventory cost authority; CM-13 is sole P&L formula authority; masters never store shadow ledgers.

### 13.1 Consume / trigger contract published from CM-10 **[Assumed]** / target

Aligns to **CJ-SPEC-CM-10 §13.1** without amending that approved body. **OFV-001** and §11.1/§11.2 validations require these Assumed **minimum payloads**.

| Trigger | When | Minimum payload CM-10 must supply (Assumed) | CM-12 creates / updates | Scope A status |
|---------|------|---------------------------------------------|-------------------------|----------------|
| **Tender / payment receipt** | Finalise Sale with tender amount &gt; 0 | Sale/invoice link; payment mode(s); amount per mode; optional reference/instrument id; store/counter; who/when | Payment receipt(s) | **In** |
| **AR / outstanding** | Finalise Sale with tender total &lt; invoice total (**CJ-27 Open**) | Sale/invoice link; invoice total; tendered total; outstanding amount; customer id **or** walk-in marker; who/when | Customer receivable outstanding (**view**/balance) | **In** as outstanding only — no credit-account UX |
| **Cash refund** | Complete Return with refund amount &gt; 0 | Return doc link; original sale/invoice link; refund amount; mode = **cash only** (**CJ-36** / CJ-C1 §8); optional reference; who/when; Appr id if above threshold | Refund + Refund Details / Register | **In** — cash only; ≠ second revenue cut |
| **Customer credit / credit-note** | Scenario F “applicable credit” wording | — | — | **Out** while **CJ-27 Open** — do not invent credit-note product |

**Cash refund vs credit (explicit):** cash refund = CM-12 cash movement (sales return already cuts net sales via CM-13); customer credit / credit-note = **not inventable** Scope A settlement while **CJ-27 Open**.

---

## 14. Boundaries vs Adjacent Modules

| Module | Boundary |
|--------|----------|
| **CM-10** | Owns sale/return documents and tender capture shell. CM-12 owns receipts, AR, refunds posting and Refund Details. |
| **CM-09** | Owns customer master. CM-12 owns receivable balance; CM-09 displays or shows unavailable. |
| **CM-03** | Owns supplier master. CM-12 owns payable balance and supplier payments. |
| **CM-05** | Owns GRN / receipt costs into CM-07. CM-12 may recognise payable obligation — CM-05 has no payables ledger. |
| **CM-07** | Owns inventory cost/valuation. CM-12 read-only. |
| **CM-13** | Owns P&L / net sales formulas. CM-12 supplies expense and cash facts; must not collapse P&L into CM-12. |
| **CM-11** | Price/discount policy only — no settlement. |
| **CM-16** | Config hooks — not FinOps execution. |

---

## 15. Reports and Operational Visibility

| Need | Scope | Notes |
|------|-------|-------|
| Payment Register | A | CM-12 |
| Customer Receivables | A (basic) | CM-12; CM-09 panel consumes |
| Supplier Payables | A (basic) | CM-12; CM-03 panel consumes |
| Refund Register / Refund Details | A | CM-12 |
| Expense Register | A | CM-12 |
| Store Cash / Payment Summary | A | Ops view — not bank recon |
| Financial Overview | A | Ops snapshot — not P&L |
| Customers/suppliers with outstanding | A when balances present | Balance from CM-12 |
| Store / consolidated P&L | A when CM-13 ready | **CM-13** owns formulas |
| External accounting export | B / **CJ-37 Open** | Do not invent |

Cross-module packs → **CM-14**.

---

## 16. Notifications and Exceptions

| Event | Behaviour |
|-------|-----------|
| Tender payload incomplete on Finalise | Reject CM-12 post; coordination fails safely (**§11.6**) |
| Duplicate Finalise/refund trigger | Reject second finance effect (**OF-019**) |
| Above-threshold refund without independent Appr | Block post |
| Refund executor = sole approver when separation required | Block (**SoD-03**) |
| Credit-note / store-credit product ask | **Out** while CJ-27 Open (**OF-007**) |
| Credit limit exceeded | **No enforcement** while CJ-35 Open |
| Old-gold payment mode | Reject |
| Attempt to edit inventory cost in CM-12 | Block |
| Expense missing category/attribution | Block |
| Balance panel consumer asks for unverified 0 | Emit real balance or explicit unavailable — never fake confirmed zero |
| Bank recon / GL suite ask | Reject / out of Scope A |
| CM-12 post fails mid-coordination | No lasting finance commit; CM-10 stays non-Completed |

---

## 17. Edge Cases

| Case | Expected |
|------|----------|
| Full tender Finalise (Scenario D) | Receipt posted once; receivable unchanged/zero for that invoice |
| Underpayment Finalise | Receipt for tendered amount + outstanding view; no credit-account UX (**CJ-27**) |
| Complete Return refund &gt; 0 | Cash refund once; revenue already handled via return → CM-13; no second cut |
| Complete Return refund = 0 | Skip CM-12 refund step; stock+return coordination still required |
| Retry after successful coordination | No second receipt/refund |
| Retry after failed CM-12 | No partial commit; operator fixes and retries |
| Walk-in refund | Cash refund linked to return/sale; no invented walk-in credit account |
| GRN complete then supplier payment | Payable up then down; CM-03 shows CM-12 balance |
| CM-05 present but payable contribution deferred | Do not invent balances inside CM-05; show unavailable on CM-03 until CM-12 posts |
| HO expense recorded | Stored with HO attribution; allocation into store P&L Open (**CJ-32**) |
| Unpaid expense recorded | Expense Register + CM-13 recognition **once**; **ops cash-flow unchanged** |
| Paid at create | Expense recognition once + cash-out once (mode + payment date) |
| Unpaid → later Paid | Same expense; audit who/when; mode + payment date; cash-out **once**; **no** second CM-13 expense amount |
| Already-Paid marked Paid again | Rejected — no second cash-out |
| GRN with Accepted + Damaged + Hold | Payable ↑ by Assumed Σ **per-unit cost** × (Accepted+Damaged+Hold); e.g. ₹100 × 10 = ₹1,000 — not ₹1,000 × 10 |
| Extended line total misused as unit cost | Reject / correct — must not double-multiply (**OF-012a** / **OFV-012a**) |
| GRN split unused (all Available) | Payable ↑ by Assumed Σ **per-unit cost** × qty received |
| Multi-tender split | Multiple mode lines on one sale receipt set; still no old-gold |
| Over-payment refund | Cash refund allowed as over-pay path **[Provisional]** depth; still ≠ revenue cut |
| Franchise / multi-entity ledgers | Escalate — do not invent while org model Opens remain |

---

## 18. Acceptance Criteria

### Scope A

1. Authorised users can open **Payment Register**, **Customer Receivables**, **Supplier Payables**, **Expense Register**, **Refund Register / Refund Details**, **Store Cash / Payment Summary**, and **Financial Overview**.  
2. **Scenario D payment path:** on coordinated Finalise Sale with tender &gt; 0, CM-12 creates **payment receipt(s)** once (modes may split); no Sales shadow cash ledger.  
3. When tender total &lt; invoice total, **customer outstanding** is visible from CM-12 (**Assumed**); **no** invented credit-account / instalment / credit-note UX (**CJ-27 Open**).  
4. **Scenario F refund path:** on coordinated Complete Return with refund &gt; 0, CM-12 posts **cash refund** once; Refund Details available. **CM-12 observable:** cash-out refund is Posted and CM-12 emits **no** revenue / net-sales adjustment for that refund (**CJ-36 Assumed** / CJ-C1 §8 / SoD-03a). Joint CM-13 check when CM-13 is present: net sales already reflects the sales return only — refund must not cut revenue again.  
5. Credit-note / store-credit product path is **not** offered while **CJ-27 Open**.  
6. **CM-09** / **CM-03** outstanding panels show CM-12 balances when present, else explicit **Unavailable / Not yet integrated** — never unverified zero as confirmed.  
7. **Supplier payment** can be recorded and reduces supplier payable (basic).  
8. **Expense recognition** can be recorded with Assumed categories (**CJ-33**), store or HO attribution, expense date, and payment status **Unpaid** or **Paid**; expense ≠ inventory cost; CM-12 owns expense; **CM-13** owns P&L formulas.  
8a. **Paid** (at create or via Unpaid→Paid) requires payment mode + payment date and appears as cash-out in ops cash-flow **once**; **Unpaid** does **not** reduce ops cash-flow; no expense-AP engine (**OF-023a–d**).  
8b. **Unpaid→Paid:** existing Unpaid expense can be marked Paid with mode, payment date, actor, and audit history; cash-out once; expense **not** recognised a second time for CM-13; **already-Paid** transition rejected (**OF-023d** / **OFV-009d**).  
9. Completed GRN may **contribute** payable obligation to CM-12 as configured; amount follows **Assumed** **OF-012a** = Σ (**per-unit** receipt cost × Accepted+Damaged+Hold qty), e.g. ₹100 × 10 = ₹1,000 not ₹1,000 × 10; CM-05 does not own payables; no invoice-matching engine.  
10. Inventory cost is **read-only** if shown; cannot be edited in CM-12.  
11. No P&L formula ownership / net-sales engine inside CM-12 (**CM-13**).  
12. No full GL or bank-reconciliation suite.  
13. No old-gold exchange tender/settlement.  
14. **Record Payment Receipt** maps to **this spec §11.1** under **CJ-C1 §9**.  
15. **Post Cash Refund** maps to **this spec §11.2** under **CJ-C1 §9**.  
16. **Record Supplier Payment** maps to **this spec §11.3** under **CJ-C1 §9**.  
17. **Record Expense** maps to **this spec §11.4** under **CJ-C1 §9**.  
18. **Recognise Supplier Payable Obligation** maps to **this spec §11.5** under **CJ-C1 §9**.  
19. **Coordinated settlement** with CM-10 respects **§11.6** (no partial outcomes; idempotent retry).  
20. Simulated **BR-08** FinOps primary; refund executor ≠ independent approver when Appr required (**SoD-03**); **CJ-39 / CJ-41 / CJ-42** remain Open (demo thresholds only).  
21. **No credit-limit enforcement** invented while **CJ-35 Open**.  
22. Refund Appr when required: Appr identity typically captured on **CM-10** Complete Return; **CM-12** executes cash post and enforces executor ≠ independent approver (**SoD-03**).  
23. Missing §13.1 minimum payload fields cause reject of the finance post (**OFV-001**).

### Scope B

24. Confirmed credit / partial-pay / credit-note UX after **CJ-27**.  
25. Confirmed credit-limit enforcement after **CJ-35**.  
26. Confirmed supplier terms/advances after **CJ-34**.  
27. Confirmed HO allocation after **CJ-32**.  
28. External accounting feed after **CJ-37**.  
29. Confirmed SoD mode and production thresholds after **CJ-39** / **CJ-41** / **CJ-42**.  
30. Fuller receivable/payable Z\* / adjusting correction discipline.

---

## 19. Clarifications (implementation impact)

Split by **Clarification Register** (and CJ-C3 appendix where noted). Do **not** treat Assumed rows as Open, and do **not** close any Register item in this specification.

### 19.1 Open (Register status: Open — or programme Open pending Register merge)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-27** | Credit / partial-payment sales allowed? | Settlement UX / credit-note risk | Outstanding **view** Assumed; **cash refund** only for returns; **do not invent** credit-account / credit-note / instalment product |
| **CJ-32** | How are head-office expenses allocated to stores? | P&L allocation risk | Record store vs HO **attribution**; **do not invent** allocation formula as closed law |
| **CJ-34** | Supplier payment terms and advance handling? | Advances / matching depth | **Basic** payables + payments only; no invented advance engine |
| **CJ-35** | Customer credit limits? | Enforcement risk | Assumed **not enforced** beyond outstanding view |
| **CJ-37** | External accounting system to feed later? | Integration product risk | Out of Scope A invention |
| **CJ-39** | Separation-of-duties constraints / mode? | Dual-hat vs strict Appr | Prefer separable refund Appr (**SoD-03**); simulate Standard-like; do **not** close mode |
| **CJ-41** | Default approval threshold values (refund, expense, etc.)? | Threshold numbers | Illustrative **demo only** until answered |
| **CJ-42** | Preferred SoD mode for CJ go-live? | Strict/Standard/Relaxed | Do not hard-code final mode |

### 19.2 Assumed (Register status: Assumed)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-33** | Expense categories used by CJ? | Category list | Use Assumed demo set (rent, salaries ops, utilities, packaging, transport, marketing, maintenance, other) |
| **CJ-36** | P&L tax presentation / refund vs revenue? | Finance report risk | Net sales exclude tax; sales returns reduce revenue; **refunds cash only — no second revenue cut** |

**Additional Assumed Scope A contracts (not Register IDs — do not invent Register closures):**

| Topic | Safe Scope A behaviour |
|-------|------------------------|
| Expense recognition vs cash | Unpaid/Paid; Paid needs mode+date; Unpaid→Paid once with audit; unpaid excluded from ops cash-flow (**OF-023a–d**) |
| GRN→payable amount | **OF-012a** — **per-unit** receipt cost × (Accepted+Damaged+Hold); never extended-total × qty; no invoice-matching |

None of the above clarifications are closed by this specification.

---

## 20. Assumptions

| Item | Class |
|------|-------|
| Scope A needs receipts, basic AR/AP views, refunds, expenses, cash summary (Blueprint M12) | **[Confirmed]** Blueprint / Scope Matrix / CJ-C2 |
| Records owned: payment receipt, supplier payment, receivable, payable, refund, expense | **[Confirmed]** CJ-C2 |
| CJ-C1 §8 distinctions mandatory; no collapse into P&L | **[Confirmed]** CJ-C1 / CJ-C2 |
| Refund Details / Refund Register owned by CM-12; CM-10 triggers | **[Confirmed]** via CJ-SPEC-CM-10 handoff / Blueprint map |
| Coordinated Finalise/Complete with CM-10 — no partial outcomes | **[Confirmed]** integrity / **[Assumed]** until this SPEC PO-approved |
| Refund ≠ second revenue cut | **[Confirmed]** CJ-C1 §8 / SoD-03a / **[Assumed]** CJ-36 |
| Credit-note / credit-sale UX out while CJ-27 Open | **[Open]** CJ-27 / **[Confirmed]** do-not-invent |
| Credit limits not enforced beyond view | **[Open]** CJ-35 |
| Basic supplier payables/payments; terms/advances Open | **[Open]** CJ-34 |
| Expense categories Assumed demo set | **[Assumed]** CJ-33 |
| Expense recognition ≠ cash; Unpaid→Paid once; Paid needs mode+date+actor audit | **[Assumed]** Scope A integrity (C1 §8 cash≠expense; Unpaid/Paid discipline — not a Register closure) |
| GRN→payable = **per-unit** receipt cost × (Accepted+Damaged+Hold) | **[Assumed]** / **[Provisional]** Scope A (OF-012a) — not closed Open policy |
| HO allocation method Open | **[Open]** CJ-32 |
| Inventory cost read-only from CM-07 | **[Confirmed]** |
| CM-05 contributes payable obligation; does not own ledger | **[Confirmed]** CJ-C2 / CJ-SPEC-CM-05 |
| CM-09/CM-03 outstanding from CM-12 or unavailable | **[Confirmed]** approved SPECs |
| BR-08 primary; SoD-03 / SoD-03a for refunds | **[Confirmed]** CJ-C3 intent |
| SoD mode / threshold numbers Open | **[Open]** CJ-39, CJ-41, CJ-42 |
| No GL / bank recon / payroll | **[Confirmed]** |
| Product Owner Approved — Scope A Implementation Planned (not Accepted) | **[Confirmed]** programme status |

---

## 21. Engineering Coordination (non-directive)

- Persist payment receipts, supplier payments, receivables/payables balances, refunds, and expenses as **CM-12-owned** business records — never a second sale, stock, or P&L ledger.  
- Own **Refund Details / Refund Register**; accept CM-10 deep-links/triggers only; validate **§13.1** minimum payloads (**OFV-001**).  
- Implement **§11.6** coordinated settlement with CM-10: no partial finance commits; idempotent retry.  
- Enforce **cash refund ≠ second revenue cut** (no CM-12 revenue/net-sales adjustment on refund); reject inventable credit-note product while **CJ-27 Open**.  
- Record refund Appr id from CM-10 capture path; enforce executor ≠ independent approver on CM-12 execute (**SoD-03**).  
- Expose outstanding balances as **sole SoT** for CM-09 / CM-03 panels (or explicit unavailable).  
- Accept configured payable contribution from Completed **CM-05** GRNs (CM-04 optional upstream of that GRN); keep inventory cost **read-only** from CM-07.  
- Feed **expense recognition** to CM-13 **once** at create; support Unpaid→Paid with mode/date/actor/audit; cash-out **once**; never double-recognise expense.  
- On Completed GRN contribution, compute payable once per **OF-012a** using **per-unit** cost × qty buckets; never multiply extended totals by qty again; never invent invoice-matching.  
- Scope A: block silent overwrite; fuller Z\* correction procedure = Scope B.  
- Simulate BR-08 FinOps and SoD-03 refund separation; label demo thresholds while **CJ-41 Open**.  
- Surface CJ-27/32/34/35/37/39/41/42 as **Open** and CJ-33/36 as **Assumed** — do not hard-code final credit, allocation, advance, or SoD-mode law.  
- CM-12 is **Product Owner Approved**; Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 22. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-12 | **Product Owner Approved** (5 December 2026) |
| Spec Reviewer review | Final clarification re-review **Pass with notes**; cosmetic Minors closed |
| Ready for Product Owner Review? | **Yes** — closed by PO Approval |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-11 bodies modified? | No |
| Application code modified? | No |
| CM-12 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-12 — Operational Finance; 5 December 2026 (Product Owner Approved) |
| Modules covered | CM-12 |
| Documents referenced | Blueprint M12 / M10 Refund Details / Scenario D payment / Scenario F refund; CJ-C1 §3.1 / §8 / §9; CJ-C2 CM-12 (+ CM-10/05/07/09/13/04 boundaries); CJ-C3 CM-12 matrix + BR-08 + SoD-03/03a; Scope Matrix CM-12; Clarification Register Open CJ-27/32/34/35/37 + Assumed CJ-33/36 + programme Open CJ-39/41/42; CJ-SPEC-CM-10/09/03/05/07/01/11 handoffs |
| Self-review result | Spec Reviewer final-clarification re-review **Pass with notes**; cosmetic Minors closed; Product Owner Approved 5 December 2026 |
| Dependencies | CM-01 store context; CM-10 triggers + §11.6 coordination (approved SPEC); CM-09/CM-03 outstanding visibility; CM-04 optional → CM-05 payable contribution; CM-07 cost read-only; CM-13 P&L consumer Assumed; CM-16 hooks Assumed |
| Unresolved decisions | **Open:** CJ-27, CJ-32, CJ-34, CJ-35, CJ-37, CJ-39, CJ-41, CJ-42 · **Assumed:** CJ-33, CJ-36 (safe Scope A behaviours stated; none closed; no invented credit-sale/credit-note UX, sale-blocking limits, advance engines, HO allocation law, GL/bank recon, or final SoD/threshold law) |
| Acceptance criteria | §18 — M12 surfaces; Scenario D receipt + Scenario F cash refund (CM-12-observable); AR/AP visibility; expense; payable from GRN; CJ-C1 §9 maps §11.1–§11.5 + §11.6 coordination; SoD-03; §13.1 payload; do-not-invent Opens |
| Readiness status | **Product Owner Approved** (5 December 2026); Antigravity may plan/implement CM-12 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 5 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; refinements closed).  
- CM-12 implementation authorised — Scope A **Implementation Planned** (not Accepted).  
- Approved CM-01–CM-11 bodies and CJ-C\* governors were **not** amended; no Open/Assumed clarifications closed.  
- No application code.

---

*End of CJ-SPEC-CM-12 — Operational Finance.*
