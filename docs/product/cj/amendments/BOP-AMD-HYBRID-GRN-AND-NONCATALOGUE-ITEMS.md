# Amendment Proposal — Hybrid GRN Receiving and Temporary / Non-Catalogue Items

| Field | Value |
|-------|-------|
| **Date** | 11 December 2026 |
| **Role** | Product Strategist |
| **Scope** | Scope A prototype modifications only |
| **Status** | **Ready for Product Owner Approval** — not approved; not applied to specification bodies |
| **Implementation** | **Not authorised** until Product Owner approval of this pack |
| **Parent plan** | [../BOP-FINAL-PRODUCT-PLAN.md](../BOP-FINAL-PRODUCT-PLAN.md) |

Approved specification bodies are **not** rewritten by this proposal. After Product Owner approval, the approved amendments may be applied to the cited specifications. Until then, the current approved bodies remain the implementation authority for already accepted behaviour, and the new behaviour remains unimplemented.

This pack does **not** promote the prototype policy into Scope B commercial procurement law.

---

## 1. Why an amendment is required

CJ-SPEC-CM-02, CM-05, CM-06, CM-07, CM-10, CM-12, CM-15 and CM-16 are Product Owner Approved. The product-specification procedure does not allow silent amendment of approved bodies. The two prototype modifications change approved receiving, catalogue, inventory, sale, notification and configuration behaviour, so they are submitted as amendment proposals.

CM-03, CM-04, CM-08 and CM-09 need no body change for this pack. CM-04 continues to receive fulfilment from completed GRN quantities. CM-08 continues to move Available stock and to keep Damaged / Hold unsellable. CM-09 continues to supply customer or walk-in context.

---

## 2. Amendment A — Hybrid GRN Receiving and Inventory Control Policy

**Business objective:** Keep routine goods receiving fast, and stop exceptions from silently entering sellable inventory.

### 2.1 CJ-SPEC-CM-05 — Goods Receipt

Proposed changes after approval:

1. Keep routine PO-linked receipt completable directly by BR-05, and by BR-04 within authorised store scope, when the receipt is within approved limits.
2. Keep routine partial receipts allowed.
3. Treat the following as exception receipts that require manager approval before goods become Available:
   - Direct GRN without a Purchase Order
   - Over-receipt against the PO
   - Product or quantity mismatch
   - Cost above the configured tolerance
   - Unresolved inspection or quality issue
4. Add lifecycle states and handling:
   - Draft
   - Pending Approval for exceptions
   - Completed
   - Cancelled for abandoned Draft
   - Rejected, retained so the rejection decision stays visible
   - Correction handling: an authorised receiver may return a Rejected GRN to Draft
5. Pending Approval, Rejected, Draft and Cancelled GRNs do not post Available stock.
6. On Completed:
   - Accepted saleable quantity may become Available
   - Damaged quantity enters Damaged
   - Unresolved inspection quantity enters Hold
7. Direct GRN remains allowed. It is no longer a routine immediate-Available path.
8. Over-receipt is an exception. Do not invent a numeric over-receipt tolerance. CJ-16 stays Open.
9. Cost above configured tolerance is an exception when PO-linked receipt unit cost is above the PO line commitment price by more than the configured tolerance. Equal or lower cost is not this exception. Direct GRN is already an exception; a missing PO price does not invent a separate tolerance check. The tolerance value is owned by CM-16 and is not invented here. Behaviour while unset is CJ-49 Open.
10. Product mismatch means the received product is not the product expected on the linked PO line. Quantity mismatch means a quantity discrepancy that is not a routine partial receipt within outstanding quantity.
11. Completed GRNs cannot be silently edited. Corrections are governed and preserve transaction history. CJ-17 stays Open for the final commercial procedure; the prototype must still provide the governed path.
12. Rejection sets status Rejected, posts no Available stock, and retains history. An authorised receiver may return a Rejected GRN to Draft for correction.
13a. Unresolved inspection or quality issue is an explicit unresolved issue recorded by the receiver. A resolved damaged/held split on an otherwise routine receipt is not, by itself, that exception. CM05-Q2 unexplained shortfall versus PO still requires discrepancy notes and does not invent mandatory Hold.
13. Central Operations receives informational notifications for all GRNs. Notification is not approval.

Proposed acceptance additions: HGRN-01 through HGRN-17, TMP-01 through TMP-06, NS-01 through NS-04, HIS-01, REG-01 and REG-02 in the final product plan.

Approved statement to be superseded for Scope A after this amendment is approved: “Pending Approval as a default GRN state” remains unnecessary for **routine** receipts; Pending Approval is required for **exception** receipts.

### 2.2 CJ-SPEC-CM-07 — Inventory Management

1. Apply GRN stock only from a Completed GRN, including completion that follows exception approval.
2. Do not treat Pending Approval quantity as Available.
3. Damaged and Hold remain unsellable and not freely transferable.
4. Temporary Saleable Item quantity is tracked by identity, location and bucket.
5. Non-Saleable Item quantity, when tracked, is never Available and never sellable.
6. Movement history remains attributable to the GRN or later sale / correction.

### 2.3 CJ-SPEC-CM-08 — Stock Operations

No redesign. After amendment approval, CM-08 continues to dispatch Available quantity only. Damaged and Hold remain unsellable. Pending-approval goods are not Available and therefore cannot be transferred. This note is a consume-contract confirmation, not a CM-08 body rewrite, unless later review finds a contradiction.

### 2.4 CJ-SPEC-CM-15 — Notifications & Alerts

1. Notify Central Operations of all GRNs. The notice is informational.
2. Present Pending Approval GRNs as manager attention, distinct from the informational Central Operations notice.
3. Reading a notice does not approve or complete a GRN.
4. Pending GRN attention for Draft receipts may remain.
5. The same GRN contributes at most once to attention counts for a given primary family. Informational notices do not double-count as approval.

Central Operations is mapped to BR-03 oversight for prototype notification audience, with BR-01 View. CJ-50 remains Open for confirmation.

### 2.5 CJ-SPEC-CM-16 — Administration & Configuration

1. Store the GRN cost-tolerance setting as configuration consumed by CM-05.
2. Do not invent the numeric value.
3. Label any future demo value as configuration, not closed CJ law, until CJ-49 is answered.

### 2.6 Roles

No new permissions. Exception approval uses existing CM-05 Appr\* authority: BR-04 within store scope; BR-03 for exceptions and corrections. Routine completion remains BR-05 X and BR-04 X\* within scope. BR-05 does not self-approve exceptions.

---

## 3. Amendment B — Temporary and Non-Catalogue Items

**Business objective:** Receive and track items that are not permanent catalogue products, without corrupting the catalogue or losing history.

The two use cases stay distinct.

### 3.1 CJ-SPEC-CM-02 — Product and Catalogue

**Temporary Saleable Item**

- Unique Temporary SKU
- Not a permanent catalogue product
- Excluded from permanent catalogue listing and routine catalogue search
- Lifecycle: Active, Out of Stock, Closed
- History never deleted because the item is temporary, out of stock, or closed
- Promotion to a permanent catalogue product is explicit, uses existing CM-02 catalogue authority, and preserves historical identity and references. CJ-46 stays Open and is not treated as a new permission grant.
- A Closed Temporary Saleable Item cannot be sold. Closure uses existing receiving or catalogue maintenance authority and does not invent a new permission.

**Non-Saleable Item**

- Recorded under a non-saleable category
- Not a saleable product
- Excluded from Sales Counter selection
- History retained

Reuse the existing identity model. Do not create a second product engine.

### 3.2 CJ-SPEC-CM-05 — Goods Receipt

Receiving offers a simple choice when the goods are not permanent catalogue items:

1. Temporary Saleable Item
2. Non-Saleable Item

The choice creates or selects the corresponding identity, then follows Hybrid GRN completion and approval rules. Temporary Saleable Items and Non-Saleable Items are not permanent catalogue PO lines. A receipt of either without a PO is a Direct GRN and therefore an exception.

### 3.3 CJ-SPEC-CM-07 — Inventory Management

- Temporary Saleable Items: track quantity, cost and location; accepted quantity may be Available after applicable completion or approval.
- Non-Saleable Items: track receipt and location where required; never Available for sale.

### 3.4 CJ-SPEC-CM-10 — Sales and Billing

- Temporary Saleable Items are selectable only through a controlled Sales Counter route (exact Temporary SKU, temporary-item lookup, or barcode of that Temporary SKU).
- They do not appear in routine catalogue search.
- Non-Saleable Items never appear and cannot be sold.
- Existing walk-in / customer, availability, payment and return rules continue to apply to Temporary Saleable Item sales.
- CM-09 needs no body change.

### 3.5 CJ-SPEC-CM-06 — Barcode and Tagging

A Temporary Saleable Item may be labelled after its receipt is Completed, using existing print-does-not-create-stock rules, so the controlled sale route can scan it. Non-Saleable Items are not sales tags.

### 3.6 CJ-SPEC-CM-12 — Operational Finance

- Temporary Saleable Item sales keep existing sale payment and history behaviour.
- Non-Saleable Item receipt uses expense treatment. Use existing expense categories where they fit (Packaging is already assumed; otherwise the closest existing category, including Other). Do not invent a new chart of accounts.
- Non-saleable cost is operating expense, not sellable inventory cost and not COGS.
- Existing GRN payable contribution may still apply. For a non-saleable line, payable quantity basis is the received quantity on the completed line, because that quantity is not posted to Available. Supplier reconciliation redesign is out of scope.
- History is preserved.

### 3.7 CJ-SPEC-CM-11

No body change. Temporary Saleable Item sale uses the selling price recorded for that item and existing discount policy.

---

## 4. Documents to update after approval

| Document | Action after PO approval |
|----------|--------------------------|
| CJ-SPEC-CM-02 | Apply Amendment B identity rules |
| CJ-SPEC-CM-05 | Apply Amendment A and receiving choice |
| CJ-SPEC-CM-06 | Apply temporary-item labelling note |
| CJ-SPEC-CM-07 | Apply bucket and tracking rules |
| CJ-SPEC-CM-10 | Apply controlled sale route and exclusions |
| CJ-SPEC-CM-12 | Apply non-saleable expense treatment |
| CJ-SPEC-CM-15 | Apply GRN notification rules |
| CJ-SPEC-CM-16 | Apply cost-tolerance setting ownership |
| CJ-C1 / CJ-C2 / CJ-C3 / Scope Matrix / Blueprint | Not amended by this pack. Prototype decision is not silently promoted to Scope B |

---

## 5. Open items not closed by this pack

CJ-15, CJ-16, CJ-17, CJ-21, CJ-33, CJ-39, CJ-41, CJ-42, CJ-49, CJ-50, CJ-51, DEC-NEW-08.

---

## 6. Approval block

| Item | Status |
|------|--------|
| Amendment pack | Ready for Product Owner Approval |
| Specification bodies amended? | No |
| Application code modified? | No |
| Antigravity authorised? | No |

*End of amendment proposal.*
