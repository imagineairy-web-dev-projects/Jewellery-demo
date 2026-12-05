# Antigravity Invocation Guide

Portable instructions for running specialised engineering roles without native Antigravity config.

## 1. Start a task

1. Confirm the module’s **specification is Product Owner Approved** (see `BOP-PROJECT-CONTROL.md`).
2. If the module’s spec is not PO Approved (e.g. **CM-12**), stop — implementation is not authorised.
3. Copy or `@`-attach:
   - One **agent** playbook from `agents/`
   - One **skill** playbook from `skills/`
4. Provide inputs: approved spec path, Scope A obligations, open clarifications, file-ownership plan.

## 2. Recommended pairings

| Work | Agent | Skill |
|------|-------|-------|
| Break down an approved spec | `engineering-planner` | `bop-engineering-planning` |
| UI screens (HTML/CSS/JS) | `frontend-developer` | `bop-module-implementation` |
| Shared state, transactions, validations | `business-logic-developer` | `bop-module-implementation` + `bop-integration-management` |
| Shared contracts / cross-module | Engineering Lead + `business-logic-developer` | `bop-integration-management` |
| Automated / browser / regression | `qa-and-regression-tester` | `bop-qa-and-regression` |
| Spec vs impl review | `independent-implementation-reviewer` | `bop-implementation-review` |

## 3. Current authorised work

Check `docs/governance/BOP-PROJECT-CONTROL.md` for live module status (CM-01–CM-10 are PO Accepted including CM-05; CM-11 is Acceptance Pending; CM-12 is awaiting PO Approval and not authorised for implementation).

## 4. Finish a task

1. Integrate under Engineering Lead ownership.
2. Run QA skill; record only real results.
3. Run independent review skill.
4. File completion report using `docs/governance/REPORTING-TEMPLATES.md`.
5. Ask Documentation Governance / update control doc statuses with evidence.

## 5. If native Antigravity agents appear later

Map these Markdown playbooks into that format without changing responsibilities. Keep this folder as the source of truth until then.
