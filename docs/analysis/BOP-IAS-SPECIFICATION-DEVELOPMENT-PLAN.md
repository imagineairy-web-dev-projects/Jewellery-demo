# BOP — IAS Specification Development Plan

| Field | Value |
|-------|-------|
| **Document** | BOP-IAS-SPECIFICATION-DEVELOPMENT-PLAN |
| **Date** | 7 December 2026 |
| **Status** | **SPEC drafting authorised (DEC-NEW-27)** — package drafted for PO Review; live governors/SPECs not yet amended; Implementation not authorised |
| **Strategic basis** | [BOP-IAS-STRATEGIC-DECISION-RECORD.md](./BOP-IAS-STRATEGIC-DECISION-RECORD.md) |
| **Does not** | Amend governors/SPECs · Implement code · Assign CM number |

---

## 1. Goal

Produce Product Owner–approvable **business** specifications for the focused Integrated Accounting Subsystem (IAS) and the minimum delta amendments to governors and adjacent modules — without disrupting CM-01–CM-16 prototype completion.

---

## 2. Catalogue stance during SPEC work

| Item | Stance |
|------|--------|
| Working name | Integrated Accounting Subsystem (**IAS**) |
| CJ-C2 module number | **None assigned** — recommend separate commercial module later; interim “named subsystem” acceptable |
| Fold into CM-12 | **No** |

---

## 3. Dependency order (specification sequence)

Work proceeds only after PO authorises SPEC drafting (**DEC-NEW-27**). Suggested sequence:

```text
Phase S0  Strategic pack (DONE — this folder)
    │
Phase S1  Governor amendment drafts (C1 / C2 / Matrix / Blueprint Out→Focused IAS In)
    │       + CJ-C3 permission skeleton for IAS
    │
Phase S2  CJ-SPEC-IAS (core) — COA, engine, vouchers, ledgers, periods, audit, statements
    │
Phase S3  Integration annexes / delta SPECs (event contracts):
    │       CM-10, CM-12, CM-05, CM-07, CM-08  (posting producers)
    │       CM-13 (ops P&L SoT; dual-P&L delta; no GL post; consume IAS reconciliation)
    │       CM-14 (presentation of IAS reports; no calc)
    │       CM-16 (periods, numbering, cash/bank masters, COA maintain)
    │       CM-03 / CM-09 (party refs only; notes)
    │
Phase S4  External export boundary (Scope B / Simulate) — controlled export; not full sync
    │
Phase S5  Spec Reviewer → PO Approve each artefact → only then Implementation Planned
```

**Parallelism:** S1 may start first; S2 depends on S1 scope language; S3 can draft in parallel once S2 voucher/event model is stable; S4 after S2 export section outline.

**DEC-NEW-27 authorised 7 December 2026** — S1–S5 drafting in progress / submitted for PO Review.

---

## 4. Artefact checklist

| ID | Artefact | Type | Depends on | Acceptance |
|----|----------|------|------------|------------|
| S1-a | CJ-C1 delta — focused IAS In; full Tally-suite still Out; hybrid feed | Governor draft | Strategic record | PO Approve |
| S1-b | CJ-C2 — IAS catalogue entry (named subsystem or future CM-xx TBD) | Governor draft | DEC-NEW-02 residual | PO Approve |
| S1-c | Scope Matrix — focused IAS row; statutory/recon still Out or Later | Governor draft | S1-a | PO Approve |
| S1-d | Blueprint note — accounting integration confirmed as IAS Hybrid direction | Blueprint draft | Strategic record | PO Approve |
| S1-e | CJ-C3 — IAS View / Journal / Period lock / COA maintain; SoD | Governor draft | DEC-NEW-24 residual thresholds | PO Approve |
| S2 | **CJ-SPEC-IAS** (or interim name) — full business SPEC | New SPEC | S1 scope | Spec Reviewer → PO Approve |
| S3-a | CJ-SPEC-CM-10 delta — sale/return accounting events | Delta | S2 | PO Approve |
| S3-b | CJ-SPEC-CM-12 delta — ops finance emits events; Forbidden lists amended | Delta | S2 | PO Approve |
| S3-c | CJ-SPEC-CM-05 / CM-07 / CM-08 deltas — GRN/cost/stock events | Delta | S2 | PO Approve |
| S3-d | CJ-SPEC-CM-13 delta — ops P&L SoT; dual-P&L; no GL; reference IAS-produced reconciliation | Delta | S2 | PO Approve |
| S3-e | CJ-SPEC-CM-14 delta — IAS report presentation | Delta | S2 | PO Approve |
| S3-f | CJ-SPEC-CM-16 delta — periods, masters, numbering, locks | Delta | S2 | PO Approve |
| S4 | Export boundary section (in IAS SPEC or thin annex) | Spec section | S2; CJ-37 remains Open for target system | PO Approve |
| S5 | Cross-module transaction contract note (IAS events) | Analysis/contract | S2–S3 | Reviewer |

---

## 5. CJ-SPEC-IAS — required content outline

(For drafting when authorised; not drafted in this pack.)

1. Purpose & business problems  
2. Boundaries vs CM-12 / CM-13 / CM-14 / CM-16 / external systems  
3. In / Out / Deferred (align Strategic Record §5)  
4. Chart of Accounts model & control accounts  
5. Double-entry engine rules (balance, idempotency, lifecycle, reversal, periods)  
6. Voucher types & auto vs manual rules  
7. Event integration contracts (per module)  
8. Ledgers & reports (incl. management BS caveats)  
9. Ops ↔ Accounting P&L reconciliation  
10. External export boundary  
11. Permissions (CJ-C3 hooks)  
12. Audit & numbering  
13. Acceptance criteria  
14. Open items / Assumed policies (link Policy Clarification List)  
15. Non-goals (Tally clone, manufacturing, payroll, etc.)

---

## 6. Existing specifications requiring amendment (inventory)

| Spec / governor | Why amend | Timing |
|-----------------|-----------|--------|
| CJ-C1 | Out→Focused IAS In; hybrid external | S1 |
| CJ-C2 | Catalogue IAS | S1 |
| CJ-C3 | Accounting permissions | S1 |
| Scope Matrix | IAS row; keep full Tally/statutory Out | S1 |
| Blueprint | Confirm accounting integration = IAS Hybrid | S1 |
| CM-12 | Remove absolute Forbidden GL; retain ops ownership; event emit | S3 |
| CM-13 | Dual P&L; reconciliation consumer | S3 |
| CM-14 | Present IAS reports; still no calc; amend Forbidden where needed | S3 |
| CM-16 | Periods, cash/bank masters, COA admin, numbering | S3 |
| CM-10 | Accounting event on Finalise / Complete Return | S3 |
| CM-05 | GRN complete → purchase recognition event | S3 |
| CM-07 | COGS / inventory value events | S3 |
| CM-08 | Write-off / adjust events; transfers non-P&L | S3 |
| CM-03 / CM-09 | Notes only — party SoT unchanged | S3 light |
| Clarification Register | **Do not close** items here; may add cross-refs when PO closes | Ongoing |

**CM-11, CM-15:** Minimal/no body change unless alert hooks desired later (non-critical).

---

## 7. Integration contract principles (for S2/S3)

| Principle | Rule |
|-----------|------|
| Operational SoT | Unchanged owning module |
| Accounting SoT | IAS posted journals |
| Trigger | Approved completion/recognition event |
| Auto voucher | Projection of posting set — no re-key of source doc |
| Idempotency | `sourceModule + sourceDocumentId + eventType` |
| Reversal | Ops reversal → IAS reversing journal; history preserved |
| Duplicate protection | Reject second post for same key |
| External | Export reads IAS; never writes silent posts |

Detailed per-module contracts: see Architecture Proposal (updated) §8.

---

## 8. Parallelism with prototype roadmap

| Stream | Owner | Constraint |
|--------|-------|------------|
| Defect resolution / prototype validation | Antigravity / QA | **Continue uninterrupted** |
| IAS documentation / SPEC planning | Cursor Product Strategist | Docs only under `docs/analysis/` until SPEC drafting authorised |
| IAS SPEC drafting | Cursor | Only after PO authorises S1+ |
| IAS implementation | Antigravity | Only after PO Approves SPECs |

---

## 9. Definition of done for this planning pack

- [x] Strategic decision recorded  
- [x] Hybrid architecture recorded  
- [x] Decision register updated (settled vs remaining)  
- [x] Gap / Architecture / Impact updated  
- [x] This SPEC development plan  
- [x] Accountant policy clarification list  
- [x] Spec Reviewer on planning pack (prior)  
- [x] PO authorises SPEC drafting (DEC-NEW-27)  
- [x] S1–S4 draft artefacts produced  
- [x] Spec Reviewer on SPEC package (**Pass with notes**; Majors fixed)  
- [ ] PO Approve artefacts (DEC-NEW-30)  
- [ ] Apply texts to live governors/SPECs  
- [ ] AG implementation (blocked until PO Approve SPECs)  

**Package index:** `docs/product/cj/amendments/README.md`
