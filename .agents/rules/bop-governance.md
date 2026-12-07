---
description: Lean BOP governance, slice-inspection, QA, and orchestration rules
---

# BOP Governance Rules (Antigravity)

Aligned with `.cursor/rules/` (01–05), `BOP-PROJECT-CONTROL.md`, `STATUS-MODEL.md`, and `REPORTING-TEMPLATES.md`.

## 1. Non-Negotiable Rules
- **Approved specs are truth:** Implement only PO-Approved `CJ-SPEC` modules (`BOP-PROJECT-CONTROL.md`: CM-01–CM-10 Accepted, CM-11 Acceptance Pending, CM-12 not authorised).
- **No unauthorized rule changes:** Never silently alter business, financial, inventory, transaction, or accounting logic, or close Open clarifications in code.
- **Architecture & scope:** Preserve Scope A (HTML/CSS/Vanilla JS), existing architecture, and role boundaries (Cursor = specs/docs; Antigravity = impl/QA/reports). Record material implementation decisions.
- **Mandatory QA:** Trace work to spec ACs; run `node tests/...`, adjacent regression, and browser checks when available. Never report tests as passed unless executed.
- **Escalate (Rule 5)** to PO/ChatGPT on spec conflicts, blocking Open items, inventory/cost/revenue/profitability changes, new shared contracts, permissions, or major architecture.

## 2. Docs & Source Inspection
- Read `BOP-PROJECT-CONTROL.md` and `CJ-SPEC`s on demand; consult `STATUS-MODEL.md` / `REPORTING-TEMPLATES.md` only when reporting.
- Update `BOP-PROJECT-CONTROL.md` **once** at final impl/QA completion (exceptional events excepted). Never mark `PO acceptance` as `Accepted`.
- Use `.agents/skills/` directly; skip `docs/governance/antigravity/` unless a role card is needed.
- **Slice-read only:** Never read `js/core/transactions.js` or `js/core/seed.js` in full without documented reason. Search first; read ~50–150 lines and expand only as dependencies require.

## 3. Lean Orchestration
- Main agent handles planning and implementation; invoke `qa-and-regression-tester` for independent QA where appropriate, and `independent-implementation-reviewer` for high-risk, financial, complex, or cross-module changes. Use parallel subagents only for genuinely separable work.
