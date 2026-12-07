# CJ-SPEC-CM-01 — Organisation & Locations

**Product:** BOP — Back Office Portal  
**Document type:** Module product specification  
**Module:** CM-01 — Organisation & Locations  
**Audience:** Product Owner, UX, Engineering (Antigravity), QA  
**Role:** Product Strategist  
**Date:** 5 December 2026  
**Status:** Product Owner Approved (5 December 2026)  
**Revision note:** Product Owner Approved 5 December 2026 (explicit “Approved” after Ready for Product Owner Review; Spec Reviewer Pass with notes; targeted clarifications applied: location structural integrity — type/parent locked after stock or completed transactions, Scope A safe restriction with message; seeded names explicitly fictional demo data, structure authorised for Scope A). Prior Spec Reviewer Minors remain. Does not invent multi-entity or multi-tenant behaviour.

**Purpose:** Define the organisation identity and physical-location master so stock, sales, transfers and store performance can be attributed to the correct place — under one customer, one legal entity and one organisation, with many locations — without hard-coding one shop layout and without collapsing tenant, legal entity, organisation and location into a single concept.

**This is not** technical design (no APIs, database schemas, frameworks or UI wireframes).

---

## Governance and Evidence

| Source | Authority |
|--------|-----------|
| [Master Prototype Blueprint](../../blueprint/MASTER-PROTYPE-BLUEPRINT.md) | **Scope A** (§5 hierarchy; §5.2 / §9.1 seed names; Scenario C needs locations) |
| [CJ-C1](../CJ-C1-PRODUCT-DEFINITION.md) | **Scope B** org terms (§11); config vs core (§3.2); transaction integrity (§9) |
| [CJ-C2](../CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) | CM-01 module definition |
| [CJ-C3](../CJ-C3-ROLES-AND-PERMISSIONS.md) | BR-01/BR-02 ownership; CM-01 permission row; location assignment rules |
| [Scope Matrix](../CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) | CM-01 Required A/B; Scenario C uses CM-08, CM-07, CM-01 |
| [Clarification Register](../CJ-CLARIFICATION-REGISTER.md) | §2 Organisation and Locations (CJ-01–04b); CJ-32 |
| [CJ-C3 open items](../CJ-C3-ROLES-AND-PERMISSIONS.md) | CJ-45, CJ-48 (permissions-related; not closed here) |
| [Dependency report CM-01→CM-05](../CJ-CROSS-MODULE-DEPENDENCY-CM01-CM05.md) | CM-01 owns org / stores / warehouses / stock locations |
| [CJ-SPEC-CM-05](./CJ-SPEC-CM-05-GOODS-RECEIPT.md) | Consumes receiving location (GRV-004); does not own locations |

| Marker | Meaning |
|--------|---------|
| **[Confirmed]** | Required by Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / approved adjacent specs |
| **[Provisional]** | Demo assumption — not final CJ policy |
| **[Scope B]** | Commercial depth beyond prototype minimum |
| **[Open]** | Unresolved — **do not invent** CJ policy |

---

## 1. Module Purpose

CM-01 defines **where the business operates and holds or sells stock**: the organisation profile for the deployment, an optional single legal-entity reference, and the physical location master (central warehouse, retail stores, stockrooms and sales locations) with hierarchy and Active/Inactive lifecycle.

It answers: *Which organisation is this deployment for, which legal entity (if referenced) trades under it, and which physical places may hold, receive, transfer or sell stock?*

**Operational problems it solves**

1. Ambiguous “where” for receipts, transfers, sales and store P&L.  
2. Screen-local or invented location lists that diverge from a shared master.  
3. Software that only fits one shop layout instead of a configurable multi-location model.  
4. Collapsing customer/tenant, legal entity, organisation and physical location into one fuzzy concept.  
5. Assuming multi-entity or multi-tenant behaviour that is not yet defined.

---

## 2. Business Objectives

1. Provide the **shared location master** consumed by CM-05 (receiving location), CM-07 (balances by location), CM-08 (transfer source/destination), and later CM-10 / CM-13.  
2. Support Blueprint **multi-store** demonstration: one organisation, one central warehouse, multiple retail stores and stock locations (**Scenario C** depends on CM-08 + CM-07 + CM-01).  
3. Keep **one customer, one legal entity, one organisation, many locations** for Scope A (**CJ-04b Assumed**); do not design as if multi-entity or multi-tenant is complete.  
4. Allow suppliers to deliver to **warehouse or store** as valid receiving location types (**CJ-03 Assumed**).  
5. Separate **organisation identity** from **physical locations**, and keep legal-entity reference optional and single while multi-entity remains undefined.  
6. Exclude inventory quantities, user/role administration and precious-metal / franchise platforms from this module’s ownership.

---

## 3. Scope and Exclusions

### 3.1 In scope — Scope A **[Confirmed]**

- Organisation profile (operating identity for the deployment)  
- Optional **single** legal-entity reference (name / code display) — not multi-company accounting  
- Physical location master:  
  - Central warehouse  
  - Retail stores  
  - Stockrooms / store stock locations  
  - Sales locations (where selling is attributed)  
- Location hierarchy links — Organisation → (Warehouse | Store) as **siblings** → optional stockroom/sales under them (CJ-C2); Blueprint §5.1 arrow chain is a **level listing**, not Store-under-Warehouse nesting  
- Location lifecycle: **Active** / **Inactive**  
- Location directory / register (list, search, filter by type and status)  
- Location details / view  
- Create and update location attributes needed for operations and reporting  
- Activate / Deactivate location  
- Seed / consume Blueprint §5.2 / §9.1 demo location set as the valid shared master until management UI is fully implemented (see **§8 Interim support for CM-05**)  
- One shared location master — **no screen-local location lists**  
- Store / location operating attributes needed for reporting (e.g. name, code, type, status, parent)  

### 3.2 In scope — Scope B **[Scope B]**

- Full configurable location-model depth (codes, types, hierarchy depth) beyond demo seed  
- Richer organisation profile and operating attributes  
- Governed approval gates for sensitive structure changes where policy requires (**CJ-C3** A / G*)  
- Location model settings coordination with CM-16 (type rules, numbering) without CM-16 owning day-to-day location masters  
- Multi-entity / multi-tenant / franchise packaging **only if later defined and approved** — not assumed in this draft  

### 3.3 Exclusions **[Confirmed]**

| Excluded | Owner / note |
|----------|--------------|
| Inventory balances, cost basis, movement history | **CM-07** |
| Stock transfers, counts, adjustments as process documents | **CM-08** |
| Goods receipt documents / receiving execution | **CM-05** (consumes location only) |
| Purchase Orders | **CM-04** (may optionally note expected location; does not own locations) |
| Sales / selling execution | **CM-10** |
| Store P&L calculations | **CM-13** (attributes performance to CM-01 locations) |
| Users, roles, SoD mode, tax, document numbering | **CM-16** / CJ-C3 |
| Multi-company accounting / inter-company consolidation | Out — **CJ-01 / CJ-04** not closed as In |
| Multi-tenant product packaging | Out until **CJ-04a** closed |
| Franchise / multi-entity governance | Out — **CJ-04** default Out for CJ |
| HO expense allocation method | **CM-13** / **CJ-32** — CM-01 may identify locations; does not invent allocation |
| Precious-metal, rate, HUID, bullion, manufacturing location models | Out of domain |

---

## 4. Ownership and Shared Data

### 4.1 Records owned by CM-01

| Record | Description |
|--------|-------------|
| **Organisation profile** | Operating identity for the deployment (name, status, optional settings umbrella) |
| **Legal-entity reference (optional, single)** | Display / reference fields for the one configured legal entity — not a multi-entity ledger |
| **Physical location** | Warehouse, store, stockroom or sales location master row |
| **Location hierarchy link** | Parent/child relationships within the organisation’s location tree |

### 4.2 Consumes (does not own)

| Data | Owner |
|------|-------|
| Location model settings / type rules / numbering hooks | **CM-16** |
| User ↔ location assignment grants | **CM-16** / CJ-C3 access model (CM-01 defines locations that can be assigned) |
| Inventory on-hand by location | **CM-07** |
| Transfer documents | **CM-08** |
| GRN receiving location selection | **CM-05** (consumer) |

### 4.3 Ownership boundaries with dependent modules **[Confirmed]**

| Concern | Owner | Consumer behaviour |
|---------|-------|--------------------|
| Location master existence, type, hierarchy, Active/Inactive | **CM-01** | All modules resolve locations from this master only |
| Receiving location on GRN (GRV-004) | Selected from **CM-01**; document owned by **CM-05** | CM-05 must not invent locations |
| Stock balance SKU × location × status | **CM-07** | CM-01 does not store quantities |
| Transfer source / destination | Selected from **CM-01**; document owned by **CM-08** | CM-08 must not invent locations |
| Selling / P&L store attribution | Location identity from **CM-01**; process/P&L owned by **CM-10** / **CM-13** | |

**Non-duplication rule:** One shared organisation/location master for the deployment. Screen-local location arrays, GRN-only location lists, or transfer-only location lists are forbidden.

### 4.4 Config vs core (CJ-C1 §3.2) **[Confirmed]**

| Aspect | Classification |
|--------|----------------|
| Location / organisation **model** (types, hierarchy capability, Active lifecycle) | **[Core]** — product provides the model |
| Actual names, codes, number of stores, hierarchy depth for a customer | **[CJ Config]** / customer configuration |
| Demo seed **structure** (1 WH + 4 stores; shared master) | **[Confirmed]** authorised for Scope A prototype |
| Demo seed **names** (Central Warehouse; Park Street Store; …) | **[Provisional]** fictional demonstration data — not verified CJ branches; must remain configurable |

---

## 5. Submodules and Capabilities

| Submodule | Scope | Capabilities |
|-----------|-------|--------------|
| **Organisation profile** | A basic / B richer | View/maintain organisation identity; optional single legal-entity reference |
| **Location Register** | A | List, search, filter by type/status; open details |
| **Location maintenance** | A | Create location; Update descriptive attributes; type/parent only when unlocked (**LOC-024**); Activate/Deactivate |
| **Activate / Deactivate** | A | Lifecycle control; Inactive locations blocked for new operational selection where rules require |
| **Hierarchy view** | A | Organisation → (Warehouse \| Store) siblings → optional stock/sales under them |
| **Seed / shared master consumption** | A interim | Blueprint/CJ-02 seeded set as valid master until full management UI (see §8) |
| **Location model configuration hooks** | B | Deeper type rules with CM-16; not day-to-day master entry |

---

## 6. Workflows

### WF-CM01-01 Maintain organisation profile

```
Preconditions: User authorised (typically BR-01 / BR-02 per CJ-C3)
→ Open Organisation profile
→ View / edit operating identity fields
→ Optionally maintain single legal-entity reference (name/code)
→ Save
→ No inventory impact; no multi-entity ledger created
```

Scope A may present a largely seeded organisation profile with limited edit surface **[Provisional]** while still treating the record as the sole organisation for the deployment. Full CJ-C1 §9 map: **§11.3**.

### WF-CM01-02 Create location

```
Preconditions: Organisation exists; user authorised (BR-02 Ops/G primary; BR-01 A/G* as policy)
→ Start Create Location
→ Enter name, code, location type (Warehouse / Store / Stockroom / Sales location)
→ Select parent: Warehouse/Store → **Organisation** (Scope A); optional stockroom/sales → owning WH or Store; **no Store-under-Warehouse**
→ Set status Active (default) or create Inactive if needed
→ Save → location available in shared master for consumers (Scope A: no enforced Approve gate — §7)
```

### WF-CM01-03 Update location

```
Open Active or Inactive location
→ Allowed without structural change (LOC-023): edit location name, code (if uniqueness
   still satisfied) and basic descriptive attributes — underlying location identity unchanged
→ Structural fields (location type, parent):
   - If the location has NO stock balances AND NO completed business transactions
     referencing it → may change type/parent subject to LOCV-003 / LOCV-009
     (Draft/in-progress documents alone do not lock type/parent)
   - If the location HAS stock balances (CM-07) OR completed transactions
     (completed GRNs, transfers, sales, inventory movements) → BLOCK change of
     type and parent; show clear explanatory message (Scope A safe restriction —
     no complex migration wizard required)
→ If a structural change is still necessary commercially:
   use a controlled migration [Scope B] OR create a new location and move stock via
   CM-08 stock transfer — do not silently rewrite history
→ Save (non-structural edits) OR reject structural edit with message
→ Historical GRNs, transfers, sales and inventory movements retain original location
   references; no silent rewrite of historical records or reporting keys
```

### WF-CM01-04 Activate / Deactivate location

```
Open location → Activate or Deactivate
→ Deactivate: location remains in master for history; blocked for new operational picks where rules require Active
→ Activate: restores eligibility for new receipts / transfers / sales attribution per consumer rules
→ Inventory quantities (if any) are owned by CM-07 — deactivation does not silently delete stock
```

Satisfies CJ-C1 §9 for the significant transaction (see **§11**).

### WF-CM01-05 View register, hierarchy and details

```
Open Location Register → Filter by type/status/name → Open details
→ View hierarchy position, status, attributes
→ Organisation-wide view for BR-01/BR-02/BR-03; assigned-location view for BR-04/BR-05/BR-07 per CJ-C3
```

### WF-CM01-06 Interim consume seeded master (Scope A until management UI)

```
Deployment uses Blueprint/CJ-02 seeded organisation + locations as the CM-01 master
→ CM-05 / CM-07 / CM-08 / other consumers resolve locations only from that shared master
→ No module invents alternate location lists
→ When management UI/workflows are implemented, they maintain the same master — not a second store
```

---

## 7. Roles and Permissions (CJ-C3)

Aligned to the approved CJ-C3 matrix for **CM-01**:  
`BR-01: V, A, G*` · `BR-02: Ops, G` · `BR-03: V, E*` · `BR-04: V assigned` · `BR-05: V assigned` · `BR-06: V` · `BR-07: V assigned store` · `BR-08: V` · `BR-09: V`

**No approval rights invented beyond CJ-C3.** `\*` = within configured policy / threshold / location scope.

| Role | CM-01 authority (per CJ-C3) |
|------|-----------------------------|
| **BR-01 Organisation Owner** | View; Approve\* sensitive structure changes; Configure\* organisation-level location policy |
| **BR-02 Organisation Administrator** | **Ops + Configure** — primary create/edit locations and organisation setup support |
| **BR-03 Operations Manager** | View; Edit\* within policy (cross-location oversight, not unlimited Configure) |
| **BR-04 Store Manager** | View assigned store(s) / related stockrooms |
| **BR-05 Inventory Executive** | View assigned warehouse(s) / store stockrooms |
| **BR-06 Procurement Executive** | View (organisation-wide location visibility for buying context) |
| **BR-07 Sales Executive** | View assigned store |
| **BR-08 Finance Executive** | View |
| **BR-09 Auditor** | View |

**Primary ownership (CJ-C3 module ownership table):** BR-02 setup + BR-01 authority; BR-02 executes day-to-day location Ops/G; BR-01 holds business authority / Approvals for sensitive changes.

**Approve\* — Scope A [Confirmed]**

- Scope A prototype has **no enforced Approve gate** for organisation/location structure changes (create, update, activate/deactivate).  
- **BR-01** Approve\* / Configure\* authority remains **documented** for commercial Standard-like oversight (CJ-C3).  
- Scope A may **simulate** Standard-like oversight in narrative/demo only — simulation is **not** a required approval workflow.  
- Optional non-enforced simulation events (demo narrative only): e.g. Deactivate Central Warehouse; add a Store. These do **not** require an approval step to complete in the prototype.  
- Enforced Approve gates for sensitive structure changes remain **[Scope B]** / policy (see §3.2).

**Location assignment principles (CJ-C3 §6) — applied, not redefined**

1. Users **Operate/Approve** only at assigned locations unless organisation-wide operate is explicitly granted and audited.  
2. **View organisation-wide** may be granted without operate (Owner, Ops, Finance, Auditor).  
3. CM-01 defines the locations that can be assigned; assignment grants themselves are administered with **CM-16** / role config.  
4. **CJ-48 Assumed:** Organisation Administrator has **no** default stock/finance Execute rights — CM-01 Ops/G does not imply GRN Complete or transfer Execute.

Scope A may simulate personas. Do not claim production RBAC in the prototype.

---

## 8. Interim Support for CM-05 (Shared Seeded Master)

### 8.1 Purpose

CM-05 (Goods Receipt) requires a valid receiving location (**GRV-004**) before Complete. Full CM-01 management UI and workflows may lag CM-05 delivery. This section defines the **authorised interim** so CM-05 can proceed without inventing locations and without creating a second location store.

### 8.2 Authorised Scope A seed set **[Confirmed]** (Blueprint §5.2 / §9.1; CJ-02 Assumed)

| Element | Seed content |
|---------|--------------|
| Organisation | **One** organisation (demo CJ operating organisation) |
| Legal entity | **One** legal-entity assumption (reference only; not multi-company) |
| Central warehouse | **Central Warehouse** |
| Retail stores | **Park Street Store**; **Salt Lake Store**; **Gariahat Store**; **New Town Store** |
| Stock / sales locations | See **§8.2.1** — WH/Store may be endpoints without mandatory separate stockroom rows |

**Demonstration data vs product structure [Confirmed]**

1. The **seeded location structure** (one organisation; one central warehouse; the four retail stores; shared-master rules; sibling hierarchy) is **authorised for the Scope A prototype**.  
2. Names such as **Central Warehouse**, **Park Street Store**, **Salt Lake Store**, **Gariahat Store** and **New Town Store** are **fictional demonstration data**.  
3. These names are **not verified actual CJ branches** and **must remain configurable** (customer/config — not hard-coded commercial law for Scope B).  
4. The approved **location hierarchy**, **ownership** and **shared-master** rules in this specification are unchanged by the fictional naming.

#### 8.2.1 Scope A stock / sales seed endpoints **[Confirmed]** (policy for demo)

1. **Warehouse** and **Store** records may themselves be stock-holding **receiving / transfer endpoints** without **mandatory** separate stockroom rows for the Scope A demo.  
2. **Scenario C** transfer ends are **WH ↔ Store** (Central Warehouse ↔ a retail Store) — not stockroom-to-stockroom as a required model.  
3. Optional **named stockrooms** under WH or Store are **[Provisional]** if seeded for richer demo visibility; they are not required for Scenario C or GRN receiving.  
4. **Sales location** may **equal the Store** for Scope A **[Provisional]** (no mandatory separate sales-location row under each store).

### 8.3 Interim rules **[Confirmed]**

1. The Blueprint/CJ-02 seeded demo locations **may be consumed as the valid CM-01 location master** for Scope A until CM-01 management UI/workflows are implemented.  
2. There must be **one shared master** — the same location identities used by CM-05, CM-07, CM-08 and any other consumer.  
3. **CM-05 must not invent locations** (no GRN-local location lists, free-text-only destinations treated as masters, or alternate seeds).  
4. Receiving location types valid for supplier delivery include **warehouse and store** (**CJ-03 Assumed**).  
5. When CM-01 management UI arrives, it maintains **this same master** (create/update/activate/deactivate), rather than replacing it with a parallel list.  
6. Inactive locations (once lifecycle is enforced) must not be offered for **new** GRN receiving selection; historical GRNs retain their location reference.

### 8.4 What interim does **not** authorise

- Multi-entity or multi-tenant masters  
- Per-screen location dictionaries  
- Treating fictional seed **names** as verified CJ branches or permanent commercial law for Scope B  
- Changing the authorised Scope A **structure** / shared-master rules by renaming alone  
- CM-05 ownership of the location master  

---

## 9. Organisation Model and Location Types

### 9.1 Distinct terms (CJ-C1 §11) **[Confirmed]**

| Term | Meaning in CM-01 |
|------|------------------|
| **Customer / tenant** | The business adopting BOP (CJ as validation customer). Multi-tenant packaging **not fully defined** (**CJ-04a Open**). |
| **Legal entity** | Legal company under which trade is recognised. Scope A: **one** optional reference (**CJ-01 Assumed**). |
| **Organisation** | Configured operating structure inside BOP for the deployment (identity, reporting umbrella). Scope A: **one**. |
| **Physical location** | Warehouse, store, stockroom or sales location where stock is held or sold. Scope A: **many**. |

Do **not** collapse these four concepts. Do **not** assume multi-entity or multi-tenant behaviour is complete (**CJ-04 / CJ-04a Open**; **CJ-04b Assumed** mapping: one customer, one legal entity, one organisation, many locations).

### 9.2 Hierarchy (CJ-C2 parentage; Blueprint §5.1 level listing) **[Confirmed]**

**Scope A parentage (CJ-C2):** Organisation → (**Warehouse** | **Store**) as **siblings** under the Organisation → optional stockroom / sales location under a Warehouse or Store.

```
Organisation
 ├── Central Warehouse
 │    └── [optional] Stockroom(s)     [Provisional if seeded]
 ├── Park Street Store
 │    └── [optional] Stockroom / Sales location(s)  [Provisional; sales may = Store]
 ├── Salt Lake Store
 ├── Gariahat Store
 └── New Town Store
```

**Blueprint §5.1 note:** The Blueprint arrow chain  
`Organisation → Central Warehouse → Retail Stores → Store Stockrooms / Sales Locations`  
is a **level listing** of location classes in the organisational model — **not** a requirement that Retail Stores nest under the Central Warehouse.

Notes:

- Warehouse and Store **parent = Organisation** for Scope A (**LOC-019** / **LOCV-009**).  
- **No Store-under-Warehouse** unless a later topology is explicitly approved.  
- Each store may have one or more stock locations **optionally**; WH/Store may be endpoints without them (§8.2.1).  
- Exact depth and coding remain **[CJ Config]**; the model capability is **[Core]**.  
- Alternative commercial topologies (e.g. multiple warehouses, deeper nesting) are **[Scope B]** configuration — not mandatory for Scope A beyond the demo seed.

### 9.3 Location types **[Confirmed]**

| Type | Business meaning | Typical use |
|------|------------------|-------------|
| **Warehouse** | Central or regional stock-holding site | Receiving (CJ-03), transfers out, storage |
| **Store** | Retail branch | Receiving (CJ-03), selling attribution, store P&L |
| **Stockroom** | Optional sub-location under Store or Warehouse holding stock | Inventory by location; transfer endpoints as configured — **not mandatory** for Scope A demo (§8.2.1) |
| **Sales location** | Counter / selling point attribution | Sales context; may sit under a store — or **equal the Store** for Scope A **[Provisional]** |

Scope A may treat **sales location = Store** in the seed **[Provisional]** provided hierarchy siblings and shared-master rules remain intact.

### 9.4 Supplier delivery locations **[Confirmed]** via CJ-03 Assumed

Suppliers may deliver to **store or warehouse**. Both are valid **receiving location types** for CM-05. CM-01 must expose Active warehouse and Active store (and eligible stock locations if used as receive-to points) in the shared master for GRN selection.

---

## 10. Status Lifecycle and Transitions

Keep statuses minimal for locations:

```
Active ↔ Inactive
```

| Status | Meaning | New operational selection (GRN / transfer / sale attribution) |
|--------|---------|---------------------------------------------------------------|
| **Active** | In use for operations | Eligible (subject to consumer rules and user assignment) |
| **Inactive** | Retained for history; not for new picks | Blocked for **new** selection; existing documents keep reference |

**Organisation** lifecycle for Scope A: treat as Active for the single demo organisation **[Provisional]**; do not invent multi-organisation switching.

Deactivation does **not**:

- Delete historical GRNs, transfers or sales that referenced the location  
- Instruct CM-07 to wipe balances without a governed stock process (CM-08 / policy)  
- Create a second “archive-only” master outside CM-01  

---

## 11. Significant Transactions — CJ-C1 §9

### 11.1 Create / Update Location

Transaction documented: **Create / Update Location**. Elements map 1:1 to [CJ-C1 §9](../CJ-C1-PRODUCT-DEFINITION.md).

| Element | Definition for Create / Update Location |
|---------|------------------------------------------|
| **1. Transaction name** | Create / Update Location |
| **2. Owning module** | **CM-01** — Organisation & Locations |
| **3. Business purpose** | Establish or amend a physical place in the shared location master so stock, receipts, transfers and sales can be attributed correctly |
| **4. Preconditions** | Organisation exists for the deployment; user authorised; parent location valid when hierarchy requires a parent; code/name uniqueness rules satisfied within organisation |
| **5. Permissions** | **BR-02** Ops / Configure; **BR-01** Approve\* / Configure\* documented for sensitive changes; **BR-03** Edit\* within policy. Scope A: **no enforced Approve gate** (§7) |
| **6. Validations** | Business checks in **§14** (LOCV-001–LOCV-010): required name/type; valid parent (WH/Store → Organisation); code uniqueness; structural lock when used (**LOCV-010**); no collapse of org vs location; no second master; Active/Inactive coherent |
| **7. State transitions** | New location created as **Active** (default) or **Inactive**; Update retains status unless a separate Activate/Deactivate is performed; type/parent unchanged when structurally locked |
| **8. Affected records** | Location master (name/descriptive attributes; type/parent only when unlocked); hierarchy link; organisation profile unchanged unless editing org fields in WF-CM01-01; **historical** GRN/transfer/sale/movement location references **unchanged** |
| **9. Inventory impact** | **None** — CM-01 never posts stock quantities; structural corrections that require stock movement use **CM-08**, not silent rewrite |
| **10. Financial impact** | **None** directly — enables later P&L attribution; does not post sales, expenses or payables |
| **11. Audit requirements** | Who created/updated and when; before/after material attribute changes attributable; blocked structural attempts may be logged **[Provisional]** |
| **12. Reversal / correction rules** | Correct descriptive fields via further Update; status via Activate/Deactivate; do not silently delete locations that have transactional history; **no** silent rewrite of historical location references; structural relocation = new location + **CM-08** transfer (or governed migration **[Scope B]**) |

### 11.2 Activate / Deactivate Location

Transaction documented: **Activate / Deactivate Location**.

| Element | Definition for Activate / Deactivate Location |
|---------|-----------------------------------------------|
| **1. Transaction name** | Activate / Deactivate Location |
| **2. Owning module** | **CM-01** — Organisation & Locations |
| **3. Business purpose** | Control whether a location remains eligible for new operational selection while preserving history |
| **4. Preconditions** | Location exists; user authorised; deactivation policy checks (e.g. warn if open operational drafts reference it) **[Provisional]** soft warnings only for Scope A |
| **5. Permissions** | **BR-02** Ops / Configure; **BR-01** Approve\* / Configure\* documented when policy treats status change as sensitive; **BR-03** Edit\* within policy. Scope A: **no enforced Approve gate** (§7); optional simulated Deactivate Central Warehouse event is non-enforced |
| **6. Validations** | Location exists; target status differs from current; organisation remains the single operating org — status change must not invent a second organisation |
| **7. State transitions** | **Active → Inactive** or **Inactive → Active** only |
| **8. Affected records** | Location status; consumers’ eligible-pick lists; historical documents unchanged |
| **9. Inventory impact** | **None** from the status change itself; any stock still held remains a **CM-07** concern and must not be silently discarded |
| **10. Financial impact** | **None** directly |
| **11. Audit requirements** | Who changed status and when; reason recommended for Deactivate **[Provisional]** |
| **12. Reversal / correction rules** | Re-Activate if deactivated in error; do not hard-delete; do not silently edit Completed GRNs/transfers that used the location |

### 11.3 Maintain Organisation Profile

Transaction documented: **Maintain Organisation Profile** (WF-CM01-01). Elements map 1:1 to [CJ-C1 §9](../CJ-C1-PRODUCT-DEFINITION.md).

For Scope A this is primarily **config / seed** maintenance of the single deployment organisation — **audit minimum**, **not stock-affecting**.

| Element | Definition for Maintain Organisation Profile |
|---------|-----------------------------------------------|
| **1. Transaction name** | Maintain Organisation Profile |
| **2. Owning module** | **CM-01** — Organisation & Locations |
| **3. Business purpose** | Keep the single operating organisation identity (and optional single legal-entity reference) accurate for the deployment |
| **4. Preconditions** | Exactly one organisation for Scope A; user authorised (typically BR-01 / BR-02) |
| **5. Permissions** | **BR-01** View / Configure\*; **BR-02** Ops / Configure for setup support. Scope A: **no enforced Approve gate** for profile edits (§7) |
| **6. Validations** | Organisation name required; cannot create a second organisation (LOCV-005); legal-entity reference remains single while CJ-01/CJ-04 one-entity assumption holds (LOCV-006) |
| **7. State transitions** | Profile fields updated in place; Scope A organisation remains Active **[Provisional]** — no multi-organisation switch |
| **8. Affected records** | Organisation profile; optional legal-entity reference fields only |
| **9. Inventory impact** | **None** |
| **10. Financial impact** | **None** directly |
| **11. Audit requirements** | **Minimum:** who changed material identity fields and when (config/seed change trail) |
| **12. Reversal / correction rules** | Correct via further profile update; do not invent a second organisation or multi-entity ledger to “undo” |

---

## 12. Data Requirements

### 12.1 Organisation profile

| Field | Required | Notes |
|-------|----------|-------|
| Organisation name | Yes | Operating identity |
| Organisation status | Yes | Active for Scope A demo |
| Legal-entity reference name/code | Optional | Single entity only (**CJ-01**) |
| Notes | No | |

### 12.2 Physical location

| Field | Required | Notes |
|-------|----------|-------|
| Location code | Yes when codes are used | **Unique within organisation when code provided** — **[Confirmed]** for Scope A (LOCV-004) |
| Location name | Yes | e.g. Park Street Store (full Blueprint §5.2 names) |
| Location type | Yes | Warehouse / Store / Stockroom / Sales location |
| Parent location | Conditional | **Warehouse** and **Store**: parent = **Organisation** (Scope A). Stockroom/sales: parent = owning WH or Store when modelled. **No Store-under-Warehouse** unless later approved topology |
| Status | Yes | Active / Inactive |
| Receiving eligible | Derived / flag | Warehouse and Store eligible per CJ-03; stockroom eligibility **[Provisional]** if used as receive-to |
| Selling eligible | Derived / flag | Store / sales location as applicable |
| Address / contact (basic) | Optional | Scope A minimal; Scope B richer |
| Created / updated by & timestamps | Audit | |

### 12.3 Historical integrity

Completed GRNs, transfers, sales and inventory movements retain location references even if the location later becomes Inactive or is renamed. Do not rewrite history to free text or remove the master row solely to “clean” the directory.

---

## 13. Business Rules

| ID | Rule |
|----|------|
| **LOC-001** | CM-01 owns the organisation and physical-location masters for the deployment. |
| **LOC-002** | There is exactly **one** organisation for Scope A (**CJ-04b Assumed**). |
| **LOC-003** | Legal-entity reference is optional and **single**; multi-entity behaviour is not assumed (**CJ-01 / CJ-04**). |
| **LOC-004** | Multi-tenant packaging is not assumed (**CJ-04a Open**). |
| **LOC-005** | Physical locations follow CJ-C2 parentage: Organisation → (Warehouse \| Store) **siblings** → optional stock/sales under them. Blueprint §5.1 arrow chain is a **level listing**, not Store-under-Warehouse nesting. |
| **LOC-006** | Location status is Active or Inactive; Inactive locations are blocked for **new** operational selection. |
| **LOC-007** | Warehouse and Store are both valid supplier receiving location types (**CJ-03 Assumed**). |
| **LOC-008** | All consumers (including CM-05, CM-07, CM-08) must resolve locations from the **one shared CM-01 master**. |
| **LOC-009** | CM-05 must not invent locations; interim seed (§8) is the authorised master until management UI exists. |
| **LOC-010** | CM-01 never posts, adjusts or holds inventory quantities (CM-07). |
| **LOC-011** | CM-01 never owns transfer documents (CM-08); it only provides source/destination masters. |
| **LOC-012** | Deactivating a location does not delete transactional history or silently clear CM-07 balances. |
| **LOC-013** | The **seeded Scope A location structure** is authorised for the prototype. Names such as Central Warehouse, Park Street Store, Salt Lake Store, Gariahat Store and New Town Store are **fictional demonstration data**, **not verified actual CJ branches**, and **must remain configurable**. Hierarchy and shared-master rules are unchanged (§8.2). |
| **LOC-014** | Permissions follow CJ-C3 CM-01 row; BR-02 Ops/G; BR-01 V,A,G*; location-scoped View for BR-04/BR-05/BR-07. |
| **LOC-015** | BR-02 CM-01 authority does not grant stock/finance Execute by default (**CJ-48 Assumed**). |
| **LOC-016** | HO expense allocation is not defined in CM-01 (**CJ-32 Open**). |
| **LOC-017** | Cross-store transfer approval thresholds are not defined in CM-01 (**CJ-45 Open** — belongs with CM-08 / policy). |
| **LOC-018** | No precious-metal, franchise-platform or multi-company consolidation behaviour. |
| **LOC-019** | For Scope A, **Warehouse** and **Store** parent = **Organisation**; **no Store-under-Warehouse** unless a later topology is approved. |
| **LOC-020** | Scope A: WH and Store may be stock-holding receiving/transfer endpoints **without mandatory separate stockroom rows**; Scenario C ends are **WH ↔ Store**; optional named stockrooms and sales-location-equals-Store are **[Provisional]** (§8.2.1). |
| **LOC-021** | Location **code uniqueness within the organisation when code provided** is **[Confirmed]** for Scope A (LOCV-004 / §12.2). |
| **LOC-022** | Scope A has **no enforced Approve gate** for structure changes; BR-01 Approve\* remains documented; simulation of Standard-like oversight is optional and non-enforced (§7). |
| **LOC-023** | Location **name**, **code** (subject to uniqueness), and basic descriptive attributes may be updated without changing the underlying location identity. These are **non-structural** updates. |
| **LOC-024** | Location **type** and **parent** must **not** be freely changed once the location has **stock balances** or **completed** business transactions (completed GRNs, transfers, sales or inventory movements). **Draft / in-progress** documents alone do **not** lock type/parent. Scope A: **block** with an explanatory message (no complex migration wizard). If a structural change is necessary: controlled migration **[Scope B]** or create a **new** location and move stock via **CM-08**. Historical GRNs, transfers, sales and inventory movements retain original location references; no silent rewrite that compromises reporting. |

---

## 14. Validation Rules

| ID | Validation |
|----|------------|
| **LOCV-001** | Location name required. |
| **LOCV-002** | Location type required and from allowed set. |
| **LOCV-003** | Parent must exist and be a valid type for the child (e.g. stockroom under Store or Warehouse when stockrooms are used). |
| **LOCV-004** | When a location code is provided, it must be **unique within the organisation** — **[Confirmed]** for Scope A. |
| **LOCV-005** | Cannot create a second organisation in Scope A. |
| **LOCV-006** | Cannot create a second legal entity while CJ-01/CJ-04 remain one-entity. |
| **LOCV-007** | Inactive locations excluded from new GRN / transfer / sale location pickers. |
| **LOCV-008** | Receiving location picks for CM-05 must reference an existing CM-01 location (supports GRV-004). |
| **LOCV-009** | For Scope A, **Warehouse** and **Store** must have **Organisation** as parent; reject **Store-under-Warehouse** (and any Store nested under Warehouse) unless a later topology is approved. |
| **LOCV-010** | Reject change of location **type** or **parent** when the location has stock balances (CM-07) **or** **completed** business transactions referencing it (completed GRNs, transfers, sales or inventory movements). Draft/in-progress documents alone do not trigger the lock. Scope A: block with explanatory message. Non-structural updates (name, code if unique, basic descriptive attributes) remain allowed (**LOC-023** / **LOC-024**). |

---

## 15. Cross-Module Dependencies

| Module | Relationship |
|--------|--------------|
| **CM-01** | Owns organisation, stores, warehouses, stock/sales locations, hierarchy |
| **CM-05** | Consumes receiving location; **GRV-004** requires valid CM-01 location; must not invent locations; interim seed authorised (§8) |
| **CM-07** | Holds balances **by location**; does not own location master |
| **CM-08** | Transfer source and destination from CM-01; Scenario C (Scope Matrix) uses CM-08 + CM-07 + CM-01; org total stock unchanged by transfer |
| **CM-04** | May optionally note expected / suggested location; does not own locations |
| **CM-10** | Selling location / store context from CM-01 |
| **CM-13** | Store and consolidated P&L attributed to CM-01 locations; allocation method **CJ-32** not invented here |
| **CM-14** | May present organisation/store reports using CM-01 dimensions |
| **CM-15** | Optional alerts (e.g. location deactivated with open drafts) |
| **CM-16** | Numbering, location-model settings hooks, user–location assignment container |

**Shared foundation:** One organisation/location master consumed by register, GRN, inventory, transfers, sales and P&L — no screen-local duplicate location stores.

---

## 16. Reports and Notifications

### Scope A

| Item | Notes |
|------|-------|
| Location Register | List/filter by type and status |
| Location details / hierarchy view | Operational visibility |
| Organisation profile view | Single-org identity |

### Scope B

| Item | Notes |
|------|-------|
| Location utilisation / inactive audit | |
| Structure change history extract | With stronger audit |
| Multi-location directory export | If Export granted |

### Notifications (CM-15)

| Event | Scope |
|-------|-------|
| Location deactivated | A optional / B |
| New location created | B optional |

---

## 17. Edge Cases

| Case | Expected behaviour |
|------|--------------------|
| CM-05 Complete with unknown location name typed ad hoc | Block — must pick from CM-01 master |
| Deactivate Central Warehouse while stock remains | Allow status change with warning **[Provisional]**; stock remains CM-07’s problem; do not auto-zero |
| Rename Park Street Store (descriptive) | Allowed — update name; underlying location identity unchanged; historical docs keep original location reference (**LOC-023**) |
| Change type/parent of a location with completed GRNs or stock | **Block** with explanatory message (Scope A — **LOCV-010** / **LOC-024**); do not rewrite history |
| Need stock at a different structural place | Create **new** location; move stock via **CM-08**; leave historical references on the original location |
| Nest a Store under Central Warehouse | Block for Scope A (LOCV-009) — Store parent must be Organisation |
| Scenario C transfer without stockroom rows | Allowed — ends are Central Warehouse ↔ Store (§8.2.1) |
| Structure change without BR-01 Approve click (Scope A) | Allowed for **descriptive** edits and unlocked structural edits; **locked** type/parent still blocked by LOCV-010 regardless of Approve\* |
| Attempt to add second legal entity | Block while CJ-01/CJ-04 one-entity assumption holds |
| Attempt to add franchise entity | Out of scope — do not invent (**CJ-04**) |
| Supplier delivers to Park Street Store | Allowed — store is valid receiving type (CJ-03); name is fictional demo data (§8.2) |
| Supplier delivers to Central Warehouse | Allowed |
| Inactive store offered on new GRN | Block |
| GRN already Completed against location later Inactivated | History intact; no rewrite |
| Screen builds its own location dropdown list | Forbidden — must use shared master |
| Transfer source = destination | Rejected by **CM-08** rules (not redefined here); both ends still CM-01 locations |
| HO expense allocation by store | Not decided in CM-01 (**CJ-32**) |
| Treat Park Street Store as permanent CJ branch in product law | Forbidden — fictional demo name; structure authorised, names configurable (**LOC-013**) |

---

## 18. Acceptance Criteria

### Scope A

1. Organisation profile exists for the single demo organisation; optional single legal-entity reference may be shown — no multi-entity switching. Maintain Organisation Profile maps to CJ-C1 §9 (**§11.3**) with audit minimum and no inventory impact.  
2. Shared location master includes at least the authorised Scope A structure with Blueprint §5.2 / CJ-02 labels: **Central Warehouse**; **Park Street Store**; **Salt Lake Store**; **Gariahat Store**; **New Town Store** — these labels are **fictional demonstration data**, not verified CJ branches, and remain configurable (**LOC-013**). Separate stockroom rows are **not mandatory** for Scope A (§8.2.1); Scenario C ends are WH ↔ Store.  
3. Hierarchy shows Warehouse and Store as **siblings under Organisation**; Blueprint §5.1 is treated as a level listing, not Store-under-Warehouse. Location Register lists type and Active/Inactive; details visible.  
4. Create Location (when UI available) adds to the **same** shared master used by other modules; Warehouse/Store parent = Organisation (LOCV-009).  
5. Update Location may change **name**, **code** (if unique) and basic descriptive attributes without changing location identity (**LOC-023**) and without inventing a parallel master.  
6. Update Location **blocks** change of **type** or **parent** when the location has stock balances or **completed** business transactions, with an explanatory message (**LOC-024** / **LOCV-010**). Draft/in-progress documents alone do not lock type/parent. Scope A does not require a migration wizard.  
7. Necessary structural relocation uses a **new** location plus **CM-08** transfer (or governed migration **[Scope B]**); historical GRNs, transfers, sales and inventory movements retain original location references — no silent rewrite.  
8. Deactivate location removes it from **new** operational pickers; Activate restores eligibility.  
9. Deactivate does not delete historical references and does not silently clear inventory.  
10. CM-05 receiving location picks only from CM-01 master (supports GRV-004); CM-05 does not invent locations.  
11. Warehouse and Store both appear as valid receiving location types (CJ-03) and may be receive/transfer endpoints without separate stockrooms.  
12. Permissions match CJ-C3: BR-01 V,A,G*; BR-02 Ops,G; BR-03 V,E*; BR-04/BR-05 V assigned; others View as per matrix. Scope A: **no enforced Approve gate**; BR-01 Approve\* documented; optional simulated events (e.g. Deactivate Central Warehouse; add Store) are non-enforced.  
13. No multi-tenant or multi-entity behaviour introduced.  
14. Interim seed (§8): **structure** authorised for Scope A; seed **names** are fictional demonstration data, not verified CJ branches, and remain configurable (**LOC-013**); still one shared master.  
15. No precious-metal or franchise-platform location behaviours.  
16. Cross-module: CM-07 can key balances by CM-01 locations; CM-08 can select source/destination from CM-01 locations (Scenario C readiness at master level — WH ↔ Store).  
17. When location codes are provided, uniqueness within the organisation is enforced (LOCV-004 **[Confirmed]**).

### Scope B

18. Configurable location-model depth (codes, types, hierarchy) beyond demo seed; customer-configurable location names replace fictional demo labels.  
19. Stronger **enforced** approval/audit for sensitive structure changes per closed policy; optional governed structural migration for type/parent when authorised.  
20. Multi-entity / multi-tenant only if CJ-01 / CJ-04 / CJ-04a later approved In — not before.

---

## 19. Open Clarifications (implementation impact)

| ID | Question | Impact if unresolved | Safe Scope A behaviour | Blocks implementation? |
|----|----------|----------------------|------------------------|------------------------|
| **CJ-01** | Legal entity structure (one vs multiple)? | Multi-company design risk | **One** legal-entity reference; no multi-entity accounting | No |
| **CJ-02** | Actual warehouses, stores, stockrooms? | Real CJ branch names unknown | Authorise Scope A **structure**; use fictional Blueprint §5.2 names (configurable; not verified CJ branches); WH/Store endpoints without mandatory stockrooms (§8.2 / §8.2.1) | No |
| **CJ-03** | Supplier delivery to store as well as warehouse? | Receiving picker scope | **Both** store and warehouse valid receiving types | No |
| **CJ-04** | Franchise / multi-entity required for CJ? | Scope creep | **Out** — do not invent multi-entity | No |
| **CJ-04a** | Multi-tenant packaging for first commercial release? | Packaging ambiguity | **Not assumed**; single-customer deployment behaviour | No |
| **CJ-04b** | Mapping customer vs legal entity vs organisation vs locations? | Vocabulary drift | **One customer, one legal entity, one organisation, many locations** | No |
| **CJ-32** | How are HO expenses allocated to stores? | P&L allocation | CM-01 identifies locations only; **no allocation method invented** | No |
| **CJ-45** | Who may approve cross-store transfers and at what value? | Transfer approvals | Leave to CM-08 / policy; CM-01 only supplies locations | No |
| **CJ-48** | Is Organisation Administrator allowed stock/finance Execute by default? | SoD blur | **Default No** — BR-02 CM-01 Ops/G ≠ stock/finance Execute | No |

**None of the safe behaviours invent multi-entity or multi-tenant capability.**  
**Do not close or alter Clarification Register decisions in this specification.**

---

## 20. Assumptions

| Item | Class |
|------|-------|
| One organisation, one legal entity, many locations for Scope A | **[Confirmed]** via CJ-04b Assumed / Blueprint §5 |
| Scope A seed **structure** authorised; seed **names** fictional / configurable | **[Confirmed]** structure; **[Provisional]** names (CJ-02 Assumed / LOC-013) |
| Type/parent locked after stock or completed transactions; descriptive updates allowed | **[Confirmed]** (LOC-023 / LOC-024 / LOCV-010); Scope A = block + message |
| Hierarchy: WH \| Store siblings under Organisation; §5.1 = level listing | **[Confirmed]** via CJ-C2 / Spec Reviewer alignment |
| WH/Store endpoints without mandatory stockrooms; Scenario C = WH ↔ Store | **[Confirmed]** Scope A (§8.2.1); optional stockrooms / sales=Store **[Provisional]** |
| Code unique within organisation when provided | **[Confirmed]** Scope A (LOCV-004 / LOC-021) |
| Store and warehouse both valid receive-to types | **[Confirmed]** via CJ-03 Assumed |
| Location model is Core; instance data is Config | **[Confirmed]** via CJ-C1 §3.2 / CJ-C2 |
| Interim seeded master authorised for CM-05 until CM-01 UI | **[Confirmed]** product decision in this spec |
| Scope A no enforced Approve gate; BR-01 Approve\* documented | **[Confirmed]** (§7 / LOC-022) |
| Multi-entity / multi-tenant / franchise not in Scope A | **[Confirmed]** exclusion while Open/Out |
| CM-07/CM-08 consume locations; do not own them | **[Confirmed]** dependency report |

---

## 21. Engineering Coordination (non-directive)

- Persist **one** shared organisation/location master consumed by CM-05, CM-07, CM-08, CM-10 and CM-13.  
- Until management UI exists, seed Blueprint/CJ-02 locations into that same master — do not fork a GRN-only list.  
- Enforce Active-only picks for new operational documents; retain Inactive for history.  
- Enforce **LOCV-010**: block type/parent change when location is used; allow name/descriptive updates; relocate stock via **CM-08** + new location — no silent history rewrite.  
- Do not hard-code fictional seed names as permanent product law; keep them configurable.  
- Do not implement multi-entity ledgers or tenant switching.  
- Coordinate location assignment UX with CM-16 / CJ-C3 — CM-01 defines locations, not role administration.  
- Surface CJ-32 / CJ-45 to their owning concerns rather than hard-coding allocation or transfer approval in CM-01.

---

## 22. Status

| Item | Status |
|------|--------|
| CJ-SPEC-CM-01 | **Product Owner Approved** (5 December 2026) |
| Targeted PO clarifications (structural integrity; demo naming) | Applied prior to approval |
| CJ-C1/C2/C3 / Blueprint / Clarification Register modified? | No |
| CM-02 / CM-03 / CM-04 / CM-05 modified? | No |
| Application code modified? | No |
| CM-01 implementation authorised? | **Yes** — Antigravity may plan/implement against this approved spec (**Implementation Planned**) |

---

## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | CJ-SPEC-CM-01 — Organisation & Locations; 5 December 2026 (targeted clarifications revision) |
| Modules covered | CM-01 |
| Documents referenced | Blueprint §5 / §5.1 / §5.2 / §9.1; CJ-C1 §3.2 / §9 / §11; CJ-C2 CM-01; CJ-C3 BR-01/02 + CM-01 matrix + §6; Scope Matrix CM-01 + Scenario C; Clarification Register §2; CJ-45/CJ-48; dependency CM-01→CM-05; CJ-SPEC-CM-05 (consumer only) |
| Self-review result | **Pass with notes** (independent Spec Reviewer; Minors on code-as-descriptive and draft-non-locking addressed) |
| Dependencies | Consumed by CM-05 (GRV-004), CM-07 (balances by location), CM-08 (transfer ends WH ↔ Store; structural relocation); CM-16 for model settings / assignments; interim seed supports CM-05 |
| Unresolved decisions | CJ-01, CJ-02, CJ-03, CJ-04, CJ-04a, CJ-04b, CJ-32, CJ-45, CJ-48 (safe Scope A behaviours stated; none invent multi-entity) |
| Acceptance criteria | §18 (incl. LOC-023/024 / LOCV-010; fictional seed names) |
| Readiness status | **Product Owner Approved** (5 December 2026); CM-01 implementation may proceed |

### Notes
- Product Owner Approved; Antigravity may plan and implement CM-01 against this approved spec (**Implementation Planned**).  
- Interim seeded master (§8): structure authorised; names fictional/configurable.  
- Structural integrity: descriptive updates allowed; type/parent locked after use (Scope A block + message).  
- Module not Product Owner Accepted until Milestone Register evidence exists.

---

*End of CJ-SPEC-CM-01 — Organisation & Locations.*
