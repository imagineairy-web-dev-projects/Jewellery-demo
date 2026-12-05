# BOP — Agent and Governance Index

Lightweight entry point for Cursor. **Do not duplicate** rules or skills here — follow the links.

## Authority and process

- Rules: `.cursor/rules/` (01–05)
- Status model: `docs/governance/STATUS-MODEL.md`
- Project control: `docs/governance/BOP-PROJECT-CONTROL.md`
- Workflow: `docs/governance/WORKFLOW-AND-HANDOVER.md`
- Reports: `docs/governance/REPORTING-TEMPLATES.md`
- Product docs index: `docs/product/README.md`

## Cursor agents

| Agent | Use for |
|-------|---------|
| `bop-product-strategist` | Product scope, module definition, commercial ERP product thinking |
| `bop-specification-reviewer` | Pre-PO specification review |
| `bop-documentation-governance` | Registers, indexes, progress notes |

## Cursor skills

| Skill | Use for |
|-------|---------|
| `/bop-product-strategist` | Role router → agent + operational skills |
| `/bop-product-specification` | Write/update module specifications |
| `/bop-specification-review` | Spec completeness and consistency review |
| `/bop-documentation-governance` | Control doc and documentation hygiene |

## Antigravity

Portable playbooks (not native IDE config): `docs/governance/antigravity/`

## Hard limits

- Cursor: no application code.
- Antigravity: no independent product scope redefinition.
- Only implement modules whose specification is Product Owner Approved (see `docs/governance/BOP-PROJECT-CONTROL.md`; e.g., CM-05 is PO Approved & Accepted, while CM-12 is awaiting PO Approval and not authorised).
