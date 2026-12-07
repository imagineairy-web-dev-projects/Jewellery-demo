---
name: bop-documentation-governance
description: >-
  Maintains BOP documentation indexes, project control registers, specification
  status tracking, decision/clarification hygiene, consistency checks, and
  concise progress reports. Use for governance updates; does not approve product decisions.
disable-model-invocation: true
---

# BOP Documentation Governance

## Purpose

Keep product documentation and `docs/governance/BOP-PROJECT-CONTROL.md` accurate, consistent and evidence-based.

## When to invoke

- Spec status or priority changes
- Decision / dependency / risk / milestone updates
- Progress reports for the Product Owner
- Link or index repairs
- Consistency reviews across the CJ suite

## Required inputs

- What changed (module, decision, risk, milestone)
- Evidence for any status claim (`STATUS-MODEL.md`)
- PO approval history when recording approvals
- Clarification answers (source + date) when closing CJ-* items

## Execution procedure

1. Operate as agent `bop-documentation-governance`.
2. Read `STATUS-MODEL.md` and current `BOP-PROJECT-CONTROL.md`.
3. Update only the registers/fields justified by evidence.
4. Keep layers separate: prototype presence, spec status, Scope A impl, Scope B spec, QA evidence, PO acceptance.
5. Never mark **Accepted** without Milestone Register evidence.
6. Never mark QA as passed without recorded run results.
7. If on-disk banners lag PO history, record as a risk — do **not** edit product banners unless PO authorised a banner-sync.
8. Produce a short governance progress note when useful (`REPORTING-TEMPLATES.md`).

## Constraints

- No application code
- No independent product approvals
- No body rewrites of approved CJ-SPECs or CJ-C* content in governance passes
- No invented statuses

## Expected output

- Updated control registers (as needed)
- Optional progress note
- List of open risks / blockers

## Completion checklist

- [ ] Status layers not collapsed
- [ ] Evidence cited for status changes
- [ ] No Accepted without PO evidence
- [ ] Links valid for files touched
- [ ] Priorities (CM-05 spec / CM-01 next / CM-05 impl freeze) reflected if relevant
