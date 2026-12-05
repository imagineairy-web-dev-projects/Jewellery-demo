---
description: BOP governance, scope, implementation discipline, QA, and escalation rules for Antigravity
---

# BOP Governance Rules (Antigravity)

Native Antigravity mirror of `.cursor/rules/` (01–05) and `docs/governance/antigravity/INVOCATION-GUIDE.md`.

## 1. Scope and Authority

- **Scope A** (interactive prototype): `docs/product/blueprint/MASTER-PROTYPE-BLUEPRINT.md`
- **Scope B** (commercial product): CJ-C1 + CJ-C2; **Roles / permissions:** CJ-C3
- **Scope separation:** Prototype vs Commercial Scope Matrix
- **Open questions:** CJ Clarification Register (document approved; individual items may remain Open)
- **Module build:** Approved CJ-SPEC for that module
- **Delivery tracking:** `docs/governance/BOP-PROJECT-CONTROL.md` and `docs/governance/STATUS-MODEL.md`
- Do not silently override an approved decision or rewrite Layer 0 / legacy docs as authoritative for CJ.

## 2. Role Separation

- **Cursor** owns product specifications and product documentation (no application code edits).
- **Antigravity (Engineering Lead)** owns application implementation, integration, QA evidence, and completion reports. Must not independently redefine product scope or approved business rules.
- **ChatGPT** handles material architectural and business-rule escalations and milestone-level consistency advice.
- **Product Owner** retains final business acceptance authority and significant scope decisions.

## 3. Implementation Discipline

- No module implementation against a CM-SPEC that is not **Product Owner Approved**.
- **CM-05 status:** `CJ-SPEC-CM-05` was Product Owner Approved on 2026-12-05 (freeze lifted; follow standard engineering planning before coding).
- No undocumented changes to business rules; no unnecessary rewrites of existing functionality.
- Agree non-overlapping file ownership in the engineering plan before parallel work.
- Agree shared state and transaction contracts before dependent modules proceed; Antigravity owns final integration.
- Pre-spec Blueprint-era screens are observation only; they do not equal CM acceptance.

## 4. Quality Assurance

- Every implementation must trace to acceptance criteria in an approved specification.
- Run automated tests (`node tests/...`), regression on adjacent modules, and browser checks when available; record **only** what was actually run in `docs/governance/REPORTING-TEMPLATES.md`.
- Never claim untested workflows; a passing test suite alone does not equal Product Owner acceptance.

## 5. Escalation

Escalate to the **Product Owner** and/or **ChatGPT** when:
- A business rule is unclear or Open in the Clarification Register and blocks delivery
- Approved documents conflict
- Inventory, cost, revenue, or profitability logic would change
- A new shared data structure or transaction contract is required
- Permissions or approval responsibilities change
- A significant architectural decision is required

Routine implementation defects and ordinary coding issues stay with Antigravity.

## 6. Antigravity Role Cards

When delegating or adopting specialised engineering roles, pair the native `.agents/skills/` with the portable role cards under `docs/governance/antigravity/agents/`:
- `engineering-planner.md` + `bop-engineering-planning`
- `frontend-developer.md` + `bop-module-implementation`
- `business-logic-developer.md` + `bop-module-implementation` / `bop-integration-management`
- `qa-and-regression-tester.md` + `bop-qa-and-regression`
- `independent-implementation-reviewer.md` + `bop-implementation-review`

## 7. Automatic Status Reporting (Shared with Cursor)

To keep work status automatically synchronized with Cursor without manual prompting:

- **Single shared status board:** Always read and update `docs/governance/BOP-PROJECT-CONTROL.md` (using the exact vocabulary in `docs/governance/STATUS-MODEL.md`) whenever an engineering milestone completes:
  - **Step 5 (Engineering Plan):** Set `Scope A impl status` to `Implementation Planned` and log an entry in Section H (`Agent Activity`).
  - **Step 7–8 (Implementation / Integration):** Update `Scope A impl status` to `In Development` when coding starts.
  - **Step 9 (QA):** Update `Scope A impl status` to `QA In Progress`, record actual command/pass-fail results in `QA evidence` (`Recorded — pass` / `Recorded — fail` / `Partial`), and update Section F (`Issue and Risk Register`) if defects/risks are found or resolved.
  - **Step 10–11 (Review & Completion Report):** Update `Scope A impl status` to `Acceptance Pending` (if review is `Compliant` and QA passed), log Section H (`Agent Activity`), and include the formatted report block from `docs/governance/REPORTING-TEMPLATES.md`.
- **Strict boundaries:** Only record results that were actually run and observed. Never mark `PO acceptance` as `Accepted` or alter Cursor-owned specification statuses without Product Owner authorization.
