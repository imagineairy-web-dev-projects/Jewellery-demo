/**
 * Automated Verification Suite for CM-02 Product & Catalogue
 * Run with: node tests/cm02-tests.js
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

console.log('Running CM-02 Product & Catalogue Tests...');

test('1. Create a product with only mandatory fields (Name, SKU, Category) & no image', () => {
  BOP.resetDemoData();
  const invBefore = BOP.calculations.getStockSummary(BOP.getState()).totalOrg;
  const bcBefore = BOP.getState().barcodeRecords.length;

  const res = BOP.transactions.createProduct({
    name: 'Minimalist Pearl Bracelet',
    sku: 'BR-2001',
    categoryId: 'CAT-04'
  });
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.data.sku, 'BR-2001');
  assert.strictEqual(res.data.image, '');
  assert.strictEqual(res.data.status, 'Active');
  assert.strictEqual(res.data.individualTracking, false);

  // PR-010 & PR-011: Creating a product must NOT create inventory or barcode records
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState()).totalOrg, invBefore);
  assert.strictEqual(BOP.getState().barcodeRecords.length, bcBefore);
});

test('2. Reject duplicate SKUs (case-insensitive)', () => {
  BOP.resetDemoData();
  const res = BOP.transactions.createProduct({
    name: 'Duplicate Kundan Choker',
    sku: 'nk-1001',
    categoryId: 'CAT-01'
  });
  assert.strictEqual(res.ok, false);
  assert.ok(res.error.includes('Duplicate SKU'));
});

test('3. Reject product missing any mandatory field (Name, SKU, Category)', () => {
  BOP.resetDemoData();
  assert.strictEqual(BOP.transactions.createProduct({ sku: 'X-1', categoryId: 'CAT-01' }).ok, false);
  assert.strictEqual(BOP.transactions.createProduct({ name: 'No SKU', categoryId: 'CAT-01' }).ok, false);
  assert.strictEqual(BOP.transactions.createProduct({ name: 'No Cat', sku: 'X-2' }).ok, false);
});

test('4. Edit existing product & block SKU edit if product has transactional history', () => {
  BOP.resetDemoData();
  // NK-1001 has GRN/Sale/Stock history -> SKU edit must be blocked
  const prodWithHistory = BOP.getState().products.find(p => p.sku === 'NK-1001');
  const skuChangeRes = BOP.transactions.updateProduct(prodWithHistory.id, { sku: 'NK-9999' });
  assert.strictEqual(skuChangeRes.ok, false);

  // Editing name/plating/price on NK-1001 must succeed
  const editRes = BOP.transactions.updateProduct(prodWithHistory.id, {
    platingColour: 'Rich Antique Gold',
    sellingPrice: 1550
  });
  assert.strictEqual(editRes.ok, true);
  assert.strictEqual(editRes.data.sellingPrice, 1550);
  assert.strictEqual(editRes.data.platingColour, 'Rich Antique Gold');
});

test('5. Deactivate product blocks new direct GRNs and new sales, while existing approved PO lines remain receivable', () => {
  BOP.resetDemoData();
  // PO-003 (Confirmed) has PRD-003 (NK-1003) orderedQty 25, receivedQty 0
  const prod = BOP.getState().products.find(p => p.sku === 'NK-1003');
  const deact = BOP.transactions.toggleProductStatus(prod.id, 'Inactive');
  assert.strictEqual(deact.ok, true);
  assert.strictEqual(deact.data.status, 'Inactive');

  // New direct GRN (no PO) must reject Inactive SKU
  const directGrn = BOP.transactions.completeGRN({
    supplierId: 'SUP-004',
    locationId: 'LOC-WH-01',
    invoiceNo: 'DIR-001',
    items: [{ productId: prod.id, sku: prod.sku, name: prod.name, qty: 5, unitCost: 520 }]
  });
  assert.strictEqual(directGrn.ok, false, 'New direct GRN must reject Inactive product');

  // New Sale must reject Inactive SKU
  const saleRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: prod.sku, qty: 1, unitPrice: 1290 }]
  });
  assert.strictEqual(saleRes.ok, false, 'New sale must reject Inactive product');

  // Existing approved PO-003 MUST still be receivable!
  const poGrn = BOP.transactions.completeGRN({
    poId: 'PO-003',
    poNumber: 'PO-2026-0003',
    supplierId: 'SUP-004',
    locationId: 'LOC-WH-01',
    invoiceNo: 'ZFF-9001',
    items: [{ productId: prod.id, sku: prod.sku, name: prod.name, qty: 10, unitCost: 520 }]
  });
  assert.strictEqual(poGrn.ok, true, 'Existing approved PO line must remain receivable after product deactivation');
});

test('6. Persistence across simulated browser refresh and Demo Reset restores original seed', () => {
  BOP.resetDemoData();
  const initialCount = BOP.getState().products.length;

  const created = BOP.transactions.createProduct({
    name: 'Temp Festive Anklet',
    sku: 'AK-9001',
    categoryId: 'CAT-08',
    sellingPrice: 499
  });
  assert.strictEqual(created.ok, true);

  const reloaded = BOP.init({ forceReload: true });
  assert.strictEqual(reloaded.products.length, initialCount + 1);
  assert.ok(reloaded.products.some(p => p.sku === 'AK-9001'));

  const resetState = BOP.resetDemoData();
  assert.strictEqual(resetState.products.length, initialCount);
  assert.strictEqual(resetState.products.some(p => p.sku === 'AK-9001'), false);
});

console.log(`\nCompleted: ${passed} CM-02 test(s) passed.`);
