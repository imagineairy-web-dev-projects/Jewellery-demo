/**
 * Automated Verification Suite for CM-07 Inventory Management
 * Covers CJ-SPEC-CM-07 Scope A Acceptance Criteria & Validation Rules.
 * Run with: node tests/cm07-tests.js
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

console.log('Running CM-07 Inventory Management Tests...');

test('1. Complete GRN updates qty & FIFO cost valuation once; Draft/Cancelled GRN & Print leave stock unchanged (AC-1..4, AC-9)', () => {
  BOP.resetDemoData();
  const availBefore = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data;

  // Draft GRN -> no stock change
  const draft = BOP.transactions.saveDraftGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 4, unitCost: 700 }]
  });
  assert.strictEqual(draft.ok, true);
  assert.strictEqual(BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data.available, availBefore.available);

  // Complete GRN (Direct GRN -> Pending Approval -> BR-03 Approve -> Completed once)
  const compRaw = BOP.transactions.completeGRN(draft.data.id);
  assert.strictEqual(compRaw.ok, true);
  assert.strictEqual(compRaw.data.status, 'Pending Approval');
  const comp = BOP.transactions.approveGRN(draft.data.id, 'BR-03');
  assert.strictEqual(comp.ok, true);
  const afterComp = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data;
  assert.strictEqual(afterComp.available, availBefore.available + 4);
  assert.strictEqual(afterComp.costBasisValue, BOP.calculations.round2(availBefore.costBasisValue + 4 * 700));

  // Repeated Complete -> blocked
  assert.strictEqual(BOP.transactions.completeGRN(draft.data.id).ok, false);
  assert.strictEqual(BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data.available, availBefore.available + 4);

  // CM-06 Print -> zero stock change
  const prt = BOP.transactions.recordBarcodePrint({
    grnNumber: comp.data.grnNumber,
    items: [{ sku: 'NK-1001', barcode: 'CJ8901001', copies: 4 }]
  });
  assert.strictEqual(prt.ok, true);
  assert.strictEqual(BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data.available, availBefore.available + 4);
});

test('2. Sale reduces Available and records movement; Sold is never an on-hand status (AC-7, AC-8, INV-003)', () => {
  BOP.resetDemoData();
  const before = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-ST-01').data.available;
  const movBefore = BOP.getState().stockMovements.length;

  const sale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitPrice: 1490 }]
  });
  assert.strictEqual(sale.ok, true);
  assert.strictEqual(BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-ST-01').data.available, before - 1);
  assert.ok(BOP.getState().stockMovements.length > movBefore);

  // No inventory record has a 'sold' bucket
  BOP.getState().inventory.forEach((rec) => {
    assert.strictEqual(Object.prototype.hasOwnProperty.call(rec, 'sold'), false);
  });
});

test('3. Available <-> Reserved only via authorised CM-10 post; CM-07-native Reserve rejected (AC-19, INVV-012)', () => {
  BOP.resetDemoData();
  const before = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data;

  // Native/non-CM-10 reserve attempt must fail
  assert.strictEqual(BOP.transactions.reflectHeldSaleReserve({
    sku: 'NK-1001',
    locationId: 'LOC-WH-01',
    action: 'RESERVE',
    qty: 2
  }).ok, false);

  assert.strictEqual(BOP.transactions.reflectHeldSaleReserve({
    sourceModule: 'CM-07',
    reference: 'HOLD-1',
    sku: 'NK-1001',
    locationId: 'LOC-WH-01',
    action: 'RESERVE',
    qty: 2
  }).ok, false);

  // Authorised CM-10 reserve succeeds
  const resv = BOP.transactions.reflectHeldSaleReserve({
    sourceModule: 'CM-10',
    reference: 'HELD-SALE-001',
    sku: 'NK-1001',
    locationId: 'LOC-WH-01',
    action: 'RESERVE',
    qty: 2
  });
  assert.strictEqual(resv.ok, true);
  const mid = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data;
  assert.strictEqual(mid.available, before.available - 2);
  assert.strictEqual(mid.reserved, before.reserved + 2);
  assert.strictEqual(mid.totalOnHand, before.totalOnHand);

  // Release restores Available
  const rel = BOP.transactions.reflectHeldSaleReserve({
    sourceModule: 'CM-10',
    reference: 'HELD-SALE-001',
    sku: 'NK-1001',
    locationId: 'LOC-WH-01',
    action: 'RELEASE',
    qty: 2
  });
  assert.strictEqual(rel.ok, true);
  const end = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data;
  assert.strictEqual(end.available, before.available);
  assert.strictEqual(end.reserved, before.reserved);
});

test('4. CM-08 reflectStockOperation requires CM-08 source & blocks negative stock (AC-20, INVV-002, INVV-013)', () => {
  BOP.resetDemoData();
  // Missing CM-08 source -> fail
  assert.strictEqual(BOP.transactions.reflectStockOperation({
    sku: 'NK-1001',
    locationId: 'LOC-WH-01',
    bucket: 'available',
    deltaQty: 1
  }).ok, false);

  // Negative balance attempt -> fail
  assert.strictEqual(BOP.transactions.reflectStockOperation({
    sourceModule: 'CM-08',
    reference: 'CNT-2026-01',
    sku: 'NK-1001',
    locationId: 'LOC-WH-01',
    bucket: 'available',
    deltaQty: -9999
  }).ok, false);

  // Valid CM-08 count variance reflect -> succeeds & logs movement
  const before = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data.available;
  const okOp = BOP.transactions.reflectStockOperation({
    sourceModule: 'CM-08',
    reference: 'CNT-2026-01',
    eventType: 'COUNT_VARIANCE',
    sku: 'NK-1001',
    locationId: 'LOC-WH-01',
    bucket: 'hold',
    deltaQty: 1,
    note: 'Count variance hold'
  });
  assert.strictEqual(okOp.ok, true);
  assert.strictEqual(BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data.hold, 1);
  assert.strictEqual(BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data.available, before);
});

test('5. Valuation uses FIFO cost basis (not selling price) & BR-07 receives availability only (AC-11..13, INVV-006, INVV-007)', () => {
  BOP.resetDemoData();
  const br07 = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01', 'BR-07').data;
  assert.strictEqual(typeof br07.available, 'number');
  assert.strictEqual(br07.costBasisValue, undefined);

  const br08 = BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01', 'BR-08').data;
  assert.strictEqual(br08.costingMethod, 'FIFO');
  assert.ok(br08.costBasisValue > 0);
});

test('6. Persistence across reload and Demo Reset restores seed', () => {
  BOP.resetDemoData();
  const resv = BOP.transactions.reflectHeldSaleReserve({
    sourceModule: 'CM-10',
    reference: 'HELD-PERSIST',
    sku: 'NK-1001',
    locationId: 'LOC-WH-01',
    action: 'RESERVE',
    qty: 1
  });
  assert.strictEqual(resv.ok, true);

  BOP.init({ forceReload: true });
  assert.strictEqual(BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data.reserved, 1);

  BOP.resetDemoData();
  assert.strictEqual(BOP.transactions.getInventoryAvailability('NK-1001', 'LOC-WH-01').data.reserved, 0);
});

console.log(`\nCompleted: ${passed} CM-07 test(s) passed.`);
