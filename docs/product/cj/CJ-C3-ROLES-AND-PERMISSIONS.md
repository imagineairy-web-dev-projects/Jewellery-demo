# CJ-C3 — Roles & Permissions

**Product:** BOP — Back Office Portal  
**Document type:** Business authorization model  
**Audience:** Product leadership, solution architects, security designers, UX designers, delivery leads, QA  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Product Owner Approval (final targeted revision)  
**Position in suite:** Third CJ commercial successor document  

**Purpose:** Define a comprehensive, commercially reusable **role and permission model** for BOP as a configurable imitation-jewellery platform. The model must support a single retail store through multi-store operations and larger retail chains, without hard-coding Calcutta Jewellers’ staffing structure.

**This is not** a screen-permission map, RBAC implementation design, API security specification, or authentication architecture. It defines **business authority**. Technical enforcement belongs to later solution design.

---

## 1. Purpose and Scope

### 1.1 What this document owns

- Role architecture and role catalogue  
- Permission / action taxonomy  
- Module-level permission expectations (CM-01–CM-16)  
- Location and organisational access principles  
- Approval governance and threshold principles  
- Separation of duties  
- Role combinations and delegation  
- Audit and accountability for permission-sensitive actions  
- Scope A (simulated) vs Scope B (enforced) coverage  

### 1.2 Document authority by scope

| Scope | Governor for product behaviour | How CJ-C3 applies |
|-------|--------------------------------|-------------------|
| **Scope A** — Interactive CJ Prototype | [Master Prototype Blueprint](../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | Role **simulation** and demo personas; not production security |
| **Scope B** — Commercial BOP ERP | [CJ-C1](./CJ-C1-PRODUCT-DEFINITION.md) + [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | This document governs commercial authorization intent |

There is **no single global precedence hierarchy**. This document does not override the Blueprint for Scope A, and does not redefine module ownership in CJ-C2.

### 1.3 Governing references (read-only)

| Document | Used for |
|----------|----------|
| [CJ-C1](./CJ-C1-PRODUCT-DEFINITION.md) | Domain, org-model terms, transaction integrity, finance distinctions |
| [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | Module responsibilities CM-01–CM-16 |
| [Scope Matrix](./CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | Scope A vs B separation |
| [Clarification Register](./CJ-CLARIFICATION-REGISTER.md) | Open items CJ-38–CJ-40 and related |
| Master Prototype Blueprint | Scope A demo role simulation expectations only |
| Legacy C3 | Historical structure reference only — precious-jewellery assumptions discarded |

### 1.4 Out of scope for this document

- Precious-metal, HUID, hallmark, old-gold permissions  
- HR / payroll permissions  
- Unrelated CRM automation permissions  
- Full general-ledger accounting suite permissions  
- Authentication technology, password policy, SSO, encryption  
- Individual module PRDs or UI wireframes  
- CJ-specific monetary thresholds or named staff org charts  

---

## 2. Role Architecture

### 2.1 Design principles

| Principle | Meaning |
|-----------|---------|
| **Responsibility-first** | Roles exist because CM-01–CM-16 responsibilities need owners |
| **Least privilege** | A role holds only the authority its work requires |
| **Configurable combination** | Small businesses may combine roles; chains may specialise |
| **Location awareness** | Many operational roles are scoped to assigned locations |
| **Approval ≠ execution** | Creating/submitting and approving are separable permissions |
| **Auditability** | Sensitive actions remain attributable even when roles are combined |
| **Imitation-jewellery domain** | No metal-rate or hallmark authorities |
| **Reusable product** | Role set is product standard; CJ staffing is configuration |

### 2.2 Role layers

| Layer | Meaning | Examples |
|-------|---------|----------|
| **Organisation administration** | Configure the BOP organisation deployment — users, roles, numbering, tax, business policies (not underlying infrastructure/platform ops) | Organisation Administrator |
| **Organisation-level business authority** | Cross-location business ownership and policy | Organisation Owner; Operations Manager |
| **Location-scoped operational roles** | Day-to-day work at assigned store(s) / warehouse(s) | Store Manager; Inventory; Sales |
| **Cross-location specialist roles** | Function spans locations under organisation policy | Procurement; Finance; Auditor |
| **Operational responsibility** | Execute transactions | Create GRN, complete sale, dispatch transfer |
| **Approval responsibility** | Authorise sensitive or above-threshold actions | Approve PO, discount, adjustment, refund |

A single person may hold multiple layers through **role combination** (§9). Holding a role does not automatically grant every approval in that domain.

### 2.3 Evaluation of proposed roles

| Proposed candidate | Decision | Rationale |
|--------------------|----------|-----------|
| Organisation Owner / Super Admin | **Split** into Organisation Owner + Organisation Administrator | Owner = business authority; Admin = configuration/user governance. Combining “Super Admin” into Owner alone blurs SoD for config vs business. |
| Organisation Administrator | **Keep** | Needed for CM-16 without forcing Owner to do day-to-day config |
| Operations Manager | **Keep (optional for small shops)** | Needed for multi-store chains; combinable with Owner or a senior Store Manager in small ops |
| Store Manager | **Keep** | Preserves Layer 0 / Blueprint managerial persona; location-scoped |
| Inventory Manager / Executive | **Keep as Inventory Executive** | Preserves validated persona; “Manager” title optional via combination with Store Manager |
| Procurement Manager / Executive | **Keep as Procurement Executive** | Distinct buying responsibility; approval may sit with Owner/Ops/Store Manager by threshold |
| Sales Executive / Cashier | **Keep as Sales Executive** | Counter selling; cashier is the same role family unless CJ later splits cash-drawer custody |
| Finance Manager / Executive | **Keep as Finance Executive** | Owns operational finance actions; not a full accountant/GL suite |
| Auditor / Read-only Reviewer | **Keep** | Independent read/audit; no transacting |

**Not added as standalone roles (unless later justified):** dedicated Pricing Controller, dedicated Cashier, dedicated Warehouse Receiver — covered by combinations or location assignment of Inventory / Sales / Store Manager.

### 2.4 Commercial role catalogue

| ID | Role | Layer | Typical scope | Validation |
|----|------|-------|---------------|------------|
| **BR-01** | Organisation Owner | Organisation business authority | Whole organisation | **[Planned]** |
| **BR-02** | Organisation Administrator | Organisation administration | Whole organisation (config) | **[Planned]** |
| **BR-03** | Operations Manager | Organisation operations | Multi-location oversight | **[Planned]** |
| **BR-04** | Store Manager | Location managerial | Assigned store(s) (+ related stockrooms) | **[Validated]** persona |
| **BR-05** | Inventory Executive | Location / warehouse operational | Assigned warehouse(s) / store stockrooms | **[Validated]** persona |
| **BR-06** | Procurement Executive | Organisation or multi-location | Buying function | **[Planned]** |
| **BR-07** | Sales Executive | Location operational | Assigned store counter(s) | **[Planned]** |
| **BR-08** | Finance Executive | Organisation (ops finance) | Organisation; may filter by location | **[Planned]** |
| **BR-09** | Auditor / Read-only Reviewer | Independent review | Organisation (read) | **[Planned]** |

**Evidence note:** Layer 0 observed labels Inventory Executive and Store Manager. The commercial model preserves them and extends the set for Scope B. The prototype has no enforced authentication.

---

## 3. Role Definitions and Responsibilities

Primary module ownership below means **business accountability**, not exclusive UI access. Secondary roles may View / Create / Execute as defined in the matrix.

### BR-01 — Organisation Owner

**Purpose:** Hold ultimate business authority for the organisation’s commercial parameters, exceptional approvals and management oversight.

**Primary accountability:** Pricing policy authority (CM-11), profitability oversight (CM-13), governance approval of sensitive CM-16 changes.

**Typical modules:** View across all; Approve exceptional thresholds; Configure commercial policy with Admin; consume CM-13/CM-14.

**Does not require:** Day-to-day GRN entry or cashiering (may hold those via combination).

**Delegation:** May delegate operational approvals to BR-03/BR-04 within configured limits. Cannot eliminate independent audit (BR-09). Cannot anonymise own actions.

---

### BR-02 — Organisation Administrator

**Purpose:** Configure and maintain the BOP **organisation** deployment: users/roles, numbering, tax, reason codes, approval threshold *settings*, attribute schema hooks, notification rules. This is organisation administration inside BOP — not responsibility for underlying infrastructure or hosting platform operations.

**Primary accountability:** CM-16 execution; supports CM-01 structure setup; platform aspects of CM-14/CM-15 definitions.

**Typical modules:** Configure CM-16; Create/Edit locations with Owner/Ops oversight as policy requires; minimal transacting authority by default.

**Boundary:** Admin configures *policies*; Owner/Ops/Finance own *business decisions* those policies express. Admin should not be the default approver of stock write-offs or refunds.

**Delegation:** Backup administrator allowed; role/permission changes remain audited.

---

### BR-03 — Operations Manager

**Purpose:** Provide cross-store operational oversight for multi-location businesses — transfers, inventory health, store performance, and above-store approvals.

**Primary accountability:** Multi-location oversight of CM-07/CM-08/CM-10; secondary approvals where Store Manager is insufficient; heavy consumer of CM-13/CM-14/CM-15.

**When optional:** Single-store businesses may omit this role and assign its duties to BR-01 and/or BR-04.

---

### BR-04 — Store Manager  **[Validated]**

**Purpose:** Run an assigned store day to day; approve store-level sensitive actions within thresholds.

**Primary accountability:** Store oversight of sales, local inventory actions, local customers; store view of P&L; often maintains local catalogue hygiene (CM-02) under org policy.

**Approvals (typical):** Discounts above staff limit; store-level returns/refunds within threshold; store adjustments/count variances within threshold; receive transfers into the store.

**Scope:** Assigned store(s) and associated stockrooms. Cross-store operate/approve only if explicitly granted.

---

### BR-05 — Inventory Executive  **[Validated]**

**Purpose:** Receive goods, maintain stock accuracy, tag/barcode, and execute stock operations.

**Primary accountability:** Execute CM-05, CM-06, CM-07 operations, and CM-08 execution (transfer/count/adjust/damage documents).

**Approvals:** Does **not** self-approve high-risk adjustments, write-offs or material count variances when separation is enabled. May complete GRNs and transfers per policy.

**Scope:** Assigned warehouse(s) and/or store stockrooms.

---

### BR-06 — Procurement Executive

**Purpose:** Manage suppliers and purchase commitments.

**Primary accountability:** CM-03, CM-04 (create/submit POs; purchase returns).

**Approvals:** High-value POs require separate approver (BR-01/BR-03/BR-04 per policy). Does not own supplier *payment* execution (BR-08) when SoD is enabled.

**Scope:** Organisation-wide buying by default; may be limited to categories/locations by configuration later (not assumed required for v1).

---

### BR-07 — Sales Executive

**Purpose:** Sell at the counter, handle customers, initiate returns within policy.

**Primary accountability:** Execute CM-10; maintain CM-09 day-to-day; consume CM-02/CM-07/CM-11.

**Approvals:** Cannot self-approve discounts beyond limit, returns/refunds above threshold, or price overrides. Store Manager / Ops / Owner approve as configured.

**Scope:** Assigned store counter(s).

---

### BR-08 — Finance Executive

**Purpose:** Manage operational money movement and obligations — not a full GL accountant role.

**Primary accountability:** CM-12 (payment receipts oversight where needed, supplier payments, receivables/payables, **refund execution/posting**, expenses); reads cost/P&L context from CM-07/CM-13.

**Refund execution vs approval:** BR-08 may **execute** (post) a refund as a cash movement. When independent approval is required for that refund, **the same Finance Executive who executes it must not also be its independent approver**. Independent approval sits with BR-04 / BR-03 / BR-01 (or another authorised Finance user who did **not** execute that refund), per SoD mode (§8). Refunds remain cash movements and must **not** create a second reduction in revenue (CJ-C1).

**Other approvals:** Exceptional financial corrections; expenses above threshold may need Owner/Ops. BR-08 may hold refund **approval** authority for refunds executed by others (e.g. Sales or another Finance user), subject to SoD mode.

**Boundary:** Does not own inventory cost basis (CM-07) or selling-price policy (CM-11). Does not own P&L formulas (CM-13).

---

### BR-09 — Auditor / Read-only Reviewer

**Purpose:** Independent review of activity, configuration and exceptions.

**Primary accountability:** **View** audit-relevant records across authorised modules and review audit history. **Export (P) is not granted by default across all modules** — it must be **explicitly granted** where appropriate. Default commercial intent retains reporting export on **CM-13** and **CM-14** only. BR-09 remains **read-only** for operational transactions and configuration: **No** Create/Edit/Submit/Approve/Execute/Configure of operational or config masters (except possibly personal saved views — not a business master change).

**Independence:** Must not be the sole holder of a conflicting transacting role for the period under review when formal audit is required. For small businesses, external reviewer or periodic Owner review may substitute — see §8.

---

### 3.1 Module primary ownership map

| Module | Primary business owner | Typical executors | Typical approvers (sensitive) |
|--------|------------------------|-------------------|-------------------------------|
| CM-01 Organisation & Locations | BR-02 (setup) + BR-01 (authority) | BR-02 | BR-01 |
| CM-02 Product & Catalogue | BR-04 / BR-03 (policy) | BR-04, BR-05 (limited), BR-06 (view) | BR-01 (policy-level) |
| CM-03 Supplier Management | BR-06 | BR-06 | BR-01 (material terms) |
| CM-04 Procurement | BR-06 | BR-06 | BR-01 / BR-03 / BR-04 by threshold |
| CM-05 Goods Receipt | BR-05 | BR-05 | BR-04 / BR-03 (exceptions/corrections) |
| CM-06 Barcode & Tagging | BR-05 | BR-05 | BR-04 (exceptions) |
| CM-07 Inventory Management | BR-05 | BR-05, BR-04 (oversight) | BR-04 / BR-03 |
| CM-08 Stock Operations | BR-05 (execute) | BR-05, BR-04 | BR-04 / BR-03 / BR-01 by threshold |
| CM-09 Customer Management | BR-07 | BR-07, BR-04 | BR-04 (merges/overrides) |
| CM-10 Sales & Billing | BR-07 | BR-07, BR-04 | BR-04 / BR-03 / BR-01 |
| CM-11 Pricing & Discounts | BR-01 | BR-01, BR-03; BR-04 propose | BR-01 |
| CM-12 Operational Finance | BR-08 | BR-08; BR-07 captures tender | BR-01 / BR-03 / BR-04 by type; refund Appr independent of refund executor (§8) |
| CM-13 Store Performance & P&L | BR-01 / BR-03 (consumers) | View: BR-04 scoped | — (read model) |
| CM-14 Reporting & Insights | BR-01 / BR-03 | BR-02 maintains definitions | BR-01 (publish org dashboards) |
| CM-15 Notifications & Alerts | BR-02 (rules) | All consume | BR-01 (org-level rules) |
| CM-16 Admin & Configuration | BR-02 | BR-02 | BR-01 (sensitive config / role grants) |

---

## 4. Permission / Action Taxonomy

### 4.1 Module access vs action permission

| Concept | Meaning |
|---------|---------|
| **Module access** | Whether the role may open/use the module’s business area at all (e.g. can enter Sales). |
| **Action permission** | Whether the role may perform a specific business action inside that module (e.g. Approve return, Complete GRN, Configure tax). |

Module access without action rights yields **View-only** (or empty) behaviour. Action rights never apply outside granted location/organisation scope (§6).

### 4.2 Standard actions

| Code | Action | Business meaning |
|------|--------|------------------|
| **V** | View | See records, balances, documents, reports in scope |
| **C** | Create | Create a new draft/master/document |
| **E** | Edit | Change a non-final / allowed record |
| **S** | Submit | Send for approval or formal processing queue |
| **A** | Approve | Authorise a pending sensitive action / document |
| **J** | Reject | Refuse a pending approval request |
| **X** | Execute / Complete | Finalise an operational transaction (e.g. complete GRN, finalise sale, dispatch transfer) |
| **K** | Cancel | Cancel a non-completed document per rules |
| **Z** | Reverse / Correct | Perform governed reversal or correcting transaction — **not** silent overwrite |
| **P** | Export | Export lists/reports in scope |
| **G** | Configure | Change policies, thresholds, numbering, tax, roles, schemas |

### 4.3 Composite shorthand used in matrices

| Shorthand | Includes |
|-----------|----------|
| **Ops** | V + C + E + S + X + K (operational run) as applicable to the module |
| **Appr** | A + J for that module’s approval objects |
| **FinOps** | Ops limited to financial documents in CM-12 |
| **Read** | **V only** (no Export unless P is listed separately) |
| **Cfg** | G (+ related V) |
| **None** | No module access |

Exact action applicability still depends on document state (e.g. cannot Edit a completed GRN; must use Z). For BR-09, **Read** means View; **P** appears only where export is explicitly granted (default: CM-13, CM-14).

---

## 5. Module-Level Permission Matrix

Legend: cells show the **default commercial intent** for Scope B. Customers may narrow further; widening high-risk cells requires conscious configuration and audit.

| Module | BR-01 Owner | BR-02 Admin | BR-03 Ops Mgr | BR-04 Store Mgr | BR-05 Inventory | BR-06 Procurement | BR-07 Sales | BR-08 Finance | BR-09 Auditor |
|--------|-------------|-------------|-----------------|-----------------|-----------------|-------------------|-------------|---------------|---------------|
| **CM-01** Locations | V, A, G* | Ops, G | V, E* | V (assigned) | V (assigned) | V | V (assigned store) | V | V |
| **CM-02** Catalogue | V, A, G* | V, G schema | Ops | Ops (org policy) | V, E limited | V | V | V | V |
| **CM-03** Suppliers | V, A | V | V | V | V | Ops | None/V limited | V | V |
| **CM-04** Procurement | V, Appr | V | V, Appr | V, Appr* | V | Ops, S | None | V | V |
| **CM-05** GRN | V, Z* | V | V, Appr*, Z* | V, Appr*, X* | Ops, X | V | None | V | V |
| **CM-06** Barcode | V | V, G templates | V | V | Ops, X | None | V limited | None | V |
| **CM-07** Inventory | V | V | V (multi) | V (assigned) | Ops | V | V avail. | V cost read | V |
| **CM-08** Stock Ops | V, Appr, Z* | V | V, Appr, X* | Ops/Appr scoped | Ops, S, X | V | None | V | V |
| **CM-09** Customers | V | V | V | Ops | V limited | None | Ops | V | V |
| **CM-10** Sales | V, Appr, Z* | V | V, Appr | Ops, Appr scoped | V | None | Ops, S, X | V, refund assist | V |
| **CM-11** Pricing | Ops, A, G | V, G hooks | V, E propose | V, E propose* | V | V cost ctx | V sell price | V | V |
| **CM-12** Finance | V, Appr, Z* | V | V, Appr* | V, expense*, refund Appr* | None | V payables | V own tenders | FinOps, X†, Z* | V |
| **CM-13** P&L | V, P | V | V, P | V scoped, P | V limited | V limited | V limited | V, P | V, P |
| **CM-14** Reports | V, P, A publish | V, G defs | V, P | V scoped, P | V limited, P | V limited, P | V limited | V, P | V, P |
| **CM-15** Alerts | V, A rules | Ops, G | V | V scoped | V scoped | V | V scoped | V | V |
| **CM-16** Admin | V, A, G* | Ops, G | V | None/V self | None | None | None | None/V self | V (audit history) |

\* = within configured policy / threshold / location scope; not unlimited.  
† = BR-08 may **execute** refunds; must not also supply the **independent approval** for the same refund when SoD requires one (§5.1, §7, §8).

### 5.1 Interpretation notes

1. **BR-07** completes sales (X) but **Appr** for exceptional discount/return/refund sits with BR-04+ as configured.  
2. **BR-05** executes adjustments (C/S/X) but **Appr** for above-threshold adjustment/write-off is BR-04/BR-03/BR-01.  
3. **BR-06** submits POs; **Appr** above threshold is not self-approval when SoD is on.  
4. **BR-08** posts supplier payments, expenses and may **execute** refunds; does not Configure tax/numbering (BR-02) or redefine P&L (CM-13). Refund **execution** and independent refund **approval** must not be the same user for the same transaction when SoD requires approval (§8).  
5. **BR-09** may **View (V)** audit-relevant records across authorised modules. **Export (P) is not unrestricted** — default grant is **CM-13 and CM-14 only**; any other module export requires explicit grant. BR-09 has **no** operational Create/Edit/Submit/Approve/Execute/Configure.  
6. **Z (Reverse/Correct)** is always a governed action producing audit history — never silent edit of completed documents (CJ-C1 §9).

---

## 6. Location and Organisational Access Model

### 6.1 Scope dimensions

| Dimension | Meaning |
|-----------|---------|
| **Organisation** | The configured operating organisation in the deployment (CJ-C1 org-model term) |
| **Legal entity** | Reference only as configured; multi-entity **not fully defined** — do not assume cross-entity authority packs |
| **Physical location** | Warehouse, store, stockroom (CM-01) |
| **Assigned locations** | The set of locations granted to a user for Operate / Approve |
| **Organisation-wide view** | Ability to View across locations without Operate rights |

### 6.2 Access patterns

| Pattern | Who typically | View | Operate | Approve |
|---------|---------------|------|---------|---------|
| **Single-store operator** | BR-04, BR-07 at one store | That store | That store | That store (within threshold) |
| **Warehouse inventory** | BR-05 | Assigned WH + linked stores as granted | Assigned WH | Rarely; usually manager approves |
| **Multi-store manager** | BR-04 with multiple assignments | Assigned set | Assigned set | Assigned set |
| **Operations Manager** | BR-03 | Organisation (or region) | Optional | Cross-location within policy |
| **Owner / Finance / Auditor** | BR-01, BR-08, BR-09 | Organisation | Finance operate org-wide as granted | Owner/Finance per matrix |
| **Procurement** | BR-06 | Org suppliers/POs | Org POs | Not self above threshold |

### 6.3 Rules

1. A user **cannot Operate or Approve** at a location outside their assignment (unless granted organisation-wide operate — exceptional and audited).  
2. **View organisation-wide** may be granted without operate (common for Owner, Ops, Finance, Auditor).  
3. **Transfer** requires Operate (or explicit transfer permission) at source for dispatch and at destination for receive — possibly two different users.  
4. **P&L (CM-13):** Store Manager sees assigned store(s); Owner/Ops see consolidated.  
5. Multi-tenant packaging and multi-entity consolidation permissions are **not fully defined** (Clarification Register) and are out of default Scope B completeness claims.

---

## 7. Approval Matrix and Threshold Principles

### 7.1 Principle

Thresholds, reason codes and whether approval is required are **configuration** (CM-16 + owning module policy). This document defines **who may approve**, not CJ’s rupee amounts.

### 7.2 Approval objects

| Approval object | Default submitter / executor | Default approver chain (configurable order) | Notes |
|-----------------|------------------------------|---------------------------------------------|-------|
| Purchase order (above limit) | BR-06 | BR-04* → BR-03 → BR-01 | *if store-initiated buy; else Ops/Owner |
| Purchase order (within limit) | BR-06 | Auto or dual-control off | Config |
| Discount beyond normal limit | BR-07 | BR-04 → BR-03 → BR-01 | Staff may have a “normal” discount band |
| Stock adjustment (above qty/value) | BR-05 | BR-04 → BR-03 → BR-01 | Reason code mandatory |
| Stock-count variance (above tolerance) | BR-05 | BR-04 → BR-03 → BR-01 | Tolerance is config |
| Damaged stock write-off | BR-05 | BR-04 → BR-03 → BR-01 | Distinct from ordinary adjust |
| Sales return (above policy) | BR-07 | BR-04 → BR-03 → BR-01 | Inspection outcome still required |
| Refund (above limit / non-cash) | BR-07 and/or BR-08 (**execute**) | Independent approver: BR-04 → BR-03 → BR-01, or another authorised Finance user who did **not** execute this refund | Cash movement only; **≠ second revenue cut**; executor ≠ independent approver when approval required (§8) |
| Expense (above limit) | BR-08 / BR-04 | BR-03 → BR-01 | Store vs HO attribution |
| Exceptional financial correction | BR-08 | BR-01 (mandatory above soft limit) | Always audited |
| Price list / discount policy change | BR-01 / BR-03 propose | BR-01 | CM-11 |
| Role / permission grant | BR-02 | BR-01 for privileged roles | CM-16 |
| Sensitive tax / numbering / SoD policy change | BR-02 | BR-01 | CM-16 |

### 7.3 Unresolved threshold values

Numeric limits, tolerance percentages and “normal discount %” remain **Open** in the Clarification Register (e.g. CJ-14, CJ-20, CJ-25 and new CJ-41+). Prototype may use illustrative demo thresholds labelled as demo configuration.

---

## 8. Separation of Duties

### 8.1 Hard controls (commercial default when SoD mode = Strict or Standard)

| Control ID | Rule |
|------------|------|
| **SoD-01** | Creator/submitter of a high-risk stock adjustment cannot be its sole approver when approval is required. |
| **SoD-02** | PO creator cannot be the sole approver when the PO is above the approval threshold. |
| **SoD-03** | Refund **execution** and independent refund **approval** must be separable. (a) Where the original cashier/Sales Executive is involved, the approver should be independent of that cashier when the refund exceeds threshold. (b) Where **BR-08 executes** the refund, that same Finance user must **not** also provide the independent approval required for that refund. Approver chain: BR-04 / BR-03 / BR-01, or another authorised Finance user who did not execute it. |
| **SoD-03a** | Refunds are **cash movements** only and must **not** create a second reduction in revenue (sales return already affects net sales). |
| **SoD-04** | Procurement Executive should not be the sole authority to execute supplier payment above threshold (Finance executes/approves per policy). |
| **SoD-05** | Organisation Administrator should not be the only reviewer of their own privileged role grants; Owner approval required for privileged roles. |
| **SoD-06** | Auditor must not Execute/Approve operational stock or finance transactions while acting as Auditor for that review period; Auditor remains View-only (Export only where explicitly granted). |
| **SoD-07** | Completed transactions cannot be silently overwritten; corrections use Reverse/Correct (Z) with audit. |

### 8.2 SoD modes applied to refunds

| Mode | Refund behaviour |
|------|------------------|
| **Strict** | Any refund that requires approval must have an independent approver distinct from the executor (and from the original cashier where that control applies). Dual actors required whenever approval is in force. |
| **Standard** | Above-threshold / non-cash refunds require independent approval (executor ≠ approver). Below-threshold refunds may complete with a single actor per policy. |
| **Relaxed (small shop)** | Dual-hat combinations allowed (e.g. Owner+Finance+Store Manager); if the same person executes and “approves,” record as **self-approved exception** with reason codes and full audit. Still **no silent overwrite**; still **no second revenue reduction** from the refund. |

### 8.3 Small-business flexibility (general)

| Mode | Intent |
|------|--------|
| **Strict** | Enforce SoD-01–SoD-07 wherever dual actors exist |
| **Standard** | Enforce for above-threshold items; allow below-threshold single-actor complete |
| **Relaxed (small shop)** | Allow dual-hat combinations (e.g. Owner+Store Manager+Sales); still **block silent overwrite**; still **require reason codes**; still **audit** self-approved above-threshold actions as “self-approved exception” |

Relaxed mode is a **conscious configuration**, not the silent default for chains. Product should warn when Relaxed disables a control.

Unresolved: which mode CJ will run (see CJ-39 / CJ-42).

---

## 9. Role Combinations and Delegation

### 9.1 Combinations

Allowed and expected for smaller imitation-jewellery retailers:

| Combination | Typical use |
|-------------|-------------|
| Owner + Admin | Very small shop |
| Owner + Store Manager + Sales | Owner-operated counter |
| Store Manager + Inventory | Small store without warehouse team |
| Store Manager + Finance (limited) | Store-level expenses and refunds |
| Procurement + Inventory | Small multi-location or central-buying retail ops with higher purchase volume (still separate payment where possible). **Does not** imply committed wholesale/trade-pricing capabilities |

**Discouraged without Relaxed mode + audit:** Inventory + sole Approver of own write-offs; Sales + unrestricted price Configure; Admin + unaudited self-grant of Owner.

### 9.2 Delegation principles

| Topic | Principle |
|-------|-----------|
| **Temporary delegation** | Owner/Ops/Store Manager may delegate approval authority for a time window to a named deputy |
| **Substitution** | Deputy acts under own user identity — actions attributed to deputy, with “on behalf of” / delegation reference in audit |
| **Scope of delegation** | Limited to specified approval objects and thresholds; cannot exceed delegator’s own rights |
| **Revocation** | Delegator or Admin/Owner may revoke immediately; expiry automatic at window end |
| **Non-delegable** | Independent audit role; silent removal of audit logging; grant of Organisation Owner without Owner/break-glass process |
| **Accountability** | Delegation grant, use and revoke are auditable; original policy owner remains accountable for enabling Relaxed/delegation policy |

---

## 10. Audit and Accountability Requirements

### 10.1 Must be attributable (user, timestamp, before/after or action summary)

| Area | Examples |
|------|----------|
| Identity & access | Role assignments, permission grants, delegation grant/revoke |
| Approvals | Approve / Reject of PO, discount, adjustment, variance, write-off, return, refund, expense, financial correction |
| Inventory risk | Stock adjustments, count variance posts, damage write-offs, transfer dispatch/receive |
| Pricing | Selling price / discount policy changes |
| Finance | Refunds, supplier payments, expense posts, exceptional corrections |
| Configuration | Tax, numbering, thresholds, reason codes, return policies, SoD mode, attribute schema |
| Overrides | Any exceptional override of a validation or limit |

### 10.2 Rules

1. Shared demo logins are unacceptable for Scope B.  
2. Scope A may simulate a user badge/persona; must not claim production-grade auth.  
3. Audit records are append-oriented for sensitive events; suppression requires break-glass + Owner visibility (future detail).  
4. Retention period is configuration / customer policy (CJ-40 Open).

---

## 11. Scope A vs Scope B Coverage

| Capability | Scope A (Prototype) | Scope B (Commercial ERP) | Future enhancement |
|------------|---------------------|---------------------------|--------------------|
| Demo personas (Owner, Store Manager, Inventory, Sales, etc.) | **Simulate** selectable personas / labels | Real users with roles | — |
| Enforce module/action permissions | **Simulate** (hide/disable or label only) | **Required** | Fine-grained field-level ACL |
| Location-scoped operate | **Simulate** store context | **Required** | Regional hierarchies |
| Approval workflows | **Simulate** pending/approve for demo thresholds | **Required** | Multi-step graphs, mobile approve |
| SoD Strict/Standard/Relaxed | Demo narrative / simple blocks | **Required** configurable modes | Policy packs by segment |
| Delegation | Optional simple demo | **Required** principles enforced | Advanced out-of-office rules |
| Audit trail of sensitive actions | Activity history adequate for demo | **Required** attributable audit | SIEM export, legal hold |
| Authentication / SSO / MFA | **Out** / not claimed | **Required** (solution design) | Advanced IdP features |
| Multi-entity permission packs | **Out** | Not fully defined | When multi-entity is specified |
| Wholesale trade-price roles | **Out** | Not committed until approved | With wholesale capabilities |

Blueprint reminder: prototype may simulate role-based views; do not claim production security.

---

## 12. Open Clarifications

New items continue the Clarification Register numbering. **Do not change existing IDs.** Propagate into the Register when PO requests an update pass; listed here for CJ-C3 completeness.

| ID | Question | Type | Notes | Status |
|----|----------|------|-------|--------|
| CJ-38 | Which commercial roles does CJ staff today? | CJ Config | Existing | Open |
| CJ-39 | Separation-of-duties constraints / mode? | Both | Existing; maps to Strict/Standard/Relaxed | Open |
| CJ-40 | Audit retention expectations? | Core | Existing | Open |
| **CJ-41** | Default approval threshold values for PO, discount %, adjustment value/qty, refund, expense? | CJ Config | Illustrative demo only until answered | Open |
| **CJ-42** | Preferred SoD mode for CJ go-live (Strict / Standard / Relaxed)? | CJ Config | | Open |
| **CJ-43** | Is Operations Manager a distinct hired role at CJ, or covered by Owner/Store Manager? | CJ Config | | Open |
| **CJ-44** | Should Sales Executive and cash-drawer custody be split into two roles? | Both | Default: one Sales Executive role | Open — deferrable |
| **CJ-45** | Who may approve cross-store transfers and at what value? | CJ Config | | Open |
| **CJ-46** | May Store Managers edit organisation-wide catalogue and prices, or only propose? | Both | Matrix allows propose/edit under policy | Open |
| **CJ-47** | Privileged role grant: always require Owner approval? | Core | Default **Yes** in this document | Assumed — needs PO confirm |
| **CJ-48** | Is Organisation Administrator allowed any stock/finance Execute rights by default? | Core | Default **No** | Assumed — needs PO confirm |

**Defer safely:** CJ-44 until cash variance becomes a reported pain; multi-entity permission packs until multi-entity is defined.

---

## 13. Assumptions and Constraints

| Assumption | Type |
|------------|------|
| Nine business roles (BR-01–BR-09) are sufficient for imitation-jewellery retail/multi-store Scope B without wholesale-specific roles | Core product assumption |
| Threshold amounts are configuration, not product constants | Core |
| Layer 0 Inventory Executive & Store Manager personas are preserved | Validated baseline |
| Small shops will combine roles; chains will specialise | Core |
| Multi-tenant and multi-entity authorization packs are not fully defined | Per CJ-C1 |
| No metal-rate, HUID, old-gold, HR, or full-GL permissions | Constraint |
| CM-01–CM-16 identifiers unchanged | Constraint |
| Scope A simulation ≠ Scope B security | Constraint |

---

## 14. Validation Checklist

| Check | Result |
|-------|--------|
| Roles map to CM-01–CM-16 responsibilities | Pass |
| Module access vs action permission distinguished | Pass |
| All 16 modules covered in permission matrix | Pass |
| BR-09 View vs explicit Export reconciled (default P on CM-13/14 only) | Pass |
| Refund executor ≠ independent approver when SoD requires approval | Pass |
| Approvals use configurable thresholds; no invented CJ rupee limits | Pass |
| SoD defined with small-business Relaxed path | Pass |
| Location/org access model defined; multi-entity not over-claimed | Pass |
| Combinations and delegation with audit accountability | Pass |
| Audit list covers permission-sensitive actions | Pass |
| Scope A simulate vs Scope B enforce explicit | Pass |
| No precious-metal / HR / full-GL permission creep | Pass |
| Open items ID’d from CJ-41 without altering prior IDs | Pass |
| Reference documents not modified | Pass |
| No module specs or code produced | Pass |

---

## 15. Status and Recommended Next Step

| Item | Status |
|------|--------|
| CJ-C3 — Roles & Permissions | **Ready for Product Owner Approval** (final targeted revision applied) |
| CJ-C1 / CJ-C2 / Scope Matrix / Clarification Register | Not modified in this task |
| Module specifications | **Not started** — blocked on PO approval of CJ-C3 |

**Recommended next step after PO approval of CJ-C3:**  
Selective extension of workflow/rules catalogues and/or first module-depth specs for build-priority modules (typically CM-02, CM-05, CM-07, CM-08, CM-10, CM-13) — only when explicitly authorised. Optionally merge CJ-41–CJ-48 into the Clarification Register in a dedicated update pass.

---

*End of CJ-C3 — Roles & Permissions.*
