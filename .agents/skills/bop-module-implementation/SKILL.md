---
name: bop-module-implementation
description: >-
  Implement an approved module specification in the Scope A stack (HTML, CSS,
  Vanilla JS) within assigned file ownership. Use after an agreed engineering plan
  for Frontend Developer or Business Logic Developer task slices against a
  Product Owner Approved CJ-SPEC.
---

# BOP Module Implementation

Role pairings:
- UI screens (HTML/CSS/JS): `docs/governance/antigravity/agents/frontend-developer.md`
- Shared state, transactions, validations: `docs/governance/antigravity/agents/business-logic-developer.md`

Portable source: `docs/governance/antigravity/skills/bop-module-implementation.md`

## Purpose

Implement an approved module specification in the Scope A stack (HTML, CSS, Vanilla JS) within assigned file ownership.

## When to invoke

- After an agreed engineering plan
- For Frontend Developer and/or Business Logic Developer task slices
- Active modules: any module with a Product Owner Approved `CJ-SPEC` (check `BOP-PROJECT-CONTROL.md`)

## Required inputs

- Approved CJ-SPEC
- Task slice + owned files
- Shared contracts from planner / integration skill
- Open clarifications affecting the slice

## Execution procedure

1. Re-confirm spec approval and that the module is not frozen.
2. Search for target symbols/rules first and read only ~50–150 line slices of `js/core/transactions.js` or `js/core/seed.js` (never read in full without documented reason).
3. Implement only the assigned acceptance criteria.
4. Reuse existing patterns; avoid unrelated refactors.
5. Keep page logic aligned with shared state/transactions.
6. Note limitations and Open-item constraints.
7. Hand off to integration then QA.

## Constraints

- Stack: HTML / CSS / Vanilla JS prototype — no production ERP migration
- No implementation against unapproved specs (e.g., CM-12 while awaiting PO approval)
- No undocumented business-rule changes
- No edits outside ownership without Engineering Lead reassignment

## Expected output

Code changes in owned files + notes for completion report.
