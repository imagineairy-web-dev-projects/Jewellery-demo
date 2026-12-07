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

// 1. Scenario E & PL-029: Period membership, tax exclusion, Net Sales / GP / OP formulas
runTest('1. Scenario E Store-wise & Consolidated P&L with PL-029 period membership & tax exclusion (AC 2, 3, 15, 16)', () => {
  // Record two sales on 2026-12-10 at two stores + store & HO expenses on 2026-12-10
  const s1 = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    date: '2026-12-10',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    discountAmount: 100,
    paymentMode: 'Cash',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(s1.ok, true, s1.error);

  const s2 = BOP.transactions.completeSale({
    locationId: 'LOC-ST-02',
    date: '2026-12-10',
    items: [{ sku: 'ER-1006', qty: 2, unitPrice: 650 }],
    paymentMode: 'UPI',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(s2.ok, true, s2.error);

  const e1 = BOP.transactions.recordExpense({
    locationId: 'LOC-ST-01',
    category: 'Packaging',
    amount: 200,
    date: '2026-12-10',
    paymentStatus: 'Paid',
    mode: 'Cash',
    paymentDate: '2026-12-10',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(e1.ok, true, e1.error);

  const hoExp = BOP.transactions.recordExpense({
    locationId: 'HEAD_OFFICE',
    category: 'Marketing',
    amount: 500,
    date: '2026-12-10',
    paymentStatus: 'Unpaid',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(hoExp.ok, true, hoExp.error);

  const pnl1 = BOP.transactions.assembleStorePnL('LOC-ST-01', {
    fromDate: '2026-12-10',
    toDate: '2026-12-10',
    requirePeriod: true,
    actorRoleId: 'BR-01'
  });
  assert.strictEqual(pnl1.ok, true, pnl1.error);
  assert.strictEqual(pnl1.data.grossSales, 1490);
  assert.strictEqual(pnl1.data.discounts, 100);
  assert.strictEqual(pnl1.data.netSales, 1390, 'Net Sales excludes tax collected');
  assert.ok(pnl1.data.taxCollected > 0);
  assert.strictEqual(pnl1.data.grossProfit, BOP.calculations.round2(1390 - pnl1.data.cogs));
  assert.strictEqual(pnl1.data.storeExpenses, 200);
  assert.strictEqual(pnl1.data.operatingProfit, BOP.calculations.round2(pnl1.data.grossProfit - 200));

  const cons = BOP.transactions.assembleConsolidatedPnL({
    fromDate: '2026-12-10',
    toDate: '2026-12-10',
    requirePeriod: true,
    actorRoleId: 'BR-01'
  });
  assert.strictEqual(cons.ok, true, cons.error);
  assert.strictEqual(cons.data.totals.netSales, BOP.calculations.round2(1390 + 1300));
  assert.strictEqual(cons.data.totals.headOfficeExpenses, 500);
  assert.strictEqual(
    cons.data.totals.operatingProfit,
    BOP.calculations.round2(cons.data.totals.grossProfit - 200 - 500)
  );
});

// 2. PL-006 & PL-030: Return Available reverses COGS; Hold/Damaged does not; Cash refund != second cut
runTest('2. Sales Return Available reverses COGS; Damaged does not; cash refund does not cut revenue again (AC 4, 5)', () => {
  const sale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    date: '2026-12-12',
    items: [{ sku: 'NK-1001', qty: 2, unitPrice: 1490 }],
    paymentMode: 'Cash',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(sale.ok, true);
  const unitCogs = BOP.calculations.round2(sale.data.cogsTotal / 2);

  // Return 1 unit as Available -> COGS reverses by 1 * unitCogs
  const retAvail = BOP.transactions.processSalesReturn({
    invoiceNumber: sale.data.invoiceNumber,
    date: '2026-12-12',
    items: [{ sku: 'NK-1001', qty: 1 }],
    reason: 'Changed mind',
    condition: 'Available',
    refundMode: 'Cash',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(retAvail.ok, true, retAvail.error);

  const pnlAfterAvail = BOP.transactions.assembleStorePnL('LOC-ST-01', {
    fromDate: '2026-12-12',
    toDate: '2026-12-12',
    actorRoleId: 'BR-01'
  }).data;
  assert.strictEqual(pnlAfterAvail.netSales, 1490, 'Net Sales reduced once by return (not by refund)');
  assert.strictEqual(pnlAfterAvail.cogs, unitCogs, 'Available restock reverses COGS for returned unit');

  // Return 2nd unit as Damaged -> Net Sales drops to 0, COGS stays at unitCogs (PL-030)
  const retDmg = BOP.transactions.processSalesReturn({
    invoiceNumber: sale.data.invoiceNumber,
    date: '2026-12-12',
    items: [{ sku: 'NK-1001', qty: 1 }],
    reason: 'Broken clasp',
    condition: 'Damaged',
    refundMode: 'Cash',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(retDmg.ok, true, retDmg.error);

  const pnlAfterDmg = BOP.transactions.assembleStorePnL('LOC-ST-01', {
    fromDate: '2026-12-12',
    toDate: '2026-12-12',
    actorRoleId: 'BR-01'
  }).data;
  assert.strictEqual(pnlAfterDmg.netSales, 0);
  assert.strictEqual(pnlAfterDmg.cogs, unitCogs, 'Damaged return must NOT restore sellable COGS (PL-030)');
});

// 3. Unpaid->Paid does not double expense; no silent HO allocation; Warehouse excluded; Transfers excluded
runTest('3. Unpaid->Paid expense single recognition, no silent HO allocation (PLV-006), WH excluded (PL-032), & transfers excluded (AC 6-8)', () => {
  const exp = BOP.transactions.recordExpense({
    locationId: 'LOC-ST-01',
    category: 'Utilities',
    amount: 600,
    date: '2026-12-15',
    paymentStatus: 'Unpaid',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(exp.ok, true);

  const pnlUnpaid = BOP.transactions.assembleStorePnL('LOC-ST-01', {
    fromDate: '2026-12-15',
    toDate: '2026-12-15',
    actorRoleId: 'BR-01'
  }).data;
  assert.strictEqual(pnlUnpaid.storeExpenses, 600);

  // Mark Paid on a different date -> P&L expense must remain 600 (recognised once on expense date)
  const paid = BOP.transactions.markExpensePaid(exp.data.id, {
    mode: 'UPI',
    paymentDate: '2026-12-20',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(paid.ok, true);

  const pnlPaid = BOP.transactions.assembleStorePnL('LOC-ST-01', {
    fromDate: '2026-12-15',
    toDate: '2026-12-15',
    actorRoleId: 'BR-01'
  }).data;
  assert.strictEqual(pnlPaid.storeExpenses, 600, 'Unpaid->Paid must NOT double expense in CM-13');

  // Silent HO allocation rejected (PLV-006)
  const hoAllocAttempt = BOP.transactions.assembleStorePnL('LOC-ST-01', {
    allocateHoExpenses: true,
    actorRoleId: 'BR-01'
  });
  assert.strictEqual(hoAllocAttempt.ok, false);

  // Warehouse rejected as retail-store P&L peer (PL-032)
  const whAttempt = BOP.transactions.assembleStorePnL('LOC-WH-01', { actorRoleId: 'BR-01' });
  assert.strictEqual(whAttempt.ok, false);

  // Stock transfer does not inflate Gross Sales
  const beforeGross = BOP.transactions.assembleConsolidatedPnL({ actorRoleId: 'BR-01' }).data.totals.grossSales;
  const trf = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1 }],
    actorRoleId: 'BR-05'
  });
  assert.strictEqual(trf.ok, true);
  assert.strictEqual(BOP.transactions.dispatchStockTransfer(trf.data.id, 'BR-05').ok, true);
  const afterGross = BOP.transactions.assembleConsolidatedPnL({ actorRoleId: 'BR-01' }).data.totals.grossSales;
  assert.strictEqual(afterGross, beforeGross);
});

// 4. Cost-basis inventory context (PL-019 / PL-031) & Read-only guard (PLV-007)
runTest('4. Inventory context uses cost basis (PL-019) & CM-13 rejects source mutations (PLV-007) (AC 9, 10)', () => {
  const invCtx = BOP.transactions.getStoreInventoryContext({ actorRoleId: 'BR-05', toDate: '2026-12-05' });
  assert.strictEqual(invCtx.ok, true, invCtx.error);
  const st1 = invCtx.data.find(r => r.locationId === 'LOC-ST-01');
  assert.ok(st1 && st1.inventoryValueCostBasis > 0);
  assert.ok(st1.snapshotLabel.includes('Cost Basis'));

  assert.strictEqual(BOP.transactions.blockCm13SourceMutation().ok, false);
});

// 5. CJ-C3 Scoped Permissions & Auditor Export (AC 11)
runTest('5. CJ-C3 permissions: BR-04 scoped, BR-05/06/07 limited, BR-09 export allowed (AC 11)', () => {
  // BR-04 Store Manager (LOC-ST-01) allowed for LOC-ST-01, blocked for LOC-ST-02 & Consolidated
  assert.strictEqual(BOP.transactions.assembleStorePnL('LOC-ST-01', { actorRoleId: 'BR-04', assignedStoreId: 'LOC-ST-01' }).ok, true);
  assert.strictEqual(BOP.transactions.assembleStorePnL('LOC-ST-02', { actorRoleId: 'BR-04', assignedStoreId: 'LOC-ST-01' }).ok, false);
  assert.strictEqual(BOP.transactions.assembleConsolidatedPnL({ actorRoleId: 'BR-04', assignedStoreId: 'LOC-ST-01' }).ok, false);

  // BR-05 blocked from Store P&L, allowed for Store Inventory
  assert.strictEqual(BOP.transactions.assembleStorePnL('LOC-ST-01', { actorRoleId: 'BR-05' }).ok, false);
  assert.strictEqual(BOP.transactions.getStoreInventoryContext({ actorRoleId: 'BR-05' }).ok, true);

  // BR-06 blocked from Store P&L, allowed for Multi-Store Overview
  assert.strictEqual(BOP.transactions.assembleStorePnL('LOC-ST-01', { actorRoleId: 'BR-06' }).ok, false);
  assert.strictEqual(BOP.transactions.assembleStoreComparison({ actorRoleId: 'BR-06', surface: 'MULTI_STORE_OVERVIEW' }).ok, true);

  // BR-07 blocked from Store P&L, allowed for Store Sales & Tx History
  assert.strictEqual(BOP.transactions.assembleStorePnL('LOC-ST-01', { actorRoleId: 'BR-07' }).ok, false);
  assert.strictEqual(BOP.transactions.getStoreTransactionHistory('LOC-ST-01', { actorRoleId: 'BR-07' }).ok, true);

  // BR-09 Auditor allowed Consolidated P&L & Export
  assert.strictEqual(BOP.transactions.exportPerformanceReport({ actorRoleId: 'BR-09' }).ok, true);
});

console.log('All 5 CM-13 Store Performance & P&L tests passed!');
