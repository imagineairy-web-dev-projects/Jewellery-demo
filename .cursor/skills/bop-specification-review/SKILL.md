---
name: bop-specification-review
description: >-
  Reviews BOP module specifications before Product Owner submission for
  completeness, consistency, governor alignment, acceptance criteria, conflicts,
  and unresolved decisions. Use for spec QA; does not silently change approved rules.
disable-model-invocation: true
---

# BOP Specification Review

## Purpose

Independent product-side review of a CJ module specification before PO submission.

## When to invoke

- After a draft or revision of a CJ-SPEC
- Before any “Ready for PO Approval” claim in a submission report
- When the user asks for specification self-review or consistency check

## Required inputs

- Path to the specification
- Related governors and dependent specs
- Clarification Register items cited by the spec
- Prior review notes if any

## Execution procedure

1. Operate as agent `bop-specification-reviewer` (prefer readonly).
2. Read the full specification.
3. Check alignment with Blueprint / CJ-C1 / CJ-C2 / CJ-C3 / Scope Matrix as applicable.
4. Check internal consistency (workflows vs rules vs AC).
5. Check ownership boundaries vs adjacent modules / dependency report.
6. Verify acceptance criteria are testable and complete for claimed scope.
7. List missing sections, conflicts, duplicated responsibilities.
8. List unresolved decisions; classify blocking vs non-blocking.
9. Verdict: **Pass** / **Pass with notes** / **Fail**.
10. Do not silently edit approved business rules. Propose changes as findings only unless explicitly asked to revise an **unapproved** draft.

## Constraints

- No application code
- No silent rule changes
- No PO approval by proxy
- Do not treat file banners as overriding control-doc PO history when they conflict — note lag as a finding if relevant

## Expected output

- Review verdict
- Findings list (severity + action)
- Unresolved decisions list
- Updated self-review fields for the submission template

## Completion checklist

- [ ] Governors checked
- [ ] AC reviewed
- [ ] Boundaries reviewed
- [ ] Open items listed
- [ ] Verdict stated
- [ ] No unapproved rule edits applied silently
