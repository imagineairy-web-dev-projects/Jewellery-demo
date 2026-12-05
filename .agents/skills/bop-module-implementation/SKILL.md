---
name: bop-module-implementation
description: >-
  Implement an approved module specification in the Scope A stack (HTML, CSS,
  Vanilla JS) within assigned file ownership. Use after an agreed engineering plan
  for Frontend Developer or Business Logic Developer task slices (CM-02 acceptance
  fixes, CM-03/CM-04 implementation; never CM-05 while frozen).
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
- Active modules: CM-02 acceptance fixes; CM-03 / CM-04 implementation

## Required inputs

- Approved CJ-SPEC
- Task slice + owned files
- Shared contracts from planner / integration skill
- Open clarifications affecting the slice

## Execution procedure

1. Re-confirm spec approval and that the module is not frozen.
2. Read owned files and shared core contracts before editing.
3. Implement only the assigned acceptance criteria.
4. Reuse existing patterns; avoid unrelated refactors.
5. Keep page logic aligned with shared state/transactions.
6. Note limitations and Open-item constraints.
7. Hand off to integration then QA.

## Constraints

- Stack: HTML / CSS / Vanilla JS prototype — no production ERP migration
- No CM-05 feature implementation while frozen
- No undocumented business-rule changes
- No edits outside ownership without Engineering Lead reassignment

## Expected output

Code changes in owned files + notes for completion report.
