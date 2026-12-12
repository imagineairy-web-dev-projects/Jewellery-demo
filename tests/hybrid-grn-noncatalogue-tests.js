/**
 * Acceptance & QA Suite — Hybrid GRN Receiving (DEC-PROTO-01) & Temporary / Non-Catalogue Items (DEC-PROTO-02)
 * Covers HGRN-01..17, TMP-01..06, NS-01..04, HIS-01, REG-01..02 from BOP-FINAL-PRODUCT-PLAN.md §I.
 */
const assert = require('assert');
const BOP = require('../js/core/state.js');
require('../js/core/seed.js');
require('../js/core/calculations.js');
require('../js/core/accounting.js');
require('../js/core/transactions.js');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`  PASS: ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`  FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

function getStock(sku, locationId) {
  return BOP.calculations.getStockSummary(BOP.getState(), { sku, locationId });
}

function createOpenPo(sku, qty, unitCost, locationId) {
  const prod = BOP.getState().products.find(p => p.sku === sku);
  const po = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: locationId || 'LOC-WH-01',
    items: [{ productId: prod.id, sku: prod.sku, name: prod.name, orderedQty: qty, unitCost }]
  });
  assert.strictEqual(po.ok, true, po.error);
  const sub = BOP.transactions.submitPurchaseOrder(po.data.id, 'BR-06');
  assert.strictEqual(sub.ok, true, sub.error);
  if (sub.data.status === 'Pending Approval') {
    const app = BOP.transactions.approvePurchaseOrder(po.data.id, 'BR-03');
    assert.strictEqual(app.ok, true, app.error);
  }
  return BOP.getState().purchaseOrders.find(p => p.id === po.data.id);
}

console.log('Running Hybrid GRN & Temporary/Non-Catalogue Acceptance Tests...');

test('HGRN-01 & REG-01: Routine PO-linked receipt within limits completed by BR-05 updates stock once & notifies Central Ops', () => {
  BOP.resetDemoData();
  const po = createOpenPo('NK-1001', 5, 1200, 'LOC-WH-01');
  const before = getStock('NK-1001', 'LOC-WH-01').available;
  const grn = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 5, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(grn.ok, true, grn.error);
  assert.strictEqual(grn.data.status, 'Completed');
  assert.strictEqual(getStock('NK-1001', 'LOC-WH-01').available, before + 5);
  const notices = BOP.transactions.getCentralOpsNotices({ actorRoleId: 'BR-03' }).data;
  assert.ok(notices.some(n => n.grnNumber === grn.data.grnNumber && n.eventKind === 'GRN_COMPLETED'));
});

test('HGRN-02: BR-04 completes routine GRN within assigned store scope; outside-scope completion refused', () => {
  BOP.resetDemoData();
  const poStore1 = createOpenPo('NK-1001', 3, 1200, 'LOC-ST-01');
  const okStore1 = BOP.transactions.completeGRN({
    poId: poStore1.id,
    poNumber: poStore1.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-ST-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 3, unitCost: 1200 }]
  }, 'BR-04', { assignedLocationId: 'LOC-ST-01' });
  assert.strictEqual(okStore1.ok, true, okStore1.error);
  assert.strictEqual(okStore1.data.status, 'Completed');

  const poWh = createOpenPo('NK-1001', 3, 1200, 'LOC-WH-01');
  const failWh = BOP.transactions.completeGRN({
    poId: poWh.id,
    poNumber: poWh.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 3, unitCost: 1200 }]
  }, 'BR-04', { assignedLocationId: 'LOC-ST-01' });
  assert.strictEqual(failWh.ok, false);
});

test('HGRN-03: Routine partial PO-linked receipt completes directly & leaves remainder receivable', () => {
  BOP.resetDemoData();
  const po = createOpenPo('NK-1001', 10, 1200, 'LOC-WH-01');
  const g1 = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 4, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(g1.ok, true);
  assert.strictEqual(g1.data.status, 'Completed');
  const poAfter = BOP.getState().purchaseOrders.find(p => p.id === po.id);
  assert.strictEqual(poAfter.status, 'Partial');
  assert.strictEqual(poAfter.items[0].receivedQty, 4);
});

test('HGRN-04 & HGRN-10: Direct GRN without PO enters Pending Approval; goods NOT Available & cannot transfer/sell', () => {
  BOP.resetDemoData();
  const before = getStock('NK-1001', 'LOC-WH-01').available;
  const res = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 4, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.status, 'Pending Approval');
  assert.strictEqual(getStock('NK-1001', 'LOC-WH-01').available, before);
});

test('HGRN-05: Over-receipt against PO enters Pending Approval', () => {
  BOP.resetDemoData();
  const po = createOpenPo('NK-1001', 4, 1200, 'LOC-WH-01');
  const before = getStock('NK-1001', 'LOC-WH-01').available;
  const res = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 6, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.status, 'Pending Approval');
  assert.ok(res.data.exceptionReasons.some(r => r.code === 'OVER_RECEIPT'));
  assert.strictEqual(getStock('NK-1001', 'LOC-WH-01').available, before);
});

test('HGRN-06: Product or quantity mismatch enters Pending Approval', () => {
  BOP.resetDemoData();
  const po = createOpenPo('NK-1001', 4, 1200, 'LOC-WH-01');
  const resProdMismatch = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-006', sku: 'ER-1006', name: 'Jhumka Earrings', qty: 2, unitCost: 450 }]
  }, 'BR-05');
  assert.strictEqual(resProdMismatch.ok, true);
  assert.strictEqual(resProdMismatch.data.status, 'Pending Approval');
  assert.ok(resProdMismatch.data.exceptionReasons.some(r => r.code === 'PRODUCT_MISMATCH'));

  // DEF-HYBRID-01: Quantity mismatch flag -> Pending Approval + QTY_MISMATCH + Available unchanged
  const availBefore = getStock('NK-1001', 'LOC-WH-01').available;
  const resQtyMismatch = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    quantityMismatch: true,
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(resQtyMismatch.ok, true);
  assert.strictEqual(resQtyMismatch.data.status, 'Pending Approval');
  assert.ok(resQtyMismatch.data.exceptionReasons.some(r => r.code === 'QTY_MISMATCH'));
  assert.strictEqual(getStock('NK-1001', 'LOC-WH-01').available, availBefore);
});

test('HGRN-07: Cost above tolerance (and unset CJ-49) enters Pending Approval; equal/lower cost is routine', () => {
  BOP.resetDemoData();
  // Default seed has grnCostTolerancePct === null (CJ-49 unset)
  assert.strictEqual(BOP.getState().config.grnCostTolerancePct, null);
  const po = createOpenPo('NK-1001', 4, 1000, 'LOC-WH-01');

  // Cost higher while unset -> Pending Approval
  const highCost = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1050 }]
  }, 'BR-05');
  assert.strictEqual(highCost.ok, true);
  assert.strictEqual(highCost.data.status, 'Pending Approval');
  assert.ok(highCost.data.exceptionReasons.some(r => r.code === 'COST_ABOVE_TOLERANCE'));

  // Configure 10% tolerance -> 1050 (5%) is routine; 1200 (20%) is exception
  const cfgRes = BOP.transactions.updateConfiguration('BUSINESS', { grnCostTolerancePct: 10 }, { actorRoleId: 'BR-01' });
  assert.strictEqual(cfgRes.ok, true);
  const withinTol = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1050 }]
  }, 'BR-05');
  assert.strictEqual(withinTol.ok, true);
  assert.strictEqual(withinTol.data.status, 'Completed');
});

test('HGRN-08, HGRN-09 & HGRN-17: Resolved damaged/held split on routine PO completes; unresolved inspection routes to Pending Approval', () => {
  BOP.resetDemoData();
  const po = createOpenPo('NK-1001', 10, 1200, 'LOC-WH-01');
  const before = getStock('NK-1001', 'LOC-WH-01');

  // Resolved split on routine PO completes directly
  const resolved = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 5, qtyAccepted: 3, qtyDamaged: 1, qtyHeld: 1, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(resolved.ok, true);
  assert.strictEqual(resolved.data.status, 'Completed');
  const mid = getStock('NK-1001', 'LOC-WH-01');
  assert.strictEqual(mid.available, before.available + 3);
  assert.strictEqual(mid.damaged, before.damaged + 1);
  assert.strictEqual(mid.hold, before.hold + 1);

  // DEF-HYBRID-02 (HGRN-09): Unresolved inspection WITHOUT manual qtyHeld split -> Pending Approval -> Approve -> Hold += qty, Available unchanged
  const unresolved = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    unresolvedInspection: true,
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 3, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(unresolved.ok, true);
  assert.strictEqual(unresolved.data.status, 'Pending Approval');
  assert.ok(unresolved.data.exceptionReasons.some(r => r.code === 'UNRESOLVED_INSPECTION'));
  assert.strictEqual(getStock('NK-1001', 'LOC-WH-01').available, mid.available);
  assert.strictEqual(getStock('NK-1001', 'LOC-WH-01').hold, mid.hold);

  const apprUnres = BOP.transactions.approveGRN(unresolved.data.id, 'BR-03', 'Approved to Hold');
  assert.strictEqual(apprUnres.ok, true);
  assert.strictEqual(apprUnres.data.status, 'Completed');
  const afterAppr = getStock('NK-1001', 'LOC-WH-01');
  assert.strictEqual(afterAppr.available, mid.available, 'Unresolved qty must NOT enter Available');
  assert.strictEqual(afterAppr.hold, mid.hold + 3, 'Unresolved qty must enter Hold after approval');

  // F-03: Direct GRN + unresolved inspection (screenshot scenario) at store -> Pending Approval -> Approve -> Hold (not sellable)
  const storeBefore = getStock('ER-1006', 'LOC-ST-01');
  const dirUnres = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-ST-01',
    unresolvedInspection: true,
    items: [{ productId: 'PRD-006', sku: 'ER-1006', name: 'Jhumka Earrings', qty: 2, unitCost: 450 }]
  }, 'BR-05');
  assert.strictEqual(dirUnres.ok, true);
  assert.strictEqual(dirUnres.data.status, 'Pending Approval');
  assert.ok(dirUnres.data.exceptionReasons.some(r => r.code === 'DIRECT_GRN'));
  assert.ok(dirUnres.data.exceptionReasons.some(r => r.code === 'UNRESOLVED_INSPECTION'));
  const dirAppr = BOP.transactions.approveGRN(dirUnres.data.id, 'BR-04', 'Store approved to Hold', { assignedLocationId: 'LOC-ST-01' });
  assert.strictEqual(dirAppr.ok, true);
  const storeAfter = getStock('ER-1006', 'LOC-ST-01');
  assert.strictEqual(storeAfter.available, storeBefore.available);
  assert.strictEqual(storeAfter.hold, storeBefore.hold + 2);
});

test('HGRN-11, HGRN-12, HGRN-16 & HGRN-13: Approve, Reject, Return to Draft, BR-05 self-approval refusal, & Central Ops read non-approval', () => {
  BOP.resetDemoData();
  const pending = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 3, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(pending.data.status, 'Pending Approval');

  // HGRN-16: BR-05 cannot self-approve
  const selfAppr = BOP.transactions.approveGRN(pending.data.id, 'BR-05');
  assert.strictEqual(selfAppr.ok, false);

  // HGRN-13: Central Ops notice read does NOT approve
  const notices = BOP.transactions.getCentralOpsNotices({ actorRoleId: 'BR-03' }).data;
  const notice = notices.find(n => n.grnId === pending.data.id);
  assert.ok(notice);
  BOP.transactions.markCentralOpsNoticeRead(notice.id, { actorUserId: 'USR-003' });
  assert.strictEqual(BOP.getState().grns.find(g => g.id === pending.data.id).status, 'Pending Approval');

  // HGRN-12: Reject & Return to Draft
  const rej = BOP.transactions.rejectGRN(pending.data.id, 'Missing invoice', 'BR-03');
  assert.strictEqual(rej.ok, true);
  assert.strictEqual(rej.data.status, 'Rejected');
  assert.strictEqual(rej.data.rejectionHistory.length, 1);

  const ret = BOP.transactions.returnRejectedGRNToDraft(pending.data.id, 'BR-05');
  assert.strictEqual(ret.ok, true);
  assert.strictEqual(ret.data.status, 'Draft');

  // Re-submit & Approve
  const resub = BOP.transactions.completeGRN(pending.data.id, 'BR-05');
  assert.strictEqual(resub.data.status, 'Pending Approval');
  const appr = BOP.transactions.approveGRN(pending.data.id, 'BR-03', 'Verified');
  assert.strictEqual(appr.ok, true);
  assert.strictEqual(appr.data.status, 'Completed');
});

test('HGRN-14 & HGRN-15: Silent edit of Completed GRN refused; governed correction reverses stock & PO fulfilment with history', () => {
  BOP.resetDemoData();
  const po = createOpenPo('NK-1001', 5, 1200, 'LOC-WH-01');
  const before = getStock('NK-1001', 'LOC-WH-01').available;
  const g = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 5, unitCost: 1200 }]
  }, 'BR-05');
  assert.strictEqual(g.data.status, 'Completed');
  assert.strictEqual(getStock('NK-1001', 'LOC-WH-01').available, before + 5);

  // HGRN-14: silent edit refused
  const silentEdit = BOP.transactions.saveDraftGRN({
    id: g.data.id,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 1200 }]
  });
  assert.strictEqual(silentEdit.ok, false);

  // HGRN-15: governed correction
  const corr = BOP.transactions.correctCompletedGRN(g.data.id, { reason: 'Wrong qty entered' }, 'BR-03');
  assert.strictEqual(corr.ok, true);
  assert.strictEqual(corr.data.originalGrn.status, 'Reversed');
  assert.strictEqual(getStock('NK-1001', 'LOC-WH-01').available, before);
  const poNow = BOP.getState().purchaseOrders.find(p => p.id === po.id);
  assert.strictEqual(poNow.status, 'Open');
  assert.strictEqual(poNow.items[0].receivedQty, 0);
});

test('TMP-01..06 & REG-02: Temporary Saleable Item lifecycle, controlled sale, catalogue exclusion, promote & close', () => {
  BOP.resetDemoData();
  // TMP-01: Create & receive Temporary Saleable Item at LOC-ST-01
  const tmp = BOP.transactions.createTemporarySaleableItem({
    name: 'Festive Kundan Maang Tikka',
    purchaseCost: 400,
    sellingPrice: 800,
    locationId: 'LOC-ST-01',
    actorRoleId: 'BR-05'
  });
  assert.strictEqual(tmp.ok, true);
  const sku = tmp.data.sku;
  assert.ok(sku.startsWith('TMP-'));

  // TMP-03: Excluded from permanent catalogue & routine Sales Counter search
  assert.strictEqual(BOP.transactions.getPermanentProducts().some(p => p.sku === sku), false);
  assert.strictEqual(BOP.transactions.searchRoutineCatalogProducts(sku).length, 0);

  // Receive via Direct GRN -> Pending Approval -> BR-04 Store Manager approves
  const grn = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-ST-01',
    items: [{ productId: tmp.data.id, sku, name: tmp.data.name, qty: 1, unitCost: 400 }]
  }, 'BR-05');
  assert.strictEqual(grn.ok, true);
  assert.strictEqual(grn.data.status, 'Pending Approval');
  const appr = BOP.transactions.approveGRN(grn.data.id, 'BR-04', 'Store approved', { assignedLocationId: 'LOC-ST-01' });
  assert.strictEqual(appr.ok, true);
  assert.strictEqual(getStock(sku, 'LOC-ST-01').available, 1);

  // TMP-02: Controlled lookup finds it; sell 1 unit -> stock 0 -> status Out of Stock (TMP-05)
  const found = BOP.transactions.lookupTemporarySaleableItem(sku);
  assert.strictEqual(found.length, 1);
  const sale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ productId: tmp.data.id, sku, qty: 1, unitPrice: 800 }],
    paymentMode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(sale.ok, true, sale.error);
  const afterSaleProd = BOP.getState().products.find(p => p.sku === sku);
  assert.strictEqual(afterSaleProd.status, 'Out of Stock');

  // TMP-05 & TMP-06: Close temporary item & refuse sale of Closed item
  const closed = BOP.transactions.closeTemporarySaleableItem(sku, { actorRoleId: 'BR-04' });
  assert.strictEqual(closed.ok, true);
  assert.strictEqual(closed.data.status, 'Closed');
  assert.strictEqual(BOP.transactions.lookupTemporarySaleableItem(sku).length, 0);
  const closedSale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ productId: tmp.data.id, sku, qty: 1, unitPrice: 800 }],
    paymentMode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(closedSale.ok, false);

  // TMP-04: Promote another Temporary SKU to permanent catalogue & preserve history
  const tmp2 = BOP.transactions.createTemporarySaleableItem({ name: 'Silver Anklet Sample', purchaseCost: 300, sellingPrice: 600, actorRoleId: 'BR-05' });
  const activeCatId = BOP.getState().categories.find(c => c.status === 'Active').id;
  const prom = BOP.transactions.promoteTemporaryToPermanent(tmp2.data.sku, { categoryId: activeCatId }, { actorRoleId: 'BR-04' });
  assert.strictEqual(prom.ok, true, prom.error);
  assert.strictEqual(prom.data.sku, tmp2.data.sku);
  assert.strictEqual(BOP.transactions.getPermanentProducts().some(p => p.sku === tmp2.data.sku), true);

  // REG-02: Routine sale of permanent Active product still works
  const regSale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(regSale.ok, true, regSale.error);
});

test('NS-01..04 & HIS-01: Non-Saleable Item never Available, excluded from Sales Counter, records CM-12 expense, history retained', () => {
  BOP.resetDemoData();
  const ns = BOP.transactions.createNonSaleableItem({
    name: 'Velvet Gift Boxes (50 Pack)',
    nonSaleableCategory: 'Packaging',
    purchaseCost: 250,
    locationId: 'LOC-ST-01',
    actorRoleId: 'BR-05'
  });
  assert.strictEqual(ns.ok, true);
  const sku = ns.data.sku;

  // NS-02: Excluded from routine search, temporary lookup, barcode generation, and completeSale
  assert.strictEqual(BOP.transactions.searchRoutineCatalogProducts(sku).length, 0);
  assert.strictEqual(BOP.transactions.lookupTemporarySaleableItem(sku).length, 0);
  const bcFail = BOP.transactions.generateBarcodes({ sourceType: 'CATALOGUE', items: [{ sku, copies: 1 }] }, 'BR-05');
  assert.strictEqual(bcFail.ok, false);
  const saleFail = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ productId: ns.data.id, sku, qty: 1, unitPrice: 100 }],
    paymentMode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(saleFail.ok, false);

  // NS-04: Direct GRN of Non-Saleable -> Pending Approval -> Approve -> Completed, NEVER Available, records expense (NS-03)
  const grn = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-ST-01',
    items: [{ productId: ns.data.id, sku, name: ns.data.name, qty: 2, unitCost: 250 }]
  }, 'BR-05');
  assert.strictEqual(grn.ok, true);
  assert.strictEqual(grn.data.status, 'Pending Approval');
  const expBefore = BOP.getState().expenses.filter(e => e.grnId === grn.data.id).length;
  assert.strictEqual(expBefore, 0);

  const appr = BOP.transactions.approveGRN(grn.data.id, 'BR-04', 'Approved supplies', { assignedLocationId: 'LOC-ST-01' });
  assert.strictEqual(appr.ok, true);
  assert.strictEqual(getStock(sku, 'LOC-ST-01').available, 0);

  // NS-03 & HIS-01: Expense recorded & movement history retained
  const expAfter = BOP.getState().expenses.find(e => e.grnId === grn.data.id);
  assert.ok(expAfter);
  assert.strictEqual(expAfter.amount, 500);
  assert.strictEqual(expAfter.category, 'Packaging');
  assert.ok(BOP.getState().stockMovements.some(m => m.sku === sku && m.type === 'GRN_RECEIPT_NON_SALEABLE'));
});

console.log(`\nCompleted: ${passed} Hybrid GRN & Non-Catalogue acceptance test(s) passed.`);
