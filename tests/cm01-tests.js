/**
 * Automated Verification Suite for CM-01 Organisation & Locations
 * Covers CJ-SPEC-CM-01 Scope A Acceptance Criteria & Validation Rules.
 * Run with: node tests/cm01-tests.js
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

console.log('Running CM-01 Organisation & Locations Tests...');

test('1. Single Organisation profile exists and updates in place without second org/legal entity (AC-1, AC-13, LOCV-005, LOCV-006)', () => {
  BOP.resetDemoData();
  const s0 = BOP.getState();
  assert.strictEqual(s0.organisation.id, 'ORG-CJ-01');
  assert.ok(s0.organisation.legalEntityName);

  const upd = BOP.transactions.updateOrganisationProfile({
    name: 'Calcutta Jewellers Demo',
    legalEntityName: 'CJ Retail Pvt Ltd',
    legalEntityCode: 'LE-01'
  }, 'BR-02');
  assert.strictEqual(upd.ok, true);
  assert.strictEqual(BOP.getState().organisation.name, 'Calcutta Jewellers Demo');

  const secondOrg = BOP.transactions.updateOrganisationProfile({ name: 'Org 2', createSecondOrg: true }, 'BR-01');
  assert.strictEqual(secondOrg.ok, false);

  const secondLe = BOP.transactions.updateOrganisationProfile({ name: 'Org', secondLegalEntity: true }, 'BR-01');
  assert.strictEqual(secondLe.ok, false);
});

test('2. Seeded Scope A locations exist as siblings under Organisation (AC-2, AC-3, AC-14)', () => {
  BOP.resetDemoData();
  const locs = BOP.getState().locations;
  const names = locs.map((l) => l.name);
  assert.ok(names.includes('Central Warehouse'));
  assert.ok(names.includes('Park Street Store'));
  assert.ok(names.includes('Salt Lake Store'));
  assert.ok(names.includes('Gariahat Store'));
  assert.ok(names.includes('New Town Store'));
  locs.forEach((l) => {
    assert.strictEqual(l.parentId, 'ORG-CJ-01');
  });
});

test('3. Create Location enforces required fields, parent hierarchy, and code uniqueness (AC-4, AC-17, LOCV-001..004, LOCV-009)', () => {
  BOP.resetDemoData();

  // Missing name
  assert.strictEqual(BOP.transactions.createLocation({ name: '', type: 'Store' }).ok, false);
  // Invalid type
  assert.strictEqual(BOP.transactions.createLocation({ name: 'Bad', type: 'Factory' }).ok, false);
  // Reject Store-under-Warehouse (LOCV-009)
  assert.strictEqual(BOP.transactions.createLocation({ name: 'Nested Store', type: 'Store', parentId: 'LOC-WH-01' }).ok, false);
  // Reject duplicate code (case-insensitive, LOCV-004)
  assert.strictEqual(BOP.transactions.createLocation({ name: 'Dup Code', code: 'cw-kol', type: 'Store' }).ok, false);

  // Valid Store under Organisation
  const st = BOP.transactions.createLocation({ name: 'Ballygunge Store', code: 'BG-05', type: 'Store' }, 'BR-02');
  assert.strictEqual(st.ok, true);
  assert.strictEqual(st.data.parentId, 'ORG-CJ-01');
  assert.strictEqual(st.data.status, 'Active');

  // Valid Stockroom under Store
  const sr = BOP.transactions.createLocation({ name: 'Ballygunge Backroom', code: 'BG-SR-1', type: 'Stockroom', parentId: st.data.id }, 'BR-02');
  assert.strictEqual(sr.ok, true);
  assert.strictEqual(sr.data.parentId, st.data.id);
});

test('4. Non-structural updates allowed when used; structural type/parent locked after stock/completed tx (AC-5, AC-6, LOCV-010)', () => {
  BOP.resetDemoData();
  // Seeded LOC-ST-01 has stock/completed sales -> locked
  assert.strictEqual(BOP.transactions.isLocationStructurallyLocked('LOC-ST-01'), true);

  // Non-structural rename allowed (LOC-023)
  const renameRes = BOP.transactions.updateLocation('LOC-ST-01', { name: 'Park Street Flagship' }, 'BR-02');
  assert.strictEqual(renameRes.ok, true);
  assert.strictEqual(renameRes.data.name, 'Park Street Flagship');

  // Structural change (type) blocked with explanatory message (LOCV-010)
  const structFail = BOP.transactions.updateLocation('LOC-ST-01', { type: 'Warehouse' }, 'BR-02');
  assert.strictEqual(structFail.ok, false);

  // New location with only a Draft GRN is NOT structurally locked
  const newLoc = BOP.transactions.createLocation({ name: 'Temp Outlet', code: 'TMP-1', type: 'Store' }, 'BR-02');
  assert.strictEqual(newLoc.ok, true);
  const draftGrn = BOP.transactions.saveDraftGRN({
    supplierId: 'SUP-001',
    locationId: newLoc.data.id,
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 600 }]
  });
  assert.strictEqual(draftGrn.ok, true);
  assert.strictEqual(BOP.transactions.isLocationStructurallyLocked(newLoc.data.id), false);

  const unlockedChange = BOP.transactions.updateLocation(newLoc.data.id, { type: 'Warehouse', parentId: 'ORG-CJ-01' }, 'BR-02');
  assert.strictEqual(unlockedChange.ok, true);
  assert.strictEqual(unlockedChange.data.type, 'Warehouse');
});

test('5. Deactivate blocks new GRN, transfer, and sale while preserving history & balances (AC-8, AC-9, AC-10, LOC-012)', () => {
  BOP.resetDemoData();
  const invBefore = BOP.calculations.getStockSummary(BOP.getState(), { locationId: 'LOC-ST-01' }).totalOrg;
  assert.ok(invBefore > 0);

  const deact = BOP.transactions.toggleLocationStatus('LOC-ST-01', 'Inactive', 'BR-02');
  assert.strictEqual(deact.ok, true);
  assert.strictEqual(deact.data.status, 'Inactive');
  assert.ok(deact.warning);

  // Inventory preserved
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { locationId: 'LOC-ST-01' }).totalOrg, invBefore);

  // Blocked for new GRN
  const grnFail = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-ST-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 600 }]
  });
  assert.strictEqual(grnFail.ok, false);

  // Blocked for new transfer
  const trfFail = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1 }]
  });
  assert.strictEqual(trfFail.ok, false);

  // Blocked for new sale
  const saleFail = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitPrice: 1490 }]
  });
  assert.strictEqual(saleFail.ok, false);

  // Re-activate restores eligibility
  const act = BOP.transactions.toggleLocationStatus('LOC-ST-01', 'Active', 'BR-02');
  assert.strictEqual(act.ok, true);
  const grnOk = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-ST-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 600 }]
  });
  assert.strictEqual(grnOk.ok, true);
});

test('6. Both Warehouse and Store are valid CM-05 receiving locations & permissions match CJ-C3 (AC-11, AC-12)', () => {
  BOP.resetDemoData();
  const whGrn = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 600 }]
  });
  assert.strictEqual(whGrn.ok, true);

  const stGrn = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-ST-02',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Kundan Necklace', qty: 1, unitCost: 600 }]
  });
  assert.strictEqual(stGrn.ok, true);

  // BR-06 and BR-07 cannot create/update locations
  assert.strictEqual(BOP.transactions.createLocation({ name: 'Unauth', type: 'Store' }, 'BR-06').ok, false);
  assert.strictEqual(BOP.transactions.updateOrganisationProfile({ name: 'Unauth' }, 'BR-07').ok, false);
});

test('7. Persistence across simulated reload and Demo Reset restores seed', () => {
  BOP.resetDemoData();
  const res = BOP.transactions.createLocation({ name: 'Howrah Store', code: 'HW-06', type: 'Store' }, 'BR-02');
  assert.strictEqual(res.ok, true);

  BOP.init({ forceReload: true });
  assert.ok(BOP.getState().locations.some((l) => l.code === 'HW-06'));

  BOP.resetDemoData();
  assert.strictEqual(BOP.getState().locations.some((l) => l.code === 'HW-06'), false);
});

console.log(`\nCompleted: ${passed} CM-01 test(s) passed.`);
