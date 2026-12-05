---
name: bop-product-specification
description: >-
  Prepares complete BOP CJ module specifications (CJ-SPEC-CM-xx). Use when
  drafting or revising a commercial module specification, defining workflows,
  business rules, permissions, reports, or acceptance criteria for a CM module.
disable-model-invocation: true
---

# BOP Product Specification

## Purpose

Produce implementation-ready **business** module specifications for BOP CM modules without technical design or application code.

## When to invoke

- New CJ-SPEC for a module
- Revision of an **unapproved** draft (e.g. CM-05)
- PO-authorised amendment to an approved spec (do not silently amend approved bodies)

## Required inputs

- Module ID (CM-xx)
- Scope A vs Scope B intent for this pass
- Governors: Blueprint, CJ-C1, CJ-C2, CJ-C3, Scope Matrix, Clarification Register
- Related approved specs / dependency notes
- Open clarifications affecting the module

## Execution procedure

1. Confirm role: Product Strategist behaviour (agent `bop-product-strategist`).
2. Read governors and related specs; list what already exists.
3. Draft or update only the target specification under `docs/product/cj/specs/`.
4. Cover at minimum: purpose, boundaries, capabilities, workflows, business rules, permissions hooks, data/ownership notes (business-level), reports, acceptance criteria, open items.
5. Mark evidence: Confirmed / Provisional / Scope B / Open — do not invent Open closures.
6. Update control doc spec status via documentation governance when status changes.
7. Attach a Cursor specification submission block from `docs/governance/REPORTING-TEMPLATES.md`.
8. Hand to `bop-specification-review` before PO submission.

## Constraints

- No application code; no APIs/DB/frameworks
- Do not modify **approved** specification bodies unless PO authorised
- Do not rewrite Layer 0 / legacy as CJ authority
- CM-05: complete specification; do **not** instruct Antigravity to implement until PO approved
- After CM-05: next priority is CM-01

## Expected output

- CJ-SPEC markdown file (or revision of unapproved draft)
- Specification submission report
- List of dependencies and unresolved decisions

## Completion checklist

- [ ] Governors referenced
- [ ] Boundaries clear vs adjacent CMs
- [ ] Acceptance criteria present
- [ ] Open items explicitly flagged
- [ ] No technical design included
- [ ] Submission report completed
- [ ] Ready for specification review skill
