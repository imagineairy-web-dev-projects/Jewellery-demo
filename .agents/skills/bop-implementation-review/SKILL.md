---
name: bop-implementation-review
description: >-
  Review module implementation against the Product Owner Approved CJ-SPEC and
  produce an evidence-based Compliant, Gaps, or Blocked verdict. Use after QA
  evidence is recorded and before Product Owner acceptance submission.
---

# BOP Implementation Review

Role pairing: `docs/governance/antigravity/agents/independent-implementation-reviewer.md`
Portable source: `docs/governance/antigravity/skills/bop-implementation-review.md`

## Purpose

Review implementation against the approved specification and produce an evidence-based verdict.

## When to invoke

- After QA evidence is recorded for a slice or module
- Before Product Owner acceptance submission

## Required inputs

- Approved CJ-SPEC (version)
- Changed file list
- QA evidence
- Completion report draft

## Execution procedure

1. Read acceptance criteria and key business rules in the spec.
2. Inspect implementation against those criteria (code + behaviour notes).
3. Check for missing functionality and duplicated logic.
4. Check integration against shared contracts.
5. Confirm Open clarifications were not silently closed in code.
6. Produce verdict: Compliant / Gaps / Blocked.
7. List defects with evidence; recommend fix-before-PO or accept-with-limitations (PO decides).
8. At final completion (if not already updated by QA), update `docs/governance/BOP-PROJECT-CONTROL.md` (Section C `Scope A impl status` -> `Acceptance Pending` if `Compliant` and QA passed, and Section H `Agent Activity`) and output the `Implementation review vs specification` block from `docs/governance/REPORTING-TEMPLATES.md`.

## Constraints

- Reviewer should not be the sole author of the code under review when avoidable
- No PO acceptance by proxy
- No silent product-rule edits

## Expected output

Independent review block from `docs/governance/REPORTING-TEMPLATES.md`.

## Completion checklist

- [ ] Spec version cited
- [ ] AC traced
- [ ] Gaps/defects evidenced
- [ ] Verdict stated
- [ ] PO readiness recommendation clear
