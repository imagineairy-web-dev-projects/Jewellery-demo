# BOP Standard Workflow and Handover

**Purpose:** Single process for every commercial module (CM-01–CM-16).  
**Related:** [STATUS-MODEL.md](./STATUS-MODEL.md), [REPORTING-TEMPLATES.md](./REPORTING-TEMPLATES.md), [BOP-PROJECT-CONTROL.md](./BOP-PROJECT-CONTROL.md)

ChatGPT is **not** a gate for routine stages. Escalate only material decisions (see project Rule 5).

---

## 1. Standard sequence

| Step | Owner | Action |
|------|-------|--------|
| 1 | Cursor | Prepare specification (`bop-product-specification` + Product Strategist agent) |
| 2 | Cursor | Specification self-review (`bop-specification-review` + Spec Reviewer agent) |
| 3 | Cursor / PO / ChatGPT | Escalate material business decisions only |
| 4 | Product Owner | Approve the specification |
| 5 | Antigravity | Engineering Planner prepares implementation plan |
| 6 | Antigravity | Delegate with clear file ownership |
| 7 | Antigravity agents | Implement assigned tasks |
| 8 | Antigravity | Integrate shared state and module contracts |
| 9 | Antigravity QA | Automated, regression and browser-level checks |
| 10 | Antigravity | Independent implementation review vs approved spec |
| 11 | Antigravity | Submit completion report |
| 12 | Product Owner | Milestone / module acceptance |

Update [BOP-PROJECT-CONTROL.md](./BOP-PROJECT-CONTROL.md) at steps 1–2, 4, 5, 9–12.

---

## 2. Current programme priorities (authorised)

| Priority | Work | Owner | Constraint |
|----------|------|-------|------------|
| Done | **CM-05** specification | Cursor | Product Owner Approved 5 December 2026 |
| Done | **CM-01** specification | Cursor | Product Owner Approved 5 December 2026 |
| Done | **CM-06** specification | Cursor | Product Owner Approved 5 December 2026 |
| Done | **CM-07** specification | Cursor | Product Owner Approved 5 December 2026 |
| Done | **CM-08** specification | Cursor | Product Owner Approved 5 December 2026 |
| Done | **CM-09** specification | Cursor | Product Owner Approved 5 December 2026 |
| Active | **CM-02 / CM-03 / CM-04** Product Owner acceptance | PO / Antigravity | Scope A implemented; automated suites pass; not yet Accepted |
| Active | **CM-05** plan / implement | Antigravity | Against approved CJ-SPEC-CM-05 (freeze lifted) |
| Active | **CM-01** plan / implement | Antigravity | Against approved CJ-SPEC-CM-01 (**Implementation Planned**) |
| Active | **CM-06** plan / implement | Antigravity | Against approved CJ-SPEC-CM-06 (**Implementation Planned**; freeze lifted) |
| Active | **CM-07** plan / implement | Antigravity | Against approved CJ-SPEC-CM-07 (**Implementation Planned**) |
| Active | **CM-08** plan / implement | Antigravity | Against approved CJ-SPEC-CM-08 (**Implementation Planned**) |
| Active | **CM-09** plan / implement | Antigravity | Against approved CJ-SPEC-CM-09 (**Implementation Planned**) |
| Next Cursor spec | **TBD** | Cursor | No next CM decided; later modules (CM-10+) when programme prioritises |

---

## 3. Handover gates

### 3.1 Spec → Product Owner

- Module specification file under `docs/product/cj/specs/`
- Cursor specification submission report ([template](./REPORTING-TEMPLATES.md))
- Self-review result and unresolved decisions listed

### 3.2 Approved spec → Antigravity

- Spec path + version / date
- Scope A vs Scope B obligations from Scope Matrix
- Open clarifications that still constrain implementation
- Dependency notes (shared state / transaction contracts)
- File-ownership expectations from the engineering plan

### 3.3 Implementation → Independent review

- Antigravity completion report (draft)
- Test evidence (only what was run)
- List of files touched

### 3.4 Review → Product Owner

- Independent reviewer findings
- Antigravity responses / fixes
- Final completion report
- Acceptance readiness statement

### 3.5 Product Owner → Accepted

- Acceptance note (date, scope accepted, conditions)
- Milestone Register row updated
- Module acceptance column set only with that evidence

---

## 4. Role boundaries (handover)

| Role | Owns | Does not own |
|------|------|--------------|
| Cursor | Product specifications, registers, product docs | Application code |
| Antigravity | Implementation, integration, QA evidence, impl reports | Independent product scope redefinition |
| ChatGPT | Material architecture / business-rule escalations | Routine spec polish or coding defects |
| Product Owner | Spec approval and business acceptance | Day-to-day agent tasking |

---

## 5. Freeze and unblock

- **Principle:** Antigravity must not advance application work for a module whose CJ-SPEC is not Product Owner Approved.
- **CM-05:** That conditional freeze applied until CJ-SPEC-CM-05 was Product Owner Approved; **lifted 5 December 2026**. Antigravity may now plan and implement CM-05 against the approved spec.
- **CM-01:** CJ-SPEC-CM-01 was Product Owner Approved **5 December 2026**; Antigravity may plan and implement CM-01 against the approved spec (**Implementation Planned**).
- **CM-07:** CJ-SPEC-CM-07 was Product Owner Approved **5 December 2026**; Antigravity may plan and implement CM-07 against the approved spec (**Implementation Planned**).
- Existing `grn_*` prototype presence alone is **not** acceptance or authorisation to diverge from the approved CJ-SPEC; implement to approved AC.
- Unblock path for future modules: Cursor finishes spec → review → PO approval → Antigravity plan → implement.
