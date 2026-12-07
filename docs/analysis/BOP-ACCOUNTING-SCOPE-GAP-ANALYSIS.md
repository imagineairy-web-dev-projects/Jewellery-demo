# BOP — Accounting Scope Gap Analysis

| Field | Value |
|-------|-------|
| **Document** | BOP-ACCOUNTING-SCOPE-GAP-ANALYSIS |
| **Date** | 7 December 2026 (revised — IAS Strategic Direction) |
| **Author role** | BOP Product Strategist / Specification Analyst |
| **Status** | **Strategic Direction recorded** — SPEC/implementation not authorised; governors/SPECs **not** amended by this doc |
| **Authority** | Does **not** amend Blueprint, CJ-C1/C2/C3, Scope Matrix, Clarification Register, or any CJ-SPEC |
| **Strategic record** | [BOP-IAS-STRATEGIC-DECISION-RECORD.md](./BOP-IAS-STRATEGIC-DECISION-RECORD.md) |
| **Companion docs** | [Architecture](./BOP-ACCOUNTING-ARCHITECTURE-PROPOSAL.md) · [Impact Matrix](./BOP-ACCOUNTING-MODULE-IMPACT-MATRIX.md) · [PO Decisions](./BOP-ACCOUNTING-PO-DECISIONS.md) · [SPEC Plan](./BOP-IAS-SPECIFICATION-DEVELOPMENT-PLAN.md) · [Policies](./BOP-IAS-ACCOUNTING-POLICY-CLARIFICATION-LIST.md) |

---

## 1. Purpose

Reconcile **approved** BOP product documentation with the Product Owner’s **recorded Strategic Direction** to develop a focused **Integrated Accounting Subsystem (IAS)** under a **Hybrid** architecture (BOP IAS authoritative; optional controlled external export/sync).

This analysis:

- Maps what accounting-adjacent capability already exists.
- Identifies what remains missing relative to the **settled initial IAS planning scope**.
- Surfaces conflicts with approved specifications that must be amended via the SPEC programme.
- Classifies initial release vs deferred items per PO direction.

It does **not** amend approved SPECs, close clarifications, invent a CM number, or authorise implementation.

---

## 2. Source review summary

### 2.1 Documents reviewed (actual paths)

| Source | Path |
|--------|------|
| Master Prototype Blueprint | `docs/product/blueprint/MASTER-PROTYPE-BLUEPRINT.md` (incl. §16 “Confirm accounting integration” — confirmation ask, **not** IAS approval) |
| CJ-C1 Product Definition | `docs/product/cj/CJ-C1-PRODUCT-DEFINITION.md` |
| CJ-C2 Module Catalogue | `docs/product/cj/CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md` |
| CJ-C3 Roles & Permissions | `docs/product/cj/CJ-C3-ROLES-AND-PERMISSIONS.md` |
| Scope Matrix | `docs/product/cj/CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md` |
| Clarification Register | `docs/product/cj/CJ-CLARIFICATION-REGISTER.md` |
| CM-12 Operational Finance | `docs/product/cj/specs/CJ-SPEC-CM-12-OPERATIONAL-FINANCE.md` |
| CM-13 Store Performance & P&L | `docs/product/cj/specs/CJ-SPEC-CM-13-STORE-PERFORMANCE-AND-PL.md` |
| CM-14 Reporting & Insights | `docs/product/cj/specs/CJ-SPEC-CM-14-REPORTING-AND-INSIGHTS.md` |
| CM-16 Administration & Configuration | `docs/product/cj/specs/CJ-SPEC-CM-16-ADMINISTRATION-AND-CONFIGURATION.md` |
| Related SPECs | CM-03, CM-04, CM-05, CM-07, CM-08, CM-09, CM-10, CM-11 |
| Project control | `docs/governance/BOP-PROJECT-CONTROL.md` |
| Logic ERP benchmark (non-governor) | `logic-erp-benchmark/*` |

**Note:** `docs/prototype/BOP-MASTER-PROTOTYPE-BLUEPRINT.md` does **not** exist. Blueprint authority is `docs/product/blueprint/MASTER-PROTYPE-BLUEPRINT.md`.

### 2.2 Product Owner accounting decisions (evidence)

| Item | Finding |
|------|---------|
| In-repo “3 December 2026” IAS approval | **Not found** (historical note) |
| **7 December 2026 Strategic Direction** | **Recorded** — proceed with focused IAS; Hybrid architecture; SPEC planning authorised — [Strategic Decision Record](./BOP-IAS-STRATEGIC-DECISION-RECORD.md) (**DEC-PO-06**) |
| Still Forbidden in **approved** SPECs until amended | Full GL / COA / journals (CM-12/13/14/16, C1, Matrix, Blueprint) |
| SPEC / implementation | **Not** authorised by Strategic Direction alone |

Closest related prior dates:

- **5 Dec 2026** — CM-12 & CM-13 Product Owner Approved (still forbid full GL until deliberately amended).
- **7 Dec 2026** — CM-14–CM-16 Approved/Accepted; Logic ERP **GAP-10** (benchmark only) — do not import full Journal/Day Book suite.

### 2.3 Current approval posture (finance stack)

| Spec | Status (per BOP-PROJECT-CONTROL) |
|------|----------------------------------|
| CJ-SPEC-CM-12 | Product Owner Approved (5 Dec 2026); Implementation Accepted (7 Dec 2026) |
| CJ-SPEC-CM-13 | Product Owner Approved (5 Dec 2026); Implementation Accepted (7 Dec 2026) |
| CJ-SPEC-CM-14 | Product Owner Approved (7 Dec 2026); Implementation Accepted (7 Dec 2026) |
| CJ-SPEC-CM-16 | Product Owner Approved (7 Dec 2026); Implementation Accepted (7 Dec 2026) |
| CM-01–CM-16 catalogue SPECs | Complete |

---

## 3. Existing accounting-related capabilities

Approved product law today is **operational finance + operational profitability**, not formal double-entry accounting.

### 3.1 What BOP already has

| Capability | Owner | Evidence |
|------------|-------|----------|
| Payment receipts (incl. CM-10-triggered) | CM-12 | CJ-C2 CM-12; OF-005/006; §11.1 |
| Supplier payments | CM-12 | OF-014/015; §11.3 |
| Customer receivables (operational) | CM-12 | OF-007–011; CM-09 displays CM-12 SoT |
| Supplier payables (operational; GRN-linked Assumed) | CM-12 | OF-012 / OF-012a; CM-05 trigger |
| Cash refunds (returns) | CM-12 | OF-003, OF-020/021; SoD-03; §11.2 |
| Expenses (recognition vs Paid cash-out) | CM-12 | OF-023a–d; CJ-33 categories |
| Ops cash-flow view (cash movements only) | CM-12 | OF-025 — **not** bank recon / GL TB |
| Store-wise & consolidated operational P&L | CM-13 | PL-003–010; Blueprint M13 / §8.4 |
| Net sales excl. tax; returns cut revenue; refund ≠ second cut | CM-13 + CJ-36 Assumed | PL-004–006; CJ-C1 §8 |
| COGS / inventory cost basis inputs | CM-05 → CM-07 → CM-13 | CJ-C1 §8; CJ-31 Assumed FIFO |
| Dashboard / report presentation of CM-12/CM-13 facts | CM-14 | RI-001–009; no formula ownership |
| Tax setup, numbering, payment modes, costing-method label | CM-16 | CFG-005/006/022/026 |
| Sale finalisation → stock + settlement coordination | CM-10 → CM-07 + CM-12 | CM-10 §11.6; OF-018/019 |
| Planned outward accounting touchpoint (system TBD) | CJ-C1 §6.3 / §14 | **CJ-37 Open** |

### 3.2 Explicit non-capabilities (approved Out / Forbidden)

| Item | Where forbidden |
|------|-----------------|
| Standalone / full general-ledger suite | Blueprint §3.2; CJ-C1 §6.2 & §8; Scope Matrix (Out A & B) |
| Chart of Accounts / journal suite | CM-12 §3.3; CM-13 §3.3; CM-14 §3.3; OF-026; PL-023 |
| Trial Balance as accounting product | OF-025 (ops cash ≠ GL TB); CM-13 vs “GL trial balance” |
| Balance Sheet / statutory financial statements | CM-13/14 exclusions |
| Bank reconciliation | CM-12/13/14 Forbidden; OF-025 |
| Cash Book / Bank Book as formal books | Not productised; ops cash view only |
| Debit-note / three-way match engines | OF-012a |
| Credit-note / store-credit product | SR-028 / OF-007 while **CJ-27 Open** |
| Invented external accounting feed product | While **CJ-37 Open** |
| Full GL permissions / accountant-GL role | CJ-C3 §1; BR-08 = ops finance, not GL suite |
| Multi-company consolidation accounting | CM-01; CJ-01 related |

### 3.3 “Voucher” language today

In CJ product docs, **voucher** appears only as a **payment tender type** (gift voucher / coupon) in sales/payment contexts — **not** as an accounting journal voucher. Legacy Layer 0 / precious-jewellery docs that describe “M10 Accounts” ledger posting are **superseded for CJ** (**DOC-01**).

Logic ERP benchmark (`GAP-10`) explicitly recommends **not importing** Journal Voucher / Day Book / TDS-GST grids into CM-12.

---

## 4. Missing capabilities (vs proposed accounting scope)

Relative to the PO analysis brief (instruction, not approved law):

| Proposed capability | Status vs approved BOP | Gap class |
|---------------------|------------------------|-----------|
| Sales / Purchase / Receipt / Payment / Contra / Journal vouchers | Missing as accounting artefacts | **Major gap** |
| Credit Note / Debit Note (accounting) | Missing; credit-note product blocked by CJ-27; debit-note engines forbidden in OF-012a | **Major + policy** |
| Automatic double-entry posting engine | Missing | **Major gap** |
| Chart of Accounts | Missing / Forbidden in current SPECs | **Major conflict** |
| General Ledger | Missing / Forbidden | **Major conflict** |
| Customer / Supplier subsidiary ledgers (accounting) | Partial: operational AR/AP in CM-12; not GL sub-ledgers | **Partial** |
| Trial Balance | Missing / Forbidden framing | **Major gap** |
| Accounting-derived P&L | Missing; ops P&L owned by CM-13 | **Conflict + design** |
| Balance Sheet | Missing | **Major gap** |
| Cash Book / Bank Book | Missing as formal books | **Major gap** |
| Multiple cash / bank account masters | Partial: payment modes; not bank account COA | **Partial** |
| Bank reconciliation | Missing / Forbidden | **Proposed — needs PO** |
| Period locking / posted-entry immutability | Partial: “no silent overwrite” in CM-12/13; not accounting periods | **Partial** |
| Voucher / Journal registers | Missing | **Major gap** |
| Manufacturing / WIP / production costing | Out of intended Phase 1 (and CJ manufacturing Out) | **Deferred (correct)** |

---

## 5. Specification conflicts

Introducing an in-product accounting subsystem **without** amending governors would conflict with approved law.

| Conflict ID | Approved position | Proposed accounting ask | Resolution required from PO |
|-------------|-------------------|-------------------------|-----------------------------|
| **CF-01** | Full GL / COA / journals **Out** (Blueprint, C1, Matrix, CM-12/13/14/16) | Build focused IAS in BOP | Amend Out → **Focused IAS In** via SPEC programme (S1). External-only path **rejected**. Optional controlled export under Hybrid (**DEC-NEW-01 = C**) |
| **CF-02** | CM-13 owns operational P&L formulas | Accounting-derived P&L from GL | Dual-view model: ops P&L (CM-13) vs accounting P&L (GL); **IAS produces** reconciliation; CM-14 presents only — **must not** create two conflicting engines without ownership split (**DEC-NEW-04**) |
| **CF-03** | CM-12 owns receipts/payments/AR/AP/expenses | Sales/Purchase/Receipt/Payment vouchers | Vouchers must be **accounting projections** of CM-12/CM-10/CM-05 events — not re-entry screens |
| **CF-04** | CJ-37 Open: external accounting system TBD | Hybrid IAS + optional export | **Hybrid settled (DEC-NEW-01 = C).** CJ-37 remains Open only for **system identity / sync timing**. Do not re-decide A/B/C |
| **CF-05** | Bank recon Forbidden | Bank Book + recon proposed | Separate PO decision on recon (**DEC-NEW-08**) |
| **CF-02a** | Dual P&L without single reconciliation owner | Ops P&L + accounting P&L | **IAS produces** reconciliation figures; **CM-13** remains ops formula SoT; **CM-14** presents only (**DEC-NEW-04**) |
| **CF-06** | Logic ERP GAP-10: do not import Journal Voucher suite | Manual journal vouchers in Phase 1 | Allow **narrow** manual journals for adjustments only; forbid Logic-style statutory voucher suite |
| **CF-07** | Credit-note Out while CJ-27 Open | Credit Note voucher | Keep deferred until CJ-27 closes; use cash refund path |
| **CF-08** | CJ-C3: no full-GL role | New accounting permissions | Extend CJ-C3 only after PO approves subsystem |

**Resolution principle (Strategic Direction):** Treat formal accounting as a **governed IAS** that **consumes** operational events, does not replace CM-10/CM-12 workflows, and requires coordinated governor/SPEC amendments — **not** silent override of current Forbidden lists. Amendments proceed only via the SPEC programme after **DEC-NEW-27** and per-artefact PO Approve.

---

## 6. Proposed additions (recommendation only)

### 6.1 Product shape

Recommend a **focused Integrated Accounting Subsystem (IAS)** — working label only; **no new CM number assigned** without PO approval.

IAS would:

1. Own Chart of Accounts, posting engine, posted journal entries, accounting periods, formal books/statements.
2. Consume approved events from CM-04/05/07/08/09/10/11/12 (and config from CM-16).
3. Leave operational registers and workflows in existing modules.
4. Leave operational P&L ownership in CM-13, with a defined reconciliation to accounting P&L.
5. Leave report **presentation** in CM-14 (CM-14 must not recalculate GL).

### 6.2 Capability additions for PO consideration

| ID | Proposed addition | Phase rec. |
|----|-------------------|------------|
| A-01 | Retail-oriented Chart of Accounts (control accounts) | Phase 1 |
| A-02 | Double-entry posting engine + immutability / reversal | Phase 1 |
| A-03 | Auto-posting from operational events (sale, receipt, payment, GRN payable, expense, refund, COGS, write-off) | Phase 1 |
| A-04 | Manual Journal Voucher (adjustments only) | Phase 1 |
| A-05 | Contra Voucher (cash ↔ bank) | Phase 1 |
| A-06 | Accounting views of Sales/Purchase/Receipt/Payment (auto-generated; no duplicate data entry) | Phase 1 |
| A-07 | GL + Cash/Bank/Customer/Supplier subsidiary ledgers | Phase 1 |
| A-08 | Trial Balance, accounting P&L, **management** Balance Sheet (reliability gated on opening balances / POL-13) | Initial IAS |
| A-09 | Cash Book, Bank Book, Voucher/Journal registers | Phase 1 |
| A-10 | Accounting periods + soft/hard period lock | Phase 1 |
| A-11 | Basic cash & bank account masters | Phase 1 |
| A-12 | Bank reconciliation | **Phase 2 candidate** (explicit PO) |
| A-13 | Credit Note / Debit Note accounting | Deferred until CJ-27 / purchase-return policy |
| A-14 | Manufacturing / WIP / advanced costing | Deferred |
| A-15 | Statutory filing automation / TDS/GST-ISD grids | Deferred / Out |
| A-16 | Multi-company consolidation | Deferred / Out (CJ-01) |

---

## 7. Scope classification

| Class | Meaning |
|-------|---------|
| **Already In (ops)** | Covered by approved CM-12/13/14/16 without GL |
| **Initial IAS release (planning scope)** | Settled by PO direction DEC-NEW-06 — still needs SPECs |
| **Deferred / Phase 2** | Settled deferred list DEC-NEW-07; bank recon still **DEC-NEW-08** |
| **Remain Out** | Full Tally-class package, manufacturing accounting, multi-company, precious-metal, payroll |

See Architecture Proposal and Decision Register D1/D2.

---

## 8. Business and technical risks

| Risk | Impact | Mitigation (product-level) |
|------|--------|----------------------------|
| **Duplicate financial recording** | Users re-enter sales/payments as vouchers → broken integrity | Mandate auto-post only; forbid manual Sales/Purchase voucher entry when source document exists |
| **Two P&L engines diverge** | Ops P&L (CM-13) ≠ accounting P&L | Define reconciliation report; shared recognition policies; escalate policy gaps (CJ-31/32/36) |
| **Silent override of Approved SPECs** | Governance breach | No SPEC/code change until PO decisions; amendment pack after approval |
| **CJ-37 ambiguity** | Hybrid chosen; system identity still Open | Export-agnostic boundary; leave CJ-37 Open until named |
| **Open tax / credit / advance policies** | Wrong postings | Gate tax ledger detail on CJ-24; credit notes on CJ-27; advances on CJ-34 |
| **Inventory valuation uncertainty** | Wrong Inventory / COGS / BS | Keep CM-07 as inventory cost SoT; IAS posts from CM-07 events; CJ-31 remains Assumed until finance confirms |
| **Scope creep to full accounting package** | Delays retail ERP value | Hard Phase 1 boundary; GAP-10 exclusions remain |
| **Permission / SoD gaps** | Weak audit | CJ-C3 extension for journal approve vs post; period lock role |

---

## 9. Related non-governor material

| Artefact | Use |
|----------|-----|
| `logic-erp-benchmark/LOGIC-ERP-BOP-BENCHMARK-REPORT.md` | Reference study only |
| `logic-erp-benchmark/BOP-LOGIC-ERP-GAP-ANALYSIS.md` | GAP-01–08 = CM-12 depth; **GAP-10 N/A = do not import full GL** |
| `logic-erp-benchmark/BOP-REFINEMENT-BACKLOG-PROPOSAL.md` | PO-review backlog; not product law |

These support “do not become Logic Accounts,” but **do not** override a future PO decision to add a **focused** IAS.

---

## 10. Verdict (post Strategic Direction)

1. BOP **already covers** operational money, obligations, expenses, and store/consolidated operational P&L.
2. BOP **does not yet cover** formal double-entry accounting — **gap remains** until SPECs + implementation.
3. PO has **settled Hybrid IAS** as Strategic Direction (**DEC-PO-06**) — material change vs current Approved Out/Forbidden language, to be resolved by a controlled SPEC amendment programme.
4. Architecture ownership (ops modules unchanged; IAS consumes events) remains the recommended model.
5. External-only path is **no longer** the selected strategy; optional export/sync is in Hybrid scope.
6. Remaining PO inputs are narrow: SPEC drafting authorisation, catalogue form, bank recon, cash/bank master owner, purchase recognition, accountant policies — see Decision Register **D2**.

**Ready for PO review of planning pack:** Yes.  
**Ready to draft SPECs:** Only after **DEC-NEW-27**.  
**Ready to amend approved SPECs / implement:** **No**.
