# BOP IAS — Scope A Implementation Plan (Antigravity)

| Field | Value |
|-------|-------|
| **Document** | BOP-IAS-IMPLEMENTATION-PLAN |
| **Date** | 7 December 2026 |
| **Status** | **Implementation Planned** — coding not started under this plan |
| **Authorisation** | CJ-SPEC-IAS **Product Owner Approved** 7 December 2026; PO directed prepare for AG implement |
| **Engineering Lead** | Antigravity (final integration ownership) |
| **Cursor** | No application code |

---

## 1. Spec approval confirmation

| Artefact | Status |
|----------|--------|
| [CJ-SPEC-IAS](../../product/cj/specs/CJ-SPEC-IAS-INTEGRATED-ACCOUNTING-SUBSYSTEM.md) | **Product Owner Approved** |
| [Governor amendment proposals](../../product/cj/amendments/BOP-IAS-GOVERNOR-AMENDMENT-PROPOSALS.md) | **PO Approved** (binding for IAS programme) |
| [Module delta proposals](../../product/cj/amendments/BOP-IAS-MODULE-DELTA-AMENDMENT-PROPOSALS.md) | **PO Approved** (binding for IAS programme) |
| [Event contracts](../../product/cj/amendments/BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS.md) | **PO Approved** (binding posting contracts) |

**Conflict rule:** Where pre-IAS approved CM-12/13/14/16 text still says “full GL Forbidden,” **IAS package prevails** for IAS scope until Cursor applies S1/S3 into live bodies.

**Do not** invent bank recon, Credit/Debit Notes, manufacturing, payroll, or close Open clarifications in code.

---

## 2. Scope A depth (implement)

From CJ-SPEC-IAS + Event Contracts:

1. COA skeleton + control accounts (incl. provisional GRNI 2010 unused unless DEC-NEW-10 B later).
2. Double-entry engine: balance check, Draft/Pending/Posted/Failed/Reversed, idempotency, audit.
3. Auto-post from events: SALE-FINAL, RETURN-COMPLETE, GRN-COMPLETE (Assumed A), RCPT (non-embedded), SUP-PAY, EXP-REC, EXP-PAID, REFUND coordination, stock write-off events.
4. Manual Journal (restricted accounts) + Contra.
5. Ledgers/views + TB, accounting P&L, management BS (reliability gate), Cash/Bank Books, registers.
6. Ops↔Accounting P&L reconciliation artefact (IAS produces); CM-14 presentation hooks.
7. Opening balance / cutover support (BS unreliable until complete).
8. Controlled export boundary (simulate: export batch + status — not full Tally sync).
9. Period lock hooks; numbering series.
10. Permissions hooks aligned to proposed IAS-* family (simulate with existing role model where needed).

---

## 3. Explicitly out of this sprint

- Bank reconciliation (DEC-NEW-08 Open)
- Credit/Debit Note vouchers
- Manufacturing / payroll / multi-company
- Inventing DEC-NEW-10 Option B invoice document
- Closing CJ-24/27/31/32/34/35/37/41 etc.
- Precious-metal accounting
- Claiming cross-store atomicity without durable Pending/retry

---

## 4. Recommended file ownership (non-overlapping)

| Owner | Files / areas (propose; Engineering Lead may adjust) |
|-------|------------------------------------------------------|
| **Business Logic** | `js/core/` accounting store/posting engine; event emitters from existing transaction paths; idempotency; COA seed; period helpers |
| **Frontend** | New IAS screens (COA, journals, TB, ledgers, Cash/Bank Books, reconciliation, OB, export simulate); sidebar nav entries |
| **Integration (Lead)** | Wire CM-10/12/05/07/08 completion paths → emit events; CM-14 report shells; no duplicate SoTs |
| **QA** | `tests/ias-*.js` (or equivalent); regression full suite; browser scenarios below |

Avoid two agents editing the same file without Lead assignment.

**Likely touch points (illustrative — confirm in repo):** `sidebar.js`, new `accounting*.html` / `js/...`, `js/core/transactions.js` / sale/grn/finance completion handlers, `dashboard`/reports presentation, `tests/`.

---

## 5. Task sequence

| Phase | Tasks | Depends |
|-------|-------|---------|
| **P0 Foundation** | COA model + seed; journal line structure; post/reverse/idempotency; Pending/Posted/Failed | — |
| **P1 Auto sales path** | SALE-FINAL + COGS; settlement classes; embedded receipt guard | P0 |
| **P2 Auto finance path** | EXP-REC/PAID; RCPT; SUP-PAY; refund coordination | P0 |
| **P3 Purchase path** | GRN-COMPLETE Assumed A (Cr AP); CM-12 payable still ops | P0 |
| **P4 Stock path** | Write-off/adjust value posts; transfers no P&L | P0 |
| **P5 Manual** | Contra; restricted Journal; OB cutover | P0 |
| **P6 Statements** | TB, acct P&L, management BS gate, books, registers, reconciliation artefact | P1–P5 |
| **P7 Config/UI** | Periods, numbering, sidebar, permissions simulate | P0 |
| **P8 Export simulate** | Export batch + status (CJ-37 system unnamed) | P6 |
| **P9 Integration harden** | Failed queue UX; retry; no silent hide | P1–P5 |
| **P10 QA** | Automated + browser + regression | P9 |

---

## 6. Open clarifications constraining demos

| ID | Demo constraint |
|----|-----------------|
| DEC-NEW-10 | Implement **Assumed A** (Cr AP at GRN); do not build invoice→GRNI path unless PO closes B |
| DEC-NEW-08 / 08a | No bank recon (**08 Open**); **08a Option A** = CM-16 owns catalogue commercially; **Scope A** keeps pooled 1000/1010 (no multi-master catalogue build unless separately authorised); balances from postings |
| CJ-24 | Tax lines from CM-16 config; provisional |
| CJ-27 | No Credit Note; CREDIT_OPEN only if ops already allows outstanding |
| CJ-21 | Hold/Damaged: no Available COGS reverse; further GL minimal/Open |
| CJ-31 | Use CM-07 FIFO Assumed costs |
| CJ-32 | HO expenses separately visible; no silent allocation |
| CJ-37 | Export-agnostic simulate only |
| CJ-41 | Demo journal Appr threshold only |

---

## 7. Integration risks

| Risk | Mitigation |
|------|------------|
| Duplicate SALE + RCPT cash | SR-01…05; `embeddedInSaleId` |
| Second expense on Paid | OF-023; EXP-PAID clears liability only |
| Second revenue on refund | Return snapshot + cash-only refund |
| Ops vs IAS drift | Pending/Failed visible; reconciliation report |
| Inventory free journals | Forbid in manual journal UI/validation |
| Breaking existing CM-10/12 Accepted flows | Additive events; do not rewrite ops SoT registers |

---

## 8. QA expectations

### Automated

- New IAS unit/integration suite covering IAS-AC-01…16 (as applicable to Scope A).
- Full regression suite must remain green (current 118+ tests baseline — re-run and record).

### Browser scenarios (minimum)

1. Finalise full-tender sale → Sales voucher Posted; no duplicate RCPT cash.  
2. Partial sale → AR on SALE-FINAL; later receipt Cr AR only.  
3. Complete GRN → Inventory + AP (Assumed A); supplier payment reduces AP.  
4. Expense Unpaid then Paid → expense once; cash on Paid.  
5. Return Available → sales returns + COGS reverse; refund no second revenue cut.  
6. Unbalanced manual journal rejected; Inventory line rejected on free journal.  
7. Failed post visible; retry idempotent.  
8. Management BS shows unreliable until OB marked complete.  
9. CM-13 ops P&L still works; IAS reconciliation view available.  
10. Export simulate produces batch with status.

Record only suites/scenarios actually run in the completion report.

---

## 9. Handover to Antigravity

**Invoke:** `docs/governance/antigravity/agents/engineering-planner.md` + this plan → then Frontend / Business Logic / QA skills as sequenced.

**Stop conditions:** Do not implement Open-as-Closed; do not expand to Tally suite; escalate DEC-NEW-10 if Option B demanded mid-sprint.

**Acceptance:** Scope A Implementation Planned → In Development → QA → Independent review → PO Acceptance (separate gate).
