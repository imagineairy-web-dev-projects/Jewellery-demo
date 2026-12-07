# C3 — Roles & Permissions

**Product:** BOP — Back Office Portal  
**Document type:** Business authorization model  
**Audience:** Product leadership, solution architects, security designers, UX designers, delivery leads, QA  
**Role:** Product Strategist  
**Date:** 19 July 2026  
**Position in suite:** Third commercial document (C3) under the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md)  

**Purpose:** Define the complete **business authorization model** for BOP — the roles that exist because business responsibilities exist, the authority each holds, how duties are separated, and the business language of permissions. This is the permanent authorization reference from which any future RBAC implementation, UI permissions, API authorization, and security design will derive.

**This is not** a screen-permission matrix, a CRUD table, or an RBAC implementation. It defines **business authority**, not technology.

---

## Governance and Sources

**[C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md) owns business responsibilities. Roles exist only because those responsibilities exist.** Every role and every permission below traces back to a C2 module responsibility. No role is invented without business work. Nothing here contradicts [C1](./C1-PRODUCT-DEFINITION.md) or C2.

| Source | Used for |
|--------|----------|
| [C1 — Product Definition](./C1-PRODUCT-DEFINITION.md) | Governing scope, principles, operating models |
| [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md) | Business responsibilities and module ownership (M1–M13) |
| [Product Intelligence Report](../layer-0/BOP-PRODUCT-INTELLIGENCE.md) | Observed role labels and prototype facts |
| [Business Workflow Catalogue](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) | Who performs which validated workflow |
| [Business Capability Catalogue](../layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md) | Validated capability owners |
| [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) | Validated behavioural constraints |
| [Documentation Consistency Review](../layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md) | Locked canonical role names |
| [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md) | Suite structure |

**Evidence markers** (as established in C1):

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 |
| **[Planned]** | Reasonable commercial direction, not yet implemented |

**Prototype baseline:** Layer 0 records two role labels — **Inventory Executive** and **Store Manager** — **[Validated]** as named roles. The prototype has **no authentication or access enforcement** (Layer 0 Demo Limitations), so the authorization model itself is **[Planned]**; the two roles are preserved and extended here.

---

## How This Model Was Derived

1. **Reviewed every C2 module** (M1–M13) and its owned responsibilities.
2. **Identified who performs** each responsibility in a real jewellery business.
3. **Grouped responsibilities into realistic roles** — around how jewellery businesses actually operate, not around screens or CRUD.
4. **Assigned exactly one primary owner** to each module, allowing secondary contributors.
5. **Defined authority, separation of duties, and approvals** only after roles were grounded in responsibilities.

---

## 1. Authorization Philosophy

The model is governed by these business principles:

| Principle | Meaning for BOP |
|-----------|-----------------|
| **Business ownership** | Every responsibility has one accountable role. Authority follows accountability, not convenience. |
| **Least privilege** | A role holds only the authority its responsibilities require — nothing broader. |
| **Separation of duties** | Responsibilities that create risk if combined are held by different roles (see §4). |
| **Role-based authority** | People act through roles; authority attaches to the role, not the individual. |
| **Approval hierarchy** | Sensitive actions carry an approval owner distinct from the actor (see §5). |
| **Auditability** | Significant business actions are attributable and reviewable — supporting oversight of high-value goods (C1 §6 audit-friendly). |
| **Delegation** | Authority can be temporarily delegated within defined limits so the business keeps running when a role-holder is absent. |
| **Configurable authority** | Thresholds and delegations are business-configurable (C1 §6), not hard-coded — set within System Administration & Governance (M13). |

**Operating-model scaling (C1 §7):** in a **single store**, one person may hold several roles, subject to the separation-of-duties limits in §4. In **multi-branch / chain** operations, operational roles replicate per branch and central variants of management, pricing, and administration emerge. In **franchise** operations, roles are scoped to a business entity under central governance. The role *set* stays stable; its *distribution* scales. New standalone roles are added only when a genuinely new responsibility has no existing owner (§7).

---

## 2. Role Catalogue

Eight business roles cover all C2 responsibilities. Each role exists because specific C2 responsibilities require an owner.

| Role | Authority Level | Validation |
|------|-----------------|------------|
| R1 Business Owner / Proprietor | Executive | [Planned] |
| R2 Store / Branch Manager | Managerial | [Validated] |
| R3 Procurement Officer | Managerial–Operational | [Planned] |
| R4 Inventory Executive | Operational | [Validated] |
| R5 Sales Executive | Operational | [Planned] |
| R6 Accountant / Finance Officer | Support | [Planned] |
| R7 System Administrator | System | [Planned] |
| R8 Auditor / Compliance Reviewer | Support (independent) | [Planned] |

---

### R1 — Business Owner / Proprietor

**Purpose**  
Hold ultimate business authority and set the commercial parameters that govern trade — pricing and management oversight — as is typical in owner-led jewellery businesses.

**Business Responsibilities (from C2)**  
- Pricing & Metal Rate Management (M9) — sets metal rates, making charges, price lists, discount policy  
- Reporting & Insights (M11) — primary consumer and authority for management insight  
- Governance authority over System Administration & Governance (M13) — approves entity, configuration, and role changes  

**Modules Used**  
M9 (owner), M11 (owner/consumer), M13 (governance authority); read visibility across all modules.

**Authority Level**  
Executive.

**Delegation Rules**  
May delegate pricing authority (M9) to a designated manager or specialised Pricing Controller (§7) and management-report access to R2. Cannot delegate independent audit (R8). Governance approvals may be delegated within configured limits.

---

### R2 — Store / Branch Manager  **[Validated]**

**Purpose**  
Run a store/branch day to day and hold managerial oversight and approval authority over its operations. Preserves the Layer 0 **Store Manager** role.

**Business Responsibilities (from C2)**  
- Product & Catalogue Management (M4) — maintains items, categories, and the sellable catalogue for the branch  
- Managerial oversight of Inventory Management (M2), Stock Operations (M3), and Sales Management (M6)  
- Approval authority for branch-level sensitive actions (discounts, returns, stock adjustments, transfers) — see §5  

**Modules Used**  
M4 (owner); oversight of M2, M3, M6; branch view of M11.

**Authority Level**  
Managerial.

**Delegation Rules**  
May delegate day-to-day supervision to a senior R4/R5 when absent, but approval authority for sensitive actions passes upward to R1 (or central management), not downward to the actor, to preserve separation of duties.

---

### R3 — Procurement Officer

**Purpose**  
Decide and place purchases with suppliers and maintain supplier relationships, so buying is controlled and supplier records are reliable.

**Business Responsibilities (from C2)**  
- Procurement Management (M1) — purchase ordering, PO lifecycle, purchase returns to supplier  
- Supplier Management (M8) — supplier master, terms, history  

**Modules Used**  
M1 (owner), M8 (owner); references M4 (what to buy).

**Authority Level**  
Managerial–Operational.

**Delegation Rules**  
May delegate order entry to an assistant, but supplier-payment authority remains with R6 (separation, §4). High-value purchase orders require R1/management approval (§5).

---

### R4 — Inventory Executive  **[Validated]**

**Purpose**  
Bring goods into the business, keep the live stock record accurate, and give pieces physical identity. Preserves the Layer 0 **Inventory Executive** role.

**Business Responsibilities (from C2)**  
- Inventory Management (M2) — goods receipt (GRN) and live stock custody, status, valuation, movement — **[Validated]**  
- Stock Operations (M3) — executes transfers, counts, adjustments, and damage handling (approval sits with R2/R1)  
- Barcode & Tagging (M5) — tag issuance and print readiness — **[Validated]**  

**Modules Used**  
M2 (owner), M5 (owner), M3 (executor); references M4.

**Authority Level**  
Operational.

**Delegation Rules**  
Receipt and tagging may be shared among inventory staff. Executes stock adjustments but cannot approve their own adjustments or write-offs (§4).

---

### R5 — Sales Executive

**Purpose**  
Serve customers at the counter, complete jewellery sales and settlement, and maintain the customer relationship.

**Business Responsibilities (from C2)**  
- Sales Management (M6) — counter sales, billing, settlement, estimates, holds; initiates returns (approval sits with R2) — counter sale **[Validated]**  
- Customer Management (M7) — customer master, loyalty, wishlist  

**Modules Used**  
M6 (owner), M7 (owner); references M2 (availability), M4 (catalogue), M9 (prices).

**Authority Level**  
Operational.

**Delegation Rules**  
Sales may be handled by any counter staff in this role. Discounts beyond a configured threshold and sales returns require R2 approval (§5); the selling executive cannot self-approve.

---

### R6 — Accountant / Finance Officer

**Purpose**  
Maintain operational financial oversight — money owed to and by the business — and the outward feed to full accounting.

**Business Responsibilities (from C2)**  
- Accounts & Financial Oversight (M10) — receivables, payables, settlement records, operational financial reporting/integration feed  

**Modules Used**  
M10 (owner); reads M6 (settlements), M1/M2 (obligations), M7/M8 (parties).

**Authority Level**  
Support.

**Delegation Rules**  
Payment execution may be delegated within the finance function but must remain separate from procurement (R3) and from those who create customer/supplier masters (§4).

---

### R7 — System Administrator

**Purpose**  
Configure and maintain the business setup that lets BOP operate — organisational structure, configuration, tax setup, alerts, and the reporting platform — without holding transacting authority.

**Business Responsibilities (from C2)**  
- System Administration & Governance (M13) — branches/entities, configuration, tax setup, numbering (executes; major governance changes approved by R1)  
- Notifications & Alerts (M12) — configures alert rules and audiences  
- Reporting & Insights (M11) — maintains the reporting platform (report/dashboard definitions)  

**Modules Used**  
M13 (owner/executor), M12 (owner), M11 (platform maintainer).

**Authority Level**  
System.

**Delegation Rules**  
Administration may have a designated backup administrator. The administrator cannot audit their own configuration or role changes — independent review belongs to R8 (§4).

---

### R8 — Auditor / Compliance Reviewer

**Purpose**  
Provide independent review of business activity and configuration for accuracy, compliance, and accountability — a control appropriate to a high-value goods business.

**Business Responsibilities (from C2)**  
- Independent review across all modules (read and audit only); owns no transacting responsibility  

**Modules Used**  
Read/audit visibility across M1–M13; owns none.

**Authority Level**  
Support (independent).

**Delegation Rules**  
Independent by design; not delegable to any transacting or administrative role. May be an internal or external reviewer.

---

## 3. Responsibility Mapping

Every C2 module has exactly **one primary owner**. Secondary contributors and approval owners are shown but do not hold primary ownership.

| C2 Module | Primary Owner | Secondary / Contributing | Approval Owner (sensitive actions) |
|-----------|---------------|--------------------------|------------------------------------|
| M1 Procurement Management | R3 Procurement Officer | — | R1 / management (high-value POs) |
| M2 Inventory Management | R4 Inventory Executive | R2 (oversight) | R2 (exceptions) |
| M3 Stock Operations | R4 Inventory Executive (executes) | R2 (oversight) | R2 / R1 (adjustments, write-offs, transfers) |
| M4 Product & Catalogue Management | R2 Store / Branch Manager | R1 (policy) | R1 (catalogue policy) |
| M5 Barcode & Tagging | R4 Inventory Executive | — | R2 (exceptions) |
| M6 Sales Management | R5 Sales Executive | R2 (oversight) | R2 (discounts, returns) |
| M7 Customer Management | R5 Sales Executive | R2 (oversight) | R2 (merges/overrides) |
| M8 Supplier Management | R3 Procurement Officer | — | R1 (terms changes) |
| M9 Pricing & Metal Rate Management | R1 Business Owner | R2 (proposals) | R1 |
| M10 Accounts & Financial Oversight | R6 Accountant / Finance Officer | R1 (oversight) | R1 (large settlements) |
| M11 Reporting & Insights | R1 Business Owner (consumer) | R7 (platform), R2 (branch) | — |
| M12 Notifications & Alerts | R7 System Administrator | all (consume) | R1 (governance-level rules) |
| M13 System Administration & Governance | R7 System Administrator (executes) | R1 (governance authority) | R1 (config, tax, role changes) |

Independent review of all modules is held by **R8 Auditor / Compliance Reviewer** (no primary ownership by design).

---

## 4. Separation of Duties

Responsibilities that create business risk if combined are held by different roles. Reasoning is business control, not technology.

| Must not normally be combined | Roles kept separate | Business reason |
|-------------------------------|---------------------|-----------------|
| Placing purchases vs paying suppliers | R3 Procurement vs R6 Accountant | Prevents a single person both committing spend and releasing payment |
| Ordering goods vs receiving goods | R3 Procurement vs R4 Inventory Executive | Reduces collusion/error between what is ordered and what is recorded as received |
| Executing stock adjustment/write-off vs approving it | R4 Inventory Executive vs R2 Manager / R1 Owner | Prevents concealment of shrinkage or loss in high-value stock |
| Selling vs approving discounts/returns on that sale | R5 Sales Executive vs R2 Manager | Prevents self-authorised price erosion or fraudulent returns |
| Defining prices vs approving out-of-policy discounts | R1 Owner (pricing) vs R2 Manager (counter approval) | Keeps rate-setting and counter concessions under distinct control |
| Creating customer/supplier masters vs financial settlement to them | R5/R3 (masters) vs R6 Accountant | Prevents fictitious parties receiving funds |
| Administering configuration/roles vs auditing them | R7 System Administrator vs R8 Auditor | An administrator cannot independently review their own changes |

In small single-store operations where one person holds multiple roles (C1 §7), these separations are the constraints that should **not** be collapsed; the model recommends retaining at least the shaded separations (payment vs purchasing; adjustment vs approval; admin vs audit) even when other roles are combined.

---

## 5. Approval Hierarchy

Approval **ownership** only — no workflow steps, no screens. Thresholds are configurable within M13.

| Activity requiring approval | Approval Owner | Rationale |
|-----------------------------|----------------|-----------|
| Discounts beyond a configured threshold (M6) | R2 Manager; R1 above a higher threshold | Protects margin on high-value goods |
| Sales returns / credits (M6) | R2 Manager | Controls refund and return fraud |
| Stock adjustments and write-offs (M3) | R2 Manager; R1 for high value | Guards against unexplained stock loss |
| Damaged/lost stock disposition (M3) | R2 Manager; R1 for high value | Ensures loss is authorised and recorded |
| Inter-branch/high-value stock transfer (M3) | R2 (originating); central management for chains | Preserves accountability across custody change |
| Metal-rate and price/making-charge changes (M9) | R1 Owner | Rate-setting is a core commercial control |
| Purchase orders above a configured value (M1) | R1 / management | Controls purchasing commitment |
| Supplier terms changes (M8) | R1 / management | Terms affect financial exposure |
| Configuration, tax, and numbering changes (M13) | R1 approves; R7 executes | Governance change is owner-authorised, admin-executed |
| Role assignment and authority changes (M13) | R1 approves; R7 executes; R8 reviews | Three-party control over who can do what |

The **actor of a sensitive action is never its approver.** Approval authority flows upward, never to the person performing the action.

---

## 6. Permission Philosophy

Permissions are expressed as **business authorities**, not screen actions or CRUD operations. Each authority attaches to roles through their responsibilities.

| Authority | Business meaning | Typically held by |
|-----------|------------------|-------------------|
| **View** | See business information for a module or branch | All roles, scoped to their responsibilities; R8 broadly for review |
| **Operate** | Perform the day-to-day business activity a module owns | The module's primary owner role |
| **Approve** | Authorise a sensitive action performed by someone else | Managerial/Executive roles per §5 |
| **Override** | Set aside a normal business constraint within authority limits | Managerial/Executive roles, within configured limits, always attributable |
| **Configure** | Set business parameters, structure, and thresholds | R7 (executes), R1 (governance authority) |
| **Audit** | Independently review activity and configuration | R8 only |
| **Export** | Take business information out of BOP for external use | Scoped to role responsibility; sensitive exports are attributable and may require approval |

**Scope of authority** is always bounded by (a) the role's responsibilities, (b) the branch/entity the role operates in (C1 §7), and (c) configured thresholds (M13). Authorities are additive to responsibilities — a role never holds an authority for a module it has no responsibility in, except **View**/**Audit** where oversight requires it.

This philosophy deliberately avoids screen-, button-, menu-, route-, or record-level permissions; those are implementation concerns derived later from this model.

---

## 7. Future Expansion

As new modules are added to C2 (including C1 §5.3 Future candidates such as Repair/Service or Schemes), roles are extended by this rule:

1. **Start from responsibility.** Identify the new module's business responsibilities (from its future C2 entry).
2. **Assign to an existing role** whose purpose naturally covers the responsibility. Most new responsibilities extend an existing role (e.g., a Repair/Service responsibility likely extends R4 or a service-desk variant of R5).
3. **Create a new role only if** a genuinely distinct responsibility has **no** suitable existing owner and represents real, ongoing business work — never to mirror a software feature.
4. **Re-check separation of duties and approval ownership** whenever a role gains a new responsibility.
5. **Scale by operating model**, not by inventing roles: replicate operational roles per branch and introduce central variants (e.g., central pricing, central administration) as chains and franchises require (C1 §7). A specialised **Pricing Controller** may be split from R1 in larger operations if pricing volume justifies a dedicated owner.

**Roles always derive from business responsibilities, never from screens, APIs, or database features.**

---

## 8. Validation Checklist

| Check | Result |
|-------|--------|
| Every role has a genuine business purpose | Pass — each of R1–R8 owns real, ongoing work |
| Every responsibility belongs to a role | Pass — all M1–M13 responsibilities are assigned (§3) |
| Every C2 module has a business owner | Pass — one primary owner per module (§3) |
| No duplicate responsibilities | Pass — single primary ownership; secondaries are contributory only |
| No role exists without work | Pass — including R8, whose work is independent review |
| Separation of duties is clear | Pass — §4 defines incompatible combinations with reasoning |
| Roles derive from business architecture | Pass — every role traces to C2 responsibilities |
| Nothing contradicts C1 or C2 | Pass — scope, operating models, and module ownership are consistent |
| No screens / CRUD / RBAC / API / technical security defined | Pass — business authority only; implementation deferred |
| Validated roles preserved | Pass — Store Manager (R2) and Inventory Executive (R4) retained and extended |

---

## 9. Status and Next Step

| Item | Status |
|------|--------|
| C3 — Roles & Permissions | Created — ready for review |
| C4 — Product Roadmap | Not started |
| PRD (C5) | Not started |

Per the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md), future RBAC implementation, UI permissions, API authorization, and security design derive from this model. Layer 0, C1, and C2 were not modified.

---

*End of C3 — Roles & Permissions.*
