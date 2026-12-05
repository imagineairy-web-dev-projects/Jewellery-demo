# BOP Status Model

**Purpose:** Keep product, engineering and acceptance language distinct so agents never collapse “spec approved” into “module accepted”.

**Authority:** Status meanings here govern `BOP-PROJECT-CONTROL.md` and all governance reports. They do not rewrite product document banners.

---

## 1. Layers (never merge)

| Layer | What it answers | Who closes it |
|-------|-----------------|---------------|
| **Document readiness** | Is the written artefact ready for review or living use? | Cursor / Docs agent (editorial) |
| **Specification approval** | Has the Product Owner approved this product definition or module spec? | Product Owner |
| **Existing prototype presence** | Does Blueprint-era UI or shared foundation already exist in the repo? | Observation only — **not** completion |
| **Scope A implementation** | Is Scope A work planned/in progress against an **approved** spec (or Blueprint for pre-spec areas)? | Antigravity |
| **Scope B specification** | Does a commercial-depth CJ module specification exist and at what gate? | Cursor / Product Owner |
| **QA evidence** | Were automated, regression and/or browser checks **actually run** and recorded? | Antigravity QA |
| **Product Owner acceptance** | Has the PO accepted the milestone / module for business use? | Product Owner |

A successful test report alone is **not** Product Owner acceptance.

Presence of a screen, JS file or test suite alone is **not** implementation complete, QA complete or acceptance.

---

## 2. Module register statuses

Use these values in the Module Implementation Register. Prefer the most precise column; do not overload one field.

### 2.1 Specification status (product gate)

| Status | Meaning |
|--------|---------|
| Not Started | No CJ module specification |
| Specification In Progress | Drafting underway |
| Specification Review | Draft ready for Cursor self-review and/or PO review |
| Approved | Product Owner approved the specification |
| Blocked | Cannot proceed without a decision or dependency |

### 2.2 Scope A implementation status

| Status | Meaning |
|--------|---------|
| Not Started | No authorised Scope A work against an approved spec for this CM |
| Implementation Planned | Plan exists; coding not started under that plan |
| In Development | Authorised implementation in progress |
| QA In Progress | Implementation submitted to QA under current plan |
| Acceptance Pending | QA + independent review complete; awaiting PO |
| Accepted | Product Owner accepted (requires acceptance evidence) |
| Blocked | Frozen or waiting (e.g. CM-05 impl freeze until spec approved) |
| N/A — Pre-spec prototype | Blueprint-era presence only; not tracked as CM-spec-driven completion |

### 2.3 Scope B specification depth

| Status | Meaning |
|--------|---------|
| Not Started | No commercial module specification |
| In Progress / Review / Approved | Same gates as §2.1 for Scope B intent in the CJ-SPEC |
| Deferred | Intentionally later |

### 2.4 QA evidence

| Status | Meaning |
|--------|---------|
| None recorded | No run results logged in the control doc or completion report |
| Partial | Some suites or browser checks recorded; gaps remain |
| Recorded — pass | Named suites/workflows run with pass evidence (date, command, summary) |
| Recorded — fail | Failures logged; not acceptance-ready |

### 2.5 Product Owner acceptance

| Status | Meaning |
|--------|---------|
| — | Not in acceptance gate |
| Acceptance Pending | Submitted for PO |
| Accepted | PO accepted with date/note in Milestone Register |
| Rejected | PO rejected; return to development/spec as noted |

---

## 3. Suite-level document approval

For CJ-C1, CJ-C2, CJ-C3, Scope Matrix, Clarification Register and similar:

| Control-doc label | Meaning |
|-------------------|---------|
| Product Owner Approved | PO process approved the document (may differ from on-disk banner) |
| Document Approved | Document accepted as the living register; **rows inside may still be Open** |
| Specification In Progress | Being authored |
| Ready for Review | Editorial readiness only |

**Do not** change on-disk status banners in governance-only work unless the Product Owner separately authorises a banner-sync task.

---

## 4. Evidence rules

- Record **specification approval** from PO process history / control doc — not from file banners alone when they lag.
- Record **implementation** only from authorised Antigravity work against approved specs (or explicit Blueprint Scope A work).
- Record **QA** only when tests were run and summarised.
- Record **Accepted** only with PO acceptance evidence in the Milestone Register.
- Never claim a workflow was tested unless it was actually tested.
