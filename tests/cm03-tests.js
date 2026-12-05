/**
 * Automated Verification Suite for CM-03 Supplier Management
 * Run with: node tests/cm03-tests.js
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

console.log('Running CM-03 Supplier Management Tests...');

test('1. Create supplier with only mandatory fields (Name + Status)', () => {
  BOP.resetDemoData();
  const countBefore = BOP.getState().suppliers.length;

  const res = BOP.transactions.createSupplier({
    name: 'Howrah Craft Guild',
    status: 'Active'
  });

  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.name, 'Howrah Craft Guild');
  assert.strictEqual(res.data.status, 'Active');
  assert.ok(res.data.id, 'Supplier ID should be generated');
  assert.ok(res.data.code, 'Supplier Code should be auto-generated');
  assert.strictEqual(BOP.getState().suppliers.length, countBefore + 1);
});

test('2. Reject missing supplier name', () => {
  BOP.resetDemoData();
  const countBefore = BOP.getState().suppliers.length;

  const res1 = BOP.transactions.createSupplier({ status: 'Active' });
  const res2 = BOP.transactions.createSupplier({ name: '   ', status: 'Active' });

  assert.strictEqual(res1.ok, false);
  assert.ok(res1.error.toLowerCase().includes('name'));
  assert.strictEqual(res2.ok, false);
  assert.strictEqual(BOP.getState().suppliers.length, countBefore);
});

test('3. Edit supplier', () => {
  BOP.resetDemoData();
  const sup = BOP.getState().suppliers.find(s => s.id === 'SUP-001');
  assert.ok(sup);

  const res = BOP.transactions.updateSupplier(sup.id, {
    name: 'Burrabazar Imitation Crafts Pvt Ltd',
    city: 'Howrah',
    paymentTerms: 'Net 45 Days',
    paymentDueDays: 45,
    notes: 'Updated terms for festive season'
  });

  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.name, 'Burrabazar Imitation Crafts Pvt Ltd');
  assert.strictEqual(res.data.city, 'Howrah');
  assert.strictEqual(res.data.paymentTerms, 'Net 45 Days');
  assert.strictEqual(res.data.paymentDueDays, 45);
  assert.strictEqual(res.data.notes, 'Updated terms for festive season');
});

test('4. Activate / deactivate supplier', () => {
  BOP.resetDemoData();
  const sup = BOP.getState().suppliers.find(s => s.id === 'SUP-005');
  assert.strictEqual(sup.status, 'Active');

  const deact = BOP.transactions.toggleSupplierStatus(sup.id, 'Inactive');
  assert.strictEqual(deact.ok, true);
  assert.strictEqual(deact.data.status, 'Inactive');

  const react = BOP.transactions.toggleSupplierStatus(sup.id, 'Active');
  assert.strictEqual(react.ok, true);
  assert.strictEqual(react.data.status, 'Active');
});

test('5. Block inactive supplier on new PO (createPurchaseOrder)', () => {
  BOP.resetDemoData();
  const deact = BOP.transactions.toggleSupplierStatus('SUP-001', 'Inactive');
  assert.strictEqual(deact.ok, true);

  const poRes = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    items: [{ productId: 'PRD-001', qty: 5, unitCost: 620 }]
  });

  assert.strictEqual(poRes.ok, false);
  assert.ok(poRes.error.toLowerCase().includes('inactive'));
});

test('6. Block inactive supplier on new direct GRN (completeGRN without PO)', () => {
  BOP.resetDemoData();
  const deact = BOP.transactions.toggleSupplierStatus('SUP-001', 'Inactive');
  assert.strictEqual(deact.ok, true);

  const grnRes = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    invoiceNo: 'DIR-SUP-001',
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Floral Kundan Choker Necklace', qty: 5, unitCost: 620 }]
  });

  assert.strictEqual(grnRes.ok, false);
  assert.ok(grnRes.error.toLowerCase().includes('inactive'));
});

test('7. Allow existing Open/Partial PO-linked receipt after supplier deactivation (completeGRN with poId)', () => {
  BOP.resetDemoData();
  // Seed has PO-003 (Open) for SUP-004 (Zaveri Fashion Findings)
  const po = BOP.getState().purchaseOrders.find(p => p.id === 'PO-003');
  assert.ok(po && po.status === 'Open' && po.supplierId === 'SUP-004');

  const deact = BOP.transactions.toggleSupplierStatus('SUP-004', 'Inactive');
  assert.strictEqual(deact.ok, true);

  const grnRes = BOP.transactions.completeGRN({
    poId: po.id,
    poNumber: po.poNumber,
    supplierId: po.supplierId,
    locationId: po.locationId,
    invoiceNo: 'ZFF-PO3-01',
    items: [
      { productId: 'PRD-003', sku: 'NK-1003', name: 'AD Emerald Layered Chain', qty: 5, unitCost: 520 }
    ]
  });

  assert.strictEqual(grnRes.ok, true, 'PO-linked GRN should succeed even after supplier deactivation');
  assert.strictEqual(grnRes.data.status, 'Completed');
});

test('8. Preserve supplier history (POs and GRNs remain readable)', () => {
  BOP.resetDemoData();
  // SUP-002 has PO-001 and GRN-001; SUP-003 has PO-002 and GRN-002
  BOP.transactions.toggleSupplierStatus('SUP-002', 'Inactive');
  BOP.transactions.toggleSupplierStatus('SUP-003', 'Inactive');

  const state = BOP.getState();
  const sup2Pos = state.purchaseOrders.filter(p => p.supplierId === 'SUP-002');
  const sup2Grns = state.grns.filter(g => g.supplierId === 'SUP-002');
  const sup3Pos = state.purchaseOrders.filter(p => p.supplierId === 'SUP-003');
  const sup3Grns = state.grns.filter(g => g.supplierId === 'SUP-003');

  assert.ok(sup2Pos.length >= 1, 'SUP-002 POs must remain readable');
  assert.ok(sup2Grns.length >= 1, 'SUP-002 GRNs must remain readable');
  assert.ok(sup3Pos.length >= 1, 'SUP-003 POs must remain readable');
  assert.ok(sup3Grns.length >= 1, 'SUP-003 GRNs must remain readable');
});

test('9. getSupplierBalanceState() returns unavailable state when CM-12 is not integrated (cm12Integrated === false)', () => {
  BOP.resetDemoData();
  // When CM-12 is integrated, returns numeric balance
  assert.strictEqual(BOP.getState().config.cm12Integrated, true);
  const balAvail = BOP.transactions.getSupplierBalanceState('SUP-002');
  assert.strictEqual(balAvail.available, true);
  assert.strictEqual(typeof balAvail.balance, 'number');

  // When CM-12 is not integrated, returns explicit Unavailable (never unverified 0)
  BOP.updateState(draft => { draft.config.cm12Integrated = false; });
  const bal = BOP.transactions.getSupplierBalanceState('SUP-002');
  assert.strictEqual(bal.available, false);
  assert.strictEqual(bal.balance, null);
  assert.ok(bal.label.includes('Unavailable'));
  assert.ok(bal.label.includes('CM-12'));
});

test('10. Verify no duplicate supplier ledger is created in state', () => {
  BOP.resetDemoData();
  BOP.transactions.createSupplier({ name: 'Ledger Check Supplier', status: 'Active' });

  const state = BOP.getState();
  assert.strictEqual(state.supplierLedgers, undefined);
  assert.strictEqual(state.supplierBalances, undefined);
  assert.strictEqual(state.payables, undefined);
  assert.strictEqual(state.suppliers.every(s => s.balance === undefined && s.ledger === undefined), true);
});

if (!process.exitCode) {
  console.log(`\nCompleted: ${passed} CM-03 test(s) passed.`);
}
