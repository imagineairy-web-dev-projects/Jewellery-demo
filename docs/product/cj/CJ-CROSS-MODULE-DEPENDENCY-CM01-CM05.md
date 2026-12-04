# Cross-Module Dependency Report — CM-01 to CM-05

**Product:** BOP — Back Office Portal  
**Document type:** Product dependency analysis  
**Audience:** Product Owner, Antigravity, QA  
**Role:** Product Strategist  
**Date:** 4 December 2026  
**Status:** Ready for Product Owner Review  

**Purpose:** State what each of CM-01–CM-05 **owns** and **consumes**, so engineering does not create duplicate masters or ledgers while building the shared foundation and early screens.

**Governors:** Blueprint (Scope A) · CJ-C1/C2 (Scope B) · CJ-SPEC-CM-02/03/04 · CJ-C3  

---

## 1. Ownership map (no duplicates)

| Business data | Owns | Consumed by | Must not duplicate in |
|---------------|------|-------------|------------------------|
| Organisation, stores, warehouses, stock locations | **CM-01** | CM-04 (optional), CM-05, CM-07, CM-08, CM-10, CM-13 | Screen-local location lists |
| Product / SKU / category / catalogue status | **CM-02** | CM-04, CM-05, CM-06, CM-07, CM-10, CM-11 | Per-page product arrays |
| Supplier master, contacts, terms, supplier status | **CM-03** | CM-04, CM-05, CM-12 | Free-text-only supplier once master exists |
| Purchase Order, PO lines, PO fulfilment state | **CM-04** | CM-05 (link), CM-03 history view, CM-14 | GRN inventing a second PO store |
| GRN, receipt lines, receipt/landed cost on receipt | **CM-05** | CM-04 (fulfilment), CM-06, CM-07, CM-12 | Catalogue “creating stock” |
| Inventory balances, cost basis, movement history | **CM-07** *(downstream of CM-05)* | CM-08, CM-10, CM-13 | PO confirm writing stock |
| Payable balance / supplier payments | **CM-12** *(downstream)* | CM-03 balance **display only** | CM-03 supplier ledger |
| Selling-price **policy** | **CM-11** | CM-02 ref price, CM-10 | CM-02 owning discount engine |
| Attribute schema, numbering, thresholds, SoD mode | **CM-16** | All of the above | Hardcoded precious tax / thresholds |

---

## 2. Module-by-module: owns vs consumes

### CM-01 — Organisation & Locations

| Owns | Consumes |
|------|----------|
| Organisation profile | CM-16 config hooks |
| Store / warehouse / stockroom masters | — |
| Location hierarchy | — |

**Used by:** CM-05 receiving location; CM-07 stock by location; CM-08 transfers; CM-10 selling store; CM-13 store P&L.

---

### CM-02 — Product & Catalogue

| Owns | Consumes |
|------|----------|
| Product / SKU master | CM-16 attribute schema (Scope B) |
| Category / collection | CM-11 for price *policy* (CM-02 may hold selling-price **reference**) |
| Catalogue Active/Inactive | — |
| Optional parent/design grouping | — |

**Used by:** CM-04 new PO lines (Active only); CM-05 new standalone GRN lines (Active only); CM-05 may still receive **approved PO lines** if product later Inactive; CM-06 labels; CM-07 balances by SKU; CM-10 sales.

**Does not own:** Stock qty, inventory cost basis, barcode issuance, payables.

---

### CM-03 — Supplier Management

| Owns | Consumes / displays |
|------|---------------------|
| Supplier master, contacts, addresses, terms, status | **Displays** PO/GRN history from CM-04/CM-05 |
| Optional supplier–product links (Scope B / open) | **Displays** outstanding balance from **CM-12 only** |

**Used by:** CM-04 (Active supplier on new PO); CM-05 (Active supplier on new GRN).

**Does not own:** PO, GRN, stock, payable ledger, inventory cost.

---

### CM-04 — Procurement

| Owns | Consumes |
|------|----------|
| Purchase Order + lines | Active supplier (CM-03) |
| PO status / fulfilment counters (derived from completed GRNs) | Active SKU (CM-02) for **new** lines |
| Purchase return / requisition *(only if authorised)* | CM-16 thresholds, numbering, tax display |
| PO line purchase **commitment** price | CM-01 optional expected location |

**Triggers:** CM-05 receipt against PO; does **not** post stock.

**Does not own:** Inventory, GRN document, payables, product/supplier masters.

---

### CM-05 — Goods Receipt

| Owns | Consumes |
|------|----------|
| GRN + lines | Supplier (CM-03); optional PO (CM-04) |
| Receipt / landed cost on the GRN | Product/SKU (CM-02); location (CM-01) |
| Draft vs Complete lifecycle | — |

**Spec:** [CJ-SPEC-CM-05-GOODS-RECEIPT.md](./specs/CJ-SPEC-CM-05-GOODS-RECEIPT.md) (Ready for Product Owner Review).

**Posts into:** CM-07 inventory + cost lots; updates CM-04 fulfilment; may contribute payable context for CM-12.

**Rules:**  
- Direct GRN without PO allowed.  
- New Direct lines: Active SKU + Active supplier.  
- PO-linked receipt remains allowed if supplier/product later Inactive (CM-02 PR-004; CM-03 SR-008; CM-04 PO-013).  
- Draft GRN ≠ stock; Complete once.

---

## 3. Dependency flow (business process)

```
CM-16 (config) ──┐
CM-01 (locations)┤
                 ▼
        CM-02 Product     CM-03 Supplier
                 \           /
                  \         /
                   ▼       ▼
                  CM-04 Procurement (PO)
                        │
                        ▼
                  CM-05 Goods Receipt
                        │
                        ▼
                  CM-07 Inventory (cost basis)
                        │
                        ▼
                  CM-12 Ops Finance (payables) ←── CM-03 displays balance only
```

---

## 4. Critical non-duplication rules for Antigravity

1. **One product master** resolved by SKU across catalogue, PO, GRN, inventory, sales.  
2. **One supplier master** resolved by supplier ID on PO/GRN.  
3. **PO confirm never writes inventory.**  
4. **Barcode print never writes inventory.**  
5. **Supplier profile balance = CM-12 query**, not a second ledger.  
6. **PO purchase price ≠ inventory cost basis ownership** (commitment vs CM-05/CM-07).  
7. **Inactive catalogue/supplier** blocks **new** lines; does not erase history or block receivable approved PO lines (products).

---

## 5. Scope A vs Scope B (this chain)

| Capability | Scope A | Scope B |
|------------|---------|---------|
| Locations demo set | Required | Full configurable |
| Catalogue + suppliers + PO + GRN spine | Required | Deeper governance |
| Requisitions | Only if CJ-13 | Optional |
| PO amendments / purchase returns | Minimal / out | Full |
| Supplier–product links | Not required | If confirmed |
| Enforced RBAC / thresholds | Simulate | Enforce |
| Wholesale trade pricing | Out | Only if approved |

Precious-metal, manufacturing, full GL, HR: **out**.

---

## 6. Unresolved clarifications — implementation impact

| ID | Topic | Modules hit | If unresolved, Scope A should |
|----|-------|-------------|-------------------------------|
| **CJ-13** | Purchase requisitions | CM-04 | Omit requisitions |
| **CJ-14 / CJ-41** | PO approval thresholds | CM-04, CM-16 | Demo thresholds only; label as demo |
| **CJ-15** | Landed cost allocation | CM-05, CM-07 | Keep explicit demo allocation; PO stores commitment price |
| **CJ-16** | Over-receipt vs PO | CM-05, CM-04 | Defer hard rule to CM-05; do not invent in CM-04 |
| **CJ-24** | Tax treatment | CM-04, CM-05, CM-10, CM-16 | Configurable demo tax; no precious 3% hardcode |
| **CJ-34** | Supplier payment terms / advances | CM-03, CM-12 | Simple terms text/due days |
| **CJ-42** | SoD mode | CM-04, CM-16 | Simulate Standard-like (creator ≠ sole approver above threshold) |
| **CJ-08** | Advanced variants | CM-02 | Keep one SKU = one stockable product; no variant engine |
| **CM03-Q1–Q4** | Tax ID, credit hold, supplier–product, name uniqueness | CM-03 | Optional fields; Active/Inactive only; no supplier–product UI |
| **CM04-Q1–Q3** | Approve-before-receive; short-close; tax on PO | CM-04 | Prefer approve before receive; leave short-close provisional |

---

## 7. Status

| Item | Status |
|------|--------|
| This dependency report | **Ready for Product Owner Review** |
| CM-05 full specification | **Not started** (contract above only) |

---

*End of Cross-Module Dependency Report — CM-01 to CM-05.*
