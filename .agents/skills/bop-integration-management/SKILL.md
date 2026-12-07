---
name: bop-integration-management
description: >-
  Integrate modules through shared business state and transaction contracts without
  duplicating masters or breaking dependent screens. Use before dependent module
  coding when contracts are unclear, after slices touching js/core/*, or when
  cross-module workflows are affected.
---

# BOP Integration Management

Role pairing: Engineering Lead + `docs/governance/antigravity/agents/business-logic-developer.md`
Portable source: `docs/governance/antigravity/skills/bop-integration-management.md`

## Purpose

Integrate modules through shared business state and transaction contracts without duplicating masters or breaking dependent screens.

## When to invoke

- Before dependent module coding when contracts are unclear
- After Frontend / Business Logic slices that touch `js/core/*`
- When cross-module workflows (e.g. PO -> GRN -> inventory) are affected — only for PO Approved specs

## Required inputs

- Owning-module rules from approved specs
- Dependency report (CM-01->CM-05) where relevant
- Planned shared fields / transaction events
- File ownership map

## Execution procedure

1. Identify the single owner of each master and posting event.
2. Agree contracts (events, fields, status transitions) before dependents code against them.
3. Ensure UI pages consume shared state rather than private copies.
4. Verify cancellation / completion side effects remain in the owning module.
5. Document contracts in the plan or completion report.
6. Escalate new shared structures (Rule 5) rather than inventing them silently.

## Constraints

- Antigravity owns final integration
- Do not implement changes for unapproved specs (e.g., CM-12 while awaiting PO approval)
- Do not duplicate supplier/product/PO ledgers

## Expected output

Contract notes, integration fixes, risk list for QA.

## Completion checklist

- [ ] Owners clear per entity/event
- [ ] No duplicate stores introduced
- [ ] Dependents informed
- [ ] Escalations raised if new contracts needed
