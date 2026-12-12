/**
 * Automated Verification Suite for CM-06 Barcode & Tagging
 * Covers CJ-SPEC-CM-06 Scope A Acceptance Criteria & Validation Rules.
 * Run with: node tests/cm06-tests.js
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

console.log('Running CM-06 Barcode & Tagging Tests...');

test('1. Generate from Completed GRN creates Pending issuance; Print moves Pending -> Printed with zero stock change (AC-1, AC-2, AC-4, AC-6, AC-9)', () => {
  BOP.resetDemoData();
  const invBefore = JSON.stringify(BOP.getState().inventory);

  const genRes = BOP.transactions.generateBarcodes({
    sourceType: 'GRN',
    grnNumber: 'GRN-2026-0001',
    template: 'DUAL_WING',
    items: [{ sku: 'NK-1001', copies: 5 }]
  }, 'BR-05');
  assert.strictEqual(genRes.ok, true);
  assert.strictEqual(genRes.data.length, 1);
  assert.strictEqual(genRes.data[0].status, 'Pending');

  const printRes = BOP.transactions.printBarcodeIssuances([genRes.data[0].id], 'DUAL_WING', 'BR-05');
  assert.strictEqual(printRes.ok, true);
  assert.strictEqual(printRes.data[0].status, 'Printed');
  assert.strictEqual(JSON.stringify(BOP.getState().inventory), invBefore);
});

test('2. Scenario B resolveBarcode finds issuance & CM-02 product without touching stock (AC-5, AC-16, AC-17)', () => {
  BOP.resetDemoData();
  const invBefore = JSON.stringify(BOP.getState().inventory);
  const res = BOP.transactions.resolveBarcode('CJ8901001');
  assert.strictEqual(res.ok, true);
  assert.ok(res.data.length >= 1);
  assert.strictEqual(res.data[0].issuance.sku, 'NK-1001');
  assert.strictEqual(res.data[0].product.name, 'Floral Kundan Choker Necklace');
  assert.strictEqual(JSON.stringify(BOP.getState().inventory), invBefore);
});

test('3. Catalogue/SKU load allowed without fabricating qty; fabricated inventory qty load blocked (AC-7, BCV-011)', () => {
  BOP.resetDemoData();
  const catRes = BOP.transactions.generateBarcodes({
    sourceType: 'CATALOGUE',
    template: 'SINGLE_WING',
    items: [{ sku: 'ER-1006', copies: 2 }]
  }, 'BR-05');
  assert.strictEqual(catRes.ok, true);
  assert.strictEqual(catRes.data[0].sourceType, 'CATALOGUE');

  const invFab = BOP.transactions.generateBarcodes({
    sourceType: 'INVENTORY',
    fabricateQty: true,
    items: [{ sku: 'ER-1006', copies: 2 }]
  }, 'BR-05');
  assert.strictEqual(invFab.ok, false);
});

test('4. Draft and Cancelled GRNs cannot be used as print/generate sources (AC-8, BCV-001)', () => {
  BOP.resetDemoData();
  const draft = BOP.transactions.saveDraftGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 2, unitCost: 600 }]
  });
  assert.strictEqual(draft.ok, true);

  const failDraft = BOP.transactions.generateBarcodes({
    sourceType: 'GRN',
    grnNumber: draft.data.grnNumber,
    items: [{ sku: 'NK-1001', copies: 2 }]
  }, 'BR-05');
  assert.strictEqual(failDraft.ok, false);

  BOP.transactions.cancelDraftGRN(draft.data.id);
  const failCancelled = BOP.transactions.generateBarcodes({
    sourceType: 'GRN',
    grnNumber: draft.data.grnNumber,
    items: [{ sku: 'NK-1001', copies: 2 }]
  }, 'BR-05');
  assert.strictEqual(failCancelled.ok, false);
});

test('5. Reprint records history (CJ-12 Assumed) by BR-05 without altering inventory (AC-10, BCV-010)', () => {
  BOP.resetDemoData();
  const invBefore = JSON.stringify(BOP.getState().inventory);
  const rep = BOP.transactions.reprintBarcode('BC-001', 'Damaged tag', 'BR-05');
  assert.strictEqual(rep.ok, true);
  assert.strictEqual(rep.data.reprintCount, 1);
  assert.strictEqual(rep.data.reprintHistory[0].reason, 'Damaged tag');
  assert.strictEqual(JSON.stringify(BOP.getState().inventory), invBefore);
});

test('6. Piece-tracking Off blocks unit barcodes; On supports optional unit barcodes without inventing units (AC-11, AC-12, BCV-006, BCV-007)', () => {
  BOP.resetDemoData();
  // NK-1001 has individualTracking: false -> UNIT mode blocked
  const offFail = BOP.transactions.generateBarcodes({
    sourceType: 'CATALOGUE',
    items: [{ sku: 'NK-1001', identityMode: 'UNIT', unitIdentities: ['U-1'], copies: 1 }]
  }, 'BR-05');
  assert.strictEqual(offFail.ok, false);

  // JS-1025 has individualTracking: true -> missing units blocked
  const noUnitsFail = BOP.transactions.generateBarcodes({
    sourceType: 'CATALOGUE',
    items: [{ sku: 'JS-1025', identityMode: 'UNIT', copies: 1 }]
  }, 'BR-05');
  assert.strictEqual(noUnitsFail.ok, false);

  // JS-1025 with valid unit identities from GRN succeeds
  const grnRaw = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-025', sku: 'JS-1025', name: 'Maharani Bridal Set', qty: 2, unitCost: 1850, unitIdentities: ['BR-U1', 'BR-U2'] }]
  });
  assert.strictEqual(grnRaw.ok, true);
  const grn = BOP.transactions.approveGRN(grnRaw.data.id, 'BR-03');
  assert.strictEqual(grn.ok, true);

  const unitOk = BOP.transactions.generateBarcodes({
    sourceType: 'GRN',
    grnNumber: grn.data.grnNumber,
    items: [{ sku: 'JS-1025', identityMode: 'UNIT', copies: 1 }]
  }, 'BR-05');
  assert.strictEqual(unitOk.ok, true);
  assert.strictEqual(unitOk.data.length, 2);
  assert.strictEqual(unitOk.data[0].identityMode, 'UNIT');
  assert.ok(unitOk.data[0].unitIdentityRef);
});

test('7. Template validation & CJ-C3 permissions (AC-3, AC-13, BCV-004, BCV-005, BCV-009)', () => {
  BOP.resetDemoData();
  // Unauthorised template
  assert.strictEqual(BOP.transactions.generateBarcodes({
    sourceType: 'CATALOGUE',
    template: 'HUID_GOLD_TAG',
    items: [{ sku: 'NK-1001', copies: 1 }]
  }, 'BR-05').ok, false);

  // BR-06 / BR-08 / BR-04 cannot execute Print/Generate/Reprint
  assert.strictEqual(BOP.transactions.generateBarcodes({ sourceType: 'CATALOGUE', items: [{ sku: 'NK-1001', copies: 1 }] }, 'BR-06').ok, false);
  assert.strictEqual(BOP.transactions.generateBarcodes({ sourceType: 'CATALOGUE', items: [{ sku: 'NK-1001', copies: 1 }] }, 'BR-08').ok, false);
  assert.strictEqual(BOP.transactions.reprintBarcode('BC-001', 'Test', 'BR-04').ok, false);
});

test('8. Persistence across reload and Demo Reset restores seed', () => {
  BOP.resetDemoData();
  const gen = BOP.transactions.generateBarcodes({
    sourceType: 'CATALOGUE',
    items: [{ sku: 'NK-1001', barcode: 'CJ-TEST-999', copies: 1 }]
  }, 'BR-05');
  assert.strictEqual(gen.ok, true);

  BOP.init({ forceReload: true });
  assert.ok(BOP.transactions.resolveBarcode('CJ-TEST-999').data.length === 1);

  BOP.resetDemoData();
  assert.strictEqual(BOP.transactions.resolveBarcode('CJ-TEST-999').data.length, 0);
});

console.log(`\nCompleted: ${passed} CM-06 test(s) passed.`);
