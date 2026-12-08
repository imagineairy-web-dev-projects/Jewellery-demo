/**
 * Final demo audit — programmatic Product→…→IAS chain.
 * Run: node tests/_final-audit-chain.js
 * Temporary inspection harness (not part of permanent suite).
 */
'use strict';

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
require('../js/core/accounting.js');

const BOP = globalThis.BOP;
const findings = [];

function ok(name, cond, detail) {
  if (cond) {
    console.log('PASS:', name);
  } else {
    console.log('FAIL:', name, detail || '');
    findings.push({ name, detail: detail || '' });
  }
}

function userByRole(roleCode) {
  return (BOP.getState().users || []).find((u) => u.roleCode === roleCode);
}

BOP.resetDemoData();
let state = BOP.getState();

ok('Seed IAS journals empty (honest pre-cutover)', ((state.accounting && state.accounting.journals) || []).length === 0);
ok('Seed IAS events empty', ((state.accounting && state.accounting.events) || []).length === 0);

const bs0 = BOP.accounting.getManagementBalanceSheet(state);
ok('Management BS unreliable until OB', bs0 && bs0.isReliable === false, JSON.stringify({
  isReliable: bs0 && bs0.isReliable,
  warning: bs0 && (bs0.reliabilityWarning || bs0.warning)
}));

const recon0 = BOP.accounting.getOpsVsAccountingReconciliation(state);
ok('Ops vs IAS recon available with notes/disclosure', !!(recon0 && (recon0.notes || recon0.rows || recon0.variances)), Object.keys(recon0 || {}).join(','));

const manager = userByRole('BR-04') || userByRole('BR-01');
const sales = userByRole('BR-07') || manager;
const approver = userByRole('BR-01') || userByRole('BR-02') || userByRole('BR-03');
const viewer = userByRole('BR-03');

BOP.setActiveContext({ activeUserId: manager.id, activeLocationId: 'LOC-WH-01' });

const sku = 'AUD-NK-' + Date.now().toString().slice(-6);
const prod = BOP.transactions.createProduct({
  name: 'Audit Test Necklace',
  sku,
  categoryId: 'CAT-01',
  category: 'Necklaces',
  sellingPrice: 900,
  status: 'Active'
});
ok('Create product', prod.ok, prod.error || prod.message);
if (!prod.ok) {
  console.log('\n=== FINDINGS (' + findings.length + ') ===');
  findings.forEach((f) => console.log('-', f.name, f.detail));
  process.exit(1);
}
const productId = prod.data.id;
const productName = prod.data.name;

const po = BOP.transactions.createPurchaseOrder({
  supplierId: 'SUP-001',
  locationId: 'LOC-WH-01',
  items: [{ productId, sku, name: productName, qty: 20, unitCost: 400 }]
});
ok('Create PO', po.ok, po.error || po.message);
console.log('  PO status:', po.ok ? po.data.status : null);

if (po.ok && po.data.status === 'Draft' && typeof BOP.transactions.submitPurchaseOrder === 'function') {
  const sub = BOP.transactions.submitPurchaseOrder(po.data.id);
  console.log('  Submit PO:', sub.ok, sub.error || (sub.data && sub.data.status));
}
if (po.ok && BOP.getState().purchaseOrders.find(p => p.id === po.data.id).status === 'Pending Approval') {
  BOP.setActiveContext({ activeUserId: approver.id });
  const appr = BOP.transactions.approvePurchaseOrder(po.data.id);
  ok('Approve PO', appr.ok, appr.error || appr.message || (appr.data && appr.data.status));
  BOP.setActiveContext({ activeUserId: manager.id });
} else {
  ok('PO Open (auto or approved)', po.ok && BOP.getState().purchaseOrders.find(p => p.id === po.data.id).status === 'Open');
}

const whBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku, locationId: 'LOC-WH-01' }).available;
const grnDraft = BOP.transactions.saveDraftGRN({
  supplierId: 'SUP-001',
  locationId: 'LOC-WH-01',
  poId: po.data.id,
  invoiceNo: 'AUD-INV-1',
  additionalCosts: 200,
  items: [{
    productId,
    sku,
    name: productName,
    qty: 20,
    unitCost: 400,
    acceptedQty: 20,
    damagedQty: 0,
    holdQty: 0
  }]
});
ok('Save Draft GRN', grnDraft.ok, grnDraft.error || grnDraft.message);
const grnComp = BOP.transactions.completeGRN(grnDraft.data.id);
ok('Complete GRN', grnComp.ok, grnComp.error || grnComp.message);
const whAfter = BOP.calculations.getStockSummary(BOP.getState(), { sku, locationId: 'LOC-WH-01' }).available;
ok('WH stock +20 after GRN', whAfter === whBefore + 20, `before=${whBefore} after=${whAfter}`);

const rev = BOP.transactions.reverseGRN(grnDraft.data.id);
ok('reverseGRN rejected as Scope B', rev.ok === false, rev.error || rev.message);

const orgBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku }).totalOrg;
const trf = BOP.transactions.createStockTransfer({
  fromLocationId: 'LOC-WH-01',
  toLocationId: 'LOC-ST-01',
  items: [{ sku, qty: 5 }]
});
ok('Create transfer', trf.ok, trf.error || trf.message);
const disp = BOP.transactions.dispatchStockTransfer(trf.data.id);
ok('Dispatch transfer', disp.ok, disp.error || disp.message);
const recv = BOP.transactions.receiveStockTransfer(trf.data.id, { items: [{ sku, acceptedQty: 5 }] });
ok('Receive transfer', recv.ok, recv.error || recv.message);
const orgAfter = BOP.calculations.getStockSummary(BOP.getState(), { sku }).totalOrg;
ok('Org stock conserved on transfer', orgAfter === orgBefore, `before=${orgBefore} after=${orgAfter}`);
ok('Store received 5', BOP.calculations.getStockSummary(BOP.getState(), { sku, locationId: 'LOC-ST-01' }).available === 5);

BOP.setActiveContext({ activeUserId: sales.id, activeLocationId: 'LOC-ST-01' });
const sale = BOP.transactions.completeSale({
  locationId: 'LOC-ST-01',
  discountAmount: 50,
  taxRate: 3,
  items: [{ productId, sku, name: productName, qty: 2, unitPrice: 900 }],
  bankCashAccountId: 'BCA-CASH-MAIN',
  payments: [{ mode: 'UPI', amount: 1802.5 }]
});
ok('Complete sale', sale.ok, sale.error || sale.message);
ok('Store stock -2 after sale', BOP.calculations.getStockSummary(BOP.getState(), { sku, locationId: 'LOC-ST-01' }).available === 3);

state = BOP.getState();
const journals = (state.accounting && state.accounting.journals) || [];
ok('IAS journals posted after sale', journals.length >= 1, 'count=' + journals.length);
const tb = BOP.accounting.getTrialBalance();
ok('Trial Balance balanced after sale', tb && tb.isBalanced === true, JSON.stringify({
  debit: tb && tb.totalDebit,
  credit: tb && tb.totalCredit,
  diff: tb && tb.difference
}));

if (viewer) {
  BOP.setActiveContext({ activeUserId: viewer.id, activeLocationId: 'LOC-ST-01' });
  const blocked = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    discountAmount: 0,
    taxRate: 3,
    items: [{ productId, sku, name: productName, qty: 1, unitPrice: 900 }],
    payments: [{ mode: 'Cash', amount: 927 }]
  });
  ok('BR-03 blocked from sale finalise', blocked.ok === false, blocked.error || blocked.message);
}

BOP.setActiveContext({ activeUserId: sales.id, activeLocationId: 'LOC-ST-01' });
if (sale.ok) {
  const ret = BOP.transactions.initiateSalesReturn({
    saleId: sale.data.id,
    locationId: 'LOC-ST-01',
    items: [{ sku, qty: 1, condition: 'Available' }],
    refundMode: 'Cash'
  });
  let retDone = ret;
  if (ret.ok && ret.data && ret.data.status === 'Draft' && typeof BOP.transactions.completeSalesReturn === 'function') {
    retDone = BOP.transactions.completeSalesReturn(ret.data.id, {
      reason: 'Audit size mismatch',
      condition: 'Available',
      refundMode: 'Cash',
      refundBankCashAccountId: 'BCA-CASH-MAIN',
      actorRoleId: sales.roleCode,
      actorUserId: sales.id,
      approverRoleId: manager.roleCode,
      approverUserId: manager.id
    });
  }
  ok('Sales return completes', retDone.ok, retDone.error || retDone.message);
  if (retDone.ok) {
    const refundAmount = retDone.data.netReturnAmount ?? retDone.data.refundAmount ?? retDone.data.totalRefund
      ?? (retDone.data.totals && retDone.data.totals.grandTotal);
    console.log('  Refund amount:', refundAmount, 'taxRefund:', retDone.data.taxRefundAmount);
    // Net return ≈ 875; with tax ≈ 901.25 grand refund
    const net = Number(retDone.data.netReturnAmount);
    const tax = Number(retDone.data.taxRefundAmount || 0);
    const grand = refundAmount != null ? Number(refundAmount) : BOP.calculations.round2(net + tax);
    ok('Return refund prorates invoice discount (net≈875)', Math.abs(net - 875) < 0.02, 'net=' + net);
    ok('Return grand ≈ 901.25', Math.abs(grand - 901.25) < 0.02 || Math.abs(BOP.calculations.round2(net + tax) - 901.25) < 0.02,
      'grand=' + grand + ' net+tax=' + BOP.calculations.round2(net + tax));
  }
  ok('Store stock +1 after Available return', BOP.calculations.getStockSummary(BOP.getState(), { sku, locationId: 'LOC-ST-01' }).available === 4);
}

BOP.setActiveContext({ activeUserId: manager.id });
const exp = BOP.transactions.recordExpense({
  locationId: 'LOC-ST-01',
  category: 'Utilities',
  amount: 100,
  date: '2026-12-08',
  paymentStatus: 'Paid',
  mode: 'Cash',
  bankCashAccountId: 'BCA-CASH-MAIN',
  paymentDate: '2026-12-08',
  description: 'Audit utility',
  actorRoleId: manager.roleCode
});
ok('Record paid expense', exp.ok, exp.error || exp.message);

state = BOP.getState();
const tb2 = BOP.accounting.getTrialBalance();
ok('TB balanced after expense', tb2 && tb2.isBalanced === true, JSON.stringify({
  debit: tb2 && tb2.totalDebit,
  credit: tb2 && tb2.totalCredit
}));

const pnl = BOP.calculations.calculateStoreProfitability(state, 'LOC-ST-01', {});
ok('Store P&L assembles', !!pnl && typeof pnl.netSales === 'number', JSON.stringify(pnl && {
  netSales: pnl.netSales,
  cogs: pnl.cogs,
  grossProfit: pnl.grossProfit
}));

const iasPnl = BOP.accounting.getAccountingPnL();
ok('IAS P&L assembles', !!iasPnl);

const periods = (state.accounting && state.accounting.periods) || [];
ok('Accounting periods present', Array.isArray(periods) ? periods.length > 0 : !!periods);

// Permission matrix spot-check: BR-07 cannot post manual journal
if (sales && sales.roleCode === 'BR-07') {
  BOP.setActiveContext({ activeUserId: sales.id });
  const mj = BOP.accounting.createManualJournal({
    lines: [
      { accountCode: '6000', debit: 10, credit: 0 },
      { accountCode: '1000', debit: 0, credit: 10 }
    ],
    narration: 'Should fail',
    postNow: true
  }, { actorUserId: sales.id, actorRoleId: 'BR-07' });
  ok('BR-07 cannot create manual IAS journal', mj && mj.ok === false, mj && (mj.error || mj.message));
}

console.log('\n=== FINDINGS (' + findings.length + ') ===');
findings.forEach((f) => console.log('-', f.name, f.detail));
process.exitCode = findings.length ? 1 : 0;
