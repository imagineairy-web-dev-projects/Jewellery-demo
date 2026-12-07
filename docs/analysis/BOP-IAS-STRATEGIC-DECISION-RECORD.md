# BOP — IAS Strategic Decision Record

| Field | Value |
|-------|-------|
| **Document** | BOP-IAS-STRATEGIC-DECISION-RECORD |
| **Date** | 7 December 2026 |
| **Author role** | BOP Product Strategist (recording Product Owner direction) |
| **Status** | **Strategic Direction — Recorded** |
| **Does this approve SPECs?** | **No** |
| **Does this authorise implementation?** | **No** |
| **Does this amend approved CJ-SPECs / governors?** | **No** — amendment programme requires separate PO authorisation after SPECs are drafted and approved |
| **Companion pack** | [PO Decisions](./BOP-ACCOUNTING-PO-DECISIONS.md) · [Gap Analysis](./BOP-ACCOUNTING-SCOPE-GAP-ANALYSIS.md) · [Architecture](./BOP-ACCOUNTING-ARCHITECTURE-PROPOSAL.md) · [Impact Matrix](./BOP-ACCOUNTING-MODULE-IMPACT-MATRIX.md) · [SPEC Plan](./BOP-IAS-SPECIFICATION-DEVELOPMENT-PLAN.md) · [Policy List](./BOP-IAS-ACCOUNTING-POLICY-CLARIFICATION-LIST.md) |

---

## 1. Status model (this initiative)

| Layer | Status now | Next gate |
|-------|------------|-----------|
| **Strategic Direction** | **Recorded / Approved to plan** (this document) | — |
| **Specification** | **Product Owner Approved** (7 Dec 2026) | Cursor apply S1/S3 into live governors/CM SPECs (follow-on) |
| **Implementation** | **Implementation Planned** — AG authorised | In Development → QA → Independent review → PO Acceptance |
| **QA** | Not started | After implementation slices |
| **PO Acceptance** | Not started | After QA evidence |

This direction is **not** blanket approval of every accounting policy or implementation detail.

---

## 2. Strategic decision (settled)

The Product Owner has decided to proceed with developing a **focused Integrated Accounting Subsystem (IAS)** as part of BOP’s long-term product architecture.

**Objective:** Evolve BOP into an integrated retail ERP that manages:

1. Retail business operations.
2. The accounting consequences of those operations.

IAS must provide meaningful **double-entry** accounting **without** recreating a complete Tally-style accounting package.

**Evidence:** Product Owner direction supplied 7 December 2026 (this work instruction).  
**Decision IDs closed by this direction:** See [PO Decision Register](./BOP-ACCOUNTING-PO-DECISIONS.md) Section D — *Settled by PO direction*.

---

## 3. Architectural direction (settled)

**Selected:** **Hybrid architecture**

| Element | Direction |
|---------|-----------|
| Internal IAS | **Authoritative accounting source** for transactions generated and maintained within BOP |
| External accounting | Optional via **controlled exports** and, where justified later, synchronisation |
| External systems | Must **not** silently modify BOP accounting records or create duplicate postings |
| Prototype scope for integration | Controlled **export boundary** only — **not** a full external integration build in current prototype |

Maps to prior option **DEC-NEW-01 = C (Hybrid)** with IAS as BOP books SoT.

**CJ-37:** Remains an Open clarification for *which* external system and *when* sync deepens. Hybrid direction **reshapes** CJ-37 intent (export/sync from BOP IAS) but **does not close** CJ-37 in the Clarification Register.

---

## 4. Catalogue placement (recommendation — not numbered)

| Option | PO instruction | Analyst stance |
|--------|----------------|----------------|
| Fold into CM-12 | Rejected by architecture principles (CM-12 remains operational finance) | Do not fold |
| Named subsystem only | Allowed interim | Acceptable during SPEC drafting |
| Separately numbered commercial module | May follow C2 amendment | **Recommended long-term** after SPEC maturity — **do not invent or approve a CM number now** |

**Working identity:** Integrated Accounting Subsystem (**IAS**) — unnumbered until PO explicitly amends CJ-C2.

---

## 5. Functional scope for initial IAS release (settled as planning scope)

### In scope for specification planning

- Voucher management: Sales, Purchase, Receipt, Payment, Contra, Journal (auto where ops source exists).
- Double-entry engine: auto-post, manual journal, balance validation, unique refs, idempotency, Draft/Posted, reversal, periods, audit.
- Retail Chart of Accounts (Assets, Liabilities, Equity, Income, Expenses, COGS) with control accounts.
- GL and subsidiary ledgers (Cash, Bank, Customer, Supplier, Sales, Expense; Inventory/COGS accounting views).
- Statements/reports: Trial Balance, accounting P&L, **management** Balance Sheet, GL report, Cash Book, Bank Book, Voucher/Journal registers, Customer/Supplier outstanding.
- Controlled external accounting **export** boundary.
- Dual P&L: CM-13 operational vs IAS accounting, with reconciliation; CM-14 presentation only.

### Explicitly deferred

Manufacturing / RM / WIP / production costing · Payroll · Multi-company consolidation · Advanced statutory filing · Complex banking integrations · Advanced financial instruments · Advanced cost centres / budgeting.

### Not silently decided

- **Bank reconciliation** — remains on decision register (**DEC-NEW-08**); not approved or rejected by this direction.
- **Credit Note / Debit Note** — remain deferred pending return/credit/supplier-adjustment policies (**CJ-27**, OF-012a, etc.).
- **Management Balance Sheet reliability** — not represented as reliable until opening balances and required A/L/E positions are established (policy + cutover).

---

## 6. Preservation of existing BOP work (binding)

- Do **not** rebuild CM-01–CM-16.
- Do **not** alter application code under this direction.
- Do **not** interrupt defect-resolution / prototype validation.
- Do **not** modify approved specifications without separate PO approval of those amendments.
- Do **not** silently close CJ clarifications.
- Do **not** introduce precious-metal or manufacturing assumptions.
- IAS SPEC planning is a **controlled parallel documentation** activity beside the current roadmap.

---

## 7. What happens next

1. Update analysis pack to reflect this direction (same folder).
2. Produce SPEC development plan + accountant policy validation list.
3. Spec Reviewer on the planning pack.
4. **Stop** — await PO review of the pack; then authorised drafting of IAS SPEC and governor/delta amendments.
5. Only after **PO Approves** those SPECs may Antigravity plan/implement.

---

## 8. Sign-off block

| Role | Action | Date |
|------|--------|------|
| Product Owner | Strategic direction to proceed with IAS (Hybrid) — scope definition & SPEC planning | 7 December 2026 |
| Product Strategist | Recorded in this document; planning pack updated | 7 December 2026 |
| Specification Reviewer | Review planning pack (not a CJ-SPEC yet) | See pack review note |
| Antigravity | **No action authorised** | — |
