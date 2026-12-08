# BOP — IAS Module Delta Amendment Proposals (S3)

| Field | Value |
|-------|-------|
| **Document** | BOP-IAS-MODULE-DELTA-AMENDMENT-PROPOSALS |
| **Date** | 7 December 2026 (pre-approval correction pass) |
| **Status** | **Product Owner Approved** (7 December 2026) — binding for IAS deltas; Cursor applies into live CM SPECs as follow-on |
| **Basis** | [CJ-SPEC-IAS](../specs/CJ-SPEC-IAS-INTEGRATED-ACCOUNTING-SUBSYSTEM.md) · [Event contracts](./BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS.md) |
| **Governance** | DEC-NEW-27; DEC-PO-06; no Clarification Register closures; no code |

---

## Application rule

Each section lists **proposed textual/rule changes** to insert into the named approved SPEC after PO Approve. Until then, live SPECs remain authoritative as currently Approved.

---

## S3-a — CJ-SPEC-CM-10 Sales & Billing

### Add / change

1. **Boundary:** CM-10 continues to own sale/return documents; does **not** own GL posting.
2. **On Finalise Sale:** emit `SALE-FINAL` with settlement class (`FULL_TENDER` / `PARTIAL` / `CREDIT_OPEN`), tender lines by mode, AR remainder, net/tax/discount from invoice snapshot, COGS hooks from CM-07.
3. **Embedded settlement:** Mark CM-12 receipt rows created in sale coordination with `embeddedInSaleId` so IAS does not double-post cash (Event Contracts SR-01…05).
4. **On Complete Return:** emit `RETURN-COMPLETE` carrying authoritative snapshot: original prices, allocated invoice discount, line discounts, tax reversal, refund amount, inspection outcomes, CM-07 inventory/COGS reverse values, partial-return line ids. IAS must **not** re-prorate discounts.
5. **Hold/Damaged:** PL-030 Available restock only for COGS reverse; further Hold/Damaged GL **[Open]** CJ-21.
6. **Credit Note product:** Forbidden while **CJ-27 Open**.
7. **Exclusions:** No manual Sales Voucher re-entry.

### Acceptance

| ID | Criterion |
|----|-----------|
| CM10-IAS-01 | Successful Finalise triggers exactly one IAS sale posting set (idempotent) |
| CM10-IAS-02 | No manual Sales voucher required |
| CM10-IAS-03 | Partial/credit open remainder posts to AR; subsequent receipts are Cr AR only |
| CM10-IAS-04 | Return payload includes snapshot fields listed above |

---

## S3-b — CJ-SPEC-CM-12 Operational Finance

### Add / change

1. Replace absolute Forbidden “Full GL / COA / journal suite” with:
   - CM-12 does **not own** IAS books; formal COA/journals/GL are **IAS**.
   - CM-12 **emits** accounting events for receipts, supplier payments, refunds, expense recognise/Paid, and payable recognition coordination.
2. Bank reconciliation remains **out of draft release claim** while **DEC-NEW-08 Open** — ops cash-flow ≠ bank recon (**OF-025** retained).
3. Retain ownership of ops registers and AR/AP operational balances (including OF-012a payable from GRN).
4. Event emits: `RCPT` (with `embeddedInSaleId` when sale-coordinated), `SUP-PAY`, `EXP-REC`, `EXP-PAID`, refund linked to return.
5. **OF-023** mapping: immediate Paid → expense+cash once; Unpaid → expense+liability; later Paid → clear liability only; duplicate Paid prevented.
6. IAS AR/AP (+ GRNI if DEC-NEW-10 Option B) reconcilable to CM-12; CM-12 remains ops SoT for CM-09/CM-03 panels.
7. Scope B feed → IAS controlled export (**CJ-37** Open for system).

### Acceptance

| ID | Criterion |
|----|-----------|
| CM12-IAS-01 | Supplier payment posts IAS Payment effect without re-key |
| CM12-IAS-02 | Expense recognise/Paid follows OF-023 once-each semantics in IAS |
| CM12-IAS-03 | CM-12 screens remain ops SoT |
| CM12-IAS-04 | Embedded sale receipts do not cause second IAS cash/revenue post |

---

## S3-c — CJ-SPEC-CM-05 / CM-07 / CM-08

### CM-05 Goods Receipt

1. On **Complete GRN**, emit `GRN-COMPLETE` with quantities (Accepted/Damaged/Hold), per-unit receipt costs, supplier, store/location.
2. **DEC-NEW-10 Open:** Draft Assumed Option A = IAS Cr Supplier Payables; Option B = Cr GRNI then later invoice→AP. CM-12 ops payable per OF-012a continues regardless.
3. Distinguish goods receipt (CM-05), inventory recognition (CM-07), ops payable (CM-12), accounting AP/GRNI (IAS), supplier payment (CM-12).
4. No CM-05 payables ledger; no debit-note engine; no supplier invoice document invented while Option B unapproved.

### CM-07 Inventory Management

1. Remain SoT for qty and cost basis/valuation/COGS amounts.
2. Emit / expose cost amounts for: sale COGS, Available-restock COGS reverse, write-off/adjust value exits.
3. IAS must not invent alternate cost figures.

### CM-08 Stock Operations

1. Transfers: default **no** revenue/COGS IAS P&L post.
2. Write-off / adjust completion: emit `STOCK:{id}:{type}` with cost impact for IAS (**CJ-21 Open** for final classification).
3. No cash posting in CM-08.

### Acceptance

| ID | Criterion |
|----|-----------|
| CM05-IAS-01 | Complete GRN → one Purchase posting set (Assumed recognition) |
| CM07-IAS-01 | COGS amounts used by IAS equal CM-07 figures for the event |
| CM08-IAS-01 | Transfer does not create Sales/COGS P&L journals |

---

## S3-d — CJ-SPEC-CM-13 Store Performance & P&L

### Add / change

1. Retain exclusive ownership of **operational** P&L formulas (PL-*).
2. Add: **Accounting P&L** is owned by IAS; not a replacement for CM-13.
3. Add: **Ops↔Accounting reconciliation** artefact is **produced by IAS**; CM-13 does not redefine it; CM-13 may deep-link/consume.
4. Replace Forbidden “full GL” absolute with: CM-13 does not post GL / does not own COA; IAS does.
5. Retain PL-023 posture on statutory packs; management BS is IAS (not CM-13).

### Acceptance

| ID | Criterion |
|----|-----------|
| CM13-IAS-01 | CM-13 formulas unchanged by IAS presence |
| CM13-IAS-02 | Reconciliation not calculated as a second engine inside CM-13 |

---

## S3-e — CJ-SPEC-CM-14 Reporting & Insights

### Add / change

1. Catalogue may **present** IAS reports (TB, accounting P&L, management BS, Cash/Bank Books, registers, reconciliation) labelled as accounting sources.
2. **RI rule:** CM-14 must not independently recalculate GL balances or accounting P&L.
3. Amend Forbidden “Full GL / journal suite” to: CM-14 does not **own** or **post** GL; presentation of IAS outputs allowed after IAS SPEC Approves.
4. Bank recon presentation remains out while DEC-NEW-08 Open.
5. External accounting feed invention while CJ-37 Open → defer to IAS export boundary (simulate).

### Acceptance

| ID | Criterion |
|----|-----------|
| CM14-IAS-01 | IAS figures displayed equal IAS outputs (no alternate formula) |
| CM14-IAS-02 | Ops P&L tiles still consume CM-13 only |

---

## S3-f — CJ-SPEC-CM-16 Administration & Configuration

### Add / change

1. Extend config ownership candidates: accounting period calendar; IAS document numbering series; period lock policy hooks; COA maintain permission binding; opening-balance period flag.
2. Cash/bank **account master catalogue** — owner **[Confirmed] DEC-NEW-08a Option A = CM-16** (8 Dec 2026); payment modes remain CFG-026 (≠ masters); Scope B multi-account; Scope A pooled 1000/1010; balances remain IAS.
2a. **Follow-on (non-blocking for 08a):** when commercial multi-account is in scope, CM-10 / CM-12 settlement that moves cash/bank money must identify the applicable Active CM-16 Bank/Cash Account Master **in addition to** payment mode — apply as targeted consumer deltas to CJ-SPEC-CM-10 / CM-12 (do not invent settlement UX here).
3. Amend CFG-021 “no full GL invented” → “no Tally-style suite invented; focused IAS configured per CJ-SPEC-IAS”.
4. Costing-method label remains CJ-31 Assumed (not closed).
5. Admin default no finance Execute (**CJ-48 Assumed**) extends to no default IAS-J.

### Acceptance

| ID | Criterion |
|----|-----------|
| CM16-IAS-01 | Period lock prevents new IAS posts into locked period |
| CM16-IAS-02 | Numbering series exist for Journal/Contra/OB/Export batch |
| CM16-IAS-03 | Scope B Bank/Cash Account Master catalogue owned in CM-16; modes remain CFG-026; IAS balances reference masters; Scope A pooled posture not broken |

---

## S3-light — CM-03 / CM-09

### Notes only (minimal)

1. Party masters unchanged.
2. Outstanding **ops** panels still read **CM-12**.
3. Optional later: display accounting sub-ledger balance from IAS **alongside**, never inventing zero when unavailable.
4. IAS must not create parallel customer/supplier masters.

---

## CM-04 / CM-11

- **CM-04:** Confirm no accounting recognition on PO (commitment only) — note in delta if needed.
- **CM-11:** Confirm no historical IAS post on price/discount master change.

---

## Non-critical enhancements (separate backlog — not mandatory IAS)

Do not mix into IAS mandatory AC: Logic ERP REF attachments, recurring expense templates, bill-by-bill matching (post CJ-27/34), etc.

---

## Specification submission (S3)

| Field | Value |
|-------|-------|
| Specification name / version | BOP-IAS-MODULE-DELTA-AMENDMENT-PROPOSALS — 7 Dec 2026 Draft |
| Modules covered | CM-05, 07, 08, 10, 12, 13, 14, 16 (+ notes 03/09/04/11) |
| Self-review result | Independent Reviewer **Pass with notes** (package-level) |
| Readiness status | **Ready for Product Owner Review** (proposals — live SPECs untouched) |
| Unresolved | DEC-NEW-08, 10; CJ-* Open/Assumed as listed in CJ-SPEC-IAS §14 · **Resolved:** DEC-NEW-08a Option A (CM-16) |
