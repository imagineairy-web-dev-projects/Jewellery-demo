# PRD-M6 — Sales Management

**Product:** BOP — Back Office Portal  
**Document type:** Product Requirements Document (module-level)  
**Module:** M6 — Sales Management (per [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md))  
**Audience:** Product, UX, Engineering, QA, Documentation  
**Role:** Product Strategist / Product Manager  
**Date:** 19 July 2026  
**Position in suite:** Module PRD, derived under the [Product Documentation Roadmap](./06-PRODUCT-DOCUMENTATION-ROADMAP.md) (C4 intentionally deferred)  

**Purpose:** Define **what** the Sales Management module must do as a business product — turning an identified jewellery piece into a completed commercial transaction with a settled invoice. It does **not** describe how the module is built: no architecture, UI design, APIs, database, or RBAC.

**Module philosophy.** Inventory (M2) answers *"what stock exists?"*. Barcode & Tagging (M5) answers *"which exact physical piece is this?"*. **Sales answers *"how does this identified piece become a completed commercial transaction?"*** M6 owns the commercial transaction; it **consumes** stock, identity, pricing, and accounting services — it never owns them.

**Boundary statement.** This PRD stays entirely within the M6 boundary defined by C2. Responsibilities of Procurement (M1), Inventory (M2), Stock Operations (M3), Product & Catalogue (M4), Barcode & Tagging (M5), Customer (M7), Pricing & Metal Rate (M9), Accounts (M10), Reporting (M11), and Administration (M13) are **referenced, never redefined**.

---

## Consumption vs Ownership (Special Attention)

| Sales **consumes** | True owner | Sales must never |
|--------------------|------------|------------------|
| Stock availability and the "Sold" outcome | M2 Inventory | own stock, status, custody, or valuation |
| Physical piece identity (scan) | M5 Barcode & Tagging | generate barcode identity |
| Prices, making charges, applicable tax | M9 Pricing / M13 tax setup | define prices or tax policy |
| Customer identity and context | M7 Customer | own the customer master |
| Financial posting of the settlement | M10 Accounts | perform accounting, receivables, or ledger posting |

Sales **triggers** accounting and stock release; it does not perform them.

---

## Governance and Sources

| Source | Used for |
|--------|----------|
| [C1 — Product Definition](./C1-PRODUCT-DEFINITION.md) | Scope, principles, operating models |
| [C2 — Commercial Module Catalogue](./C2-COMMERCIAL-MODULE-CATALOGUE.md) | M6 purpose, responsibilities, records, boundaries |
| [C3 — Roles & Permissions](./C3-ROLES-AND-PERMISSIONS.md) | Roles interacting with Sales |
| [PRD-M2 — Inventory Management](./PRD-M2-INVENTORY-MANAGEMENT.md) | Stock availability and Sold outcome boundary |
| [PRD-M5 — Barcode & Tagging](./PRD-M5-BARCODE-AND-TAGGING.md) | Identity/verification boundary |
| [Product Intelligence Report](../layer-0/BOP-PRODUCT-INTELLIGENCE.md) | Validated prototype facts (Quick Sale) |
| [Business Workflow Catalogue](../layer-0/03-BUSINESS-WORKFLOW-CATALOGUE.md) | Validated Quick Sale process |
| [Business Capability Catalogue](../layer-0/04-BUSINESS-CAPABILITY-CATALOGUE.md) | Validated Sales capability |
| [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) | Sales rules (BR-034–BR-046) |
| [Documentation Consistency Review](../layer-0/DOCUMENTATION-CONSISTENCY-REVIEW.md) | Locked canonical terms |

**Evidence markers** (as established in C1):

| Marker | Meaning |
|--------|---------|
| **[Validated]** | Demonstrated in the prototype and recorded in Layer 0 |
| **[Planned]** | Reasonable commercial direction, not yet implemented |

The prototype demonstrated Quick Sale with in-session mock data, simulated print, and no persistence (Layer 0 Demo Limitations). Customer identification, catalogue browsing, cart billing, discount, split-payment checkout, hold, estimate, and finalisation are **[Validated]** as behaviour. Persistence, reservation fulfilment, returns, and sales history are **[Planned]**.

---

## 1. Module Overview

**Purpose.** Complete jewellery counter sales — from customer identification and product selection through jewellery-aware billing, settlement, and invoice issue. Preserves the Layer 0 **Sales Management** capability. (C2 M6.)

**Business value.** Speeds counter billing; handles both known and walk-in customers; applies jewellery-specific pricing (making charges, 3% jewellery GST); supports real settlement including split tender and old-gold exchange; completes the operational spine by realising revenue. (C1 §4; C2 M6.)

**Scope (owned by M6).**
- Customer identification/selection for the sale (search, walk-in, inline registration trigger) — **[Validated]**
- Catalogue selection and cart building from available stock — **[Validated]**
- Cart billing: making charges, rupee discount, jewellery GST, grand total — **[Validated]**
- Hold sale and save estimate/quotation — **[Validated]**
- Checkout and split-payment allocation (incl. old-gold as tender) — **[Validated]**
- Sale finalisation and invoice generation on full settlement — **[Validated]**
- Sale-side records: sale transaction, invoice, estimate, return — invoice **[Validated]**; returns **[Planned]**
- Reservation fulfilment — **[Planned]**
- Sales history and enquiry — **[Planned]**

**Out of scope (referenced, not owned).**
- Stock existence, status, custody, valuation, reservation status → **M2 Inventory**
- Physical identity / scanning to identify a piece → **M5 Barcode & Tagging**
- Customer master and loyalty records → **M7 Customer**
- Price, making-charge, and metal-rate definitions → **M9 Pricing & Metal Rate**
- Tax setup → **M13 Administration & Governance**
- Financial posting, receivables, ledger, tax accounting → **M10 Accounts**
- Enterprise sales analytics → **M11 Reporting & Insights**

**C2 ownership reference.** M6 owns the records: sales invoice, sale transaction / cart session, estimate, and sales return/credit.

---

## 2. Business Objectives

**Why Sales exists.** A jewellery business must convert available, identified stock into settled, invoiced revenue at the counter, handling jewellery-specific pricing and mixed settlement. Sales is where commercial value is realised. (C1 §1, §4.)

**Problems solved (C1 §4).**
- Disconnected counter selling not reflecting true availability
- Jewellery pricing (making charges, jewellery GST) applied inconsistently
- Incomplete settlement handling, including old-gold exchange and split tender
- No structured estimate/hold handling at the counter

**Business outcomes.**
- Every sale results in a settled, associated-to-a-buyer invoice.
- Sold stock is released so inventory reflects the outcome.
- Settlement outcomes are available for finance to act on.

**Success criteria.**
1. A sale can be completed for a registered or walk-in customer with a correct jewellery invoice. **[Validated]**
2. Only available stock can be sold; sold pieces are released to Inventory as Sold. **[Validated]** (availability rule and Sold representation).
3. Billing correctly reflects making charges, discount, and 3% jewellery GST. **[Validated]**
4. A sale finalises only when fully settled; partial settlement cannot complete a sale. **[Validated]**
5. Held sales and estimates can be created without payment. **[Validated]**

---

## 3. Users

Roles from C3 that interact with Sales, and why. (Authority and permissions are defined in C3, not here.)

| Role (C3) | Why they use Sales |
|-----------|--------------------|
| **R5 Sales Executive** (primary owner) | Serves customers, builds the cart, applies discounts within policy, takes payment, and finalises the invoice. |
| **R2 Store / Branch Manager** (oversight) | Oversees counter sales and authorises exceptions such as out-of-policy discounts and returns. Prototype presented the Store Manager on the Quick Sale workspace. **[Validated]** presence. |
| **R1 Business Owner** | Consumes sales performance for management decisions (via M11). |
| **R6 Accountant / Finance Officer** (consumer) | Consumes settlement outcomes to maintain receivables and financial records (owned by M10). |
| **R8 Auditor / Compliance Reviewer** | Reviews sales, discounts, and invoices for accuracy and accountability. |

---

## 4. Business Processes

Business behaviour of each Sales process. (Behaviour only.)

### 4.1 Customer Identification & Selection
The buyer is identified before checkout: search a registered customer, register a new customer inline, or continue as a walk-in. A registered customer's context (loyalty, outstanding balance, wishlist, birthday recognition) is shown to inform the sale. The customer master is **owned by M7**; Sales selects/uses a customer and can trigger inline registration. **[Validated]** (BR-034, BR-035, BR-036).

### 4.2 Product Discovery & Barcode Scan
The operator finds jewellery via catalogue search/filter or by scanning a piece's tag to identify it. Identity resolution is **provided by M5**; the catalogue is **defined by M4**. **[Validated]** search; scan-to-identify consumes M5.

### 4.3 Product Selection (Cart Building)
Available ("In Stock") pieces are added to the cart; Reserved pieces cannot be added. Availability is **owned by M2**. **[Validated]** (BR-037).

### 4.4 Cart Billing
The cart shows Subtotal, Making Charges, Discount (₹), GST (3% jewellery standard), and Grand Total. Making charges, prices, and tax are **consumed from M9/M13**; Sales applies them and captures the counter discount. **[Validated]** (BR-039, BR-040).

### 4.5 Upsell Recommendations (optional)
Related jewellery recommendations may be shown to support the sale conversation. **[Validated]** (optional).

### 4.6 Quotation (Estimate) and Hold
A priced estimate can be saved/printed without payment, and a sale can be placed on hold without payment. **[Validated]** (BR-041, BR-042).

### 4.7 Checkout & Payment Allocation
At checkout, payment is allocated across Cash, UPI/QR, Card, Old Gold Exchange, and Gift Voucher/Coupon; amounts total to Amount Paid against the invoice due. Old-gold is consumed **as a tender only**. **[Validated]** (BR-043).

### 4.8 Sale Completion & Invoice Generation
A sale finalises only when allocated payments cover the invoice due; finalisation issues the invoice and clears the sale session for the next transaction. Partial payment leaves a balance and cannot finalise. **[Validated]** (BR-044, BR-045, BR-046).

### 4.9 Stock Release
On completion, the sold piece's outcome is reflected as **Sold in Inventory (M2)**; Sales triggers this, M2 owns the status. **[Validated]** representation.

### 4.10 Reservation Fulfilment — **[Planned]**
Selling a piece reserved for a specific customer directly through the sale. Currently the prototype blocks Reserved pieces from the cart (BR-037); reservation fulfilment is a commercial enhancement. Reservation status is **owned by M2**.

### 4.11 Sales History & Search — **[Planned]**
Enquiry into past sales and invoices. Named in navigation but not implemented in the prototype.

### 4.12 Sale Cancellation
An in-progress sale session can be abandoned/cleared (customer deselected, cart cleared). Cancellation of a **completed** sale and returns/credits are **[Planned]** (returns are a planned M6 capability).

---

## 5. Functional Requirements

Each requirement: Purpose · Business behaviour · Expected outcome · Preconditions · Postconditions · Business exceptions · Business constraints · Acceptance criteria. No technical design.

---

### FR-M6-01 — Customer Identification & Selection
**Purpose.** Associate every sale with a buyer identity.  
**Business behaviour.** Before checkout, the operator selects a registered customer, registers a new customer inline (name and phone), or continues as a walk-in. Registered-customer context (loyalty, outstanding balance, wishlist, birthday) is displayed. A selected customer can be deselected and changed before checkout. **[Validated]**  
**Expected outcome.** A buyer identity is set for the sale.  
**Preconditions.** A sale session is active.  
**Postconditions.** Checkout can proceed (subject to cart content).  
**Business exceptions.** Checkout is blocked until a customer or walk-in is chosen.  
**Business constraints.** BR-034, BR-035, BR-036. The **customer master is owned by M7**; Sales uses/selects a customer and triggers inline registration fulfilled by M7. Outstanding balance shown is a financial figure owned by **M10/M7**.  
**Acceptance criteria.**
- Checkout cannot open without a selected customer or walk-in.
- A new customer can be registered inline and used for the current sale.
- A selected customer can be cleared and replaced before checkout.

---

### FR-M6-02 — Product Discovery & Barcode Scan
**Purpose.** Find the exact jewellery to sell.  
**Business behaviour.** The operator searches/filters the sales catalogue or scans a piece's tag to identify it for selection. **[Validated]** search; scan-to-identify consumes M5.  
**Expected outcome.** The intended piece is located for adding to the cart.  
**Preconditions.** Catalogue items exist (M4); pieces have identity (M5).  
**Postconditions.** A piece is ready to add to the cart (FR-M6-03).  
**Business exceptions.** A scan that resolves to no piece or a reserved piece is handled per availability rules.  
**Business constraints.** The **catalogue is defined by M4**; **identity is provided by M5**. Sales performs neither.  
**Acceptance criteria.**
- Catalogue items can be found by search/filter.
- Scanning a tag identifies the corresponding piece for selection.

---

### FR-M6-03 — Add Available Items to Cart
**Purpose.** Build the sale from sellable stock only.  
**Business behaviour.** Only In-Stock pieces can be added to the cart; Reserved pieces cannot be added. **[Validated]**  
**Expected outcome.** A cart of sellable pieces.  
**Preconditions.** A piece is located and is In Stock.  
**Postconditions.** Cart contents drive billing and enable checkout/hold/estimate.  
**Business exceptions.** Reserved pieces are refused from the cart.  
**Business constraints.** BR-037. Availability/status is **owned by M2**; Sales consumes it and does not change stock status here.  
**Acceptance criteria.**
- In-Stock pieces can be added to the cart.
- Reserved pieces cannot be added and the operator is informed.

---

### FR-M6-04 — Cart Billing (Jewellery Pricing)
**Purpose.** Produce a correct jewellery bill.  
**Business behaviour.** The cart computes Subtotal, Making Charges, Discount (₹), GST at 3% jewellery standard, and Grand Total. GST is applied to the taxable amount after discount. **[Validated]**  
**Expected outcome.** An accurate billable total.  
**Preconditions.** At least one item in the cart.  
**Postconditions.** Total is ready for checkout, hold, or estimate.  
**Business exceptions.** A discount beyond policy requires approval (authority per C3 §5).  
**Business constraints.** BR-039, BR-040. **Prices, making charges, and tax rates are defined by M9/M13**; Sales applies them and captures a counter discount within policy. It does not define pricing or tax.  
**Acceptance criteria.**
- The cart shows Subtotal, Making Charges, Discount, GST (3%), and Grand Total.
- A rupee discount reduces the taxable base before GST and Grand Total.
- Making charges and GST reflect definitions sourced from M9/M13.

---

### FR-M6-05 — Upsell Recommendations (optional)
**Purpose.** Support the sale conversation.  
**Business behaviour.** Related jewellery recommendations may be presented during the sale. **[Validated]** (optional).  
**Expected outcome.** Optional additional selling opportunity.  
**Preconditions.** Product interest is shown.  
**Postconditions.** Recommended items may be added like any catalogue item.  
**Business exceptions.** None material.  
**Business constraints.** Recommendations draw on catalogue (M4) and availability (M2); Sales presents, it does not own catalogue or stock.  
**Acceptance criteria.**
- Recommendations can appear and recommended items follow normal cart rules.

---

### FR-M6-06 — Hold Sale
**Purpose.** Pause a sale without settling.  
**Business behaviour.** With items in the cart, the sale can be placed on hold, preserving the billing session. **[Validated]**  
**Expected outcome.** A held sale that can be resumed.  
**Preconditions.** Cart has at least one item.  
**Postconditions.** Sale is held; counter is free for the next transaction.  
**Business exceptions.** None material; held pieces' stock treatment is governed by M2.  
**Business constraints.** BR-038, BR-041. Persistence of held sales is **[Planned]**.  
**Acceptance criteria.**
- Hold is available only with a non-empty cart.
- A held sale preserves its cart and can be resumed.

---

### FR-M6-07 — Save Estimate / Quotation
**Purpose.** Provide a priced estimate before commitment.  
**Business behaviour.** With items in the cart, a priced estimate can be saved and printed without payment. **[Validated]**  
**Expected outcome.** A saved/printed estimate.  
**Preconditions.** Cart has at least one item.  
**Postconditions.** Estimate exists; no settlement occurs.  
**Business exceptions.** An estimate does not reserve or sell stock (reservation is M2; sale is finalisation).  
**Business constraints.** BR-038, BR-042. Estimate does not post financials (M10) or change stock (M2).  
**Acceptance criteria.**
- Save Estimate is available only with a non-empty cart.
- An estimate can be produced without completing payment.

---

### FR-M6-08 — Checkout & Split Payment Allocation
**Purpose.** Settle the invoice using real jewellery tender.  
**Business behaviour.** At checkout, payment is allocated across Cash, UPI/QR, Card, Old Gold Exchange, and Gift Voucher/Coupon; allocations total to Amount Paid and the Remaining Balance is shown. **[Validated]**  
**Expected outcome.** A settlement allocation against the invoice due.  
**Preconditions.** A customer/walk-in is selected and the cart is non-empty.  
**Postconditions.** If fully covered, finalisation becomes available (FR-M6-09); otherwise a balance remains.  
**Business exceptions.** Old-gold is accepted **as tender only**; a standalone old-gold buyback is out of scope (C2 §7.2 Future).  
**Business constraints.** BR-034, BR-038, BR-043. Sales **captures** tender as a business process; **financial posting and receivables are owned by M10**.  
**Acceptance criteria.**
- Payment can be split across the supported tender types.
- Amount Paid and Remaining Balance reflect the allocations.
- Old-gold appears only as a tender, not as a purchase transaction.

---

### FR-M6-09 — Sale Finalisation & Invoice Generation
**Purpose.** Complete a fully settled sale and issue its invoice.  
**Business behaviour.** Finalisation is available only when allocated payments cover the invoice due. Finalising issues the sales invoice and clears the cart and customer selection for the next transaction. Partial payment cannot finalise. **[Validated]** (print simulated in prototype).  
**Expected outcome.** A settled sale with an issued invoice; a clean counter for the next sale.  
**Preconditions.** Full settlement allocated (FR-M6-08).  
**Postconditions.** Invoice exists; sale session reset; stock release triggered (FR-M6-10); settlement available to Accounts (M10).  
**Business exceptions.** Under-settlement leaves the sale open (FR-M6-08).  
**Business constraints.** BR-044, BR-045, BR-046. Sales **triggers** accounting and stock release; it performs neither. Persistence is **[Planned]**.  
**Acceptance criteria.**
- Finalisation is unavailable while a balance is due.
- Finalising issues the invoice and clears the sale session.
- A finalised sale makes its settlement outcome available to finance (M10).

---

### FR-M6-10 — Stock Release on Completion
**Purpose.** Ensure inventory reflects sold pieces.  
**Business behaviour.** On completion, each sold piece's outcome is reflected as **Sold in Inventory**. Sales triggers the outcome; the status is set and owned by M2. **[Validated]** representation.  
**Expected outcome.** Sold pieces no longer appear as available.  
**Preconditions.** Sale finalised (FR-M6-09).  
**Postconditions.** Inventory shows the pieces as Sold (M2 movement history reflects the sale outcome).  
**Business exceptions.** None material; concurrency of availability is governed by M2.  
**Business constraints.** **Stock status is owned by M2** (PRD-M2 FR-M2-08/10); Sales must never set stock status directly beyond triggering the sale outcome.  
**Acceptance criteria.**
- Completing a sale results in the sold pieces being reflected as Sold in Inventory.
- Sales does not otherwise modify stock status or custody.

---

### FR-M6-11 — Sale Session Reset / In-Progress Cancellation
**Purpose.** Keep the counter clean between transactions.  
**Business behaviour.** An in-progress sale can be abandoned/cleared (customer deselected, cart cleared); successful finalisation also resets the session. **[Validated]**  
**Expected outcome.** A fresh sale session.  
**Preconditions.** A sale session exists.  
**Postconditions.** Cart, discount, and customer selection are cleared.  
**Business exceptions.** Cancelling a **completed** sale and issuing returns/credits are **[Planned]** (FR-M6-13).  
**Business constraints.** BR-046. Clearing an in-progress cart does not affect stock (M2) or finance (M10).  
**Acceptance criteria.**
- An in-progress sale can be cleared without side effects on stock or finance.
- After finalisation the session resets automatically.

---

### FR-M6-12 — Reservation Fulfilment — **[Planned]**
**Purpose.** Sell a piece reserved for a specific customer.  
**Business behaviour.** Convert an existing reservation into a sale for the reserving customer. Currently Reserved pieces are blocked from the cart (BR-037); this is a commercial enhancement.  
**Expected outcome.** A reserved piece is sold to its reserving customer and released.  
**Preconditions.** A piece is Reserved (status owned by M2) for the customer.  
**Postconditions.** Sale completes; reservation is consumed; stock reflects Sold.  
**Business exceptions.** Reservation for a different customer must not be fulfilled without authorisation.  
**Business constraints.** **Reservation status is owned by M2**; Sales requests fulfilment and consumes the reservation.  
**Acceptance criteria (target).**
- A reserved piece can be sold to its reserving customer.
- Fulfilment consumes the reservation and results in a Sold outcome in M2.

---

### FR-M6-13 — Sales Returns / Credit — **[Planned]**
**Purpose.** Handle post-sale returns.  
**Business behaviour.** Process a return/credit against a completed sale. Not implemented in the prototype.  
**Expected outcome.** A controlled return with appropriate stock and financial consequences.  
**Preconditions.** A completed sale/invoice exists.  
**Postconditions.** Return recorded; stock consequence handled by M2; financial consequence handled by M10.  
**Business exceptions.** Returns require managerial authorisation (C3 §5).  
**Business constraints.** Sales owns the return document; **stock re-entry is M2** and **financial credit is M10**.  
**Acceptance criteria (target).**
- A return can be recorded against an existing sale with manager approval.
- Stock and financial effects are delegated to M2 and M10.

---

### FR-M6-14 — Sales History & Search — **[Planned]**
**Purpose.** Enquire into past sales.  
**Business behaviour.** Search and inspect completed sales and invoices. Named in navigation but not implemented in the prototype.  
**Expected outcome.** Past sales are findable and inspectable.  
**Preconditions.** Completed sales exist.  
**Postconditions.** Sale records are available for enquiry.  
**Business exceptions.** None material.  
**Business constraints.** Enterprise sales analytics belong to **M11**; M6 owns operational sales enquiry only.  
**Acceptance criteria (target).**
- Completed sales can be searched and inspected within Sales.

---

## 6. Business Rules

Sales rules are owned in Layer 0 [Business Rules Catalogue](../layer-0/05-BUSINESS-RULES-CATALOGUE.md) as **BR-034 through BR-046** and are **referenced, not redefined**, here.

| Area | Rules | Note |
|------|-------|------|
| Customer at sale | BR-034, BR-035, BR-036 | Customer/walk-in required; inline registration triggers **M7**. |
| Cart eligibility | BR-037, BR-038 | Only In-Stock sellable (availability from **M2**); actions need a non-empty cart. |
| Jewellery billing | BR-039, BR-040 | Making charges and 3% GST consumed from **M9/M13**; rupee discount applied at counter. |
| Hold & estimate | BR-041, BR-042 | Pause or quote without settlement. |
| Settlement | BR-043, BR-044, BR-045 | Split tender; finalise only when fully covered; partial leaves balance. |
| Session close | BR-046 | Cart and customer cleared after finalisation. |

Additional commercial Sales rules (e.g. reservation fulfilment, returns) will be added by **extending Layer 0 `05`** per the roadmap — not in this PRD. This PRD introduces no new rule text.

---

## 7. Data Requirements

Business records only — purpose, ownership, lifecycle, relationships. No schema.

| Record | Purpose | Ownership | Lifecycle | Key relationships |
|--------|---------|-----------|-----------|-------------------|
| **Sale transaction / cart session** | The working sale being built | M6 | Active → held / finalised / cleared | References catalogue items (M4), pieces & availability (M2), customer (M7) |
| **Sales invoice** | The settled record of a completed sale | M6 | Created on finalisation | References sold pieces (M2), customer (M7), pricing (M9); settlement handed to M10 |
| **Sales line item** | Each piece/charge on the sale | M6 | Created with the sale | References a piece (M2) and its price (M9) |
| **Payment allocation record** | The tender captured for the invoice (business process) | M6 (capture) | Allocated at checkout | Financial posting/receivable owned by M10 |
| **Estimate / quotation** | A priced, unsettled quote | M6 | Saved/printed; may convert to sale | References catalogue (M4), pricing (M9) |
| **Sales return / credit** — **[Planned]** | A post-sale return record | M6 | Created against a completed sale | Stock effect via M2; credit via M10 |

M6 owns the sale-side transaction records only. It does **not** own stock (M2), identity (M5), customer master (M7), pricing (M9), or financial postings (M10).

---

## 8. User Experience Expectations

Business behaviour expectations only — no UI mockups or layouts.

- **Fast checkout.** Completing a sale should be quick, with minimal steps from cart to invoice. **[Validated]** intent.
- **Reliable barcode scan.** Scanning should identify the exact piece dependably (identity from M5).
- **Clear payment workflow.** Split-tender allocation and the remaining balance should be obvious and hard to get wrong.
- **Confidence before finalising.** The operator should clearly see totals and settlement status before completing the sale.
- **Simple invoice generation.** Issuing the invoice should be a single, clear action once settled.
- **Smooth customer handling.** Selecting, registering, or choosing walk-in should be effortless and non-blocking.
- **Trust in availability.** Only truly sellable pieces should be addable, avoiding oversell.

---

## 9. Reporting Requirements

Sales-owned reports only. Enterprise/cross-module analytics belong to **M11**.

- Daily sales / sales register — **[Planned]** (data validated; formal report planned)
- Sales by branch — **[Planned]**
- Sales by employee — **[Planned]**
- Held sales and saved estimates — **[Validated]** data; report **[Planned]**
- Cancelled/returned sales — **[Planned]** (with FR-M6-13)

**Outstanding payments are not an M6 report:** M6 requires full settlement to finalise (BR-044/045), so receivables/outstanding balances are owned by **M10**.

Consolidated enterprise sales analytics are **not** defined here (→ M11).

---

## 10. Notifications

Sales-generated business **events** only. Notification delivery infrastructure belongs to **M12**.

- Sale completed
- Invoice generated
- Payment received (settlement captured)
- Sale placed on hold / estimate saved
- Reservation converted to sale — **[Planned]** (with FR-M6-12)
- Sale cancelled / return recorded — **[Planned]** (with FR-M6-13)

M6 defines *what events occur*; M12 owns *how* they are delivered and to whom.

---

## 11. Integration Expectations

Business interactions only — no APIs. M6 references these modules; it does not perform their work.

| Module | Business interaction |
|--------|----------------------|
| **M2 Inventory** | Sales consume availability and sell from In-Stock pieces; completion triggers the Sold outcome owned by M2; reservation status is owned by M2. |
| **M5 Barcode & Tagging** | Sales scan a tag to identify the exact piece; identity is provided by M5, never generated by Sales. |
| **M7 Customer** | Sales select a customer or walk-in and can trigger inline registration; the customer master is owned by M7. |
| **M9 Pricing & Metal Rate** | Sales apply prices, making charges, and discounts within policy; price/rate definitions are owned by M9. |
| **M10 Accounts** | Sales trigger accounting by handing settlement outcomes to Accounts; posting, receivables, and ledger are owned by M10. |
| **M11 Reporting & Insights** | Sales supply data for consolidated analytics owned by M11. |
| **M13 Administration & Governance** | Tax setup, branch, and configuration (e.g. discount thresholds) are provided by M13. |

---

## 12. Non-Functional Expectations

Business language only.

- **Accuracy.** Billing, tender allocation, and invoice totals must be exact; no oversell of unavailable pieces.
- **Speed.** Counter transactions should feel immediate to keep queues short.
- **Auditability.** Sales, discounts, tenders, and invoices must be attributable and reviewable (C3 audit principle).
- **Business continuity.** Counter selling is revenue-critical and must remain reliable during business hours.
- **Reliability.** No completed sale/invoice should be lost; held sales and estimates must be safely resumable.
- **Scalability.** Behaviour must hold across high transaction volumes and multiple branches (C1 §7).
- **Compliance.** Apply jewellery GST correctly, present values in ₹, and issue compliant invoices (tax setup owned by M13).
- **Customer confidence.** Clear totals, settlement, and invoicing should build buyer trust at the point of sale.

---

## 13. Assumptions

Business assumptions only.

- Every completed sale is associated with a buyer (registered or walk-in). **[Validated]** (BR-034)
- Only available ("In Stock") pieces can be sold. **[Validated]** (BR-037)
- Jewellery billing separates making charges and applies 3% jewellery GST. **[Validated]** (BR-039)
- Settlement may combine multiple tender types, including old-gold as tender. **[Validated]** (BR-043)
- A sale completes only when fully settled. **[Validated]** (BR-044/045)
- Prices/making charges come from M9; tax setup from M13; identity from M5; availability and Sold outcome from M2; customer master from M7; financial posting from M10.

---

## 14. Future Enhancements

Sales-only enhancements. No module redesign; no new modules introduced.

- **Reservation fulfilment** at the counter (FR-M6-12). **[Planned]**
- **Returns integration** with stock and finance consequences (FR-M6-13). **[Planned]**
- **Sales history & enquiry** (FR-M6-14). **[Planned]**
- **Digital receipts** (e.g. shared electronically) alongside printed invoices. **[Planned]**
- **Loyalty programmes and gift cards** applied at the counter (loyalty master remains M7). **[Planned]**
- **Appointment selling / clienteling** to support high-value jewellery selling. **[Planned]**
- **Omnichannel fulfilment** reflecting online channels (channel connection is a C1 §10 touchpoint). **[Planned]**
- **Enhanced split-payment and part-payment schemes** where business policy allows. **[Planned]**

---

## 15. Validation Checklist

| Check | Result |
|-------|--------|
| Fully aligned with C1 | Pass — jewellery-native counter selling across operating models |
| Fully aligned with C2 M6 | Pass — commercial transaction only; within M6 records and boundaries |
| Fully aligned with C3 | Pass — roles referenced by why-they-use; no permissions defined |
| Fully aligned with PRD-M2 | Pass — Sales consumes availability and triggers Sold; M2 owns stock |
| Fully aligned with PRD-M5 | Pass — Sales consumes identity; never generates barcode identity |
| No implementation details | Pass — behaviour and outcomes only |
| No UI design | Pass — UX stated as expectations, not layouts |
| No APIs | Pass — integrations are business interactions |
| No database | Pass — data section is business records only |
| No RBAC | Pass — authority deferred to C3 |
| No workflow diagrams | Pass — processes described in business prose |
| Business behaviour only | Pass |
| Module boundaries preserved | Pass — M1/M2/M3/M4/M5/M7/M9/M10/M11/M13 referenced, never redefined |
| No ownership conflicts | Pass — Sales consumes stock/identity/pricing, triggers accounting/stock release |

**Boundary reaffirmation:** Sales owns the commercial transaction, customer purchase, invoice creation, checkout, reservation fulfilment (planned), and payment capture (business process only). Inventory owns stock/status/custody/valuation. Barcode owns identity/labels/verification. Pricing owns price definitions/metal rates/policy. Accounts owns ledger/posting/tax accounting/receivables/payables. Reporting owns enterprise analytics. Administration owns configuration.

---

## 16. Status and Next Step

| Item | Status |
|------|--------|
| PRD-M6 — Sales Management | Created — ready for review |
| C4 — Product Roadmap | Intentionally deferred |
| Other module PRDs | PRD-M2 and PRD-M5 exist; others not started |

Layer 0, C1, C2, C3, PRD-M2, and PRD-M5 were not modified. New Sales business rules, when needed, will be added by extending Layer 0 `05` per the roadmap — not within this PRD.

---

*End of PRD-M6 — Sales Management.*
