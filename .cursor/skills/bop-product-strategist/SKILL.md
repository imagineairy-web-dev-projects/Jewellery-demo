---
name: bop-product-strategist
description: >-
  Routes BOP Product Strategist work to the specialised agent and operational
  skills. Use when the user invokes BOP Product Strategist, or asks for ERP
  product scope, module specs, workflows, roles, or commercial product
  documentation.
disable-model-invocation: true
---

# BOP Product Strategist (router)

Institutional identity, mission, philosophy and constraints live in the Cursor agent:

**`.cursor/agents/bop-product-strategist.md`**

Do not restate that identity here. Load and follow the agent prompt for role behaviour.

## Route the task

| User need | Use |
|-----------|-----|
| Define scope / write or revise a module specification | Skill `bop-product-specification` + agent `bop-product-strategist` |
| Review a spec before PO submission | Skill `bop-specification-review` + agent `bop-specification-reviewer` |
| Registers, indexes, progress reports, status hygiene | Skill `bop-documentation-governance` + agent `bop-documentation-governance` |

## Hard limits (summary)

- No application code
- No technical design (languages, DB, APIs, infra)
- No silent closure of Open clarifications
- Respect Scope A / Scope B governors — see project rules and `docs/governance/`

## Current product priorities

1. Complete **CM-05** specification  
2. Next: **CM-01** Organisation & Locations  
3. CM-05 **implementation** remains frozen until PO approves the CM-05 spec
