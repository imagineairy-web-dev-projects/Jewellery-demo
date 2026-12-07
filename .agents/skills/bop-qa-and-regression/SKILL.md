---
name: bop-qa-and-regression
description: >-
  Test modules and business workflows (automated suites and browser scenarios) and
  record real QA evidence for the completion report. Use after integrating a
  development slice, before independent implementation review, or after fixes.
---

# BOP QA and Regression

Role pairing: `docs/governance/antigravity/agents/qa-and-regression-tester.md`
Portable source: `docs/governance/antigravity/skills/bop-qa-and-regression.md`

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
6. Record **only** what was run in the completion report template (`docs/governance/REPORTING-TEMPLATES.md`).
7. Update `docs/governance/BOP-PROJECT-CONTROL.md` once at final implementation and QA completion (Section C `QA evidence` and `Scope A impl status`, plus Section F if risks/issues changed) with the recorded results.

## Constraints

- Never claim untested workflows
- Test file presence != pass
- Green tests != PO acceptance

## Expected output

Evidence block for Antigravity completion report.

## Completion checklist

- [ ] AC coverage mapped
- [ ] Commands and results recorded
- [ ] Browser section honest (run or not performed)
- [ ] Failures listed with repro notes
