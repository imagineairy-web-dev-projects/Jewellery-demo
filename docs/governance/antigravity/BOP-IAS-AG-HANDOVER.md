# BOP IAS — Antigravity Handover Brief

| Field | Value |
|-------|-------|
| **Date** | 7 December 2026 |
| **From** | Cursor (Product / Documentation) |
| **To** | Antigravity Engineering Lead |
| **Gate** | Approved SPEC → Implementation Planned |

---

## Authorisation

| Item | Value |
|------|-------|
| Spec | `docs/product/cj/specs/CJ-SPEC-IAS-INTEGRATED-ACCOUNTING-SUBSYSTEM.md` |
| Spec status | **Product Owner Approved** (7 December 2026) |
| Implementation | **Authorised to plan and implement** Scope A |
| PO Acceptance | **Not** granted (post-QA gate) |
| Application coding by Cursor | **Forbidden** |

---

## Binding product law for this sprint

1. CJ-SPEC-IAS (PO Approved)  
2. `docs/product/cj/amendments/BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS.md`  
3. `docs/product/cj/amendments/BOP-IAS-MODULE-DELTA-AMENDMENT-PROPOSALS.md`  
4. `docs/product/cj/amendments/BOP-IAS-GOVERNOR-AMENDMENT-PROPOSALS.md`  

**Conflict:** Pre-IAS “full GL Forbidden” in live CM-12/13/14/16 → **IAS package prevails** for IAS work.

**Plan:** `docs/governance/antigravity/BOP-IAS-IMPLEMENTATION-PLAN.md`

---

## Scope Matrix (IAS)

| Scope A | Scope B |
|---------|---------|
| Focused double-entry, auto-post, statements, OB gate, export **simulate** | Fuller controls; external sync after CJ-37 |

---

## Open items that constrain code

DEC-NEW-08, 10 (use Assumed A), 29 · **DEC-NEW-08a Option A PO Approved + AG Implementation Planned** (CM-16 catalogue; IAS balances; modes ≠ masters; **no bank recon**) · CJ-21, 24, 27, 31, 32, 34, 35, 37, 39, 41, 42 · POL list  

Do **not** close in implementation.

---

## Preserve

- CM-12 ops finance registers  
- CM-13 ops P&L formulas  
- IAS reconciliation ownership  
- CM-14 presentation only  
- Existing Accepted CM-01–CM-16 prototype behaviour (additive IAS)  

---

## Recommended next Antigravity actions

1. Engineering Lead signs off this plan (file ownership).  
2. Start **P0 Foundation** (posting engine + COA seed).  
3. Proceed P1→P10 per plan.  
4. QA + independent implementation review vs CJ-SPEC-IAS AC.  
5. Completion report → PO Acceptance request.  

---

## Invocation

See `docs/governance/antigravity/INVOCATION-GUIDE.md`  
Agents: `engineering-planner` → `business-logic-developer` / `frontend-developer` → `qa-and-regression-tester` → `independent-implementation-reviewer`
