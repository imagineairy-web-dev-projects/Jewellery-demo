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
require('../js/core/accounting.js');
require('../js/core/transactions.js');

let passed = 0;
function runTest(name, fn) {
  BOP.resetDemoData();
  fn();
  passed += 1;
  console.log(`  PASS: ${name}`);
}

console.log('Running BOP IAS (Integrated Accounting Subsystem) Tests...');

// 1. IAS-AC-01 & IAS-AC-07: Unbalanced journal rejected; Draft excluded from TB
runTest('1. Unbalanced journal rejected; Draft excluded from TB; balanced manual journal posts (IAS-AC-01, IAS-AC-07)', () => {
  const unbal = BOP.accounting.createManualJournal({
    narration: 'Unbalanced test',
    postNow: true,
    lines: [
      { accountCode: '6000', debit: 500, credit: 0 },
      { accountCode: '2500', debit: 0, credit: 400 }
    ]
  }, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(unbal.ok, false);
  assert(/Unbalanced/i.test(unbal.error));

  const draftRes = BOP.accounting.createManualJournal({
    narration: 'Draft accrual',
    postNow: false,
    lines: [
      { accountCode: '6000', debit: 1200, credit: 0 },
      { accountCode: '2500', debit: 0, credit: 1200 }
    ]
  }, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(draftRes.ok, true);
  assert.strictEqual(draftRes.journal.status, 'Draft');

  let tb = BOP.accounting.getTrialBalance();
  assert.strictEqual(tb.postedJournalCount, 0);

  const postRes = BOP.accounting.createManualJournal({
    narration: 'Posted accrual',
    postNow: true,
    lines: [
      { accountCode: '6000', debit: 1200, credit: 0 },
      { accountCode: '2500', debit: 0, credit: 1200 }
    ]
  }, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(postRes.ok, true);
  assert.strictEqual(postRes.journal.status, 'Posted');

  tb = BOP.accounting.getTrialBalance();
  assert.strictEqual(tb.postedJournalCount, 1);
  assert.strictEqual(tb.isBalanced, true);
  assert.strictEqual(tb.totalDebit, 1200);
});

// 2. IAS-AC-02: Reversal creates linked reversing journal & marks original Reversed
runTest('2. Posted journal cannot be edited; Reverse creates linked reversing journal (IAS-AC-02)', () => {
  const res = BOP.accounting.createManualJournal({
    narration: 'Rent accrual',
    postNow: true,
    lines: [
      { accountCode: '6010', debit: 3000, credit: 0 },
      { accountCode: '2500', debit: 0, credit: 3000 }
    ]
  }, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(res.ok, true);

  const rev = BOP.accounting.reverseJournal(res.journal.id, 'Incorrect amount', { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(rev.ok, true);
  assert.strictEqual(rev.reversingJournal.reversesJournalId, res.journal.id);

  const state = BOP.getState();
  const orig = state.accounting.journals.find(j => j.id === res.journal.id);
  assert.strictEqual(orig.status, 'Reversed');
  assert.strictEqual(orig.reversedById, rev.reversingJournal.id);

  // D-02: Trial Balance must include original + reversing so net balance on 6010 & 2500 is 0
  const tbAfterRev = BOP.accounting.getTrialBalance();
  assert.strictEqual(tbAfterRev.isBalanced, true);
  const row6010 = tbAfterRev.rows.find(r => r.accountCode === '6010');
  const row2500 = tbAfterRev.rows.find(r => r.accountCode === '2500');
  assert.ok(row6010 && row2500);
  assert.strictEqual(row6010.netBalance, 0, '6010 net balance must be 0 after reversal');
  assert.strictEqual(row2500.netBalance, 0, '2500 net balance must be 0 after reversal');

  // Cannot reverse twice
  const rev2 = BOP.accounting.reverseJournal(res.journal.id, 'Second try', { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(rev2.ok, false);
});

// 3. IAS-AC-03: Idempotency key prevents duplicate Posted set
runTest('3. Same idempotency key cannot create a second Posted set (IAS-AC-03)', () => {
  const evt = {
    sourceModule: 'CM-05',
    sourceDocumentId: 'GRN-IDEMP-01',
    eventType: 'GRN-COMPLETE',
    accountingDate: '2026-12-05',
    storeOrHo: 'LOC-WH-01',
    payload: { supplierId: 'SUP-001', totalValue: 5000 }
  };
  const r1 = BOP.accounting.emitAccountingEvent(evt);
  assert.strictEqual(r1.ok, true);
  assert.strictEqual(r1.status, 'Posted');

  const r2 = BOP.accounting.emitAccountingEvent(evt);
  assert.strictEqual(r2.ok, true);
  assert.strictEqual(r2.idempotent, true);
  assert.strictEqual(r2.journalId, r1.journalId);

  const state = BOP.getState();
  assert.strictEqual(state.accounting.journals.length, 1);
});

// 4. IAS-AC-04 & IAS-AC-06a: Finalise full-tender sale -> Sales + COGS; embedded RCPT skipped
runTest('4. Finalise full-tender sale posts Sales + COGS; embedded RCPT skipped (IAS-AC-04, IAS-AC-06a)', () => {
  const saleRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1500 }],
    paymentBreakdown: [{ mode: 'Cash', amount: 1545, bankCashAccountId: 'BCA-CASH-MAIN' }]
  });
  assert.strictEqual(saleRes.ok, true);

  const state = BOP.getState();
  const saleJrn = state.accounting.journals.find(j => j.sourceDocumentId === saleRes.data.id && j.eventType === 'SALE-FINAL');
  assert.ok(saleJrn, 'SALE-FINAL journal should exist');
  assert.strictEqual(saleJrn.status, 'Posted');
  assert.strictEqual(saleJrn.totalDebit, saleJrn.totalCredit);

  // Embedded tender RCPT must be skipped (SR-03)
  const rcptSkip = BOP.accounting.emitAccountingEvent({
    sourceModule: 'CM-12',
    sourceDocumentId: 'PAY-EMB-01',
    eventType: 'RCPT',
    accountingDate: saleRes.data.date,
    storeOrHo: 'LOC-ST-01',
    payload: { customerId: 'CUS-002', amount: 1545, mode: 'Cash', embeddedInSaleId: saleRes.data.id }
  });
  assert.strictEqual(rcptSkip.ok, true);
  assert.strictEqual(rcptSkip.status, 'Skipped');
});

// 5. IAS-AC-06b: Partial sale -> AR; subsequent receipt Dr Cash/Bank Cr AR only
runTest('5. Partial sale posts AR; subsequent standalone receipt clears AR only (IAS-AC-06b)', () => {
  const saleRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentBreakdown: [{ mode: 'Cash', amount: 1000, bankCashAccountId: 'BCA-CASH-MAIN' }]
  });
  assert.strictEqual(saleRes.ok, true);
  assert.ok(saleRes.data.balanceDue > 0);

  const rcptRes = BOP.transactions.recordCustomerReceipt({
    customerId: 'CUS-002',
    referenceNumber: saleRes.data.invoiceNumber,
    amount: saleRes.data.balanceDue,
    mode: 'UPI',
    bankCashAccountId: 'BCA-BANK-HDFC',
    locationId: 'LOC-ST-01',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(rcptRes.ok, true);

  const state = BOP.getState();
  const rcptJrn = state.accounting.journals.find(j => j.sourceDocumentId === rcptRes.data.id && j.eventType === 'RCPT');
  assert.ok(rcptJrn);
  const crAccounts = rcptJrn.lines.filter(l => l.credit > 0).map(l => l.accountCode);
  assert.deepStrictEqual(crAccounts, ['1100']); // Never second Sales/Tax
});

// 6. IAS-AC-05: Complete GRN (DEC-NEW-10 Assumed A: Dr Inventory Cr AP) + Supplier Payment
runTest('6. Complete GRN posts Dr Inventory Cr AP (Assumed A); Supplier Payment reduces AP (IAS-AC-05)', () => {
  const grnRaw = BOP.transactions.completeGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-WH-01',
    date: '2026-12-06',
    items: [{ sku: 'NK-1001', qty: 2, acceptedQty: 2, damagedQty: 0, holdQty: 0, unitCost: 500 }]
  }, 'BR-05');
  assert.strictEqual(grnRaw.ok, true);
  const grnRes = BOP.transactions.approveGRN(grnRaw.data.id, 'BR-03');
  assert.strictEqual(grnRes.ok, true);

  const supPay = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-001',
    amount: 400,
    mode: 'Bank Transfer',
    bankCashAccountId: 'BCA-BANK-HDFC',
    date: '2026-12-06',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(supPay.ok, true);

  const apOut = BOP.accounting.getPartyOutstanding('Supplier').find(p => p.partyId === 'SUP-001');
  assert.ok(apOut);
  assert.strictEqual(apOut.balance, 600);
});

// 7. IAS-AC-06c: Expense Unpaid -> Paid clears accrual without second expense
runTest('7. Expense Unpaid then Paid recognises expense once and clears accrual (IAS-AC-06c)', () => {
  const expRes = BOP.transactions.recordExpense({
    locationId: 'LOC-ST-01',
    category: 'Rent',
    amount: 4000,
    paymentStatus: 'Unpaid',
    date: '2026-12-05',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(expRes.ok, true);

  const paidRes = BOP.transactions.markExpensePaid(expRes.data.id, {
    mode: 'Bank Transfer',
    bankCashAccountId: 'BCA-BANK-HDFC',
    paymentDate: '2026-12-06',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(paidRes.ok, true);

  const pnl = BOP.accounting.getAccountingPnL();
  assert.strictEqual(pnl.storeOperatingExpenses, 4000); // Not 8000!

  const tb = BOP.accounting.getTrialBalance();
  const accrualRow = tb.rows.find(r => r.accountCode === '2500');
  assert.strictEqual(accrualRow.netBalance, 0);
});

// 8. IAS-AC-06d, IAS-AC-14, IAS-AC-16: Return Available vs Damaged
runTest('8. Return Available reverses COGS; Damaged does not reverse Available COGS; refund no second revenue cut (IAS-AC-06d, 14, 16)', () => {
  const saleRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 2, unitPrice: 1000 }],
    paymentBreakdown: [{ mode: 'Cash', amount: 2060, bankCashAccountId: 'BCA-CASH-MAIN' }]
  });
  assert.strictEqual(saleRes.ok, true);

  const retAvail = BOP.transactions.processSalesReturn({
    saleId: saleRes.data.id,
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1 }],
    condition: 'Available',
    reason: 'Size issue',
    refundMode: 'Cash',
    refundBankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(retAvail.ok, true, retAvail.error);

  const retDmg = BOP.transactions.processSalesReturn({
    saleId: saleRes.data.id,
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1 }],
    condition: 'Damaged',
    reason: 'Broken clasp',
    refundMode: 'Cash',
    refundBankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(retDmg.ok, true, retDmg.error);

  const state = BOP.getState();
  const jAvail = state.accounting.journals.find(j => j.sourceDocumentId === retAvail.data.id && j.eventType === 'RETURN-COMPLETE');
  const jDmg = state.accounting.journals.find(j => j.sourceDocumentId === retDmg.data.id && j.eventType === 'RETURN-COMPLETE');
  assert.ok(jAvail.lines.some(l => l.accountCode === '5000' && l.credit > 0), 'Available return must reverse COGS');
  assert.ok(!jDmg.lines.some(l => l.accountCode === '5000'), 'Damaged return must NOT reverse Available COGS (IAS-AC-16)');
});

// 9. IAS-AC-06e: Manual journal rejects free Inventory & requires Party on AR/AP
runTest('9. Manual journal rejects Inventory lines and AR/AP without party (IAS-AC-06e)', () => {
  const invTry = BOP.accounting.createManualJournal({
    narration: 'Free inventory try',
    postNow: true,
    lines: [
      { accountCode: '1200', debit: 1000, credit: 0 },
      { accountCode: '3000', debit: 0, credit: 1000 }
    ]
  }, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(invTry.ok, false);
  assert(/Inventory/i.test(invTry.error));

  const arNoParty = BOP.accounting.createManualJournal({
    narration: 'AR without party',
    postNow: true,
    lines: [
      { accountCode: '1100', debit: 500, credit: 0 },
      { accountCode: '4000', debit: 0, credit: 500 }
    ]
  }, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(arNoParty.ok, false);
  assert(/partyId/i.test(arNoParty.error));
});

// 10. IAS-AC-06f: Failed event visible & retry idempotent
runTest('10. Failed auto event is visible in queue; retry is idempotent (IAS-AC-06f)', () => {
  const lockRes = BOP.accounting.setPeriodLock('PRD-2026-12', true, { actorRoleId: 'BR-01', actorUserId: 'USR-001' });
  assert.strictEqual(lockRes.ok, true);

  const expRes = BOP.transactions.recordExpense({
    locationId: 'HEAD_OFFICE',
    category: 'Audit',
    amount: 2000,
    paymentStatus: 'Unpaid',
    date: '2026-12-06',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(expRes.ok, true);

  let sum = BOP.accounting.getAccountingSummary();
  assert.strictEqual(sum.failedEvents, 1);

  const unlockRes = BOP.accounting.setPeriodLock('PRD-2026-12', false, { actorRoleId: 'BR-01', actorUserId: 'USR-001' });
  assert.strictEqual(unlockRes.ok, true);

  const evt = BOP.getState().accounting.events[0];
  const retry1 = BOP.accounting.retryFailedEvent(evt.id, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(retry1.ok, true);
  assert.strictEqual(retry1.status, 'Posted');

  const retry2 = BOP.accounting.retryFailedEvent(evt.id, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(retry2.ok, true);
  assert.strictEqual(retry2.idempotent, true);
});

// 11. IAS-AC-08 & IAS-AC-09: Reconciliation artefact & Management BS reliability gate
runTest('11. Ops vs Accounting reconciliation produced; Management BS unreliable until OB complete (IAS-AC-08, IAS-AC-09)', () => {
  let bs = BOP.accounting.getManagementBalanceSheet();
  assert.strictEqual(bs.isReliable, false);
  assert.ok(/UNRELIABLE/i.test(bs.reliabilityWarning));

  const obPost = BOP.accounting.createOpeningBalanceJournal({
    accountingDate: '2026-12-01',
    lines: [
      { accountCode: '1000', debit: 50000, credit: 0 },
      { accountCode: '3900', debit: 0, credit: 50000 }
    ]
  }, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(obPost.ok, true);

  const obDone = BOP.accounting.updateOpeningBalanceCutover({
    cashBank: true, ar: true, ap: true, inventory: true, equity: true
  }, true, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(obDone.ok, true);

  bs = BOP.accounting.getManagementBalanceSheet();
  assert.strictEqual(bs.isReliable, true);
  assert.strictEqual(bs.isBalanced, true);

  const rec = BOP.accounting.getOpsVsAccountingReconciliation();
  assert.ok(rec.opsPnL && rec.accountingPnL && rec.variances && rec.subLedgerTieOut);

  // D-01: Ops P&L in reconciliation must match CM-13 calculateConsolidatedProfitability().totals
  const cm13 = BOP.calculations.calculateConsolidatedProfitability(BOP.getState());
  assert.ok(cm13.totals.netSales > 0, 'Seeded ops netSales should be > 0');
  assert.strictEqual(rec.opsPnL.netSales, cm13.totals.netSales);
  assert.strictEqual(rec.opsPnL.cogs, cm13.totals.cogs);
  assert.strictEqual(rec.opsPnL.operatingProfit, cm13.totals.operatingProfit);

  // D-04: Ops AP in reconciliation must match CM-12 getSupplierPayables() (reflecting payments)
  const supPayBefore = BOP.transactions.getSupplierPayables().reduce((s, r) => s + (r.outstanding || 0), 0);
  assert.strictEqual(rec.subLedgerTieOut.opsAp, supPayBefore);
  BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-001',
    amount: 500,
    mode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    date: '2026-12-06',
    actorRoleId: 'BR-08'
  });
  const recAfterPay = BOP.accounting.getOpsVsAccountingReconciliation();
  assert.strictEqual(recAfterPay.subLedgerTieOut.opsAp, BOP.calculations.round2(supPayBefore - 500));
});

// 12. IAS-AC-12 & IAS-AC-13: Export simulate & Transfers no P&L
runTest('12. Export simulate records batch status without modifying Posted IAS; Transfers post no P&L (IAS-AC-12, IAS-AC-13)', () => {
  const trfRes = BOP.transactions.createStockTransfer({
    fromLocationId: 'LOC-WH-01',
    toLocationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1 }]
  }, 'BR-05');
  assert.strictEqual(trfRes.ok, true);
  const dispRes = BOP.transactions.dispatchStockTransfer(trfRes.data.id, 'Subhajit', 'BR-05');
  assert.strictEqual(dispRes.ok, true);
  const recvRes = BOP.transactions.receiveStockTransfer(trfRes.data.id, null, 'Ananya', 'BR-04');
  assert.strictEqual(recvRes.ok, true);

  const pnlAfterTrf = BOP.accounting.getAccountingPnL();
  assert.strictEqual(pnlAfterTrf.netSales, 0);
  assert.strictEqual(pnlAfterTrf.cogs, 0);

  // Post a journal and export simulate
  BOP.accounting.createAndPostContra({
    fromAccountCode: '1000',
    toAccountCode: '1010',
    fromBankCashAccountId: 'BCA-CASH-MAIN',
    toBankCashAccountId: 'BCA-BANK-HDFC',
    amount: 2500,
    accountingDate: '2026-12-06'
  }, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });

  const exp1 = BOP.accounting.createExportBatch({}, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(exp1.ok, true);
  assert.strictEqual(exp1.batch.journalCount, 1);
  assert.strictEqual(exp1.batch.reExportCount, 0);

  const exp2 = BOP.accounting.createExportBatch({}, { actorRoleId: 'BR-08', actorUserId: 'USR-007' });
  assert.strictEqual(exp2.ok, true);
  assert.strictEqual(exp2.batch.reExportCount, 1);
});

// 13. D-03: Stock-count variance emits STOCK-COUNT & posts value delta
runTest('13. Stock count variance emits STOCK-COUNT and posts inventory write-off/adjust (D-03)', () => {
  const avail = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available;
  assert.ok(avail >= 2);
  const cntDraft = BOP.transactions.createStockCount({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', countedQty: avail - 1 }]
  }, 'BR-05');
  assert.strictEqual(cntDraft.ok, true);

  const cntDone = BOP.transactions.completeStockCount(cntDraft.data.id, 'BR-04', 'Ananya Sen');
  assert.strictEqual(cntDone.ok, true);

  const state = BOP.getState();
  const cntJrn = state.accounting.journals.find(j => j.sourceDocumentId === cntDone.data.id && j.eventType === 'STOCK-COUNT');
  assert.ok(cntJrn, 'STOCK-COUNT journal must be posted for non-zero count variance');
  assert.strictEqual(cntJrn.status, 'Posted');
  assert.ok(cntJrn.lines.some(l => l.accountCode === '5100' && l.debit > 0));
  assert.ok(cntJrn.lines.some(l => l.accountCode === '1200' && l.credit > 0));
});

// 14. IAS-V permission matrix + hasPermission export (DR-06 UI gate support)
runTest('14. IAS-V denies BR-05/06/07; allows BR-01/03/04/08/09; hasPermission exported', () => {
  assert.strictEqual(typeof BOP.accounting.hasPermission, 'function');
  assert.strictEqual(BOP.accounting.hasPermission('BR-07', 'IAS-V'), false);
  assert.strictEqual(BOP.accounting.hasPermission('BR-05', 'IAS-V'), false);
  assert.strictEqual(BOP.accounting.hasPermission('BR-06', 'IAS-V'), false);
  assert.strictEqual(BOP.accounting.hasPermission('BR-01', 'IAS-V'), true);
  assert.strictEqual(BOP.accounting.hasPermission('BR-03', 'IAS-V'), true);
  assert.strictEqual(BOP.accounting.hasPermission('BR-04', 'IAS-V'), true);
  assert.strictEqual(BOP.accounting.hasPermission('BR-08', 'IAS-V'), true);
  assert.strictEqual(BOP.accounting.hasPermission('BR-09', 'IAS-V'), true);
  assert.strictEqual(BOP.accounting.hasPermission('BR-07', 'IAS-J'), false);
  assert.strictEqual(BOP.accounting.hasPermission('BR-08', 'IAS-J'), true);

  const denied = BOP.accounting.createManualJournal({
    narration: 'Should fail for BR-07',
    postNow: true,
    lines: [
      { accountCode: '6000', debit: 10, credit: 0 },
      { accountCode: '1000', debit: 0, credit: 10 }
    ]
  }, { actorRoleId: 'BR-07', actorUserId: 'USR-006' });
  assert.strictEqual(denied.ok, false);
  assert(/Permission denied/i.test(denied.error || ''));
});

// 15. DEC-NEW-08a Option A: Per-master Cash/Bank Books, OB attribution, and pooled cutover safeguard (IAS-AC-11a-d)
runTest('15. IAS-AC-11a-d: postings/OB reference CM-16 masters, Cash/Bank Books filter per master, control = sum of detail, pooled attribution', () => {
  const finOpts = { actorRoleId: 'BR-08', actorUserId: 'USR-007' };
  // Post OB for two different bank masters (HDFC & ICICI) and one cash master
  const ob1 = BOP.accounting.createOpeningBalanceJournal({
    accountingDate: '2026-12-01',
    narration: 'OB HDFC + Cash',
    requireMaster: true,
    lines: [
      { accountCode: '1010', debit: 50000, credit: 0, bankCashAccountId: 'BCA-BANK-HDFC' },
      { accountCode: '1010', debit: 20000, credit: 0, bankCashAccountId: 'BCA-BANK-ICICI' },
      { accountCode: '1000', debit: 15000, credit: 0, bankCashAccountId: 'BCA-CASH-MAIN' },
      { accountCode: '3900', debit: 0, credit: 85000 }
    ]
  }, finOpts);
  assert.strictEqual(ob1.ok, true, ob1.error);

  // OB with requireMaster: true rejects missing master
  const obMissing = BOP.accounting.createOpeningBalanceJournal({
    accountingDate: '2026-12-01',
    requireMaster: true,
    lines: [
      { accountCode: '1010', debit: 1000, credit: 0 },
      { accountCode: '3900', debit: 0, credit: 1000 }
    ]
  }, finOpts);
  assert.strictEqual(obMissing.ok, false, 'AE-020a: OB must reject missing master when required');

  // Bank-to-bank contra between HDFC and ICICI
  const contra = BOP.accounting.createAndPostContra({
    fromAccountCode: '1010',
    toAccountCode: '1010',
    fromBankCashAccountId: 'BCA-BANK-HDFC',
    toBankCashAccountId: 'BCA-BANK-ICICI',
    amount: 10000,
    narration: 'Transfer HDFC -> ICICI'
  }, finOpts);
  assert.strictEqual(contra.ok, true, contra.error);

  // Filter Bank Book per master
  const hdfcBook = BOP.accounting.getGeneralLedger({ accountCode: '1010', bankCashAccountId: 'BCA-BANK-HDFC' });
  const iciciBook = BOP.accounting.getGeneralLedger({ accountCode: '1010', bankCashAccountId: 'BCA-BANK-ICICI' });
  assert.strictEqual(hdfcBook.closingBalance, 40000);
  assert.strictEqual(iciciBook.closingBalance, 30000);

  // Control total = sum of master detail (IAS-AC-11c)
  const bankSummary = BOP.accounting.getCashBankMasterSummary('1010');
  assert.strictEqual(bankSummary.reconcilesToControl, true);
  assert.strictEqual(bankSummary.controlTotal, 70000);
  assert.strictEqual(bankSummary.detailTotal, 70000);

  // Pooled historical balance attribution safeguard (AE-020b / IAS-AC-11d)
  // Simulate a legacy pooled journal line on 1000 with null bankCashAccountId
  BOP.updateState((draft) => {
    draft.accounting.journals.unshift({
      id: 'JV-LEGACY-POOL',
      voucherNumber: 'JV-LEGACY-POOL',
      voucherType: 'Opening Balance',
      mode: 'OB',
      status: 'Posted',
      accountingDate: '2026-12-01',
      storeOrHo: 'HEAD_OFFICE',
      narration: 'Legacy pooled cash balance',
      lines: [
        { lineNo: 1, accountCode: '1000', accountName: 'Cash on Hand', accountType: 'Asset', debit: 5000, credit: 0, bankCashAccountId: null },
        { lineNo: 2, accountCode: '3900', accountName: 'Opening Balance Equity', accountType: 'Equity', debit: 0, credit: 5000 }
      ],
      totalDebit: 5000,
      totalCredit: 5000
    });
  });

  const beforeAttr = BOP.accounting.getCashBankMasterSummary('1000');
  assert.strictEqual(beforeAttr.unallocatedBalance, 5000);

  const attrRes = BOP.accounting.attributePooledBalanceToMaster({
    accountCode: '1000',
    targetMasterId: 'BCA-CASH-MAIN'
  }, finOpts);
  assert.strictEqual(attrRes.ok, true, attrRes.error);

  const afterAttr = BOP.accounting.getCashBankMasterSummary('1000');
  assert.strictEqual(afterAttr.unallocatedBalance, 0, 'Pooled balance must be 0 after attribution');
  assert.strictEqual(afterAttr.reconcilesToControl, true);
  assert.strictEqual(afterAttr.controlTotal, 20000);
  const mainCashRow = afterAttr.rows.find(r => r.masterId === 'BCA-CASH-MAIN');
  assert.strictEqual(mainCashRow.netBalance, 20000, 'Designated master receives full pooled balance without silent split');

  // FIX-03: Manual journal & Contra to 1000/1010 strictly require Active master
  const mjMissing = BOP.accounting.createManualJournal({
    reasonCode: 'ADJ-CASH',
    narration: 'Missing cash master',
    postNow: true,
    lines: [
      { accountCode: '6000', debit: 100, credit: 0 },
      { accountCode: '1000', debit: 0, credit: 100 }
    ]
  }, finOpts);
  assert.strictEqual(mjMissing.ok, false, 'Manual journal to 1000 must reject missing bankCashAccountId');

  const cntMissing = BOP.accounting.createAndPostContra({
    fromAccountCode: '1000',
    toAccountCode: '1010',
    amount: 500
  }, finOpts);
  assert.strictEqual(cntMissing.ok, false, 'Contra must reject missing bankCashAccountId');
});

console.log(`\nCompleted: ${passed} IAS test(s) passed.`);
