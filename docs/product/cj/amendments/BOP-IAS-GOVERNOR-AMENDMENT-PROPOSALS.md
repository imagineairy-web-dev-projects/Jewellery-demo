# BOP — IAS Governor Amendment Proposals (S1)

| Field | Value |
|-------|-------|
| **Document** | BOP-IAS-GOVERNOR-AMENDMENT-PROPOSALS |
| **Date** | 7 December 2026 (pre-approval correction pass) |
| **Status** | **Product Owner Approved** (7 December 2026) — binding for IAS; Cursor applies into live governors as follow-on |
| **Authority** | DEC-NEW-27 authorised SPEC drafting; DEC-PO-06 Strategic Direction |
| **Catalogue** | IAS = **named subsystem** — **no commercial CM number assigned** (DEC-NEW-02 interim B) |
| **Related** | [CJ-SPEC-IAS](../specs/CJ-SPEC-IAS-INTEGRATED-ACCOUNTING-SUBSYSTEM.md) · [Module deltas](./BOP-IAS-MODULE-DELTA-AMENDMENT-PROPOSALS.md) |

---

## How to apply

For each governor: proposed **text changes** are listed. Live files remain unchanged until PO Approves each artefact (**DEC-NEW-30** per artefact).

---

## S1-a — CJ-C1 Product Definition

### Current conflict

§6.2 Out: “Standalone general-ledger accounting suite”  
§8: “Full general-ledger posting remains out of scope; BOP may later feed an external accounting system.”  
§14: Accounting systems — outward feed; “BOP is not the GL”

### Proposed amendments

1. **§6.1 In scope** — add:
   - Focused Integrated Accounting Subsystem (IAS): retail double-entry books for BOP-originated transactions — Chart of Accounts, posting engine, ledgers, Trial Balance, accounting P&L, management Balance Sheet, Cash/Bank Books, controlled export **[Core / Planned]**

2. **§6.2 Out of scope** — replace “Standalone general-ledger accounting suite” with:
   - Full Tally-style / statutory accounting package (Day Book suites, advanced statutory filing automation, multi-company consolidation, payroll accounting, manufacturing/WIP costing)
   - Bank reconciliation (**out of draft release claim** while **DEC-NEW-08 Open** — PO decides Yes / Phase 2 / Never)

3. **§6.3 Future** — revise external accounting row:
   - External accounting export / synchronisation from **IAS** (Hybrid); target system identity remains **CJ-37 Open**

4. **§8** — add after operational finance distinctions:
   - **Accounting books (IAS):** Posted double-entry journals are the authoritative source for formal accounting statements. Operational finance (CM-12) and operational P&L (CM-13) remain distinct. IAS **consumes** operational events; it does not replace ops registers.
   - Replace “Full general-ledger posting remains out of scope” with: “Full Tally-style suite remains out of scope; **focused IAS posting is in scope** per CJ-SPEC-IAS.”

5. **§14 External touchpoints** — Accounting systems:
   - Controlled export (and later sync) of IAS outcomes; external systems must not silently modify BOP IAS postings or create duplicate BOP journals. **[Planned]**; system identity **CJ-37 Open**

### Clarifications

Do **not** close CJ-37, CJ-24, CJ-27, CJ-31, etc. in the Register via this amendment.

---

## S1-b — CJ-C2 Commercial Module Catalogue

### Proposed additions

1. **Catalogue note (not a new CM row number):**
   - **IAS — Integrated Accounting Subsystem** (named subsystem; **no CM number**). Owns focused double-entry accounting for BOP-originated transactions. Does not absorb CM-12 operational finance or CM-13 operational P&L.

2. **New subsection “IAS — Integrated Accounting Subsystem”** (parallel to CM entries, unnumbered):

| Field | Content |
|-------|---------|
| Owns | COA; posting engine; posted journals/vouchers; GL & sub-ledgers; TB; accounting P&L; management BS; Cash/Bank Books; voucher/journal registers; period controls; controlled export boundary |
| Does not own | Sales/PO/GRN/stock/payment/expense **operational documents** (CM-04–CM-12); inventory qty/cost SoT (CM-07); ops P&L formulas (CM-13); report presentation ownership (CM-14); tax rate master / org config (CM-16) |
| Boundaries | Auto-posts from operational events; no duplicate re-entry; Hybrid export optional |
| Exclusions | Manufacturing/WIP; payroll; multi-company; Credit/Debit Notes until policies; bank recon until DEC-NEW-08; full Tally suite |

3. **CM-12 boundaries** — change “Not included: full GL…” to:
   - Not included: **IAS books ownership** (IAS); bank reconciliation while **DEC-NEW-08 Open**; payroll. CM-12 remains ops SoT and **emits** accounting events to IAS.

4. **CM-13** — add: Operational P&L remains CM-13; accounting P&L is IAS; reconciliation artefact produced by IAS.

5. **CM-14** — add: May present IAS reports; must not recalculate GL or accounting P&L.

6. **Dependency diagram** — add IAS consuming events from CM-05/07/08/10/12; feeding presentation to CM-14; config from CM-16.

---

## S1-c — Prototype vs Commercial Scope Matrix

### Proposed rows

| Capability | Scope A | Scope B |
|------------|---------|---------|
| **IAS focused double-entry** (COA, engine, auto-post, journals, TB, acct P&L, management BS, Cash/Bank Books) | **Required** (Simulate depth OK where noted) | **Required** — fuller controls |
| **Controlled external accounting export** from IAS | **Simulate** | **Later** / sequenced (**CJ-37**) |
| Full Tally-style / statutory filing suite | **Out** | **Out** |
| Bank reconciliation | **Out of claim** while DEC-NEW-08 Open | **Later** only if DEC-NEW-08 Approves |
| Manufacturing / payroll / multi-company accounting | **Out** | **Out** |
| CM-12 / CM-13 ops finance & ops P&L | Unchanged Required | Unchanged Required |

Rule 3 reminder: focused IAS enters only via this PO-directed programme — not silent scope creep into full accounting package.

---

## S1-d — Master Prototype Blueprint

### Proposed amendments

1. **§3.2 Exclusions** — replace “Standalone general-ledger accounting suite” with focused wording matching CJ-C1 (Tally-style suite Out; focused IAS In).

2. **M12 Operational Finance** — replace “Do not build a full accounting general ledger…” with:
   - CM-12 remains operational finance. Formal books are owned by **IAS** (named subsystem). Do not duplicate GL inside M12 screens.

3. **§16 assumption row** “Confirm accounting integration”:
   - **Confirmed direction:** Hybrid IAS — BOP IAS is accounting SoT; optional controlled export. See CJ-SPEC-IAS / Strategic Decision Record.

4. Add brief **IAS** capability note (or Phase deliverable): COA, journals, TB, accounting P&L, management BS, Cash/Bank Books — as SPEC’d.

---

## S1-e — CJ-C3 Roles & Permissions

### Proposed additions (skeleton — thresholds remain CJ-41 Open)

1. **§1 exclusions** — change “Full general-ledger accounting suite permissions” to:
   - Full Tally-style suite permissions Out; **focused IAS permissions In** per matrix below.

2. **New capability family: IAS**

| Permission | Meaning |
|------------|---------|
| **IAS-V** | View books, TB, ledgers, statements, registers |
| **IAS-J** | Create / post manual Journal & Contra within **restricted account-class policy** (Event Contracts §7 / CJ-SPEC-IAS §6.5); not unrestricted GL |
| **IAS-Appr** | Approve manual journals above threshold |
| **IAS-Period** | Lock / unlock accounting periods |
| **IAS-COA** | Maintain Chart of Accounts. Cash/bank **account master catalogue** maintain is **CM-16** (**DEC-NEW-08a Option A Confirmed** 8 Dec 2026) — **not** IAS-COA; balances remain IAS regardless |
| **IAS-Export** | Run / approve controlled accounting exports |
| **IAS-OB** | Enter / approve opening balances & cutover journals |

3. **Role mapping (proposed)**

| Role | IAS access |
|------|------------|
| BR-01 Owner | IAS-V, IAS-Appr*, IAS-Period*, IAS-OB* |
| BR-02 Admin | IAS-COA (config); default **no** IAS-J execute (**CJ-48 Assumed**) |
| BR-03 Ops Mgr | IAS-V |
| BR-04 Store Mgr | IAS-V scoped |
| BR-08 Finance Executive | IAS-V, IAS-J†, IAS-Export; not automatic sole IAS-Appr for own journal when SoD requires separation |
| BR-09 Auditor | IAS-V only |

† Auto-post from ops is system-driven (no extra execute). Manual Journal SoD mirrors expense/refund discipline where thresholds apply (**CJ-39/42 Open**). Threshold **amounts** remain **CJ-41 Open**.

4. **BR-08 purpose** — extend: “Primary ops finance (CM-12); may View IAS and perform authorised journal/contra actions — **not** a full Tally accountant role; COA maintain typically BR-02 / Owner; recovers Failed/Pending IAS posts.”

5. **New SoD hint:** Manual journal executor ≠ independent approver for same journal when SoD requires separation (align SoD-03 pattern).

6. **Manual journal policy cross-ref:** Inventory free journals Forbidden; AR/AP/GRNI/Tax/Cash restricted as in CJ-SPEC-IAS §6.5.

### Open

Permission threshold amounts remain **CJ-41 Open**. Preferred SoD mode **CJ-42 Open**.  
Cash/bank account master catalogue owner is **CM-16** (**DEC-NEW-08a Option A**) — do not treat IAS-COA as catalogue owner.

**Role-table footnotes:** `*` = elevated / Owner-gated as policy; `†` = subject to SoD (executor ≠ independent approver for same manual journal when threshold applies).

---

## Governor amendment acceptance criteria

| ID | Criterion |
|----|-----------|
| G-AC-01 | Focused IAS In; full Tally-style suite still Out |
| G-AC-02 | Hybrid export language; CJ-37 not closed |
| G-AC-03 | No CM number assigned to IAS |
| G-AC-04 | CM-12/13/14 ownership preserved in C2 text |
| G-AC-05 | CJ-C3 IAS permission skeleton present without inventing threshold numbers |

---

## Specification submission (S1)

| Field | Value |
|-------|-------|
| Specification name / version | BOP-IAS-GOVERNOR-AMENDMENT-PROPOSALS — 7 Dec 2026 Draft |
| Modules covered | Governors C1/C2/C3, Scope Matrix, Blueprint |
| Documents referenced | Strategic Decision Record; CJ-SPEC-IAS draft; Clarification Register |
| Self-review result | Independent Reviewer **Pass with notes**; Majors on IAS-COA / bank recon Open labelling addressed |
| Dependencies | DEC-NEW-27; DEC-PO-06 |
| Unresolved decisions | DEC-NEW-08, 10; CJ-37; CJ-41/42 · **Resolved:** DEC-NEW-08a Option A (CM-16) |
| Readiness status | **Ready for Product Owner Review** (proposal — not applied to live governors) |
