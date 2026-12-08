# BOP — Accounting Requirements & Module Impact Matrix

| Field | Value |
|-------|-------|
| **Document** | BOP-ACCOUNTING-MODULE-IMPACT-MATRIX |
| **Date** | 7 December 2026 (revised — IAS Strategic Direction) |
| **Status** | **Strategic Direction aligned** — requirements mapped for SPEC planning; SPECs not amended |
| **Strategic record** | [BOP-IAS-STRATEGIC-DECISION-RECORD.md](./BOP-IAS-STRATEGIC-DECISION-RECORD.md) |
| **Companion docs** | [Gap](./BOP-ACCOUNTING-SCOPE-GAP-ANALYSIS.md) · [Architecture](./BOP-ACCOUNTING-ARCHITECTURE-PROPOSAL.md) · [PO Decisions](./BOP-ACCOUNTING-PO-DECISIONS.md) · [SPEC Plan](./BOP-IAS-SPECIFICATION-DEVELOPMENT-PLAN.md) |

**Legend**

| Column | Meaning |
|--------|---------|
| **Owning** | Product owner under Hybrid IAS direction |
| **Consumers** | Modules that read or display |
| **Existing SPEC affected** | Approved docs that will need amendment (not yet amended) |
| **New SPEC required** | Y/N — new IAS SPEC and/or delta SPECs |
| **Dependencies** | Clarifications / modules |
| **Phase** | Initial IAS release / Deferred / Ops remains |
| **Approval status** | Governance status of the *requirement* |

Approval status values: `Approved ops law` · `Forbidden in current SPECs (amend via programme)` · `Strategic Direction — planning scope` · `Open clarification` · `Remaining PO/accountant decision`

---

## 1. Capability matrix

| Req ID | Requirement | Owning | Consumers | Existing SPEC affected | New SPEC required | Dependencies | Phase | Approval status |
|--------|-------------|--------|-----------|------------------------|-------------------|--------------|-------|-----------------|
| R-01 | Payment receipts / settlement records | CM-12 | CM-09, CM-14, IAS | CM-12 (integration hooks only) | IAS posting contract | CM-10 | Ops exists / IAS Phase 1 | Approved ops law + IAS rec. |
| R-02 | Supplier payments | CM-12 | CM-03, CM-14, IAS | CM-12 | IAS posting contract | — | Ops / IAS Phase 1 | Approved ops law + IAS rec. |
| R-03 | Customer receivables (ops) | CM-12 | CM-09, CM-14 | CM-12 | — | CJ-27, CJ-35 | Ops | Approved ops law |
| R-04 | Supplier payables (ops) | CM-12 | CM-03, CM-14 | CM-12 OF-012a | — | CM-05, CJ-34 | Ops | Approved ops law (Assumed OF-012a) |
| R-05 | Expenses + Paid cash-out | CM-12 | CM-13, CM-14, IAS | CM-12 | IAS posting | CJ-33, CJ-32 | Ops / IAS Phase 1 | Approved ops law |
| R-06 | Cash refunds | CM-12 | CM-10, CM-14, IAS | CM-12 | IAS posting | SoD-03, CJ-41 | Ops / IAS Phase 1 | Approved ops law |
| R-07 | Ops cash-flow view | CM-12 | CM-14 | — | — | — | Remain ops | Approved ops law |
| R-08 | Operational store/consolidated P&L | CM-13 | CM-14 | — | Reconciliation annex (IAS produces; CM-13 formula SoT; CM-14 presents) | CJ-31, CJ-32, CJ-36 | Remain ops | Approved ops law |
| R-09 | Report presentation (ops) | CM-14 | — | CM-14 catalogue deltas if IAS reports added | Optional | — | Phase 1 present IAS | Approved ops law |
| R-10 | Tax / numbering / payment modes / costing label | CM-16 | All | CM-16 extend for periods/COA perms | Y (delta) | CJ-24, CJ-31 | Phase 1 config | Approved ops law |
| R-11 | Chart of Accounts | **IAS** | CM-16 (admin), CM-14 | CM-12/13/14/16 Forbidden lists; C1; Blueprint; Matrix | **Y — IAS SPEC** | POL-17 | Initial IAS | Strategic Direction — planning scope |
| R-12 | Double-entry posting engine | **IAS** | — | Same Forbidden lists | **Y** | Event contracts | Initial IAS | Strategic Direction — planning scope |
| R-13 | Auto accounting postings | **IAS** | — | CM-05/07/08/10/12 posting annexes | **Y** | Idempotency rules | Initial IAS | Strategic Direction — planning scope |
| R-14 | Manual Journal Voucher | **IAS** | CM-14 | Narrow only (not Logic Day Book suite) | **Y** | CJ-C3 | Initial IAS | Strategic Direction — planning scope |
| R-15 | Contra Voucher | **IAS** | — | — | **Y** | Cash/bank masters | Initial IAS | Strategic Direction — planning scope |
| R-16 | Sales Voucher (auto view) | **IAS** | CM-14 | CM-10 integration | **Y** | CM-10 | Initial IAS | Strategic Direction — planning scope |
| R-17 | Purchase Voucher (auto view) | **IAS** | CM-14 | CM-05/12 | **Y** | OF-012a, CJ-15, DEC-NEW-10 | Initial IAS | Strategic Direction — planning scope |
| R-18 | Receipt / Payment Voucher (auto) | **IAS** | CM-14 | CM-12 | **Y** | — | Initial IAS | Strategic Direction — planning scope |
| R-19 | Credit Note voucher | Deferred | — | CM-10 SR-028; CM-12 OF-007 | Later | **CJ-27** | Deferred | Open clarification |
| R-20 | Debit Note voucher | Deferred | — | CM-12 OF-012a | Later | Purchase return policy | Deferred | Deferred by PO direction |
| R-21 | General Ledger | **IAS** | CM-14 | Forbidden lists until amended | **Y** | R-11/12 | Initial IAS | Strategic Direction — planning scope |
| R-22 | Customer / Supplier sub-ledgers | **IAS** | CM-09/03 display optional | Must reconcile CM-12 | **Y** | CM-03, CM-09 | Initial IAS | Strategic Direction — planning scope |
| R-23 | Cash / Bank ledgers & books | **IAS** | CM-14 | Books ≠ bank recon | **Y** | Cash/bank masters | Initial IAS | Strategic Direction — planning scope |
| R-24 | Trial Balance | **IAS** | CM-14 | Amend “not GL TB” framing via programme | **Y** | R-21 | Initial IAS | Strategic Direction — planning scope |
| R-25 | Accounting P&L | **IAS** | CM-14; reconcile CM-13 | CM-13 dual-P&L delta | **Y** | CJ-36, CJ-32 | Initial IAS | Strategic Direction — planning scope |
| R-26 | Management Balance Sheet | **IAS** | CM-14 | Reliability gated on opening balances (**DEC-NEW-06a**, POL-13) | **Y** | Equity / cutover | Initial IAS | Strategic Direction — planning scope |
| R-27 | Voucher / Journal registers | **IAS** | CM-14 | — | **Y** | — | Initial IAS | Strategic Direction — planning scope |
| R-28 | Accounting periods + lock | **IAS** + CM-16 config | All posters | CM-16 | **Y** | CJ-C3 | Initial IAS | Strategic Direction — planning scope |
| R-29 | Cash & bank **account master catalogue** | **CM-16** owns catalogue (**DEC-NEW-08a Option A Approved** 8 Dec 2026); **balances = IAS only**; modes remain CFG-026 (≠ masters); commercial multi-account; Scope A stays pooled 1000/1010 | CM-12 modes/tenders only (commercial settlement references masters) | CM-16 catalogue + IAS balances | **Y** | CFG-026; CFG-028 | Commercial (Scope B); not Scope A mandatory | **Settled** — Option A |
| R-30 | Bank reconciliation | **IAS** | — | Forbidden today; **DEC-NEW-08** | Later if approved | R-23 | Undecided | Remaining PO decision |
| R-31 | External accounting **export** (Hybrid) | **IAS** boundary | External system | CJ-C1 §14; CM-12/14; CJ-37 | Export section in IAS SPEC | **CJ-37** Open for system ID | Initial IAS (export only) | Strategic Direction — planning scope |
| R-32 | Manufacturing / WIP accounting | — | — | Manufacturing Out | N | — | Deferred | Remain Out |
| R-33 | Multi-company consolidation | — | — | CM-01 / CJ-01 | N | CJ-01 | Deferred | Remain Out |
| R-34 | Bill-by-bill AR/AP matching | CM-12 (ops) | — | Logic REF-01 | Optional CM-12 delta | CJ-27, CJ-34 | Phase 2 | Recommendation (benchmark) |

---

## 2. Module impact summary

| Module | Impact if IAS approved | SPEC change type | Risk if ignored |
|--------|------------------------|------------------|-----------------|
| **CM-01** | Legal entity / store dims for books; still one entity | Minor clarification | Wrong consolidation assumptions |
| **CM-03** | Supplier party for sub-ledger; no GL ownership | Integration note | Duplicate supplier balances |
| **CM-04** | Confirm no PO accounting recognition | Clarification only | Accrual creep |
| **CM-05** | Emit accounting event on Complete GRN | Annex + IAS contract | AP/Inventory mismatch |
| **CM-07** | Cost/COGS events feed IAS; remain valuation SoT | Annex | Double inventory ledgers |
| **CM-08** | Write-off/adjust events; transfers non-P&L | Annex | False P&L from transfers |
| **CM-09** | Customer party; outstanding still CM-12 for ops | Note | Fake zero balances |
| **CM-10** | Sale/return events drive auto Sales vouchers | Annex | Manual sales re-entry |
| **CM-11** | No historical posting on price change | None material | — |
| **CM-12** | Remain ops SoT; remove/amend Forbidden GL language **only if PO amends**; emit events | **Major amendment** | Ownership blur |
| **CM-13** | Remain ops P&L; add reconciliation to accounting P&L | **Material amendment** | Dual P&L conflict |
| **CM-14** | Add presentation of IAS reports; keep no-calc rule | Catalogue + rules | Shadow GL in reports |
| **CM-15** | Optional alerts on period lock / failed post | Minor | — |
| **CM-16** | Periods, COA admin, numbering, locks, perms | **Material amendment** | Uncontrolled COA |
| **CJ-C1/C2/C3** | Scope In for focused IAS; module row; roles | **Governor amendment** | Illegal scope |
| **Blueprint / Matrix** | Revise Out → **Focused IAS In** (Hybrid); do not retain full-GL Out + external-only as alternate strategy | **Governor amendment** | Spec vs product mismatch |
| **IAS (new)** | Full accounting SPEC | **New SPEC** | — |

---

## 3. Clarification linkage (do not close)

| Clarification | Status | Effect on accounting requirements |
|---------------|--------|-----------------------------------|
| **CJ-15** | Assumed | Landed cost → Inventory/AP posting basis |
| **CJ-21** | Open | Write-off / damaged accounting treatment |
| **CJ-24** | Open | Tax Payable / tax lines in sales journals |
| **CJ-27** | Open | Blocks Credit Note / credit-sale accounting |
| **CJ-31** | Assumed | COGS / inventory method provisional |
| **CJ-32** | Open | HO expense in accounting P&L allocation |
| **CJ-33** | Assumed | Expense COA mapping |
| **CJ-34** | Open | Advances / terms; supplier sub-ledger depth |
| **CJ-35** | Open | Credit limit enforcement (ops; not GL itself) |
| **CJ-36** | Assumed | Net sales / refund vs revenue cut — both P&Ls |
| **CJ-37** | Open | Hybrid settled; Open for **system ID / sync timing**; export boundary in IAS SPEC |
| **CJ-39** | Open (Register) | SoD for journal approve vs ops refund/expense |
| **CJ-41 / CJ-42 / CJ-48** | Open/Assumed in **CJ-C3 appendix** (not yet Register body rows) | Journal thresholds; SoD mode; Admin must not default to finance Execute |

---

## 4. Recommended specification workstream

See [BOP-IAS-SPECIFICATION-DEVELOPMENT-PLAN.md](./BOP-IAS-SPECIFICATION-DEVELOPMENT-PLAN.md) phases **S1–S5**.

1. Strategic Direction — **recorded** (DEC-PO-06).
2. PO authorises SPEC drafting (**DEC-NEW-27**).
3. Governor drafts (Focused IAS In; Hybrid export) + CJ-SPEC-IAS + deltas.
4. Spec Reviewer → **per-artefact PO Approve**.
5. Only then Implementation Planned for Antigravity.

**Do not** start Antigravity implementation from this matrix alone.  
**Do not** invent a CM number here.
