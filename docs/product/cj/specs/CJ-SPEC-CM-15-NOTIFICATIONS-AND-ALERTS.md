# CJ-SPEC-CM-15 — Notifications & Alerts

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-15 — Notifications & Alerts  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 7 December 2026  
**Status:** Product Owner Approved (7 December 2026)  
**Revision note:** Initial draft after **CJ-SPEC-CM-14 Product Owner Approved** (7 December 2026). **Targeted patches** (7 December 2026) after Spec Reviewer findings (**M1** Assumed Scope A predicates; **M2** family primary / no double-count; Minors m1–m8 as applicable). Spec Reviewer re-review **Pass with notes**. **Product Owner Approved 7 December 2026** (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes). CM-15 implementation authorised (Implementation Planned). **Approved CM-01–CM-14 bodies and CJ-C\* governors were not amended.** No Open/Assumed clarifications closed. No application code. No technical design.

**Purpose:** Define implementation-ready business requirements for a **shared notification centre** and **alert / attention presentation** that surface operational events needing action — without owning source-module ledgers, becoming a second reporting engine (CM-14), inventing a full SMS/email gateway product, SIEM, or a heavy standalone workflow engine.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (M17 Notifications and Alerts; Organisation Dashboard pending activities / Business Alerts; common notification handling) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** Insight capability includes alerts (**§3.1**); reporting, alerts and administration **[Core]**; Messaging (SMS/email) touchpoint **[Planned]** (**§10**) — not a closed gateway product here |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-15 module definition; notification centre vs heavy standalone; events from all modules; Scope A = centre; Scope B = full rules |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | Roles / permissions (CM-15 matrix; BR-02 rules/G; BR-01 org-level A rules; all consume View; scoped View for store/inventory/sales) |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-15 **Partial** A (centre for pending/low-stock/transfer alerts) / Required B (configurable alert rules) — honesty: Matrix Partial is narrower wording than full Blueprint **M17** / CJ-C2 family list; Scope A still targets the M17 catalogue as **[Assumed]** soft completeness vs Matrix Partial |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | **Open** / **Assumed** rows touching thresholds, approvals, roles, SoD, retention, messaging-adjacent items (see §16) — **none closed here** |
| [CJ-SPEC-CM-14](./CJ-SPEC-CM-14-REPORTING-AND-INSIGHTS.md) | **Approved** — may show Assumed pending alert summary counts until CM-15; **must not** become the alert engine; Business Alerts tile = summary presentation |
| [CJ-SPEC-CM-04](./CJ-SPEC-CM-04-PROCUREMENT.md) / [CJ-SPEC-CM-05](./CJ-SPEC-CM-05-GOODS-RECEIPT.md) | **Approved** source SPECs — **Assumed** Scope A attention bridges for Pending PO / Pending GRN (predicates in §3.1 / §8.1); not a claim that those SPECs already productise CM-15 events |
| [CJ-SPEC-CM-07](./CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md) / [CJ-SPEC-CM-08](./CJ-SPEC-CM-08-STOCK-OPERATIONS.md) | **Approved** source SPECs — **Assumed** bridges for low-stock, transfer awaiting receipt, stock discrepancy / variance attention facts |
| [CJ-SPEC-CM-12](./CJ-SPEC-CM-12-OPERATIONAL-FINANCE.md) | **Approved** source SPEC — **Assumed** bridge for unsettled payment / AR-AP attention facts (predicate in §3.1 / §8.1) |
| [CJ-SPEC-CM-10](./CJ-SPEC-CM-10-SALES-AND-BILLING.md) / related approval objects | **Approved** — **Assumed** bridge for pending-approval candidates where sales/returns/discounts require authority |
| [CJ-SPEC-CM-01](./CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) | **Approved** — organisation / store / location scope for alert visibility |
| CJ-C2 **CM-16** *(SPEC not yet authorised)* | Config container for threshold *setting storage* / role grants — CM-15 owns rule **presentation / catalogue surface**; does **not** replace CM-16 storage governance |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Assumed]** | Safe Scope A behaviour derived from Clarification Register **Assumed** rows or Blueprint/C2 contracts — **not** final CJ policy |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-15 is the **notifications and alerts** authority. It owns the **notification centre**, **delivery / read (attention) state** for alert instances presented to users, and the **presentation / configuration surface for alert rules** — while **consuming** business events owned by source modules.

It answers: *What operational items need attention now (pending documents, low stock, transfers, discrepancies, approvals, unsettled money) — for the organisation or my assigned locations — without inventing a second stock ledger, sales register, finance book, P&L engine, or a messaging/SIEM platform?*

**Operational problems it solves**

1. Operators missing **pending PO / GRN / transfer / approval / payment** work because each module hides queues in isolation.  
2. **CM-14 inventing an alert-rules engine** instead of summarising attention signals owned here.  
3. Re-deriving **stock, sales, finance, or P&L formulas** inside an alerts module.  
4. Treating **thresholds and approval authority** as inventable closed law while Register items remain Open.  
5. Building a **standalone heavy notifications application** when a **shared notification centre** is sufficient (**[Confirmed]** Blueprint M17 / CJ-C2).  
6. Inventing a full **SMS/email gateway product** or **SIEM / retention platform** as Scope A law while messaging is only **[Planned]** and retention **Open (CJ-40)**.  
7. Letting alert visibility **bypass location / role scope**.  
8. Confusing **reading an alert** with **approving or posting** the underlying business document.

---

## 2. Business Objectives

1. Provide Blueprint **M17** notification / alert capabilities via a **shared notification centre** (**[Confirmed]** Blueprint M17 / CJ-C2).  
2. Surface at least: pending GRNs; pending purchase orders; low-stock alerts; transfer awaiting receipt; stock discrepancy; pending approvals; unsettled payments (**[Confirmed]** Blueprint M17 / CJ-C2).  
3. Honour CJ-C2: CM-15 receives **events** from modules; does **not** own those modules’ ledgers or processes (**[Confirmed]**).  
4. Honour approved CM-14 boundary: CM-14 may show **Assumed** pending alert summary counts until CM-15; **CM-15 owns** alert/notification events and rule presentation; **CM-14 must not become the alert engine** (**[Confirmed]** CJ-SPEC-CM-14).  
5. Honour CJ-C3: **BR-02** maintains / configures alert **rules** (G / Ops); **BR-01** approves org-level rules (A); **all roles consume** View within scope; store / inventory / sales View is **scoped** (**[Confirmed]**).  
6. Keep Scope A = **notification centre**; Scope B = **full configurable alert rules** (**[Confirmed]** Scope Matrix / CJ-C2).  
7. Keep Messaging (SMS/email) as **[Planned]** touchpoint — do not invent a gateway product as closed Scope A law (**[Confirmed]** CJ-C1 §10).  
8. Soft-handle Open thresholds (low-stock **CJ-09**, approval thresholds **CJ-14 / CJ-20** and related) without inventing final numeric policy.  
9. Exclude SIEM, full workflow engine productisation beyond attention + navigate-to-source, payroll, GL, and alternate P&L.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]** / Assumed rows noted

- **Shared Notification Centre** as the primary delivery surface (not a mandatory large standalone app area) (**[Confirmed]** Blueprint M17 / CJ-C2)  
- **Attention catalogue (Scope A event families)** — Blueprint **M17** / CJ-C2 list is the target catalogue (**[Confirmed]** intent). Scope Matrix labels CM-15 Scope A as **Partial** (centre for pending/low-stock/transfer alerts); presenting the fuller M17 set in Scope A is a **soft [Assumed]** completeness choice vs that Partial wording — not a claim that Matrix Partial already equals the full catalogue.  
  - **Pending Purchase Orders** (from **CM-04**) — **Assumed Scope A predicate:** CM-04 PO status ∈ {**Open**, **Partial**} (confirmed commitment awaiting / partially fulfilling receipt). **Does not raise** for Draft, Pending Approval, Rejected, Complete, or Cancelled.  
  - **Pending GRNs** (from **CM-05**) — **Assumed Scope A predicate:** CM-05 GRN status = **Draft** (receipt document started, not yet Completed). **Does not raise** for Completed or Cancelled. Routine Complete remains Execute in CM-05 — no invented GRN Pending Approval gate.  
  - Low-stock alerts (from **CM-07** balances + configured threshold when available — **CJ-09 Open**)  
  - Transfer awaiting receipt (from **CM-08** / **CM-07** movement state)  
  - **Stock discrepancy** (from **CM-08** count / variance process — tolerance **CJ-20 / CJ-22** Open) — see primary-family rule below vs pending approvals  
  - **Pending approvals** (from approval-bearing modules per CJ-C3 §7 — thresholds Open where Register says Open) — see primary-family rule below vs Pending PO / discrepancy  
  - **Unsettled payments** (from **CM-12**) — **Assumed Scope A predicate:** any of (a) **customer receivable outstanding &gt; 0**, (b) **supplier payable outstanding &gt; 0**, (c) **expense payment status = Unpaid** on a Posted expense. Does **not** invent aging buckets, credit-sale UX, or sale-blocking limits while related Opens remain Open; zero balances do not raise.  
- **Family overlap / primary family (no double-count) [Assumed] / [Confirmed] honesty for CM-14 counts:**  
  - **Pending PO vs Pending approvals:** A PO in **Pending Approval** raises under **Pending approvals** only (primary). **Pending PO** is fulfilment attention for **Open / Partial** only. Same PO must **not** appear in both families.  
  - **Stock discrepancy vs Pending approvals:** An open CM-08 count/variance/discrepancy needing operational attention raises under **Stock discrepancy** as primary while the process fact is open. When that same object is explicitly awaiting an **approval decision**, primary flips to **Pending approvals** for the approval-wait interval — still **one** active attention item for that object, not both families at once.  
  - **CM-14 summary counts:** each in-scope business object contributes **at most once** under its **primary** family. Dual listing is forbidden (**Assumed** Scope A honesty rule; Confirmed that CM-14 summarises CM-15 and must not invent a second engine).  
- **Notification / alert instance presentation:** type, related document or entity reference, location/store context, raised time, severity/urgency label (**[Assumed]** / **[Provisional]** severity vocabulary)  
- **Delivery / read (attention) state:** shared **Notification Centre** lists org/scoped business-open items; **unread / read** (or equivalent attended / dismissed-from-inbox) is **personal** to the viewing user — **not** an organisation-wide “org inbox” unread that clears for everyone (**[Assumed]**). Read does **not** close the underlying business obligation.  
- **Navigate / open source:** user can move to the owning module’s document or queue to act — CM-15 does not post/approve there  
- **Summary feed to CM-14** Business Alerts / attention tile (counts or short lists within scope; primary-family / no double-count) (**[Confirmed]** CM-14 RI-021 handoff)  
- Soft / labelled behaviour where Open clarifications constrain depth (thresholds, SoD dual-hat, retention)

### 3.2 In scope — Scope B **[Scope B]**

- **Full configurable alert rules** (Scope Matrix / CJ-C2): enable/disable families; threshold parameters; audience / role targeting; severity; optional quiet periods — after Open threshold and role clarifications mature  
- Richer rule packs and org-level publish of alert policies (BR-01 A / BR-02 G) beyond Scope A fixed catalogue  
- Confirmed low-stock / reorder productisation after **CJ-09**  
- Confirmed approval-threshold linkage after **CJ-14 / CJ-20** (and related)  
- Confirmed retention / audit depth after **CJ-40**  
- Optional **Messaging (SMS/email)** delivery channels as a **[Planned]** touchpoint — sequenced later; not invented as Scope A gateway law (**CJ-C1 §10**)  
- Deeper multi-channel preference centre (in-app + optional external) without SIEM scope creep

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| PO / GRN **document ownership** and posting | **CM-04** / **CM-05** |
| Inventory ledger / cost basis / valuation | **CM-07** |
| Transfer / count / adjustment / damage **process ownership** | **CM-08** |
| Sale / return / discount **document ownership** | **CM-10** / **CM-11** |
| Payment / AR/AP / refund / expense **posting** | **CM-12** |
| P&L / net-sales / GP / OP **formulas** | **CM-13** |
| Dashboards / cross-module **report catalogue** and alert **summary presentation chrome** on dashboards | **CM-14** (presents summaries; does **not** own rules/engine) |
| Tax / numbering / role-grant **configuration container** | **CM-16** |
| Alternate stock, sales, finance, or P&L engines inside alerts | **Forbidden** |
| Full **SMS/email gateway product** as Scope A closed law | **Forbidden** (touchpoint **[Planned]** only) |
| **SIEM** / security-operations platform | **Forbidden** |
| Full **workflow / BPM engine** product (beyond attention + navigate-to-source + owning-module approvals) | **Forbidden** as Scope A invention |
| Full GL / bank reconciliation / statutory packs | **Forbidden** |
| Payroll / HR | **Out** |
| Closing Open threshold / SoD / retention Register rows by invention | **Forbidden** |

---

## 4. Ownership and Shared Data

### 4.1 Records / definitions owned by CM-15

| Record / definition | Description |
|---------------------|-------------|
| **Notification centre composition** | Which attention families appear in the shared centre (Scope A fixed/standard catalogue — soft **[Assumed]** vs Matrix Partial; Scope B richer packs) |
| **Alert / notification instances (presentation + attention state)** | User-visible items raised from source events: identity, type, related reference, scope, raised time, **personal** read/unread (or equivalent) |
| **Alert rule definitions (presentation / config surface)** | CM-15 owns the **rule catalogue presentation** and enablement surface (which families are on; soft parameters shown) — **BR-02 G**; org-level approval **BR-01 A**. This is **not** the durable threshold *setting store* |
| **Attention summaries for CM-14** | Counts / short lists suitable for Business Alerts tile (primary-family / no double-count; not a second rules engine in CM-14) |

**Rule-record vs presentation vs CM-16 (business ownership):** CM-15 owns **presentation** of alert rules and **instances** in the centre. **Numeric / policy threshold setting storage** (when configured) is an **Assumed** handoff to **CM-16** (SPEC not yet authorised) — CM-15 must not become the alternate config ledger.

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Organisation / store / location context | **CM-01** |
| Pending PO queue / PO status facts | **CM-04** |
| Pending GRN queue / receipt status facts | **CM-05** |
| Inventory balances / low-stock candidates | **CM-07** |
| Transfer-in-transit / awaiting receipt; count variance / discrepancy process facts | **CM-08** (with CM-07 balances) |
| Pending approval objects (PO, adjustment, discount, return, refund, expense, etc.) | **Owning modules** + authority matrix (**CJ-C3**); thresholds often **Open** |
| Unsettled payments / AR-AP attention facts | **CM-12** |
| Product / SKU identity for low-stock lines | **CM-02** |
| Threshold *setting storage* / reason codes / role grants (where configured) | **CM-16** (**[Assumed]** until CM-16 SPEC) — distinct from CM-15 rule **presentation** |
| Dashboard chrome for alert summaries | **CM-14** consumes CM-15 summaries |

### 4.3 Posts / exposes (outcomes others consume)

| Outcome | Consumer |
|---------|----------|
| Notification centre items + read/unread state | Authorised operators / managers |
| Attention summary counts / short lists | **CM-14** Business Alerts tile / pending-attention presentation |
| Navigate-to-source intent | Owning modules (user continues work there) |

CM-15 does **not** post stock, sales, payments, expenses, POs, GRNs, or P&L journals. Marking an alert **read** does **not** approve or complete the underlying document.

### 4.4 Concept ownership discipline **[Confirmed]**

| Concept | CM-15 | Must not confuse with |
|---------|-------|------------------------|
| Notification centre / alert instances / read state | **Owns** | Source document register |
| Alert **rules** presentation / config surface | **Owns** (with BR-02/BR-01) | CM-14 inventing rules |
| Business Alerts **dashboard tile** | **Feeds** CM-14 | CM-14 owning the engine |
| Low-stock **condition** | **Signals** from CM-07 + threshold config | Owning inventory qty |
| Pending PO/GRN | **Signals** from CM-04/CM-05 | Owning those documents |
| Unsettled payment | **Signals** from CM-12 | Owning AR/AP posting |
| Approval pending | **Signals** from owning modules | Performing the approval inside CM-15 |

### 4.5 Config vs core (CJ-C1 §3.2) **[Confirmed]** / Open items noted

| Concern | Class |
|---------|-------|
| Shared notification centre for operational attention | **Core** |
| Source modules own events; CM-15 presents / routes attention | **Core** |
| Scope A fixed attention catalogue (M17 families) | **Core** (Blueprint) |
| Full configurable alert rules | **Scope B** / **[CJ Config]** depth |
| Low-stock numeric thresholds / reorder law | **Open (CJ-09)** |
| Approval numeric thresholds | **Open (CJ-14 / CJ-20** and related)** |
| SoD dual-hat behaviour when acting from an alert | **Open (CJ-39)** — enforcement stays with source modules / CJ-C3 |
| Alert / audit retention | **Open (CJ-40)** |
| SMS/email delivery | **[Planned]** — not Scope A closed product |
| Role staffing vs matrix | **Open (CJ-38)** — follow CJ-C3 planned matrix |

---

## 5. Submodules and Capabilities

| Submodule | Scope A | Capabilities |
|-----------|---------|--------------|
| **Notification Centre** | Required | Shared inbox / centre listing attention items by family; filter by type / location / read state **[Assumed]** filters |
| **Pending PO alerts** | Required | Surface CM-04 POs in **Open / Partial** only (**Assumed** predicate §3.1); not Pending Approval / Draft / terminal |
| **Pending GRN alerts** | Required | Surface CM-05 **Draft** GRNs (**Assumed** predicate §3.1); not Completed / Cancelled |
| **Low-stock alerts** | Required (soft threshold) | Surface SKUs/locations below threshold when configured; soft visibility if threshold Open (**CJ-09**) |
| **Transfer awaiting receipt** | Required | Surface dispatched transfers not yet received (CM-08) |
| **Stock discrepancy** | Required | Surface open CM-08 count/variance discrepancies; yields to **Pending approvals** as primary while approval-wait (**§3.1**) |
| **Pending approvals** | Required | Surface items awaiting authority (owning modules + CJ-C3), including PO **Pending Approval**; numeric thresholds Open where Register Open |
| **Unsettled payments** | Required | Surface CM-12 unsettled facts per **Assumed** predicate (AR &gt; 0 / AP &gt; 0 / Unpaid expense) |
| **Read / attend state** | Required | **Personal** mark read / unread (or equivalent) on shared centre items — without closing source obligation **[Assumed]** |
| **Navigate to source** | Required | Open owning-module document or queue |
| **CM-14 attention summary** | Required (handoff) | Provide summary counts / short lists for Business Alerts tile — **primary family / no double-count** |
| **Alert rule catalogue (fixed)** | Soft Scope A **[Assumed]** | Enable standard M17 families (soft Assumed vs Matrix Partial); parameters soft/labelled — presentation only; threshold storage → CM-16 Assumed |
| **Full configurable alert rules** | Out of A / **Scope B** | Rich thresholds, audiences, channels |
| **SMS/email gateway product** | Out | **[Planned]** touchpoint only |
| **SIEM / workflow engine product** | Out | Forbidden invention |
| **Source posting / approval execution** | Out | Owning modules |

---

## 6. User Workflows

### WF-CM15-01 View Notification Centre

```
Authorised viewer (per CJ-C3 CM-15 matrix; scoped roles see assigned locations only)
→ Open shared Notification Centre
→ System lists attention items from enabled Scope A families (predicates §3.1 / §8.1):
     Pending PO ← CM-04 Open/Partial only
     Pending GRN ← CM-05 Draft only
     Low stock ← CM-07 (+ threshold config if present; CJ-09 Open soft)
     Transfer awaiting receipt ← CM-08
     Stock discrepancy ← CM-08 (primary unless approval-wait → Pending approvals)
     Pending approvals ← owning modules / CJ-C3 (incl. PO Pending Approval)
     Unsettled payments ← CM-12 (AR>0 / AP>0 / Unpaid expense)
→ Apply primary-family rule — no double-count of the same business object
→ Honour location / role scope — no silent cross-store leakage for BR-04 / BR-05 / BR-07
→ Missing source → Unavailable / empty labelled family — not invented fake urgency
→ Do NOT recalculate stock qty, sales, cash, or P&L inside the centre
```

Maps to Blueprint **M17**.

### WF-CM15-02 Open / act via source module

```
Authorised viewer
→ Select an alert / notification item
→ Navigate to owning-module document or queue (CM-04/05/07/08/10/12/…)
→ Perform Create/Edit/Submit/Approve/Execute only in the owning module under that module’s permissions and SoD
→ CM-15 does not approve, post, receive, pay, or adjust from the alert itself
→ After source state changes, corresponding alert should clear or update on next attention refresh [Assumed]
```

### WF-CM15-03 Mark read / manage attention state

```
Authorised viewer
→ Mark item read (or dismiss-from-inbox equivalent)
→ Shared centre lists business-open items for the org/scope; read/unread is personal to the viewer — not an org-wide inbox clear [Assumed]
→ Read state does NOT complete PO, GRN, transfer, approval, payment, or stock correction
→ Personal unread counts remain honest; business-open items stay listed until source resolves [Assumed]
→ Retention of read history depth remains Open (CJ-40) — no SIEM product
```

### WF-CM15-04 Maintain alert rules (permissioned)

```
BR-02 (G / Ops): maintain alert rule definitions / catalogue presentation within allowed catalogue
BR-01 (A rules): approve / authorise organisation-level rule changes as required
→ Scope A [Assumed]: fixed/standard M17 family catalogue (soft Assumed vs Matrix Partial); soft enable/parameters; not a free-form rules studio
→ Threshold setting storage remains CM-16 Assumed — CM-15 presents, does not replace config ledger
→ Scope B: full configurable rules (thresholds, audiences, optional channels) without becoming a BPM/SIEM product
→ Never grant rule maintenance that invents alternate CM-13 formulas or re-owns CM-07/10/12 ledgers
→ Threshold numbers remain Open where Register Open (CJ-09, CJ-14, CJ-20, CJ-41, …) — label Assumed/demo values honestly
```

### WF-CM15-05 Feed CM-14 Business Alerts summary

```
CM-14 Organisation / Store Dashboard (or equivalent)
→ Requests attention summary from CM-15 (preferred) 
→ Until CM-15 implemented, CM-14 may use Assumed pending counts from owning-module queues (CJ-SPEC-CM-14)
→ After CM-15: summary counts / short lists come from CM-15 instances within viewer scope
→ Counts use primary-family assignment — same business object counted once (no Pending PO + Pending approvals double-count; no discrepancy + approval double-count) [Assumed honesty / Confirmed CM-14 summarises only]
→ CM-14 remains presentation only — does not become alert-rules engine (RI-021)
```

### WF-CM15-06 Optional external messaging (Scope B / Planned — not Scope A law)

```
If/when Messaging touchpoint is productised [Planned]:
→ Optional SMS/email for selected alert families per policy
→ Does not replace in-app Notification Centre as primary Scope A surface
→ Do not invent gateway vendor, template studio, or campaign product in this SPEC
→ Remains out of Scope A acceptance until PO sequences it
```

---

## 7. Screens / Surfaces (business, not wireframes)

| Surface | Scope A intent |
|---------|----------------|
| **Notification Centre** | Shared centre listing attention items (M17); may be compact global affordance rather than a large standalone app |
| **Alert / notification detail** | Item context + link to source document/queue |
| **Alert rules / settings (standard catalogue)** | BR-02 maintain; BR-01 org-level approve — soft Scope A catalogue **[Assumed]** |
| **Unread / attention indicator** | Badge or equivalent count within scope **[Assumed]** / **[Provisional]** chrome |
| **CM-14 Business Alerts tile** | Consumer surface (owned presentation by CM-14; fed by CM-15) |

Blueprint M17 names are authoritative for Scope A intent. Exact layout is UX/engineering.  
**Contract (single):** Source modules own business events and posting. CM-15 owns centre, instance attention state, and rule presentation. CM-14 may summarise only.

---

## 8. Business Rules

| ID | Rule |
|----|------|
| **NA-001** | CM-15 owns the **notification centre**, **alert/notification instances** (presentation + **personal** attention/read state), and **alert rule presentation / configuration surface**. It does **not** own source ledgers, posting, P&L formulas, or CM-16 threshold *setting storage*. |
| **NA-002** | Scope A attention families target at least: **pending PO**, **pending GRN**, **low stock**, **transfer awaiting receipt**, **stock discrepancy**, **pending approvals**, **unsettled payments** (**[Confirmed]** Blueprint M17 / CJ-C2 intent; Matrix **Partial** wording is narrower — fuller catalogue in Scope A is soft **[Assumed]**). **Assumed Scope A predicates:** Pending PO = CM-04 **Open/Partial** only; Pending GRN = CM-05 **Draft** only; Unsettled payments = CM-12 **AR outstanding &gt; 0** and/or **AP outstanding &gt; 0** and/or **Unpaid** Posted expense. |
| **NA-003** | A **shared notification centre** is sufficient; a separate large standalone notifications application is **not required** (**[Confirmed]** Blueprint M17 / CJ-C2). |
| **NA-004** | Source modules own the **business events**; CM-15 **consumes** them to raise or refresh attention items (**[Confirmed]** CJ-C2 events diagram). Adjacent SPECs supply **Assumed** bridges — not a claim those SPECs already ship CM-15 product events. |
| **NA-005** | **CM-14 must not become the alert engine.** Dashboard Business Alerts are **summary presentation**; rules and instances belong to CM-15 (**[Confirmed]** CJ-SPEC-CM-14 RI-021). Until CM-15 is present, CM-14 may use **Assumed** owning-module pending counts. After CM-15: summary counts obey **primary-family / no double-count** (**NA-025**). |
| **NA-006** | CM-15 must **not** recalculate or redefine inventory qty/value, sales, payments, expenses, or Net Sales / GP / OP. |
| **NA-007** | Marking an alert **read** (or inbox-dismissed) does **not** approve, receive, pay, adjust, or otherwise complete the underlying business document. |
| **NA-008** | Acting on an alert is done in the **owning module** under that module’s permissions and SoD (**CJ-39 Open** — do not invent dual-hat closure here). |
| **NA-009** | Location / role **scope** applies: BR-04 / BR-05 / BR-07 see assigned locations only; BR-01 / BR-03 (and org roles as granted) see organisation / multi-location per matrix (**[Confirmed]** CJ-C3). |
| **NA-010** | Low-stock alerts use **CM-07** balances and configured thresholds when available; threshold / reorder **policy remains Open (CJ-09)** — soft visibility or labelled demo thresholds acceptable in Scope A without final reorder law. |
| **NA-011** | Pending approval alerts respect **CJ-C3** approval objects; **numeric thresholds remain Open** where Register Open (**CJ-14**, **CJ-20**, and related). Soft/demo thresholds must be labelled — not closed as CJ law. |
| **NA-012** | Stock discrepancy alerts consume **CM-08** (and related CM-07) variance/discrepancy facts; count tolerance **Open (CJ-22)** — do not invent final tolerance law. |
| **NA-013** | Unsettled payment alerts consume **CM-12** attention facts per **Assumed** predicate (**AR outstanding &gt; 0** and/or **AP outstanding &gt; 0** and/or Posted expense **Unpaid**); CM-15 does not post receipts, supplier payments, or refunds. |
| **NA-014** | Transfer awaiting receipt alerts consume **CM-08** in-transit / awaiting-receipt state; receiving remains CM-08/CM-07. |
| **NA-015** | BR-02 **G** / Ops maintains alert rule definitions within the allowed catalogue; BR-01 **A rules** authorises organisation-level rule changes (**[Confirmed]** CJ-C3). On CM-15, **Ops** means day-to-day **administration of the alert catalogue / centre configuration surface** (enable families, soft parameters) — not source-module Execute/posting. |
| **NA-016** | Scope A rule surface is a **fixed / standard catalogue** (M17 families) — soft **[Assumed]** vs Scope Matrix **Partial** wording; **not** a free-form workflow studio. Full configurable rules are **Scope B**. Threshold *values* storage remains **CM-16 Assumed**. |
| **NA-017** | SMS/email messaging for alerts is **[Planned]** only — **out of Scope A invention** as a gateway product (**[Confirmed]** CJ-C1 §10). |
| **NA-018** | Audit / retention of alert and read history is desirable commercially; expectations **Open (CJ-40)** — Scope A may keep basic attributable history without inventing SIEM. |
| **NA-019** | Missing source integration: show **Unavailable / Not yet integrated** or an empty labelled family — never invent urgency from unverified zeros. |
| **NA-020** | Severity / priority labels in Scope A are **[Assumed]** / **[Provisional]** vocabulary (e.g. attention vs urgent) — not final CJ policy. |
| **NA-021** | CM-15 does not grant **Export (P)** by default (CJ-C3 matrix shows View / rules authority — not default P). Do not invent unrestricted export of all alerts for BR-09. |
| **NA-022** | Role staffing vs the commercial matrix remains **Open (CJ-38)** — follow CJ-C3 planned matrix; do not invent alternate role set here. |
| **NA-023** | CM-15 must not silently allocate HO expenses, redefine tax as revenue, or surface P&L alerts that fork CM-13 formulas. |
| **NA-024** | Alert clearing: when the underlying business condition is resolved in the owning module, the corresponding open alert should no longer appear as active attention on refresh (**[Assumed]**). |
| **NA-025** | **Primary family / no double-count [Assumed]:** (1) PO **Pending Approval** → **Pending approvals** only — not also Pending PO. (2) Open CM-08 discrepancy → **Stock discrepancy** primary; while the same object awaits an **approval decision**, primary = **Pending approvals** — still one active item. (3) CM-14 / centre summary counts each business object **once** under its primary family. |

### 8.1 Event source map (authoritative for Scope A) **[Confirmed]** / Assumed noted

| Attention family | Authoritative source | Assumed Scope A raise predicate / primary note | Evidence |
|------------------|----------------------|------------------------------------------------|----------|
| Pending PO | **CM-04** | Raise when PO status ∈ {**Open**, **Partial**}. Exclude Draft / Pending Approval / Rejected / Complete / Cancelled. | **[Confirmed]** M17 / C2 family; **Assumed** bridge + predicate from approved CM-04 lifecycle |
| Pending GRN | **CM-05** | Raise when GRN status = **Draft**. Exclude Completed / Cancelled. | **[Confirmed]** M17 / C2 family; **Assumed** bridge + predicate from approved CM-05 statuses |
| Low stock | **CM-07** + threshold config | Balance below configured/demo threshold when present | **[Confirmed]** signal / **CJ-09 Open** threshold; Assumed bridge |
| Transfer awaiting receipt | **CM-08** (+ CM-07 custody) | Dispatched / in-transit not fully received | **[Confirmed]**; Assumed bridge |
| Stock discrepancy | **CM-08** (+ CM-07) | Open count/variance/discrepancy process needing attention; **yields primary** to Pending approvals while approval-wait (**NA-025**) | **[Confirmed]** family / tolerances Open; Assumed bridge |
| Pending approvals | Owning modules + **CJ-C3** §7 | Document/object awaiting authority (incl. PO **Pending Approval**); thresholds Open (**CJ-14 / CJ-20 / CJ-41** etc.) | **[Confirmed]** objects / thresholds Open; Assumed bridge |
| Unsettled payments | **CM-12** | Raise when **AR outstanding &gt; 0** and/or **AP outstanding &gt; 0** and/or Posted expense **Unpaid**; no invented aging product | **[Confirmed]** M17 / C2 family; **Assumed** bridge + predicate from approved CM-12 |
| Attention summary for dashboards | **CM-15** → **CM-14** | Primary-family counts only (**NA-025**); Assumed owning-module pending counts until CM-15 live | **[Confirmed]** handoff |

---

## 9. Permissions Hooks (CJ-C3)

### 9.1 Default commercial intent (from CJ-C3 matrix) **[Confirmed]**

| Role | CM-15 intent |
|------|----------------|
| **BR-01** Organisation Owner | **V**, **A rules** (org-level alert rule authority) |
| **BR-02** Organisation Administrator | **Ops**, **G** (maintain alert rule / catalogue presentation; platform admin of the centre — **Ops** here ≠ source-module Execute) |
| **BR-03** Operations Manager | **V** (organisation / multi-location consumer) |
| **BR-04** Store Manager | **V scoped** (assigned store(s)) |
| **BR-05** Inventory Executive | **V scoped** (assigned warehouse / stockrooms) |
| **BR-06** Procurement Executive | **V** (org buying attention as granted) |
| **BR-07** Sales Executive | **V scoped** (assigned store) |
| **BR-08** Finance Executive | **V** (esp. unsettled payment / finance attention) |
| **BR-09** Auditor | **V** (read attention / rules as granted; **no** default Export on CM-15) |

Primary business accountability: **BR-02 (rules)**; **BR-01** for org-level rule approval; **all consume**.

### 9.2 Scope A permission notes **[Assumed]** where soft

| Topic | Behaviour |
|-------|-----------|
| Scoped View | BR-04 / BR-05 / BR-07 must not see other locations’ alerts |
| Rules maintenance | BR-02 only (plus BR-01 A); operators do not self-author org rule packs |
| Acting from alert | Permissions of the **owning module** apply after navigate-to-source |
| SoD | Remains with source module / CJ-C3 §8; **CJ-39 Open** — dual-hat small stores possible; do not invent closure |
| Export | Not a default CM-15 grant |

---

## 10. Data / Ownership Notes (business-level)

### 10.1 Minimum attention inputs (Assumed Scope A)

| Input | Source | Required for |
|-------|--------|--------------|
| Org / store scope | CM-01 + permissions | All surfaces |
| Pending PO facts | CM-04 | Pending PO family |
| Pending GRN facts | CM-05 | Pending GRN family |
| Inventory balances | CM-07 | Low-stock family |
| Threshold settings (if any) | CM-16 / config hooks **[Assumed]** | Low-stock / approval soft params |
| Transfer / discrepancy process facts | CM-08 | Transfer / discrepancy families |
| Approval-pending document state | Owning modules | Pending approvals family |
| Unsettled money facts | CM-12 | Unsettled payments family |
| SKU / product identity | CM-02 | Low-stock line labelling |

### 10.2 Explicit non-ownership

CM-15 does not become a second inventory ledger, sales register, expense book, cash book, P&L engine, dashboard/report catalogue, SMS gateway, or SIEM. Navigate opens owning-module facts.

---

## 11. Integrity (CJ-C1 §9 alignment)

| Concern | CM-15 expectation |
|---------|-------------------|
| Attributable actions | Rule changes (BR-02/BR-01) and read/dismiss actions attributable to actor **[Assumed]** basic history |
| No silent edit of completed source docs | CM-15 cannot rewrite source documents |
| Reverse/correct | Remains in owning modules (Z) — not via alert chrome |
| Attention ≠ completion | Read state ≠ business completion (**NA-007**) |

---

## 12. Cross-Module Handoffs

| Handoff | Contract |
|---------|----------|
| **CM-04 → CM-15** | Pending PO attention for **Open/Partial** only (**Assumed** predicate); PO **Pending Approval** goes to Pending approvals family — not both |
| **CM-05 → CM-15** | Pending GRN attention for **Draft** GRNs only (**Assumed** predicate) |
| **CM-07 → CM-15** | Balance facts for low-stock candidates |
| **CM-08 → CM-15** | Transfer awaiting receipt; stock discrepancy / variance attention (primary family per **NA-025**) |
| **CM-10 / CM-11 / CM-08 / CM-04 / CM-12 → CM-15** | Pending approval candidates per CJ-C3 objects (primary while approval-wait) |
| **CM-12 → CM-15** | Unsettled payment attention per **Assumed** predicate (AR&gt;0 / AP&gt;0 / Unpaid expense) |
| **CM-01 → CM-15** | Location scope for visibility |
| **CM-02 → CM-15** | Product identity on low-stock lines |
| **CM-15 → CM-14** | Alert instances / attention summaries for Business Alerts tile — **primary-family / no double-count**; rules stay CM-15 |
| **CM-16 → CM-15** | Threshold / policy **setting storage** hooks **[Assumed]** until CM-16 SPEC — distinct from CM-15 rule presentation |
| **CM-13** | **No** P&L formula ownership or alternate profit alerts that fork CM-13 |
| **All modules → CM-15** | Events relationship (CJ-C2 diagram intent) |

---

## 13. Reports / Surfaces (summary)

| Surface | Scope | Notes |
|---------|-------|-------|
| Notification Centre | A | M17 shared centre |
| Alert detail + navigate-to-source | A | Non-posting |
| Standard alert rules catalogue | A soft / B full | BR-02 G; BR-01 A |
| Unread / attention indicator | A | Assumed/Provisional chrome |
| CM-14 Business Alerts summary | A (consumer) | Fed by CM-15 |
| Configurable multi-channel rules | B | Incl. optional Planned messaging later |
| SMS/email gateway product | Out / Planned only | Not Scope A law |
| SIEM / BPM engine product | Out | Forbidden invention |

---

## 14. Non-Goals (summary)

- Not source-module document ownership or posting  
- Not inventory / sales / finance / P&L formula ownership  
- Not CM-14 dashboard/report catalogue ownership  
- Not inventing CM-14 as alert engine  
- Not full SMS/email gateway product as Scope A law  
- Not SIEM or full workflow/BPM engine product  
- Not closing Open threshold / SoD / retention clarifications by invention  
- Not payroll / GL / bank recon  

---

## 15. Acceptance Criteria

### Scope A

1. **Shared Notification Centre** is available and surfaces the M17 attention families with **Assumed Scope A predicates** testable without closing Open thresholds: **Pending PO** only for CM-04 **Open/Partial**; **Pending GRN** only for CM-05 **Draft**; **Unsettled payments** when CM-12 **AR&gt;0** and/or **AP&gt;0** and/or **Unpaid Posted** expense; plus low stock, transfer awaiting receipt, stock discrepancy, pending approvals (**NA-002**, **NA-003**, **§8.1**). Primary-family / no double-count applies (**NA-025**).  
2. Attention items derive from **owning-module events/facts** — CM-15 does not invent parallel ledgers (**NA-004**, **NA-006**).  
3. Users can **navigate to source** documents/queues; CM-15 does **not** approve/post/receive/pay/adjust (**NA-007**, **NA-008**).  
4. Users can manage **personal read / attention state** on the shared centre without completing underlying obligations; unread is not an org-wide inbox clear (**NA-007**, §3.1).  
5. **Location / role scope** is enforced for scoped roles (**NA-009**).  
6. **CM-14 Business Alerts** consume CM-15 summaries when CM-15 is present (primary-family counts; no double-count); CM-14 does not own rules (**NA-005**, **NA-025**).  
7. Low-stock behaviour is soft under **CJ-09 Open** — labelled demo/configured thresholds only; no invented final reorder law (**NA-010**).  
8. Pending-approval and discrepancy behaviours remain honest under Open thresholds/tolerances (**NA-011**, **NA-012**).  
9. **BR-02** can maintain standard catalogue rules; **BR-01** holds org-level **A rules** authority (**NA-015**, **NA-016**).  
10. Missing sources show **Unavailable / empty labelled family** — not fake urgency (**NA-019**).  
11. No SMS/email gateway product, SIEM, or BPM-engine suite in Scope A (**NA-017**, exclusions).  
12. No alternate stock/sales/finance/P&L engine inside CM-15 (**NA-006**, **NA-023**).

**Provisional / Assumed out of hard formula invention:** exact severity vocabulary, badge chrome, and implicit vs explicit BR-01 rule publish in Scope A remain **[Assumed]** / **[Provisional]** — honesty of sources, non-posting centre, CM-14 boundary, and scoped View are hard gates.

### Scope B

13. Full **configurable alert rules** (enable/disable, thresholds, audiences) beyond fixed catalogue.  
14. Confirmed low-stock / reorder productisation after **CJ-09**.  
15. Confirmed approval-threshold linkage after **CJ-14 / CJ-20** (and related Opens).  
16. Confirmed retention after **CJ-40**.  
17. Optional Messaging (SMS/email) delivery only after PO sequences the **[Planned]** touchpoint — still not a SIEM/gateway bloat product by default.

**Testing note:** This specification does **not** claim any workflow was tested. Acceptance evidence belongs to a later Antigravity QA pass under Implementation Planned (only after Product Owner Approval).

---

## 16. Clarifications (implementation impact)

Do **not** treat Assumed rows as Open, and do **not** close any Register item in this specification.

### 16.1 Open (Register status: Open — or programme impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour |
|----|----------|----------------------|------------------------|
| **CJ-09** | Low-stock / reorder rules? | When low-stock alerts fire; reorder suggestions | Soft visibility / labelled configured or demo thresholds; no final reorder law |
| **CJ-14** | PO approval thresholds and approvers? | Pending-approval PO alerts depth | Surface pending approvals per demo/authority matrix; label thresholds Assumed — related **CJ-41** (default threshold values) still Open |
| **CJ-20** | Adjustment / count approval thresholds? | Discrepancy / adjustment approval alerts | Soft/demo thresholds labelled; no invented numeric law — related **CJ-41** still Open |
| **CJ-22** | Count frequency and variance tolerance? | Discrepancy alert sensitivity | Surface clear discrepancies from CM-08; no invented tolerance |
| **CJ-38** | Which commercial roles does CJ staff today? | Who consumes which alerts in live CJ | Follow CJ-C3 planned matrix |
| **CJ-39** | Separation-of-duties constraints? | Dual-hat when acting from alerts | SoD enforced in owning modules; prefer separation; small-store dual-hat likely — related **CJ-42** (preferred SoD mode) still Open |
| **CJ-40** | Audit retention expectations? | How long alert/read history kept | Basic attributable history; no SIEM product |
| **CJ-25** *(related)* | Discount limits and approval authority? | Discount / exception pending-approval family depth | Soft/demo limits labelled; owning module + CJ-C3 — related **CJ-41** still Open |
| **CJ-41** *(programme / CJ-C3 appendix)* | Default approval threshold values (PO, discount, adjustment, refund, expense)? | Numeric gates for pending-approval / unsettled-adjacent soft depth | Illustrative **demo only**; do not invent final CJ thresholds |
| **CJ-42** *(programme / CJ-C3 appendix)* | Preferred SoD mode for CJ go-live? | Dual-hat / self-approval behaviour when acting from alerts | Do not hard-code Strict/Standard/Relaxed as final law |
| Messaging channel sequencing | When SMS/email is required | Channel scope creep | In-app centre only for Scope A; messaging remains **[Planned]** |

### 16.2 Assumed (Register status: Assumed — or programme Assumed contracts)

| ID / topic | Question | Impact if unresolved | Safe Scope A behaviour |
|------------|----------|----------------------|------------------------|
| **CJ-18** | Transfer process (who dispatches / who receives)? | Transfer-awaiting-receipt audience | Dispatch then destination receipt narrative; role mapping Assumed |
| Scope A catalogue | Fixed M17 families enough vs Matrix Partial? | Rule studio pressure / Partial honesty | Soft **[Assumed]** fixed/standard M17 catalogue in Scope A; Matrix Partial remains narrower wording; full rules = Scope B |
| Read state | Personal read vs org inbox unread? | Unread badge / count meaning | **Shared centre** + **personal** read/unread Assumed — not org-wide clear; business-open items remain listed until source resolves |
| Primary family / predicates | Overlap Pending PO↔approvals; discrepancy↔approvals; raise predicates | Double-count / untestable AC | **NA-002** / **NA-025** / §8.1 Assumed predicates — still Assumed, not Register closures |
| Severity labels | What vocabulary? | UX only | Provisional labels; not CJ policy |
| CM-14 bridge | Before CM-15 live | Dashboard attention | Owning-module pending counts Assumed (per CM-14); after CM-15 primary-family counts |
| CM-16 hooks | Where thresholds stored? | Config ownership | CM-16 **setting storage** Assumed; CM-15 **presents** rules only |

**Additional Assumed / Provisional Scope A contracts (not Register closures):**

| Topic | Safe Scope A behaviour |
|-------|------------------------|
| Centre vs standalone app | Shared centre sufficient (**Confirmed** Blueprint) — chrome Assumed |
| Alert clear on resolve | Refresh clears when source condition gone (**Assumed**) |
| BR-01 A / BR-02 G in Scope A | Soft standard catalogue; not free-form studio (**Assumed**) |
| Unsettled payment definition | Follow CM-12 attention meaning; do not invent parallel AR aging product |

None of the above clarifications are closed by this specification.

---

## 17. Assumptions

| Item | Class |
|------|-------|
| Scope A needs M17 notification centre for listed attention families | **[Confirmed]** Blueprint / Scope Matrix / CJ-C2 |
| CM-15 owns centre + instances + rule presentation; sources own events | **[Confirmed]** |
| CM-14 summarises only; must not become alert engine | **[Confirmed]** CJ-SPEC-CM-14 |
| BR-02 rules; BR-01 A rules; all consume View; scoped View | **[Confirmed]** CJ-C3 |
| Full configurable rules = Scope B | **[Confirmed]** Scope Matrix |
| SMS/email gateway not Scope A closed product | **[Confirmed]** Planned touchpoint only |
| Low-stock threshold law Open | **[Open]** CJ-09 |
| Approval threshold laws Open | **[Open]** CJ-14 / CJ-20 / **CJ-41** (+ related) |
| SoD dual-hat / mode Open | **[Open]** CJ-39 / **CJ-42** |
| Retention Open | **[Open]** CJ-40 |
| Role staffing Open | **[Open]** CJ-38 |
| Read state (personal) / severity / soft catalogue vs Matrix Partial / primary-family predicates | **[Assumed]** / **[Provisional]** |
| No SIEM / BPM engine / alternate ledgers | **[Confirmed]** |
| Product Owner Approved — Scope A Implementation Planned (not Accepted) | **[Confirmed]** programme status |

---

## 18. Engineering Coordination (non-directive)

- Persist CM-15 **notification instances** and **rule definitions** — never a second sale, stock, expense, cash, or P&L ledger.  
- Consume CM-04 / CM-05 / CM-07 / CM-08 / CM-12 / owning-module approval states / CM-01 / CM-02 facts.  
- Feed **CM-14** attention summaries; keep rules in CM-15.  
- Enforce location/role scope on View.  
- Label Assumed thresholds, severity, and demo behaviours honestly; show Unavailable when sources missing.  
- Do not invent SMS gateway, SIEM, or BPM-engine products as Scope A law.  
- Surface Opens (CJ-09, CJ-14, CJ-20, CJ-22, CJ-25, CJ-38, CJ-39, CJ-40, **CJ-41**, **CJ-42**) and Assumeds — do not hard-code final threshold, SoD, or retention law.  
- CM-15 is **Product Owner Approved**; Antigravity may plan/implement against this specification (**Implementation Planned**; not module Accepted).

---

## 19. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-15 | **Product Owner Approved** (7 December 2026) |
| Spec Reviewer review | **Pass with notes** (re-review after Majors M1–M2 + Minors patches) |
| Ready for Product Owner Review? | **Yes** (gate passed) |
| Product Owner Approved? | **Yes** — 7 December 2026 |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CJ-SPEC-CM-01–CM-14 bodies modified? | No |
| Application code modified? | No |
| CM-15 implementation authorised? | **Yes** — Product Owner Approved; Scope A **Implementation Planned** |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-15 — Notifications & Alerts; 7 December 2026 (Product Owner Approved) |
| Modules covered | CM-15 |
| Documents referenced | Blueprint M17 / §8.1 pending activities / Business Alerts; CJ-C1 §3.1 Insight / §10 Messaging Planned; CJ-C2 CM-15 (+ events-from-all-modules; centre vs standalone); CJ-C3 CM-15 matrix + BR-01/02/03/04/05/06/07/08/09 + CJ-41/42; Scope Matrix CM-15 Partial; Clarification Register Open CJ-09/14/20/22/25/38/39/40/41/42 + Assumed CJ-18; CJ-SPEC-CM-14 (Approved boundary) /04/05/07/08/12/10/01/02 handoffs |
| Self-review result | Spec Reviewer re-review **Pass with notes** (after targeted patches for **M1–M2** + Minors m1–m8); Product Owner Approved 7 December 2026 |
| Dependencies | CM-01 location scope; CM-04 Open/Partial PO predicate; CM-05 Draft GRN predicate; CM-07 balances (low stock); CM-08 transfer/discrepancy; CM-12 unsettled (AR/AP/Unpaid Posted expense); owning-module approval states + CJ-C3; CM-02 product identity; CM-14 summary consumer (no double-count); CM-16 threshold storage Assumed; CM-13 no formula fork |
| Unresolved decisions | **Open:** CJ-09, CJ-14, CJ-20, CJ-22, CJ-25 (related), CJ-38, CJ-39, CJ-40, **CJ-41**, **CJ-42** · Messaging channel sequencing (Planned) · **Assumed:** CJ-18, Scope A soft M17 catalogue vs Matrix Partial, personal read state, primary-family predicates, severity labels, CM-14 bridge counts, CM-16 storage hooks (safe Scope A behaviours stated; **none closed**; no invented SMS gateway, SIEM, BPM engine, final threshold/SoD/retention law, or alternate ledgers) |
| Acceptance criteria | §15 — Notification Centre with testable Assumed predicates (Open/Partial PO; Draft GRN; AR/AP/Unpaid Posted); primary-family no double-count; source-owned events; navigate-to-source non-posting; personal read≠complete; scoped View; CM-14 summary handoff; soft CJ-09/threshold Opens; BR-02 G / BR-01 A; Unavailable honesty; no gateway/SIEM/BPM/ledger fork |
| Readiness status | **Product Owner Approved** (7 December 2026); Antigravity may plan/implement CM-15 (**Implementation Planned**; not Accepted) |

### Notes
- Product Owner Approved 7 December 2026 (explicit chat “Approved” after Ready for Product Owner Review / Spec Reviewer Pass with notes).  
- CM-15 implementation authorised — Scope A **Implementation Planned** (not Accepted).  
- Approved CM-01–CM-14 bodies and CJ-C\* governors were **not** amended; no Open/Assumed clarifications closed.  
- No application code.

---

*End of CJ-SPEC-CM-15 — Notifications & Alerts (Product Owner Approved — Implementation Planned; not Accepted).*
