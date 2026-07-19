# Product Documentation Roadmap

**Product:** BOP — Back Office Portal  
**Document type:** Documentation planning roadmap  
**Audience:** Product leadership, business analysts, solution architects, UX designers, delivery leads  
**Role:** Product Strategist  
**Date:** 19 July 2026  
**Revision:** Minimised suite — maintainability over completeness  

**Purpose:** Define the smallest documentation set that can take the validated prototype to a complete commercial BOP ERP definition. This roadmap identifies required documents, merge decisions, dependencies, and creation order. It does **not** define modules, capabilities, or requirements itself.

**Status:** Planning only — commercial product documents listed herein have not been authored yet.

---

## 1. Governing Rule

**Minimise the documentation set.**

Every new document must justify why it cannot live inside an existing artefact. If content naturally belongs with related content, **merge**. Optimise for **maintainability**, not for a complete catalogue of document types.

| Test | If answer is no → |
|------|-------------------|
| Does this reduce ambiguity that no existing document owns? | Do not create it |
| Would two people update the same decision in two places? | Merge |
| Can this be a section, appendix, or extension of an existing doc? | Prefer that |
| Will this still be accurate six months from now without a dedicated owner? | Do not create a standalone |

Completeness of the **product** is the goal. Completeness of the **document inventory** is not.

---

## 2. Starting Position

### 2.1 Approved prototype documentation suite (Layer 0 — locked)

Describe **only the implemented prototype**. Do not rewrite, duplicate, or replace.

| Document | File | Responsibility |
|----------|------|----------------|
| Product Intelligence Report | `BOP-PRODUCT-INTELLIGENCE.md` | Observable demo facts |
| Business Workflow Catalogue | `03-BUSINESS-WORKFLOW-CATALOGUE.md` | Implemented processes — **extend for commercial workflows** |
| Business Capability Catalogue | `04-BUSINESS-CAPABILITY-CATALOGUE.md` | Implemented capabilities — **reference only** for commercial expansion |
| Business Rules Catalogue | `05-BUSINESS-RULES-CATALOGUE.md` | Implemented rules — **extend for commercial rules** |
| Documentation Consistency Review | `DOCUMENTATION-CONSISTENCY-REVIEW.md` | Editorial lock and prototype canonical terms |

### 2.2 Prototype coverage (already defined)

| Domain | Coverage |
|--------|----------|
| Capabilities | Inventory Management, Barcode Management, Sales Management |
| Workflows | Receive Goods, GRN List, Inventory Overview, Print Barcode, Quick Sale |
| Roles | Inventory Executive, Store Manager |
| Rules | BR-001 to BR-046 |
| Path shown | Supplier receipt → Tagging → Live inventory → Counter sale → Invoice |
| Named placeholders | Dashboard, Stock, Stock Transfer, Stock Count, Damaged Stock, Drafts, Purchase, Sales History, Customers, Suppliers, Accounts, Reports, Settings |

### 2.3 Commercial gaps (knowledge to add — not documents to invent)

Missing product knowledge: commercial direction and boundaries; full module map; role/permission model; masters and configurability (as product intent); workflows and rules beyond the five implemented processes; release sequencing; progressive requirements spine.

Missing knowledge does **not** imply one document per gap.

---

## 3. Destination

Commercial BOP must be defined as a jewellery ERP for single store, multi-branch retailer, wholesaler, chain, and franchise — sufficiently that Solution Architect, UX, Development, QA, and Documentation Specialist can work without further product clarification.

The **PRD** is the progressive master reference. It is fed by a **small** set of upstream documents and by **extensions** to Layer 0 workflow/rules catalogues — not by a large parallel suite.

---

## 4. Principles

1. **Merge by default; split only for maintainability.**  
2. **Do not rewrite Layer 0.** Reference or extend; never restate.  
3. **Extend existing catalogues** for workflows and rules — do not open parallel “commercial” volumes.  
4. **Business-first order:** Problems → Modules → Capabilities → Processes → Functional Requirements.  
5. **No technical design** in product docs (languages, frameworks, data models, APIs, infrastructure).  
6. **One owner decision per fact** — a capability, rule, or scope call appears in one authoritative home.

---

## 5. Minimised Commercial Suite

**Five new documents. Two Layer 0 extensions. Nothing else by default.**

```
Layer 0 (locked) ──extend──► Workflow Catalogue
                 ──extend──► Rules Catalogue
                 ──reference► Capability Catalogue / Intelligence / Consistency Review

C1 Product Definition
        ↓
C2 Commercial Module Catalogue
        ↓
C3 Roles & Permissions
        ↓
C4 Product Roadmap
        ↓
C5 PRD (progressive master)
```

### 5.1 Documents to create

| ID | Document | Why it must exist standalone | What it absorbs (do not create separately) |
|----|----------|------------------------------|---------------------------------------------|
| **C1** | **Product Definition** | Commercial direction has no home in Layer 0; every later doc depends on one shared “what / for whom / not for whom” | Vision, Scope, Assumptions & Constraints, Business Glossary, external business touchpoints (integrations at intent level) |
| **C2** | **Commercial Module Catalogue** | ERP shape is the core commercial gap; modules and capabilities must stay in one map | Module list, capability map, per-module boundaries, masters, configuration intent, reports & alerts summary; default home for module depth (see §5.3) |
| **C3** | **Roles & Permissions** | Authorisation is cross-cutting; embedding it in every module causes drift | Role definitions, permission matrix |
| **C4** | **Product Roadmap** | Delivery sequencing is a different concern from product shape; still one planning artefact | Release scope, backlog themes / epics (not sprint task lists) |
| **C5** | **PRD** | Downstream consumers need one progressive master; separate FRDs and handoff packs duplicate it | Functional requirements (by release chapter), SRS handoff notes (short appendix), index/pointers to C1–C4 and Layer 0 |

### 5.2 Layer 0 extensions (not new files)

| Extend | When | Rule |
|--------|------|------|
| `03-BUSINESS-WORKFLOW-CATALOGUE.md` | A commercial module in C2 needs process detail | Add workflows there; do not create a commercial workflow catalogue |
| `05-BUSINESS-RULES-CATALOGUE.md` | A commercial capability needs enforceable behaviour | Continue BR-nnn numbering; do not create a commercial rules catalogue |

Prototype Capability Catalogue (`04`) stays the **implemented** capability record. Commercial capabilities are defined inside **C2** and point back to `04` for the three already implemented.

### 5.3 Module depth — default in C2; split only when forced

Do **not** create one Module Specification file per module by default.

| Situation | Action |
|-----------|--------|
| Module fits as a section in C2 without harming readability | Keep in C2 |
| A single module section makes C2 hard to maintain | Split **that module only** into a Module Annex, linked from C2 |
| Out of scope after Product Definition | No section, no annex |

Illustrative depth order (finalised only after C1 and the C2 module map): Purchase; Stock Operations; Customers; Suppliers; Sales completeness; Pricing & metal rates; Old gold / exchange; Repair / job work (if in scope); Accounts; Schemes (if in scope); Manufacturing (if in scope); Multi-branch / franchise; Dashboard; Settings. Stop when C1 marks a topic out of scope.

### 5.4 Explicitly rejected standalone documents

| Rejected artefact | Merge / alternative |
|-------------------|---------------------|
| Product Vision (alone) | → C1 |
| Product Scope (alone) | → C1 |
| Business Glossary (alone) | → C1 (canonical terms section; Consistency Review remains lock for prototype terms) |
| Assumptions & Constraints (alone) | → C1 |
| Commercial Capability Catalogue | → C2 |
| Master Data Catalogue | → per-module sections in C2 |
| Configuration Catalogue | → per-module / shared sections in C2 |
| Module Specification set (always-on) | → C2 sections; rare annex only |
| Commercial Workflow Catalogue | → extend `03` |
| Commercial Rules Catalogue | → extend `05` |
| Reporting Catalogue | → C2 module sections (report list + purpose) |
| Notification Catalogue | → C2 module sections (alerts + audience) |
| Integration Catalogue | → C1 external touchpoints; detail under owning module in C2 |
| Product Backlog (alone) | → C4 |
| FRDs (separate files) | → C5 chapters |
| SRS Handoff Pack | → C5 appendix |
| Screen / navigation inventories as product docs | UX later, from C2 + workflows |
| Technical architecture / data / API docs | Solution Architect |
| Rewrites of Layer 0 | Forbidden |

---

## 6. Dependency Map

```
Layer 0 (locked)
    │
    ▼
 C1 Product Definition
    │
    ▼
 C2 Commercial Module Catalogue
    │
    ├──────────────► extend Workflow Catalogue (03)
    ├──────────────► extend Rules Catalogue (05)
    │
    ▼
 C3 Roles & Permissions
    │
    ▼
 C4 Product Roadmap
    │
    ▼
 C5 PRD (progressive; FR requirements live here)
```

**Hard rules:**

1. No C2 before C1 is approved.  
2. No workflow/rule extensions before the owning module exists in C2.  
3. No C5 release chapter before C2 depth + related `03`/`05` extensions exist for that release.  
4. Never restate Layer 0 Inventory / Barcode / Sales behaviour — reference it.  
5. Do not open a new document type without passing the §1 tests and updating this roadmap.

---

## 7. Creation Order

| Order | Action | Exit criteria |
|------:|--------|---------------|
| 1 | **C1 Product Definition** | Shared answer to what commercial BOP is, for whom, and what is out of scope |
| 2 | **C2 Commercial Module Catalogue** (map + in-scope module sections) | Full ERP shape visible; prototype capabilities placed inside it by reference |
| 3 | **C3 Roles & Permissions** | Commercial authorisation model exists once |
| 4 | Extend **`03` / `05`** for the first release’s modules | Processes and rules match C2 depth for that release |
| 5 | **C4 Product Roadmap** | Phased path from prototype to sellable ERP |
| 6 | **C5 PRD** — first assembly for Release 1 | Implementable requirements spine; SRS can be derived |
| 7 | Repeat 2→4→5→6 for later releases | Expand C2 / extensions / C4 / C5 — do not add new document types |

**Immediate next action:** Author **C1 — Product Definition** only. Do not create C2–C5 or any rejected artefact until C1 is approved.

---

## 8. Relationship to Layer 0

| Topic | Authoritative home |
|-------|--------------------|
| Demo screens, limitations, UI facts | Product Intelligence |
| Prototype workflows | Workflow Catalogue (`03`) — extend for new processes |
| Implemented capabilities only | Capability Catalogue (`04`) |
| Prototype + commercial rules | Rules Catalogue (`05`) — extend numbering |
| Prototype canonical terms | Consistency Review |
| Commercial terms, scope, assumptions | C1 |
| Commercial modules & capabilities | C2 |
| Who may do what | C3 |
| What ships when | C4 |
| Functional requirements & SRS pointers | C5 |

Navigation placeholders in Layer 0 are **candidates** for C1/C2 decisions — not automatic modules.

---

## 9. Suite Size Summary

| Layer | Artefacts |
|-------|-----------|
| Layer 0 (existing) | 5 documents (locked) |
| New commercial documents | **5** (C1–C5) |
| Extensions | Same `03` and `05` files |
| Optional | Module Annex — only if a C2 section becomes unmaintainable |
| Rejected | Former D-style catalogue explosion (vision/scope/glossary/assumptions/capabilities/masters/config/specs/workflows/rules/reports/notifications/integrations/backlog/FRDs/SRS pack as separate files) |

**Was planned:** 21 commercial artefacts.  
**Now planned:** 5 commercial artefacts + 2 catalogue extensions.

---

## 10. Status

| Item | Status |
|------|--------|
| Layer 0 prototype suite | Approved / locked |
| This roadmap (minimised) | Current |
| C1–C5 | Not created — planned only |

---

*End of Product Documentation Roadmap.*
