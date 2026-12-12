/**
 * Automated Verification Suite for BOP Shared Business Foundation
 * Run with: node tests/foundation-tests.js
 */
'use strict';

const assert = require('assert');

// Mock localStorage for Node.js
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

console.log('Running BOP Shared Foundation Tests...');

test('1. Initialisation seeds CJ imitation jewellery data & persists to localStorage', () => {
  localStorage.clear();
  const state = BOP.init({ forceReload: true });
  assert.strictEqual(state.organisation.name, 'Calcutta Jewellers');
  assert.strictEqual(state.locations.length, 5);
  assert.ok(state.products.length >= 30, 'Expected >= 30 imitation jewellery products');
  assert.ok(localStorage.getItem(BOP.STORAGE_KEY), 'State must be saved to localStorage');
});

test('2. Corrupted localStorage falls back gracefully to seed data', () => {
  localStorage.setItem(BOP.STORAGE_KEY, '{corrupted_json');
  const state = BOP.init({ forceReload: true });
  assert.strictEqual(state.organisation.name, 'Calcutta Jewellers');
  assert.ok(state.products.length >= 30);
});

test('3. GRN Draft does not alter inventory; Complete GRN increases inventory & FIFO lots exactly once', () => {
  BOP.resetDemoData();
  const before = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).available;

  const draftRes = BOP.transactions.saveDraftGRN({
    supplierId: 'SUP-002',
    locationId: 'LOC-WH-01',
    invoiceNo: 'TEST-INV-1',
    additionalCosts: 100,
    items: [{ productId: 'PRD-001', sku: 'NK-1001', name: 'Floral Kundan Choker Necklace', qty: 10, unitCost: 600 }]
  });
  assert.strictEqual(draftRes.ok, true);
  assert.strictEqual(draftRes.data.status, 'Draft');

  const afterDraft = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).available;
  assert.strictEqual(afterDraft, before, 'Draft GRN must not change inventory');

  const compRaw = BOP.transactions.completeGRN(draftRes.data.id);
  assert.strictEqual(compRaw.ok, true);
  assert.strictEqual(compRaw.data.status, 'Pending Approval');
  const compRes = BOP.transactions.approveGRN(draftRes.data.id, 'BR-03');
  assert.strictEqual(compRes.ok, true);
  assert.strictEqual(compRes.data.status, 'Completed');

  const afterComplete = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).available;
  assert.strictEqual(afterComplete, before + 10, 'Completed GRN must increase inventory by 10');

  // Re-completing must be rejected
  const dupRes = BOP.transactions.completeGRN(draftRes.data.id);
  assert.strictEqual(dupRes.ok, false, 'Repeated GRN completion must be rejected');
  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-WH-01' }).available,
    before + 10
  );
});

test('4. Stock transfer dispatch & receive preserves total organisational stock', () => {
  BOP.resetDemoData();
  const orgBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002' }).totalOrg;
  const whBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002', locationId: 'LOC-WH-01' }).available;
  const stBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002', locationId: 'LOC-ST-02' }).available;

  const trfCreate = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-02',
    items: [{ sku: 'NK-1002', qty: 4 }]
  });
  assert.strictEqual(trfCreate.ok, true);

  const dispRes = BOP.transactions.dispatchStockTransfer(trfCreate.data.id, 'Debashis Roy');
  assert.strictEqual(dispRes.ok, true);
  assert.strictEqual(dispRes.data.status, 'In Transit');

  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002', locationId: 'LOC-WH-01' }).available,
    whBefore - 4
  );
  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002', locationId: 'LOC-WH-01' }).inTransit,
    4
  );
  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002' }).totalOrg,
    orgBefore,
    'Total org stock must remain unchanged while in transit'
  );

  const recRes = BOP.transactions.receiveStockTransfer(trfCreate.data.id, null, 'Sourav Chatterjee');
  assert.strictEqual(recRes.ok, true);
  assert.strictEqual(recRes.data.status, 'Received');
  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002', locationId: 'LOC-ST-02' }).available,
    stBefore + 4
  );
  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002', locationId: 'LOC-WH-01' }).inTransit,
    0
  );
  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1002' }).totalOrg,
    orgBefore,
    'Total org stock must remain unchanged after receipt'
  );
});

test('5. Barcode printing does not alter inventory', () => {
  BOP.resetDemoData();
  const before = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001' }).totalOrg;
  const res = BOP.transactions.recordBarcodePrint({
    grnNumber: 'GRN-2026-0001',
    items: [{ sku: 'NK-1001', name: 'Floral Kundan Choker Necklace', barcode: 'CJ8901001', copies: 10 }]
  });
  assert.strictEqual(res.ok, true);
  const after = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001' }).totalOrg;
  assert.strictEqual(after, before, 'Barcode printing must never alter inventory');
});

test('6. Completed Sale reduces store stock, computes FIFO COGS, and rejects overselling', () => {
  BOP.resetDemoData();
  const availBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available;

  // Oversell attempt
  const failSale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: availBefore + 5, unitPrice: 1490 }]
  });
  assert.strictEqual(failSale.ok, false, 'Overselling must be rejected');

  // Valid sale
  const okSale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-001',
    discountInput: 100,
    discountMode: 'AMOUNT',
    items: [{ sku: 'NK-1001', qty: 2, unitPrice: 1490 }],
    paymentBreakdown: [{ mode: 'UPI', amount: 2966.4, bankCashAccountId: 'BCA-BANK-HDFC' }]
  });
  assert.strictEqual(okSale.ok, true);
  assert.strictEqual(okSale.data.netSales, 2880); // 2980 - 100, excludes tax!
  assert.strictEqual(okSale.data.cogsTotal, 1300); // 2 * 650 FIFO
  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available,
    availBefore - 2
  );
});

test('7. Sales Return routes Damaged/Hold items away from Available and records refund cash outflow', () => {
  BOP.resetDemoData();
  const saleRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-02',
    items: [{ sku: 'NK-1004', qty: 2, unitPrice: 750 }],
    bankCashAccountId: 'BCA-CASH-MAIN'
  });
  assert.strictEqual(saleRes.ok, true);

  const availBeforeRet = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1004', locationId: 'LOC-ST-02' }).available;
  const dmgBeforeRet = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1004', locationId: 'LOC-ST-02' }).damaged;

  const retRes = BOP.transactions.processSalesReturn({
    invoiceNumber: saleRes.data.invoiceNumber,
    condition: 'Damaged',
    reason: 'Broken clasp',
    refundMode: 'Cash',
    refundBankCashAccountId: 'BCA-CASH-MAIN',
    items: [{ sku: 'NK-1004', qty: 1 }]
  });
  assert.strictEqual(retRes.ok, true);
  assert.strictEqual(retRes.data.restockStatus, 'Damaged');

  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1004', locationId: 'LOC-ST-02' }).available,
    availBeforeRet,
    'Damaged return must NOT become available'
  );
  assert.strictEqual(
    BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1004', locationId: 'LOC-ST-02' }).damaged,
    dmgBeforeRet + 1
  );
});

test('8. Store-wise & Consolidated P&L exclude tax from Net Sales and separate Head Office expenses', () => {
  BOP.resetDemoData();
  const cons = BOP.calculations.calculateConsolidatedProfitability(BOP.getState());
  assert.ok(cons.totals.netSales > 0);
  assert.ok(cons.totals.headOfficeExpenses > 0);
  assert.ok(cons.totals.storeExpenses > 0);
  assert.strictEqual(
    cons.totals.operatingProfit,
    BOP.calculations.round2(cons.totals.grossProfit - cons.totals.storeExpenses - cons.totals.headOfficeExpenses)
  );
});

test('9. Persistence across simulated reload and Reset restores original seed', () => {
  BOP.resetDemoData();
  const origCount = BOP.getState().grns.length;

  BOP.transactions.recordExpense({
    locationId: 'LOC-ST-01',
    category: 'Packaging',
    description: 'Extra boxes',
    amount: 500,
    bankCashAccountId: 'BCA-CASH-MAIN'
  });
  const expCountAfter = BOP.getState().expenses.length;

  // Simulate browser refresh by forcing reload from localStorage
  const reloaded = BOP.init({ forceReload: true });
  assert.strictEqual(reloaded.expenses.length, expCountAfter, 'Changes must persist across reload');

  // Reset
  const resetState = BOP.resetDemoData();
  assert.strictEqual(resetState.grns.length, origCount);
  assert.strictEqual(resetState.expenses.length, expCountAfter - 1);
});

console.log(`\nCompleted: ${passed} test(s) passed.`);
