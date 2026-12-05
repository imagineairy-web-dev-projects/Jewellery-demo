# BOP Reporting Templates

Use these blocks verbatim in submissions. Keep reports concise and evidence-based.  
**Never claim a workflow was tested unless it was actually tested.**

---

## 1. Cursor — Specification submission

```markdown
## Specification submission

| Field | Value |
|-------|-------|
| Specification name / version | |
| Modules covered | |
| Documents referenced | |
| Self-review result | Pass / Pass with notes / Fail |
| Dependencies | |
| Unresolved decisions | |
| Acceptance criteria | (summary or link to spec section) |
| Readiness status | Specification In Progress / Specification Review / Ready for PO Approval |

### Notes
- …
```

---

## 2. Antigravity — Implementation completion

```markdown
## Implementation completion report

| Field | Value |
|-------|-------|
| Module | |
| Specification version | |
| Implementation summary | |
| Agents used and responsibilities | |
| Files created or modified | |
| Automated test results | Not run / command + summary |
| Regression test results | Not run / command + summary |
| Browser-level verification | Not performed / scenarios + result |
| Known limitations | |
| Outstanding issues | |
| Commit hash and branch | |
| Acceptance readiness | Ready / Not ready (reasons) |

### Evidence links
- …
```

---

## 3. Cursor — Progress / governance note (optional)

```markdown
## Governance progress note

| Field | Value |
|-------|-------|
| Date | |
| Modules / docs touched | |
| Register updates | |
| Escalations raised | |
| Blockers | |
```

---

## 4. Independent implementation review (Antigravity)

```markdown
## Implementation review vs specification

| Field | Value |
|-------|-------|
| Module / spec version | |
| Verdict | Compliant / Gaps / Blocked |
| Missing functionality | |
| Duplicated logic / integration issues | |
| Business-rule compliance | |
| Defects (with evidence) | |
```
