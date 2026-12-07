# BOP IAS — Pre-Approval Correction Resolution Table

| Field | Value |
|-------|-------|
| **Date** | 7 December 2026 |
| **Reviewer** | Independent Spec Reviewer — [Pass with notes](daf72a3b-0248-4fa5-b2de-36016cbd8c99) |
| **Package** | Four IAS draft artefacts (live approved SPECs/code untouched) |

---

## Finding-by-finding resolution

| Finding ID | Document & section affected | Change made | Remaining assumption / open decision | Reviewer outcome |
|------------|----------------------------|-------------|--------------------------------------|------------------|
| **F1** GRN / GRNI / invoice / AP / payment | Event Contracts §3; CJ-SPEC-IAS §5.2 (2010 GRNI), §6.6, §8; Module deltas S3-c | Distinguished goods receipt, inventory, GRNI, invoice, ops AP, accounting AP, payment; Option A Assumed vs B GRNI documented with treatments and CM-05/CM-12 relationship | **DEC-NEW-10 Open**; Assumed A; Option B needs invoice artefact if chosen | **Addressed** |
| **F2** Sale/receipt double-post | Event Contracts §4; CJ-SPEC-IAS vouchers §7–8, IAS-AC-06a/b; Module deltas S3-a/S3-b | FULL_TENDER / PARTIAL / CREDIT_OPEN; multi-tender; embedded vs subsequent RCPT; SR-01…05; no second revenue/cash | **CJ-27** credit-sale product still Open | **Addressed** |
| **F3** Expense recognise/settle | Event Contracts §5; CJ-SPEC-IAS §8, IAS-AC-06c; Module deltas S3-b | Examples A–E: immediate Paid, Unpaid, later Paid, duplicate prevention, reversal; OF-023 aligned | — | **Addressed** |
| **F4** Returns / discounts / tax | Event Contracts §6; CJ-SPEC-IAS §8, IAS-AC-06d/14/16; Module deltas S3-a | Authoritative CM-10/CM-07 snapshot payload; no IAS discount re-proration; partial/multi returns; refund ≠ second revenue cut | Hold/Damaged further GL **Open** (CJ-21 / POL-08); CJ-24 tax Open | **Addressed** |
| **F5** Manual journal restrictions | Event Contracts §7; CJ-SPEC-IAS §6.5, AE-012; Governor S1-e IAS-J | Restricted AR/AP/GRNI/Inventory/Tax/Cash; party required; Inventory free journal Forbidden; Contra preferred for cash↔bank | **CJ-41** thresholds not invented; SoD CJ-39/42 Open | **Addressed** |
| **F6** Failed posting / reconciliation | Event Contracts §8; CJ-SPEC-IAS §6.2/§6.4, AE-011, IAS-AC-06f/07 | Pending / Posted / Failed; retry; visibility; recovery; optional CM-15 alert; no false atomicity claim | Period-lock “zero Failed” **Assumed** | **Addressed** |

---

## Cross-cutting checks (Reviewer)

| Check | Outcome |
|-------|---------|
| Hybrid IAS preserved | Pass |
| Dual P&L; IAS owns reconciliation; CM-14 presentation | Pass |
| DEC-NEW-08 / 08a Open | Pass (S1 bank-recon Open wording aligned after Minor) |
| No CN/DN, bank recon claim, manufacturing, payroll | Pass |
| No live SPEC / code edits | Pass |

---

## Package status

| Layer | Status |
|-------|--------|
| Specification drafts | **Ready for final Product Owner Review** |
| PO Approval / live apply | **Not done** |
| Implementation (AG) | **Not authorised** |
