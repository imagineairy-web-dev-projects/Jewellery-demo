/**
 * Automated Verification Suite for CM-05 Goods Receipt (GRN)
 * Covers CJ-SPEC-CM-05 Scope A Acceptance Criteria & Validation Rules.
 * Run with: node tests/cm05-tests.js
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

function getAvailable(sku, locationId) {
  const s = BOP.getState();
  const rec = (s.inventory || []).find((i) => i.sku === sku && i.locationId === locationId);
  return rec ? Number(rec.available || 0) : 0;
}

console.log('Running CM-05 Goods Receipt (GRN) Tests...');

test('1. PO-linked Draft GRN does not alter inventory or PO fulfilment (AC-1, AC-9)', () => {
  BOP.resetDemoData();
  const poRes = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', orderedQty: 10, unitCost: 1200 }]
  });
  assert.strictEqual(poRes.ok, true);
  const sub = BOP.transactions.submitPurchaseOrder(poRes.data.id, 'BR-06');
  assert.strictEqual(sub.ok, true);
  assert.strictEqual(sub.data.status, 'Open');

  const beforeStock = getAvailable('NK-1001', 'LOC-WH-01');
  const draftRes = BOP.transactions.saveDraftGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 4, unitCost: 1200 }]
  });
  assert.strictEqual(draftRes.ok, true);
  assert.strictEqual(draftRes.data.status, 'Draft');
  assert.strictEqual(draftRes.data.receiptMode, 'PO_LINKED');
  assert.strictEqual(getAvailable('NK-1001', 'LOC-WH-01'), beforeStock);

  const poAfter = BOP.getState().purchaseOrders.find((p) => p.id === poRes.data.id);
  assert.strictEqual(poAfter.items[0].receivedQty, 0);
  assert.strictEqual(poAfter.status, 'Open');
});

test('2. Complete PO-linked GRN updates inventory once and updates PO status (AC-2, AC-15)', () => {
  BOP.resetDemoData();
  const poRes = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', orderedQty: 5, unitCost: 1200 }]
  });
  BOP.transactions.submitPurchaseOrder(poRes.data.id, 'BR-06');

  const beforeStock = getAvailable('NK-1001', 'LOC-WH-01');
  const compRes = BOP.transactions.completeGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    invoiceNo: 'INV-CM05-1',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 5, unitCost: 1200 }]
  });
  assert.strictEqual(compRes.ok, true);
  assert.strictEqual(compRes.data.status, 'Completed');
  assert.strictEqual(getAvailable('NK-1001', 'LOC-WH-01'), beforeStock + 5);

  const poAfter = BOP.getState().purchaseOrders.find((p) => p.id === poRes.data.id);
  assert.strictEqual(poAfter.items[0].receivedQty, 5);
  assert.strictEqual(poAfter.status, 'Complete');
});

test('3. Partial receipt, multiple completed GRNs, and subset of PO lines (AC-4, AC-18)', () => {
  BOP.resetDemoData();
  const poRes = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [
      { productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', orderedQty: 6, unitCost: 1200 },
      { productId: 'PRD-006', sku: 'ER-1006', name: 'Jhumka Earrings', orderedQty: 4, unitCost: 450 }
    ]
  });
  BOP.transactions.submitPurchaseOrder(poRes.data.id, 'BR-06');

  // First GRN receives subset (only NK-1001, partial 3 of 6)
  const g1 = BOP.transactions.completeGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 3, unitCost: 1200 }]
  });
  assert.strictEqual(g1.ok, true);
  let poNow = BOP.getState().purchaseOrders.find((p) => p.id === poRes.data.id);
  assert.strictEqual(poNow.status, 'Partial');
  assert.strictEqual(poNow.items[0].receivedQty, 3);
  assert.strictEqual(poNow.items[1].receivedQty, 0);

  // Second GRN receives remaining lines
  const g2 = BOP.transactions.completeGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [
      { productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 3, unitCost: 1200 },
      { productId: 'PRD-006', sku: 'ER-1006', name: 'Jhumka Earrings', qty: 4, unitCost: 450 }
    ]
  });
  assert.strictEqual(g2.ok, true);
  poNow = BOP.getState().purchaseOrders.find((p) => p.id === poRes.data.id);
  assert.strictEqual(poNow.status, 'Complete');
  assert.strictEqual(poNow.items[0].receivedQty, 6);
  assert.strictEqual(poNow.items[1].receivedQty, 4);
});

test('4. Direct GRN without PO: Active supplier + Active SKU increases stock with no PO side effect (AC-5)', () => {
  BOP.resetDemoData();
  const before = getAvailable('NK-1001', 'LOC-WH-01');
  const res = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    invoiceNo: 'DIR-001',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1100 }]
  });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.receiptMode, 'DIRECT');
  assert.strictEqual(res.data.poId, null);
  assert.strictEqual(res.data.status, 'Pending Approval');
  assert.strictEqual(getAvailable('NK-1001', 'LOC-WH-01'), before);
  const appr = BOP.transactions.approveGRN(res.data.id, 'BR-03', 'Approved direct GRN');
  assert.strictEqual(appr.ok, true);
  assert.strictEqual(appr.data.status, 'Completed');
  assert.strictEqual(getAvailable('NK-1001', 'LOC-WH-01'), before + 2);
});

test('5. Inactive supplier/product blocked on Direct GRN but allowed on existing Open/Partial PO (AC-6, AC-7)', () => {
  BOP.resetDemoData();
  const poRes = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', orderedQty: 4, unitCost: 1200 }]
  });
  BOP.transactions.submitPurchaseOrder(poRes.data.id, 'BR-06');

  BOP.transactions.toggleSupplierStatus('SUP-001', 'Inactive');
  BOP.transactions.toggleProductStatus('PRD-001', 'Inactive');

  // Direct GRN must fail for inactive supplier
  const dirFailSup = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-006', sku: 'ER-1006', name: 'Jhumka Earrings', qty: 1, unitCost: 450 }]
  });
  assert.strictEqual(dirFailSup.ok, false);

  // Direct GRN with Active supplier + Inactive SKU must fail
  const dirFailSku = BOP.transactions.completeGRN({
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 1200 }]
  });
  assert.strictEqual(dirFailSku.ok, false);

  // PO-linked GRN must still succeed
  const poOk = BOP.transactions.completeGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1200 }]
  });
  assert.strictEqual(poOk.ok, true);
});

test('6. Cancelled PO cannot be received against (AC-8)', () => {
  BOP.resetDemoData();
  const poRes = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', orderedQty: 3, unitCost: 1200 }]
  });
  BOP.transactions.cancelPurchaseOrder(poRes.data.id, 'No longer needed');

  const grnRes = BOP.transactions.completeGRN({
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 3, unitCost: 1200 }]
  });
  assert.strictEqual(grnRes.ok, false);
});

test('7. Cancel Draft GRN sets status Cancelled without inventory/PO change; blocks edit/Complete (AC-16, GRV-009, GRV-010)', () => {
  BOP.resetDemoData();
  const before = getAvailable('NK-1001', 'LOC-WH-01');
  const draft = BOP.transactions.saveDraftGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 3, unitCost: 1200 }]
  });
  assert.strictEqual(draft.ok, true);

  const cancelRes = BOP.transactions.cancelDraftGRN(draft.data.id);
  assert.strictEqual(cancelRes.ok, true);
  assert.strictEqual(cancelRes.data.status, 'Cancelled');
  assert.strictEqual(getAvailable('NK-1001', 'LOC-WH-01'), before);

  // Cannot edit or complete Cancelled GRN
  const editFail = BOP.transactions.saveDraftGRN({
    id: draft.data.id,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1200 }]
  });
  assert.strictEqual(editFail.ok, false);

  const compFail = BOP.transactions.completeGRN(draft.data.id);
  assert.strictEqual(compFail.ok, false);
});

test('8. Repeated Complete does not duplicate stock & Completed GRN cannot be silently edited (AC-10, AC-11)', () => {
  BOP.resetDemoData();
  const before = getAvailable('NK-1001', 'LOC-WH-01');
  const comp1Raw = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1200 }]
  });
  assert.strictEqual(comp1Raw.ok, true);
  const comp1 = BOP.transactions.approveGRN(comp1Raw.data.id, 'BR-03');
  assert.strictEqual(comp1.ok, true);
  assert.strictEqual(getAvailable('NK-1001', 'LOC-WH-01'), before + 2);

  const comp2 = BOP.transactions.completeGRN(comp1.data.id);
  assert.strictEqual(comp2.ok, false);
  assert.strictEqual(getAvailable('NK-1001', 'LOC-WH-01'), before + 2);

  const editFail = BOP.transactions.saveDraftGRN({
    id: comp1.data.id,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 10, unitCost: 1200 }]
  });
  assert.strictEqual(editFail.ok, false);
});

test('9. Accepted/Damaged/Held split validates sum and keeps Damaged/Held out of Available (AC-12, GRV-008)', () => {
  BOP.resetDemoData();
  const beforeRec = BOP.getState().inventory.find((i) => i.sku === 'NK-1001' && i.locationId === 'LOC-WH-01');
  const beforeAvail = beforeRec ? Number(beforeRec.available || 0) : 0;
  const beforeDmg = beforeRec ? Number(beforeRec.damaged || 0) : 0;
  const beforeHold = beforeRec ? Number(beforeRec.hold || 0) : 0;

  // Mismatched split must fail
  const badSplit = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 5, qtyAccepted: 3, qtyDamaged: 1, qtyHeld: 0, unitCost: 1200 }]
  });
  assert.strictEqual(badSplit.ok, false);

  // Valid split: 3 accepted, 1 damaged, 1 held
  const goodSplitRaw = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 5, qtyAccepted: 3, qtyDamaged: 1, qtyHeld: 1, unitCost: 1200 }]
  });
  assert.strictEqual(goodSplitRaw.ok, true);
  const goodSplit = BOP.transactions.approveGRN(goodSplitRaw.data.id, 'BR-03');
  assert.strictEqual(goodSplit.ok, true);

  const afterRec = BOP.getState().inventory.find((i) => i.sku === 'NK-1001' && i.locationId === 'LOC-WH-01');
  assert.strictEqual(afterRec.available, beforeAvail + 3);
  assert.strictEqual(afterRec.damaged, beforeDmg + 1);
  assert.strictEqual(afterRec.hold, beforeHold + 1);
});

test('10. Landed cost capture and permissions/Reverse stub (AC-13, AC-17)', () => {
  BOP.resetDemoData();
  // BR-06 cannot Complete GRN
  const unauth = BOP.transactions.completeGRN({
    actorRoleId: 'BR-06',
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1000 }]
  });
  assert.strictEqual(unauth.ok, false);

  // BR-05 can submit Direct GRN with additional landed cost; BR-03 approves to Completed
  const okRaw = BOP.transactions.completeGRN({
    actorRoleId: 'BR-05',
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    additionalCosts: 200,
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 1000 }]
  });
  assert.strictEqual(okRaw.ok, true);
  const okRes = BOP.transactions.approveGRN(okRaw.data.id, 'BR-03');
  assert.strictEqual(okRes.ok, true);
  assert.strictEqual(okRes.data.additionalCosts, 200);
  assert.strictEqual(okRes.data.items[0].landedUnitCost, 1100);

  // Reverse stub blocks non-BR-01/BR-03 and never silently overwrites Completed
  const revStub = BOP.transactions.reverseGRN(okRes.data.id, 'Test reversal', 'BR-03');
  assert.strictEqual(revStub.ok, false);
  const grnAfter = BOP.getState().grns.find((g) => g.id === okRes.data.id);
  assert.strictEqual(grnAfter.status, 'Completed');
});

test('11. Individual-piece tracking requires unit identities only when On (AC-19, GRV-011)', () => {
  BOP.resetDemoData();
  const prodRes = BOP.transactions.createProduct({
    name: 'Tracked Diamond Ring',
    sku: 'RG-TRK-01',
    category: 'Rings',
    purchaseCost: 2500,
    sellingPrice: 4000,
    individualTracking: true
  });
  assert.strictEqual(prodRes.ok, true);

  // Missing unit identities must fail
  const failNoIds = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: prodRes.data.id, sku: 'RG-TRK-01', name: 'Tracked Diamond Ring', qty: 2, unitCost: 2500 }]
  });
  assert.strictEqual(failNoIds.ok, false);

  // Valid unit identities succeed
  const okWithIds = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{
      productId: prodRes.data.id,
      sku: 'RG-TRK-01',
      name: 'Tracked Diamond Ring',
      qty: 2,
      unitCost: 2500,
      unitIdentities: ['UID-001', 'UID-002']
    }]
  });
  assert.strictEqual(okWithIds.ok, true);
});

test('12. Mode lock on Draft & persistence across reload/reset (WF-CM05-03)', () => {
  BOP.resetDemoData();
  const draft = BOP.transactions.saveDraftGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 1200 }]
  });
  assert.strictEqual(draft.ok, true);

  const poRes = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', orderedQty: 2, unitCost: 1200 }]
  });
  BOP.transactions.submitPurchaseOrder(poRes.data.id, 'BR-06');

  // Switching mode on existing Draft with lines must fail
  const flipFail = BOP.transactions.saveDraftGRN({
    id: draft.data.id,
    poId: poRes.data.id,
    poNumber: poRes.data.poNumber,
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 1200 }]
  });
  assert.strictEqual(flipFail.ok, false);

  // Persistence across simulated reload
  BOP.init({ forceReload: true });
  assert.ok(BOP.getState().grns.some((g) => g.id === draft.data.id));

  // Demo reset restores seed
  BOP.resetDemoData();
  assert.strictEqual(BOP.getState().grns.some((g) => g.id === draft.data.id), false);
});

console.log(`\nCompleted: ${passed} CM-05 test(s) passed.`);
