# Skill — bop-qa-and-regression

## Purpose

Test modules and business workflows; record evidence for the completion report.

## When to invoke

- After integration of a development slice
- Before independent implementation review
- After significant fixes (regression)

## Required inputs

- Acceptance criteria from approved spec
- Commands/suites available (`node tests/...`)
- Browser scenarios for user-facing flows
- Modules at risk of regression

## Execution procedure

1. Map AC to automated and/or manual browser checks.
2. Run automated suites; capture command + pass/fail counts.
3. Execute browser workflows for changed user journeys when available.
4. Run or smoke regression on adjacent approved modules.
5. Check persistence/reset if in scope.
6. Record **only** what was run in the completion report template.
7. Update control-doc QA evidence only with recorded results (via governance handoff).

## Constraints

- Never claim untested workflows
- Test file presence ≠ pass
- Green tests ≠ PO acceptance

## Expected output

Evidence block for Antigravity completion report.

## Completion checklist

- [ ] AC coverage mapped
- [ ] Commands and results recorded
- [ ] Browser section honest (run or not performed)
- [ ] Failures listed with repro notes
