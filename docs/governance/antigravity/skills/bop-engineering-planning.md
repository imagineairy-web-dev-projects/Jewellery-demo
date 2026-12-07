# Skill — bop-engineering-planning

## Purpose

Plan implementation and agent delegation from an approved module specification.

## When to invoke

- Immediately after Product Owner approves a CJ-SPEC
- Before any coding sprint for that module
- When re-planning after a blocked dependency

## Required inputs

- Approved spec path
- Scope Matrix obligations for the module
- Dependency / shared-contract notes
- Current freeze list (CM-05 frozen until approved)

## Execution procedure

1. Confirm spec is Product Owner Approved; abort if not.
2. Extract capabilities, workflows, rules and acceptance criteria in Scope A depth.
3. Map to files likely touched; propose exclusive ownership.
4. Sequence tasks (foundation → UI → transactions → integration → QA).
5. List integration risks and Open clarifications that constrain demos.
6. Define QA expectations (suites + browser scenarios).
7. Publish plan for Engineering Lead sign-off.

## Constraints

- No coding in this skill
- No scope expansion
- Respect CM-05 freeze

## Expected output

Implementation plan document or control-doc note with tasks, owners, files, risks, test plan.

## Completion checklist

- [ ] Spec approval confirmed
- [ ] File ownership non-overlapping
- [ ] Sequence and risks listed
- [ ] QA expectations defined
- [ ] Freeze constraints checked
