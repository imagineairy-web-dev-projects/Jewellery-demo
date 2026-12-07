# CJ-SPEC-CM-14 — Reporting & Insights

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-14 — Reporting & Insights  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 7 December 2026  
**Status:** Product Owner Approved (7 December 2026)  
**Revision note:** Spec Reviewer re-review **Pass with notes** (7 December 2026) after targeted patches (M1–M3 + Minors). **Product Owner Approved 7 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes). CM-14 implementation authorised (Implementation Planned). **Approved CM-01–CM-13 bodies and CJ-C\* governors were not amended.** No Open/Assumed clarifications closed. No application code. No technical design.

**Purpose:** Define implementation-ready business requirements for **organisation / store dashboards** and **cross-module operational reports** that consume shared commercial facts — including **presentation** of CM-13 profitability outputs — without owning P&L formulas, module-local working registers, ops finance posting, inventory ledgers, or a BI / data-warehouse product.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M1 Dashboard and Business Overview; M15 Reporting and Analytics; §8.1 Organisation Dashboard; §8.5 Consolidated Reporting; Phase 8 Dashboard and Reporting) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** Insight capability (**§3**); operational finance distinctions (**§8** — CM-14 may display cash-flow / present profitability without owning formulas); Advanced analytics / BI **not committed** (**§6.3**); transaction integrity (**§9**) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-14 module definition; reporting ownership vs CM-13; boundaries vs module-local registers; Scope A = dashboard + key reports |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-14 matrix; BR-01 / BR-03 consumers; BR-02 maintains definitions; BR-01 publish org dashboards; BR-09 default Export on CM-14) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-14 Required A (dashboards + cross-module reports; presents CM-13; does not own P&L formulas) / Required B (broader report set) |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | **Open** / **Assumed** rows touching presentation, tax, costing, allocation, roles, retention, taxonomy, thresholds (see §17) — **none closed here** |
| [CJ-SPEC-CM-13](./CJ-SPEC-CM-13-STORE-PERFORMANCE-AND-PL.md) | **Approved** — owns P&L / net-sales formulas; CM-14 **presents** only |
| [CJ-SPEC-CM-12](./CJ-SPEC-CM-12-OPERATIONAL-FINANCE.md) | **Approved** — owns ops finance facts / registers; CM-14 may display, not post |
| [CJ-SPEC-CM-10](./CJ-SPEC-CM-10-SALES-AND-BILLING.md) | **Approved** — sale / return documents; CM-14 reads facts for sales reports |
| [CJ-SPEC-CM-07](./CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md) | **Approved** — inventory balances / cost basis / movements; CM-14 reads for inventory reports |
| [CJ-SPEC-CM-08](./CJ-SPEC-CM-08-STOCK-OPERATIONS.md) | **Approved** — stock movement process facts for movement reports |
| [CJ-SPEC-CM-04](./CJ-SPEC-CM-04-PROCUREMENT.md) / [CJ-SPEC-CM-05](./CJ-SPEC-CM-05-GOODS-RECEIPT.md) | **Approved** — purchase / GRN facts for purchase and pending-activity views |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | **Approved** — organisation / store / location attribution and filter scope |
| [CJ-SPEC-CM-02](./CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) | **Approved** — product / category identity for performance reports |
| [CJ-SPEC-CM-11](./CJ-SPEC-CM-11-PRICING-AND-DISCOUNTS.md) | **Approved** — discount **policy** only; discount **amounts on sales** arrive via CM-10 |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows or Blueprint/C2 contracts — **not** final CJ policy |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-14 is the **dashboards and cross-module operational reporting** authority. It owns the **presentation layer** that lets management and authorised operators see business performance and operational status **across modules** — filters, exports, drills — while **consuming** facts and calculated results owned elsewhere.

It answers: *For the organisation or a selected store and period, what is the operational picture (sales, stock, purchases, movements, expenses, profitability presentation) derived from real shared data — without inventing a second P&L engine, a second inventory ledger, a GL, or a BI warehouse product?*

**Operational problems it solves**

1. Each module inventing its own “management dashboard” with conflicting headline numbers.  
2. **CM-14 inventing alternate net-sales or profit formulas** instead of consuming **CM-13**.  
3. Treating **module-local working registers** (sales history, expense register, inventory list) as if they were CM-14’s owned master books.  
4. Presenting **illustrative** margins or invented zeros when source facts are missing.  
5. Collapsing **cash**, **revenue**, **cost**, **expense**, and **profit** into one undifferentiated “report number.”  
6. Building an **advanced BI / data-warehouse** suite or statutory accounts pack inside Scope A.  
7. Letting exports bypass location / role scope.  
8. Treating **alerts/rules** ownership as CM-14 instead of **CM-15**.

---

## 2. Business Objectives

1. Provide Blueprint **M1** Organisation Dashboard (and related business-overview tiles) fed by shared data (**[Confirmed]** Blueprint M1 / §8.1).  
2. Provide Blueprint **M15** key operational reports: sales, inventory, stock movement, purchase, product performance, category performance, store comparison (presentation), expense, profitability presentation — with date / store / category filters, export where useful, and drill to owning-module facts (**[Confirmed]** Blueprint M15).  
3. Honour CJ-C2: CM-14 owns **dashboards and cross-module reporting**; **does not** own P&L calculation definitions (**CM-13**); **does not** own module-specific working registers (**[Confirmed]**).  
4. When showing profitability (GP, OP, store/consolidated P&L tiles or Profitability Reports), **consume CM-13 outputs only** — never redefine Net Sales / GP / OP (**[Confirmed]** CJ-C1 §8 / CJ-C2 / CJ-SPEC-CM-13).  
5. When showing ops cash-flow style management views, **consume CM-12** — display only; do not post (**[Confirmed]** CJ-C1 §8).  
6. Derive all figures from **real shared transactions / balances**, not theatre metrics (**[Confirmed]** Blueprint M1 / M15 / Phase 8).  
7. Exclude transfers from sales and purchases in any consolidated / sales / purchase presentation (**[Confirmed]** Blueprint §8.5 / CJ-C1 §8).  
8. Honour CJ-C3: **BR-01 / BR-03** primary consumers; **BR-02** maintains report/dashboard **definitions** (G); **BR-01** may **publish** organisation dashboards (A); scoped View/Export for store and limited roles; **BR-09** default **P** on CM-14.  
9. Keep **Advanced analytics / BI** as **not committed** future consideration — do not invent as Scope A law (**[Confirmed]** CJ-C1 §6.3).  
10. Exclude full GL, bank reconciliation, statutory packs, and inventing an external accounting feed product while **CJ-37 Open**.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]** / Assumed rows noted

- **Organisation Dashboard** (Blueprint M1 / §8.1): today’s / period sales context; inventory quantity and value (cost-basis from CM-07); active store count (CM-01); pending POs / pending GRNs; stock-transfer activity summary; recent transactions (minimum labelled scope — **RI-033**); business-alert **summary presentation** (rules owned by CM-15); store performance summary tiles that **consume CM-13** for GP / OP / Net Sales where shown (**RI-003**; retail-store peers per **PL-032** / **RI-031**); store performance ranking only if labelled **[Assumed]** / omit with honest label (**RI-034**)  
- **Store Dashboard** (Blueprint Phase 8) — store-scoped mirror of relevant tiles for authorised store viewers (**[Assumed]** Scope A surface; layout UX); Net Sales / GP / OP tiles **consume CM-13** only  
- **Cross-module operational reports** (Blueprint M15):  
  - Sales Reports  
  - Inventory Reports  
  - Stock Movement Reports  
  - Purchase Reports  
  - Product Performance  
  - Category Performance  
  - Store Comparison — **presentation shell or navigate-to** the **CM-13-owned** Store Comparison view (**not** a parallel comparison catalogue); any GP / OP / Net Sales columns **consume CM-13**; peer set = **retail Store** locations only (**PL-032** / **RI-031**)  
  - Expense Reports (from CM-12 recognition facts)  
  - Profitability Reports — **presentation shell or navigate-to** **CM-13-owned** store-wise / consolidated P&L views (**not** a parallel P&L catalogue); display CM-13 outputs unchanged in meaning; retail stores only; HO separately identifiable; warehouse not a silent store P&L peer (**PL-032** / **RI-031**)  
- **Filters:** date / period; store / location; category (where relevant) (**[Confirmed]** Blueprint M15)  
- **Export** where useful and permissioned (**[Confirmed]** Blueprint M15 CSV-where-useful; CJ-C3 **P**) — Scope A export shape **[Assumed]** / **[Provisional]**: tabular export suitable for spreadsheet use (commonly labelled CSV in Blueprint)  
- **Drill-down** into owning-module transactions / balances (read navigation — CM-14 does not become the source register)  
- Soft / labelled behaviour where Open clarifications constrain depth (HO allocation presentation via CM-13 safe behaviour; tax exclusion honesty; costing Assumed labels; publish/maintain defs **[Assumed]** — **RI-035**)

### 3.2 In scope — Scope B **[Scope B]**

- Broader report catalogue beyond Scope A key set (Scope Matrix)  
- Richer saved / published dashboard packs and report-definition governance after BR-02 / BR-01 publish behaviours are productised beyond Scope A minimum  
- Confirmed export retention / audit expectations after **CJ-40**  
- Confirmed category taxonomy depth after **CJ-07**  
- Confirmed low-stock threshold behaviour on dashboard tiles after **CJ-09** (with CM-15)  
- Trend / comparison packs beyond Scope A minimum period views  
- External accounting / messaging feeds remain **Open** (**CJ-37**) — sequenced later; not invented here  
- Advanced analytics / BI remains **not committed** (CJ-C1 §6.3)

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| P&L / net-sales / GP / OP **calculation definitions** | **CM-13** (CM-14 presents only) |
| Sale / return / estimate / hold **documents** and sales working register | **CM-10** |
| Inventory ledger / cost-basis ownership / valuation authority | **CM-07** |
| Stock transfer / count / adjustment / damage **process ownership** | **CM-08** |
| Payment receipts, AR/AP, refunds, expense **posting**, ops cash-flow **ownership** | **CM-12** (CM-14 may display) |
| PO / GRN document ownership | **CM-04** / **CM-05** |
| Organisation / store master | **CM-01** |
| Product / category master ownership | **CM-02** (CM-14 reads for performance slices) |
| Discount / price **policy** | **CM-11** |
| Notification **rules** / alert engine ownership | **CM-15** (dashboard may summarise) |
| Tax / numbering / role-grant configuration | **CM-16** |
| Module-specific working registers as CM-14-owned books | **Stay with owning modules** |
| Alternate net-sales or profit formulas | **Forbidden** |
| Parallel Store Comparison / P&L catalogue (vs CM-13 shell or navigate-to) | **Forbidden** (**RI-027**, **RI-032**) |
| Warehouse as silent retail-store P&L / comparison peer | **Forbidden** (**PL-032** / **RI-031**) |
| Full GL / chart of accounts / journal suite | **Forbidden** |
| Bank reconciliation / statutory financial statements | **Forbidden** |
| Advanced BI platform / data warehouse product | **Not committed** (CJ-C1 §6.3) — **Forbidden** as Scope A invention |
| Invented external accounting feed product while **CJ-37 Open** | **Forbidden** |
| Payroll / HR | **Out** |
| Silent HO→store allocation presentation contrary to CM-13 / **CJ-32** safe behaviour | **Forbidden** |

---

## 4. Ownership and Shared Data

### 4.1 Records / definitions owned by CM-14

| Record / definition | Description |
|---------------------|-------------|
| **Organisation / store dashboard compositions** | Which tiles / summaries appear for org or store viewers (Scope A fixed catalogue; Scope B publish/customise depth) |
| **Cross-module report catalogue** | Named operational reports listed in §3.1 / §14 — presentation definitions, filters, column intent |
| **Published organisation dashboard** | BR-01 publish action outcome — which org dashboard composition is active for the organisation (**[Assumed]** Scope A may ship one standard org dashboard without heavy publish workflow) |
| **Report / dashboard definition maintenance** | BR-02 **G** intent — maintain labels, included tiles/reports, default filters within allowed catalogue (**[Assumed]** Scope A = maintain standard set; not a free-form BI builder) |
| **Export packages (presentation)** | Permissioned export of the currently filtered report/dashboard slice — not a second calculation engine |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Organisation / store / location context; active store count | **CM-01** |
| Completed sales / returns / discounts / tax collected facts | **CM-10** |
| Inventory qty / statuses / cost-basis value / movement ledger facts | **CM-07** |
| Transfer / count / adjustment / damage process facts | **CM-08** |
| PO status / purchase facts | **CM-04** |
| GRN status / receipt facts | **CM-05** |
| Expense recognition; payment/refund/cash-flow facts (display) | **CM-12** |
| Net sales / GP / OP / store & consolidated P&L results | **CM-13** |
| Product / category identity | **CM-02** |
| Alert/notification instances or pending-attention signals | **CM-15** (when present); until then, pending counts may be derived as **read summaries** of owning-module queues **[Assumed]** |
| Tax / numbering hooks | **CM-16** (**[Assumed]** where SPEC absent) |

### 4.3 Posts / exposes (outcomes others consume)

| Outcome | Consumer |
|---------|----------|
| Dashboards and report presentations | Management / authorised roles |
| Export files of filtered views | Authorised exporters (audit of who/when as configured) |
| Drill navigation into owning modules | Operators continue work in source modules |

CM-14 does **not** post stock, sales, payments, expenses, or P&L journals.

### 4.4 Concept ownership discipline **[Confirmed]**

| Concept | CM-14 | Must not confuse with |
|---------|-------|------------------------|
| Dashboard / cross-module report presentation | **Owns** | Module-local working register |
| Profitability numbers | **Presents CM-13** | Inventing formulas |
| Ops cash-flow view | **May display CM-12** | Bank reconciliation; profit |
| Inventory value on dashboard/reports | **Reads CM-07 cost basis** | Selling-price “value” theatre |
| Net sales on dashboard | **Reads CM-13** (or components labelled from CM-10 only when not claiming Net Sales identity) | Payment receipts |
| Pending PO/GRN tiles | **Read summary** of CM-04/CM-05 queues | Owning those documents |
| Business alerts tile | **Summary presentation** | CM-15 rule ownership |

### 4.5 Config vs core (CJ-C1 §3.2) **[Confirmed]** / Open items noted

| Concern | Class |
|---------|-------|
| Figures from shared transactions only | **Core** |
| One profitability formula authority (CM-13) | **Core** |
| Transfers excluded from sales/purchases | **Core** |
| Distinct cash vs revenue vs cost vs expense vs profit in presentations | **Core** |
| Scope A key report + dashboard catalogue | **Core** (Blueprint M1/M15) |
| Export permissioned (CJ-C3 P) | **Core** |
| Free-form BI / custom analytic warehouse | **Out / not committed** |
| HO allocation presentation | Follow **CM-13** / **CJ-32 Open** |
| Costing method labels on inventory value | **Assumed** (**CJ-31**) via CM-07 |
| Tax excluded from revenue claims | **Assumed** (**CJ-36**) via CM-13 discipline |
| Category taxonomy for Category Performance | **Open** (**CJ-07**) — use CM-02 categories as configured |
| Low-stock tile thresholds | **Open** (**CJ-09**) |
| Export / audit retention | **Open** (**CJ-40**) |
| External accounting feed | **Open** (**CJ-37**) |

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Organisation Dashboard** | Required | Cross-module headline tiles from shared data; profitability tiles consume CM-13 |
| **Store Dashboard** | Required (business intent) | Store-scoped tiles for authorised store viewers |
| **Sales Reports** | Required | Period/store(/category) sales views from CM-10 facts; drills to CM-10 |
| **Inventory Reports** | Required | Qty / status / cost-basis value views from CM-07; no second ledger |
| **Stock Movement Reports** | Required | Movement summaries from CM-07/CM-08 facts; transfers ≠ sales |
| **Purchase Reports** | Required | PO/receipt-oriented operational views from CM-04/CM-05 |
| **Product Performance** | Required | Product-level sales (and optional qty) performance from CM-10 (+ CM-02 identity) |
| **Category Performance** | Required | Category roll-up using CM-02 categories (**CJ-07 Open** taxonomy depth) |
| **Store Comparison (shell / navigate-to)** | Required | **Presentation shell or navigate-to CM-13-owned** Store Comparison — **not** a parallel comparison catalogue; GP/OP/Net Sales **from CM-13 only**; **retail Store** peers only (**PL-032** / **RI-031**) |
| **Expense Reports** | Required | Expense recognition views from CM-12 (not cash-as-expense confusion) |
| **Profitability Reports (shell / navigate-to)** | Required | **Presentation shell or navigate-to CM-13-owned** store-wise / consolidated P&L — **not** a parallel P&L catalogue; no formula fork; **PL-032** peer discipline |
| **Filters** | Required | Date/period; store/location; category where applicable |
| **Export** | Required where useful | Permissioned **P**; Scope A tabular/CSV-style **[Assumed]** / **[Provisional]** |
| **Drill-down** | Required | Navigate to owning-module facts |
| **Publish org dashboard** | Soft Scope A / fuller B | BR-01 **A publish** — Scope A may ship standard published org dashboard **[Assumed]** |
| **Maintain definitions** | Soft Scope A / fuller B | BR-02 **G defs** within catalogue — not free-form BI builder **[Assumed]** |
| **Alert rule engine** | Out | **CM-15** |
| **P&L formula engine** | Out | **CM-13** |
| **Ops finance posting** | Out | **CM-12** |
| **BI / warehouse platform** | Out | Not committed |

---

## 6. User Workflows

### WF-CM14-01 View Organisation Dashboard

```
Authorised viewer (BR-01 / BR-03 org; others per CJ-C3 matrix)
→ Open Organisation Dashboard
→ System presents tiles from shared data for selected/default period context:
     Sales context ← CM-10 completed facts (and/or CM-13 net sales when tile claims Net Sales)
     Inventory qty / cost-basis value ← CM-07
     Active stores ← CM-01
     Pending POs ← CM-04 queue summary
     Pending GRNs ← CM-05 queue summary
     Transfer activity ← CM-08 / CM-07 movement summary
     Recent transactions ← labelled short list per RI-033 (at least completed CM-10 sales/returns in scope)
     Business alerts / attention ← CM-15 summary if present; else owning-module pending counts [Assumed]
     Store performance / GP / OP / Net Sales ← CM-13 outputs only (RI-003); retail peers PL-032 / RI-031
     Store performance ranking ← omit or soft labelled Assumed metric (RI-034)
→ Do NOT invent alternate profit formulas
→ Do NOT treat transfers as sales
→ Do NOT treat cash refund as a second revenue cut (CJ-36 / RI-003)
→ Missing source → Unavailable / Not yet integrated (not unverified 0 profit)
```

Maps to Blueprint **M1** / §8.1 / Phase 8.

### WF-CM14-02 View Store Dashboard

```
Authorised viewer (BR-04 scoped to assigned store(s); org roles as granted)
→ Select or land on assigned store
→ Present store-scoped tiles analogous to org dashboard (sales, stock, pending, expenses, CM-13 store P&L presentation)
→ Enforce location scope — no silent cross-store leakage for BR-04
```

### WF-CM14-03 Run a cross-module operational report

```
Authorised viewer
→ Choose report type (Sales / Inventory / Stock Movement / Purchase / Product / Category / Store Comparison / Expense / Profitability)
→ Apply filters: period (Assumed/Provisional custom from–to), store/location, category as applicable
→ For Sales / Product / Category (non–Net Sales claims): period membership of sale/return facts aligns to CM-13 PL-029 (document completion date) — RI-014
→ For Store Comparison / Profitability: presentation shell or navigate-to CM-13-owned views (consume-or-navigate — not a parallel catalogue); retail Store peers only (PL-032 / RI-031)
→ System assembles presentation from owning-module facts (or CM-13 for Net Sales / GP / OP / P&L)
→ Sales presentations must not treat cash refund as a second revenue cut (consume CM-13 / CJ-36 honesty — RI-003 / RI-008)
→ User may drill to source document/balance in owning module
→ CM-14 does not create/edit/approve source documents
```

Maps to Blueprint **M15**.

### WF-CM14-04 Present profitability (consume CM-13)

```
Authorised profitability viewer (matrix; BR-04 scoped)
→ Open Profitability Report shell / navigate-to CM-13 P&L, or dashboard P&L tile
→ Request CM-13 store-wise or consolidated results for selected period/store
→ Display CM-13 outputs unchanged in meaning (labels may be report chrome only)
→ Peer set = retail Store locations only; HO expenses separately identifiable; warehouse not a silent store P&L peer (PL-032 / RI-031)
→ Reject any path that recalculates Net Sales / GP / OP with alternate formulas
→ Reject any path that invents a parallel CM-14 P&L catalogue instead of consume-or-navigate
```

### WF-CM14-05 Export report / dashboard slice

```
Authorised exporter (CJ-C3 P on CM-14 — incl. BR-09 default)
→ Export current filtered view
→ Export preserves scope (no wider data than View rights)
→ Export is presentation of the same numbers shown — not a second engine
→ Retention / legal-hold depth remains Open (CJ-40) — do not invent SIEM product
```

### WF-CM14-06 Maintain definitions / publish org dashboard (permissioned)

```
BR-02 (G defs): adjust allowed dashboard/report definition settings within the standard catalogue
BR-01 (A publish): publish organisation dashboard composition for the organisation
→ Scope A [Assumed]: standard catalogue is sufficient; publish may be implicit default
→ Scope B: richer definition packs without becoming a BI platform
→ Never grant definition maintenance that invents alternate CM-13 formulas
```

---

## 7. Screens / Surfaces (business, not wireframes)

| Surface | Scope A intent |
|---------|----------------|
| **Organisation Dashboard** | Immediate management overview (Blueprint M1 / §8.1) |
| **Store Dashboard** | Store-scoped operational overview (Phase 8) |
| **Sales Reports** | Cross-cutting sales analytics presentation (M15) |
| **Inventory Reports** | Cross-cutting inventory presentation (M15) |
| **Stock Movement Reports** | Movement analytics presentation (M15) |
| **Purchase Reports** | Procurement/receipt operational presentation (M15) |
| **Product Performance** | SKU-level performance (M15) |
| **Category Performance** | Category roll-up (M15; taxonomy **CJ-07 Open**) |
| **Store Comparison** | Shell or navigate-to **CM-13-owned** Store Comparison (M15 entry); **not** a parallel catalogue; retail Store peers only (**PL-032**) |
| **Expense Reports** | Expense recognition presentation from CM-12 |
| **Profitability Reports** | Shell or navigate-to **CM-13-owned** store-wise / consolidated P&L (M15 entry); **not** a parallel P&L catalogue |
| **Export affordance** | On reports/dashboards where useful + permitted |

Blueprint M1 / M15 names are authoritative for Scope A intent. Exact layout is UX/engineering.  
**Contract (single):** CM-13 owns Store Comparison and store-wise / consolidated P&L **views and formulas**. CM-14 Store Comparison / Profitability are **presentation shells or navigate-to** those CM-13-owned views — they must **consume or navigate**, not ship a second comparison/P&L catalogue or alternate formulas. Peer set follows **CM-13 PL-032** (**RI-031**).

---

## 8. Business Rules

| ID | Rule |
|----|------|
| **RI-001** | CM-14 owns **dashboards and cross-module operational reporting presentation**. It does **not** own P&L calculation definitions (**CM-13**), module-local working registers, or source posting modules. |
| **RI-002** | All dashboard and report figures must derive from **shared business data / real transactions** — not illustrative metrics (**[Confirmed]** Blueprint). |
| **RI-003** | When **any** tile or report claims **Net Sales, Gross Profit, Operating Profit**, or store/consolidated **P&L** — including org/store dashboard tiles, Store Comparison, and Profitability — values **must** come from **CM-13** outputs (**[Confirmed]**). Sales presentations must **not** treat **cash refund** as a second revenue cut (**CJ-36 Assumed** honesty via CM-13). |
| **RI-004** | CM-14 must **not** redefine, fork, or “approximate” CM-13 net-sales or profit formulas (**[Confirmed]** CJ-C2 / CJ-SPEC-CM-13 PL-021). |
| **RI-005** | **Cash**, **revenue**, **inventory cost**, **expense**, and **profit** remain distinct in every presentation (**[Confirmed]** CJ-C1 §8). Payment receipts are not profit; expenses are not COGS; ops cash-flow is not P&L. |
| **RI-006** | **Inter-store transfers are not sales or purchases** and must not inflate sales or purchase reports (**[Confirmed]** Blueprint §8.5 / CJ-C1 §8). |
| **RI-007** | Inventory **value** on dashboards/reports uses **CM-07 cost basis**, not selling price (**[Confirmed]** via CM-07 / CM-13 discipline). Costing method label follows **CJ-31 Assumed** (FIFO) honesty where shown. |
| **RI-008** | Expense Reports use **CM-12 expense recognition** facts (recognised once); do not treat Unpaid→Paid as a second expense. Cash refund is **not** a revenue cut on sales or Net Sales presentations (**CJ-36** / CM-13 honesty — same discipline as **RI-003**). |
| **RI-009** | Ops cash-flow style tiles/reports **display CM-12** facts only — not bank reconciliation and not profit. |
| **RI-010** | Sales Reports assemble from **CM-10** completed sale/return facts; discount amounts are sale facts (not recalculated from CM-11 policy). Period membership of sale/return rows for non–Net Sales sales reports **aligns to CM-13 PL-029** (document completion date ∈ selected period) — do not invent a second membership law (**RI-014**). |
| **RI-011** | Purchase Reports assemble from **CM-04** / **CM-05** facts; they do not replace those modules’ working registers. |
| **RI-012** | Stock Movement Reports assemble from **CM-07** / **CM-08** movement facts without becoming a second inventory ledger. |
| **RI-013** | Product / Category Performance use **CM-02** identity; category taxonomy depth remains **Open (CJ-07)** — do not invent a parallel taxonomy. |
| **RI-014** | Period filter shape for Scope A is **[Assumed]** / **[Provisional]** inclusive **custom from–to** (calendar-month control may set from–to as convenience only). Profitability **and** non–Net Sales sales-report period membership follow **CM-13 PL-029** (do not invent a second membership law). |
| **RI-015** | Store / location filters and row visibility honour **CM-01** and CJ-C3 location scope (**BR-04** assigned stores only). |
| **RI-016** | Missing source integration: show **Unavailable / Not yet integrated** — never present unverified **0** as confirmed profit or confirmed stock value. |
| **RI-017** | Export (**P**) may only include data the exporter is permitted to **View**; export is not a privilege escalation. |
| **RI-018** | Scope A export format is **[Assumed]** / **[Provisional]** tabular (Blueprint: CSV where useful). Do not invent multi-format BI export suite as closed law. |
| **RI-019** | Advanced analytics / BI platform / data warehouse is **out of Scope A invention** (**[Confirmed]** CJ-C1 §6.3). |
| **RI-020** | External accounting feed product remains **Open (CJ-37)** — out of invented Scope A law. |
| **RI-021** | Business Alerts tile is **summary presentation**; alert **rules** belong to **CM-15**. Pending PO/GRN/transfer tiles are queue summaries from owning modules. |
| **RI-022** | HO expense allocation presentation must follow **CM-13** safe behaviour while **CJ-32 Open** (HO separately identifiable; no silent invented allocation). |
| **RI-023** | Tax must not be presented as revenue when tiles claim Net Sales / P&L (**CJ-36 Assumed** via CM-13). |
| **RI-024** | CM-14 must not post sales, stock, expenses, refunds, payments, POs, or GRNs. |
| **RI-025** | Module-local registers (e.g. CM-10 sales history, CM-12 expense register, CM-07 inventory list) remain owned by those modules; CM-14 reports are **cross-cutting presentations**, not replacement books. |
| **RI-026** | BR-02 definition maintenance and BR-01 publish cannot introduce formula forks against CM-13. |
| **RI-027** | Store Comparison is a **presentation shell or navigate-to** the **CM-13-owned** Store Comparison view — **not** a parallel comparison catalogue. Profitability columns / Net Sales / GP / OP **consume CM-13** (**RI-003**); operational non-P&L columns (e.g. invoice count from CM-10, stock qty from CM-07) may be shown labelled from owners — still one meaning per metric. Peer set follows **RI-031**. |
| **RI-028** | Low-stock highlighting on dashboard/inventory reports follows configured thresholds when available; threshold policy **Open (CJ-09)** — soft visibility acceptable in Scope A without inventing final reorder law. |
| **RI-029** | Audit of who viewed/exported sensitive reports is desirable commercially; retention expectations **Open (CJ-40)** — Scope A may record basic attributable export/view history without inventing SIEM. |
| **RI-030** | CM-14 is primarily a **read / present** module: Create/Edit of source ops docs is out; Configure limited to definitions (G); Approve limited to publish org dashboard (A) per CJ-C3. |
| **RI-031** | Store / profitability presentations that show store rows or comparison peers follow **CM-13 PL-032**: **retail Store** locations only as store P&L / comparison peers; **HO** remains separately identifiable (no silent invented allocation while **CJ-32 Open**); **warehouse** is **not** a silent retail-store P&L peer (may appear on inventory-context surfaces when granted, labelled as warehouse — never as invented store Net Sales / OP). |
| **RI-032** | Profitability Reports are a **presentation shell or navigate-to** **CM-13-owned** store-wise / consolidated P&L — **not** a parallel P&L catalogue. Consume-or-navigate is mandatory (**RI-003**, **RI-004**, **RI-031**). |
| **RI-033** | **Recent transactions** (Organisation / Store Dashboard): Scope A minimum = a **labelled** short list of the most recent completed commercial events the viewer is permitted to see — at least **completed sales and sales returns (CM-10)** for the org or selected store; may also include recent stock movements / PO–GRN events when granted. Label the modules/types included; do not invent a universal activity feed product. |
| **RI-034** | Blueprint **store performance ranking**: Scope A may **omit** ranking or show a soft ranked list of **retail stores** by a **labelled** metric that consumes **CM-13** when the metric is Net Sales / GP / OP (**[Assumed]**). If omitted, do not imply a hidden ranking engine. Warehouse/HO are not ranking peers (**RI-031**). |
| **RI-035** | **Publish org dashboard (BR-01)** / **Maintain definitions (BR-02)** in Scope A are **soft [Assumed]** behaviours: standard catalogue may ship as the default published org dashboard; definition maintenance stays within the allowed catalogue — **not** a free-form BI builder and **not** a hard Formula invention. Soft AC only (**§16**); fuller packs are Scope B. |

### 8.1 Metric source map (authoritative for Scope A) **[Confirmed]** / Assumed noted

| Metric / tile family | Authoritative source | Evidence |
|----------------------|----------------------|----------|
| Net Sales / GP / OP / P&L lines (org/store tiles, Store Comparison, Profitability) | **CM-13** (consume-or-navigate) | **[Confirmed]** **RI-003** / **RI-027** / **RI-032** |
| Store comparison / P&L peer set | **CM-13 PL-032** (retail Store; HO separate; WH not store P&L peer) | **[Assumed]** via CM-13 / **RI-031** |
| Gross sales / discounts / returns components (non-P&L sales report) | **CM-10** facts; period membership **PL-029** | **[Confirmed]** consume / **RI-010** / **RI-014** |
| Invoice count / ATV (if shown outside CM-13) | **CM-10**; if labelled as CM-13 performance ATV, follow CM-13 labelling | **[Assumed]** / Provisional ATV per CM-13 |
| Inventory qty / cost-basis value | **CM-07** | **[Confirmed]** |
| Stock movements / transfers | **CM-07** / **CM-08** | **[Confirmed]** |
| Pending PO / PO performance | **CM-04** | **[Confirmed]** |
| Pending GRN / receipt facts | **CM-05** | **[Confirmed]** |
| Expenses | **CM-12** recognition | **[Confirmed]** |
| Ops cash-flow display | **CM-12** | **[Confirmed]** display |
| Active stores | **CM-01** | **[Confirmed]** |
| Product / category slices | **CM-02** + CM-10 facts | **[Confirmed]** / **CJ-07 Open** |
| Alert summaries | **CM-15** (or owning-module pending counts Assumed) | **[Assumed]** until CM-15 spec |

### 8.2 Approval authority

- **Publish organisation dashboard:** BR-01 (A) per CJ-C3.  
- **Maintain definitions:** BR-02 (G) per CJ-C3.  
- No CM-14 approval of source commercial/finance/stock documents.

---

## 9. Validation Rules

| ID | Validation |
|----|------------|
| **RIV-001** | Report/dashboard run blocked with clear message if required period/store filter is missing when the surface requires it. |
| **RIV-002** | Store-scoped views rejected if store identity missing or outside viewer’s authorised scope. |
| **RIV-003** | Any path that claims Net Sales / GP / OP / P&L without **consuming CM-13**, or that ships a parallel Store Comparison / P&L catalogue instead of shell/navigate-to, is **rejected** (**RI-003**, **RI-004**, **RI-027**, **RI-032**). |
| **RIV-004** | Any path that treats **inter-store transfer** as sales or purchases is **rejected** (**RI-006**). |
| **RIV-005** | Inventory “value” from selling price presented as cost-basis valuation is **rejected** (**RI-007**). |
| **RIV-006** | Export that would exceed the exporter’s View scope is **rejected** (**RI-017**). |
| **RIV-007** | CM-14 must not accept create/edit/approve/execute requests for sale, stock, expense, payment, PO, or GRN documents. |
| **RIV-008** | Silent HO allocation presentation contrary to CM-13 / CJ-32 safe behaviour is **rejected** (**RI-022**). Warehouse presented as a silent retail-store P&L / comparison peer is **rejected** (**RI-031** / **PL-032**). |
| **RIV-009** | Definition/publish changes that introduce alternate P&L formulas are **rejected** (**RI-026**). |
| **RIV-010** | Sales presentation that treats cash refund as a second revenue cut when claiming Net Sales / revenue meaning is **rejected** (**RI-003**, **RI-008**, **CJ-36**). |

---

## 10. Permissions Hooks (CJ-C3)

### 10.1 Role matrix intent for CM-14 **[Confirmed]**

| Role | CM-14 intent |
|------|----------------|
| **BR-01 Organisation Owner** | Primary consumer; View + Export; **Approve publish** org dashboards; consolidated / all-store visibility |
| **BR-02 Organisation Administrator** | View; **Configure (G) definitions** — not formula owner |
| **BR-03 Operations Manager** | Primary multi-store consumer; View + Export |
| **BR-04 Store Manager** | **View scoped** to assigned store(s) + Export as granted |
| **BR-05 Inventory Executive** | View **limited** + Export as matrix: inventory / movement / related tiles for assigned stock locations; **no** full org profitability pack unless explicitly granted beyond limited intent **[Assumed]** bound: may see inventory-oriented reports; profitability presentation limited/none by default |
| **BR-06 Procurement Executive** | View **limited** + Export as matrix: purchase / pending PO–GRN oriented reports; not full P&L pack by default **[Assumed]** |
| **BR-07 Sales Executive** | View **limited**: sales / product performance for assigned store counter(s); **no** default Export on matrix (V limited only) |
| **BR-08 Finance Executive** | View + Export; may consume expense / cash-flow display / CM-13 presentation — does not own CM-13 formulas or CM-12 posting via CM-14 |
| **BR-09 Auditor** | View + Export (**default P** on CM-14) |

CJ-C3 accountability: CM-14 = BR-01 / BR-03 consumers; BR-02 maintains definitions; BR-01 publishes org dashboards.

### 10.2 Location scope **[Confirmed]**

- Store Manager: assigned store(s) only on store dashboard and filtered reports.  
- Owner / Ops / Finance / Auditor: organisation (or granted multi-store) including consolidated presentations.  
- Inventory / Procurement limited views: assigned warehouses / procurement scope as granted.

### 10.3 SoD

No CM-14-native posting SoD. Source-module SoD remains with owning modules. Auditor remains read/export-only on CM-14 (no operational execute via reports). Publish (BR-01) and Configure defs (BR-02) must not bypass View scope for other roles’ data.

---

## 11. Business Transaction Specifications (CJ-C1 §9)

CM-14 transactions are **view / export / definition** assemblies — not source postings.

### 11.1 Assemble Organisation Dashboard

| Element | Content |
|---------|---------|
| **1. Name** | Assemble Organisation Dashboard |
| **2. Actor(s)** | BR-01, BR-03; others per matrix |
| **3. Business purpose** | Present immediate cross-module business overview from shared data |
| **4. Preconditions** | Organisation context (CM-01); viewer authorised |
| **5. Permissions** | View (Export if used); Publish separate (§11.4) |
| **6. Validations** | **§9** RIV as applicable; CM-13-only profitability |
| **7. State transitions** | None on source documents |
| **8. Affected records** | Dashboard presentation (derived); optional view audit |
| **9. Inventory impact** | None (read only) |
| **10. Financial impact** | **Presentation only** — no cash/P&L posting |
| **11. Audit requirements** | Who viewed/exported (as configured); period context |
| **12. Reversal / correction rules** | Fix source modules / CM-13; no silent report override journal |

### 11.2 Assemble / run operational report

| Element | Content |
|---------|---------|
| **1. Name** | Assemble Operational Report |
| **2. Actor(s)** | Per report type and matrix (incl. limited roles) |
| **3. Business purpose** | Present filtered cross-module operational insight with drill |
| **4. Preconditions** | Required filters present; viewer in scope |
| **5. Permissions** | View; Export if P |
| **6. Validations** | RIV-001–RIV-010 as applicable |
| **7. State transitions** | None on source docs |
| **8. Affected records** | Report presentation (derived) |
| **9. Inventory impact** | None |
| **10. Financial impact** | Presentation only |
| **11. Audit requirements** | Who/when; report type; filters; export event if any |
| **12. Reversal / correction rules** | Correct sources in owning modules |

### 11.3 Present profitability report (consume CM-13)

| Element | Content |
|---------|---------|
| **1. Name** | Present Profitability Report (shell / navigate-to CM-13) |
| **2. Actor(s)** | BR-01, BR-03, BR-04 scoped, BR-08/BR-09 as granted |
| **3. Business purpose** | Present or navigate to **CM-13-owned** store-wise / consolidated P&L — **not** a parallel CM-14 P&L catalogue |
| **4. Preconditions** | Period (and store when store-wise) selected; viewer authorised; CM-13 results available or Unavailable labelled |
| **5. Permissions** | View (Export if P); scoped for BR-04 |
| **6. Validations** | **RIV-003**, **RIV-008**, **RIV-010**; mandatory CM-13 consume-or-navigate (**RI-003**, **RI-032**); peer set **RI-031** / **PL-032** |
| **7. State transitions** | None on source documents |
| **8. Affected records** | Presentation only (derived); optional view/export audit |
| **9. Inventory impact** | None (read only) |
| **10. Financial impact** | **Presentation only** — no cash/P&L posting; no formula fork |
| **11. Audit requirements** | Who viewed/exported; period/store context; shell vs navigate-to path as configured |
| **12. Reversal / correction rules** | Fix sources / CM-13; no silent report override journal; HO separately identifiable while **CJ-32 Open** |

### 11.4 Publish organisation dashboard / maintain definitions

| Element | Content |
|---------|---------|
| **1. Name** | Publish Org Dashboard / Maintain Report Definitions |
| **2. Actor(s)** | BR-01 (publish); BR-02 (definitions) |
| **3. Business purpose** | Govern which standard dashboard/report compositions are active — without BI-builder scope creep |
| **4. Preconditions** | Actor holds A or G as applicable |
| **5. Permissions** | A publish / G defs |
| **6. Validations** | RIV-009 — no alternate P&L formulas |
| **7. State transitions** | Definition/publish state only |
| **8. Affected records** | CM-14 dashboard/report definitions |
| **9–10** | No inventory/financial posting impact |
| **11. Audit** | Who published/changed definitions |
| **12. Correction** | Republish / restore prior definition per governance — not silent untracked change |

---

## 12. Cross-Module Contracts (business)

| Direction | Contract |
|-----------|----------|
| **CM-13 → CM-14** | Supplies profitability outputs and owns Store Comparison / store-wise / consolidated P&L **views and formulas**. CM-14 **presents via shell or navigate-to** only — **no formula fork**, **no parallel comparison/P&L catalogue**. Peer set **PL-032**. |
| **CM-10 → CM-14** | Completed sale/return facts for Sales / Product / Category reports and sales tiles. CM-10 keeps working sales registers. |
| **CM-07 → CM-14** | Inventory qty/value/movement facts for Inventory reports and dashboard stock tiles. |
| **CM-08 → CM-14** | Transfer/count/adjustment/damage process facts for Stock Movement reports and transfer activity tiles. Transfers ≠ sales. |
| **CM-12 → CM-14** | Expense recognition and ops cash-flow facts for Expense reports and cash-flow display; no posting via CM-14. |
| **CM-04 / CM-05 → CM-14** | PO/GRN facts and pending queues for Purchase reports and pending tiles. |
| **CM-01 → CM-14** | Org/store filter scope and active store count. |
| **CM-02 → CM-14** | Product/category identity for performance reports. |
| **CM-11 → CM-14** | **No direct report feed** for discount amounts — facts via CM-10. |
| **CM-15 → CM-14** | Alert instances / attention summaries for Business Alerts tile; rules stay CM-15. |
| **CM-16 → CM-14** | Tax/numbering/config hooks as needed for labelled presentation — CM-14 does not own tax policy. |
| **All modules → CM-14** | Read relationship for cross-module reporting (CJ-C2 diagram intent). |

---

## 13. Data / Ownership Notes (business-level)

### 13.1 Minimum presentation inputs (Assumed Scope A)

| Input | Source | Timing / filter | Required for |
|-------|--------|-----------------|--------------|
| Org / store scope | CM-01 + permissions | Current grant | All surfaces |
| Period (custom from–to) | User selection | Inclusive bounds | Period reports/tiles |
| Sale/return facts | CM-10 | Document completion dates in period (**CM-13 PL-029** membership — **RI-010** / **RI-014**); when claiming Net Sales use CM-13 outputs | Sales / product / category |
| Inventory qty/value | CM-07 | As-of labelled snapshot (prefer period-end honesty when period selected — align CM-13 PL-031 spirit) | Inventory tiles/reports |
| Movements | CM-07/CM-08 | Movement dates in period | Stock movement |
| PO/GRN facts | CM-04/CM-05 | Status / dates as labelled | Purchase / pending |
| Expenses | CM-12 | Expense date in period | Expense reports |
| P&L results | CM-13 | CM-13 period membership | Profitability / GP/OP tiles |
| Categories / SKUs | CM-02 | Active catalogue identity | Performance reports |

### 13.2 Explicit non-ownership

CM-14 does not become a second sales register, inventory ledger, expense book, cash book, P&L engine, or alert-rules product. Drills open owning-module facts.

---

## 14. Reports

| Report / view | Scope | Notes |
|---------------|-------|-------|
| Organisation Dashboard | A | M1 / §8.1 |
| Store Dashboard | A | Phase 8 |
| Sales Reports | A | M15 |
| Inventory Reports | A | M15; cost-basis value |
| Stock Movement Reports | A | M15; transfers ≠ sales |
| Purchase Reports | A | M15 |
| Product Performance | A | M15 |
| Category Performance | A | M15; **CJ-07 Open** |
| Store Comparison (shell / navigate-to CM-13) | A | **Not** a parallel catalogue; consume-or-navigate CM-13 Store Comparison; **PL-032** peers; GP/OP/Net Sales via CM-13 (**RI-027**) |
| Expense Reports | A | CM-12 recognition |
| Profitability Reports (shell / navigate-to CM-13) | A | **Not** a parallel P&L catalogue; consume-or-navigate CM-13 P&L; **PL-032** (**RI-032**) |
| Broader report catalogue | B | Scope Matrix |
| Advanced BI / warehouse analytics | Out / not committed | CJ-C1 §6.3 |

Export where permissioned (CJ-C3 default includes CM-14 for BR-09).

---

## 15. Non-Goals (summary)

- Not P&L formula ownership (CM-13)  
- Not module-local working registers  
- Not ops finance / inventory / sales posting  
- Not alert-rules engine (CM-15)  
- Not GL / bank recon / statutory accounts  
- Not advanced BI / data-warehouse product  
- Not invented external accounting feed while CJ-37 Open  
- Not silent HO allocation contrary to CM-13 / CJ-32  
- Not payroll  

---

## 16. Acceptance Criteria

### Scope A

1. **Organisation Dashboard** is available with Blueprint M1 / §8.1 intent tiles fed from shared data (sales context, inventory qty/value, active stores, pending PO/GRN, transfer activity, **recent transactions** per **RI-033**, alert/attention summary, store performance summary). Any tile that claims **Net Sales / GP / OP** shows **CM-13** outputs only (**RI-003**).  
2. **Store Dashboard** is available for authorised store-scoped viewers; any Net Sales / GP / OP tile shows **CM-13** outputs only (**RI-003**).  
3. Key **M15 reports** exist as business surfaces: Sales, Inventory, Stock Movement, Purchase, Product Performance, Category Performance, Expense; plus **Store Comparison** and **Profitability** as **presentation shells or navigate-to CM-13-owned** views — **consume-or-navigate required** (**RI-027**, **RI-032**), not merely “a surface exists.”  
4. **Date/period**, **store/location**, and **category** filters work on reports that require them. Non–Net Sales sales / product / category period membership aligns to **CM-13 PL-029** (**RI-010**, **RI-014**).  
5. **Every** surface that claims **Net Sales / GP / OP** (org/store dashboard tiles, Store Comparison, Profitability) displays **CM-13** results only — no alternate engine (**RI-003**, **RI-027**). Sales presentations do **not** treat cash refund as a second revenue cut (**RI-003**, **RI-008**, **CJ-36**).  
6. Store Comparison / Profitability peer rows follow **CM-13 PL-032** / **RI-031**: retail Store peers only; HO separately identifiable; warehouse not a silent store P&L peer.  
7. **Transfers do not appear as sales or purchases** on CM-14 presentations.  
8. Inventory value presentations use **CM-07 cost basis**, not selling price.  
9. Expense reports reflect **CM-12 recognition once** (no double count on Paid).  
10. **Drill-down** reaches owning-module facts without CM-14 owning those registers.  
11. **Export** available where useful for roles with **P**; export respects View scope.  
12. **BR-04** scoped to assigned store(s); **BR-01 / BR-03** see organisation / multi-store; limited roles per **§10.1**.  
13. Missing integrations show **Unavailable / Not yet integrated** — not unverified zero profit.  
14. No full GL, bank-reconciliation, or BI-warehouse suite.  
15. Assemble Organisation Dashboard maps to **§11.1** under **CJ-C1 §9**.  
16. Assemble Operational Report maps to **§11.2** under **CJ-C1 §9**.  
17. Present Profitability Report maps to **§11.3** under **CJ-C1 §9**.  
18. **Soft [Assumed]:** store performance ranking may be omitted or shown with an honest labelled metric (**RI-034**); BR-01 publish / BR-02 maintain defs may ship as standard-catalogue Assumed behaviour without free-form BI (**RI-035**) — not hard formula gates.

**Provisional / Assumed out of hard formula invention:** exact CSV dialect, default dashboard tile arrangement chrome, and implicit vs explicit BR-01 publish in Scope A remain **[Assumed]** / **[Provisional]** — honesty of sources, consume-or-navigate to CM-13, **PL-032** peers, and **CJ-36** refund honesty are hard gates.

### Scope B

19. Broader report set beyond Scope A key catalogue.  
20. Richer publish / definition packs without BI-platform scope creep.  
21. Confirmed retention after **CJ-40**.  
22. Confirmed category taxonomy after **CJ-07**.  
23. Confirmed low-stock threshold productisation after **CJ-09** (with CM-15).  
24. External feed touchpoints only after **CJ-37** (still not a GL product).

**Testing note:** This specification does **not** claim any workflow was tested. Acceptance evidence belongs to a later Antigravity QA pass under Implementation Planned (only after Product Owner Approval).

---

## 17. Clarifications (implementation impact)

Do **not** treat Assumed rows as Open, and do **not** close any Register item in this specification.

### 17.1 Open (Register status: Open — or programme impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-32** | How are head-office expenses allocated to stores? | Distorted OP tiles | Follow **CM-13**: HO separately visible; **no invented** allocation |
| **CJ-07** | Category taxonomy used by CJ? | Category Performance depth | Use CM-02 categories as configured; do not invent parallel taxonomy |
| **CJ-09** | Low-stock / reorder rules? | Dashboard low-stock tile behaviour | Soft visibility / configured thresholds if present; no final reorder law |
| **CJ-24** | Applicable tax treatment? | Tax labelling on sales reports | Configurable demo tax upstream; never treat tax as revenue when claiming Net Sales |
| **CJ-37** | External accounting system to feed later? | Integration product risk | Out of Scope A invention |
| **CJ-37a** | Wholesale bulk-ordering / trade pricing? | Report catalogue creep | Not committed to Scope A |
| **CJ-38** | Which commercial roles does CJ staff today? | Role staffing vs matrix | Follow CJ-C3 planned matrix |
| **CJ-40** | Audit retention expectations? | Export/audit history depth | Basic attributable history acceptable; no SIEM product |
| **CJ-39** | SoD constraints generally? | Dual-hat stores | CM-14 remains present/export; posting SoD stays in source modules |

### 17.2 Assumed (Register status: Assumed)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-36** | P&L tax presentation / refund vs revenue? | Misleading revenue tiles | Consume CM-13; net sales exclude tax; refund ≠ second revenue cut |
| **CJ-31** | Inventory costing method? | Inventory value meaning | FIFO Assumed labelled via CM-07 |
| **CJ-33** | Expense categories? | Expense report breakdown | Use CM-12 Assumed demo set |
| **CJ-15** | Landed cost components? | Inventory value quality | Consume CM-07 resulting basis |
| **CJ-02** | Actual locations? | Store filter demo set | Fictional demo locations via CM-01 Assumed |

**Additional Assumed / Provisional Scope A contracts (not Register closures):**

| Topic | Safe Scope A behaviour |
|-------|------------------------|
| Period shape | Custom from–to (**Assumed** / **Provisional**) |
| Export shape | Tabular / CSV-where-useful (**Assumed** / **Provisional**) |
| BR-01 publish in Scope A | Standard org dashboard may ship as default published (**Assumed**) — soft AC (**RI-035**) |
| BR-02 G defs in Scope A | Maintain standard catalogue — not free-form BI (**Assumed**) — soft AC (**RI-035**) |
| BR-05/06/07 limited report bounds | **§10.1** Assumed bounds |
| Business Alerts before CM-15 SPEC | Pending counts from owning modules (**Assumed**) |
| Inventory as-of labelling | Align honesty with CM-13 period-end spirit when period selected (**Assumed**) |
| Recent transactions minimum | Labelled short list; at least completed CM-10 sales/returns in scope (**RI-033**) (**Assumed**) |
| Store performance ranking | Omit or soft labelled ranking by CM-13 metric when Net Sales/GP/OP (**RI-034**) (**Assumed**) |
| Sales period membership (non–Net Sales) | Align to **CM-13 PL-029** (**RI-010** / **RI-014**) (**Assumed** via CM-13) |
| Store/P&L peer set | **CM-13 PL-032** / **RI-031** (**Assumed** via CM-13) |

None of the above clarifications are closed by this specification.

---

## 18. Assumptions

| Item | Class |
|------|-------|
| Scope A needs M1 dashboard + M15 key reports from shared data | **[Confirmed]** Blueprint / Scope Matrix / CJ-C2 |
| CM-14 owns dashboards + cross-module reporting presentation | **[Confirmed]** CJ-C2 |
| CM-13 owns P&L formulas and Store Comparison / P&L views; CM-14 shell or navigate-to only | **[Confirmed]** |
| Module-local registers stay with owners | **[Confirmed]** |
| Transfers ≠ sales/purchases | **[Confirmed]** |
| Advanced BI / warehouse not committed | **[Confirmed]** CJ-C1 §6.3 |
| BR-01/03 consumers; BR-02 defs; BR-01 publish; BR-09 default P | **[Confirmed]** CJ-C3 |
| HO allocation Open — follow CM-13 safe behaviour | **[Open]** CJ-32 |
| Retail store peers; WH/HO not silent store P&L (PL-032) | **[Assumed]** via CM-13 / **RI-031** |
| FIFO Assumed for inventory value labels | **[Assumed]** CJ-31 |
| Tax / refund≠second revenue cut Assumed via CM-13/CJ-36 | **[Assumed]** |
| Period membership (incl. non–Net Sales sales) via PL-029 | **[Assumed]** via CM-13 |
| Period / export shapes Assumed/Provisional | **[Assumed]** / **[Provisional]** |
| Recent transactions / ranking / soft publish-defs | **[Assumed]** **RI-033**–**RI-035** |
| No GL / bank recon / payroll | **[Confirmed]** |
| Product Owner Approved — Scope A Implementation Planned (not Accepted) | **[Confirmed]** programme status |

---

## 19. Engineering Coordination (non-directive)

- Persist CM-14 **presentation definitions** (dashboard/report catalogue) — never a second sale, stock, expense, cash, or P&L ledger.  
- Consume CM-10 / CM-07 / CM-08 / CM-12 / CM-04 / CM-05 / CM-01 / CM-02 facts; **profitability / Store Comparison only via CM-13 shell or navigate-to** (no parallel catalogue).  
- Apply **PL-032** / **RI-031** peer discipline; **PL-029** membership for sales period rows; **CJ-36** refund honesty.  
- Enforce one meaning per metric; exclude transfers from sales/purchases.  
- Honour location/role scope on View and Export.  
- Label Assumed costing/tax/demo/ranking/recent-tx behaviours honestly; show Unavailable when sources missing.  
- Do not invent BI warehouse, GL, or external accounting feed products.  
- Surface Opens (CJ-32, CJ-07, CJ-09, CJ-24, CJ-37, CJ-37a, CJ-38, CJ-40, CJ-39) and Assumeds — do not hard-code final allocation, taxonomy, retention, or tax law.  
- CM-14 is **Product Owner Approved**; Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 20. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-14 | **Product Owner Approved** (7 December 2026) |
| Spec Reviewer review | Re-review **Pass with notes** |
| Ready for Product Owner Review? | **Yes** (gate passed) |
| Product Owner Approved? | **Yes** — 7 December 2026 |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-13 bodies modified? | No |
| Application code modified? | No |
| CM-14 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-14 — Reporting & Insights; 7 December 2026 (Product Owner Approved) |
| Modules covered | CM-14 |
| Documents referenced | Blueprint M1 / M15 / §8.1 / §8.5 / Phase 8; CJ-C1 §3 / §6.3 / §8 / §9; CJ-C2 CM-14 (+ CM-13 boundary; reporting ownership); CJ-C3 CM-14 matrix + BR-01/02/03/04/05/06/07/08/09; Scope Matrix CM-14; Clarification Register Open CJ-32/07/09/24/37/37a/38/39/40 + Assumed CJ-36/31/33/15/02; CJ-SPEC-CM-13 (incl. PL-029 / PL-032) /12/10/07/08/04/05/01/02/11 handoffs |
| Self-review result | Spec Reviewer re-review **Pass with notes**; Product Owner Approved 7 December 2026 |
| Dependencies | CM-01 org/store scope; CM-10 sale/return facts; CM-07 inventory qty/value/movements; CM-08 stock ops facts; CM-12 expense/cash-flow display facts; CM-13 profitability outputs + owned Store Comparison / P&L views (Approved; PL-029 / PL-032); CM-04/CM-05 purchase/GRN queues; CM-02 product/category; CM-15 alert summaries (Assumed pending counts until CM-15); CM-16 tax/config hooks Assumed |
| Unresolved decisions | **Open:** CJ-32, CJ-07, CJ-09, CJ-24, CJ-37, CJ-37a, CJ-38, CJ-39, CJ-40 · **Assumed:** CJ-36, CJ-31, CJ-33, CJ-15, CJ-02 (safe Scope A behaviours stated; **none closed**; no invented BI/GL/external-feed product, alternate net-sales engine, parallel comparison/P&L catalogue, or final allocation/taxonomy/retention law) |
| Acceptance criteria | §16 — M1/store dashboards; M15 reports with Store Comparison / Profitability as consume-or-navigate to CM-13; every Net Sales/GP/OP surface = CM-13; PL-032 peers; CJ-36 refund honesty; PL-029 sales membership; soft ranking/recent-tx/publish-defs; filters; transfers≠sales; cost-basis inventory; scoped export; Unavailable; no GL/BI; §11 CJ-C1 §9 |
| Readiness status | **Product Owner Approved** (7 December 2026); Antigravity may plan/implement CM-14 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 7 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes).  
- CM-14 implementation authorised — Scope A **Implementation Planned** (not Accepted).  
- Approved CM-01–CM-13 bodies and CJ-C\* governors were **not** amended; no Open/Assumed clarifications closed.  
- No application code.

---

*End of CJ-SPEC-CM-14 — Reporting & Insights (Product Owner Approved — Implementation Planned; not Accepted).*
