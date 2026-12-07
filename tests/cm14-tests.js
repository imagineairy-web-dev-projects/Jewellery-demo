const assert = require('assert');

// Minimal localStorage mock for Node.js
const store = {};
global.localStorage = {
  getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
  clear: () => { Object.keys(store).forEach(k => delete store[k]); }
};

require('../js/core/seed.js');
require('../js/core/state.js');
require('../js/core/calculations.js');
require('../js/core/transactions.js');

function runTest(name, fn) {
  BOP.resetDemoData();
  fn();
  console.log(`PASS: ${name}`);
}

// 1. Organisation Dashboard & Store Dashboard consume CM-13 & CM-07
runTest('1. Organisation & Store Dashboards consume CM-13 P&L & CM-07 cost-basis inventory (AC 1, 2, 5, 6, 8, 15)', () => {
  const orgRes = BOP.transactions.assembleOrganisationDashboard({ actorRoleId: 'BR-01' });
  assert.strictEqual(orgRes.ok, true, orgRes.error);
  const cm13Cons = BOP.transactions.assembleConsolidatedPnL({ actorRoleId: 'BR-01' }).data;

  assert.strictEqual(orgRes.data.profitability.totals.netSales, cm13Cons.totals.netSales);
  assert.strictEqual(orgRes.data.profitability.totals.grossProfit, cm13Cons.totals.grossProfit);
  assert.strictEqual(orgRes.data.profitability.totals.operatingProfit, cm13Cons.totals.operatingProfit);
  assert.ok(orgRes.data.inventoryValueCostBasis > 0);
  assert.ok(orgRes.data.activeStoreCount >= 4);
  assert.ok(orgRes.data.recentTransactions.length > 0);
  assert.strictEqual(orgRes.data.profitability.stores.some(s => s.locationId === 'LOC-WH-01'), false, 'Warehouse excluded from store P&L peers');

  const stRes = BOP.transactions.assembleStoreDashboard('LOC-ST-01', { actorRoleId: 'BR-04', assignedStoreId: 'LOC-ST-01' });
  assert.strictEqual(stRes.ok, true, stRes.error);
  const cm13St1 = BOP.transactions.assembleStorePnL('LOC-ST-01', { actorRoleId: 'BR-04', assignedStoreId: 'LOC-ST-01' }).data;
  assert.strictEqual(stRes.data.profitability.netSales, cm13St1.netSales);
});

// 2. Operational Reports (M15): Sales, Inventory, Movement, Purchase, Product, Category, Expense
runTest('2. Operational Reports (M15): filters, PL-029 alignment, transfers excluded, & expense single recognition (AC 3, 4, 7-9, 16)', () => {
  const salesRep = BOP.transactions.assembleOperationalReport('SALES', { locationId: 'LOC-ST-01', actorRoleId: 'BR-01' });
  assert.strictEqual(salesRep.ok, true);
  assert.ok(salesRep.data.rows.length > 0);

  const invRep = BOP.transactions.assembleOperationalReport('INVENTORY', { category: 'Necklaces', actorRoleId: 'BR-05' });
  assert.strictEqual(invRep.ok, true);
  assert.ok(invRep.data.rows.every(r => r.category === 'Necklaces' && typeof r.costBasisValue === 'number'));

  const movRep = BOP.transactions.assembleOperationalReport('MOVEMENT', { actorRoleId: 'BR-05' });
  assert.strictEqual(movRep.ok, true);
  assert.ok(movRep.data.rows.length > 0);

  const purRep = BOP.transactions.assembleOperationalReport('PURCHASE', { actorRoleId: 'BR-06' });
  assert.strictEqual(purRep.ok, true);
  assert.ok(purRep.data.rows.some(r => r.docType === 'Purchase Order'));
  assert.ok(purRep.data.rows.some(r => r.docType === 'GRN'));

  const prodRep = BOP.transactions.assembleOperationalReport('PRODUCT', { actorRoleId: 'BR-01' });
  assert.strictEqual(prodRep.ok, true);
  assert.ok(prodRep.data.rows.length > 0);

  const catRep = BOP.transactions.assembleOperationalReport('CATEGORY', { actorRoleId: 'BR-01' });
  assert.strictEqual(catRep.ok, true);
  assert.ok(catRep.data.rows.length > 0);

  // Unpaid -> Paid expense must NOT double-count in CM-14 Expense Report
  const exp = BOP.transactions.recordExpense({
    locationId: 'LOC-ST-01',
    category: 'Utilities',
    amount: 450,
    date: '2026-12-18',
    paymentStatus: 'Unpaid',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(exp.ok, true);
  const expRepBefore = BOP.transactions.assembleOperationalReport('EXPENSE', { fromDate: '2026-12-18', toDate: '2026-12-18', actorRoleId: 'BR-08' }).data.rows;
  assert.strictEqual(expRepBefore.length, 1);

  BOP.transactions.markExpensePaid(exp.data.id, { mode: 'Cash', paymentDate: '2026-12-19', actorRoleId: 'BR-08' });
  const expRepAfter = BOP.transactions.assembleOperationalReport('EXPENSE', { fromDate: '2026-12-18', toDate: '2026-12-18', actorRoleId: 'BR-08' }).data.rows;
  assert.strictEqual(expRepAfter.length, 1, 'Unpaid->Paid must not duplicate expense row');
  assert.strictEqual(expRepAfter[0].paymentStatus, 'Paid');
});

// 3. Profitability & Store Comparison Shells consume CM-13 unchanged
runTest('3. Store Comparison & Profitability Shells consume CM-13 unchanged (AC 3, 5, 6, 17)', () => {
  const compShell = BOP.transactions.presentProfitabilityReport('COMPARISON', { actorRoleId: 'BR-01' });
  assert.strictEqual(compShell.ok, true);
  const cm13Comp = BOP.transactions.assembleStoreComparison({ actorRoleId: 'BR-01' }).data;
  assert.deepStrictEqual(compShell.data, cm13Comp);

  const profShell = BOP.transactions.presentProfitabilityReport('CONSOLIDATED', { actorRoleId: 'BR-01' });
  assert.strictEqual(profShell.ok, true);
  const cm13Cons = BOP.transactions.assembleConsolidatedPnL({ actorRoleId: 'BR-01' }).data;
  assert.deepStrictEqual(profShell.data, cm13Cons);
});

// 4. Permissions, Export Scope, Publish/Definitions, & Read-Only Guard
runTest('4. CJ-C3 permissions, scoped export (RIV-006), publish/defs (RIV-009), & read-only guard (RIV-007) (AC 11, 12, 14, 18)', () => {
  // BR-04 blocked from Org Dashboard & unassigned store
  assert.strictEqual(BOP.transactions.assembleOrganisationDashboard({ actorRoleId: 'BR-04', assignedStoreId: 'LOC-ST-01' }).ok, false);
  assert.strictEqual(BOP.transactions.assembleStoreDashboard('LOC-ST-02', { actorRoleId: 'BR-04', assignedStoreId: 'LOC-ST-01' }).ok, false);

  // BR-05 limited to Inventory/Movement
  assert.strictEqual(BOP.transactions.assembleOperationalReport('SALES', { actorRoleId: 'BR-05' }).ok, false);
  assert.strictEqual(BOP.transactions.exportOperationalReport('SALES', { actorRoleId: 'BR-05' }).ok, false);
  assert.strictEqual(BOP.transactions.exportOperationalReport('INVENTORY', { actorRoleId: 'BR-05' }).ok, true);

  // BR-06 limited to Purchase
  assert.strictEqual(BOP.transactions.assembleOperationalReport('EXPENSE', { actorRoleId: 'BR-06' }).ok, false);
  assert.strictEqual(BOP.transactions.exportOperationalReport('PURCHASE', { actorRoleId: 'BR-06' }).ok, true);

  // BR-07 Sales Exec view-only (no Export)
  assert.strictEqual(BOP.transactions.assembleOperationalReport('SALES', { actorRoleId: 'BR-07', assignedStoreId: 'LOC-ST-01' }).ok, true);
  assert.strictEqual(BOP.transactions.exportOperationalReport('SALES', { actorRoleId: 'BR-07', assignedStoreId: 'LOC-ST-01' }).ok, false);

  // BR-09 Auditor default Export (P)
  assert.strictEqual(BOP.transactions.exportOperationalReport('SALES', { actorRoleId: 'BR-09' }).ok, true);

  // Publish (BR-01) & Maintain Defs (BR-02) with formula-fork block (RIV-009)
  assert.strictEqual(BOP.transactions.publishOrgDashboard({ actorRoleId: 'BR-01' }).ok, true);
  assert.strictEqual(BOP.transactions.publishOrgDashboard({ actorRoleId: 'BR-02' }).ok, false);
  assert.strictEqual(BOP.transactions.maintainReportDefinition({ actorRoleId: 'BR-02' }).ok, true);
  assert.strictEqual(BOP.transactions.maintainReportDefinition({ actorRoleId: 'BR-02', customPnlFormula: true }).ok, false);

  // Read-only source mutation block (RIV-007)
  assert.strictEqual(BOP.transactions.blockCm14SourceMutation().ok, false);
});

console.log('All 4 CM-14 Reporting & Insights tests passed!');
