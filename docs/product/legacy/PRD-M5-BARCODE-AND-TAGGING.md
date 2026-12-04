# PRD-M5 — Barcode & Tagging

**Product:** BOP — Back Office Portal  
**Document type:** Product Requirements Document (module-level)  
**Module:** M5 — Barcode & Tagging (per [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md))  
**Audience:** Product, UX, Engineering, QA, Documentation  
**Role:** Product Strategist / Product Manager  
**Date:** 19 July 2026  
**Position in suite:** Module PRD, derived under the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md) (C4 intentionally deferred)  

**Purpose:** Define **what** the Barcode & Tagging module must do as a business product — establishing the unique physical identity of every jewellery piece and making it traceable across its lifecycle. It does **not** describe how the module is built: no architecture, UI design, APIs, database, or RBAC.

**Module philosophy.** Inventory (M2) answers *"what stock exists?"*. Barcode & Tagging answers *"which exact physical piece is this?"*. **M5 owns identity only** — it does not own stock, valuation, inventory status, or custody.

**Boundary statement.** This PRD stays entirely within the M5 boundary defined by C2. Responsibilities of Inventory (M2), Product & Catalogue (M4), Sales (M6), Procurement (M1), Accounts (M10), Pricing & Metal Rate (M9), and Stock Operations (M3) are **referenced, never redefined**.

---

## Governance and Sources

| Source | Used for |
|--------|----------|
| [C1 — Product Definition](./C1-PRODUCT-DEFINITION.md) | Scope, principles, operating models |
| [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md) | M5 purpose, responsibilities, records, boundaries |
| [C3 — Roles & Permissions](./C3-ROLES-AND-PERMISSIONS.md) | Roles interacting with Barcode & Tagging |
| [PRD-M2 — Inventory Management](./PRD-M2-INVENTORY-MANAGEMENT.md) | Neighbouring inventory behaviour and boundary |
| [Product Intelligence Report](../layer-0/BOP-PRODUCT-INTELLIGENCE.md) | Validated prototype facts (Print Barcode) |
| [Business Workflow Catalogue](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) | Validated Print Barcode process |
| [Business Capability Catalogue](../layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md) | Validated Barcode capability |
| [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) | Barcode rules (BR-023–BR-033) |
| [Documentation Consistency Review](../layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md) | Locked canonical terms |

**Evidence markers** (as established in C1):

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 |
| **[Planned]** | Reasonable commercial direction, not yet implemented |

The prototype demonstrated tag printing from a GRN with in-session mock data, simulated print output, and no persistence (Layer 0 Demo Limitations). Tag preview, template/printer selection, label options, per-item copies, label status, save-draft-queue, single/selected/all printing, and custom barcode addition are **[Validated]** as behaviour. Actual print output, unique barcode **generation**, duplicate prevention, and persistence are **[Planned]**.

---

## 1. Module Overview

**Purpose.** Establish the unique physical identity of every jewellery piece through barcodes and jewellery tags linked to received goods, and make that identity printable, verifiable, and traceable. (C2 M5.)

**Business value.** Pieces can be identified reliably on the shop floor; the receipt record is linked to the physical piece; labelling errors are reduced through preview; hallmark (HUID) and retail (MRP) presentation are supported on the tag. (C1 §4 traceability; C2 M5.)

**Scope (owned by M5).**
- Physical identity: barcode/tag identity for each piece — issuance **[Validated]**, unique value **generation** **[Planned]**
- Jewellery tag design and label templates — **[Validated]**
- Tag preview and label content options (MRP, HUID) — **[Validated]**
- Per-item label copies — **[Validated]**
- Tag printing: selected, all, and single-item immediate — **[Validated]** behaviour
- Label print status (Pending, Printed) — **[Validated]**
- Save draft print queue — **[Validated]**
- Custom barcode item addition — **[Validated]**
- Barcode search / tag verification (scan to identify) — **[Validated]** (in-list); broader verification **[Planned]**
- Reprint and tag replacement — reprint **[Validated]**; formal replacement **[Planned]**
- Duplicate-identity detection — **[Planned]**

**Out of scope (referenced, not owned).**
- Stock existence, status, valuation, custody → **M2 Inventory**
- Item definitions (category, purity, description) → **M4 Product & Catalogue**
- Selling / scanning to sell → **M6 Sales**
- Purchasing → **M1 Procurement**
- Transfers, counts, adjustments → **M3 Stock Operations**
- Financial posting → **M10 Accounts**
- Pricing / MRP value definition → **M9 Pricing & Metal Rate**
- Printer/station registry and default configuration → **M13 System Administration & Governance**

**C2 ownership reference.** M5 owns the records: label/jewellery tag definition and template selection, print queue / print batch, and label print status.

---

## 2. Business Objectives

**Why barcode identity exists.** High-value jewellery pieces are individually distinct and must be identifiable as *this exact piece* on the shop floor, at sale, and throughout their lifecycle. Identity is the bridge between the receipt record and the physical object. (C1 §4; C2 module philosophy.)

**Problems solved (C1 §4).**
- Pieces that cannot be reliably identified on the shop floor
- Weak link between the goods-receipt record and the physical piece
- Labelling errors and inconsistent tag content
- No structured way to reprint or replace a lost/damaged tag

**Success criteria.**
1. Every received piece can be given a unique physical identity and a printed tag. Issuance/printing **[Validated]**; unique generation & duplicate prevention **[Planned]**.
2. Tag content (barcode, item code, description, purity, weights, optional MRP/HUID, brand) is correct and previewable before printing. **[Validated]**
3. The business can distinguish pieces still awaiting tags (Pending) from labelled pieces (Printed). **[Validated]**
4. A tag can be reprinted or replaced without creating a conflicting identity. Reprint **[Validated]**; controlled replacement **[Planned]**.
5. A scanned tag reliably identifies the exact piece. In-list scan **[Validated]**; full verification **[Planned]**.

---

## 3. Users

Roles from C3 that interact with Barcode & Tagging, and why. (Authority and permissions are defined in C3, not here.)

| Role (C3) | Why they use Barcode & Tagging |
|-----------|-------------------------------|
| **R4 Inventory Executive** (primary owner) | Issues identity and prints jewellery tags for received pieces; reprints single tags. **[Validated]** primary user of Print Barcode. |
| **R2 Store / Branch Manager** (oversight) | Oversees labelling completeness (Pending vs Printed) and authorises exceptions such as reprints/replacements. |
| **R5 Sales Executive** (consumer) | Scans a tag to identify the exact piece during selling (selling itself is M6). |
| **R8 Auditor / Compliance Reviewer** | Reviews identity and print history for accuracy and duplicate prevention. |
| **R7 System Administrator** (configuration provider) | Provides the available printers/stations and default label calibration (configuration owned by M13). |

---

## 4. Business Processes

Business behaviour of each Barcode & Tagging process. (Behaviour only.)

### 4.1 Barcode / Identity Generation & Assignment
A unique physical identity (barcode) is established for a piece and assigned to it, so the piece can be referenced as a distinct physical object. In the prototype, pieces carry a barcode and tags are issued against them; automatic unique generation and duplicate prevention are **[Planned]**.

### 4.2 Tag Creation (Design & Content)
A jewellery tag is composed from a chosen label template and the piece's identity and attributes, with optional MRP and HUID lines and the business brand. **[Validated]**

### 4.3 Tag Printing
Tags are printed from a print session sourced from a selected GRN: selected items, all items, or a single item immediately. Printing marks items as Printed. **[Validated]** behaviour (output simulated in prototype).

### 4.4 Label Status Tracking
Each item in a print session carries a **label status** of Pending or Printed — a print/identity status owned by M5, distinct from the **stock status** owned by M2. **[Validated]** (BR-026).

### 4.5 Reprinting & Tag Replacement
An individual tag may be reprinted immediately (e.g. for verification or a damaged label). Controlled replacement of a lost/damaged tag without creating a conflicting identity is **[Planned]**. **[Validated]** single reprint (BR-032).

### 4.6 Custom Barcode Addition
An additional custom barcode item may be added to the print list beyond the GRN-loaded items, for occasional labelling needs. **[Validated]** (BR-033).

### 4.7 Barcode Search & Tag Verification
An existing physical tag can be scanned to find and select the corresponding item in the print list; broader verification that a scanned identity resolves to exactly one piece is **[Planned]**. **[Validated]** in-list scan.

---

## 5. Functional Requirements

Each requirement: Purpose · Business behaviour · Expected outcome · Preconditions · Postconditions · Business exceptions · Business constraints · Acceptance criteria. No technical design.

---

### FR-M5-01 — Select GRN as Print Source
**Purpose.** Ensure tags are issued against received goods, not as unlinked labelling.  
**Business behaviour.** The user selects a supplier and a Goods Received Note as the source; both Draft and Completed GRNs are valid sources. The Received Date is inherited from the GRN and is read-only. **[Validated]**  
**Expected outcome.** A print session is anchored to a specific GRN.  
**Preconditions.** At least one GRN exists (M2).  
**Postconditions.** Items can be loaded for labelling (FR-M5-02).  
**Business exceptions.** None material; a GRN with no items yields nothing to label.  
**Business constraints.** BR-023 (start from GRN), BR-024 (Draft or Completed), BR-025 (received date from GRN). The GRN is **owned by M2**; M5 only references it.  
**Acceptance criteria.**
- A print session cannot begin without a selected supplier and GRN.
- Both Draft and Completed GRNs can be selected as sources.
- Received Date is populated from the GRN and cannot be edited in the print session.

---

### FR-M5-02 — Load & Review Items for Labelling
**Purpose.** Bring the GRN's pieces into the labelling review.  
**Business behaviour.** Items load from the selected GRN into a review list showing barcode, description, category, purity, gross/net weight, and label status; items can be filtered/searched within the GRN. **[Validated]**  
**Expected outcome.** A reviewable list of pieces eligible for tagging.  
**Preconditions.** A GRN is selected (FR-M5-01).  
**Postconditions.** Items are available for selection (FR-M5-04).  
**Business exceptions.** A GRN may have items already Printed and items still Pending.  
**Business constraints.** Item attributes (category, purity, description) are **defined by M4**; weights originate on the piece (M2/GRN). M5 displays them for labelling; it does not define them.  
**Acceptance criteria.**
- Items load from the selected GRN with barcode, attributes, weights, and label status.
- Items can be filtered/searched within the loaded GRN.

---

### FR-M5-03 — Barcode Identity Generation & Assignment
**Purpose.** Give each physical piece a unique identity.  
**Business behaviour.** A unique barcode identity is established for and assigned to each piece so it can be referenced as a distinct object. In the prototype, pieces already carry a barcode used for tagging; automatic generation of a unique value with duplicate prevention is a commercial requirement. Issuance **[Validated]**; unique generation **[Planned]**.  
**Expected outcome.** Every piece has exactly one unambiguous identity.  
**Preconditions.** A piece exists (received via M2).  
**Postconditions.** The identity is available for tag creation and later verification.  
**Business exceptions.** A piece without a valid identity must not proceed to become sellable/traceable without one being assigned.  
**Business constraints.** Identity must be unique across the business (see FR-M5-13). M5 owns identity; the **piece and its stock reality are owned by M2**.  
**Acceptance criteria.**
- Each piece can be assigned a barcode identity.
- The system is expected (commercially) to prevent assigning a duplicate identity (FR-M5-13).

---

### FR-M5-04 — Select Items & Set Label Copies
**Purpose.** Make print volume intentional and per-piece appropriate.  
**Business behaviour.** The user selects one or more items and may set the number of label copies per selected item; a running total of label copies is shown. Print actions become available only after at least one item is selected. **[Validated]**  
**Expected outcome.** A deliberate print selection with correct copy counts.  
**Preconditions.** Items are loaded (FR-M5-02).  
**Postconditions.** Selection is ready to print or save as a draft queue.  
**Business exceptions.** An empty selection keeps print/save actions unavailable.  
**Business constraints.** BR-027 (selection required), BR-028 (copies per item; total is the sum).  
**Acceptance criteria.**
- Print and save-queue actions are unavailable until an item is selected.
- A per-item copy count can be set and the total label copies equals the sum.

---

### FR-M5-05 — Tag Design, Template & Content Options
**Purpose.** Produce correct, business-appropriate jewellery tags.  
**Business behaviour.** A label template is chosen (e.g. Dual Wing Jewellery Tag, Single Label, Hang Tag). Tag content includes barcode, item code, description, purity, gross/net weight, and the business brand; MRP and HUID may each be optionally included. **[Validated]**  
**Expected outcome.** A tag definition ready to preview and print.  
**Preconditions.** Items selected (FR-M5-04).  
**Postconditions.** Tag is previewable (FR-M5-06).  
**Business exceptions.** MRP/HUID lines are omitted when disabled.  
**Business constraints.** BR-029 (MRP optional), BR-030 (HUID optional). The **MRP value** is sourced from **M9**; **HUID** is a hallmark identity of the piece (from the piece/item record, M2/M4). M5 owns only whether/how they appear on the tag and the tag design.  
**Acceptance criteria.**
- A label template can be selected from the supported set.
- MRP and HUID can each be independently included or excluded, and the tag reflects the choice.
- The tag shows barcode, item code, description, purity, weights, and brand.

---

### FR-M5-06 — Tag Preview
**Purpose.** Let operators verify tag content before committing print volume.  
**Business behaviour.** A live preview shows the tag as it will print, reflecting template and content options. **[Validated]**  
**Expected outcome.** Confidence that the printed tag is correct.  
**Preconditions.** An item is selected and a template chosen.  
**Postconditions.** The operator proceeds to print or adjusts options.  
**Business exceptions.** None material.  
**Business constraints.** Preview reflects only M5-owned tag content and referenced attributes; it defines no pricing or stock behaviour.  
**Acceptance criteria.**
- The preview reflects the selected template and MRP/HUID choices.
- The preview matches the content that will be printed.

---

### FR-M5-07 — Printer & Calibration Selection for a Print Job
**Purpose.** Direct tags to the correct device with correct alignment.  
**Business behaviour.** For a print job, the user selects a destination printer and may adjust label calibration (offsets, print darkness/density, sensor type). **[Validated]**  
**Expected outcome.** Tags print to the intended device, correctly aligned.  
**Preconditions.** A print selection exists; printers/stations are available.  
**Postconditions.** The job is ready to print.  
**Business exceptions.** No connected station/printer prevents physical printing.  
**Business constraints.** The **registry of available printers/stations and default calibration is configuration owned by M13**; M5 owns the per-job choice of template and destination and job-level calibration.  
**Acceptance criteria.**
- A destination printer can be chosen for the job from those made available.
- Calibration options (offsets, density, sensor type) can be set for the job.

---

### FR-M5-08 — Print Labels & Update Label Status
**Purpose.** Issue physical tags and record what has been labelled.  
**Business behaviour.** The user can Print Selected, Print All Labels, or Print a single item immediately (Print Tag Now). Printing sets the affected items' label status to Printed. **[Validated]** behaviour (output simulated in prototype).  
**Expected outcome.** Tags are issued and label status reflects reality.  
**Preconditions.** At least one item selected (for selected/all); a specific row (for single print).  
**Postconditions.** Printed items are marked Printed; movement history in M2 records a "Tagged & Barcoded" stage.  
**Business exceptions.** Partial print (only selected items); single-item print for verification/reprint; a print failure should not falsely mark an item as Printed (**[Planned]** failure handling).  
**Business constraints.** BR-026 (Pending/Printed), BR-032 (single immediate print). Label status is an **M5 print status**, distinct from **M2 stock status**. The tagging stage is reflected in **M2** movement history (FR-M2-10).  
**Acceptance criteria.**
- Selected, all, and single-item printing are available per selection state.
- Printing updates label status to Printed for the printed items.
- Label status never changes the stock status owned by M2.

---

### FR-M5-09 — Save Draft Print Queue
**Purpose.** Allow labelling work to pause and resume.  
**Business behaviour.** After items are selected, the print queue (selection, copies, options) can be saved as a draft without printing, and resumed later. **[Validated]**  
**Expected outcome.** Prepared labelling work is not lost.  
**Preconditions.** At least one item selected.  
**Postconditions.** A draft queue is retained for later completion.  
**Business exceptions.** None material.  
**Business constraints.** BR-031 (save draft queue). Persistence of the saved queue is **[Planned]**.  
**Acceptance criteria.**
- A draft print queue can be saved after selection and reopened to continue.

---

### FR-M5-10 — Add Custom Barcode Item
**Purpose.** Handle occasional labelling outside loaded GRN lines.  
**Business behaviour.** After items are loaded, an additional custom barcode item can be added to the print list. **[Validated]**  
**Expected outcome.** A one-off tag can be prepared without a matching GRN line.  
**Preconditions.** Items are loaded (a print session is active).  
**Postconditions.** The custom item participates in selection and printing like other items.  
**Business exceptions.** A custom item must still receive a unique identity (FR-M5-03/13).  
**Business constraints.** BR-033 (custom barcode addition). A custom item does not create stock (M2) or an item definition (M4); it is a labelling entry only.  
**Acceptance criteria.**
- A custom barcode item can be added to the print list and printed.
- Adding a custom item does not create inventory stock or a catalogue item.

---

### FR-M5-11 — Barcode Search & Tag Verification
**Purpose.** Confirm which exact piece a tag identifies.  
**Business behaviour.** Scanning an existing physical tag finds and selects the matching item in the print list. Commercially, verification confirms a scanned identity resolves to exactly one piece. In-list scan **[Validated]**; full verification **[Planned]**.  
**Expected outcome.** A scanned tag reliably resolves to its piece.  
**Preconditions.** Items are loaded (for in-list selection); an identity exists (for verification).  
**Postconditions.** The correct piece is identified/selected.  
**Business exceptions.** A scanned code that matches no piece, or more than one, must be flagged (relates to FR-M5-13).  
**Business constraints.** Identity is M5-owned; the **piece** and its status are M2-owned. Scanning to **sell** is an **M6** activity that relies on this identity.  
**Acceptance criteria.**
- Scanning a tag selects the matching item in the list.
- A scan matching zero or multiple pieces is reported rather than silently resolved.

---

### FR-M5-12 — Reprint & Tag Replacement
**Purpose.** Reissue a tag without creating a conflicting identity.  
**Business behaviour.** A single tag can be reprinted immediately. A lost or damaged tag can be replaced under control so the piece retains one valid identity. Reprint **[Validated]**; controlled replacement **[Planned]**.  
**Expected outcome.** A piece always has a current, valid, unique tag.  
**Preconditions.** The piece has an assigned identity.  
**Postconditions.** A new physical tag exists; the piece's identity remains unique and unchanged (or is superseded under a controlled replacement).  
**Business exceptions.** Reprint/replacement of high-value pieces may require managerial authorisation (authority per C3 §5).  
**Business constraints.** BR-032 (single immediate print). Replacement must not create a duplicate active identity (FR-M5-13).  
**Acceptance criteria.**
- A single tag can be reprinted on demand.
- Replacing a tag does not produce a second active identity for the same piece.

---

### FR-M5-13 — Duplicate Identity Detection
**Purpose.** Guarantee identity uniqueness — the core promise of the module.  
**Business behaviour.** The system detects and prevents assigning or printing a barcode identity that already belongs to another piece. **[Planned]** (not demonstrated in the prototype).  
**Expected outcome.** No two pieces ever share an active identity.  
**Preconditions.** Identities are being generated/assigned (FR-M5-03) or printed (FR-M5-08).  
**Postconditions.** Only unique identities are issued.  
**Business exceptions.** A detected duplicate is blocked and raised for correction (event per §10).  
**Business constraints.** Uniqueness spans the whole business, including across branches and entities (C1 §7). Enterprise-level duplicate reporting is surfaced via **M11**.  
**Acceptance criteria.**
- An attempt to assign/print an already-used identity is blocked.
- A duplicate condition is reported for correction.

---

## 6. Business Rules

Barcode & Tagging rules are owned in Layer 0 [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) as **BR-023 through BR-033** and are **referenced, not redefined**, here.

| Area | Rules | Note |
|------|-------|------|
| Print source & session | BR-023, BR-024, BR-025 | Start from a GRN (M2); Draft/Completed both valid; received date inherited from the GRN. |
| Label status & selection | BR-026, BR-027 | Pending/Printed **label** status (M5), distinct from M2 stock status; selection required before printing. |
| Label content & copies | BR-028, BR-029, BR-030 | Copies per item; optional MRP (value from **M9**) and HUID (piece/item attribute). |
| Queue & printing | BR-031, BR-032 | Save draft queue; single immediate print. |
| Custom labelling | BR-033 | Custom barcode item beyond GRN lines. |

New commercial Barcode rules (e.g. unique-generation and duplicate-prevention rules for FR-M5-03/13) will be added by **extending Layer 0 `05`** per the roadmap — not in this PRD. This PRD introduces no new rule text.

---

## 7. Data Requirements

Business records only — purpose, ownership, lifecycle, relationships. No schema design.

| Record | Purpose | Ownership | Lifecycle | Key relationships |
|--------|---------|-----------|-----------|-------------------|
| **Barcode / identity** | The unique physical identity of a piece | M5 | Generated/assigned → active → superseded only via controlled replacement | Assigned to a stock piece (M2); referenced by Sales (M6) |
| **Barcode assignment** | The link between an identity and a specific piece | M5 | Created on assignment; must remain one-to-one | Identity ↔ stock piece (M2) |
| **Tag / label definition** | The composed tag (template + content) for a piece | M5 | Created for a print job; reflects current attributes | Uses item attributes (M4), weights (M2), MRP (M9), HUID (piece) |
| **Print batch / queue** | A prepared set of items and copies for printing | M5 | Draft queue → printed / discarded | Contains selected items from a GRN (M2) and custom items |
| **Print record** | Record of what was printed, when, and copies | M5 | Appended on each print/reprint | Links identity, tag, and print batch |
| **Label print status** | Whether a piece's tag is Pending or Printed | M5 | Pending → Printed (reprint keeps Printed) | Attached to a piece's labelling; distinct from M2 stock status |

M5 owns identity and labelling records only. It does **not** own the stock piece, its stock status, valuation, or custody (all M2).

---

## 8. User Experience Expectations

Business behaviour expectations only — no UI mockups or layouts.

- **Fast identity & tag generation.** Assigning identity and preparing tags for a shipment should be quick and low-effort. **[Validated]** intent.
- **Easy printing.** Selecting items, setting copies, previewing, and printing should be simple and forgiving.
- **Reliable scanning.** A tag should scan reliably and resolve to exactly one piece.
- **No duplicate identities.** Operators should be confident that every piece has one unique identity.
- **Clear labelling state.** Pending vs Printed should be obvious so nothing ships untagged.
- **Minimal operator effort.** Bulk and single actions, plus save-and-resume, should minimise repetitive work.
- **Confidence before print.** Preview should prevent wasted labels and mislabelled pieces.

---

## 9. Reporting Requirements

Barcode-owned reports only. Enterprise/cross-module reporting belongs to **M11**.

- Printed tags (by GRN, branch, operator, period) — **[Validated]** data; formal report **[Planned]**
- Unprinted / Pending items awaiting tags — **[Validated]** view; report **[Planned]**
- Print history / print batch log — **[Planned]**
- Reprint / replacement history — **[Planned]**
- Duplicate-identity detection report — **[Planned]** (see FR-M5-13)

Consolidated enterprise labelling analytics are **not** defined here (→ M11).

---

## 10. Notifications

Barcode-generated business **events** only. Notification delivery infrastructure belongs to **M12**.

- Barcode identity generated / assigned
- Tag printed
- Print failed (device/station error)
- Duplicate identity detected
- Tag reprinted / replaced
- Labelling station disconnected / reconnected

M5 defines *what events occur*; M12 owns *how* they are delivered and to whom.

---

## 11. Integration Expectations

Business interactions only — no APIs. M5 references these modules; it does not perform their work.

| Module | Business interaction |
|--------|----------------------|
| **M2 Inventory** | Tagging is sourced from received pieces on a GRN; identity is assigned to the stock piece; the tagging stage is reflected in M2 movement history; label status (M5) is distinct from stock status (M2). |
| **M4 Product & Catalogue** | Item attributes (category, purity, description) shown on tags are defined by M4. |
| **M6 Sales** | Sales scan a tag to identify the exact piece being sold; M5 provides reliable identity, M6 performs the sale. |
| **M1 Procurement** | Received goods (which tagging draws from) may originate from purchases; M5 references the GRN, not the purchase. |
| **M3 Stock Operations** | Identity persists through transfers, counts, and adjustments; M3 changes stock, M5 keeps identity constant. |
| **M11 Reporting & Insights** | M5 supplies labelling/identity data for consolidated reporting. |
| **M13 Administration & Governance** | Printer/station registry and default label calibration are configuration owned by M13; M5 consumes them for print jobs. |

---

## 12. Non-Functional Expectations

Business language only.

- **Identity uniqueness.** No two pieces may share an active identity — the module's foundational guarantee (FR-M5-13).
- **Accuracy.** Tag content must correctly reflect the piece's attributes and chosen options.
- **Reliability.** Printing should be dependable; failures must be visible and must not falsely mark pieces as Printed.
- **Auditability.** Identity assignment, printing, reprinting, and replacement must be attributable and reviewable (C3 audit principle).
- **Business continuity.** Labelling should not block receiving or selling; single reprint must be available when needed.
- **Performance.** Identity generation and printing (single and bulk) should feel immediate for typical shipment sizes.
- **Scalability.** Uniqueness and printing must hold across high volumes and multiple branches/stations (C1 §7).
- **Compliance.** Support hallmark (HUID) and retail (MRP) presentation and consistent brand display on tags where required.

---

## 13. Assumptions

Business assumptions only.

- Every physical piece requires a unique identity to be traceable and sellable. **[Validated]** context.
- Tagging originates from received goods (a GRN). **[Validated]** (BR-023)
- Both Draft and Completed GRNs can be sources for labelling. **[Validated]** (BR-024)
- Tags are physical labels printed to label printers/stations. **[Validated]**
- MRP is sourced from M9 and HUID is a hallmark identity of the piece; both are optional tag content. **[Validated]** optionality (BR-029/030)
- Item attributes shown on tags are defined by M4; weights originate on the piece (M2).
- Printers/stations and default calibration are provided by M13.

---

## 14. Future Enhancements

Barcode-only enhancements. No module redesign; no new modules introduced.

- **Automatic unique barcode generation** with built-in duplicate prevention. **[Planned]**
- **QR codes** as an alternative/additional identity carrier. **[Planned]**
- **RFID / NFC** tags for contactless identification. **[Planned]**
- **Tamper-proof / security tags** for high-value pieces. **[Planned]**
- **Mobile scanning** for identity verification on the floor. **[Planned]**
- **Cloud / networked printing** to shared label stations. **[Planned]**
- **Enhanced bulk printing** for large shipments with per-batch controls. **[Planned]**
- **Controlled tag replacement** flow with authorisation and identity continuity. **[Planned]**

---

## 15. Validation Checklist

| Check | Result |
|-------|--------|
| Fully aligned with C1 | Pass — jewellery-native identity, traceability, operating-model aware |
| Fully aligned with C2 M5 | Pass — identity/labelling only; within M5 records and boundaries |
| Fully aligned with C3 | Pass — roles referenced by why-they-use; no permissions defined |
| Fully aligned with PRD-M2 | Pass — label status vs stock status kept distinct; tagging stage reflected in M2, not owned |
| No implementation details | Pass — behaviour and outcomes only |
| No UI design | Pass — UX stated as expectations, not layouts |
| No APIs | Pass — integrations are business interactions |
| No database | Pass — data section is business records only |
| No RBAC | Pass — authority deferred to C3 |
| No workflow diagrams | Pass — processes described in business prose |
| Business behaviour only | Pass |
| Module boundaries preserved | Pass — M2/M4/M6/M1/M3/M9/M10/M13 referenced, never redefined |
| No ownership conflicts | Pass — M5 owns identity/labels/printing/verification/replacement only |

**Boundary reaffirmation:** Inventory owns stock, status, valuation, custody. **Barcode owns identity, labels, barcode generation, tag printing, tag replacement, and barcode verification.** Sales owns selling; Stock Operations owns transfers; Product & Catalogue owns item definitions; Pricing owns valuation definitions; Administration owns configuration.

---

## 16. Status and Next Step

| Item | Status |
|------|--------|
| PRD-M5 — Barcode & Tagging | Created — ready for review |
| C4 — Product Roadmap | Intentionally deferred |
| Other module PRDs | PRD-M2 exists; others not started |

Layer 0, C1, C2, C3, and PRD-M2 were not modified. New Barcode business rules, when needed, will be added by extending Layer 0 `05` per the roadmap — not within this PRD.

---

*End of PRD-M5 — Barcode & Tagging.*
