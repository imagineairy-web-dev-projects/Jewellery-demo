# BOP — IAS Accounting Policy Clarification List

| Field | Value |
|-------|-------|
| **Document** | BOP-IAS-ACCOUNTING-POLICY-CLARIFICATION-LIST |
| **Date** | 7 December 2026 |
| **Audience** | Product Owner + CJ accountant / finance |
| **Status** | Validation list — **does not close** Clarification Register items |
| **Strategic basis** | [Strategic Decision Record](./BOP-IAS-STRATEGIC-DECISION-RECORD.md) |

---

## Purpose

List accounting policies that require **CJ accountant validation** before or during IAS specification. Product strategy may propose defaults; finance confirmation is required for books reliability.

Items marked **Linked CJ-*** already exist in the Clarification Register or CJ-C3 appendix — this list does **not** close them.

---

## Priority legend

| Priority | Meaning |
|----------|---------|
| **P0** | Blocks reliable posting rules in CJ-SPEC-IAS |
| **P1** | Needed for credible P&L / BS / tax lines |
| **P2** | Can ship provisional with labelled Assumed behaviour |

---

## Policy items for accountant validation

| ID | Topic | Question for accountant | Linked CJ / DEC | Proposed default (provisional) | Priority |
|----|-------|-------------------------|-----------------|--------------------------------|----------|
| **POL-01** | Inventory costing | Confirm FIFO (or other) for inventory & COGS in books | **CJ-31** Assumed; DEC-NEW-15 | FIFO per prototype Assumed | P0 |
| **POL-02** | Purchase recognition | Recognise Inventory + AP at **Complete GRN** (vs supplier invoice doc)? | DEC-NEW-10; OF-012a | At Complete GRN | P0 |
| **POL-03** | Landed cost | Which costs enter inventory vs expense? Allocation method? | **CJ-15** Assumed | Follow CM-05 receipt/landed cost Assumed | P0 |
| **POL-04** | Tax on sales | How should tax be posted (Tax Payable vs inclusive)? Imitation jewellery treatment? | **CJ-24** Open; DEC-NEW-16 | Use CM-16 configurable tax; Cr Tax Payable; provisional while CJ-24 Open | P1 |
| **POL-05** | Net sales & discounts | Gross + discount contra vs net-only in accounting P&L? | DEC-NEW-21; CM-13 PL-003 | Align to CM-13 Net Sales (excl. tax) | P1 |
| **POL-06** | Returns & refunds | Confirm single revenue cut on return; refund is cash only (no second cut)? | **CJ-36** Assumed; DEC-NEW-22 | Affirm CJ-36 for both ops and IAS | P0 |
| **POL-07** | Return COGS | Available restock reverses COGS; Hold/Damaged does not? | PL-030 | Affirm PL-030 in IAS | P0 |
| **POL-08** | Damaged / write-off | Expense vs inventory loss; when recognised? | **CJ-21** Open; DEC-NEW-18 | Provisional Inventory Write-off account; final after CJ-21 | P1 |
| **POL-09** | HO expenses | Allocate to stores in accounting P&L or keep HO-only? | **CJ-32** Open; DEC-NEW-17 | HO separately visible; no silent allocation while Open | P1 |
| **POL-10** | Expense recognition | Align with CM-12: recognise on expense date; cash on Paid once? | OF-023 | Affirm OF-023 in IAS | P0 |
| **POL-11** | Supplier advances | Include advance accounts in Phase 1 COA? | **CJ-34** Open; DEC-NEW-19 | Out of initial IAS release | P2 |
| **POL-12** | Customer credit / credit notes | Credit sales and Credit Note accounting? | **CJ-27**, **CJ-35**; DEC-NEW-13/20 | Defer Credit Note; no credit-sale product until CJ-27 | P1 |
| **POL-13** | Opening balances | Method and cutover for cash, bank, AR, AP, inventory, equity? | DEC-NEW-29 (remaining) | Required before management BS is “reliable” | P0 for BS reliability |
| **POL-14** | Equity / capital structure | Minimal capital + retained earnings adequate? | — | Minimal retail equity accounts | P1 |
| **POL-15** | Accounting periods | Financial year start; period length; who locks? | CM-16 delta / CJ-C3 period-lock role | Monthly periods; lock by authorised role | P1 |
| **POL-16** | Store dimension | Must every posting carry store/HO? Inter-store inventory value? | DEC-NEW-26 settled as store-wise where source has store | Yes where source has store; transfers ≠ P&L | P1 |
| **POL-17** | Chart of Accounts chart | Approve retail skeleton control accounts (see Architecture §5)? | — | Adopt proposed skeleton; CJ may rename codes | P1 |
| **POL-18** | External system identity | Which system for future export/sync (Tally / other)? | **CJ-37** Open | Keep Open; design export-agnostic boundary | P2 for SPEC; P0 for live sync |
| **POL-19** | Bank reconciliation | Required in initial IAS release? | **DEC-NEW-08** still open | Not assumed in or out | P2 (process) |
| **POL-20** | Manual journal approval thresholds | What amount needs second approver? | **CJ-41** (C3 appendix) | Demo thresholds until CJ-41 closes | P2 |

---

## Explicitly out of accountant scope for initial IAS

- Manufacturing / WIP / production costing  
- Payroll accounting  
- Multi-company consolidation  
- Precious-metal / bullion accounting  
- Full statutory return filing packs  

---

## How results feed SPECs

| Validation outcome | SPEC handling |
|--------------------|---------------|
| Confirmed | Mark **[Confirmed]** in CJ-SPEC-IAS / deltas |
| Provisional accept of default | Mark **[Assumed]** + link POL / CJ ID |
| Reject / alternate | Escalate to PO; update Decision Register; do not invent |

---

## Suggested validation workshop agenda (60–90 min)

1. POL-01, 02, 03, 06, 07, 10 (posting spine) — 25 min  
2. POL-04, 05, 09, 17 (P&L presentation & COA) — 20 min  
3. POL-08, 11, 12 (deferred / Open-linked) — 15 min  
4. POL-13, 14, 15 (cutover & periods / BS reliability) — 20 min  
5. POL-18, 19, 20 (external / recon / thresholds) — 10 min  

Record outcomes against Decision Register and leave Clarification Register updates to documentation governance when PO explicitly closes items.
