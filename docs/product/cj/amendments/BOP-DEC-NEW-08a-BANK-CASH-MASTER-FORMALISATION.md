# BOP — DEC-NEW-08a Bank/Cash Account Master Formalisation Pack

| Field | Value |
|-------|-------|
| **Date** | 8 December 2026 |
| **Role** | BOP Product Strategist |
| **Decision** | **DEC-NEW-08a Option A** — CM-16 owns Bank/Cash Account Master catalogue |
| **Authority** | PO direction 8 December 2026 (formalise) · **PO Approved amendment pack** 8 December 2026 · **AG Implementation Planned** authorised |
| **Implementation** | **Implementation Planned** — Antigravity authorised to implement Bank/Cash Account Master per approved CM-16 / IAS / S3-f (modes ≠ masters; no bank recon while DEC-NEW-08 Open) |
| **Spec Reviewer final verdict** | **Pass** (after remediation of F-01…F-07; residual Notes N-01/N-02 tidied) |
| **PO amendment-pack status** | **Product Owner Approved** (8 December 2026) |

---

## 1. Decision resolution (clarification)

| Item | Resolution |
|------|------------|
| **DEC-NEW-08a** | **Approved — Option A (CM-16)** |
| Balances / postings / Cash Book / Bank Book / OB | **IAS** |
| Payment modes | Remain **CFG-026** / CM-10–CM-12 consume — **≠** Bank/Cash Account Masters |
| Commercial product | Must support **multiple** cash accounts and **multiple** bank accounts |
| Scope A | Catalogue **not** mandatory; **pooled Cash (1000) / Bank (1010)** retained |
| Bank reconciliation | Remains **Open DEC-NEW-08** — not part of this decision |
| Technical design (master↔control GL linkage) | **Engineering** — out of product SPEC |

Recorded in: `docs/analysis/BOP-ACCOUNTING-PO-DECISIONS.md`, Clarification Register §14 programme cross-ref (no new CJ-* invent), `BOP-PROJECT-CONTROL.md` Decision Register, CM-16 §16.3.

---

## 2. Documents updated

| Document | Change summary |
|----------|----------------|
| `CJ-SPEC-CM-16-…` | CFG-028/029, WF-CM16-11, ownership, Scope B AC20–23, Scope A exclusion AC15, §16.3 |
| `CJ-SPEC-IAS-…` | Owner Confirmed CM-16; AE-020a–c; IAS-AC-11a–d; Scope A pooled retained |
| `CJ-C2-…` | Config catalogue + CM-16 section rows |
| `CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md` | CM-16 + cross-cutting rows |
| `CJ-CLARIFICATION-REGISTER.md` | §14 programme DEC-NEW-08a Answered |
| `BOP-ACCOUNTING-PO-DECISIONS.md` | 08a Approved |
| `BOP-ACCOUNTING-MODULE-IMPACT-MATRIX.md` | R-29 Settled |
| S1 / S3 IAS amendment proposals | 08a wording + S3-f 2a CM-10/12 follow-on |
| `BOP-PROJECT-CONTROL.md` | Decision + changelog |
| AG IAS handover / implementation plan | Scope A no multi-master build |

---

## 3. Initial specification review

| Field | Value |
|-------|-------|
| Review round | **Initial** |
| Specs under review | CJ-SPEC-CM-16 (08a amendment) · CJ-SPEC-IAS (08a amendment) |
| Reviewer | `bop-specification-reviewer` (read-only) |
| Verdict | **Pass with notes** |
| Findings | F-01…F-07 (0 Major; 3 Minor; 4 Note) — see §4 |

---

## 4. Remediation log

| ID | Finding (initial) | Severity | Strategist action | Status |
|----|-------------------|----------|-------------------|--------|
| F-01 | IAS modes owner “CM-16 / CM-12” ambiguous | Minor | IAS §4 → CM-16 owns CFG-026; CM-10/CM-12 consume | **Done** |
| F-02 | CM-10/CM-12 consumer SPECs lag CFG-028 | Minor | §19 follow-on note + S3-f item **2a** | **Done** |
| F-03 | WF cutover gate not tied to CFG-029 | Minor | Gate labelled **[Assumed]** under CFG-029; CFG-029 includes readiness gate | **Done** |
| F-04 | Optional fields / Unallocated look closed | Note | Marked **[Assumed]**; §16.2 hygiene; does not close DEC-NEW-29 | **Done** |
| F-05 | “dimension” engineering flavour in IAS §5.3 | Note | Wording → “per-master split” | **Done** |
| F-06 | Pack vs decision approval framing | Note | Pack distinguishes decision Approved vs review Pass; specs defer consumer bodies | **Done** |
| F-07 | Deactivate-not-delete not in AC | Note | Scope B **AC23** added | **Done** |
| N-01 | Resolved 08a row under Assumed heading | Note | Moved to CM-16 **§16.3** | **Done** |
| N-02 | AE-020b Unallocated Assumed label | Note | Added **[Assumed]** + DEC-NEW-29 non-closure | **Done** |

---

## 5. Final specification review

| Field | Value |
|-------|-------|
| Review round | **Final** (post F-01…F-07) |
| Reviewer | `bop-specification-reviewer` (read-only) |
| Verdict | **Pass** |
| Residual notes | N-01/N-02 optional editorial — tidied by Strategist after Pass |
| Further Strategist edits required for pack? | **No** |

### Submission self-review (final)

| Field | Value |
|-------|-------|
| Specification name / version | DEC-NEW-08a Option A formalisation — CJ-SPEC-CM-16 + CJ-SPEC-IAS (8 Dec 2026) + S3-f 2/2a |
| Modules covered | CM-16 (catalogue Scope B); IAS (balances/books/OB; Scope A pooled) |
| Self-review result | **Pass** |
| Dependencies | CFG-028/029 ↔ AE-020a–c / IAS-AC-11a–d; S3-f 2a CM-10/12 follow-on; DEC-NEW-08 Open |
| Unresolved decisions | See §6 |
| Acceptance criteria | CM-16 AC15 + AC20–23; IAS-AC-11a–d; CM16-IAS-03 |
| Readiness status | **Product Owner Approved** (amendment pack 8 Dec 2026); **AG Implementation Planned** |

---

## 6. Unresolved decisions (escalate to PO only)

| ID | Topic | Blocking for 08a formalisation? |
|----|-------|----------------------------------|
| **DEC-NEW-08** | Bank reconciliation Yes / Phase 2 / Never | **No** — explicitly separate |
| **DEC-NEW-10** | Purchase recognition | **No** |
| **DEC-NEW-29** | OB cutover method detail | **No** for ownership; later for deep commercial cutover UX — safeguarded via CFG-029 / AE-020b |
| CM-10 / CM-12 consumer SPEC body amendments | Settlement must identify Active master commercially | **No** for 08a — tracked as S3-f **2a** follow-on |
| CJ-* / POL Opens in IAS §14 / CM-16 §16.1 | Various | **No** — unchanged; no Register closures |

No new business rules invented beyond approved Option A direction.

---

## 7. Completion report (concise)

| Field | Value |
|-------|-------|
| Outcome | **DEC-NEW-08a Option A formalised** and **PO Approved**; AG **Implementation Planned** |
| Ownership | Catalogue = **CM-16**; balances/books/OB = **IAS**; modes = CFG-026 (separate) |
| Review | Initial **Pass with notes** → remediate → final **Pass** → **PO Approved** |
| Escalations | DEC-NEW-08 / 10 / 29 remain Open; S3-f 2a consumer deltas in scope of AG build |
| Next | Antigravity implements per approved SPECs (prompt below in PO chat); bank recon remains DEC-NEW-08 Open — **do not build** |

---

*End of DEC-NEW-08a formalisation pack.*
