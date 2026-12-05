# CJ-SPEC-CM-10 — Sales and Billing

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-10 — Sales & Billing  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Pre-PO refinement (5 December 2026) after accepted scope/ownership/rules basis: **§11.6** coordinated Finalise Sale / Complete Return completion & failure recovery (CM-10 ↔ CM-07 ↔ CM-12; no partial outcomes; idempotent retry); **open-draft returnable qty** cap across Draft returns; **cash refund vs credit-note** distinction (credit-note not invented while CJ-27 Open); **held-sale consume** = Reserved↓ only (Available not reduced twice); **Appr / self-approval** per CJ-C3 BR-07 Approvals + **SoD-03/03a** (not SoD-01) without closing **CJ-39 / CJ-42**; AC §18 tests for the above. Spec Reviewer re-review **Pass with notes**; directed Minors 1–4 closed. Prior Spec Reviewer Minors 1–8 remain closed. **Product Owner Approved 5 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; Minors closed). CM-10 implementation authorised (Implementation Planned). **Approved CM-01–CM-09 bodies and CJ-C\* governors were not amended.** Application code was not modified.

**Purpose:** Define implementation-ready business requirements for **counter selling and sales returns** — store/counter context, cart/session, customer or walk-in, availability-checked lines, discounts and tax application, invoice finalisation, estimates/held sales, and inspection-outcome returns — without owning selling-price policy, tax rate masters, cash ledgers, inventory balances, or customer master identity.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M10; Scenario D; Scenario F) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** selling / returns (**§3**); operational finance distinctions (**§8**); transaction integrity (**§9**); inventory sale movement (**§10**) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-10 module definition; boundaries vs CM-07 / CM-09 / CM-11 / CM-12 / CM-16 |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-10 matrix; BR-07 primary; discount/return/refund Appr; SoD) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-10 Required A/B; Scenario D / F |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | **Open:** CJ-24, CJ-25, CJ-27, CJ-28, CJ-30, CJ-35, CJ-39 · **Assumed:** CJ-29, CJ-36 · **Also Open (CJ-C3 appendix / programme):** CJ-41, CJ-42 |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | Store / counter (location) context |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | Active SKU only on **new** sales cart lines (**PR-004**) |
| [CJ-SPEC-CM-07](./CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md) | Availability; Available↓ on Finalise; Reserved only via CM-10 held-sale posts; Sold ≠ on-hand |
| [CJ-SPEC-CM-09](./CJ-SPEC-CM-09-CUSTOMER-MANAGEMENT.md) | Customer master; walk-in without compulsory registration |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows or Blueprint/C2 contracts where the owning module spec is not yet approved — **not** final CJ policy |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-10 is the **selling and sales-return engine**: it owns the sale session (cart), commercial sale documents (invoice, estimate, hold), and the sales-return document with inspection outcome — then **triggers** inventory reflect (CM-07) and payment / receivable / refund movement (CM-12).

It answers: *How do we sell at the counter (registered customer or walk-in), protect stock and invoice integrity, apply prices/discounts/tax within policy, optionally hold or estimate, and return goods with a governed outcome — without inventing pricing policy, tax masters, cash ledgers, or credit law?*

**Operational problems it solves**

1. Counter sales that ignore Available quantity or sell Inactive catalogue SKUs.  
2. Duplicate invoices from repeated Finalise submission.  
3. Treating Sold as if stock were still on hand.  
4. Forced customer registration blocking walk-in trade.  
5. Blind restock of damaged returns.  
6. Confusing sales-return revenue impact with refund cash movement.  
7. Shadow price, tax, AR or stock ledgers inside Sales.  
8. Old-gold exchange or precious-jewellery tax specials entering imitation commerce.

---

## 2. Business Objectives

1. Support Blueprint **Scenario D**: Park Street Quick Sale → search/add → customer or walk-in → discount → payment → Finalise → Sales Register / invoice → inventory Available decreased once.  
2. Support Blueprint **Scenario F**: open completed invoice → Initiate Return → lines/qty → reason + inspection outcome → **cash refund** path (Scenario F “applicable credit” = placeholder only while **CJ-27 Open**) → stock per outcome → financial consistency (return ≠ second revenue cut via refund).  
3. Own **Sales invoice**, **Cart/session**, **Estimate**, **Hold**, **Sales return** records (CJ-C2).  
4. Consume **store/counter** from **CM-01**; **customer or walk-in** from **CM-09** constraint; **Active SKU** for new lines from **CM-02 PR-004**; **availability** from **CM-07**.  
5. **Consume** selling price / discount policy from **CM-11** (**[Assumed]** — no approved CJ-SPEC-CM-11 yet); tax application from **CM-16** (**[Assumed]**); payment receipt / AR / refund from **CM-12** (**[Assumed]** — no approved CJ-SPEC-CM-12 yet).  
6. Honour CJ-C1 §8/§9/§10: Finalise reduces Available once; Sold ≠ on-hand SKU status; unique invoice; no duplicate on resubmit; returns reference original sale; refunds are cash only.  
7. Support estimates and held sales; **Reserved** qty moves **only** via authorised CM-10 held-sale posts reflected by CM-07 — **CJ-30 expiry Open** (do not invent).  
8. Honour CJ-C3: **BR-07** Ops/S/X primary; **BR-04** Ops + Appr scoped; discount/return/refund Appr SoD; **BR-06 None**.  
9. Exclude old-gold exchange tender and precious-metal tax specials.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Store / sales-counter context (from **CM-01**)  
- Customer **or** walk-in (registration **not** compulsory — Blueprint M9/M10; Scenario D step 4)  
- Quick Sale / POS cart/session: search, scan/barcode add, qty, line remove/edit before Finalise  
- Availability validation against **CM-07** sellable qty at selling location (normally **Available**; reserved qty only when releasing a Hold per policy)  
- **Active SKU only** on **new** cart lines (**CM-02 PR-004**)  
- Apply selling price and discounts within demo/policy limits (**consume CM-11** — **[Assumed]**)  
- Calculate applicable tax per configuration (**consume CM-16** — **[Assumed]**; **CJ-24 Open** — configurable demo tax, **not** precious 3% special)  
- Multiple configured payment modes (**no old-gold exchange**) — capture triggers **CM-12** (**[Assumed]**)  
- **Finalise invoice** (Completed sale)  
- Sales Register; Invoice Details; Invoice print preview  
- **Save Estimate**; **Hold Sale** (optional Scope A capabilities — Blueprint M10)  
- **Sales Returns** with reason + **inspection outcome** required  
- **Cash refund** path as **trigger to CM-12** (**[Assumed]**) — cash refund ≠ second revenue cut (**CJ-36 Assumed** / CJ-C1 §8); credit-note product **out** while **CJ-27 Open** (**SR-028**)  
- Soft / simulate approval for discount beyond demo limit, above-policy return, above-threshold refund (**CJ-25 / CJ-41 Open**)

### 3.2 In scope — Scope B **[Scope B]**

- Fuller estimate / held-sale lifecycle after **CJ-30** closes (expiry, auto-release rules)  
- Confirmed credit / partial-payment settlement UX after **CJ-27** closes (with CM-12)  
- Confirmed credit-limit enforcement at sale after **CJ-35** closes  
- Confirmed return eligibility window after **CJ-28** closes  
- Confirmed tax treatment after **CJ-24** closes  
- Confirmed production discount limits / thresholds after **CJ-25** / **CJ-41** close  
- Confirmed SoD mode (Strict / Standard / Relaxed) after **CJ-39** / **CJ-42** close  
- Richer multi-tender, exchange/credit-note depth with approved CM-12  
- Governed Z\* correction packs for completed invoices beyond Scope A simulate

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Customer master identity / directory | **CM-09** (CM-10 selects Active customer or walk-in) |
| Inventory balances / cost basis / movement ledger | **CM-07** (CM-10 posts outcomes; CM-07 reflects) |
| Selling-price / discount **policy** ownership | **CM-11** (CM-10 applies/consumes) |
| Tax **rate master** / numbering / return-policy config ownership | **CM-16** (CM-10 applies) |
| Payment receipt, receivable ledger, refund **cash posting** | **CM-12** (CM-10 triggers) |
| P&L / net-sales formulas | **CM-13** (reads CM-10 sales/returns) |
| Transfer / count / adjust / damage process docs | **CM-08** |
| GRN / barcode print ownership | **CM-05** / **CM-06** |
| **Old-gold / scrap exchange** as tender | **Forbidden** (CJ-C2; imitation domain) |
| Precious-metal / hallmark / purity tax specials | **Forbidden** (**CJ-24**: not hardcoded precious 3%) |
| Inventing credit / partial-pay settlement UX while **CJ-27 Open** | **Forbidden** |
| Inventing sale-blocking credit limits while **CJ-35 Open** | **Forbidden** (Assumed: outstanding view only) |
| Inventing estimate/hold **expiry automation** while **CJ-30 Open** | **Forbidden** |
| Inventing return eligibility **window law** while **CJ-28 Open** | **Forbidden** (Assumed: must reference original sale + inspection outcome) |
| CM-07-native Reserve UI | **Forbidden** — Reserved only via this module’s held-sale posts |
| Shadow AR, price, tax or stock ledger inside CM-10 | **Forbidden** |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-10

| Record | Description |
|--------|-------------|
| **Sales invoice** | Completed (or in-progress-to-complete) commercial sale document with unique invoice reference |
| **Cart / session** | Working sale basket before Finalise (including draft lines, customer/walk-in choice, tenders in progress) |
| **Estimate** | Non-final commercial quote / estimate document (optional convert to sale) |
| **Hold (held sale)** | Parked sale that may reserve stock via post to CM-07 |
| **Sales return** | Return document referencing original sale; lines, reason, inspection outcome; links **cash-refund** trigger to CM-12 |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Organisation / store / counter (location) | **CM-01** |
| Product / SKU; Active/Inactive; barcode identity | **CM-02** |
| Available / Reserved / other on-hand qty; cost basis for COGS input | **CM-07** |
| Customer master; walk-in policy constraint | **CM-09** |
| Selling price / discount limits / exceptional discount policy | **CM-11** (**[Assumed]** — **no approved CJ-SPEC-CM-11 yet**). **Interim Scope A:** until CJ-SPEC-CM-11 exists, consume **CM-02** product-level selling price (and any labelled demo/list price on the SKU) as the unit price source — still **not** a CM-10 price ledger |
| Payment receipt, customer receivable, refund cash movement | **CM-12** (**[Assumed]** — **no approved CJ-SPEC-CM-12 yet**). See **§13.1** Assumed trigger minimums |
| Tax rates, document numbering hooks, return-policy / threshold config hooks, SoD mode hooks | **CM-16** (**[Assumed]** where SPEC absent) |

### 4.3 Posts / triggers (outcomes others reflect)

| Outcome | Consumer |
|---------|----------|
| Finalise Sale stock movement | **CM-07** reflects Available↓ (or Reserved consume) once; movement history; optional unit → terminal Sold |
| Held-sale reserve / release | **CM-07** reflects Available↔Reserved |
| Return inspection outcome stock | **CM-07** reflects Available / Hold / Damaged per **CJ-29 Assumed** |
| Payment tender / AR / refund | **CM-12** posts cash/obligation (**[Assumed]** contract) |
| Net sales / returns facts | **CM-13** consumes for P&L (**[Assumed]** until CM-13 SPEC) |
| Purchase / return history panels | **CM-09** composed views |

### 4.4 Config vs core (CJ-C1 §3.2) **[Confirmed]** / Open items noted

| Concern | Class |
|---------|-------|
| Finalise Sale integrity (once; unique invoice; Available↓; Sold ≠ on-hand) | **Core** |
| Walk-in without compulsory registration | **Core** |
| Return references original sale; inspection outcome required | **Core** principle |
| Return outcome buckets Available / Hold / Damaged | **Assumed** (**CJ-29**) |
| Refund = cash only; ≠ second revenue cut | **Assumed** (**CJ-36**) / **Confirmed** CJ-C1 §8 |
| Estimates / held sales supported | **Core** capability; **expiry Open** (**CJ-30**) |
| Discount limits / approval thresholds | **CJ Config / Open** (**CJ-25**, **CJ-41**) — demo limits Assumed |
| Credit / partial pay UX | **Open** (**CJ-27**) |
| Credit-limit enforcement | **Open** (**CJ-35**) — Assumed not enforced beyond outstanding view |
| Tax treatment | **Open** (**CJ-24**) — demo configurable; not precious special |
| SoD mode | **Open** (**CJ-39**, **CJ-42**) |

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Quick Sale / POS** | Required | Store/counter; cart; search/scan add; qty; customer or walk-in; discount; tax; payment capture; Finalise |
| **Sales Register** | Required | List/search completed (and in-progress if shown) sales; open invoice |
| **Invoice Details / Print** | Required | View completed invoice; print preview |
| **Estimates** | **Supported (Scope A)** — Blueprint listed Recommended; AC requires support | Save estimate; list/open; convert to cart/sale **[Provisional]** convert UX depth; **expiry Open** (**CJ-30** — Scope B / policy depth) |
| **Held Sales** | **Supported (Scope A)** — Blueprint listed Recommended; AC requires support | Hold sale; resume; release; post Available↔Reserved to CM-07; **expiry Open** (**CJ-30**) |
| **Sales Returns** | Required (Scenario F) | Initiate from invoice; lines/qty; reason; inspection outcome; Complete; trigger refund path |
| **Approvals (simulate)** | Soft / simulate | Discount beyond limit; return/refund above threshold — BR-04+ Appr |
| **Pricing policy UI** | Out | Owned by CM-11 (interim unit price from CM-02 until CM-11 SPEC) |
| **Cash / AR ledger UI** | Out | Owned by **CM-12** — including Blueprint M10 **Refund Details** / Refund Register surfaces (**CM-10 may deep-link / trigger only**) |
| **Tender capture / outstanding view** | In (CM-10 UX shell) | Capture tender fields that **trigger CM-12**; unpaid outstanding **view** only (**CJ-27 Open**) |

---

## 6. User Workflows

### WF-CM10-01 Quick Sale — Scenario D path

```
Authorised user (BR-07 Ops/X or BR-04 Ops) → Open Quick Sale at store/counter (CM-01)
→ Search / scan product → Add to cart (Active SKU only — PR-004)
→ Validate qty ≤ CM-07 Available at selling location
→ Select registered Active customer OR continue as walk-in (registration NOT compulsory)
→ Apply discount within demo/policy limit (or request Appr if beyond — CJ-25/41 Open)
→ Enter payment tender(s) [Assumed → CM-12] — no old-gold mode
→ Finalise Sale (§11.1)
→ Invoice created once; Sales Register shows invoice; CM-07 Available↓ once
→ Resubmit / double-click Finalise does NOT create a second invoice
```

Maps to **this spec §11.1** (Finalise Sale) under the **CJ-C1 §9 twelve-element** standard.

### WF-CM10-02 Save Estimate (optional)

```
Build cart (customer or walk-in optional) → Save Estimate
→ Estimate document retained; stock NOT reduced; Reserved NOT moved unless later Hold policy explicitly posts
→ Convert / open estimate into cart when operator continues [Provisional]
→ Do NOT invent auto-expiry while CJ-30 Open
```

Maps to **this spec §11.4** (Save Estimate).

### WF-CM10-03 Hold Sale (optional)

```
Build cart → Hold Sale (authorised)
→ Held-sale document saved
→ Post to CM-07: Available↓ Reserved↑ at selling location (same org total)
→ Resume Hold → complete as Finalise (consume Reserved) OR Release Hold → Reserved↓ Available↑
→ Do NOT invent expiry auto-release while CJ-30 Open
→ No CM-07-native Reserve UI — only this CM-10 post
```

Maps to **this spec §11.5** (Hold Sale / Release).

### WF-CM10-04 Initiate Return — Scenario F start

```
Open completed invoice (Sales Register / Invoice Details)
→ Initiate Return (§11.2)
→ Select returned product line(s) and quantity (≤ originally sold / remaining returnable)
→ Capture return reason
→ Require inspection outcome before Complete (Available / Hold / Damaged — CJ-29 Assumed)
→ Do not invent eligibility calendar window while CJ-28 Open (Assumed: original-sale reference + outcome required)
```

Maps to **this spec §11.2** (Initiate Return).

### WF-CM10-05 Complete Return — Scenario F finish

```
Return Draft with lines + reason + inspection outcome → Complete Return (§11.3)
→ Sales return document Completed (revenue impact via net sales / CM-13 — Assumed)
→ CM-07 reflects stock per outcome (Available restock OR Hold OR Damaged — damaged NOT auto-Available)
→ Trigger **cash refund** path in CM-12 [Assumed] — cash movement ONLY (credit-note product out while CJ-27 Open)
→ Cash refund must NOT reduce revenue a second time (CJ-C1 §8; CJ-36 Assumed)
→ Above-threshold return/refund: simulate Appr (BR-04 → BR-03 → BR-01); SoD-03: refund executor ≠ independent approver when required (CJ-39/42 Open)
```

Maps to **this spec §11.3** (Complete Return).

### WF-CM10-06 Discount beyond limit (simulate Appr)

```
Operator applies discount > demo/normal limit
→ Block self-complete without Appr when SoD/policy requires
→ Simulate BR-04 (scoped) / BR-03 / BR-01 approval
→ Record approver attribution
→ Numeric limit values remain Open (CJ-25, CJ-41) — use labelled demo thresholds only
```

### WF-CM10-07 Outstanding / partial settle visibility **[Open CJ-27 / CJ-35]**

```
If sale not fully tendered:
→ Assumed: may show outstanding amount / view [CJ-27 Assumed prototype note]
→ Do NOT invent credit-sale UX, instalment plans, or sale-blocking credit-limit enforcement while CJ-27 / CJ-35 Open
→ Customer outstanding balance truth remains CM-12 when present (CM-09 panel pattern)
```

---

## 7. Roles and Permissions (CJ-C3)

Aligned to the approved CJ-C3 matrix for **CM-10**:  
`BR-01: V, Appr, Z*` · `BR-02: V` · `BR-03: V, Appr` · `BR-04: Ops, Appr scoped` · `BR-05: V` · `BR-06: None` · `BR-07: Ops, S, X` · `BR-08: V, refund assist` · `BR-09: V`

**Primary business owner / day-to-day:** **BR-07** Sales Executive (Ops, Submit, Execute/Complete).  
**Store co-executor / scoped approver:** **BR-04** Store Manager (Ops, Appr scoped).  
**Higher Appr:** **BR-03** / **BR-01** for exceptional discount, return, refund.  
**BR-06 Procurement:** **None** on CM-10.  
**BR-08:** View + refund assist (execution remains CM-12; SoD applies).

| Role | CM-10 authority (per CJ-C3) |
|------|-----------------------------|
| **BR-01 Organisation Owner** | View; Appr; Z* corrections |
| **BR-02 Organisation Administrator** | View |
| **BR-03 Operations Manager** | View; Appr |
| **BR-04 Store Manager** | **Ops**; **Appr scoped** (discount / return / refund within store policy) |
| **BR-05 Inventory Executive** | View (availability context) |
| **BR-06 Procurement Executive** | **None** |
| **BR-07 Sales Executive** | **Ops, S, X** — primary cart, Finalise, Initiate Return |
| **BR-08 Finance Executive** | View; refund assist (execute path via CM-12; not independent self-Appr of own refund when SoD requires) |
| **BR-09 Auditor** | View only |

**SoD (discount / return / refund Appr) [Confirmed intent / Open mode]:**  
- BR-07 completes sales but **cannot self-approve** exceptional discount, above-policy return, or above-threshold refund when approval is required.  
- Refund **execution** (CM-12) and independent refund **approval** must be separable when SoD requires (**CJ-C3 SoD-03 / SoD-03a**).  
- Preferred SoD mode (**Strict / Standard / Relaxed**) remains **Open** (**CJ-39**, **CJ-42**) — Scope A may simulate Standard with labelled demo thresholds.

Scope A may **simulate** personas. Do not claim production RBAC.

**Location operate scope [Provisional]:** Day-to-day sell/return at **assigned store/counter** for BR-07 / BR-04; multi-store oversight for BR-03 / BR-01 without inventing franchise multi-tenant partitions.

---

## 8. Data Requirements

| Field / concept | Scope A requirement | Notes |
|-----------------|---------------------|-------|
| Sale / Invoice ID | System | Unique invoice reference on Finalise |
| Cart / session ID | System | Working basket before Finalise |
| Selling location / counter | **Mandatory** | From CM-01 |
| Customer ID | Optional | Required only when registered path chosen; Active only for **new** selection |
| Walk-in marker | System / boolean | When no Customer ID |
| Line: SKU / qty / unit price | **Mandatory** on Finalise | Active SKU for **new** lines (PR-004) |
| Line discount | Optional | Within demo/policy; Appr if beyond |
| Tax amounts | Calculated | CM-16 config **[Assumed]**; CJ-24 Open |
| Tender lines | Required for full settle narrative | Modes configured; **no old-gold** |
| Outstanding amount | Display / Assumed | CJ-27 Open — do not invent credit UX |
| Estimate ID / Hold ID | System when used | Expiry **Open** (CJ-30) |
| Return ID | System | References original invoice |
| Return reason | **Mandatory** on Complete Return | |
| Inspection outcome | **Mandatory** on Complete Return | Available / Hold / Damaged (**CJ-29 Assumed**) |
| Refund / credit reference | Link to CM-12 when present | Cash ≠ second revenue cut |
| Created / completed attribution | System | Audit minimum; Appr attribution when used |

**Do not invent** mandatory credit-limit, eligibility-window, or metal-rate fields.

---

## 9. Business Rules

| ID | Rule |
|----|------|
| **SR-001** | Selling location / counter required; must be a valid operable CM-01 location context. |
| **SR-002** | **New cart lines:** only **Active** SKUs (**CM-02 PR-004**). Historical completed lines remain displayable if SKU later Inactive. |
| **SR-003** | Sale qty must not exceed **CM-07** sellable qty at the selling location (normally Available; Reserved only when consuming a Hold). |
| **SR-004** | **Finalise Sale** reduces on-hand **once** (CM-07 reflect); **Sold is not** an on-hand SKU balance status. |
| **SR-005** | Completed sales have a **unique invoice reference**; **repeated Finalise / resubmit must not duplicate** the sale. |
| **SR-006** | Walk-in sales are allowed; customer registration is **not** compulsory (**[Confirmed]** Blueprint M9/M10). |
| **SR-007** | Registered-customer path: only **Active** CM-09 customers may be newly selected (**[Confirmed]** via CM-09 CR-002 contract). |
| **SR-008** | Selling prices and discount **policy** are consumed from **CM-11** (**[Assumed]** — no CM-11 SPEC yet); CM-10 must not own a parallel price ledger. **Interim Scope A:** until CJ-SPEC-CM-11 exists, unit selling price is consumed from **CM-02** product-level selling price (labelled demo/list) — still consume-only, not a CM-10 ledger. |
| **SR-009** | Discounts beyond demo/normal limit require **Appr** (simulate BR-04+). Numeric limits **Open** (**CJ-25**, **CJ-41**) — labelled demo thresholds only. |
| **SR-010** | Tax is applied from **CM-16** configuration (**[Assumed]**); **not** a hardcoded precious-jewellery special (**CJ-24 Open**). |
| **SR-011** | Payment modes are configured; **old-gold / scrap exchange tender is forbidden**. |
| **SR-012** | Payment receipt / AR / refund posting owned by **CM-12** (**[Assumed]** — no CM-12 SPEC yet); CM-10 triggers, does not keep a shadow cash ledger. |
| **SR-013** | **Credit / partial-pay UX** (**CJ-27 Open**): Assumed outstanding **view** only — **do not invent** instalments, credit accounts, or settlement credit UX. **Finalise underpayment (**[Assumed]**):** Scope A may Finalise when tender total &lt; invoice total and show outstanding via Assumed CM-12; Finalise is **not** blocked solely because tender &lt; total while CJ-27/CJ-35 Open. Scenario D happy path remains **full tender**. |
| **SR-014** | **Credit limits** (**CJ-35 Open**): Assumed **not enforced** beyond outstanding view — **do not invent** sale-blocking limits. |
| **SR-015** | Estimates and held sales are **supported**; **expiry automation Open** (**CJ-30**) — do not invent. |
| **SR-016** | **Reserved** quantity moves **only** via authorised **CM-10 held-sale** (allocate/release/consume) posts reflected by CM-07 — never via CM-07-native Reserve UI. Scope A synonym: CM-07 “allocation” / held-sale-allocation wording means **this Hold Sale reserve / release / consume** path — **not** a second document type. |
| **SR-017** | Estimates do **not** reduce Available unless explicitly converted/held under Hold rules that post Reserved. |
| **SR-018** | Sales returns **must reference an original sale** wherever applicable (**[Confirmed]** Blueprint; **CJ-28** Assumed prototype behaviour). |
| **SR-019** | **Inspection outcome required** before Complete Return; damaged goods must **not** automatically become Available (**CJ-29 Assumed**). |
| **SR-020** | Return outcomes: restock **Available**, or place **Hold**, or **Damaged** per outcome (**CJ-29 Assumed**). |
| **SR-021** | Sales return affects **net sales / revenue** (via CM-13); **cash refund is a cash movement** and must **not** cause a second revenue reduction (**[Confirmed]** CJ-C1 §8; **CJ-36 Assumed**). |
| **SR-022** | Above-policy return / above-threshold **cash refund** / exceptional discount require **Appr** with SoD intent (**§9.1**; **CJ-39** / **CJ-42 Open** for mode — do not hard-code final mode). |
| **SR-023** | Completed stock-affecting sale/return documents are not silently overwritten; corrections use governed Z* / adjusting paths (**CJ-C1 §9**). |
| **SR-024** | No precious-metal, hallmark, purity, or old-gold exchange workflows in CM-10. |
| **SR-025** | **Coordinated completion (**[Confirmed]** integrity intent / **[Assumed]** cross-module contract):** Finalise Sale and Complete Return succeed **only** when CM-10 document completion, CM-07 stock reflect, and required CM-12 tender/AR/refund trigger all succeed for that attempt (**§11.6**). Partial business outcomes are **forbidden**. |
| **SR-026** | **Idempotent retry:** Re-submit / retry of Finalise Sale or Complete Return against an already **Completed** document must **not** create a second invoice/return, second CM-07 movement, or second CM-12 tender/refund effect. |
| **SR-027** | **Open return drafts — returnable qty:** For each original invoice line, Σ(qty on **open Draft** returns) + Σ(qty on **Completed** returns) must **not** exceed originally sold (remaining returnable). A new Draft line or Draft qty edit that would breach this cap is **rejected**. Cancelling a Draft frees its reserved returnable qty. |
| **SR-028** | **Cash refund ≠ customer credit / credit-note:** Scope A Complete Return settlement outcome is **cash refund** (trigger CM-12 cash; **CJ-36**). Customer credit / credit-note issuance, store credit balances, and credit-sale settlement remain **out of invented Scope A rules** while **CJ-27 Open** — do not offer a working credit-note product path; Scenario F “applicable credit” is a **placeholder label only** until CM-12 / CJ-27 close (**§13.1**). |
| **SR-029** | **Held-sale consume on Finalise:** When Finalising a held sale, CM-07 **decreases Reserved** for the held qty and the sale **consumes that held quantity**. **Available must not also be reduced** for the same qty (no double stock take). Non-held Finalise reduces **Available** once. |
| **SR-030** | **Self-approval restriction (**[Confirmed]** CJ-C3):** When exceptional discount, above-policy return, or above-threshold cash-refund **Appr** is required, the initiating/executing user must **not** be the **sole** approver (**BR-07 Approvals**; refund execute≠Appr = **SoD-03** / **SoD-03a** — cash ≠ second revenue cut). Do **not** cite stock-adjustment **SoD-01** for these sale controls. Mode Strict/Standard/Relaxed remains **Open** (**CJ-39** / **CJ-42**) — Scope A **simulates** Standard-like separation; any Relaxed self-approved exception remains **audited** and must not be treated as closed policy. |

### 9.1 Approval authority (exceptional discount / return / refund) **[Confirmed]** intent / **[Open]** mode

| Action needing Appr | Typical initiator / executor | Typical independent Appr (when required) | Self-approval |
|---------------------|------------------------------|------------------------------------------|---------------|
| Exceptional / beyond-limit **discount** | **BR-07** Ops (or **BR-04** Ops) | **BR-04** scoped → **BR-03** → **BR-01** | Initiator ≠ sole approver when Appr required (**SR-030**) |
| Above-policy **return** Complete | **BR-07** / **BR-04** Ops | **BR-04** → **BR-03** → **BR-01** | Same |
| Above-threshold **cash refund** | Capture/trigger via CM-10; **execute/post** via **CM-12** (**BR-08** assist) | Independent Appr: **BR-04** / **BR-03** / **BR-01** (or another authorised Finance user who did **not** execute that refund) | Refund **executor ≠** independent approver when Appr required (CJ-C3 BR-08) |

Numeric thresholds remain **Open** (**CJ-25**, **CJ-41**). SoD mode remains **Open** (**CJ-39**, **CJ-42**). Do not invent final commercial SoD law in this specification.

---

## 10. Validation Rules

| ID | Validation |
|----|------------|
| **SRV-001** | Finalise rejected without selling location/counter. |
| **SRV-002** | Finalise rejected if cart has no lines. |
| **SRV-003** | Add-to-cart rejected for Inactive SKU (new lines). |
| **SRV-004** | Line qty > Available (or authorised Reserved consume) rejected. |
| **SRV-005** | Registered customer selection rejected if customer Inactive or missing. |
| **SRV-006** | Discount > demo/normal limit rejected without recorded Appr when policy requires. |
| **SRV-007** | Old-gold / scrap exchange tender mode rejected / not offered. |
| **SRV-008** | Second Finalise of an already Completed sale rejected (idempotent — no duplicate invoice). |
| **SRV-009** | Initiate Return rejected without reference to a Completed original sale (where applicable). |
| **SRV-010** | Complete Return rejected without return reason. |
| **SRV-011** | Complete Return rejected without inspection outcome ∈ {Available, Hold, Damaged} (**CJ-29 Assumed**). |
| **SRV-012** | Return qty > originally sold / remaining returnable qty rejected (**including** when summing **other open Draft** returns on the same invoice line — **SR-027**). |
| **SRV-013** | Complete Return that would auto-Available damaged goods without Damaged/Hold outcome rejected. |
| **SRV-014** | Finalise Sale / Complete Return rejected (document remains non-Completed; no committed stock/finance side-effects from the failed attempt) if CM-07 reflect **or** required CM-12 trigger fails (**§11.6**). |
| **SRV-015** | Retry Finalise / Complete on already Completed document rejected as duplicate — no second CM-07 or CM-12 effect (**SR-026**). |
| **SRV-016** | Draft return create/edit rejected when Σ open Draft qty + Completed return qty on that invoice line would exceed sold qty (**SR-027**). |
| **SRV-017** | Complete Return settlement path offering invented customer credit-note / store-credit product rejected while **CJ-27 Open** — Scope A cash-refund path only (**SR-028**). |
| **SRV-018** | Exceptional discount / above-policy return / above-threshold refund Appr rejected if sole approver = initiator/executor when separation is required (**SR-030**). |

---

## 11. Significant Transactions — CJ-C1 §9

Each map below is mandatory for build-ready integrity under the **CJ-C1 §9 twelve-element** standard. **§11.1–§11.5** are sections of **this specification** (C1 §11 is the organisation model — not these maps).

### 11.1 Finalise Sale

Transaction documented: **Finalise Sale**.

| Element | Definition for Finalise Sale |
|---------|------------------------------|
| **1. Transaction name** | Finalise Sale |
| **2. Owning module** | **CM-10** — Sales & Billing |
| **3. Business purpose** | Complete a counter sale: create a unique invoice, settle or record tenders, reduce sellable stock once, and leave an attributable commercial record for register, history and P&L |
| **4. Preconditions** | Valid store/counter (CM-01); cart with ≥1 Active-SKU line; qty ≤ CM-07 sellable at location; customer Active **or** walk-in; discounts within limit or Appr recorded; tax calculable from config; payment capture path available per Assumed CM-12 contract (**§13.1**). Full tender is Scenario D happy path; underpayment may Finalise with outstanding view (**CJ-27 Open** — no instalments/credit-account UX; **CJ-35 Open** — no sale-blocking credit limits) |
| **5. Permissions** | Initiate/Execute: **BR-07** Ops/S/X; **BR-04** Ops; exceptional discount Appr: **BR-04** scoped → **BR-03** → **BR-01** with **SR-030** self-approval restriction; **BR-06 None**. Scope A may simulate |
| **6. Validations** | **§10** SRV-001–SRV-008, SRV-014–SRV-015, SRV-018: location; lines; Active SKU; availability; customer/walk-in; discount Appr; no old-gold; no duplicate Finalise; coordinated completion |
| **7. State transitions** | Cart/session → **Completed invoice** only on **full coordinated success** (**§11.6**); Hold (if any) → Consumed/Closed on successful Finalise of that hold |
| **8. Affected records** | Sales invoice (unique reference); cart closed; tender/AR trigger to **CM-12** (**[Assumed]**); CM-09 history consumers; CM-13 net-sales facts (**[Assumed]**) |
| **9. Inventory impact** | **CM-07** reflect once: **non-held** → Available↓; **held** → Reserved↓ for consumed hold qty only (**SR-029** — Available **not** also reduced for that qty); movement history; optional unit → terminal **Sold** marker; **Sold ≠ on-hand SKU status**; never leave sold qty in Available or Reserved |
| **10. Financial impact** | **Triggers CM-12** to create payment receipt and/or customer receivable (**[Assumed]** — CM-10 does not own receipts); tax collected is **not** revenue (CJ-C1 §8); selling price from CM-11 consume (**[Assumed]**; interim CM-02 product selling price); inventory cost/COGS basis remains CM-07 |
| **11. Audit requirements** | Who finalised and when; invoice reference; location; customer/walk-in; lines/qty/prices/discounts/tax; tender summary; Appr identity if used; stock post reference; coordination outcome |
| **12. Reversal / correction rules** | No silent re-edit of Completed invoice; no duplicate on resubmit (**SR-026**); failed attempt leaves no partial CM-07/CM-12 commit (**§11.6**); corrections via governed return, Z*, or adjusting financial/stock paths — never silent overwrite |

### 11.2 Initiate Return

Transaction documented: **Initiate Return**.

| Element | Definition for Initiate Return |
|---------|--------------------------------|
| **1. Transaction name** | Initiate Return |
| **2. Owning module** | **CM-10** — Sales & Billing |
| **3. Business purpose** | Open a sales-return document against a completed sale so lines, reason and inspection can be captured before stock and refund effects |
| **4. Preconditions** | Completed original invoice exists; user authorised; returnable qty remains on selected lines **after** counting other open Drafts (**SR-027**); Scope A does **not** invent a calendar eligibility window while **CJ-28 Open** (Assumed gate: original-sale reference + later outcome) |
| **5. Permissions** | **BR-07** Ops/S; **BR-04** Ops; above-policy returns may require Appr before Complete (**§9.1**) |
| **6. Validations** | Original sale reference present; selected lines belong to that sale; qty ≤ remaining returnable **including open Drafts** (**SRV-012**, **SRV-016**); document not already Completed |
| **7. State transitions** | Return: **none/Draft** → **Draft / In Progress** (not yet stock/finance complete); Draft qty **allocates** returnable capacity until Cancel or Complete |
| **8. Affected records** | Sales return Draft; links to original invoice; **no** CM-07 stock change yet; **no** CM-12 refund yet |
| **9. Inventory impact** | **None** at Initiate |
| **10. Financial impact** | **None** at Initiate |
| **11. Audit requirements** | Who initiated and when; original invoice reference; draft lines |
| **12. Reversal / correction rules** | Cancel Draft return without stock/finance effect and **free** its returnable allocation; do not silently alter Completed original sale |

### 11.3 Complete Return

Transaction documented: **Complete Return**.

| Element | Definition for Complete Return |
|---------|--------------------------------|
| **1. Transaction name** | Complete Return |
| **2. Owning module** | **CM-10** — Sales & Billing |
| **3. Business purpose** | Finalise the sales return with inspection outcome so inventory is restocked or quarantined correctly and a **cash refund** can be triggered without double-cutting revenue |
| **4. Preconditions** | Return Draft with lines; **return reason** present; **inspection outcome** present (**CJ-29 Assumed**); Appr recorded if above policy (**§9.1**); CM-07 able to reflect outcome; settlement path = **cash refund** for Scope A (**SR-028**) |
| **5. Permissions** | Complete/Execute: **BR-07** X / **BR-04** Ops; Appr for above-policy return/refund per **§9.1**; cash-refund execute assist **BR-08** via CM-12 with executor ≠ independent approver when Appr required |
| **6. Validations** | **§10** SRV-009–SRV-018 as applicable; outcome ∈ {Available, Hold, Damaged}; damaged not forced to Available; no invented credit-note path (**SRV-017**) |
| **7. State transitions** | Return Draft → **Completed** only on **full coordinated success** (**§11.6**) |
| **8. Affected records** | Completed sales return; original invoice return linkage; CM-09 return history consumer; CM-13 net-sales return fact (**[Assumed]**) |
| **9. Inventory impact** | **CM-07** reflect once per Completed return: increase **Available**, or place **Hold**, or **Damaged** per outcome (**CJ-29 Assumed**); never blind auto-Available for damaged |
| **10. Financial impact** | Sales return reduces **revenue via net sales** (CM-13); **triggers CM-12** to create **cash refund** movement (**[Assumed]** — Refund Details / Refund Register owned by CM-12); **cash refund must not** reduce revenue a second time (**CJ-36 Assumed** / CJ-C1 §8). Customer credit / credit-note **not** inventable while **CJ-27 Open** (**SR-028**) |
| **11. Audit requirements** | Who completed and when; reason; outcome; qty; stock post reference; cash-refund reference; Appr identity if used; coordination outcome |
| **12. Reversal / correction rules** | No silent un-complete; failed attempt leaves no partial CM-07/CM-12 commit (**§11.6**); further corrections via governed adjusting/Z* paths; do not post a second independent revenue cut through refund |

### 11.4 Save Estimate (optional)

Transaction documented: **Save Estimate**.

| Element | Definition for Save Estimate |
|---------|------------------------------|
| **1. Transaction name** | Save Estimate |
| **2. Owning module** | **CM-10** |
| **3. Business purpose** | Preserve a non-final commercial proposal for later continuation without treating it as a completed sale |
| **4. Preconditions** | Cart context; authorised user; SKUs valid for estimate lines (Active for new lines) |
| **5. Permissions** | **BR-07** Ops/S; **BR-04** Ops |
| **6. Validations** | Enough identity to reopen (lines; optional customer); no fake “Completed sale” status |
| **7. State transitions** | Estimate created/updated as **Open / Saved** (labels **[Provisional]**) |
| **8. Affected records** | Estimate document only |
| **9. Inventory impact** | **None** (unless operator separately Holds — §11.5) |
| **10. Financial impact** | **None** |
| **11. Audit requirements** | Who saved and when; estimate reference |
| **12. Reversal / correction rules** | Edit/cancel Open estimate; **do not invent expiry purge** while **CJ-30 Open**; converting to sale uses Finalise Sale rules |

### 11.5 Hold Sale / Release (optional)

Transaction documented: **Hold Sale** (and **Release Hold**).

| Element | Definition for Hold Sale / Release |
|---------|-------------------------------------|
| **1. Transaction name** | Hold Sale / Release Hold |
| **2. Owning module** | **CM-10** |
| **3. Business purpose** | Park a sale and optionally reserve stock so another cart cannot freely sell that qty, without completing invoice or inventing CM-07 Reserve UI |
| **4. Preconditions** | Cart with lines; sufficient Available at location for Hold; authorised user |
| **5. Permissions** | **BR-07** Ops/S/X; **BR-04** Ops; Appr if policy requires for long/large holds **[Provisional]** |
| **6. Validations** | Available sufficient for reserve qty; Hold reference required on CM-07 post; Release only against existing Reserved for that hold |
| **7. State transitions** | Hold: Open/Held; Release: Held → Released; Consume: Held → Consumed via Finalise |
| **8. Affected records** | Hold document; link to cart/estimate as applicable |
| **9. Inventory impact** | Hold: CM-07 Available↓ Reserved↑; Release: Reserved↓ Available↑; **Consume on Finalise:** Reserved↓ for held qty only — sale consumes that held quantity; **Available is not reduced again** for the same qty (**SR-029**) |
| **10. Financial impact** | **None** until Finalise |
| **11. Audit requirements** | Who held/released and when; qty; location; CM-07 movement reference |
| **12. Reversal / correction rules** | Release or consume via Finalise; **do not invent auto-expiry release** while **CJ-30 Open** |

### 11.6 Coordinated completion and failure recovery **[Confirmed]** integrity / **[Assumed]** CM-12

Applies to **Finalise Sale** (§11.1) and **Complete Return** (§11.3). CM-10 owns the commercial document; CM-07 owns stock reflect; CM-12 owns tender/AR/cash-refund posts (Assumed until CJ-SPEC-CM-12).

| Rule | Definition |
|------|------------|
| **Success condition** | The CM-10 document may move to **Completed** **only when** (a) CM-10 validations pass, (b) CM-07 stock reflect for that completion succeeds once, and (c) every **required** CM-12 trigger for that completion succeeds once (Finalise: tender and/or AR outstanding per §13.1; Complete Return: cash-refund trigger when refund amount &gt; 0). |
| **No partial outcomes** | It is **forbidden** to leave a Completed invoice/return without its required CM-07 movement, or a CM-07 sale/return movement without a Completed CM-10 document, or a CM-12 tender/refund posted without the matching Completed CM-10 document for that attempt. |
| **Failure recovery** | If any required step fails after the attempt starts: **do not** mark the CM-10 document Completed; **do not** leave a committed CM-07 movement or CM-12 tender/refund for that attempt (roll back / compensate / withhold commit — engineering choice; business outcome must be “as if the attempt did not complete”). Operator may correct and retry. |
| **Idempotent retry** | If the document is already Completed (prior successful coordination), retry/resubmit is a **no-op reject**: no second invoice/return identity, no second CM-07 movement, no second CM-12 effect (**SR-026** / **SRV-015**). |
| **Ordering (business)** | Validate → reserve completion intent → CM-07 reflect → CM-12 required triggers → mark CM-10 Completed. Exact technical transaction mechanism is out of scope; **business atomicity** of the outcome is in scope. |
| **CM-07 handoff (no CM-07 amendment)** | CM-07 reflects a **coordination-authorised / completion-bound** sale or return post for this attempt. The CM-10 document reaches durable **Completed** status **only after** full §11.6 success. Approved CM-07 wording that refers to a “completed” sale/return outcome is satisfied by this coordinated completion — Antigravity must **not** invent a contradiction requiring CM-07 body change. |
| **Optional CM-12** | If tender amount = 0 and no AR outstanding view is required on Finalise, or refund amount = 0 on Complete Return, the CM-12 step may be skipped without breaking coordination — stock + CM-10 completion still must both succeed. |

---

## 12. Status Lifecycle

### 12.1 Sale / invoice

```
Cart/Session (open) → Completed (Finalised invoice)
Optional: Cart → Estimate (Saved) → Cart → Completed
Optional: Cart → Held → (Release → Cart) OR (Finalise → Completed)
```

| State | Stock | Finance |
|-------|-------|---------|
| Cart open | No sale movement | No invoice |
| Estimate Saved | No movement (unless separately Held) | None |
| Held | Available↓ Reserved↑ via CM-07 | None until Finalise |
| Completed (non-held) | Available↓ once | Invoice + CM-12 tender/AR trigger |
| Completed (from Hold) | Reserved↓ once for held qty; Available **not** reduced again for that qty | Invoice + CM-12 tender/AR trigger |

### 12.2 Sales return

```
Draft / In Progress → Completed
(Draft may be Cancelled with no stock/finance effect)
```

| Transition | Effect |
|------------|--------|
| → Draft | Lines/reason/outcome capture; **allocates returnable qty** vs other Drafts (**SR-027**); no stock/finance |
| → Completed | Coordinated CM-07 outcome post + CM-12 **cash-refund** trigger (**§11.6**); net-sales return fact |
| Cancel Draft | No stock/finance; **frees** returnable allocation |

Richer commercial return statuses remain **[Open]** / out of Scope A invention.

---

## 13. Cross-Module Dependencies

| Module | CM-10 relationship |
|--------|--------------------|
| **CM-01** | Store / counter context for every sale and return |
| **CM-02** | SKU identity; Active-only new lines (**PR-004**); barcode search/scan |
| **CM-07** | Availability read; Finalise/return/hold posts reflected; Sold ≠ on-hand; Reserved only from CM-10 holds |
| **CM-09** | Active customer select or walk-in; composed purchase/return history consumes CM-10 docs |
| **CM-11** | Selling price + discount policy **consumed** — **[Assumed]** (**no approved CJ-SPEC-CM-11**). Interim: **CM-02** product-level selling price |
| **CM-12** | Payment receipt, AR, refund **triggered** — **[Assumed]** (**no approved CJ-SPEC-CM-12**). Owns **Refund Details** / Refund Register (Blueprint M10 screen label maps here) |
| **CM-13** | Net sales / returns consumption — **[Assumed]** until CM-13 SPEC |
| **CM-16** | Tax, numbering, return-policy / threshold / SoD config hooks — **[Assumed]** where SPEC absent |
| **CM-08** | Not a sale path; damaged disposition after return may later coordinate — do not merge docs |

**Dependency honesty:** There are **no approved CJ-SPEC-CM-11 or CJ-SPEC-CM-12** documents yet. Price, discount-policy, payment, AR and refund behaviours in this specification are **[Assumed]** from Blueprint M10/M11/M12, CJ-C1 §8, CJ-C2 and Clarification Register rows. Do not treat Assumed finance/pricing UX as PO-approved CM-11/CM-12 law.

**Shared foundation:** One sale document by invoice ID; CM-07 is sole stock quantity authority; CM-12 is sole cash/AR/refund authority when present; CM-09 never stores a shadow sale ledger. CM-07 “allocation” wording = CM-10 held-sale reserve/release/consume only.

### 13.1 Assumed CM-12 trigger minimums **[Assumed]**

Minimum fields CM-10 must supply when triggering CM-12 (not a CM-12 SPEC; not inventing ledger UX). Coordinated with **§11.6**.

| Trigger | When | Minimum payload (Assumed) | Scope A status |
|---------|------|---------------------------|----------------|
| **Tender / payment receipt** | Finalise Sale with tender amount &gt; 0 | Sale/invoice link; payment mode(s); amount per mode; optional reference/instrument id; store/counter; who/when | **In** — Assumed |
| **AR / outstanding** | Finalise Sale with tender total &lt; invoice total (**CJ-27 Open**) | Sale/invoice link; invoice total; tendered total; outstanding amount; customer id **or** walk-in marker; who/when — **view** in CM-10; post owned by CM-12 | **In** as outstanding **view** only — no credit-account UX |
| **Cash refund** | Complete Return with refund amount &gt; 0 | Return doc link; original sale/invoice link; refund amount; mode = **cash only** (**CJ-36** / CJ-C1 §8); optional reference; who/when; Appr id if above threshold | **In** — Assumed; owns Refund Details / Refund Register |
| **Customer credit / credit-note** | Scenario F “applicable credit” wording | — | **Out of invented Scope A rules** while **CJ-27 Open** (**SR-028**). Do **not** ship a working credit-note / store-credit product path from CM-10. Placeholder label only until CJ-27 / approved CM-12 close. |

**Cash refund vs credit (explicit):**

| Outcome | Meaning | Revenue | Cash |
|---------|---------|---------|------|
| **Cash refund** | Money returned to customer via CM-12 cash movement | Sales return already reduces net sales; refund must **not** cut revenue again | Yes |
| **Customer credit / credit-note** | Obligation / credit balance for later use | Not defined as inventable Scope A settlement | Not a cash refund |

CM-10 **triggers CM-12 to create** in-scope records; CM-10 must not persist a shadow cash/AR/refund ledger.

---

## 14. Boundaries vs Adjacent Modules

| Module | Boundary |
|--------|----------|
| **CM-09** | Owns customer master + walk-in **policy constraint**. CM-10 owns selection UX and sale documents. |
| **CM-07** | Owns balances and movement ledger. CM-10 owns sale/return/hold documents and posts outcomes. |
| **CM-11** | Owns price/discount **policy**. CM-10 **applies** prices/discounts on the invoice. |
| **CM-12** | Owns receipts, receivables, refunds, and Blueprint **Refund Details** / Refund Register. CM-10 **triggers** settlement/refund (may deep-link); shows tender capture / outstanding **view** only. |
| **CM-16** | Owns tax rates, numbering, threshold/return-policy config. CM-10 consumes. |
| **CM-13** | Owns P&L formulas. CM-10 supplies sales/return facts. |
| **CM-08** | Stock ops documents — not sales. |

---

## 15. Reports and Operational Visibility

| Need | Scope | Notes |
|------|-------|-------|
| Sales Register | A | CM-10 |
| Invoice details / print preview | A | CM-10 |
| Estimates / held sales lists | A | CM-10 |
| Returns register | A | CM-10 |
| Walk-in vs registered mix | B / CM-14 | Facts from CM-10 |
| Discount exception audit | B | With Appr trail |
| Net sales / returns in P&L | A when CM-13 ready | CM-13 owns formulas |

Cross-module packs → **CM-14**; P&L → **CM-13**.

---

## 16. Notifications and Exceptions

| Event | Behaviour |
|-------|-----------|
| Qty > Available | Block add/Finalise |
| Inactive SKU on new line | Block |
| Inactive customer on registered path | Block; walk-in still allowed |
| Discount beyond demo limit | Require simulate Appr; initiator ≠ sole approver (**SR-030**) |
| Duplicate Finalise | Reject — keep single invoice; no second CM-07/CM-12 |
| CM-07 or CM-12 step fails mid-Finalise/Complete | Document stays non-Completed; no partial commit (**§11.6**) |
| Second open Draft over-allocates returnable qty | Reject Draft create/edit (**SR-027**) |
| Return without original sale ref | Block (where applicable) |
| Return without inspection outcome | Block Complete |
| Damaged outcome | Stock to Damaged/Hold — not auto-Available |
| Cash-refund posting | CM-12 cash only; no second revenue cut |
| Credit-note / store-credit product ask | **Out** while CJ-27 Open (**SR-028**) |
| Credit limit exceeded | **No enforcement** while CJ-35 Open |
| Estimate/hold expired | **No auto behaviour** while CJ-30 Open |
| Self-approve exceptional discount/return/refund | Block when Appr required under simulated Standard (**SR-030**); mode Open |

---

## 17. Edge Cases

| Case | Expected |
|------|----------|
| Double-click / retry Finalise | One invoice only; no second CM-07/CM-12 (**SR-026**) |
| Finalise fails after stock attempt | No Completed invoice; no lasting partial CM-07/CM-12 for that attempt (**§11.6**) |
| Complete Return fails after stock attempt | Draft remains; no lasting partial CM-07/CM-12 for that attempt |
| Walk-in + later customer create | Sale remains walk-in unless explicitly reassigned under governed edit — do not invent silent rewrite |
| Hold then Finalise | Reserved↓ for held qty; Available **not** reduced again (**SR-029**) |
| Hold then Release | Reserved → Available; no invoice |
| Estimate without Hold | No stock movement |
| Two Draft returns on same line | Combined Draft + Completed qty ≤ sold; third over-allocation rejected (**SR-027**) |
| Partial line return | Qty ≤ remaining returnable (Draft-aware); outcome per returned qty |
| CM-11 / CM-12 SPEC absent | Use Assumed consume/trigger contracts; show explicit gaps in QA where finance depth missing |
| Partial payment | Outstanding **view** Assumed; no invented credit UX (**CJ-27**) |
| Credit-note settlement ask | Refuse inventing product path (**SR-028**); cash refund only in Scope A |
| Multi-tender | Allowed among configured modes; still no old-gold |
| SKU becomes Inactive after sale | Historical invoice remains; new lines blocked |
| Franchise / multi-brand ask | Escalate — do not invent multi-tenant sale silos |

---

## 18. Acceptance Criteria

### Scope A

1. Quick Sale requires store/counter context from **CM-01**.  
2. Operator can search/scan and add **Active** SKUs only to **new** cart lines (**PR-004**); Inactive blocked.  
3. Cart qty cannot exceed **CM-07** Available (or authorised Reserved consume) at selling location.  
4. Operator can select an **Active** customer **or** continue as **walk-in**; registration is **not** compulsory.  
5. **Scenario D — Sales (end-to-end):**  
   1. Open Park Street Quick Sale.  
   2. Search for a product.  
   3. Add it to the cart.  
   4. Select a customer or walk-in.  
   5. Apply a discount.  
   6. Enter payment.  
   7. Finalise the invoice.  
   8. Open the Sales Register.  
   9. Open the invoice.  
   10. Verify inventory.  
   **Expected:** sale recorded **once**; payment recorded (via Assumed CM-12 path); **Available decreases correctly once**; **Sold ≠ on-hand**; resubmit does **not** duplicate invoice.  
6. **Finalise Sale** maps to **this spec §11.1** under **CJ-C1 §9**.  
7. Discount within demo limits applies; beyond-limit path **simulates Appr** (BR-04+) — numeric limits labelled demo only (**CJ-25 / CJ-41 Open**).  
8. Tax applies from configurable demo treatment — **not** precious 3% jewellery special (**CJ-24 Open**).  
9. No old-gold exchange tender offered or accepted.  
10. **Save Estimate** and **Hold Sale** are **supported** (Scope A; Blueprint “Recommended” = capability required by this AC); Hold posts Available↔Reserved via CM-07; **no expiry automation** invented (**CJ-30 Open** — policy depth Scope B).  
11. **Scenario F — Sales Return (end-to-end):**  
    1. Open a completed invoice.  
    2. Initiate a return.  
    3. Select the returned product and quantity.  
    4. Record the return reason and outcome.  
    5. Record refund or applicable credit.  
    6. Update stock according to the inspection outcome.  
    7. Inspect financial reporting consistency.  
    **Expected:** return references original sale; inspection outcome required; stock follows Available / Hold / Damaged (**CJ-29 Assumed**); sales/inventory/finance remain consistent; **cash refund only** and does not cut revenue a second time.  
    **Note:** Scenario F “applicable credit” is a **placeholder label only** while **CJ-27 Open** — **not** a Scope A credit-note product (**SR-028**). Refund Details UI = **CM-12**.  
12. **Initiate Return** and **Complete Return** map to **this spec §11.2** and **§11.3** under **CJ-C1 §9**.  
13. Optional Hold/Estimate map to **§11.4** / **§11.5** when exercised.  
14. Simulated **BR-07** can Ops/S/X sales; **BR-06** has None; exceptional discount/return/refund Appr sits with BR-04+ per **§9.1**; initiator/executor ≠ sole approver when Appr required (**SR-030**); CJ-39/CJ-42 mode remains Open.  
15. Outstanding may be **viewed** (Assumed); **no** invented credit-note / credit-sale UX (**CJ-27** / **SR-028**) and **no** sale-blocking credit limits (**CJ-35**).  
16. No precious-metal / hallmark / old-gold workflows.  
17. Dependency honesty visible in QA notes: CM-11/CM-12 behaviours Assumed until those SPECs exist.  
18. **Coordinated Finalise Sale:** On success, invoice Completed **once**, CM-07 stock moved **once**, required CM-12 tender/AR triggered **once**. On simulated CM-07 or CM-12 failure, invoice is **not** Completed and no lasting partial stock/finance outcome remains; retry after fix does not duplicate a prior success (**§11.6**, **SR-025–026**).  
19. **Coordinated Complete Return:** Same atomicity for return document + CM-07 outcome + required cash-refund trigger; failure leaves Draft non-Completed without partial side-effects; successful retry/idempotent resubmit does not double-post (**§11.6**).  
20. **Open Draft returnable cap:** For each original invoice line with sold qty N, Σ(open Draft qty) + Σ(Completed return qty) ≤ N; creating/editing a Draft that would breach is rejected; cancelling a Draft frees capacity (**SR-027**).  
21. **Cash refund vs credit:** Scope A Complete Return settlement path offered is **cash refund**; inventing a working customer credit-note / store-credit path is rejected while CJ-27 Open (**SR-028**).  
22. **Held-sale consume:** Hold then Finalise → Reserved decreases for held qty; Available is **not** reduced a second time for that qty; Sold ≠ on-hand (**SR-029**).  
23. **Self-approval:** Exceptional discount / above-policy return / above-threshold cash refund cannot be solely approved by the same initiating/executing user under simulated Standard SoD; mode not closed (**SR-030**, **§9.1**).

### Scope B

24. Confirmed expiry rules after **CJ-30**.  
25. Confirmed credit/partial-pay, credit-note, and credit-limit enforcement after **CJ-27** / **CJ-35**.  
26. Confirmed return window after **CJ-28**; confirmed tax after **CJ-24**; production thresholds after **CJ-25** / **CJ-41**; SoD mode after **CJ-39** / **CJ-42**.  
27. Fuller CM-11/CM-12-approved settlement and refund depth.

---

## 19. Clarifications (implementation impact)

Split by **Clarification Register** (and CJ-C3 appendix where noted). Do **not** treat Assumed rows as Open, and do **not** close any Register item in this specification.

### 19.1 Open (Register status: Open — or programme Open pending Register merge)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-24** | Applicable tax treatment for imitation jewellery? | Tax amounts / labels risk | Configurable **demo** tax; **not** hardcoded precious 3% special |
| **CJ-25** | Discount limits and approval authority? | Limit values unclear | Labelled **demo** limits; simulate Appr beyond limit |
| **CJ-27** | Credit / partial-payment sales allowed? | Settlement UX risk | Outstanding **view** Assumed; Finalise may complete with tender &lt; total (**SR-013**); **do not invent** instalments / credit-account / **credit-note product** UX (**SR-028**) |
| **CJ-28** | Return eligibility window and conditions? | Window law risk | Require original-sale reference + inspection outcome; **do not invent** calendar window |
| **CJ-30** | Estimates and held-sale expiry rules? | Expiry automation risk | Support estimate/hold; **do not invent** expiry/auto-release |
| **CJ-35** | Customer credit limits? | Enforcement risk | Assumed **not enforced** beyond outstanding view; no sale-blocking limits |
| **CJ-39** | Separation-of-duties constraints / mode? | Dual-hat vs strict Appr | Prefer separable Appr (**§9.1** / **SR-030**); simulate Standard-like (initiator ≠ sole approver); do **not** close mode |
| **CJ-41** | Default approval threshold values (discount %, refund, etc.)? | Threshold numbers | Illustrative **demo only** until answered (noted in CJ-C3; merge to Register when authorised) |
| **CJ-42** | Preferred SoD mode for CJ go-live? | Strict/Standard/Relaxed | Do not hard-code final mode; Scope A simulate with audit of self-approved exceptions if Relaxed demoed |

### 19.2 Assumed (Register status: Assumed)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-29** | Return outcomes (Available / Hold / Damaged)? | Outcome depth | Outcome-driven; damaged **not** auto-Available |
| **CJ-36** | P&L tax presentation / refund vs revenue? | Finance report risk | Net sales exclude tax; sales returns reduce revenue; refunds cash only — **no second revenue cut** |

None of the above clarifications are closed by this specification.

---

## 20. Assumptions

| Item | Class |
|------|-------|
| Scope A needs Quick Sale, register, invoice, returns (Scenario D/F) | **[Confirmed]** Blueprint / Scope Matrix / CJ-C2 |
| Records owned: invoice, cart/session, estimate, hold, sales return | **[Confirmed]** CJ-C2 |
| Finalise: Available↓ once; Sold ≠ on-hand; unique invoice; no duplicate | **[Confirmed]** Blueprint / CJ-C1 §9–§10 / CJ-C2 |
| Walk-in without compulsory registration | **[Confirmed]** Blueprint M9/M10 |
| Active SKU only on new cart lines | **[Confirmed]** CM-02 PR-004 |
| Reserved only via CM-10 held-sale → CM-07 | **[Confirmed]** CM-07 / CJ-C1 |
| Return references sale; inspection outcome required | **[Confirmed]** Blueprint / Assumed CJ-28 prototype note |
| Return outcomes Available/Hold/Damaged | **[Assumed]** CJ-29 |
| Refund ≠ second revenue cut | **[Confirmed]** CJ-C1 §8 / **[Assumed]** CJ-36 |
| Price/discount consume CM-11 without CM-11 SPEC; interim CM-02 product selling price | **[Assumed]** |
| Payment/AR/refund trigger CM-12 without CM-12 SPEC (§13.1 minimums); Refund Details = CM-12 | **[Assumed]** |
| Tax consume CM-16; not precious special | **[Assumed]** / **[Open]** CJ-24 |
| Demo discount limits + simulate Appr | **[Assumed]** / **[Open]** CJ-25, CJ-41 |
| No estimate/hold expiry automation | **[Open]** CJ-30 |
| Outstanding view only; no credit-note / credit-sale UX / blocking limits | **[Open]** CJ-27, CJ-35 / **[Assumed]** SR-028 |
| Coordinated Finalise/Complete — no partial outcomes; idempotent retry | **[Confirmed]** integrity / **[Assumed]** CM-12 |
| Open Draft returns cannot over-allocate returnable qty | **[Confirmed]** integrity (this SPEC) |
| Held Finalise: Reserved↓ only; Available not twice | **[Confirmed]** via CM-07 / this SPEC |
| No old-gold exchange | **[Confirmed]** CJ-C2 |
| CJ-C3 CM-10 matrix + BR-07 Approvals + SoD-03/03a for Appr; mode Open | **[Confirmed]** intent / **[Open]** CJ-39, CJ-42 |

---

## 21. Engineering Coordination (non-directive)

- Persist sale, estimate, hold and return documents as CM-10-owned business records with unique invoice references.  
- Implement **§11.6** coordinated completion: no partial CM-10/CM-07/CM-12 outcomes; failed attempts leave the document non-Completed; retries after success are idempotent.  
- Cap returnable qty across **open Draft** + Completed returns per invoice line (**SR-027**).  
- Post stock outcomes to CM-07 **once** per authorised completion; held Finalise consumes **Reserved** only (**SR-029**); never write Sold as an on-hand SKU bucket.  
- Post Available↔Reserved **only** from authorised Hold/Release/Consume paths.  
- **Trigger CM-12 to create** tenders/AR/**cash refunds** (§13.1); do not implement a second cash ledger, Refund Details register, or inventable credit-note product in Sales.  
- Consume CM-11 prices/limits when present; until CM-11 SPEC exists, consume **CM-02** product-level selling price and keep Assumed demo limits explicitly labelled.  
- Treat CM-07 “allocation” as Hold Sale reserve/release/consume — not a separate document type.  
- Preserve walk-in completion without Customer ID.  
- Surface CJ-24/25/27/28/30/35/39/41/42 as **Open** and CJ-29/36 as **Assumed** — do not hard-code final commercial credit, expiry, return-window, tax-special or SoD-mode law.  
- Simulate BR-07 / BR-04 Appr paths; enforce initiator/executor ≠ sole approver when Appr required (**§9.1**).  
- CM-10 is **Product Owner Approved**; Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 22. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-10 | **Product Owner Approved** (5 December 2026) |
| Spec Reviewer review | Re-review **Pass with notes**; directed Minors 1–4 closed (SoD citation, cash wording, CM-07 handoff, AC 20) |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-09 bodies modified? | No |
| Application code modified? | No |
| CM-10 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-10 — Sales and Billing; 5 December 2026 (Product Owner Approved) |
| Modules covered | CM-10 |
| Documents referenced | Blueprint M10 / Scenario D / Scenario F; CJ-C1 §3 / §8 / §9 / §10; CJ-C2 CM-10 (+ CM-07/09/11/12/16 boundaries); CJ-C3 CM-10 matrix + SoD; Scope Matrix CM-10; Clarification Register Open CJ-24/25/27/28/30/35/39 + Assumed CJ-29/36 + programme Open CJ-41/42; CJ-SPEC-CM-01/02/07/09 |
| Self-review result | Spec Reviewer re-review **Pass with notes**; directed Minors 1–4 closed; Product Owner Approved 5 December 2026 |
| Dependencies | CM-01 store/counter; CM-02 Active SKU (PR-004) + interim selling price; CM-07 availability + reflect (incl. Reserved consume / “allocation” synonym); CM-09 customer/walk-in; **CM-11 Assumed** (no SPEC yet); **CM-12 Assumed** (§11.6 / §13.1; no SPEC yet); CM-16 tax/numbering/threshold hooks Assumed; CM-13 net-sales consumer Assumed |
| Unresolved decisions | **Open:** CJ-24, CJ-25, CJ-27, CJ-28, CJ-30, CJ-35, CJ-39, CJ-41, CJ-42 · **Assumed:** CJ-29, CJ-36 (safe Scope A behaviours stated; none closed; no invented credit-note UX, sale-blocking limits, expiry automation, return windows, precious tax specials, or final SoD mode) |
| Acceptance criteria | §18 — Scenario D & F; coordination AC 18–19; Draft cap AC 20; cash≠credit AC 21; held consume AC 22; self-approval AC 23; CJ-C1 §9 maps §11.1–§11.6; CJ-C3 permissions/SoD |
| Readiness status | **Product Owner Approved** (5 December 2026); Antigravity may plan/implement CM-10 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 5 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes; Minors closed).  
- CM-10 implementation authorised — Scope A **Implementation Planned** (not Accepted).  
- No CJ-SPEC-CM-11 or CJ-SPEC-CM-12 yet — price/payment/AR/cash-refund contracts marked **[Assumed]** (§13.1).  
- Approved CM-01–CM-09 bodies and CJ-C\* governors were **not** amended; no Open/Assumed clarifications closed.  
- No application code.

---

*End of CJ-SPEC-CM-10 — Sales and Billing.*
