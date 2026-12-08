# BOP — Accounting PO Decision Register

| Field | Value |
|-------|-------|
| **Document** | BOP-ACCOUNTING-PO-DECISIONS |
| **Date** | 7 December 2026 (revised after IAS Strategic Direction) |
| **Status** | Living decision register — **Strategic Direction recorded**; SPEC/implementation not authorised |
| **Strategic record** | [BOP-IAS-STRATEGIC-DECISION-RECORD.md](./BOP-IAS-STRATEGIC-DECISION-RECORD.md) |
| **Companion docs** | [Gap](./BOP-ACCOUNTING-SCOPE-GAP-ANALYSIS.md) · [Architecture](./BOP-ACCOUNTING-ARCHITECTURE-PROPOSAL.md) · [Impact](./BOP-ACCOUNTING-MODULE-IMPACT-MATRIX.md) · [SPEC Plan](./BOP-IAS-SPECIFICATION-DEVELOPMENT-PLAN.md) · [Policies](./BOP-IAS-ACCOUNTING-POLICY-CLARIFICATION-LIST.md) |

---

## How to use this register

| Column | Meaning |
|--------|---------|
| **ID** | Stable decision ID |
| **PO decision** | Recorded choice or `_Pending_` |
| **Date / evidence** | Direction / chat / control-log |

**Rules**

- Do **not** re-ask decisions already settled in Section D1.
- Do **not** silently close Clarification Register items.
- Strategic Direction ≠ SPEC approval ≠ implementation approval.

---

## Section A — Prior context

### A1 — Earlier analysis instruction

| ID | Statement | Evidence | Notes |
|----|-----------|----------|-------|
| **DEC-PO-01** | Evaluate accounting capabilities (vouchers, GL, statements, etc.) | Analysis brief 7 Dec 2026; no in-repo 3 Dec decision found | Superseded in effect by **DEC-PO-06** strategic proceed |

### A2 — Binding approved ops finance law (still in force until SPECs amended)

| ID | Statement | Evidence | Notes |
|----|-----------|----------|-------|
| **DEC-PO-02** | CM-12 approved without full GL | 5 Dec 2026 | Must be amended in S3 after IAS SPEC |
| **DEC-PO-03** | CM-13 owns operational P&L | 5 Dec 2026 | Preserved under dual-P&L decision |
| **DEC-PO-04** | CM-14/15/16 Forbidden full GL / bank-rec / statutory | 7 Dec 2026 | Amend selectively when IAS SPECs approved |
| **DEC-PO-05** | CM-01–CM-16 catalogue SPECs complete | BOP-PROJECT-CONTROL | No silent new CM number |

### A3 — Strategic Direction (this update)

| ID | Statement | Evidence | Notes |
|----|-----------|----------|-------|
| **DEC-PO-06** | Proceed with focused **IAS**; Hybrid architecture; SPEC planning authorised; not blanket SPEC/impl approval | PO direction 7 Dec 2026 | See Strategic Decision Record |

---

## Section B — Existing approved constraints (still require formal amendment)

| ID | Constraint | Implication under IAS direction |
|----|------------|----------------------------------|
| **LAW-01…LAW-07** | Full GL / COA / journals Forbidden in governors & SPECs | **Conflict until S1/S3 amendments PO-approved** — do not ignore; amend deliberately |
| **LAW-08 / LAW-09** | Credit Note / Debit Note limits | Affirmed: remain deferred |
| **LAW-10** | No Logic-style full journal suite | Affirmed: narrow journals only |
| **LAW-11** | Legacy M10 not CJ authority | Unchanged |

---

## Section C — Open / Assumed clarifications (unchanged — not closed)

CJ-15, CJ-21, CJ-24, CJ-27, CJ-31, CJ-32, CJ-33, CJ-34, CJ-35, CJ-36, **CJ-37**, CJ-37a, CJ-39, and CJ-C3 appendix CJ-41/42/48 remain as in the Clarification Register / C3 appendix.

**CJ-37 note:** Hybrid IAS+export **reshapes intent** (BOP IAS is books SoT; external is optional consumer) but the Register item stays **Open** until PO names the system / timing.

---

## Section D1 — Settled by Product Owner direction (7 December 2026)

Do **not** ask the PO to re-decide these.

| ID | Decision | PO choice | Evidence |
|----|----------|-----------|----------|
| **DEC-NEW-01** | In-product IAS vs external-only vs hybrid | **C — Hybrid**: BOP-owned IAS authoritative; optional controlled external export/sync | PO direction §2 |
| **DEC-NEW-03** | Amend governors Out→Focused IAS In (via SPEC programme) | **Yes — when SPECs drafted & PO-approved** (direction authorises planning toward amendment, not silent rewrite now) | PO direction §1, §8 |
| **DEC-NEW-04** | Ops vs accounting P&L | **A — Dual**: CM-13 ops; IAS accounting; reconciliation required; CM-14 presents only | PO direction §5 |
| **DEC-NEW-05** | CJ-37 reshape | **Hybrid path**: keep Open for system identity; export boundary in scope; full sync later | PO direction §2, §3F |
| **DEC-NEW-06** | Initial IAS release functional set | **Approved as planning scope**: vouchers (6 types), engine, COA, GL/sub-ledgers, auto-post, manual journal, TB, acct P&L, management BS, Cash/Bank Books, audit/periods, controlled exports | PO direction §3, §6 |
| **DEC-NEW-06a** | Balance Sheet type | **Management Balance Sheet** (not statutory filing pack); **not reliable** until opening balances & required A/L/E established | PO direction §3E, §6 |
| **DEC-NEW-07** | Deferred list | **Confirmed deferred**: manufacturing/RM/WIP/production costing, payroll, multi-company, advanced statutory filing, complex banking, advanced instruments, advanced cost centres/budgeting | PO direction §6 |
| **DEC-NEW-09** | Auto vouchers when source exists | **Implied / affirmed**: integrate, do not duplicate operational SoT — auto-post from ops; no second independent recording | PO direction §4 |
| **DEC-NEW-11** | Manual Journal in initial release | **Yes** (with permissions) | PO direction §3B |
| **DEC-NEW-12** | Contra in initial release | **Yes** | PO direction §3A |
| **DEC-NEW-13** | Credit Note / Debit Note | **Defer** — subject to existing return/credit/supplier policies; not approved capabilities now | PO direction §3A |
| **DEC-NEW-14** | Posted immutability | **Yes** — controlled reversal/correction; audit trail | PO direction §3B |
| **DEC-NEW-23** | One legal entity Phase 1 | **Yes** (no multi-company) | PO direction §6 deferred multi-company |
| **DEC-NEW-25** | CM-14 no independent accounting calc | **Affirmed** | PO direction §5 |
| **DEC-NEW-26** | Store-wise reporting | **Remain available** (per architecture principles / prior pack) | PO direction preserves module model |
| **DEC-NEW-28** | Authorise Antigravity implementation? | **Yes — Scope A Implementation Planned** (7 Dec 2026; not Accepted) | PO “Approved. Please prepare for AG to implement” |

---

## Section D2 — Remaining decisions that still need PO input

Only items **not** settled by the strategic direction.

| ID | Decision question | Options | Analyst recommendation | PO decision | Date / evidence |
|----|-------------------|---------|------------------------|-------------|-----------------|
| **DEC-NEW-02** | Catalogue form for IAS | **A)** Future separately numbered commercial module (number TBD later) · **B)** Named subsystem without number (interim OK) · **C)** Fold into CM-12 (**rejected** by direction) | Prefer **A** long-term; use **B** during SPEC drafting; **do not invent CM number** | _Pending_ | |
| **DEC-NEW-08** | Bank reconciliation in initial IAS release? | Yes / Phase 2 / Never in BOP | **Phase 2** unless accountant requires earlier | _Pending_ — **do not silently include or exclude as approved** | |
| **DEC-NEW-08a** | Cash/bank account **master catalogue** owner | **A)** CM-16 · **B)** IAS admin under CM-16 permissions | **A or B**; balances always IAS; modes ≠ bank masters | **Approved — Option A (CM-16)** (8 Dec 2026). Formalisation pack **PO Approved** 8 Dec 2026; **AG Implementation Planned**. Balances / postings / Cash Book / Bank Book / OB remain **IAS**. Payment modes remain **CFG-026** (≠ masters). Multiple cash and bank accounts required. Bank recon remains **DEC-NEW-08 Open**. | PO formalise 8 Dec 2026; PO “Approved” + AG implement 8 Dec 2026 |
| **DEC-NEW-10** | Purchase accounting recognition point | **A)** Complete GRN · **B)** New supplier invoice doc · **C)** Payment only | **A** | _Pending_ (accountant POL-02) | |
| **DEC-NEW-15…22** | Accountant policies | See [Policy Clarification List](./BOP-IAS-ACCOUNTING-POLICY-CLARIFICATION-LIST.md) | Validate defaults | _Pending finance_ | |
| **DEC-NEW-24** | Extend CJ-C3 for IAS roles/permissions (detail) | Approve permission skeleton in S1 draft | **Yes** — draft for PO with SPEC | _Pending detailed matrix_ | |
| **DEC-NEW-27** | Authorise **SPEC drafting** (S1–S5) now? | Yes / Not yet | **Yes** recommended after this pack review | **Yes — authorised** | PO direction 7 Dec 2026 (IAS SPEC drafting authorisation) |
| **DEC-NEW-29** | Opening balance / cutover approach for management BS reliability | Define workshop with accountant (POL-13) | Required before claiming BS reliability | _Pending_ | |
| **DEC-NEW-30** | Authorise **amendment of approved SPECs/governors** after drafts ready? | Yes per artefact / Blanket no | **Per artefact PO Approve** (no blanket) | **Yes — IAS package Approved** (7 Dec 2026); amend pack binding; Cursor to apply live S1/S3 texts as follow-on | PO “Approved” + prepare AG | |
| **DEC-NEW-28** | Authorise Antigravity implementation? | Yes / Not yet | After SPECs PO-approved | **Yes — Scope A Implementation Planned** (not Accepted) | PO “Approved. Please prepare for AG to implement” 7 Dec 2026 | |

---

## Section E — Conflict resolution status

| Conflict | Resolution under direction |
|----------|----------------------------|
| **CF-01** GL Out vs IAS | Proceed Hybrid IAS; amend governors via SPEC programme (**not** silent override) |
| **CF-02** Two P&Ls | Dual + IAS-produced reconciliation; CM-14 presents |
| **CF-03** Duplicate vouchers | No second ops SoT; auto accounting from events |
| **CF-04** CJ-37 | Reshape to export/sync from IAS; keep Open for system ID |
| **CF-05** Bank recon | Still **DEC-NEW-08** |
| **CF-06** Full journal suite | Narrow Journal Voucher only |
| **CF-07** Credit/Debit notes | Deferred |
| **CF-08** Roles | Draft in S1; DEC-NEW-24 |

---

## Section F — Checklist (updated)

### Settled — no re-ask

- [x] DEC-NEW-01 Hybrid IAS  
- [x] Dual P&L (DEC-NEW-04)  
- [x] Initial functional scope (DEC-NEW-06 / 06a / 07)  
- [x] Contra + Journal yes; Credit/Debit Note defer  
- [x] DEC-NEW-28 — AG Implementation Planned authorised

### Still needed from PO (short)

1. [x] **DEC-NEW-27** — Authorise SPEC drafting — **Done**  
2. [ ] **DEC-NEW-02** — Affirm named subsystem for now (drafting used interim B; no CM number)  
3. [ ] **DEC-NEW-08** — Bank reconciliation stance  
4. [x] **DEC-NEW-08a** — Cash/bank master owner — **Option A (CM-16)** Approved 8 Dec 2026  
5. [ ] **DEC-NEW-10** — GRN vs invoice recognition (or defer to accountant workshop)  
6. [ ] Accountant workshop on POL-01…20 outcomes  
7. [ ] **DEC-NEW-30** — Approve SPEC package artefacts (governors, CJ-SPEC-IAS, deltas)  

### Later / follow-on

- [x] DEC-NEW-28 / DEC-NEW-30 — SPECs Approved; AG Implementation Planned
- [ ] Cursor apply S1/S3 texts into live governors/CM SPECs (hygiene; IAS pack already binding)
- [ ] AG In Development → QA → Independent review → PO Acceptance

---

## Section G — Recording template

```text
Decision ID: DEC-NEW-xx
PO choice: …
Date: …
Evidence: …
Clarifications closed? None / List (only if PO explicitly closes)
```

---

## Status summary

| Category | State |
|----------|--------|
| Strategic Direction | **Recorded (DEC-PO-06)** |
| Settled planning decisions | D1 table |
| Remaining PO / accountant inputs | D2 table |
| Clarifications closed by this pack | **None** |
| Approved SPEC bodies amended | **None** |
| Implementation authorised | **No** |

---

## Spec Reviewer notes

| Pass | Scope | Result |
|------|-------|--------|
| 7 Dec 2026 (initial pack) | Analysis pack v1 | Pass with notes — Majors fixed |
| 7 Dec 2026 (strategic update) | This revised pack | **Pass with notes** ([Specification Reviewer](9ec11d96-5b53-4b03-a2c5-a190eda516e7)); Majors F-01–F-05 addressed in-pack |
