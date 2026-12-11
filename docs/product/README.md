# BOP Product Documentation

Index of product documentation for the Jewellery-demo / Calcutta Jewellers (CJ) programme.

## Folder map

```
docs/product/
├── README.md                 ← you are here
├── blueprint/                Scope A — interactive CJ prototype (controlling)
├── cj/                       Scope B — current CJ commercial suite
│   └── specs/                Module specifications (CM-xx)
├── layer-0/                  Locked historical demo observation suite
└── legacy/                   Superseded precious-jewellery commercial docs
```

---

## Start here (current work)

| Need | Open |
|------|------|
| What the **prototype** must do | [blueprint/MASTER-PROTYPE-BLUEPRINT.md](./blueprint/MASTER-PROTYPE-BLUEPRINT.md) |
| What the **commercial product** is | [cj/CJ-C1-PRODUCT-DEFINITION.md](./cj/CJ-C1-PRODUCT-DEFINITION.md) |
| Module map (CM-01–CM-16) | [cj/CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md](./cj/CJ-C2-COMMERCIAL-MODULE-CATALOGUE.md) |
| Roles & permissions | [cj/CJ-C3-ROLES-AND-PERMISSIONS.md](./cj/CJ-C3-ROLES-AND-PERMISSIONS.md) |
| Prototype vs commercial split | [cj/CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md](./cj/CJ-PROTOTYPE-VS-COMMERCIAL-SCOPE-MATRIX.md) |
| Open CJ questions | [cj/CJ-CLARIFICATION-REGISTER.md](./cj/CJ-CLARIFICATION-REGISTER.md) |

### Module specifications

| Module | Spec |
|--------|------|
| CM-01 Organisation & Locations | [cj/specs/CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md](./cj/specs/CJ-SPEC-CM-01-ORGANISATION-AND-LOCATIONS.md) *(Product Owner Approved)* |
| CM-02 Product & Catalogue | [cj/specs/CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md](./cj/specs/CJ-SPEC-CM-02-PRODUCT-AND-CATALOGUE.md) |
| CM-03 Supplier Management | [cj/specs/CJ-SPEC-CM-03-SUPPLIER-MANAGEMENT.md](./cj/specs/CJ-SPEC-CM-03-SUPPLIER-MANAGEMENT.md) |
| CM-04 Procurement | [cj/specs/CJ-SPEC-CM-04-PROCUREMENT.md](./cj/specs/CJ-SPEC-CM-04-PROCUREMENT.md) |
| CM-05 Goods Receipt (GRN) | [cj/specs/CJ-SPEC-CM-05-GOODS-RECEIPT.md](./cj/specs/CJ-SPEC-CM-05-GOODS-RECEIPT.md) |
| CM-06 Barcode & Tagging | [cj/specs/CJ-SPEC-CM-06-BARCODE-AND-TAGGING.md](./cj/specs/CJ-SPEC-CM-06-BARCODE-AND-TAGGING.md) *(Product Owner Approved)* |
| CM-07 Inventory Management | [cj/specs/CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md](./cj/specs/CJ-SPEC-CM-07-INVENTORY-MANAGEMENT.md) *(Product Owner Approved)* |
| CM-08 Stock Operations | [cj/specs/CJ-SPEC-CM-08-STOCK-OPERATIONS.md](./cj/specs/CJ-SPEC-CM-08-STOCK-OPERATIONS.md) *(Product Owner Approved)* |
| CM-09 Customer Management | [cj/specs/CJ-SPEC-CM-09-CUSTOMER-MANAGEMENT.md](./cj/specs/CJ-SPEC-CM-09-CUSTOMER-MANAGEMENT.md) *(Product Owner Approved)* |
| CM-10 Sales & Billing | [cj/specs/CJ-SPEC-CM-10-SALES-AND-BILLING.md](./cj/specs/CJ-SPEC-CM-10-SALES-AND-BILLING.md) *(Product Owner Approved)* |
| CM-11 Pricing & Discounts | [cj/specs/CJ-SPEC-CM-11-PRICING-AND-DISCOUNTS.md](./cj/specs/CJ-SPEC-CM-11-PRICING-AND-DISCOUNTS.md) *(Product Owner Approved)* |
| CM-12 Operational Finance | [cj/specs/CJ-SPEC-CM-12-OPERATIONAL-FINANCE.md](./cj/specs/CJ-SPEC-CM-12-OPERATIONAL-FINANCE.md) *(Product Owner Approved)* |
| CM-13 Store Performance & P&L | [cj/specs/CJ-SPEC-CM-13-STORE-PERFORMANCE-AND-PL.md](./cj/specs/CJ-SPEC-CM-13-STORE-PERFORMANCE-AND-PL.md) *(Product Owner Approved)* |
| CM-14 Reporting & Insights | [cj/specs/CJ-SPEC-CM-14-REPORTING-AND-INSIGHTS.md](./cj/specs/CJ-SPEC-CM-14-REPORTING-AND-INSIGHTS.md) *(Product Owner Approved)* |
| CM-15 Notifications & Alerts | [cj/specs/CJ-SPEC-CM-15-NOTIFICATIONS-AND-ALERTS.md](./cj/specs/CJ-SPEC-CM-15-NOTIFICATIONS-AND-ALERTS.md) *(Product Owner Approved)* |
| CM-16 Administration & Configuration | [cj/specs/CJ-SPEC-CM-16-ADMINISTRATION-AND-CONFIGURATION.md](./cj/specs/CJ-SPEC-CM-16-ADMINISTRATION-AND-CONFIGURATION.md) *(Product Owner Approved)* |
| IAS Integrated Accounting Subsystem | [cj/specs/CJ-SPEC-IAS-INTEGRATED-ACCOUNTING-SUBSYSTEM.md](./cj/specs/CJ-SPEC-IAS-INTEGRATED-ACCOUNTING-SUBSYSTEM.md) *(Product Owner Approved; named subsystem — no CM number)* |

### Cross-module analysis

| Doc | Purpose |
|-----|---------|
| CM-01→CM-05 dependencies | [cj/CJ-CROSS-MODULE-DEPENDENCY-CM01-CM05.md](./cj/CJ-CROSS-MODULE-DEPENDENCY-CM01-CM05.md) |
| IAS amendment pack / event contracts | [cj/amendments/README.md](./cj/amendments/README.md) |
| IAS analysis pack | [../analysis/](../analysis/) |
| Final consolidated product plan | [cj/BOP-FINAL-PRODUCT-PLAN.md](./cj/BOP-FINAL-PRODUCT-PLAN.md) |
| Implementation roadmap (current) | [cj/BOP-IMPLEMENTATION-ROADMAP.md](./cj/BOP-IMPLEMENTATION-ROADMAP.md) |
| Hybrid GRN and non-catalogue amendment proposal | [cj/amendments/BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS.md](./cj/amendments/BOP-AMD-HYBRID-GRN-AND-NONCATALOGUE-ITEMS.md) |

---

## `blueprint/` — Scope A controlling

Interactive CJ prototype specification. Governs the current demonstration. Does not replace CJ-C1/CJ-C2 for commercial ERP scope.

---

## `cj/` — Current commercial suite (imitation jewellery)

Authoritative for **Scope B**. Distinguishes reusable core vs CJ configuration. No precious-metal product direction.

---

## `layer-0/` — Locked prototype evidence

Factual record of the earlier 5-screen demo (workflows, capabilities, rules). **Do not rewrite.** Historical domain assumptions (precious jewellery) may conflict with CJ; Blueprint + `cj/` prevail for current work.

| File | Role |
|------|------|
| BOP-PRODUCT-INTELLIGENCE.md | Observable demo facts |
| 03-BUSINESS-WORKFLOW-CATALOGUE.md | Implemented workflows |
| 04-BUSINESS-CAPABILITY-CATALOGUE.md | Implemented capabilities |
| 05-BUSINESS-RULES-CATALOGUE.md | Implemented rules (BR-001+) |
| DOCUMENTATION-CONSISTENCY-REVIEW.md | Canonical prototype terms |

---

## `legacy/` — Historical only

Precious-jewellery C1–C3, module PRDs, SRS, and old documentation roadmap. **Not authoritative for CJ delivery.** Kept for reference and traceability.

---

## Authority reminder

| Scope | Governor |
|-------|----------|
| **A** Interactive CJ prototype | `blueprint/` Master Prototype Blueprint |
| **B** Commercial BOP ERP | `cj/` CJ-C1 + CJ-C2 (+ CJ-C3 for authorization) |
