# CJ-SPEC-CM-08 — Stock Operations

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-08 — Stock Operations  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Spec Reviewer Major + Minors 1–5 closed (5 December 2026): **partial/shortage receive** Scope A Assumed rules (received qty → destination Available; shortfall remains In Transit until authorised Adjustment/Damage Post; transfer status Partial vs Received; receive never writes off; org total changes only via Adjust/Damage Post); **excess on receive** Assumed = block over-receive; **In Transit** keyed at **source** location (SKU × location × status — consume-contract with CM-07); removed “clean receive” ambiguity (every receive preserves org total); AC §18 mapped 1:1 to Blueprint Scenario C steps 1–8; §22/submission refreshed. **Product Owner Approved 5 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; findings closed). CM-08 implementation authorised (Implementation Planned). **Approved CM-01–CM-07 bodies and CJ-C* governors were not amended.**

**Purpose:** Define implementation-ready business requirements for governed stock-changing **process documents** other than supplier receipt and customer sale — Stock Transfer, Stock Count, Stock Adjustment and Damaged stock disposition. CM-08 **owns** those operational documents and **triggers** authorised outcomes into CM-07; it does **not** own the live stock ledger, GRNs, location masters, sales documents, cash or selling-price policy.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M8; Phase 5; Scenario C) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** inventory governance (§10); transaction integrity (§9) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-08 module definition; inventory impact; transaction note |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-08 matrix); SoD (§8); CJ-41 / CJ-42 / CJ-45 |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-08 Required A/B; Scenario C = CM-08 + CM-07 + CM-01 |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | CJ-18, 19, 20, 21, 22, 39 (+ CJ-41, 42, 45 in CJ-C3) |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | Location master; WH ↔ Store for Scenario C |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | SKU identity; piece-tracking flag |
| [CJ-SPEC-CM-05](./CJ-SPEC-CM-05-GOODS-RECEIPT.md) | GRN ownership — CM-08 does not own intake |
| [CJ-SPEC-CM-07](./CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md) | Live ledger; reflects CM-08 posts; count baseline = system on-hand |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows (not final CJ policy) |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-08 is the **operational control layer** for stock custody and quantity changes that are not supplier goods receipt and not customer sale.

It answers: *How do we move stock between locations, reconcile physical counts to the system, correct quantities with reasons, and dispose of damaged stock — without forking a second inventory ledger?*

**Operational problems it solves**

1. Moving stock between warehouse and stores without duplicating or losing organisation total.  
2. Physical counts with no controlled path from counted qty back to the live ledger.  
3. Informal quantity edits without reason, approval or audit.  
4. Damaged goods left ambiguous (still Available, or silently written off).  
5. Blurring process documents (CM-08) with the live ledger (CM-07), intake (CM-05) or sales (CM-10).

---

## 2. Business Objectives

1. Support Blueprint **Scenario C**: WH → Store transfer (Central Warehouse → Park Street) with correct source reduction, in-transit, destination increase and **unchanged organisation total**.  
2. Own **Stock Transfer**, **Stock Count**, **Stock Adjustment** and **Damaged stock** process documents end-to-end.  
3. **Trigger** CM-07 ledger reflects on authorised dispatch / receive / count-complete / adjust-post / damage-post — never maintain a parallel qty store.  
4. Honour transfer lifecycle **Draft → Dispatched / In Transit → Partially Received (if applicable) → Received** (**[Confirmed]** Blueprint / CJ-C2; Partial **[Assumed]** Scope A).  
5. Reconcile physical count to **CM-07 system on-hand** baseline; post variances only via controlled adjustment outcomes.  
6. Require **reason codes** on adjustments (**CJ-19 Open** — Assumed demo labels); require approval when material (**CJ-20 / CJ-41 Open** — simulate, **no invented % or rupee gates**).  
7. Support Damaged on-hand path with simple write-off / return-to-supplier disposition (**CJ-21 Open** — Assumed).  
8. Honour **CJ-18 Assumed**: dispatch at source, then destination receive.  
9. Soft-simulate cross-store transfer approval (**CJ-45 Open**) without inventing commercial value gates.  
10. Apply CJ-C3 CM-08 permissions and SoD (creator ≠ sole approver when approval required — **CJ-39 / CJ-42 Open**).

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Stock Transfer Register  
- Create / edit Draft Stock Transfer  
- Transfer Details  
- **Dispatch** transfer (source Available → In Transit at **source** location; org total unchanged)  
- **Receive** transfer at destination (full or **partial**): received qty In Transit↓ (source) → destination Available↑; **org total unchanged** on every receive  
- **Partial / shortage receive** Assumed rules (§5.6): shortfall remains In Transit until authorised Adjustment/Damage Post; receive never writes off  
- **Excess on receive** Assumed: **block** over-receive (qty > remaining In Transit) — record-only excess without closing Opens (§5.7)  
- Transfer shortage / discrepancy recording on receive (controlled; shortfall closed only via Adjust/Damage Post)  
- Physical Stock Count document (create, enter counted qty, reconcile to system baseline)  
- Count Complete → controlled variance outcome (posts via CM-07 reflect)  
- Stock Adjustment document with controlled reason codes  
- Adjustment Post (with approval when material — simulated)  
- Damaged Stock Register / document  
- Damage Post: move to Damaged and/or simple write-off / return disposition (**CJ-21 Assumed** simple paths)  
- Approvals on adjustments / counts / damage / cross-store transfer when narrative requires — **soft / simulate**; no invented numeric thresholds  
- Source and destination locations selected **only** from **CM-01**  
- Scenario C path: **Warehouse ↔ Store** (Central Warehouse ↔ Park Street)  

### 3.2 In scope — Scope B **[Scope B]**

- Full commercial approval thresholds after **CJ-20 / CJ-41** close  
- Confirmed SoD mode after **CJ-39 / CJ-42** close  
- Confirmed cross-store transfer approval policy after **CJ-45** close  
- Richer count frequency / tolerance policy after **CJ-22** close  
- Full damaged disposition policy after **CJ-21** close  
- Confirmed final adjustment reason catalogue after **CJ-19** close  
- Stronger dual-control and exception analytics  

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Live stock balances, cost basis, movement history store | **CM-07** (CM-08 triggers; CM-07 reflects) |
| Goods Receipt / Complete GRN | **CM-05** |
| Location / store / warehouse master | **CM-01** (CM-08 selects only) |
| Product / SKU master; piece-tracking flag | **CM-02** |
| Barcode print / issuance | **CM-06** |
| Sale / return / held-sale documents | **CM-10** |
| Selling price / discount policy | **CM-11** |
| Cash, payables, receivables | **CM-12** |
| Final reason-code / threshold **configuration ownership** | **CM-16** (+ CM-08 execution); Open items remain Open |
| Creating stock by printing a barcode | **Forbidden** |
| Creating stock by Draft transfer or Draft count | **Forbidden** |
| Treating transfer as purchase / sale / cash | **Forbidden** |
| Inventing numeric approval % or rupee gates while CJ-20 / CJ-41 / CJ-45 Open | **Forbidden** |
| Gold/silver / HUID / bullion / manufacturing stock | Out of domain |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-08

| Record | Description |
|--------|-------------|
| **Stock Transfer** | Process document: source, destination, lines, lifecycle status, dispatch/receive attribution |
| **Stock Count** | Process document: location, lines, system baseline snapshot reference, counted qty, variance outcome |
| **Stock Adjustment** | Process document: location, SKU/lines, qty delta, reason code, approval state |
| **Damaged stock record / disposition** | Process document: damaged qty move and/or write-off / return disposition |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Location identity (source / destination / count location) | **CM-01** |
| Product / SKU identity; piece-tracking flag | **CM-02** |
| System on-hand baseline (SKU × location × on-hand status) | **CM-07** (read for count / availability checks) |
| Availability for dispatch (Available qty at source) | **CM-07** (read) |
| Reason-code catalogue / threshold hooks (config) | **CM-16** (when present); demo Assumed labels until **CJ-19** closes |
| Numbering, SoD mode hooks | **CM-16** / CJ-C3 |

### 4.3 Posts into (does not own ledger)

| Outcome | Effect owner |
|---------|--------------|
| Transfer Dispatch | **CM-07** reflects Available↓ **source**; In Transit↑ at **source** (SKU × location × status) |
| Transfer Receive (full or partial) | **CM-07** reflects In Transit↓ at **source**; Available↑ **destination** for **received qty only**; org total unchanged |
| Count Complete (variance) | **CM-07** reflects authorised qty change (may change org total) |
| Adjustment Post | **CM-07** reflects authorised qty / status change (may change org total — including closing transfer shortfall In Transit) |
| Damage Post | **CM-07** reflects Available→Damaged and/or write-off reduction (may change org total — including closing transfer shortfall) |

### 4.4 Config vs core (CJ-C1 §3.2) **[Confirmed]**

| Concern | Class |
|---------|-------|
| Transfer lifecycle Draft → Dispatched/In Transit → Received (with Partial Received when applicable) | **Core** |
| Org total unchanged on **every** transfer dispatch and **every** receive (full or partial) | **Core** |
| In Transit balance keyed at **source** location (SKU × location × status) | **Assumed** Scope A consume-contract with **CM-07** |
| Partial/shortage: shortfall stays In Transit until Adjust/Damage Post; receive never writes off | **Assumed** Scope A |
| Excess on receive: block over-receive | **Assumed** Scope A (does not close Opens) |
| Count reconciles to system on-hand (CM-07) | **Core** |
| Adjustments require reason; material need approval | **Core** principle; **thresholds Open** |
| Dispatch then destination receive | **Assumed** (**CJ-18**) |
| Demo reason labels | **Assumed** demo (**CJ-19 Open**) |
| Numeric thresholds / tolerances | **Open** (**CJ-20**, **CJ-22**, **CJ-41**) |
| Damaged disposition depth | **Open** (**CJ-21**) — simple Assumed paths for Scope A |
| Cross-store transfer approval value gates | **Open** (**CJ-45**) — soft simulate |
| SoD mode default | **Open** (**CJ-39**, **CJ-42**) |

---

## 5. Transfer Model and Scenario C

### 5.1 Lifecycle **[Confirmed]** / partial status **[Assumed]** Scope A

```
Draft → Dispatched / In Transit → Partially Received (if applicable) → Received
```

| Status | Meaning | Ledger impact |
|--------|---------|---------------|
| **Draft** | Transfer planned; not yet custody-changing | **None** |
| **Dispatched / In Transit** | Left source; nothing yet received at destination | Source Available↓; In Transit↑ at **source**; **org total unchanged** |
| **Partially Received** **[Assumed]** | At least one receive posted; remaining qty still In Transit (shortfall and/or not-yet-received) | Cumulative received qty: In Transit↓ source → destination Available↑; remainder stays In Transit; **org total unchanged** on each receive |
| **Received** | Transfer closed for custody: **no remaining In Transit** for this transfer (all qty received at destination **or** shortfall closed via authorised Adjustment/Damage Post) | Final receive: same as above for received qty; shortfall closure (if any) is **not** a receive — see §5.5 |
| **Cancelled** (from Draft only, typical) | Abandoned before dispatch | **None** if never dispatched |

Completed **Received** transfers are not silently re-edited; corrections use governed adjusting / reversing paths (**CJ-C1 §9 element 12**).

### 5.2 Scenario C geometry **[Confirmed]**

Blueprint Scenario C and CM-01:

1. Stock exists at **Central Warehouse** (typically after CM-05 Complete — prerequisite for demo narrative).  
2. Create transfer **WH → Park Street Store**.  
3. Dispatch → verify source reduction and In Transit.  
4. Receive at Park Street → verify destination increase.  
5. Verify **organisation total** unchanged (no duplication, no loss).

**Source and destination must be selected from CM-01 only.** CM-08 must not invent location identities. Scenario C required model is **Warehouse ↔ Store**, not stockroom-to-stockroom as the acceptance path.

### 5.3 Custody rules **[Confirmed]**

| Rule | Statement |
|------|-----------|
| Org total | **Every** Dispatch and **every** Receive (full or partial) **must not** change total organisation on-hand quantity — there is no special “clean receive” exception |
| Availability | Destination Available increases **only** for **received qty** on Receive |
| In Transit | After Dispatch, qty is In Transit — not Available at source or destination |
| Not finance | Transfer is **not** a sale, purchase, or cash event |
| Not intake | Transfer is **not** a GRN |

### 5.4 In Transit keying — consume-contract with CM-07 **[Assumed]** Scope A

| Item | Treatment |
|------|-----------|
| Balance key | **In Transit** is held as **SKU × location × on-hand status** with **location = transfer source** (same CM-07 key shape as Available / Damaged / Hold) |
| Dispatch | Source **Available**↓; source **In Transit**↑ |
| Receive | Source **In Transit**↓; destination **Available**↑ (received qty only) |
| Consume-contract | CM-08 must trigger reflects that CM-07 can apply without inventing a second In Transit location identity or a parallel qty store |
| Forbidden | Keying In Transit at destination, at a phantom “in-transit location”, or outside SKU × location × status while claiming CM-07 compliance in Scope A |

This is **Assumed Scope A** alignment with approved CM-07 balance shape — it does **not** amend the CM-07 body.

### 5.5 Partial / shortage receive **[Assumed]** Scope A

| Rule | Statement |
|------|-----------|
| **Received portion** | Received qty leaves **In Transit** (source) and becomes **Available** at destination |
| **Shortfall** | Unreceived / shortage qty **remains In Transit** (source-keyed) until closed by an authorised **Adjustment Post** or **Damage Post** (or a later receive of the remaining qty) |
| **Receive never writes off** | Transfer Receive **must not** reduce organisation total and **must not** silently delete shortfall qty |
| **Org total change** | Organisation total for the SKU changes **only** when an authorised **Adjustment Post**, **Damage Post**, or **Count Complete** variance posts through CM-07 — **not** on Dispatch or Receive |
| **Status — partial** | After a receive that leaves remaining In Transit on the transfer → document status **Partially Received** |
| **Status — fully Received** | Document → **Received** only when **no remaining In Transit** remains for the transfer lines (all dispatched qty received at destination, **or** shortfall closed via authorised Adjust/Damage Post so In Transit for the transfer is zero) |
| **Linked adjust/damage** | Shortage closure documents should reference the transfer; reason from Assumed demo set (e.g. Shrinkage / Damage Write-off) |

Named alternate holding buckets beyond **In Transit** are **not** introduced in Scope A (would require CM-07 status set change). Shortfall holding = **In Transit** until Adjust/Damage Post.

### 5.6 Excess on receive **[Assumed]** Scope A

| Item | Treatment |
|------|-----------|
| Scope A Assumed | **Block over-receive** — received qty on a line must not exceed **remaining In Transit** for that transfer line |
| Alternative not adopted as Assumed | “Record-only excess” without a closed Clarification — **not** Assumed for Scope A |
| Opens | Does **not** close any Clarification Register row; commercial overage / claim policy remains for later decision if needed |
| Blocks build? | **No** — block is safe Assumed behaviour |

### 5.7 Dispatch then receive **[Assumed]** via **CJ-18**

| Item | Treatment |
|------|-----------|
| Register status | **Assumed** (Clarification Register) |
| Prototype behaviour | **Dispatch at source, then destination receive** — two-step custody |
| Blocks build? | **No** — Assumed for Scope A; do not invent alternate single-step auto-receive as closed CJ policy |

### 5.8 Cross-store transfer approval **[Open]** via **CJ-45**

| Item | Treatment |
|------|-----------|
| Register status | **Open** (CJ-C3) |
| Safe Scope A behaviour | **Simulate / soft** approval narrative for cross-store transfers when demo requires oversight (e.g. BR-03 / BR-04 / BR-01) |
| Forbidden | Inventing rupee or quantity **gates** as closed CJ policy |
| Blocks build? | **No** — soft simulate; do not close CJ-45 |

---

## 6. Count, Adjustment and Damage Models

### 6.1 Physical count **[Confirmed]** / **[Open]** policy depth

| Topic | Rule |
|-------|------|
| Baseline | **System on-hand** in **CM-07** (SKU × location × on-hand status) at count time |
| Ownership | Count **document** and variance calculation = **CM-08**; ledger apply = **CM-07** reflect only |
| Variance post | Only via authorised Count Complete / linked Adjustment outcome — **no** silent ledger edit |
| Frequency / tolerance | **CJ-22 Open** — Scope A = **ad hoc** counts; **do not invent** tolerance % |
| Approval | Material variances need approval narrative (**CJ-20 Open**) — simulate; no invented thresholds |

### 6.2 Adjustment reason codes **[Open]** / **[Assumed]** demo labels via **CJ-19**

Final CJ reason catalogue is **Open**. Scope A uses **controlled Assumed demo labels** (not claimed as final CJ policy):

| Demo reason label (Assumed) | Typical use |
|-----------------------------|-------------|
| Count Variance | From authorised count outcome |
| Shrinkage | Unexplained loss (demo) |
| Found Stock | Unexplained gain (demo) |
| Damage Write-off | Linked to damage disposition |
| Data Correction | Governed correction of prior error |
| Sample / Demo Issue | Demo / display stock out (narrative) |

Do **not** treat this list as closed commercial law. CM-16 owns lasting configuration when present.

### 6.3 Approval thresholds **[Open]** via **CJ-20** / **CJ-41**

| Item | Treatment |
|------|-----------|
| Status | **Open** |
| Safe Scope A | Material adjustment / count variance / write-off **requires an approval step in the demo narrative** when marked material; **simulate** dual control |
| Forbidden | Inventing numeric % , qty or rupee thresholds as product policy |
| Blocks build? | **No** |

### 6.4 Damaged disposition **[Open]** / **[Assumed]** via **CJ-21**

| Path | Scope A Assumed behaviour |
|------|---------------------------|
| Move to Damaged | Available (or other eligible) → **Damaged** on-hand status via Damage Post → CM-07 reflect |
| Simple write-off | Reduce Damaged (or eligible) on-hand; inventory cost / P&L effect as defined with CM-07 (no cash in CM-08) |
| Simple return-to-supplier | Narrative disposition recorded; stock leaves Damaged per governed post — **not** a CM-05 GRN reverse unless separately authorised intake correction |

Full commercial disposition policy remains **Open**. Damaged must **not** silently become Available.

---

## 7. Submodules and Capabilities

| Submodule | Scope | Capabilities |
|-----------|-------|--------------|
| **Stock Transfer Register** | A | List / filter transfers; open details |
| **Create / Draft Transfer** | A | Select source & destination (CM-01); add SKU lines; qty ≤ Available at source (CM-07 read) |
| **Dispatch Transfer** | A | Draft → Dispatched/In Transit; CM-07: Available↓ source; In Transit↑ at **source** |
| **Receive Transfer** | A | Full or partial receive; CM-07: In Transit↓ source → Available↑ destination for received qty; shortage remains In Transit; block over-receive; status Partial vs Received per §5.5 |
| **Stock Count** | A | Create count at location; capture counted qty vs CM-07 baseline; Complete with variance outcome |
| **Stock Adjustment** | A | Create adjustment with Assumed demo reason; Post with approval when material (simulated) |
| **Damaged Stock Register** | A | Record damage; disposition write-off / return (simple Assumed) |
| **Approvals (soft)** | A soft / B full | Adjust / count / damage / cross-store transfer oversight — simulate; no invented gates |

---

## 8. Workflows

### WF-CM08-01 Create Draft Stock Transfer

```
Preconditions: User authorised (BR-05 Ops / BR-04 Ops scoped per §10); CM-01 locations exist; SKUs exist (CM-02)
→ Open Create Stock Transfer
→ Select source and destination from CM-01 only (Scenario C: Central Warehouse → Park Street)
→ Add lines (SKU, qty); validate qty ≤ Available at source (read CM-07)
→ Save as Draft
→ Inventory impact: none
```

### WF-CM08-02 Dispatch Stock Transfer

```
Preconditions: Draft transfer with valid lines; sufficient Available at source; user may Execute dispatch (BR-05 X / BR-04 Ops as scoped); soft cross-store approval satisfied if narrative requires (CJ-45 — simulate, no invented rupee gate)
→ Dispatch
→ Document → Dispatched / In Transit
→ Trigger CM-07 reflect: source Available↓; In Transit↑ at **source** (SKU × location × status); org total unchanged
→ Movement history via CM-07 with CM-08 transfer reference
```

Satisfies Scenario C steps 3–5 (dispatch + source / in-transit verify) and CJ-C1 §9 Transfer Dispatch (§11.1).

### WF-CM08-03 Receive Stock Transfer

```
Preconditions: Transfer Dispatched / In Transit or Partially Received; remaining In Transit > 0 for lines being received; user authorised at destination (BR-04 receive / BR-05 X per matrix); CJ-18 Assumed two-step
→ Open Receive at destination
→ Enter received qty per line (≤ remaining In Transit — **block over-receive**, §5.6)
→ For each received qty: trigger CM-07 reflect — source In Transit↓; destination Available↑; **organisation total unchanged**
→ If remaining In Transit on transfer > 0 after this receive:
     → Document status → Partially Received
     → Shortfall / unreceived qty **stays In Transit** (source-keyed) — do **not** write off on receive
     → Shortfall may later be received, or closed only via authorised Adjustment Post / Damage Post (org total may then change)
→ If remaining In Transit on transfer = 0 after this receive (all qty received at destination):
     → Document status → Received
→ Receive never deletes shortfall and never changes org total
→ Movement history via CM-07 with received vs dispatched attribution
```

Satisfies Scenario C steps 6–8 and CJ-C1 §9 Transfer Receive (§11.2). Partial/shortage Assumed rules: §5.5.

### WF-CM08-04 Cancel Draft Transfer

```
Preconditions: Status = Draft; authorised Cancel
→ Cancel
→ Inventory impact: none
→ Dispatched / Received transfers cannot be silently cancelled — use governed correction / reverse path
```

### WF-CM08-05 Create and Complete Stock Count

```
Preconditions: Location from CM-01; user Ops; CM-07 baseline readable
→ Create Stock Count at location
→ System captures / displays CM-07 system on-hand baseline per SKU (and status bucket as applicable)
→ Enter physical counted quantities
→ Review variances (counted − baseline)
→ If material variance: route approval (simulate — CJ-20 / CJ-41 Open; no invented %)
→ Count Complete → authorised variance outcome
→ Trigger CM-07 reflect only for authorised variance; baseline reference retained on document
→ CJ-22: ad hoc only; no invented frequency/tolerance law
```

Satisfies CJ-C1 §9 Count Complete (§11.3) and CJ-C1 §10 reconciliation principle.

### WF-CM08-06 Post Stock Adjustment

```
Preconditions: Location + SKU valid; reason from Assumed demo set (CJ-19); user Ops
→ Create Adjustment; enter qty delta and reason
→ If material: require independent approver (SoD-01 — creator ≠ sole approver); simulate thresholds (CJ-20 / CJ-41 Open)
→ Adjustment Post
→ Trigger CM-07 reflect (qty / status per document); movement history with reason reference
→ No cash posting in CM-08
```

Satisfies CJ-C1 §9 Adjustment Post (§11.4).

### WF-CM08-07 Damage Post / Disposition

```
Preconditions: Eligible on-hand qty; user Ops
→ Record damage: move qty to Damaged (CM-07 reflect) OR proceed to disposition
→ Disposition Assumed (CJ-21): simple Write-off and/or Return-to-supplier narrative
→ Write-off / disposition Post may require approval (BR-04 → BR-03 → BR-01 by threshold narrative — simulate)
→ Damaged must not silently become Available
→ Trigger CM-07 reflect; no CM-08-owned second ledger
```

Satisfies CJ-C1 §9 Damage Post (§11.5).

### WF-CM08-08 Soft cross-store transfer approval (**CJ-45**)

```
When demo narrative marks a transfer as cross-store / above-store:
→ Present soft approval step (e.g. BR-03 / BR-01 / BR-04 per matrix)
→ Do not invent rupee or % gates
→ Record approver attribution when used
→ CJ-45 remains Open
```

---

## 9. Roles and Permissions (CJ-C3)

Aligned to the approved CJ-C3 matrix for **CM-08**:  
`BR-01: V, Appr, Z*` · `BR-02: V` · `BR-03: V, Appr, X*` · `BR-04: Ops/Appr scoped` · `BR-05: Ops, S, X` · `BR-06: V` · `BR-07: None` · `BR-08: V` · `BR-09: V`

**No approval rights invented beyond CJ-C3.** Location scope applies (assigned store / warehouse).

| Role | CM-08 authority (per CJ-C3) |
|------|-----------------------------|
| **BR-01 Organisation Owner** | View; Approve; Reverse/Correct (Z*) when policy requires |
| **BR-02 Organisation Administrator** | View |
| **BR-03 Operations Manager** | View; Approve; Execute (X*) for multi-store oversight cases |
| **BR-04 Store Manager** | Ops / Approve **scoped** to assigned store(s); receive transfers into store; approve store-level adjust/count within narrative threshold |
| **BR-05 Inventory Executive** | **Ops, Submit, Execute** — create/dispatch transfers, counts, adjustments, damage documents; execute routine completes |
| **BR-06 Procurement Executive** | View |
| **BR-07 Sales Executive** | **None** on CM-08 |
| **BR-08 Finance Executive** | View (cost/P&L context consumer elsewhere — not CM-08 executor) |
| **BR-09 Auditor** | View |

**Primary executor:** BR-05. **Typical approvers:** BR-04 / BR-03 / BR-01 by threshold narrative (CJ-C3 module ownership + approval chains).

**Segregation of duties **[Confirmed]** principle / **[Open]** mode**

- **SoD-01:** Creator/submitter of a high-risk stock adjustment **cannot be its sole approver** when approval is required.  
- Same principle applies to material count variances and damage write-offs when approval is in force.  
- Transfer: Operate (or explicit transfer permission) at **source for dispatch** and at **destination for receive** — possibly two different users (**CJ-18 Assumed**; CJ-C3 interpretation).  
- SoD mode Strict / Standard / Relaxed = **CJ-39 / CJ-42 Open**. Scope A may **simulate** Standard-like behaviour; Relaxed self-approved exceptions remain audited.  
- Scope A may simulate personas. Do not claim production RBAC in the prototype.

---

## 10. Boundaries vs Adjacent Modules

| Module | Boundary |
|--------|----------|
| **CM-05** | Owns GRN / Complete intake. CM-08 **never** creates supplier receipt stock. Damaged on GRN intake stays CM-05; post-intake damage/write-off is CM-08. |
| **CM-01** | Owns location master. CM-08 **only selects** source/destination/count location from CM-01. Scenario C ends = WH ↔ Store. |
| **CM-07** | Owns live ledger (balances, cost basis, movement history). CM-08 owns process docs and **triggers** posts; CM-07 **reflects**. Count baseline = CM-07 system on-hand. |
| **CM-02** | Owns SKU / piece-tracking flag. CM-08 does not redefine catalogue. |
| **CM-06** | Print ≠ stock; CM-08 does not print barcodes as a stock-create path. |
| **CM-10** | Owns sale/return/held-sale. CM-08 does not sell or reserve via sales documents. |
| **CM-16** | Owns lasting config for reasons / thresholds / SoD mode hooks; CM-08 executes against them. |

**Shared foundation:** One live ledger in CM-07. CM-08 is the governed ops document layer for transfer / count / adjust / damage.

---

## 11. Significant Transactions — CJ-C1 §9

Each map below is mandatory for build-ready integrity. CM-08 **owns** the process document; **inventory impact** is applied by **CM-07 reflect**.

### 11.1 Transfer Dispatch

Transaction documented: **Transfer Dispatch**.

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Transfer Dispatch |
| **2. Owning module** | **CM-08** — Stock Operations (document); ledger reflect by **CM-07** |
| **3. Business purpose** | Move custody of qty from source Available into In Transit toward a destination without changing organisation total |
| **4. Preconditions** | Transfer in **Draft**; source and destination valid (**CM-01**); lines valid (**CM-02**); qty ≤ Available at source (**CM-07** read); soft cross-store approval satisfied when narrative requires (**CJ-45** — no invented rupee gate); not already dispatched |
| **5. Permissions** | Initiate/Execute: **BR-05** Ops/X (source); **BR-04** Ops scoped may dispatch from assigned locations; oversight/approve: **BR-03** / **BR-01** as soft narrative |
| **6. Validations** | Draft status; locations distinct and from CM-01; sufficient Available; org-total coherence after post; no GRN/sale semantics |
| **7. State transitions** | Transfer: **Draft → Dispatched / In Transit** |
| **8. Affected records** | Stock Transfer document; CM-07 balances (source Available, source In Transit); CM-07 movement history |
| **9. Inventory impact** | Source Available↓; In Transit↑ at **source** (SKU × location × status); **organisation total unchanged**; destination Available unchanged until Receive |
| **10. Financial impact** | **None** (not sale/purchase/cash); cost basis location layers follow CM-07 transfer reflect rules — no CM-08 cash |
| **11. Audit requirements** | Who dispatched / when; transfer reference; source/destination; SKU/qty; approval attribution if used |
| **12. Reversal / correction rules** | No silent un-dispatch overwrite; governed reverse/correct (Z*) or adjusting documents; history preserved |

### 11.2 Transfer Receive

Transaction documented: **Transfer Receive**.

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Transfer Receive |
| **2. Owning module** | **CM-08** (document); ledger reflect by **CM-07** |
| **3. Business purpose** | Confirm arrival at destination and move **received qty** from source-keyed In Transit into destination Available (**CJ-18 Assumed** two-step); support full or partial receive without writing off shortfall |
| **4. Preconditions** | Transfer **Dispatched / In Transit** or **Partially Received**; destination location matches document; receiver authorised at destination; remaining In Transit qty exists for the transfer lines being received |
| **5. Permissions** | Receive Execute: **BR-04** (destination store) / **BR-05** X per matrix; View others as matrix |
| **6. Validations** | Status allows receive; receive qty ≤ **remaining In Transit** per line (**block over-receive**); shortage/unreceived qty left in In Transit if not full; **organisation total unchanged** after every receive post |
| **7. State transitions** | **Dispatched / In Transit → Partially Received** when remaining In Transit > 0 after receive; **→ Received** only when remaining In Transit for the transfer = 0 (all qty received at destination). Shortfall closure that zeroes In Transit via Adjust/Damage Post also allows status → **Received** — that closure is **not** part of Transfer Receive |
| **8. Affected records** | Stock Transfer document; CM-07 source In Transit and destination Available; movement history; optional later linked Adjustment / Damage documents for shortfall (separate transactions) |
| **9. Inventory impact** | Source In Transit↓; destination Available↑ for **received qty only**; shortfall remains In Transit; **organisation total unchanged** on every receive (full or partial). Receive **never** writes off qty |
| **10. Financial impact** | **None** (custody only) |
| **11. Audit requirements** | Who received / when; qty received vs dispatched / remaining In Transit; shortage notes; transfer reference |
| **12. Reversal / correction rules** | No silent re-open of Received; governed Z* / adjusting paths only; shortfall write-off only via authorised Adjustment/Damage Post |

### 11.3 Count Complete

Transaction documented: **Count Complete**.

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Count Complete |
| **2. Owning module** | **CM-08** (count document + variance outcome); ledger reflect by **CM-07** |
| **3. Business purpose** | Reconcile physical counted quantity to **system on-hand baseline** and post authorised variances |
| **4. Preconditions** | Count document with location (CM-01); baseline captured from **CM-07** system on-hand; counted qty entered; approvals satisfied when material (**CJ-20 / CJ-41 Open** — simulate, no invented %) |
| **5. Permissions** | Create/Ops: **BR-05**; store-scoped Ops/Appr: **BR-04**; material Appr: **BR-04 → BR-03 → BR-01** narrative |
| **6. Validations** | Baseline reference present; variance = counted − baseline; reason/approval present when material; no CM-07-native count bypass |
| **7. State transitions** | Count: Draft/In Progress → **Completed**; variance outcome authorised |
| **8. Affected records** | Stock Count document; optional linked Stock Adjustment; CM-07 balances; movement history (count variance) |
| **9. Inventory impact** | On-hand qty adjusted **only** via authorised variance reflect in CM-07; baseline itself is not “edited” |
| **10. Financial impact** | Inventory cost / shrinkage effects via CM-07 valuation rules; **no cash** in CM-08 |
| **11. Audit requirements** | Who counted / completed / approved; baseline reference; counted qty; variance; location |
| **12. Reversal / correction rules** | No silent rewrite of completed count; governed adjusting/reversing documents |

**Count baseline note:** Physical count **compares to system on-hand (CM-07)**. CM-08 owns the document; CM-07 reflects only.

### 11.4 Adjustment Post

Transaction documented: **Adjustment Post**.

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Adjustment Post |
| **2. Owning module** | **CM-08** (adjustment document); ledger reflect by **CM-07** |
| **3. Business purpose** | Controlled quantity (or status) correction with mandatory reason and approval when material |
| **4. Preconditions** | Valid location/SKU; **reason code** from controlled Assumed demo set (**CJ-19 Open**); approval present when material (**CJ-20 Open**); SoD: creator ≠ sole approver when approval required (**CJ-39**) |
| **5. Permissions** | Create/Ops: **BR-05**; Appr scoped: **BR-04**; higher: **BR-03 / BR-01** |
| **6. Validations** | Reason required; qty coherent (no unauthorised negative Available); approval attribution when required; not used as hidden GRN or sale |
| **7. State transitions** | Adjustment: Draft → **Posted** (via Approved when required) |
| **8. Affected records** | Stock Adjustment document; CM-07 balances / status; movement history with reason |
| **9. Inventory impact** | Authorised qty/status change only through CM-07 reflect |
| **10. Financial impact** | May affect inventory cost / P&L inputs via CM-07; **no cash** posting in CM-08 |
| **11. Audit requirements** | Who created / approved / posted; reason; qty from→to; location; SKU |
| **12. Reversal / correction rules** | No silent overwrite of Posted; Z* / reversing adjustment with audit |

### 11.5 Damage Post

Transaction documented: **Damage Post**.

| Element | Definition |
|---------|------------|
| **1. Transaction name** | Damage Post |
| **2. Owning module** | **CM-08** (damaged stock / disposition document); ledger reflect by **CM-07** |
| **3. Business purpose** | Move unsellable qty to **Damaged** and/or complete simple write-off or return-to-supplier disposition (**CJ-21 Assumed** simple paths) |
| **4. Preconditions** | Eligible source qty (typically Available); disposition path selected when writing off/returning; approval when write-off material (simulate) |
| **5. Permissions** | Execute: **BR-05**; Approve write-off: **BR-04 → BR-03 → BR-01** narrative (CJ-C3 damage write-off chain) |
| **6. Validations** | Qty ≤ eligible on-hand; Damaged not auto-Available; write-off/return explicitly chosen — not silent delete |
| **7. State transitions** | Damage document → **Posted** / disposition Completed |
| **8. Affected records** | Damaged stock record; CM-07 Available/Damaged (and reduction on write-off); movement history |
| **9. Inventory impact** | Move to Damaged and/or reduce on-hand on write-off per path; CM-07 reflect only |
| **10. Financial impact** | Write-off may affect inventory cost / P&L inputs via CM-07; **no cash** in CM-08; return-to-supplier payable effects remain outside CM-08 ownership (CM-12 when in scope) |
| **11. Audit requirements** | Who posted / approved; qty; from→to status; disposition path; references |
| **12. Reversal / correction rules** | Governed Z* / adjusting only; no silent restore to Available |

### 11.6 Non-posting events **[Confirmed]**

| Event | Inventory impact |
|-------|------------------|
| Draft Transfer save | **None** |
| Cancel Draft Transfer | **None** |
| Draft Count / Draft Adjustment save | **None** |
| Viewing registers | **None** |
| Soft approval pending (not yet executed dispatch/post) | **None** until Execute/Post |

---

## 12. Data Requirements (business-level)

### 12.1 Stock Transfer

| Field | Required | Notes |
|-------|----------|-------|
| Transfer reference | System | Unique |
| Source location | Yes | CM-01 |
| Destination location | Yes | CM-01; ≠ source |
| Status | Yes | Draft / Dispatched–In Transit / Partially Received / Received / Cancelled |
| Lines (SKU, dispatched qty, received qty cumulative, remaining In Transit) | Yes | Remaining = dispatched − received − shortfall-closed |
| Dispatched by / when | On dispatch | Audit |
| Received by / when | On each receive | Audit; support multiple partial receives |
| Soft approval attribution | Conditional | CJ-45 simulate |
| Shortage / discrepancy notes | Conditional | On partial/shortage receive; shortfall stays In Transit until Adjust/Damage Post |

### 12.2 Stock Count

| Field | Required | Notes |
|-------|----------|-------|
| Count reference | System | |
| Location | Yes | CM-01 |
| Baseline snapshot reference | Yes | CM-07 system on-hand at count time |
| Lines: SKU, baseline qty, counted qty, variance | Yes | |
| Status | Yes | Draft / Completed (and approval state as needed) |
| Approver | Conditional | Material variance |

### 12.3 Stock Adjustment

| Field | Required | Notes |
|-------|----------|-------|
| Adjustment reference | System | |
| Location | Yes | CM-01 |
| SKU / qty delta | Yes | |
| Reason code | Yes | Assumed demo labels (**CJ-19**) |
| Approval state | Conditional | **CJ-20 / CJ-41** simulate |
| Posted by / when | On post | |

### 12.4 Damaged stock / disposition

| Field | Required | Notes |
|-------|----------|-------|
| Damage reference | System | |
| Location / SKU / qty | Yes | |
| Disposition | Yes when closing | Damaged hold / Write-off / Return-to-supplier (Assumed simple set) |
| Approval | Conditional | Write-off narrative |
| Linked adjustment reason | Conditional | e.g. Damage Write-off |

---

## 13. Business Rules

| ID | Rule |
|----|------|
| **OPS-001** | CM-08 owns Stock Transfer, Stock Count, Stock Adjustment and Damaged stock process documents only. |
| **OPS-002** | CM-08 does **not** own the live stock ledger; every stock effect is a **trigger** into **CM-07** reflect. |
| **OPS-003** | Transfer lifecycle is Draft → Dispatched/In Transit → Partially Received (if applicable) → Received. |
| **OPS-004** | **Every** transfer dispatch and **every** receive (full or partial) **must not** change organisation total on-hand quantity — no “clean receive” exception. |
| **OPS-005** | Destination Available increases only for **received qty** on Receive. |
| **OPS-006** | Source and destination (and count location) are selected from **CM-01 only**. |
| **OPS-007** | Scenario C acceptance path is **Warehouse ↔ Store** (Central Warehouse ↔ Park Street). |
| **OPS-008** | Dispatch then destination receive (**CJ-18 Assumed**). |
| **OPS-009** | Draft / Cancelled-before-dispatch transfers do not change inventory. |
| **OPS-010** | Count baseline = **CM-07 system on-hand**; variances post only via authorised CM-08 Complete/adjust outcome. |
| **OPS-011** | Adjustments require a controlled reason (**CJ-19** Assumed demo labels — not final CJ list). |
| **OPS-012** | Material adjustments / count variances / write-offs require approval narrative; **no invented % or rupee thresholds** (**CJ-20 / CJ-41 / CJ-45 Open**). |
| **OPS-013** | When approval is required, creator ≠ sole approver (**SoD-01**; **CJ-39 / CJ-42 Open** mode). |
| **OPS-014** | Damaged disposition uses Damaged status plus simple write-off/return (**CJ-21 Assumed**); Damaged ≠ auto-Available. |
| **OPS-015** | Count frequency/tolerance not invented (**CJ-22 Open**); Scope A ad hoc. |
| **OPS-016** | Cross-store transfer approval is soft/simulate (**CJ-45 Open**); no invented value gates. |
| **OPS-017** | CM-08 does not own GRNs (**CM-05**), sales (**CM-10**), cash (**CM-12**) or selling price (**CM-11**). |
| **OPS-018** | Transfers are not purchases, sales or cash events. |
| **OPS-019** | Permissions match the full CJ-C3 CM-08 matrix in §9. |
| **OPS-020** | Completed stock-affecting documents are not silently overwritten; corrections use Z* / adjusting documents. |
| **OPS-021** | BR-07 has **None** on CM-08; must not gain silent adjust/transfer execute via this module. |
| **OPS-022** | Piece-tracking On coordinates with CM-02/CM-07 without inventing full unit UX or closing **CJ-05**. |
| **OPS-023** | No precious-metal / HUID / bullion logic. |
| **OPS-024** | **In Transit** after dispatch is keyed at the **source** location as SKU × location × status (consume-contract with CM-07). |
| **OPS-025** | On partial/shortage receive: received qty leaves In Transit → destination Available; **shortfall remains In Transit** until authorised Adjustment/Damage Post (or later receive). |
| **OPS-026** | Transfer Receive **never writes off** quantity; organisation total changes only via authorised Adjustment Post, Damage Post, or Count Complete variance. |
| **OPS-027** | Document → **Partially Received** when remaining In Transit > 0 after a receive; → **Received** only when remaining In Transit for the transfer = 0. |
| **OPS-028** | Excess on receive is **blocked** (received qty ≤ remaining In Transit per line) — Assumed Scope A; does not close Opens. |

---

## 14. Validation Rules

| ID | Validation |
|----|------------|
| **OPSV-001** | Transfer source ≠ destination; both must resolve to CM-01 locations. |
| **OPSV-002** | Dispatch rejected if Draft invalid, insufficient Available at source, or already dispatched. |
| **OPSV-003** | Receive rejected if transfer is not Dispatched/In Transit or Partially Received, has no remaining In Transit, or receiver not authorised for destination. |
| **OPSV-004** | Receive qty **blocked** if it exceeds remaining In Transit for the line (no over-receive). |
| **OPSV-005** | After **every** dispatch and **every** receive post, organisation total for affected SKUs must remain unchanged (no duplicate invent; no receive write-off). |
| **OPSV-006** | Count Complete rejected without CM-07 baseline reference. |
| **OPSV-007** | Adjustment Post rejected without reason code. |
| **OPSV-008** | Material adjustment/count/write-off Post rejected if required approval missing or approver = sole creator when SoD requires separation. |
| **OPSV-009** | Damage write-off rejected if Damaged/eligible qty insufficient. |
| **OPSV-010** | GRN Complete actions are not accepted as CM-08 documents. |
| **OPSV-011** | Numeric threshold gates must not be hard-coded as closed CJ policy while CJ-20/41/45 Open. |
| **OPSV-012** | BR-07 must not Execute CM-08 stock operations. |
| **OPSV-013** | Partial receive that leaves remaining In Transit must set status **Partially Received** and must not zero or delete shortfall In Transit. |
| **OPSV-014** | Status **Received** only when remaining In Transit for the transfer is zero (all received at destination, or shortfall already closed via Adjust/Damage Post). |
| **OPSV-015** | In Transit reflect on dispatch/receive must target **source** location balance (SKU × location × status). |

---

## 15. Cross-Module Dependencies

| Module | Relationship |
|--------|--------------|
| **CM-01** | Location master for source/destination/count; Scenario C WH ↔ Store |
| **CM-02** | SKU identity; piece-tracking flag |
| **CM-05** | Upstream stock into WH for Scenario C narrative; **not** owned by CM-08 |
| **CM-07** | Availability read; baseline for count; **reflect** all CM-08 stock outcomes; In Transit at **source** (SKU × location × status); movement history |
| **CM-06** | Identity only if used to find SKU — print never creates ops stock |
| **CM-10** | Out of scope — sales/returns not CM-08 |
| **CM-12 / CM-13** | May consume write-off / shrinkage cost effects after CM-07; not owned here |
| **CM-15** | Optional transfer / variance notifications |
| **CM-16** | Reason codes, thresholds, SoD mode, numbering hooks |

**Shared foundation:** Process documents in CM-08; one ledger in CM-07; locations in CM-01; intake in CM-05.

---

## 16. Reports and Notifications

### Scope A

| Item | Notes |
|------|-------|
| Stock Transfer Register | Operational list/filter |
| Transfer Details | Lifecycle and line custody |
| Stock Count list / detail | Baseline vs counted vs variance |
| Stock Adjustment Register | Reason and approval visibility |
| Damaged Stock Register | Status and disposition |

### Scope B

| Item | Notes |
|------|-------|
| Transfer ageing / in-transit overdue | After policy |
| Variance analytics by location / reason | After **CJ-19 / CJ-22** |
| Damaged aging / disposition SLA | After **CJ-21** |
| Approval threshold compliance | After **CJ-20 / CJ-41** |

### Notifications (CM-15)

| Event | Scope |
|-------|-------|
| Transfer dispatched / awaiting receive | A optional / B |
| Material count variance pending approval | A soft / B |
| Damage write-off pending approval | A soft / B |

---

## 17. Edge Cases

| Case | Expected behaviour |
|------|--------------------|
| Draft transfer never dispatched | No inventory change |
| Dispatch without enough Available | Block |
| Receive before dispatch | Block |
| Same user dispatch and receive | Allowed in Assumed CJ-18 two-step unless SoD/config forbids; still two explicit actions |
| Shortage / partial on receive | Received qty → destination Available; shortfall **remains In Transit**; status Partially Received; org total unchanged; shortfall closed only via Adjust/Damage Post (or later receive) |
| Excess receive qty | **Block** — received qty cannot exceed remaining In Transit |
| Shortfall closed via Adjust/Damage | In Transit↓ (write-off/disposition); org total may change; transfer may then → Received if no In Transit remains |
| Count with no variance | Complete allowed; no qty change reflect |
| Material variance, creator self-approves under Standard/Strict | Block / require independent approver; Relaxed = audited self-approved exception (**CJ-42 Open**) |
| Adjustment without reason | Block |
| User invents location not in CM-01 | Block |
| Transfer treated as sale for P&L | Forbidden — not revenue |
| Damage silently returned to Available | Forbidden |
| CM-07 absent | CM-08 cannot honestly post stock effects — ledger dependency required for Scenario C |
| CM-05 stock not yet at WH | Scenario C narrative blocked until WH has stock (typically via Complete GRN) |
| Cross-store approval without rupee gate | Soft simulate only (**CJ-45**) |
| Piece-tracking On | Coordinate unit custody with CM-07; do not invent full unit console |

---

## 18. Acceptance Criteria

### Scope A — Blueprint Scenario C steps 1–8 (1:1)

| AC | Blueprint Scenario C step | Criterion |
|----|---------------------------|-----------|
| **1** | **1.** Receive stock into the central warehouse | Stock available at **Central Warehouse** (typically after CM-05 Complete — prerequisite; not owned by CM-08). |
| **2** | **2.** Create a transfer to Park Street | User creates transfer **Central Warehouse → Park Street** with locations from **CM-01 only**. |
| **3** | **3.** Dispatch the transfer | User **Dispatches**; document → Dispatched / In Transit. |
| **4** | **4.** Verify source stock reduction | Source **Available** reduced by dispatched qty. |
| **5** | **5.** Verify in-transit quantity | **In Transit** increased at **source** (SKU × location × status) by dispatched qty; destination Available **not** yet increased; organisation total unchanged. |
| **6** | **6.** Receive the transfer at Park Street | User **Receives** at Park Street (full path for Scenario C happy path). |
| **7** | **7.** Verify destination stock increase | Destination **Available** increased; source In Transit decreased for received qty; organisation total unchanged. |
| **8** | **8.** Verify total organisation stock | End-to-end: same stock changes location **without duplication or loss** (Blueprint expected result). |

### Scope A — additional module rules

9. Draft transfer does not change inventory.  
10. Transfer lifecycle statuses Draft → Dispatched/In Transit → Partially Received (when applicable) → Received are visible and enforced.  
11. **Partial/shortage receive:** received qty → destination Available; shortfall remains In Transit; status Partially Received; receive never writes off; org total unchanged on receive.  
12. **Excess on receive blocked** (qty ≤ remaining In Transit).  
13. Organisation total for a SKU changes on transfer paths **only** via authorised Adjustment/Damage Post (or Count Complete variance) — never on Dispatch/Receive.  
14. Stock Count captures **CM-07 system on-hand** as baseline; Complete posts variances only via authorised outcome → CM-07 reflect.  
15. Stock Adjustment requires Assumed demo reason (**CJ-19**); posts via CM-07 reflect.  
16. Material adjust/count/write-off uses **simulated** approval without invented % or rupee gates (**CJ-20 / CJ-41 / CJ-45 Open**).  
17. When approval required, creator ≠ sole approver (**SoD-01**).  
18. Damaged path supports Damaged status + simple write-off/return Assumed (**CJ-21**); Damaged not auto-Available.  
19. Count policy Scope A = ad hoc (**CJ-22 Open** — no invented tolerance %).  
20. Dispatch then destination receive (**CJ-18 Assumed**).  
21. Cross-store transfer approval soft/simulate only (**CJ-45**).  
22. Permissions match the **full CJ-C3 CM-08 matrix in §9**.  
23. Boundaries held: not GRN (**CM-05**), not location master (**CM-01**), not live ledger (**CM-07**), not sale (**CM-10**), not cash (**CM-12**).  
24. CJ-C1 §9 maps in §11 satisfied for Transfer Dispatch, Transfer Receive, Count Complete, Adjustment Post, Damage Post.  
25. Transfers are not treated as purchases/sales; org reports must not double-count transfer as revenue (alignment with Blueprint reporting principle).  
26. No silent overwrite of completed ops documents.

### Scope B

27. Full threshold / tolerance / reason catalogue after **CJ-19 / CJ-20 / CJ-22 / CJ-41** close.  
28. Confirmed SoD mode after **CJ-39 / CJ-42** close.  
29. Confirmed cross-store transfer approval policy after **CJ-45** close.  
30. Full damaged disposition policy after **CJ-21** close.

---

## 19. Open Clarifications (implementation impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour | Blocks implementation? |
|----|----------|----------------------|------------------------|------------------------|
| **CJ-18** | Transfer process (who dispatches / who receives)? | Role mapping across locations | **Dispatch then destination receive** — **[Assumed]** | No |
| **CJ-19** | Stock adjustment reason list? | Reason metadata | **Controlled Assumed demo labels** in §6.2 — do not claim final CJ list | No |
| **CJ-20** | Adjustment / count approval thresholds? | Dual control gates | Material changes need approval **narrative**; **simulate**; **no invented numeric thresholds** | No |
| **CJ-21** | Damaged stock disposition paths? | Damage lifecycle | **Damaged status** + simple **write-off / return** Assumed | No |
| **CJ-22** | Count frequency and variance tolerance? | Operating policy | **Ad hoc** counts; tolerance **not invented** | No |
| **CJ-39** | Separation-of-duties constraints? | Who may self-approve | Prefer separation; enforce creator ≠ sole approver when approval required; mode Open | No |
| **CJ-41** | Default approval threshold values? | Numeric gates | Illustrative/simulate only — **no invented CJ rupee/% policy** | No |
| **CJ-42** | Preferred SoD mode (Strict / Standard / Relaxed)? | Dual-hat rules | Scope A may **simulate Standard-like**; Relaxed exceptions audited if used | No |
| **CJ-45** | Who may approve cross-store transfers and at what value? | Transfer oversight | **Soft / simulate** approval; **no invented value gates** | No |

**Do not close or alter Clarification Register / CJ-C3 open decisions in this specification.**

---

## 20. Assumptions

| Item | Class |
|------|-------|
| Scenario C: WH → Park Street transfer; org total unchanged | **[Confirmed]** Blueprint / Scope Matrix |
| Transfer lifecycle Draft → Dispatched/In Transit → Received | **[Confirmed]** Blueprint / CJ-C2 |
| Partially Received status when remaining In Transit > 0 | **[Assumed]** Scope A |
| Every dispatch/receive preserves org total (no “clean receive” carve-out) | **[Confirmed]** custody principle |
| In Transit keyed at source (SKU × location × status) | **[Assumed]** Scope A consume-contract with CM-07 |
| Partial/shortage: shortfall stays In Transit until Adjust/Damage Post; receive never writes off | **[Assumed]** Scope A |
| Excess on receive blocked | **[Assumed]** Scope A (Opens untouched) |
| CM-08 owns process docs; CM-07 owns ledger reflect | **[Confirmed]** CJ-C2 / CJ-SPEC-CM-07 |
| Source/destination from CM-01 only; Scenario C = WH ↔ Store | **[Confirmed]** CM-01 / Blueprint |
| Dispatch then destination receive | **[Assumed]** CJ-18 |
| Count baseline = system on-hand in CM-07 | **[Confirmed]** CJ-C1 / CM-07 |
| Demo adjustment reason labels | **[Assumed]** via CJ-19 Open |
| Approval thresholds simulated; no invented %/₹ gates | **[Open]** CJ-20 / CJ-41 / CJ-45 with safe simulate behaviour |
| Damaged + simple write-off/return | **[Assumed]** via CJ-21 Open |
| Ad hoc counts; no invented tolerance | **[Assumed]/Open]** via CJ-22 |
| SoD creator ≠ sole approver when approval required | **[Confirmed]** CJ-C3 SoD-01; mode **[Open]** CJ-39/42 |
| Cross-store approval soft simulate | **[Open]** CJ-45 |
| BR-05 Ops/S/X; BR-04 Ops/Appr scoped; BR-07 None | **[Confirmed]** CJ-C3 |
| No GRN / no sale / no cash ownership in CM-08 | **[Confirmed]** CJ-C2 |
| Transfers ≠ purchases/sales | **[Confirmed]** Blueprint / CJ-C1 |

---

## 21. Engineering Coordination (non-directive)

- Persist CM-08 process documents separately from CM-07 balances; never fork a second quantity authority in screens.  
- On Dispatch/Receive/Count Complete/Adjustment Post/Damage Post, trigger CM-07 reflect exactly once per authorised outcome.  
- Enforce org-total invariance on **every** transfer dispatch and **every** receive (full or partial) — there is no “clean receive” carve-out.  
- Key In Transit at **source** location (SKU × location × status); on receive move only received qty to destination Available; leave shortfall In Transit until Adjust/Damage Post.  
- Block over-receive (received qty ≤ remaining In Transit).  
- Bind locations exclusively to CM-01 identities.  
- Surface CJ-19/20/21/22/39/41/42/45 as Assumed/Open — simulate approvals and demo reasons; do not hard-code final commercial thresholds.  
- Enforce SoD-01 when approval is required.  
- CM-08 is **Product Owner Approved** (5 December 2026); Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 22. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-08 | **Product Owner Approved** (5 December 2026) |
| Spec Reviewer Major + Minors 1–5 | **Closed** (5 December 2026) — Spec Reviewer Pass with notes; findings closed |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-07 bodies modified? | No |
| Application code modified? | No |
| CM-08 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-08 — Stock Operations; 5 December 2026 (Product Owner Approved) |
| Modules covered | CM-08 |
| Documents referenced | Blueprint M8 / Phase 5 / Scenario C steps 1–8; CJ-C1 §9 / §10; CJ-C2 CM-08; CJ-C3 CM-08 matrix + SoD + CJ-41/42/45; Scope Matrix Scenario C; Clarification Register CJ-18/19/20/21/22/39; CJ-SPEC-CM-01/02/05/07 |
| Self-review result | Pass with notes — Spec Reviewer Major + Minors 1–5 closed; Product Owner Approved 5 December 2026 |
| Dependencies | CM-01 locations (WH ↔ Store); CM-02 SKUs; CM-07 ledger read + reflect (baseline, Available, source-keyed In Transit); CM-05 typically feeds WH stock for Scenario C narrative; CM-16 config hooks for reasons/thresholds/SoD |
| Unresolved decisions | CJ-18 (Assumed), CJ-19, CJ-20, CJ-21, CJ-22, CJ-39, CJ-41, CJ-42, CJ-45 (safe Scope A behaviours stated; none closed; no invented %/₹ gates). Partial/shortage/excess and In Transit keying are Scope A **Assumed** — not Clarification closures |
| Acceptance criteria | §18 — AC 1–8 map 1:1 to Blueprint Scenario C steps 1–8; AC 9–26 module rules (partial receive, block over-receive, org-total invariance, CM-07 reflect, permissions, CJ-C1 §9 maps) |
| Readiness status | **Product Owner Approved** (5 December 2026); Antigravity may plan/implement CM-08 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 5 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; findings closed).  
- CM-08 implementation authorised; Scope A status = Implementation Planned (not module Accepted).  
- Approved CM-01–CM-07 bodies and CJ-C* governors were **not** amended.  
- Spec Reviewer Major + Minors 1–5 closed 5 December 2026 (partial/shortage receive; excess block; In Transit source key; org-total on every receive; Scenario C AC map; §22 refresh).

---

*End of CJ-SPEC-CM-08 — Stock Operations.*
