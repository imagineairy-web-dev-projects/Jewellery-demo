# BOP — Final Consolidated Product Plan

**Product:** BOP — Back Office Portal (Calcutta Jewellers programme)  
**Document type:** Consolidated product plan (Scope A prototype direction, with Scope B boundaries preserved)  
**Date:** 11 December 2026  
**Role:** Product Strategist  
**Status:** Specification Review complete — Pass with notes. Amendment pack awaiting Product Owner approval.  
**Mode:** Product planning and documentation only. No application coding.

**Authority note:** This plan consolidates the existing approved product direction and exactly two additional prototype modifications. It does **not** rewrite Layer 0, does **not** amend approved CJ-SPEC bodies in place, and does **not** promote prototype-only decisions into commercial ERP requirements.

| Scope | Governor |
|-------|----------|
| Scope A — Interactive prototype | [Master Prototype Blueprint](../blueprint/MASTER-PROTYPE-BLUEPRINT.md) |
| Scope B — Commercial ERP | [CJ-C1](./CJ-C1-PRODUCT-DEFINITION.md) + [CJ-C2](./CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) |
| Roles / permissions | [CJ-C3](./CJ-C3-ROLES-AND-PERMISSIONS.md) |
| Scope separation | [Prototype vs Commercial Scope Matrix](./CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) |
| Open questions | [CJ Clarification Register](./CJ-CLARIFICATION-REGISTER.md) |
| Module build | Product Owner Approved CJ-SPEC for that module |

**Companion documents**

| Document | Purpose |
|----------|---------|
| [BOP-IMPLEMENTATION-ROADMAP.md](./BOP-IMPLEMENTATION-ROADMAP.md) | Execution sequence for the two modifications on the accepted warehouse-to-sales spine |
| [amendments/BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS.md](./amendments/BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS.md) | Formal amendment proposals for approved module specifications |
| [amendments/BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS-REVIEW.md](./amendments/BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS-REVIEW.md) | Specification review report |

---

## A. Product direction

BOP is the operating system for **imitation / plated jewellery retail**. It connects catalogue, suppliers, buying, goods receipt, identity labels, warehouse and store stock, counter sale, operational money, and store performance in one shared business record.

The product stays focused on plated and fashion jewellery operations. Precious-metal rates, purity, hallmark, old-gold exchange, manufacturing, payroll, e-commerce storefront and a standalone general-ledger suite remain outside the product.

### Operating principles

1. Every important transaction updates the shared business record once. Screens do not keep private copies of stock, sales or money.
2. Catalogue identity is separate from on-hand stock condition. Creating a product does not create stock. Printing a barcode does not create stock.
3. Routine work stays fast. Exceptions that could put the wrong goods, quantity or cost into sellable stock require manager approval before those goods become Available.
4. Damaged and Hold stock are not sellable. Pending-approval goods are not Available.
5. Completed documents are not silently edited. Corrections are governed and keep history.
6. Store staff see simple choices. Internal catalogue architecture stays behind those choices.
7. Configuration owns tolerances and thresholds. Numeric values are not invented while they remain unset or Open.
8. Scope A demonstrates the operating spine. Scope B remains the commercial product definition. A prototype decision does not become commercial ERP law unless the Product Owner later approves that promotion.

### Primary demonstration journey

**Catalogue and suppliers → Purchase order → Goods receipt → Inventory availability → Warehouse-to-store movement → Counter sale and return → Payments, expenses and profitability.**

The two prototype modifications sit on this journey. They do not add modules, and they do not introduce CM-12 supplier-reconciliation redesign or IAS redesign.

---

## B. Module map

No new commercial module is created. CM-01–CM-16 and the named IAS subsystem remain the module structure.

| Module | Responsibility | Fit of the two modifications |
|--------|----------------|------------------------------|
| **CM-01** Organisation & Locations | Organisation, warehouse, stores, stock locations | Receiving location and store-scoped authority remain location-based |
| **CM-02** Product & Catalogue | Permanent sellable catalogue, SKU identity, Active/Inactive | Owns Temporary SKU identity and non-saleable item identity; keeps them out of the permanent catalogue |
| **CM-03** Supplier Management | Supplier master | Unchanged; Direct and PO-linked receipts still reference suppliers under existing Active rules |
| **CM-04** Procurement | Purchase orders and fulfilment | Routine PO-linked receipt still fulfils Open/Partial POs; PO is never mandatory |
| **CM-05** Goods Receipt | Receipt document, quantities, receipt cost, completion | Primary owner of Hybrid GRN policy and the receiving classification choice |
| **CM-06** Barcode & Tagging | Labels and scan identity; print never creates stock | Temporary Saleable Items may be labelled after Completed receipt; Non-Saleable Items are not sales tags |
| **CM-07** Inventory Management | Balances by SKU × location × bucket, cost basis, movement history | Posts Available / Damaged / Hold only when the GRN is Completed; never treats Damaged or Hold as sellable |
| **CM-08** Stock Operations | Transfer, count, adjustment, damage disposition | Consumes Available only; Damaged/Hold remain unsellable; recent movement-history work is not redesigned |
| **CM-09** Customer Management | Customer master; walk-in allowed | Unchanged dependency of the Sales Counter; no new customer rule |
| **CM-10** Sales & Billing | Counter sale, hold, return | Controlled route for Temporary Saleable Items; Non-Saleable Items never appear |
| **CM-11** Pricing & Discounts | Selling price and discount policy | Temporary Saleable Items use a selling price at sale; discount policy is unchanged |
| **CM-12** Operational Finance | Payments, payables, expenses, refunds | Non-saleable receipt uses expense treatment; temporary sale settlement follows existing sale rules. Supplier reconciliation redesign is out of scope |
| **CM-13** Store Performance & P&L | Store and consolidated P&L | Consumes sale, cost and expense facts; does not own the new receipt policy |
| **CM-14** Reporting & Insights | Dashboards and cross-module reports | May present receipt, stock and expense facts already owned elsewhere |
| **CM-15** Notifications & Alerts | Notification centre | Informational GRN notices for Central Operations; pending-approval attention for managers |
| **CM-16** Administration & Configuration | Threshold storage, business settings, numbering | Owns the GRN cost-tolerance setting. Numeric value is not invented here |
| **IAS** Integrated Accounting | Posted books from operations | Downstream consumer only. IAS redesign is out of scope |

**Ownership boundaries that must stay sharp**

- CM-05 owns the receipt decision and lifecycle. CM-07 owns balances after an authorised post.
- CM-02 owns item identity and catalogue presence. CM-10 consumes identity; it does not create catalogue masters.
- CM-08 owns later damage disposition. Damage recorded at receipt is a CM-05 quantity split posted by CM-07.
- CM-15 presents attention. Reading a notification is not approval.
- CM-12 owns expense records. CM-05 does not become an expense ledger.
- CM-16 stores the cost-tolerance value. CM-05 applies the configured comparison.

---

## C. Current baseline (evidence as of 11 December 2026)

Status banners inside some specifications lag Product Owner history. **BOP-PROJECT-CONTROL.md** is the tracking authority for approval and acceptance. Older workflow rows that still say “Implementation Planned” are stale relative to control §A / §C.

### C.1 Already implemented and verified

Control records CM-01 through CM-16 and IAS as Product Owner Accepted for Scope A (CM-01–CM-10 on 5 December 2026; CM-11–CM-16 and IAS on 7 December 2026; DEC-NEW-08a Bank/Cash Account Master accepted 8 December 2026 with a live-browser limitation noted).

Recorded QA includes module suites, later regression counts, and the 8 December 2026 final defect cycle: 18/18 suites, 134 PASS / 0 FAIL, programmatic chain assertions PASS, browser coverage recorded in `docs/qa/BOP-FINAL-DEFECT-RESOLUTION-REPORT.md`. That report recommends **READY WITH LIMITATIONS**. This plan does not re-run those tests and does not treat that recommendation as fresh acceptance of later commits.

Observed current GRN behaviour that the modifications will change or extend:

- Lifecycle is Draft → Completed, or Draft → Cancelled.
- Direct GRN without a Purchase Order is allowed and currently completes without manager approval.
- Partial receipt against an Open/Partial PO is supported.
- Over-receipt currently warns; it is blocked only when configuration requests a block. No numeric over-receipt tolerance is defined (CJ-16 remains Open).
- Accepted quantity posts to Available; damaged quantity posts to Damaged; held quantity posts to Hold.
- Completed GRNs cannot be silently edited. Governed reverse/correct is stubbed and does not reverse stock.
- Sales Counter search shows Active permanent catalogue products. Temporary SKUs and non-saleable items are not present.
- CM-15 raises Pending GRN attention for Draft GRNs only.

### C.2 Implemented but not verified

On 11 December 2026, commit `c3f6a72` moved stock movement history to Stock Operations and extended multi-item transfer behaviour. `tests/cm08-tests.js` now contains additional cases beyond the accepted 7/7 record. No completion report records a run of that later suite. Treat the later CM-08 movement work as **implemented, not verified by recorded QA evidence**. Do not reopen or redesign it in this plan. The earlier CM-08 acceptance remains the last Product Owner acceptance evidence.

Later 11 December payment commits (`9585a86`, `f30df39`) are outside this task.

### C.3 Approved but not implemented

The Hybrid GRN Receiving policy and Temporary / Non-Catalogue Items are approved for the **prototype** by the Product Owner instruction for this plan. They are **not implemented**. Approved specification bodies have not yet been amended. Antigravity must not implement them until the Product Owner approves the amendment pack.

### C.4 Not yet specified in approved bodies

Until the amendment pack is approved, the approved CM-05 body still states that Pending Approval is not a default Scope A GRN state, and that Direct GRN completion posts inventory without exception approval. Temporary SKUs and non-saleable receiving are not specified in approved CM-02, CM-05, CM-07 or CM-10 bodies.

### C.5 Open decisions

Existing Open items that constrain this work and stay Open:

| ID | Topic | Treatment in this plan |
|----|-------|------------------------|
| CJ-16 | Partial receipt and over-receipt rules / tolerance | Over-receipt is an exception requiring manager approval. No numeric over-receipt tolerance is invented |
| CJ-17 | Correction procedure for completed GRNs | No silent edit. Governed correction must preserve history. Exact commercial procedure remains Open; prototype must still provide a governed path |
| CJ-21 | Damaged disposition paths | Receipt posts Damaged; later disposition stays CM-08 |
| CJ-15 | Landed cost allocation | Unchanged provisional capture |
| CJ-33 | Expense categories | Non-saleable expense uses existing categories where they fit; no new chart is invented |
| CJ-39 / CJ-42 | SoD mode | Exception approval uses existing CJ-C3 approvers; mode stays Open |
| CJ-41 | Numeric approval thresholds | Not invented |
| CM05-Q1 | Mandatory inspection before Complete | Inspection remains optional capture; unresolved inspection quantity goes to Hold |
| DEC-NEW-08 | Bank reconciliation | Remains Open and out of this task |

New Open items raised by this plan are listed in section J and in the Clarification Register. They are not closed here.

---

## D. End-to-end business workflows

### D.1 Product and catalogue setup

Authorised catalogue staff create permanent imitation-jewellery products with a unique SKU, name and category. Active permanent products are available to new purchase orders, new direct receipts of catalogue goods, barcode work and routine Sales Counter search. Inactive products stay in history and cannot be added to new direct catalogue receipts or new sales lines. Existing approved PO lines remain receivable.

Temporary Saleable Items and Non-Saleable Items are **not** created as permanent catalogue products during this setup path.

### D.2 Supplier and procurement

Authorised procurement staff maintain suppliers and raise purchase orders for permanent catalogue products. A PO may be approved, opened, partially fulfilled, completed or cancelled under existing CM-04 rules. Direct receipt without a PO remains allowed. Direct receipt is an **exception receipt** under Modification 1 and needs manager approval before goods become Available.

### D.3 Routine PO-linked GRN

1. An authorised BR-05 Inventory Executive, or BR-04 Store Manager within authorised store scope, starts Receive Goods and links an Open or Partial PO.
2. The user records supplier, location, quantities, receipt cost, and optional damaged / hold split.
3. The receipt is routine only when it is PO-linked, within approved limits, product and quantity match, cost is within the configured tolerance, and there is no unresolved inspection or quality issue.
4. Routine partial receipt is allowed. The GRN itself still completes; the PO becomes Partial until outstanding quantity is fulfilled.
5. On completion, accepted quantity becomes Available, damaged quantity enters Damaged, and unresolved inspection quantity enters Hold.
6. Central Operations receives an informational notification. That notice is not approval.
7. Inventory, PO fulfilment, receipt cost and history update once.

### D.4 Exception GRN and manager approval

A receipt is an exception when any of the following is true:

- Direct GRN without a Purchase Order.
- Over-receipt against the PO.
- Product or quantity mismatch.
- Cost above the configured tolerance.
- Unresolved inspection or quality issue.

Flow:

1. The receiver saves or submits the exception receipt.
2. The GRN enters **Pending Approval**.
3. Goods awaiting exception approval do **not** become Available. Stock does not post while the GRN is Draft, Pending Approval, Cancelled or Rejected.
4. The approving manager reviews the exception. BR-04 approves within authorised store scope. BR-03 approves where location scope or operations oversight requires it, including central warehouse receipts outside a store manager’s assigned scope.
5. **Approval** completes the GRN once. Accepted quantity may then become Available. Damaged quantity enters Damaged. Unresolved inspection quantity enters Hold.
6. **Rejection** does not post Available stock. **Rejected** is a retained status so the decision stays visible. From Rejected, an authorised receiver may return the GRN to Draft for governed correction. History is retained.
7. Central Operations is notified. The notification does not replace manager approval.
8. Pending Approval items appear as manager attention, distinct from the informational Central Operations notice.

**Mismatch meaning used for the prototype (does not close CJ-16):**

- Product mismatch: the received product is not the product expected on the linked PO line, or a catalogue line is substituted without a matching identity.
- Quantity mismatch: a quantity discrepancy that is not a routine partial receipt within outstanding PO quantity. A routine partial (same product, quantity not above outstanding, other routine conditions met) is not a mismatch.

**Cost tolerance:**

- For a PO-linked line, the exception applies when receipt unit cost is **above** the PO line commitment price by more than the configured tolerance.
- A receipt cost that is equal to or below the PO line commitment price is not a cost-above-tolerance exception.
- Direct GRN is already an exception because it has no Purchase Order. A missing PO price does not invent a separate tolerance check.
- The tolerance value is a CM-16 configuration setting. No percentage or amount is invented.
- Until a tolerance is configured, the comparison cannot silently treat a cost difference as routine. Behaviour while the value is unset is Open (**CJ-49**).

**Within approved limits** means: PO-linked, same product as the PO line, quantity not above outstanding, cost not above the configured tolerance once that tolerance is configured, and no unresolved inspection or quality issue.

### D.5 Temporary Saleable Item receiving and sale

These are one-time or occasional jewellery items that the business wants to receive and sell without adding them to the permanent catalogue.

1. At receiving, staff choose **Temporary Saleable Item**. They do not need to understand catalogue architecture.
2. The system creates a unique Temporary SKU. CM-02 owns that identity.
3. The item records name, quantity, cost, selling price and receiving location. Full permanent-catalogue attributes are not required.
4. Temporary Saleable Items are not permanent catalogue PO lines. A receipt of a Temporary Saleable Item without a PO is a Direct GRN and therefore an exception requiring manager approval. The same Hybrid GRN bucket and approval rules still apply.
5. After applicable completion or approval, accepted quantity is tracked by location and may be Available. Damaged and Hold rules still apply.
6. The item is excluded from the permanent product catalogue and from routine catalogue search.
7. Authorised Sales Counter staff sell it through a controlled route: exact Temporary SKU, name lookup limited to temporary items, or barcode scan of that Temporary SKU. Walk-in or registered customer rules stay as they are.
8. Sale reduces Available at the selling location and preserves sales and accounting history.
9. Lifecycle: **Active** while the temporary identity is open for receipt or sale; **Out of Stock** when sellable quantity is zero; **Closed** when staff close the temporary identity. Closed items cannot be sold. History is never deleted because the item is temporary, out of stock, or closed.
10. An authorised catalogue maintainer may promote a Temporary Saleable Item to a permanent catalogue product. Promotion keeps the historical identity and references. After promotion, the item may appear in the permanent catalogue. History is not rewritten.

A Temporary SKU must not become a permanent catalogue SKU by accident, including by appearing in routine catalogue create/search as if it were permanent.

### D.6 Non-Saleable Item receiving and expense treatment

Examples: packaging materials, display materials, store supplies, repair or internal-use materials.

1. At receiving, staff choose **Non-Saleable Item**.
2. The item is recorded under a non-saleable category. It is not a saleable product.
3. Receipt, quantity and location are recorded where required.
4. Non-saleable quantity is never posted to Available and never becomes sellable.
5. The item is excluded from the Sales Counter, including the temporary-item route.
6. On applicable completion or approval, CM-12 records the appropriate expense treatment using existing expense categories where they fit (Packaging is already an assumed category; otherwise the closest existing category, including Other). The receipt history remains.
7. If the non-saleable receipt is also an exception (for example Direct GRN, cost above tolerance, or unresolved inspection), manager approval is still required before completion. Approval still does not make the item sellable.
8. Supplier payable contribution, where configured, uses the received quantity on the completed non-saleable line, because that quantity is not posted to Available. This plan does not add supplier reconciliation.

### D.7 Inventory availability and stock operations

- Available is the sellable and transferable bucket.
- Reserved remains a CM-10 held-sale concern.
- In Transit remains a CM-08 transfer concern.
- Damaged is not sellable.
- Hold is not sellable or transferable.
- Pending-approval goods are not Available.
- Transfers move Available stock only.
- Later damage disposition remains CM-08 and must not return Damaged stock to Available silently.
- Hold release back to Available is not invented here. Unresolved inspection quantity stays on Hold until a later governed disposition exists. CJ-21 remains Open.

### D.8 Sales and returns

Routine Sales Counter search continues to show Active permanent catalogue products only.

Temporary Saleable Items are added only through the controlled route, only when Active or otherwise still saleable, only from Available quantity at the selling location, and only by roles already authorised to sell.

Non-Saleable Items cannot be added to a sale.

Returns of Temporary Saleable Items follow existing return and inspection outcomes. Returned goods do not automatically become Available if they require inspection or are damaged. History remains after the temporary item is Out of Stock or Closed.

### D.9 Relevant financial records and reporting

- Catalogue and temporary saleable receipts record receipt cost for CM-07 inventory cost basis after the goods are posted.
- Temporary Saleable Item sales create the same operational sale, payment and cost consequences as other sales.
- Non-saleable receipts create expense recognition, not merchandise intended for sale and not COGS.
- Existing GRN payable contribution may still arise for supplier obligation. CM-12 supplier reconciliation redesign is outside this plan.
- Store P&L continues to use net sales, COGS and expenses as already defined. Non-saleable expense feeds operating expense, not inventory valuation of sellable stock.
- IAS may consume posted operational events. This plan does not change IAS design.

---

## E. Modification 1 — Hybrid GRN policy mapped to current specifications

### E.1 Rules that already support the policy

| Existing rule | Support |
|---------------|---------|
| Draft GRN does not update inventory | Pending and draft goods stay out of stock until authorised completion |
| Complete posts inventory exactly once | Completion remains the single stock-post event |
| Partial receipt is allowed | Routine partial receipts can stay fast |
| Direct GRN without PO is allowed | Direct receipt remains possible; it becomes an exception rather than a forbidden path |
| Damaged and Hold do not post as Available | Bucket treatment already exists for accepted / damaged / held split |
| Damaged and Hold are not sellable | CM-07 and CM-10 already exclude them from sale |
| Completed GRN cannot be silently edited | Correction control already required |
| BR-05 completes GRNs; BR-04 may complete within scope | Routine completion authority already exists |
| BR-04 / BR-03 hold CM-05 exception approval | Approver set already exists in CJ-C3 |
| CM-16 owns non-discount threshold storage | Cost tolerance belongs in configuration, not in invented constants |
| CM-15 can surface GRN and approval attention | Notification centre already exists |

### E.2 Requirements that need amendment

| Topic | Current approved position | Required prototype amendment |
|-------|---------------------------|------------------------------|
| Direct GRN completion | Direct GRN may complete and post Available immediately | Direct GRN is an exception; manager approval required before Available |
| Over-receipt | Warn, with configurable allow/block; no invented tolerance | Over-receipt requires manager approval before Available |
| Pending Approval | Not a Scope A GRN state | Required for exceptions |
| Cost above tolerance | Not specified | Exception requiring manager approval; tolerance stored in CM-16; value not invented |
| Product or quantity mismatch | SKU not on PO is blocked; notes do not gate completion | Mismatch requires manager approval before Available |
| Unresolved inspection / quality issue | Optional split; unresolved issue does not force approval | Unresolved inspection or quality issue requires manager approval before Available; unresolved quantity enters Hold |
| Central Operations notice | GRN completed notification is optional | Informational notice for all GRNs; not approval |
| Rejection / correction | Cancel Draft exists; completed reverse is Scope B stub | Exception rejection and completed-GRN correction must be governed and preserve history |
| Routine completion | BR-05 / scoped BR-04 complete | Unchanged for routine PO-linked receipts within approved limits |

### E.3 Roles and permissions affected

No new role is created. “Central Operations” is not a CJ-C3 role name. For this prototype it means organisation operations oversight, received by **BR-03 Operations Manager**, with **BR-01** able to view organisation notices already permitted by View authority. This mapping is a planning interpretation for notification audience. It does not add permissions.

| Action | Authority (CJ-C3, not expanded) |
|--------|----------------------------------|
| Create / edit Draft, complete routine GRN | BR-05 Ops + Complete (X); BR-04 Complete within authorised store scope |
| Approve or reject exception | BR-04 Approve within authorised store scope; BR-03 Approve for exceptions / corrections, including locations outside a store manager’s scope |
| Reverse / correct completed GRN | BR-01 Z\*; BR-03 Z\*; no silent edit |
| View GRN | Existing View matrix, including BR-08 and BR-09 |
| Receive informational GRN notice | Central Operations audience as mapped above |

BR-05 does not self-approve exceptions. Notification is not approval. BR-07 has no CM-05 authority.

### E.4 Stock movements and bucket balances

| Event | Inventory effect |
|-------|------------------|
| Draft save | None |
| Submit exception to Pending Approval | None. Goods are not Available |
| Reject exception | None |
| Cancel Draft | None |
| Complete routine receipt | Accepted → Available; Damaged → Damaged; unresolved inspection → Hold; once only |
| Approve exception, then complete | Same bucket post as completion, once only |
| Sale | Reduces Available (or reserved quantity under existing hold rules) |
| Transfer | Moves Available only |

Damaged and Hold balances remain visible in inventory and are excluded from sale and from transfer dispatch.

### E.5 Approval and stock availability

Goods become Available only after the applicable completion or approval, and only for accepted quantity of saleable goods. Exception approval is the gate that allows an exception GRN to complete. Until that gate is passed, accepted exception quantity stays unposted.

### E.6 Notifications required

| Notice | Audience | Nature |
|--------|----------|--------|
| GRN completed | Central Operations | Informational, all GRNs |
| GRN entered Pending Approval | Central Operations, informational; approving manager as pending-approval attention | Information and manager work visibility; neither notice is itself approval |
| GRN exception approved or rejected | Central Operations, informational | Does not replace the approval record |

Marking a notice read does not complete or approve the GRN.

### E.7 Partial receipts and completed GRN corrections

- A routine partial PO-linked receipt within approved limits completes directly and leaves the remainder outstanding.
- A partial receipt that also has an exception condition follows the exception path.
- Over-receipt is not treated as a routine partial.
- A Completed GRN cannot be silently edited.
- Correction uses a governed Reverse/Correct or adjusting path, records who/when/why, preserves the original transaction, and adjusts inventory and PO fulfilment through that path rather than by rewriting the completed document.
- CJ-17 remains Open for the final commercial correction procedure. The prototype must still refuse silent edit and must keep history.

### E.8 Acceptance tests needed

See section I. Tests are specified, not claimed as passed.

---

## F. Modification 2 — Temporary and Non-Catalogue Items mapped across modules

The two use cases stay distinct.

### F.1 Ownership

| Concern | Owner | Consumer |
|---------|-------|----------|
| Temporary SKU identity, lifecycle, exclusion from permanent catalogue | CM-02 | CM-05, CM-07, CM-10, CM-06 |
| Non-saleable identity and non-saleable category | CM-02 | CM-05, CM-07, CM-10, CM-12 |
| Receiving choice and receipt document | CM-05 | CM-07, CM-12, CM-15 |
| Quantity, location, cost tracking | CM-07 | CM-10, CM-08 |
| Controlled sale route | CM-10 | CM-07, CM-12 |
| Expense treatment for non-saleable receipt | CM-12 | CM-13 |
| Customer / walk-in at sale | CM-09 | CM-10 |

The existing SKU and inventory model is reused. No separate product engine or inventory engine is introduced.

### F.2 Safeguards

- A Temporary SKU is marked as temporary identity and is excluded from permanent catalogue lists and routine catalogue search.
- Promotion is an explicit catalogue action. It preserves historical identity and references.
- A Non-Saleable Item is marked non-saleable and cannot be sold, transferred as sellable stock, or selected at the Sales Counter.
- Temporary Saleable Items are selectable at the Sales Counter only through the controlled route.
- GRN, inventory, sale and expense history remain traceable by the temporary or non-saleable identity.
- Historical records are never deleted because an item is temporary, out of stock, closed, or non-saleable.

### F.3 Simple receiving choice

On Receive Goods, staff first follow the normal catalogue path for permanent products. When the goods are not permanent catalogue items, the screen offers two clear choices:

1. **Temporary Saleable Item**
2. **Non-Saleable Item**

The labels describe the business choice. Staff do not select internal record types.

### F.4 Roles

| Action | Authority |
|--------|-----------|
| Create Temporary SKU or Non-Saleable Item during receipt | The receiving authority already allowed to create the GRN: BR-05, and BR-04 within authorised store scope |
| Promote Temporary Saleable Item to permanent catalogue | CM-02 catalogue maintenance: BR-04 / BR-03 under existing catalogue authority. BR-05 remains limited catalogue edit, not unrestricted SKU policy |
| Sell Temporary Saleable Item | BR-07 and BR-04, using existing CM-10 sale authority, through the controlled route |
| Handle non-saleable receipt | Receiving authority above; expense visibility remains CM-12 / BR-08 |
| Close a Temporary SKU | Receiving or catalogue authority already able to maintain that identity; closure does not delete history |

No new permission code is invented. If the Product Owner wants a narrower create right than the receiving role, that is an approval question, not a silent new grant.

---

## G. Scope classification

| Class | Contents |
|-------|----------|
| **Existing approved prototype scope** | Blueprint Scope A spine; CM-01–CM-16 and IAS as accepted Scope A; Scenarios A–G; direct GRN allowed; partial receipt; Draft/Completed/Cancelled; damaged/hold split; sales, returns, transfers, expenses, P&L |
| **Two approved prototype modifications** | Hybrid GRN Receiving and Inventory Control Policy; Temporary Saleable Items; Non-Saleable Items. Approved for the prototype by this Product Owner instruction. Specification amendments still require Product Owner approval before implementation |
| **Existing commercial ERP requirements** | CJ-C1 / CJ-C2 / CJ-C3 Scope B depth, including governed GRN correction, enforced exception approval commercially, fuller configuration, and enforced permissions. These remain Scope B unless already required for the prototype |
| **Additional proposals still requiring Product Owner approval** | Promotion of either modification into Scope B commercial law; any numeric cost tolerance or over-receipt tolerance; any new role named Central Operations; CM-12 supplier reconciliation; IAS redesign |
| **Deferred capabilities** | Mandatory inspection workflow depth (CJ-21 / Scope B QC); Hold release procedure; wholesale extras; bank reconciliation while DEC-NEW-08 is Open; production authentication |

The prototype policy is **not** an automatic approval of a broader commercial procurement redesign.

---

## H. Roles and controls

Covered in E.3 and F.4. Summary of control intent:

- Routine GRN completion stays with BR-05 and scoped BR-04.
- Exception approval stays with BR-04 in store scope and BR-03 for operations / out-of-scope locations.
- Stock becomes Available only after completion or approval, and never from Damaged, Hold, or pending approval.
- Temporary SKU creation happens at receipt by the receiving authority; sale happens through CM-10 authority and the controlled route.
- Non-saleable receipt is recorded by receiving authority and never offered for sale.
- Threshold numbers stay in CM-16 and remain unset until configured. None are invented here.

---

## I. Acceptance and QA scenarios

These scenarios are the acceptance set for the two modifications. They have **not** been executed. No pass is claimed.

| ID | Scenario | Expected result |
|----|----------|-----------------|
| HGRN-01 | Routine PO-linked receipt within approved limits, completed by BR-05 | GRN Completed; accepted quantity Available once; Central Operations informed |
| HGRN-02 | Routine PO-linked receipt completed by BR-04 within authorised store scope | Same stock result; outside-scope completion refused |
| HGRN-03 | Partial PO-linked receipt within outstanding quantity | GRN Completed; PO Partial; remainder receivable later |
| HGRN-04 | Direct GRN without PO | Pending Approval; not Available before manager approval |
| HGRN-05 | Over-receipt against the PO | Pending Approval; not Available before manager approval |
| HGRN-06 | Product or quantity mismatch | Pending Approval; not Available before manager approval |
| HGRN-07 | Cost above the configured tolerance | Pending Approval; not Available before manager approval. If tolerance is unset, CJ-49 behaviour applies and no invented number is used |
| HGRN-08 | Damaged goods on an otherwise completable receipt | Damaged quantity enters Damaged and is not sellable |
| HGRN-09 | Unresolved inspection / quality issue | Exception approval required; unresolved quantity enters Hold and is not sellable |
| HGRN-10 | Pending Approval GRN | Accepted quantity is not Available; sale and transfer cannot use it |
| HGRN-11 | Manager approval of an exception | GRN Completes once; accepted saleable quantity may become Available; damaged/hold buckets respected |
| HGRN-12 | Manager rejection of an exception | No Available post; status Rejected; authorised return to Draft for correction; history retained |
| HGRN-16 | BR-05 attempts to approve an exception GRN | Approval refused; BR-05 cannot self-approve exceptions |
| HGRN-17 | Unresolved inspection or quality issue | Treated as an exception. A resolved damaged/held split on an otherwise routine receipt is not, by itself, an unresolved issue. CM05-Q2 unexplained shortfall versus PO still requires discrepancy notes and does not invent mandatory Hold |
| HGRN-13 | Central Operations notification on GRN completion and pending approval | Notice is visible to the Central Operations audience; reading it does not approve or complete the GRN |
| HGRN-14 | Attempt to edit a Completed GRN | Silent edit refused |
| HGRN-15 | Governed correction of a Completed GRN | Original history retained; inventory and PO fulfilment change only through the correction path |
| TMP-01 | Receive a Temporary Saleable Item | Unique Temporary SKU created; quantity, cost and location tracked |
| TMP-02 | Sell a Temporary Saleable Item through the controlled Sales Counter route | Sale succeeds for authorised staff when Available quantity exists; history retained |
| TMP-03 | Search permanent catalogue and routine Sales Counter search | Temporary SKU does not appear |
| TMP-04 | Promote Temporary SKU to permanent catalogue | Historical identity and references preserved; item may then appear as a permanent product |
| TMP-05 | Temporary item reaches zero sellable quantity, then is Closed | Status Out of Stock then Closed; records remain |
| TMP-06 | Attempt to sell a Closed Temporary Saleable Item | Sale refused; history remains |
| NS-01 | Receive a Non-Saleable Item | Recorded under a non-saleable category; location recorded where required; not Available for sale |
| NS-02 | Open Sales Counter, including temporary route | Non-Saleable Item cannot be selected or sold |
| NS-03 | Non-saleable receipt completes | Expense treatment recorded; receipt history retained |
| NS-04 | Non-saleable receipt that is also an exception, for example Direct GRN | Pending Approval; not completed before manager approval; after approval it still cannot be sold and is never Available |
| HIS-01 | Inspect inventory and financial history after temporary sale, closure, or non-saleable receipt | GRN, inventory, sales/expense and related history remain |
| REG-01 | Existing Scenario A routine path after the change | Catalogue PO receipt still updates inventory once when routine conditions hold |
| REG-02 | Existing sale of a permanent Active product | Routine catalogue sale remains available and unchanged in business result |

QA requirements for Antigravity, after amendment approval:

- Automated coverage for the scenarios above.
- Regression of existing CM-05, CM-07, CM-08, CM-10 and related suites.
- Browser checks of receiving, approval, inventory buckets, catalogue search, controlled temporary sale, and non-saleable exclusion.
- Cross-module check that pending approval, damaged, hold and non-saleable quantity cannot be sold.
- Record actual commands and results. Do not mark Accepted without Product Owner acceptance.

---

## J. Open decisions and risks

| ID | Decision | Why it stays open | Safe prototype stance until answered |
|----|----------|-------------------|--------------------------------------|
| CJ-49 | GRN cost-tolerance value, and behaviour while unset | Numeric tolerance must not be invented; CM-16 owns the setting | Do not hard-code a percentage or amount. While unset, do not treat a PO-linked cost difference as silently routine |
| CJ-50 | Confirm Central Operations notification audience | CJ-C3 has no role named Central Operations | Map notices to BR-03 oversight, with BR-01 View; confirm or correct |
| CJ-51 | Whether non-saleable location tracking is always required or only when the item is held in stock | Requirement says “where required” | Record location on receipt; track quantity when the item is held; never make it sellable |
| CJ-16 | Over-receipt numeric tolerance | Already Open | Over-receipt is an exception; no percentage invented |
| CJ-17 | Final completed-GRN correction procedure | Already Open / Assumed for prototype | No silent edit; governed path; history preserved |
| CJ-41 | Numeric approval thresholds | Already Open | No invented amounts |

| Risk | Impact | Mitigation |
|------|--------|------------|
| Implementing against unamended approved specs | Diverges from documents that currently govern build | Amendment pack must be Product Owner Approved first |
| Treating Direct GRN as still immediately Available | Exceptions enter sellable stock | Exception path is mandatory for Direct GRN |
| Temporary SKU leaking into permanent search | Catalogue corruption | Exclusion from permanent list and routine search; controlled sale route only |
| Non-saleable item posted to Available | Unsellable goods become sellable | Never post non-saleable quantity to Available |
| Later CM-08 movement work unverified | Regression risk around stock history display | Include CM-08 regression in modification QA; do not redesign CM-08 |
| Promoting prototype policy into Scope B by silence | Commercial scope drift | Keep modifications classified as prototype-only until separately approved |

---

## K. Product Owner approvals still required

1. Approve the amendment pack so approved specification bodies may be updated under the amendment process.
2. Confirm or correct the Central Operations audience mapping (CJ-50).
3. Configure or explicitly defer the GRN cost-tolerance value (CJ-49). Implementation may proceed with the setting present and unset-behaviour controlled, but must not invent the number.
4. After Antigravity implementation and QA evidence, accept or reject the modification milestone. Specification approval is not module acceptance.

Until item 1 is granted, Antigravity implementation of these two modifications is **not authorised**.

---

## L. Document control

| Item | Status |
|------|--------|
| This plan | Consolidated product plan for the existing direction plus the two prototype modifications |
| Approved CJ-SPEC bodies | Not rewritten in this pass |
| Application code | Not modified |
| CM-12 supplier reconciliation / IAS work | Out of scope and not added |

*End of BOP Final Consolidated Product Plan.*
