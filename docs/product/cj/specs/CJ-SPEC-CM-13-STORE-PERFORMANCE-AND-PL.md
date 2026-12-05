# CJ-SPEC-CM-13 — Store Performance & P&L

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-13 — Store Performance & P&L (CJ-C2: Store Performance & Profitability)  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Spec Reviewer re-review **Pass with notes** (5 December 2026) after targeted Phase 2 Fail patches (**M1** period-membership date keys; **M2** COGS vs sales-return restock outcomes; Minors m1–m7). Prior Phase 1 draft retained — **not** regenerated. **Product Owner Approved 5 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes). CM-13 implementation authorised (Implementation Planned). **Approved CM-01–CM-12 bodies and CJ-C\* governors were not amended.** No Open/Assumed clarifications closed. No application code.

**Purpose:** Define implementation-ready business requirements for **store-wise and consolidated operational Profit & Loss calculations** and related store-performance views derived from real transactions — without owning source sales, inventory cost basis, expense/cash posting, or general dashboards beyond P&L ownership.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M13 Store Performance and Profitability; Scenario E; §11.4 Profitability; Phase 7) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** performance (**§3.1**); operational finance distinctions (**§8**); transaction integrity (**§9**) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-13 module definition; minimum P&L logic; boundaries vs CM-07 / CM-10 / CM-12 / CM-14; WF-12 |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-13 matrix; BR-01 / BR-03 primary consumers; BR-04 scoped View; BR-09 export default on CM-13) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-13 Required A/B; Scenario E |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | **Open:** CJ-32, CJ-21, CJ-24, CJ-37, CJ-38 (+ programme Open as noted) · **Assumed:** CJ-36, CJ-31, CJ-33, CJ-15 |
| [CJ-SPEC-CM-12](./CJ-SPEC-CM-12-OPERATIONAL-FINANCE.md) | **Approved** — supplies expense / cash facts; does **not** own P&L / net-sales formulas |
| [CJ-SPEC-CM-10](./CJ-SPEC-CM-10-SALES-AND-BILLING.md) | **Approved** — sale / return documents; gross sales, discounts, returns, tax collected facts |
| [CJ-SPEC-CM-07](./CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md) | **Approved** — inventory cost basis / COGS inputs; valuation context |
| [CJ-SPEC-CM-11](./CJ-SPEC-CM-11-PRICING-AND-DISCOUNTS.md) | **Approved** — discount **policy** only; discount **facts on sales** come via CM-10 |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | **Approved** — store / organisation attribution for store-wise and consolidated views |
| [CJ-SPEC-CM-08](./CJ-SPEC-CM-08-STOCK-OPERATIONS.md) | **Approved** — write-off / shrinkage process docs; cost effect via CM-07 (not re-owned here) |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows or Blueprint/C2 contracts — **not** final CJ policy |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-13 is the **store performance and operational P&L authority**. It owns the **calculation definitions** and **store-wise / consolidated profitability views** that turn completed commercial and ops facts into management P&L — then **exposes** those outputs for consumption (including later **CM-14** presentation) without redefining source transactions.

It answers: *For a selected store and period (and for the organisation consolidated), what were net sales, COGS, gross profit, operating expenses and operating profit — derived from real transactions — without inventing a GL, double-cutting revenue on refunds, or silently allocating head-office costs?*

**Operational problems it solves**

1. Sales, finance or inventory modules inventing competing “profit” numbers.  
2. Treating **payment receipts** or **ops cash-flow** as profit.  
3. Cutting revenue a **second time** when a **cash refund** is posted (after the sales return already reduced net sales).  
4. Treating **tax collected** as revenue.  
5. Collapsing **expense recognition**, **COGS** and **cash** into one undifferentiated “accounts” number.  
6. Silent or invented **HO expense allocation** into store P&L while **CJ-32** remains Open.  
7. Building a full general ledger or statutory accounts suite inside the ops ERP.  
8. Letting **CM-14** dashboards invent alternate net-sales or profit formulas.

---

## 2. Business Objectives

1. Provide Blueprint **M13** surfaces: Multi-Store Overview, Store-wise Inventory (performance context), Store-wise Sales, Store Comparison, Store-wise P&L, Consolidated P&L, Store Transaction History (performance drill) — with **period** and **store** selection (**[Confirmed]** Blueprint M13).  
2. Own CJ-C1 §8 / CJ-C2 concepts assigned to CM-13: **net sales**, **profitability** (store-wise and consolidated operational P&L calculations) (**[Confirmed]**).  
3. Honour **minimum P&L logic** from CJ-C2 (**[Confirmed]**):  
   - Net Sales = Gross Sales − Discounts − Sales Returns  
   - Net sales **exclude tax collected**  
   - Sales returns reduce revenue through net sales  
   - Refunds are cash (CM-12) and must **not** cause a second revenue reduction  
   - Gross Profit = Net Sales − COGS (COGS from CM-07 inventory cost basis)  
   - Operating Profit = Gross Profit − Store Operating Expenses − Allocated Head-Office Expenses (**allocation basis explicit if used**; method **Open** — **CJ-32**)  
4. Derive figures from **transactions only** — not illustrative margins (**[Confirmed]** CJ-C1 §8).  
5. Exclude transfers from sales/purchases (**[Confirmed]** CJ-C1 §8).  
6. Consume — do not re-own — **CM-10** sale/return documents, **CM-07** cost/COGS inputs, **CM-12** expense (and cash facts for discipline only), **CM-01** store context; discounts as **sale facts** via CM-10 (policy remains **CM-11**).  
7. Honour CJ-C3: **BR-01 / BR-03** organisation / multi-store consumers; **BR-04** scoped store View; **BR-08** may View/export context; **BR-09** View + default Export (P) on CM-13; CM-13 is a **read model** (no Create/Approve of source ops docs).  
8. Feed **CM-14** presentation of profitability outputs without allowing CM-14 to redefine formulas (**[Confirmed]**).  
9. Exclude full GL, bank reconciliation, payroll, and statutory financial statements as productised Scope A law.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]** / Assumed rows noted

- **Multi-store overview** of performance context (stores under the organisation)  
- **Store-wise inventory summary** (quantity / inventory value context from **CM-07** — read-only; not a second inventory ledger)  
- **Store-wise sales summary** (from **CM-10** completed sales / returns facts)  
- **Store comparison** (same period metrics side-by-side)  
- **Store-wise operational P&L** for a selected store and reporting period  
- **Consolidated operational P&L** across stores; **HO expenses separately identifiable** (**[Assumed]** safe behaviour under **CJ-32 Open** — see §8)  
- **Period selection** (date / period filter) — Scope A period **shape** is **[Assumed]** / **[Provisional]**: inclusive **custom from–to** date range; a calendar-month control may be offered only as a convenience that sets that from–to (not closed as “calendar month only” law)  
- **Period membership** of each P&L input by Assumed date key (**PL-029**) so Scenario E calculations are testable  
- **Required metrics** per Blueprint M13 intent: total stock quantity; inventory value; net sales; invoice count; average transaction value; discounts; returns; COGS; gross profit; gross margin; store expenses; operating profit (**[Confirmed]** Blueprint)  
- **Central P&L calculation definitions** used consistently by all CM-13 surfaces (**[Confirmed]** Blueprint §11.4 — one formula authority; no duplicated conflicting definitions)  
- Soft / labelled demo behaviour where Open clarifications constrain depth (allocation, tax confirmation, costing method confirmation)

### 3.2 In scope — Scope B **[Scope B]**

- Fuller period / comparison analytics and trend packs beyond Scope A minimum  
- Confirmed **HO expense allocation** method after **CJ-32** closes (and explicit basis shown on P&L)  
- Confirmed tax presentation / finance sign-off after **CJ-36** / **CJ-24** close  
- Confirmed costing method for COGS after **CJ-31** closes  
- Confirmed write-off / shrinkage P&L line treatment after **CJ-21** closes (with CM-07/CM-08)  
- External accounting feed / statutory pack after **CJ-37** closes  
- Richer contribution / category / product profitability packs (beyond store P&L core) where productised without stealing CM-14’s cross-module report ownership

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Sales invoice / cart / estimate / hold / sales-return **documents** | **CM-10** (CM-13 reads completed facts) |
| Selling-price / discount **policy** | **CM-11** (discount amounts on sales = CM-10 facts) |
| Inventory balances / cost basis / valuation ownership | **CM-07** (CM-13 consumes COGS / value inputs) |
| GRN / receipt cost posting | **CM-05** → CM-07 |
| Payment receipts, AR/AP, refunds, expense **posting**, ops cash-flow view | **CM-12** (CM-13 consumes **expense recognition** for P&L; must not treat refund as revenue cut) |
| General dashboards and non-P&L cross-module operational reports | **CM-14** (may **present** CM-13 outputs; must not redefine formulas) |
| Expense category master ownership | **CM-12** / config (**CJ-33 Assumed** list) |
| Organisation / store master | **CM-01** |
| Full general ledger / chart of accounts / journal suite | **Forbidden** |
| Bank reconciliation / statutory accounts suite | **Forbidden** |
| Payroll | **Out** |
| Inventing silent HO→store **allocation formula** as closed law while **CJ-32 Open** | **Forbidden** |
| Inventing alternate net-sales formulas in CM-14 or source modules | **Forbidden** |
| Shadow sale, stock, expense or cash ledger inside CM-13 | **Forbidden** |
| Treating inter-store **transfers** as sales, purchases or cash | **Forbidden** |

---

## 4. Ownership and Shared Data

### 4.1 Records / definitions owned by CM-13

| Record / definition | Description |
|---------------------|-------------|
| **P&L calculation definitions** | Authoritative business formulas for Gross Sales, Discounts, Sales Returns, Tax excluded, Net Sales, COGS, Gross Profit, Gross Margin, Store Operating Expenses, Allocated HO Expenses (when used), Operating Profit |
| **Store-wise profitability view** | Period + store aggregation applying those definitions |
| **Consolidated profitability view** | Organisation-level aggregation; HO expenses separately identifiable when not allocated |
| **Performance comparison view** | Same-period store comparison using the same definitions |
| **Performance drill / store transaction history (P&L context)** | Navigation to underlying sale / return / expense / cost facts **owned elsewhere** — CM-13 does not become the source ledger |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Organisation / store / location context | **CM-01** |
| Completed sales invoices; discounts applied; tax collected; sales returns | **CM-10** |
| Discount / price **policy** (not sale-line facts) | **CM-11** |
| Inventory quantity / valuation snapshots; **COGS inputs** when stock is sold; write-off cost effects when supplied | **CM-07** (process docs for write-off/damage may originate in **CM-08**) |
| Expense recognition (store vs HO attribution); expense amount once recognised | **CM-12** |
| Cash refund / payment receipt / ops cash-flow facts | **CM-12** — **discipline only** (must not enter net sales as a second cut) |
| Tax rate masters / numbering | **CM-16** (**[Assumed]** where SPEC absent) |

### 4.3 Posts / exposes (outcomes others consume)

| Outcome | Consumer |
|---------|----------|
| Store-wise / consolidated P&L results | Management users; **CM-14** presentation |
| Net sales / GP / OP figures | CM-14 reports/dashboards (**consume only**) |
| Explicit unavailable / not-yet-integrated states | UI when a source module fact is missing — never invent unverified zeros as confirmed profit |

### 4.4 Concept ownership — CJ-C1 §8 discipline **[Confirmed]**

| Concept | CM-13 | Must not confuse with |
|---------|-------|------------------------|
| Net sales | **Owns formula** | Payment receipts; tax collected; refunds |
| Profitability / P&L | **Owns calculations** | Ops cash-flow; GL trial balance |
| COGS | **Consumes** from CM-07 | Expense (ops); purchase cash |
| Store / HO operating expenses | **Consumes** from CM-12 | Inventory cost / COGS |
| Refund | **Must ignore for revenue** | Sales return (which **does** reduce net sales) |
| Inventory cost / valuation | **Read context / COGS input** | Selling price / margin theatre |
| Payment receipt | **Does not own** | Profit |

### 4.5 Config vs core (CJ-C1 §3.2) **[Confirmed]** / Open items noted

| Concern | Class |
|---------|-------|
| Distinct cash vs revenue vs cost vs expense vs profit | **Core** |
| Net sales exclude tax; returns reduce revenue; refund ≠ second cut | **Core** / **Assumed** (**CJ-36**) |
| Gross Profit = Net Sales − COGS from inventory cost basis | **Core** |
| Transfers excluded from sales/purchases | **Core** |
| Figures from transactions only | **Core** |
| HO expense allocation method | **Open** (**CJ-32**) |
| FIFO / costing method confirmation | **Assumed** (**CJ-31**) |
| Expense categories list | **Assumed** (**CJ-33**) via CM-12 |
| Tax treatment confirmation | **Open** (**CJ-24**) + Assumed presentation (**CJ-36**) |
| Write-off / shrinkage P&L line depth | **Open** (**CJ-21**) with Assumed simple paths upstream |
| External accounting feed | **Open** (**CJ-37**) |

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Multi-Store Overview** | Required | Organisation view of **retail Store** locations (CM-01 type Store) with headline performance metrics for a period — **not** silent warehouse-as-store P&L (**PL-032**) |
| **Store-wise Inventory (context)** | Required | Stock qty and inventory **value** summary per granted location from CM-07 — read-only; **as-of** snapshot (**PL-031**), distinct from period flow metrics |
| **Store-wise Sales** | Required | Sales / return / discount / invoice-count / ATV summary from CM-10 facts in period (**PL-029**) |
| **Store Comparison** | Required | Side-by-side **retail store** metrics for the same period using CM-13 definitions |
| **Store-wise P&L** | Required | Full operational P&L for one **retail store** + period |
| **Consolidated P&L** | Required | Organisation P&L over retail stores; HO expenses separately visible (**CJ-32** safe behaviour); warehouse not inventing store P&L |
| **Period selection** | Required | Reporting period filter on all above (**[Assumed]** / **[Provisional]** custom from–to) |
| **Store Transaction History (P&L drill)** | Required (business intent) | Drill to underlying CM-10 / CM-12 / CM-07 facts without owning those registers |
| **P&L formula engine / definitions** | Required | Single authoritative calculation set (**Blueprint §11.4**) |
| **HO allocation engine (closed law)** | Out of invented Scope A | **CJ-32 Open** |
| **General ops dashboards / non-P&L reports** | Out | **CM-14** |
| **Expense / cash / sale / stock posting** | Out | CM-12 / CM-10 / CM-07 / CM-08 |
| **GL / bank recon** | Out | Forbidden |

---

## 6. User Workflows

### WF-CM13-01 View store-wise P&L (Scenario E path)

```
Authorised viewer (BR-01 / BR-03 org; BR-04 scoped to assigned store(s); others per CJ-C3 matrix)
→ Select retail store (CM-01 type Store) and reporting period (Assumed/Provisional custom from–to)
→ CM-13 assembles facts using **period membership date keys (PL-029)**:
     Gross Sales, Discounts, Tax collected (excluded) ← CM-10 completed sales whose **document completion date** ∈ period
     Sales Returns ← CM-10 completed sales-returns whose **document completion date** ∈ period
     COGS ← CM-07 COGS facts whose membership follows the generating sale/return completion (**PL-029**, **PL-030**)
     Store operating expenses ← CM-12 expenses attributed to that store whose **expense date** ∈ period (recognition once)
→ Apply §8 formulas → Net Sales, Gross Profit, Gross Margin, Operating Profit
→ Display Store-wise P&L; allow drill to underlying sale/return/expense/cost facts
→ Do NOT subtract cash refunds from net sales
→ Do NOT invent HO allocation into this store while CJ-32 Open (unless explicit confirmed basis — none closed)
```

Maps to Blueprint **Scenario E** / CJ-C2 **WF-12** (store P&L).

### WF-CM13-02 View consolidated P&L

```
Authorised organisation-level viewer (BR-01 / BR-03; BR-08/BR-09 View as granted)
→ Select reporting period (Assumed/Provisional custom from–to)
→ Aggregate **retail store** Net Sales, COGS, Gross Profit from same definitions and **PL-029** membership
→ Include / list Head-Office expenses as a **separately identifiable** line or section
   (HO expenses: CM-12 expense date ∈ period; HO is not a retail-store P&L row)
→ Operating Profit at consolidated level = Gross Profit − store operating expenses − HO expenses
   (with HO shown separately; do NOT silently allocate HO across stores while CJ-32 Open)
→ Do not invent warehouse-as-store Net Sales / OP rows (**PL-032**)
→ Reject any presentation that treats refunds as a second revenue cut
```

### WF-CM13-03 Multi-store overview and store comparison

```
Authorised viewer
→ Select period
→ Multi-Store Overview: headline metrics per **retail store** (net sales, GP, expenses, OP; inventory context as granted)
→ Store Comparison: same metrics side-by-side across retail stores
→ Warehouse / HO appear only per **PL-032** — not as silent store P&L peers
→ All numbers from CM-13 definitions — no alternate formula forks
```

### WF-CM13-04 Store-wise sales and inventory performance context

```
Authorised viewer (inventory value visibility per cost-read permissions)
→ Store-wise Sales: invoice count, gross/net sales components, discounts, returns, ATV from CM-10
   (period membership = document completion date — **PL-029**)
→ Store-wise Inventory: on-hand qty and cost-basis inventory value from CM-07 (not selling-price “value”)
   as an **as-of snapshot** (**PL-031**) — distinct from period flow metrics
→ Transfers do not appear as sales or purchases
```

### WF-CM13-05 Drill to source transactions

```
From a P&L line or performance metric
→ Open Store Transaction History / drill
→ Navigate to CM-10 sale/return, CM-12 expense, or CM-07 cost/movement context as applicable
→ CM-13 does not create, edit, approve or reverse those source documents
```

### WF-CM13-06 Export performance / P&L view (permissioned)

```
Authorised exporter (matrix: BR-01, BR-03, BR-04 scoped, BR-08, BR-09 default P on CM-13)
→ Export current store or consolidated P&L / comparison for the selected period
→ Export is presentation of CM-13 results — not a second formula engine
```

---

## 7. Screens / Surfaces (business, not wireframes)

| Surface | Scope A intent |
|---------|----------------|
| **Multi-Store Overview** | Cross-**retail-store** performance snapshot for a period (**PL-032**) |
| **Store-wise Inventory** | Performance context: qty + inventory value (CM-07) **as-of** (**PL-031**) |
| **Store-wise Sales** | Sales performance summary (CM-10 facts in period) |
| **Store Comparison** | Side-by-side **retail store** metrics |
| **Store-wise Profit & Loss** | Operational P&L for one retail store + period |
| **Consolidated Profit & Loss** | Organisation P&L over retail stores; HO expenses separately identified |
| **Store Transaction History** | Drill / history in P&L context (Scope A AC surface — AC-1) |

Blueprint M13 names are authoritative for Scope A intent. Exact layout is UX/engineering.

---

## 8. Business Rules

| ID | Rule |
|----|------|
| **PL-001** | CM-13 owns **P&L calculation definitions** and **store/consolidated profitability views**. It does **not** own source sales (**CM-10**), inventory cost basis (**CM-07**), or expense/cash posting (**CM-12**). |
| **PL-002** | **Cash**, **revenue**, **inventory cost**, **expense**, and **profit** remain distinct (**CJ-C1 §8**). A payment receipt is **not** profit. An expense is **not** COGS. Ops cash-flow is **not** P&L. |
| **PL-003** | **Net Sales = Gross Sales − Discounts − Sales Returns** (**[Confirmed]** CJ-C2). |
| **PL-004** | **Net sales exclude tax collected.** Tax collected is **not** revenue (**[Confirmed]** CJ-C1 §8; **[Assumed]** **CJ-36**). |
| **PL-005** | **Sales returns reduce revenue** through the net-sales calculation (**[Confirmed]**). |
| **PL-006** | **Refunds are cash movements (CM-12)** and must **not** cause a second reduction in revenue / net sales (**[Confirmed]** CJ-C1 §8 / SoD-03a; **[Assumed]** **CJ-36**). |
| **PL-007** | **Gross Profit = Net Sales − COGS**. COGS is supplied from **CM-07** inventory cost basis for units sold, adjusted for return restock outcomes per **PL-030** (**[Confirmed]** CJ-C2 / CJ-SPEC-CM-07; Blueprint §11.3 consistency). |
| **PL-008** | Prototype / Scope A costing method for COGS inputs is **FIFO Assumed** (**CJ-31 Assumed**) — do not claim final finance method closure. |
| **PL-009** | **Operating Profit = Gross Profit − Store Operating Expenses − Allocated Head-Office Expenses** (**[Confirmed]** CJ-C2). **Allocated** HO expenses may be applied **only** when an explicit allocation basis is confirmed; while **CJ-32 Open**, Scope A **must not invent** a silent allocation formula. |
| **PL-010** | **CJ-32 Open — safe Scope A:** Head-office expenses remain **separately visible** on consolidated P&L (and identifiable as HO). Store-wise P&L includes expenses **attributed to that store** in CM-12. Do **not** auto-split HO across stores as closed law. |
| **PL-011** | Store operating expenses consumed by CM-13 are **CM-12 expense recognition** facts (amount recognised **once** at create). Period membership uses the expense’s **expense date** (recognition date on the CM-12 expense record) — **not** payment date (**PL-029**). **Unpaid→Paid** does **not** create a second expense for P&L (**[Confirmed]** via CJ-SPEC-CM-12 OF-023a/d). Payment status does **not** redefine expense recognition for operating profit. |
| **PL-012** | Expense categories follow **CJ-33 Assumed** via CM-12 until confirmed — CM-13 does not invent a parallel category chart. |
| **PL-013** | **Inter-store transfers are not sales, purchases, or cash events** and must not inflate Gross Sales, purchases, or net sales (**[Confirmed]** CJ-C1 §8 / CJ-SPEC-CM-08). |
| **PL-014** | All P&L and performance metrics must derive from **real transactions**, not illustrative margins (**[Confirmed]** CJ-C1 §8). |
| **PL-015** | **Gross Sales** (**[Assumed]** Scope A definition): sum of completed **CM-10** sale line selling amounts **before** line/document discounts, for the store and period — **excluding tax**. Period membership = sale **document completion date** ∈ selected period (**PL-029**). |
| **PL-016** | **Discounts** (**[Assumed]**): sum of discount amounts applied on completed CM-10 sales whose **document completion date** ∈ store/period (facts from sales — not recalculated from CM-11 policy). |
| **PL-017** | **Sales Returns** (**[Assumed]**): sum of completed CM-10 sales-return amounts that reverse revenue for the store/period (pre-tax commercial return value consistent with net-sales discipline). Period membership = return **document completion date** ∈ selected period (**PL-029**). COGS side-effect of the return follows **PL-030** (not PL-017 alone). |
| **PL-018** | **Invoice count** and **average transaction value** use completed CM-10 sales in period by **document completion date** (ATV = net or gross basis must be **labelled**; **[Provisional]** default label = Net Sales ÷ invoice count unless UX states otherwise). Provisional ATV label is **not** a hard Scope A AC pass/fail (see §16). |
| **PL-019** | **Inventory value** on performance surfaces uses **CM-07 cost basis**, not selling price (**[Confirmed]** CJ-SPEC-CM-07). Snapshot timing per **PL-031**. |
| **PL-020** | **Gross Margin** = Gross Profit ÷ Net Sales when Net Sales ≠ 0; otherwise undefined / blank — do not invent fake margins (**[Assumed]**). |
| **PL-021** | **CM-14** may present CM-13 outputs but must **not** redefine net-sales or profit formulas (**[Confirmed]** CJ-C2). |
| **PL-022** | CM-13 must not post stock, payments, expenses, refunds, or sales documents. |
| **PL-023** | Full GL, statutory packs, and external accounting feed remain out / **Open** (**CJ-37**) — do not invent as Scope A law. |
| **PL-024** | **Write-off / shrinkage / damage cost** effects: when CM-07 supplies a write-off cost fact from CM-08 disposition, Scope A may show it as a **separately labelled** operating / inventory-loss line on P&L **[Provisional]** — do **not** invent final chart placement while **CJ-21 Open**; do **not** treat write-off as COGS-of-sales or as cash. |
| **PL-025** | Landed-cost components affecting CM-07 basis remain per **CJ-15 Assumed** upstream — CM-13 consumes resulting COGS/value; does not redefine landed-cost policy. |
| **PL-026** | Missing source integration: show **Unavailable / Not yet integrated** for affected lines — never present unverified **0** as confirmed profit. |
| **PL-027** | Store Manager (**BR-04**) sees P&L for **assigned store(s)** only; Owner/Ops see consolidated / multi-store (**[Confirmed]** CJ-C3). |
| **PL-028** | CM-13 is a **read model**: no Approve action on source commercial documents; export (P) per matrix. |
| **PL-029** | **Period membership date keys** (**[Assumed]** Scope A — makes Scenario E testable): A fact enters the selected period when its membership date falls on or between the period’s inclusive **from** and **to** dates. Keys: (1) **Completed CM-10 sale** → sale **document completion date**; (2) **Completed CM-10 sales return** → return **document completion date**; (3) **CM-07 COGS fact** → same membership date as the generating completed sale or return (sale completion puts sale COGS in that period; return completion puts any COGS reversal/non-reversal effect in the return’s period per **PL-030**); (4) **CM-12 expense** → **expense date** on the recognition record (not payment date). Cash refund / payment dates never place revenue. Period shape: **[Assumed]** / **[Provisional]** custom from–to (§3.1). |
| **PL-030** | **COGS vs sales-return** (**[Assumed]** Scope A; Blueprint §11.3 — return/restock cost treatment consistent; **not** statutory accounting): When a completed CM-10 return’s inspection outcome is **Available** restock, CM-07 **reverses / reduces COGS** for those units with the return (cost returns to inventory basis) so Gross Profit stays consistent as Net Sales falls. When outcome is **Hold** or **Damaged**, CM-13 **must not** quietly restore sellable COGS as if Available restock occurred — Net Sales still falls via Sales Returns (**PL-005** / **PL-017**), but COGS is **not** reduced by an Available-restock reversal; cost remains in the Hold/Damaged inventory path per CM-07. Never invent GL / statutory return provisions. |
| **PL-031** | **Inventory qty / value vs flow metrics** (**[Assumed]**): Net Sales, Discounts, Returns, COGS, expenses, invoice count, ATV are **period flow** metrics (**PL-029**). Total stock quantity and inventory value are **as-of snapshots** from CM-07 — Scope A default **as of period end** (end of selected to-date), **labelled**; do not present a live “current” balance as if it were the period-end figure without labelling. |
| **PL-032** | **Multi-store / location presentation** (**[Assumed]**): Multi-Store Overview, Store Comparison, and store-wise/consolidated **P&L store rows** cover **retail Store** locations (CM-01 type Store). **Warehouse** may appear on inventory-context surfaces when granted; it is **not** treated as a retail store P&L peer (no silent WH Net Sales / store OP). **Head office** appears as separately identifiable **HO expenses** on consolidated P&L — not as an invented retail-store P&L row. |

### 8.1 Formula summary (authoritative for Scope A) **[Confirmed]** / Assumed components noted

Period membership for every flow row below follows **PL-029** (sale/return **document completion date**; COGS fact tied to generating sale/return completion; expense **expense date**).

| Metric | Definition | Evidence |
|--------|------------|----------|
| Gross Sales | Σ completed sale pre-discount commercial amounts (excl. tax); completion date ∈ period | **[Assumed]** component of CJ-C2 Net Sales |
| Discounts | Σ discounts on completed sales; completion date ∈ period | **[Confirmed]** in Net Sales identity |
| Sales Returns | Σ completed sales returns (revenue reversal); return completion date ∈ period | **[Confirmed]** |
| Tax collected | Tracked for exclusion only — **not** in Net Sales | **[Confirmed]** / **[Assumed]** CJ-36 |
| Net Sales | Gross Sales − Discounts − Sales Returns | **[Confirmed]** |
| COGS | Cost basis of units sold in period (CM-07; FIFO Assumed), **minus** Available-restock COGS reversals in period; **no** Available-restock reversal for Hold/Damaged returns (**PL-030**) | **[Confirmed]** / **[Assumed]** CJ-31; Blueprint §11.3 |
| Gross Profit | Net Sales − COGS | **[Confirmed]** |
| Gross Margin | Gross Profit ÷ Net Sales (when defined) | **[Assumed]** |
| Store Operating Expenses | Σ CM-12 expenses attributed to the store (recognised once); expense date ∈ period | **[Confirmed]** consume |
| HO Expenses | Σ CM-12 expenses attributed to head office; expense date ∈ period | **[Confirmed]** consume |
| Allocated HO Expenses | Only if explicit confirmed basis | **[Open]** CJ-32 — **forbidden** to invent |
| Operating Profit (store) | Gross Profit − Store Operating Expenses (− Allocated HO if explicitly used) | **[Confirmed]** / Open allocation |
| Operating Profit (consolidated) | Aggregated GP − store expenses − HO expenses (HO separate; no silent allocate); retail stores only (**PL-032**) | **[Confirmed]** / **[Assumed]** CJ-32 safe |
| Inventory qty / value | CM-07 **as-of period end** snapshot (**PL-031**) — not a period flow | **[Confirmed]** cost basis / **[Assumed]** as-of |

### 8.2 Approval authority

CM-13 does **not** introduce operational approval workflows for posting. Approvals remain on source modules (sales, expenses, write-offs, etc.). Visibility and export are permissioned per CJ-C3 (§9).

---

## 9. Validation Rules

| ID | Validation |
|----|------------|
| **PLV-001** | P&L / performance view rejected or blocked with clear message if required period is missing. |
| **PLV-002** | Store-wise P&L rejected if store identity (CM-01) missing or out of viewer’s authorised scope. |
| **PLV-003** | Any calculation path that would subtract **cash refund** from Net Sales / Gross Sales is **rejected** (**PL-006**). |
| **PLV-004** | Any path that includes **tax collected** inside Net Sales is **rejected** (**PL-004**). |
| **PLV-005** | Any path that treats **inter-store transfer** quantities/values as sales or purchases is **rejected** (**PL-013**). |
| **PLV-006** | Silent HO→store allocation without explicit confirmed basis is **rejected** while **CJ-32 Open** (**PL-009**, **PL-010**). |
| **PLV-007** | CM-13 must not accept create/edit/approve requests for sale, expense, refund, or stock documents — those belong to owning modules. |
| **PLV-008** | Double-counting CM-12 expense (e.g. counting again on Unpaid→Paid) is **rejected** (**PL-011**). |
| **PLV-009** | Inventory “value” computed from selling price as if it were cost-basis valuation is **rejected** on CM-13 inventory performance surfaces (**PL-019**). |

---

## 10. Permissions Hooks (CJ-C3)

### 10.1 Role matrix intent for CM-13 **[Confirmed]**

| Role | CM-13 intent |
|------|----------------|
| **BR-01 Organisation Owner** | Primary consumer; View + Export; consolidated + all stores; profitability oversight |
| **BR-02 Organisation Administrator** | View (config support); not P&L formula owner |
| **BR-03 Operations Manager** | Primary multi-store consumer; View + Export |
| **BR-04 Store Manager** | **View scoped** to assigned store(s) + Export as granted |
| **BR-05 Inventory Executive** | View **limited** (**[Assumed]**): Store-wise Inventory (qty / cost-basis value) for **assigned warehouse(s) / stockrooms** (+ linked stores only if granted). **No** Store-wise P&L, Consolidated P&L, or full OP/GP surfaces; **no** default Export |
| **BR-06 Procurement Executive** | View **limited** (**[Assumed]**): no Store-wise / Consolidated P&L; may see Multi-Store Overview **headline sales metrics only** if explicitly granted — otherwise no CM-13 profitability surfaces; **no** default Export |
| **BR-07 Sales Executive** | View **limited** (**[Assumed]**): Store-wise Sales (and sales drill) for **assigned store counter(s)** only — **not** full Store-wise/Consolidated P&L (no COGS / expenses / OP); **no** default Export |
| **BR-08 Finance Executive** | View + Export; reads P&L context — **does not own formulas** |
| **BR-09 Auditor** | View + Export (**default P** on CM-13) |

CJ-C3 module accountability: CM-13 = BR-01 / BR-03 consumers; View: BR-04 scoped; read model (no Appr column for posting).

### 10.2 Location scope **[Confirmed]**

- Store Manager: assigned store(s) only.  
- Owner / Ops / Finance / Auditor: organisation (or granted multi-store) including consolidated.

### 10.3 SoD

No CM-13-native posting SoD. Source-module SoD (refund, expense, write-off, discount) remains with CM-10 / CM-12 / CM-08 / CM-11 as already specified. CM-13 must preserve **refund ≠ second revenue cut** in calculations (**SoD-03a** discipline).

---

## 11. Business Transaction Specifications (CJ-C1 §9)

CM-13 is primarily a **calculation and view** module. The following “transactions” are view/calculation assemblies, not source postings.

### 11.1 Assemble Store-wise P&L

| Element | Content |
|---------|---------|
| **1. Name** | Assemble Store-wise P&L |
| **2. Actor(s)** | BR-01, BR-03, BR-04 (scoped), BR-08/BR-09 as granted |
| **3. Business purpose** | Present operational P&L for one store and period from real transactions |
| **4. Preconditions** | Valid store; period selected; viewer authorised for that store |
| **5. Permissions** | View (and Export if used); no Create of source docs |
| **6. Validations** | **§9** PLV-001–PLV-009 as applicable |
| **7. State transitions** | None on source documents — view assembly only |
| **8. Affected records** | CM-13 profitability view (derived); no mutation of CM-10/07/12 ledgers |
| **9. Inventory impact** | None (read CM-07 only) |
| **10. Financial impact** | **Calculation only** — Net Sales, COGS, GP, expenses, OP; **no cash post**; refunds excluded from revenue |
| **11. Audit requirements** | Who viewed/exported (as configured); period; store; formula version/label if shown |
| **12. Reversal / correction rules** | Correct source documents in owning modules; CM-13 recalculates — no silent P&L override journal |

### 11.2 Assemble Consolidated P&L

| Element | Content |
|---------|---------|
| **1. Name** | Assemble Consolidated P&L |
| **2. Actor(s)** | BR-01, BR-03; BR-08/BR-09 as granted |
| **3. Business purpose** | Present organisation operational P&L with HO expenses separately identifiable |
| **4. Preconditions** | Period selected; organisation context (CM-01); viewer authorised |
| **5. Permissions** | View / Export per matrix |
| **6. Validations** | No silent HO allocation (**PLV-006**); refund/tax/transfer disciplines |
| **7. State transitions** | None on source docs |
| **8. Affected records** | Consolidated profitability view (derived) |
| **9. Inventory impact** | None |
| **10. Financial impact** | Calculation only; HO separate while CJ-32 Open |
| **11. Audit requirements** | Who/when; period; consolidation scope |
| **12. Reversal / correction rules** | Same as §11.1 — fix sources, not invent P&L journals |

### 11.3 Assemble Store Comparison / Multi-Store Overview

| Element | Content |
|---------|---------|
| **1. Name** | Assemble Store Comparison / Multi-Store Overview |
| **2. Actor(s)** | BR-01, BR-03; BR-04 limited to assigned set; others per matrix |
| **3. Business purpose** | Compare stores using the **same** CM-13 definitions for one period |
| **4–12** | Same disciplines as §11.1: read-only assembly; one formula authority; scoped visibility |

---

## 12. Cross-Module Contracts (business)

| Direction | Contract |
|-----------|----------|
| **CM-10 → CM-13** | Completed sales supply Gross Sales, Discounts, tax collected (exclude), invoice counts by **document completion date**; completed returns supply Sales Returns by return **document completion date** + inspection outcome for **PL-030**. CM-10 does not compute store P&L. |
| **CM-11 → CM-13** | **No direct P&L feed.** Discount **facts** arrive via CM-10 completed sales. CM-11 policy changes do not rewrite historical P&L. |
| **CM-07 → CM-13** | Supplies COGS inputs for units sold, Available-restock COGS reversals, and inventory value as-of; FIFO Assumed (**CJ-31**). CM-07 does not own Gross Profit formulas. |
| **CM-12 → CM-13** | Supplies expense recognition (store/HO attribution) **once** by **expense date**; cash refund facts must **not** reduce net sales. CM-12 does not own P&L formulas (**approved boundary**). |
| **CM-08 → CM-13** | Write-off/damage process may create cost effects via CM-07; CM-13 may show labelled loss line **[Provisional]** (**CJ-21 Open**). Transfers never become sales. |
| **CM-01 → CM-13** | Store/org attribution and consolidation scope. |
| **CM-13 → CM-14** | CM-14 **presents** profitability outputs; **must not** redefine formulas. |
| **CM-05** | Indirect only via CM-07 cost basis — CM-13 does not read GRN as a sales/P&L document. |

---

## 13. Data / Ownership Notes (business-level)

### 13.1 Minimum fact inputs (Assumed Scope A)

| Input | Source | Membership / timing | Required for |
|-------|--------|---------------------|--------------|
| Store id + period (custom from–to) | CM-01 + user selection | Period bounds | All views |
| Completed sale lines / totals / discounts / tax | CM-10 | Sale **document completion date** ∈ period | Gross Sales, Discounts, tax exclusion, invoice count |
| Completed sales returns | CM-10 | Return **document completion date** ∈ period | Sales Returns |
| COGS for sold units (+ Available-restock reversals) | CM-07 | Same date as generating sale/return completion (**PL-029** / **PL-030**) | Gross Profit |
| On-hand qty / cost-basis value | CM-07 | **As-of period end** snapshot (**PL-031**) | Inventory performance context |
| Store-attributed expenses | CM-12 | **Expense date** ∈ period | Store Operating Expenses |
| HO-attributed expenses | CM-12 | **Expense date** ∈ period | Consolidated HO section |
| Cash refunds | CM-12 | **Negative check only** — must not enter Net Sales | Discipline |

### 13.2 Explicit non-ownership

CM-13 does not become a second sales register, expense register, inventory ledger, or cash book. Drills open owning-module facts.

---

## 14. Reports

| Report / view | Scope | Notes |
|---------------|-------|-------|
| Store-wise P&L | A | Core |
| Consolidated P&L | A | HO separate while CJ-32 Open |
| Store Comparison | A | Same definitions |
| Multi-Store Overview | A | Headline metrics |
| Store-wise Sales summary | A | Performance context |
| Store-wise Inventory summary | A | Cost-basis value |
| Profitability presentation in CM-14 | A/B | **Consume CM-13** — no formula fork |
| Deeper analytics / trends | B | Scope B |

Export where permissioned (CJ-C3 default includes CM-13 for BR-09).

---

## 15. Non-Goals (summary)

- Not a GL / chart of accounts / journal product  
- Not bank reconciliation or statutory financial statements  
- Not expense or cash posting (CM-12)  
- Not sales or return document ownership (CM-10)  
- Not inventory cost-method ownership (CM-07 / CJ-31)  
- Not dashboard suite ownership (CM-14)  
- Not silent HO allocation while CJ-32 Open  
- Not payroll  

---

## 16. Acceptance Criteria

### Scope A

1. **Multi-Store Overview**, **Store-wise Inventory**, **Store-wise Sales**, **Store Comparison**, **Store-wise P&L**, **Consolidated P&L**, **Store Transaction History**, and period selection are available as business surfaces (Blueprint M13).  
2. **Scenario E path (business):** with known purchase costs (via CM-07), sales at two retail stores (CM-10) whose **document completion dates** fall in a selected custom from–to period, store expenses and HO expenses (CM-12) whose **expense dates** fall in that period, each store’s P&L and consolidated P&L calculate **Net Sales, COGS, Gross Profit, expenses, Operating Profit** consistently from the same definitions and **PL-029** membership keys.  
3. **Net Sales = Gross Sales − Discounts − Sales Returns** and **excludes tax collected**; components use **PL-029** completion-date membership.  
4. **Sales return** reduces Net Sales (return **document completion date** ∈ period); a linked **cash refund** does **not** reduce Net Sales again. **Available** restock reverses/reduces COGS with that return; **Hold/Damaged** does **not** quietly restore sellable COGS (**PL-030**).  
5. **Gross Profit = Net Sales − COGS** with COGS from CM-07 (FIFO Assumed labelled — **CJ-31**), including Available-restock COGS reversal behaviour in AC-4.  
6. Store P&L expenses come from **CM-12 recognition once** with membership by **expense date** (**PL-011** / **PL-029**); Unpaid→Paid does not double expense.  
7. Consolidated P&L shows **HO expenses separately** (HO expense date ∈ period); **no silent HO allocation** while **CJ-32 Open**; warehouse is not presented as a retail-store P&L peer (**PL-032**).  
8. Transfers do **not** appear as sales or purchases.  
9. Inventory performance value uses **cost basis**, not selling price, as an **as-of period end** snapshot (**PL-031**) — distinct from period flow metrics.  
10. CM-13 does **not** post sales, stock, expenses, refunds, or payments.  
11. **BR-04** scoped to assigned store(s); **BR-01 / BR-03** see consolidated / multi-store; **BR-05 / BR-06 / BR-07** View limited per **§10.1 Assumed** bounds.  
12. No full GL or bank-reconciliation suite.  
13. Missing integrations show **Unavailable / Not yet integrated** — not unverified zero profit.  
14. **CM-14** (when present) consumes CM-13 results without alternate net-sales formulas.  
15. Assemble Store-wise P&L maps to **this spec §11.1** under **CJ-C1 §9**.  
16. Assemble Consolidated P&L maps to **this spec §11.2** under **CJ-C1 §9**.  

**Provisional out of hard AC:** PL-018 default ATV label (Net Sales ÷ invoice count) remains **[Provisional]** — label honesty is required when ATV is shown; the specific default formula is **not** a Scope A pass/fail gate.

### Scope B

17. Confirmed HO allocation after **CJ-32**.  
18. Confirmed tax / finance presentation after **CJ-36** / **CJ-24**.  
19. Confirmed costing method after **CJ-31**.  
20. Confirmed write-off/shrinkage P&L treatment after **CJ-21**.  
21. External accounting feed after **CJ-37**.  
22. Fuller period/comparison analytics beyond Scope A minimum.

**Testing note:** This specification does **not** claim any workflow was tested. Acceptance evidence belongs to a later Antigravity QA pass under Implementation Planned.

---

## 17. Clarifications (implementation impact)

Do **not** treat Assumed rows as Open, and do **not** close any Register item in this specification.

### 17.1 Open (Register status: Open — or programme impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-32** | How are head-office expenses allocated to stores? | Store OP distortion risk | HO **separately visible**; **no invented** allocation formula |
| **CJ-21** | Damaged stock disposition paths? | Write-off / shrinkage line placement | Simple upstream Assumed paths; P&L line **Provisional** / separately labelled if cost fact exists |
| **CJ-24** | Applicable tax treatment for imitation jewellery? | Tax collected identification | Configurable demo tax upstream; **exclude** tax from Net Sales (**CJ-36 Assumed**) — do not hardcode precious specials |
| **CJ-37** | External accounting system to feed later? | Integration product risk | Out of Scope A invention |
| **CJ-38** | Which commercial roles does CJ staff today? | Role staffing vs matrix | Follow CJ-C3 planned matrix; do not invent alternate role set |

### 17.2 Assumed (Register status: Assumed)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-36** | P&L tax presentation / refund vs revenue? | Finance report risk | Net sales exclude tax; returns reduce revenue; **refunds cash only — no second revenue cut** |
| **CJ-31** | Inventory costing method? | COGS | **FIFO** for prototype — labelled Assumed |
| **CJ-33** | Expense categories? | Expense breakdown | Use CM-12 Assumed demo set |
| **CJ-15** | Landed cost components / allocation? | COGS input quality | Consume CM-07 resulting basis; do not redefine landed-cost law here |

**Additional Assumed / Provisional Scope A contracts (not Register closures):**

| Topic | Safe Scope A behaviour |
|-------|------------------------|
| Gross Sales / Discounts / Returns component maths | **PL-015–PL-017** |
| Period membership date keys | **PL-029** (sale/return completion date; COGS tied to generating doc; expense date) |
| COGS vs sales-return restock | **PL-030** (Available reverses COGS; Hold/Damaged does not quietly restore sellable COGS) |
| Period shape | Custom from–to (**Assumed** / **Provisional**); calendar month = convenience only |
| Inventory as-of vs flow | **PL-031** (period-end snapshot vs period flows) |
| Retail store vs WH / HO presentation | **PL-032** |
| BR-05 / BR-06 / BR-07 V limited | **§10.1** Assumed bounds |
| ATV default label | Net Sales ÷ invoice count (**Provisional** — not hard AC) |
| Write-off on P&L | Separately labelled if cost fact present (**Provisional**; CJ-21 Open) |
| Expense recognition vs cash for OP | Recognition once from CM-12; Paid status does not re-recognise |

None of the above clarifications are closed by this specification.

---

## 18. Assumptions

| Item | Class |
|------|-------|
| Scope A needs M13 surfaces + Scenario E profitability from transactions | **[Confirmed]** Blueprint / Scope Matrix / CJ-C2 |
| Records owned: P&L definitions + profitability views (not source txns) | **[Confirmed]** CJ-C2 |
| Minimum P&L logic (Net Sales, GP, OP) | **[Confirmed]** CJ-C2 |
| Refund ≠ second revenue cut; tax ≠ revenue | **[Confirmed]** CJ-C1 / **[Assumed]** CJ-36 |
| CM-12 supplies expenses; CM-13 owns formulas | **[Confirmed]** approved CM-12 boundary |
| CM-10 supplies sale/return facts; CM-07 supplies COGS | **[Confirmed]** |
| CM-11 does not feed P&L directly | **[Confirmed]** CJ-SPEC-CM-11 |
| HO allocation method Open | **[Open]** CJ-32 |
| FIFO Assumed for COGS | **[Assumed]** CJ-31 |
| Period membership keys (PL-029) | **[Assumed]** Scope A |
| COGS vs return restock (PL-030) | **[Assumed]** Scope A; Blueprint §11.3 |
| Period shape custom from–to | **[Assumed]** / **[Provisional]** |
| Inventory as-of period end (PL-031) | **[Assumed]** |
| Multi-store = retail stores; WH/HO not silent store P&L (PL-032) | **[Assumed]** |
| BR-05/06/07 V limited bounds | **[Assumed]** |
| CM-14 presents, does not redefine | **[Confirmed]** |
| No GL / bank recon / payroll | **[Confirmed]** |
| Product Owner Approved — Scope A Implementation Planned (not Accepted) | **[Confirmed]** programme status |

---

## 19. Engineering Coordination (non-directive)

- Persist **calculation definitions** and derived profitability views as CM-13-owned meaning — never a second sale, stock, expense, or cash ledger.  
- Consume CM-10 / CM-07 / CM-12 / CM-01 facts; enforce **one** formula authority across M13 surfaces.  
- Exclude tax from Net Sales; reduce revenue on sales returns only; **never** reduce revenue on cash refund.  
- Apply **PL-029** period membership; **PL-030** Available vs Hold/Damaged COGS behaviour; **PL-031** as-of inventory; **PL-032** retail-store vs WH/HO.  
- Exclude transfers from sales/purchases.  
- Recognise CM-12 expenses **once** by expense date; ignore Unpaid→Paid as a second expense.  
- Show HO expenses separately; **do not** invent HO allocation while **CJ-32 Open**.  
- Label FIFO Assumed / demo tax / Provisional write-off / Provisional ATV lines honestly.  
- Scope visibility: BR-04 assigned stores; org roles consolidated; BR-05/06/07 per §10.1 Assumed limits.  
- Surface Opens (CJ-32, CJ-21, CJ-24, CJ-37, CJ-38) and Assumeds (CJ-36, CJ-31, CJ-33, CJ-15) — do not hard-code final allocation, tax, or costing law.  
- CM-13 is **Product Owner Approved**; Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 20. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-13 | **Product Owner Approved** (5 December 2026) |
| Spec Reviewer review | Re-review **Pass with notes** (after Phase 2 Fail targeted patches) |
| Ready for Product Owner Review? | **Yes** (gate passed) |
| Product Owner Approved? | **Yes** — 5 December 2026 |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-12 bodies modified? | No |
| Application code modified? | No |
| CM-13 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-13 — Store Performance & P&L; 5 December 2026 (Product Owner Approved) |
| Modules covered | CM-13 |
| Documents referenced | Blueprint M13 / Scenario E / §11.3 / §11.4; CJ-C1 §3.1 / §8 / §9; CJ-C2 CM-13 (+ CM-07/10/12/14 boundaries; WF-12); CJ-C3 CM-13 matrix + BR-01/03/04/05/06/07/08/09; Scope Matrix CM-13; Clarification Register Open CJ-32/21/24/37/38 + Assumed CJ-36/31/33/15; CJ-SPEC-CM-12/10/07/11/01/08 handoffs |
| Self-review result | Spec Reviewer re-review **Pass with notes**; Product Owner Approved 5 December 2026 |
| Dependencies | CM-01 store/org (retail Store vs WH/HO); CM-10 sale/return facts + completion dates + return outcomes (Approved); CM-07 COGS/value + restock cost reflect (Approved); CM-12 expense recognition + expense date (Approved); CM-11 discount facts via CM-10 only; CM-08 write-off cost via CM-07 (Provisional P&L line); CM-14 presentation consumer; CM-16 tax hooks Assumed |
| Unresolved decisions | **Open:** CJ-32, CJ-21, CJ-24, CJ-37, CJ-38 · **Assumed:** CJ-36, CJ-31, CJ-33, CJ-15 (safe Scope A behaviours stated; **none closed**; no invented HO allocation law, GL/bank recon, alternate net-sales engine, or final tax/costing law) |
| Acceptance criteria | §16 — M13 surfaces incl. Store Transaction History; Scenario E with PL-029 membership; Net Sales/GP/OP; refund≠second cut; PL-030 COGS vs return; HO separate; WH not store P&L; as-of inventory; scoped permissions incl. BR-05/06/07 Assumed limits; no source posting; Provisional ATV out of hard AC |
| Readiness status | **Product Owner Approved** (5 December 2026); Antigravity may plan/implement CM-13 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 5 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes).  
- CM-13 implementation authorised — Scope A **Implementation Planned** (not Accepted).  
- Approved CM-01–CM-12 bodies and CJ-C\* governors were **not** amended; no Open/Assumed clarifications closed.  
- No application code.

---

*End of CJ-SPEC-CM-13 — Store Performance & P&L (Product Owner Approved — Implementation Planned; not Accepted).*
