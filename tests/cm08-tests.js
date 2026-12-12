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

test('8. Multi-item transfer: creation, multiple SKU validation, duplicate SKU consolidation, and dispatch of all lines', () => {
  BOP.resetDemoData();
  const whNkBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' });
  const whErBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006', locationId: 'LOC-WH-01' });
  const orgNkBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001' }).totalOrg;
  const orgErBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006' }).totalOrg;

  // Multiple SKU validation: second SKU exceeds available -> whole transfer rejected
  const badMulti = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [
      { sku: 'NK-1001', qty: 2 },
      { sku: 'ER-1006', qty: whErBefore.available + 5 }
    ]
  }, 'BR-05');
  assert.strictEqual(badMulti.ok, false);

  // Duplicate SKU lines whose combined qty exceeds available -> rejected
  const badDup = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [
      { sku: 'NK-1001', qty: whNkBefore.available },
      { sku: 'NK-1001', qty: 1 }
    ]
  }, 'BR-05');
  assert.strictEqual(badDup.ok, false);

  // Duplicate SKU lines within available -> consolidated cleanly into single line
  const dupOk = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [
      { sku: 'NK-1001', qty: 2 },
      { sku: 'ER-1006', qty: 3 },
      { sku: 'NK-1001', qty: 1 }
    ]
  }, 'BR-05');
  assert.strictEqual(dupOk.ok, true);
  assert.strictEqual(dupOk.data.items.length, 2);
  assert.strictEqual(dupOk.data.items.find((i) => i.sku === 'NK-1001').qty, 3);
  assert.strictEqual(dupOk.data.items.find((i) => i.sku === 'ER-1006').qty, 3);

  // Dispatch all lines
  const disp = BOP.transactions.dispatchStockTransfer(dupOk.data.id, 'Subhajit Ghosh', 'BR-05');
  assert.strictEqual(disp.ok, true);
  assert.strictEqual(disp.data.status, 'In Transit');

  const whNkMid = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' });
  const whErMid = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006', locationId: 'LOC-WH-01' });
  assert.strictEqual(whNkMid.available, whNkBefore.available - 3);
  assert.strictEqual(whNkMid.inTransit, whNkBefore.inTransit + 3);
  assert.strictEqual(whErMid.available, whErBefore.available - 3);
  assert.strictEqual(whErMid.inTransit, whErBefore.inTransit + 3);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001' }).totalOrg, orgNkBefore);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006' }).totalOrg, orgErBefore);

  // Duplicate dispatch prevented
  const dupDisp = BOP.transactions.dispatchStockTransfer(dupOk.data.id, 'Subhajit Ghosh', 'BR-05');
  assert.strictEqual(dupDisp.ok, false);
});

test('9. Multi-item partial receipt of selected lines, status derivation, balances, and duplicate receipt prevention', () => {
  BOP.resetDemoData();
  const stNkBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available;
  const stErBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006', locationId: 'LOC-ST-01' }).available;
  const whNkBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' });
  const whErBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006', locationId: 'LOC-WH-01' });

  const trf = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [
      { sku: 'NK-1001', qty: 4 },
      { sku: 'ER-1006', qty: 5 }
    ]
  }, 'BR-05');
  assert.strictEqual(trf.ok, true);
  assert.strictEqual(BOP.transactions.dispatchStockTransfer(trf.data.id, 'Subhajit Ghosh', 'BR-05').ok, true);

  // Partial receipt: receive 4 of NK-1001 (full) and 2 of ER-1006 (partial)
  const part1 = BOP.transactions.receiveStockTransfer(trf.data.id, [
    { sku: 'NK-1001', receivedQty: 4 },
    { sku: 'ER-1006', receivedQty: 2 }
  ], 'Ananya Sen', 'BR-04');
  assert.strictEqual(part1.ok, true);
  assert.strictEqual(part1.data.status, 'Partially Received');
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, stNkBefore + 4);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006', locationId: 'LOC-ST-01' }).available, stErBefore + 2);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).inTransit, whNkBefore.inTransit);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006', locationId: 'LOC-WH-01' }).inTransit, whErBefore.inTransit + 3);

  // Receive remaining 3 of ER-1006 -> status becomes Received
  const part2 = BOP.transactions.receiveStockTransfer(trf.data.id, [
    { sku: 'NK-1001', receivedQty: 0 },
    { sku: 'ER-1006', receivedQty: 3 }
  ], 'Ananya Sen', 'BR-04');
  assert.strictEqual(part2.ok, true);
  assert.strictEqual(part2.data.status, 'Received');
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006', locationId: 'LOC-ST-01' }).available, stErBefore + 5);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'ER-1006', locationId: 'LOC-WH-01' }).inTransit, whErBefore.inTransit);

  // Duplicate receipt on already Received transfer is blocked
  const dupRec = BOP.transactions.receiveStockTransfer(trf.data.id, null, 'Ananya Sen', 'BR-04');
  assert.strictEqual(dupRec.ok, false);
});

test('10. Movement history accuracy for multi-item dispatch and receipt (no duplicates)', () => {
  BOP.resetDemoData();
  const trf = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [
      { sku: 'NK-1001', qty: 2 },
      { sku: 'ER-1006', qty: 3 }
    ]
  }, 'BR-05');
  assert.strictEqual(trf.ok, true);
  const trfNo = trf.data.transferNumber;

  const movCountBeforeDisp = BOP.getState().stockMovements.length;
  assert.strictEqual(BOP.transactions.dispatchStockTransfer(trf.data.id, 'Subhajit Ghosh', 'BR-05').ok, true);
  // 2 lines * 2 movements (TRANSFER_OUT + TRANSFER_IN_TRANSIT) = 4 movements
  assert.strictEqual(BOP.getState().stockMovements.length, movCountBeforeDisp + 4);

  const dispMovs = BOP.getState().stockMovements.filter((m) => m.reference === trfNo);
  assert.strictEqual(dispMovs.length, 4);
  assert.ok(dispMovs.some((m) => m.type === 'TRANSFER_OUT' && m.sku === 'NK-1001' && m.qtyChange === -2 && m.bucket === 'available' && m.locationId === 'LOC-WH-01'));
  assert.ok(dispMovs.some((m) => m.type === 'TRANSFER_IN_TRANSIT' && m.sku === 'NK-1001' && m.qtyChange === 2 && m.bucket === 'inTransit' && m.locationId === 'LOC-WH-01'));
  assert.ok(dispMovs.some((m) => m.type === 'TRANSFER_OUT' && m.sku === 'ER-1006' && m.qtyChange === -3 && m.bucket === 'available' && m.locationId === 'LOC-WH-01'));
  assert.ok(dispMovs.some((m) => m.type === 'TRANSFER_IN_TRANSIT' && m.sku === 'ER-1006' && m.qtyChange === 3 && m.bucket === 'inTransit' && m.locationId === 'LOC-WH-01'));

  const movCountBeforeRec = BOP.getState().stockMovements.length;
  assert.strictEqual(BOP.transactions.receiveStockTransfer(trf.data.id, null, 'Ananya Sen', 'BR-04').ok, true);
  // 2 lines * 2 movements (TRANSFER_IN_TRANSIT_OUT + TRANSFER_IN) = 4 movements
  assert.strictEqual(BOP.getState().stockMovements.length, movCountBeforeRec + 4);

  const recMovs = BOP.getState().stockMovements.filter((m) => m.reference === trfNo && (m.type === 'TRANSFER_IN_TRANSIT_OUT' || m.type === 'TRANSFER_IN'));
  assert.strictEqual(recMovs.length, 4);
  assert.ok(recMovs.some((m) => m.type === 'TRANSFER_IN_TRANSIT_OUT' && m.sku === 'NK-1001' && m.qtyChange === -2 && m.bucket === 'inTransit' && m.locationId === 'LOC-WH-01'));
  assert.ok(recMovs.some((m) => m.type === 'TRANSFER_IN' && m.sku === 'NK-1001' && m.qtyChange === 2 && m.bucket === 'available' && m.locationId === 'LOC-ST-01'));
});

test('11. Existing seeded multi-item transfer TRF-002 compatibility (partial & full receive)', () => {
  BOP.resetDemoData();
  const trf2 = BOP.getState().stockTransfers.find((t) => t.id === 'TRF-002');
  assert.ok(trf2);
  assert.strictEqual(trf2.status, 'In Transit');
  assert.strictEqual(trf2.items.length, 2);

  // Partial receive on seeded TRF-002 (no shortfallClosedQty field on seed items)
  const part = BOP.transactions.receiveStockTransfer('TRF-002', [
    { sku: 'NK-1001', receivedQty: 2 },
    { sku: 'ER-1006', receivedQty: 5 }
  ], 'Ananya Sen', 'BR-04');
  assert.strictEqual(part.ok, true);
  assert.strictEqual(part.data.status, 'Partially Received');

  // Finish receiving remaining 2 of NK-1001
  const fin = BOP.transactions.receiveStockTransfer('TRF-002', [
    { sku: 'NK-1001', receivedQty: 2 },
    { sku: 'ER-1006', receivedQty: 0 }
  ], 'Ananya Sen', 'BR-04');
  assert.strictEqual(fin.ok, true);
  assert.strictEqual(fin.data.status, 'Received');
});

console.log(`\nCompleted: ${passed} CM-08 test(s) passed.`);
