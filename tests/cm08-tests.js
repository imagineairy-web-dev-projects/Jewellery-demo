/**
 * Automated Verification Suite for CM-08 Stock Operations
 * Covers CJ-SPEC-CM-08 Scope A Acceptance Criteria (incl. Scenario C) & Validation Rules.
 * Run with: node tests/cm08-tests.js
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

console.log('Running CM-08 Stock Operations Tests...');

test('1. Scenario C end-to-end: WH -> Park Street transfer preserves org total & keys In Transit at source (AC 1-8, OPS-024)', () => {
  BOP.resetDemoData();
  const whBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' });
  const stBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' });
  const orgBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001' }).totalOrg;

  // Draft transfer -> no stock change
  const trf = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 3 }]
  }, 'BR-05');
  assert.strictEqual(trf.ok, true);
  assert.strictEqual(trf.data.status, 'Draft');
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001' }).totalOrg, orgBefore);

  // Dispatch -> source Available-, source In Transit+, org total unchanged
  const disp = BOP.transactions.dispatchStockTransfer(trf.data.id, 'Subhajit Ghosh', 'BR-05');
  assert.strictEqual(disp.ok, true);
  assert.strictEqual(disp.data.status, 'In Transit');
  const whMid = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' });
  assert.strictEqual(whMid.available, whBefore.available - 3);
  assert.strictEqual(whMid.inTransit, whBefore.inTransit + 3);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, stBefore.available);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001' }).totalOrg, orgBefore);

  // Receive at Park Street -> source In Transit-, dest Available+, org total unchanged
  const rec = BOP.transactions.receiveStockTransfer(trf.data.id, null, 'Ananya Sen', 'BR-04');
  assert.strictEqual(rec.ok, true);
  assert.strictEqual(rec.data.status, 'Received');
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).inTransit, whBefore.inTransit);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, stBefore.available + 3);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001' }).totalOrg, orgBefore);
});

test('2. Partial/shortage receive, excess block, and shortfall close (AC 11-13, OPS-025..028, OPSV-004)', () => {
  BOP.resetDemoData();
  const orgBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002' }).totalOrg;
  const trf = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1002', qty: 5 }]
  }, 'BR-05');
  BOP.transactions.dispatchStockTransfer(trf.data.id, 'Subhajit Ghosh', 'BR-05');

  // Over-receive (> 5) blocked
  assert.strictEqual(BOP.transactions.receiveStockTransfer(trf.data.id, [{ sku: 'NK-1002', receivedQty: 6 }], 'Ananya Sen', 'BR-04').ok, false);

  // Partial receive 3 of 5 -> Partially Received, 2 remains In Transit, org total unchanged
  const part = BOP.transactions.receiveStockTransfer(trf.data.id, [{ sku: 'NK-1002', receivedQty: 3 }], 'Ananya Sen', 'BR-04');
  assert.strictEqual(part.ok, true);
  assert.strictEqual(part.data.status, 'Partially Received');
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002', locationId: 'LOC-WH-01' }).inTransit, 2);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002' }).totalOrg, orgBefore);

  // Close shortfall of 2 -> In Transit becomes 0, transfer -> Received
  const cls = BOP.transactions.closeTransferShortfall(trf.data.id, 'NK-1002', 2, 'Shrinkage in transit', 'BR-03');
  assert.strictEqual(cls.ok, true);
  assert.strictEqual(cls.data.status, 'Received');
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002', locationId: 'LOC-WH-01' }).inTransit, 0);
});

test('3. Draft transfer cancel leaves stock unchanged & invalid locations blocked (AC 9, OPSV-001)', () => {
  BOP.resetDemoData();
  assert.strictEqual(BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-WH-01',
    items: [{ sku: 'NK-1001', qty: 1 }]
  }, 'BR-05').ok, false);

  const trf = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 2 }]
  }, 'BR-05');
  const can = BOP.transactions.cancelDraftTransfer(trf.data.id, 'BR-05');
  assert.strictEqual(can.ok, true);
  assert.strictEqual(can.data.status, 'Cancelled');
});

test('4. Stock Count captures CM-07 baseline and reflects variance with SoD-01 when material (AC 14, AC 17, OPSV-006, OPSV-008)', () => {
  BOP.resetDemoData();
  const base = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).available;
  const cnt = BOP.transactions.createStockCount({
    locationId: 'LOC-WH-01',
    items: [{ sku: 'NK-1001', countedQty: base - 2 }],
    isMaterial: true,
    user: 'Subhajit Ghosh'
  }, 'BR-05');
  assert.strictEqual(cnt.ok, true);
  assert.strictEqual(cnt.data.items[0].baselineQty, base);
  assert.strictEqual(cnt.data.items[0].variance, -2);

  // Self-approval blocked under Standard SoD
  assert.strictEqual(BOP.transactions.completeStockCount(cnt.data.id, 'BR-05', 'Subhajit Ghosh').ok, false);

  // Independent approver BR-03 succeeds & updates CM-07
  const comp = BOP.transactions.completeStockCount(cnt.data.id, 'BR-03', 'Debashis Roy');
  assert.strictEqual(comp.ok, true);
  assert.strictEqual(comp.data.status, 'Completed');
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).available, base - 2);
});

test('5. Stock Adjustment requires controlled reason & SoD-01 approval when material (AC 15-17, OPSV-007, OPSV-008)', () => {
  BOP.resetDemoData();
  // Missing reason blocked
  assert.strictEqual(BOP.transactions.createStockAdjustment({
    locationId: 'LOC-WH-01',
    sku: 'NK-1001',
    deltaQty: -1,
    reason: ''
  }, 'BR-05').ok, false);

  const adj = BOP.transactions.createStockAdjustment({
    locationId: 'LOC-WH-01',
    sku: 'NK-1001',
    deltaQty: -1,
    reason: 'Shrinkage',
    isMaterial: true,
    user: 'Subhajit Ghosh'
  }, 'BR-05');
  assert.strictEqual(adj.ok, true);

  // Creator cannot self-approve
  assert.strictEqual(BOP.transactions.postStockAdjustment(adj.data.id, 'BR-05', 'Subhajit Ghosh').ok, false);

  // BR-03 approves & posts
  const posted = BOP.transactions.postStockAdjustment(adj.data.id, 'BR-03', 'Debashis Roy');
  assert.strictEqual(posted.ok, true);
  assert.strictEqual(posted.data.status, 'Posted');
});

test('6. Damaged Stock disposition & BR-07 permission block (AC 18, AC 22, OPSV-009, OPSV-012)', () => {
  BOP.resetDemoData();
  const availBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).available;

  // Move 2 Available -> Damaged
  const mv = BOP.transactions.recordDamagedDisposition({
    locationId: 'LOC-WH-01',
    sku: 'NK-1001',
    qty: 2,
    disposition: 'Move to Damaged',
    reason: 'Clasp broken'
  }, 'BR-05');
  assert.strictEqual(mv.ok, true);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).available, availBefore - 2);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).damaged, 2);

  // Write-off > damaged qty blocked
  assert.strictEqual(BOP.transactions.recordDamagedDisposition({
    locationId: 'LOC-WH-01',
    sku: 'NK-1001',
    qty: 5,
    disposition: 'Write-off'
  }, 'BR-05').ok, false);

  // Material Write-off without independent approver (SoD-01) blocked
  assert.strictEqual(BOP.transactions.recordDamagedDisposition({
    locationId: 'LOC-WH-01',
    sku: 'NK-1001',
    qty: 1,
    disposition: 'Write-off',
    isMaterial: true,
    user: 'Subhajit Ghosh'
  }, 'BR-05').ok, false);

  // Material Write-off with independent approver BR-03 -> succeeds
  const wo = BOP.transactions.recordDamagedDisposition({
    locationId: 'LOC-WH-01',
    sku: 'NK-1001',
    qty: 1,
    disposition: 'Write-off',
    reason: 'Beyond repair',
    isMaterial: true,
    user: 'Subhajit Ghosh',
    approverRoleId: 'BR-03',
    approverName: 'Debashis Roy'
  }, 'BR-05');
  assert.strictEqual(wo.ok, true);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).damaged, 1);

  // BR-07 blocked from CM-08 ops
  assert.strictEqual(BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1 }]
  }, 'BR-07').ok, false);
});

test('7. Persistence across reload and Demo Reset restores seed', () => {
  BOP.resetDemoData();
  const adj = BOP.transactions.createStockAdjustment({
    locationId: 'LOC-WH-01',
    sku: 'NK-1001',
    deltaQty: 1,
    reason: 'Found Stock'
  }, 'BR-05');
  assert.strictEqual(adj.ok, true);

  BOP.init({ forceReload: true });
  assert.ok(BOP.getState().stockAdjustments.some((a) => a.id === adj.data.id));

  BOP.resetDemoData();
  assert.strictEqual(BOP.getState().stockAdjustments.length, 0);
});

console.log(`\nCompleted: ${passed} CM-08 test(s) passed.`);
