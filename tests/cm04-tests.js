/**
 * Automated Verification Suite for CM-04 Procurement Management (Purchase Orders)
 * Run with: node tests/cm04-tests.js
 */
'use strict';

const assert = require('assert');

const store = {};
globalThis.localStorage = {
  getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
  clear: () => { Object.keys(store).forEach((k) => delete store[k]); }
};

require('../js/core/seed.js');
require('../js/core/state.js');
require('../js/core/calculations.js');
require('../js/core/transactions.js');

const BOP = globalThis.BOP;
let passed = 0;

function test(name, fn) {
  try {
    fn();
    console.log('  PASS:', name);
    passed++;
  } catch (err) {
    console.error('  FAIL:', name);
    console.error(err);
    process.exitCode = 1;
  }
}

console.log('Running CM-04 Procurement Management (Purchase Orders) Tests...');

test('1. Create PO using Active supplier and Active SKU', () => {
  BOP.resetDemoData();
  const res = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    expectedDate: '2026-12-15',
    notes: 'Test active PO',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 10, unitCost: 620 }]
  });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.status, 'Draft');
  assert.strictEqual(res.data.supplierId, 'SUP-001');
  assert.strictEqual(res.data.items.length, 1);
  assert.strictEqual(res.data.items[0].orderedQty, 10);
});

test('2. Reject inactive supplier on new PO', () => {
  BOP.resetDemoData();
  const deact = BOP.transactions.toggleSupplierStatus('SUP-001', 'Inactive');
  assert.strictEqual(deact.ok, true);

  const res = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 5, unitCost: 620 }]
  });
  assert.strictEqual(res.ok, false);
  assert.ok(res.error.toLowerCase().includes('inactive supplier'));
});

test('3. Reject inactive SKU on new PO line', () => {
  BOP.resetDemoData();
  // PRD-030 (AC-1030) is Inactive in seed data
  const res = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    userId: 'USR-005',
    items: [{ sku: 'AC-1030', orderedQty: 5, unitCost: 140 }]
  });
  assert.strictEqual(res.ok, false);
  assert.ok(res.error.toLowerCase().includes('inactive product'));
});

test('4. Validate quantity (>0) and purchase cost (>=0)', () => {
  BOP.resetDemoData();
  const badQtyZero = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    items: [{ sku: 'NK-1001', orderedQty: 0, unitCost: 620 }]
  });
  assert.strictEqual(badQtyZero.ok, false);

  const badQtyNeg = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    items: [{ sku: 'NK-1001', orderedQty: -3, unitCost: 620 }]
  });
  assert.strictEqual(badQtyNeg.ok, false);

  const badCostNeg = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    items: [{ sku: 'NK-1001', orderedQty: 5, unitCost: -10 }]
  });
  assert.strictEqual(badCostNeg.ok, false);

  const zeroCostOk = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    items: [{ sku: 'NK-1001', orderedQty: 5, unitCost: 0 }]
  });
  assert.strictEqual(zeroCostOk.ok, true);
});

test('5. Save Draft (no inventory change)', () => {
  BOP.resetDemoData();
  const invBefore = BOP.calculations.getStockSummary(BOP.getState()).totalOrg;
  const movBefore = BOP.getState().stockMovements.length;

  const res = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 20, unitCost: 620 }]
  });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.status, 'Draft');
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState()).totalOrg, invBefore);
  assert.strictEqual(BOP.getState().stockMovements.length, movBefore);
});

test('6. Submit and simulate approval (below threshold -> Open; above threshold -> Pending Approval -> Approve -> Open)', () => {
  BOP.resetDemoData();
  // Below threshold (25,000): 10 * 620 = 6,200 + 3% = 6,386 -> Open directly
  const lowPo = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 10, unitCost: 620 }]
  });
  assert.strictEqual(lowPo.ok, true);
  const subLow = BOP.transactions.submitPurchaseOrder(lowPo.data.id, 'USR-005');
  assert.strictEqual(subLow.ok, true);
  assert.strictEqual(subLow.data.status, 'Open');

  // Above threshold (25,000): 50 * 620 = 31,000 + 3% = 31,930 -> Pending Approval -> Approve -> Open
  const highPo = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 50, unitCost: 620 }]
  });
  assert.strictEqual(highPo.ok, true);
  const subHigh = BOP.transactions.submitPurchaseOrder(highPo.data.id, 'USR-005');
  assert.strictEqual(subHigh.ok, true);
  assert.strictEqual(subHigh.data.status, 'Pending Approval');

  const appHigh = BOP.transactions.approvePurchaseOrder(highPo.data.id, 'USR-002');
  assert.strictEqual(appHigh.ok, true);
  assert.strictEqual(appHigh.data.status, 'Open');
  assert.strictEqual(appHigh.data.approvedByUserId, 'USR-002');
});

test('7. Verify approval permissions (BR-06/BR-08/BR-09 rejected) and SoD-02 (Standard vs Relaxed)', () => {
  BOP.resetDemoData();
  // Create high-value PO by Operations Manager (USR-002, BR-03) to test SoD-02 on same actor
  const po = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    userId: 'USR-002',
    items: [{ sku: 'NK-1001', orderedQty: 50, unitCost: 620 }]
  });
  assert.strictEqual(po.ok, true);
  const sub = BOP.transactions.submitPurchaseOrder(po.data.id, 'USR-002');
  assert.strictEqual(sub.data.status, 'Pending Approval');

  // BR-06 (USR-005 Procurement Exec) & BR-08 (USR-007 Finance Exec) & BR-09 (unknown/auditor) rejected
  assert.strictEqual(BOP.transactions.approvePurchaseOrder(po.data.id, 'USR-005').ok, false);
  assert.strictEqual(BOP.transactions.approvePurchaseOrder(po.data.id, 'USR-007').ok, false);
  assert.strictEqual(BOP.transactions.approvePurchaseOrder(po.data.id, 'USR-999').ok, false);

  // SoD-02 Standard mode: same actor (USR-002) rejected
  const sameActorStd = BOP.transactions.approvePurchaseOrder(po.data.id, 'USR-002');
  assert.strictEqual(sameActorStd.ok, false);
  assert.ok(sameActorStd.error.includes('SoD-02'));

  // SoD-02 Relaxed mode: requires reason, then succeeds
  BOP.updateState((draft) => { draft.config.sodMode = 'Relaxed'; });
  const relaxedNoReason = BOP.transactions.approvePurchaseOrder(po.data.id, 'USR-002');
  assert.strictEqual(relaxedNoReason.ok, false);

  const relaxedWithReason = BOP.transactions.approvePurchaseOrder(po.data.id, 'USR-002', {
    selfApproveReason: 'Emergency festive restock'
  });
  assert.strictEqual(relaxedWithReason.ok, true);
  assert.strictEqual(relaxedWithReason.data.status, 'Open');
  assert.strictEqual(relaxedWithReason.data.selfApprovedException, true);
});

test('8. Verify PO confirmation does not change inventory', () => {
  BOP.resetDemoData();
  const invBefore = BOP.calculations.getStockSummary(BOP.getState()).totalOrg;

  const po = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 50, unitCost: 620 }]
  });
  BOP.transactions.submitPurchaseOrder(po.data.id, 'USR-005');
  BOP.transactions.approvePurchaseOrder(po.data.id, 'USR-001');

  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState()).totalOrg, invBefore);
});

test('9. Cancel eligible PO (Draft or Open with 0 receipts)', () => {
  BOP.resetDemoData();
  const draftPo = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 5, unitCost: 620 }]
  });
  const cancelDraft = BOP.transactions.cancelPurchaseOrder(draftPo.data.id, 'No longer needed', 'USR-005');
  assert.strictEqual(cancelDraft.ok, true);
  assert.strictEqual(cancelDraft.data.status, 'Cancelled');

  // PO-003 is Open with 0 receipts in seed
  const cancelOpen = BOP.transactions.cancelPurchaseOrder('PO-003', 'Supplier delay', 'USR-005');
  assert.strictEqual(cancelOpen.ok, true);
  assert.strictEqual(cancelOpen.data.status, 'Cancelled');

  // PO-002 is Partial (has receipts) -> cannot cancel
  const cancelPartial = BOP.transactions.cancelPurchaseOrder('PO-002', 'Attempt', 'USR-005');
  assert.strictEqual(cancelPartial.ok, false);
});

test('10. Reject receipt (completeGRN) against Cancelled PO', () => {
  BOP.resetDemoData();
  const cancelRes = BOP.transactions.cancelPurchaseOrder('PO-003', 'Cancelled before receipt', 'USR-005');
  assert.strictEqual(cancelRes.ok, true);

  const grnRes = BOP.transactions.completeGRN({
    poId: 'PO-003',
    poNumber: 'PO-2026-0003',
    supplierId: 'SUP-004',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-003', sku: 'NK-1003', qty: 5, unitCost: 520 }]
  });
  assert.strictEqual(grnRes.ok, false);
  assert.ok(grnRes.error.includes('Cancelled'));
});

test('11. Support multiple GRNs against one PO (Partial -> Partial -> Complete)', () => {
  BOP.resetDemoData();
  // Create & confirm a fresh PO for 20 units of NK-1001
  const poRes = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 20, unitCost: 620 }]
  });
  const subRes = BOP.transactions.submitPurchaseOrder(poRes.data.id, 'USR-005');
  assert.strictEqual(subRes.data.status, 'Open');

  // GRN 1: 8 units -> Partial
  const g1 = BOP.transactions.completeGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', qty: 8, unitCost: 620 }]
  });
  assert.strictEqual(g1.ok, true);
  let poState = BOP.getState().purchaseOrders.find(p => p.id === poRes.data.id);
  assert.strictEqual(poState.status, 'Partial');
  assert.strictEqual(poState.items[0].receivedQty, 8);

  // GRN 2: 7 units -> Partial
  const g2 = BOP.transactions.completeGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', qty: 7, unitCost: 620 }]
  });
  assert.strictEqual(g2.ok, true);
  poState = BOP.getState().purchaseOrders.find(p => p.id === poRes.data.id);
  assert.strictEqual(poState.status, 'Partial');
  assert.strictEqual(poState.items[0].receivedQty, 15);

  // GRN 3: 5 units -> Complete
  const g3 = BOP.transactions.completeGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', qty: 5, unitCost: 620 }]
  });
  assert.strictEqual(g3.ok, true);
  poState = BOP.getState().purchaseOrders.find(p => p.id === poRes.data.id);
  assert.strictEqual(poState.status, 'Complete');
  assert.strictEqual(poState.items[0].receivedQty, 20);
});

test('12. Update fulfilment only after completed GRNs (Draft GRN does not update PO receivedQty)', () => {
  BOP.resetDemoData();
  const poBefore = BOP.getState().purchaseOrders.find(p => p.id === 'PO-003');
  const recBefore = poBefore.items[0].receivedQty;

  const draftGrn = BOP.transactions.saveDraftGRN({
    poId: 'PO-003',
    poNumber: 'PO-2026-0003',
    supplierId: 'SUP-004',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-003', sku: 'NK-1003', qty: 10, unitCost: 520 }]
  });
  assert.strictEqual(draftGrn.ok, true);
  assert.strictEqual(draftGrn.data.status, 'Draft');

  const poAfterDraft = BOP.getState().purchaseOrders.find(p => p.id === 'PO-003');
  assert.strictEqual(poAfterDraft.status, 'Open');
  assert.strictEqual(poAfterDraft.items[0].receivedQty, recBefore);

  // Completing the Draft GRN updates PO receivedQty
  const compRes = BOP.transactions.completeGRN(draftGrn.data.id);
  assert.strictEqual(compRes.ok, true);
  const poAfterComp = BOP.getState().purchaseOrders.find(p => p.id === 'PO-003');
  assert.strictEqual(poAfterComp.status, 'Partial');
  assert.strictEqual(poAfterComp.items[0].receivedQty, 10);
});

test('13. Preserve existing PO receivability after supplier deactivation', () => {
  BOP.resetDemoData();
  // PO-003 is Open for SUP-004
  const deact = BOP.transactions.toggleSupplierStatus('SUP-004', 'Inactive');
  assert.strictEqual(deact.ok, true);

  const grnRes = BOP.transactions.completeGRN({
    poId: 'PO-003',
    poNumber: 'PO-2026-0003',
    supplierId: 'SUP-004',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-003', sku: 'NK-1003', qty: 5, unitCost: 520 }]
  });
  assert.strictEqual(grnRes.ok, true);
  const po = BOP.getState().purchaseOrders.find(p => p.id === 'PO-003');
  assert.strictEqual(po.status, 'Partial');
});

test('14. Preserve existing PO line receivability after product deactivation', () => {
  BOP.resetDemoData();
  // PO-003 has PRD-003 (NK-1003)
  const deact = BOP.transactions.toggleProductStatus('PRD-003', 'Inactive');
  assert.strictEqual(deact.ok, true);

  const grnRes = BOP.transactions.completeGRN({
    poId: 'PO-003',
    poNumber: 'PO-2026-0003',
    supplierId: 'SUP-004',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-003', sku: 'NK-1003', qty: 5, unitCost: 520 }]
  });
  assert.strictEqual(grnRes.ok, true);
  const po = BOP.getState().purchaseOrders.find(p => p.id === 'PO-003');
  assert.strictEqual(po.items.find(i => i.sku === 'NK-1003').receivedQty, 5);
});

test('15. Verify browser persistence (init({ forceReload: true })) and Demo Reset (resetDemoData())', () => {
  BOP.resetDemoData();
  const initialCount = BOP.getState().purchaseOrders.length;

  const created = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    notes: 'Persisted PO test',
    userId: 'USR-005',
    items: [{ sku: 'NK-1001', orderedQty: 5, unitCost: 620 }]
  });
  assert.strictEqual(created.ok, true);

  const reloaded = BOP.init({ forceReload: true });
  assert.strictEqual(reloaded.purchaseOrders.length, initialCount + 1);
  assert.ok(reloaded.purchaseOrders.some(p => p.poNumber === created.data.poNumber));

  const reset = BOP.resetDemoData();
  assert.strictEqual(reset.purchaseOrders.length, initialCount);
  assert.ok(!reset.purchaseOrders.some(p => p.poNumber === created.data.poNumber));
});

console.log(`\nCompleted: ${passed} CM-04 test(s) passed.`);
