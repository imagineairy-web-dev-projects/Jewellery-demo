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

// 1. Scenario D & §11.6: Split payment, Underpayment AR, Customer Receipt, Idempotency & Failure Recovery
runTest('1. Scenario D split payment, underpayment AR (CM-09 SSoT), customer receipt, & idempotent retry (AC 2, 3, 14, 19, 23)', () => {
  const beforeBal = BOP.transactions.getCustomerBalanceState('CUS-002');
  assert.strictEqual(beforeBal.available, true);

  // Split payment with underpayment (grandTotal > 1000, pay 1000)
  const saleRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentBreakdown: [
      { mode: 'Cash', amount: 600, bankCashAccountId: 'BCA-CASH-MAIN' },
      { mode: 'UPI', amount: 400, bankCashAccountId: 'BCA-BANK-HDFC' }
    ],
    coordinationAttemptId: 'ATTEMPT-CM12-001',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(saleRes.ok, true, saleRes.error);
  assert.strictEqual(saleRes.data.amountPaid, 1000);
  assert.ok(saleRes.data.balanceDue > 0);

  // Idempotent retry with same coordinationAttemptId must be rejected (OF-019 / OFV-007)
  const dupRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentBreakdown: [{ mode: 'Cash', amount: 1000 }],
    coordinationAttemptId: 'ATTEMPT-CM12-001',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(dupRes.ok, false);

  // Old-gold mode rejected (OFV-003)
  const ogRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentBreakdown: [{ mode: 'Old Gold', amount: 1490 }],
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(ogRes.ok, false);

  // CM-09 balance reflects underpayment
  const afterBal = BOP.transactions.getCustomerBalanceState('CUS-002');
  assert.strictEqual(afterBal.balance, BOP.calculations.round2(beforeBal.balance + saleRes.data.balanceDue));

  // Standalone Customer Receipt reduces AR
  const recRes = BOP.transactions.recordCustomerReceipt({
    customerId: 'CUS-002',
    amount: saleRes.data.balanceDue,
    mode: 'UPI',
    bankCashAccountId: 'BCA-BANK-HDFC',
    referenceNumber: saleRes.data.invoiceNumber,
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(recRes.ok, true, recRes.error);
  const finalBal = BOP.transactions.getCustomerBalanceState('CUS-002');
  assert.strictEqual(finalBal.balance, beforeBal.balance);
});

// 2. Scenario F Cash Refund (no second revenue cut), No Credit Note, SoD-03
runTest('2. Scenario F cash refund (no second revenue cut), no credit-note while CJ-27 Open, & SoD-03 (AC 4, 5, 15, 20, 22)', () => {
  const sale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-001',
    items: [{ sku: 'NK-1001', qty: 4, unitPrice: 1490 }],
    paymentMode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(sale.ok, true);

  // Credit Note path rejected while CJ-27 Open (OFV-005)
  const cnAttempt = BOP.transactions.processSalesReturn({
    invoiceNumber: sale.data.invoiceNumber,
    items: [{ sku: 'NK-1001', qty: 1 }],
    reason: 'Defective',
    condition: 'Damaged',
    refundMode: 'Credit Note',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(cnAttempt.ok, false);

  // Above-threshold refund (>5000): self-approval blocked (SoD-03 / OFV-006)
  const selfAppr = BOP.transactions.processSalesReturn({
    invoiceNumber: sale.data.invoiceNumber,
    items: [{ sku: 'NK-1001', qty: 4 }],
    reason: 'Bulk return',
    condition: 'Available',
    refundMode: 'Cash',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006',
    approverRoleId: 'BR-04',
    approverUserId: 'USR-006'
  });
  assert.strictEqual(selfAppr.ok, false);

  // Independent approver succeeds; Refund emits revenueAdjustment === 0
  const okRet = BOP.transactions.processSalesReturn({
    invoiceNumber: sale.data.invoiceNumber,
    items: [{ sku: 'NK-1001', qty: 4 }],
    reason: 'Bulk return',
    condition: 'Available',
    refundMode: 'Cash',
    refundBankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006',
    approverRoleId: 'BR-04',
    approverUserId: 'USR-003'
  });
  assert.strictEqual(okRet.ok, true, okRet.error);

  const refundRec = BOP.transactions.getRefundRegister().find(r => r.referenceNumber === okRet.data.returnNumber);
  assert.ok(refundRec, 'Refund Register must contain posted cash refund');
  assert.strictEqual(refundRec.revenueAdjustment, 0, 'Refund must NOT emit a second revenue cut');
  assert.strictEqual(refundRec.refundDetails.isCashMovementOnly, true);
});

// 3. GRN -> Supplier Payable Obligation (OF-012a per-unit basis) & Supplier Payment
runTest('3. GRN payable uses per-unit cost * (Accepted+Damaged+Hold), is idempotent, & Supplier Payment reduces CM-03 balance (AC 6, 7, 9, 16, 18)', () => {
  const supBefore = BOP.transactions.getSupplierBalanceState('SUP-003');
  assert.strictEqual(supBefore.available, true);

  // Complete GRN: per-unit cost 100, Accepted 7, Damaged 2, Hold 1 => 100 * 10 = 1000 (NOT 1000 * 10)
  const grnRaw = BOP.transactions.completeGRN({
    supplierId: 'SUP-003',
    locationId: 'LOC-WH-01',
    items: [
      { sku: 'ER-1006', qty: 10, qtyAccepted: 7, qtyDamaged: 2, qtyHeld: 1, unitCost: 100 }
    ]
  }, 'BR-05');
  assert.strictEqual(grnRaw.ok, true, grnRaw.error);
  const grnRes = BOP.transactions.approveGRN(grnRaw.data.id, 'BR-03');
  assert.strictEqual(grnRes.ok, true, grnRes.error);

  const spRec = (BOP.getState().supplierPayables || []).find(sp => sp.grnNumber === grnRes.data.grnNumber);
  assert.ok(spRec, 'Payable obligation must be created on Completed GRN');
  assert.strictEqual(spRec.amount, 1000, 'OF-012a: 100 * (7+2+1) = 1000');

  // Duplicate recognition for same GRN rejected (OFV-012a)
  const dupPayable = BOP.transactions.recogniseSupplierPayableFromGrn(grnRes.data.grnNumber);
  assert.strictEqual(dupPayable.ok, false);

  const supAfterGrn = BOP.transactions.getSupplierBalanceState('SUP-003');
  assert.strictEqual(supAfterGrn.balance, BOP.calculations.round2(supBefore.balance + 1000));

  // Missing supplier rejected (OFV-008)
  const noSup = BOP.transactions.recordSupplierPayment({ amount: 500, mode: 'Cash', actorRoleId: 'BR-08' });
  assert.strictEqual(noSup.ok, false);

  // Valid Supplier Payment reduces payable
  const payRes = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-003',
    amount: 400,
    mode: 'Bank Transfer',
    bankCashAccountId: 'BCA-BANK-HDFC',
    referenceNumber: grnRes.data.grnNumber,
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(payRes.ok, true, payRes.error);
  const supAfterPay = BOP.transactions.getSupplierBalanceState('SUP-003');
  assert.strictEqual(supAfterPay.balance, BOP.calculations.round2(supAfterGrn.balance - 400));
});

// 4. Expense Recognition vs Ops Cash-Flow & Unpaid -> Paid Transition
runTest('4. Unpaid expense excluded from Ops Cash-Flow; Unpaid->Paid posts cash-out once without double-recognising expense (AC 8, 8a, 8b, 17)', () => {
  const cf0 = BOP.calculations.calculateOpsCashFlow(BOP.getState());
  const exp0 = BOP.calculations.calculateExpensesSummary(BOP.getState());

  // Paid expense missing mode/date rejected (OFV-009a)
  const badPaid = BOP.transactions.recordExpense({
    category: 'Packaging',
    locationId: 'LOC-ST-01',
    amount: 300,
    date: '2026-12-05',
    paymentStatus: 'Paid',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(badPaid.ok, false);

  // Record Unpaid expense: recognised in expenses, excluded from cash-out
  const unpaidRes = BOP.transactions.recordExpense({
    category: 'Utilities',
    locationId: 'LOC-ST-01',
    amount: 750,
    date: '2026-12-05',
    paymentStatus: 'Unpaid',
    description: 'Pending electricity bill',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(unpaidRes.ok, true, unpaidRes.error);

  const cf1 = BOP.calculations.calculateOpsCashFlow(BOP.getState());
  const exp1 = BOP.calculations.calculateExpensesSummary(BOP.getState());
  assert.strictEqual(exp1.totalExpenses, BOP.calculations.round2(exp0.totalExpenses + 750));
  assert.strictEqual(cf1.paidExpensesOut, cf0.paidExpensesOut, 'Unpaid expense must NOT reduce ops cash-flow (OFV-009b)');
  assert.strictEqual(cf1.unpaidExpensesExcluded, BOP.calculations.round2(cf0.unpaidExpensesExcluded + 750));

  // Unpaid -> Paid transitions same record, posts cash-out once, no double expense recognition
  const markRes = BOP.transactions.markExpensePaid(unpaidRes.data.id, {
    mode: 'UPI',
    bankCashAccountId: 'BCA-BANK-HDFC',
    paymentDate: '2026-12-05',
    actorRoleId: 'BR-08',
    actorName: 'Nandini Sen (BR-08)'
  });
  assert.strictEqual(markRes.ok, true, markRes.error);
  assert.strictEqual(markRes.data.paymentStatus, 'Paid');
  assert.strictEqual(markRes.data.auditHistory.length, 2);

  const cf2 = BOP.calculations.calculateOpsCashFlow(BOP.getState());
  const exp2 = BOP.calculations.calculateExpensesSummary(BOP.getState());
  assert.strictEqual(exp2.totalExpenses, exp1.totalExpenses, 'Unpaid->Paid must NOT double-recognise expense');
  assert.strictEqual(cf2.paidExpensesOut, BOP.calculations.round2(cf1.paidExpensesOut + 750), 'Cash-out posted once');

  // Second Unpaid -> Paid rejected (OFV-009d)
  const dupMark = BOP.transactions.markExpensePaid(unpaidRes.data.id, {
    mode: 'Cash',
    paymentDate: '2026-12-05',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(dupMark.ok, false);
});

// 5. CJ-C3 Permissions, Immutability & Boundary Guards, Persistence
runTest('5. CJ-C3 permissions, silent-overwrite block (OFV-011), cost-edit block (OFV-010), & persistence (AC 10-12, 20)', () => {
  assert.strictEqual(BOP.transactions.assertFinancePermission('BR-05', 'VIEW').ok, false);
  assert.strictEqual(BOP.transactions.assertFinancePermission('BR-09', 'VIEW').ok, true);
  assert.strictEqual(BOP.transactions.assertFinancePermission('BR-09', 'SUPPLIER_PAYMENT').ok, false);
  assert.strictEqual(BOP.transactions.assertFinancePermission('BR-06', 'SUPPLIER_PAYMENT').ok, false);
  assert.strictEqual(BOP.transactions.assertFinancePermission('BR-08', 'SUPPLIER_PAYMENT').ok, true);

  assert.strictEqual(BOP.transactions.blockSilentFinanceEdit('Payment Receipt', 'PAY-002').ok, false);
  assert.strictEqual(BOP.transactions.blockInventoryCostEditFromCm12().ok, false);

  const exp = BOP.transactions.recordExpense({
    category: 'Rent',
    locationId: 'HEAD_OFFICE',
    amount: 2000,
    date: '2026-12-05',
    paymentStatus: 'Unpaid',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(exp.ok, true);
  const reloaded = BOP.init({ forceReload: true });
  assert.ok(reloaded.expenses.some(e => e.id === exp.data.id), 'CM-12 expense must persist across reload');
});

// 6. S3-f 2a: Settlement requires Active Bank/Cash Account Master alongside payment mode
runTest('6. S3-f 2a: CM-12 settlements record Active master alongside mode & reject missing/inactive/wrong-kind master', () => {
  // Valid receipt with explicit non-default bank master (ICICI)
  const rcptOk = BOP.transactions.recordCustomerReceipt({
    customerId: 'CUS-001',
    amount: 1200,
    mode: 'UPI',
    bankCashAccountId: 'BCA-BANK-ICICI',
    strictMasterRequired: true,
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(rcptOk.ok, true, rcptOk.error);
  assert.strictEqual(rcptOk.data.bankCashAccountId, 'BCA-BANK-ICICI');

  // Strict mode rejects missing master
  const rcptMissing = BOP.transactions.recordCustomerReceipt({
    customerId: 'CUS-001',
    amount: 500,
    mode: 'Cash',
    strictMasterRequired: true,
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(rcptMissing.ok, false, 'Must reject omitted master when strictMasterRequired is true');

  // Wrong kind rejected (Cash mode with bank master)
  const supWrongKind = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-001',
    amount: 500,
    mode: 'Cash',
    bankCashAccountId: 'BCA-BANK-HDFC',
    strictMasterRequired: true,
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(supWrongKind.ok, false, 'Must reject bank master for Cash payment mode');

  // Inactive master rejected
  BOP.transactions.deactivateBankCashAccount('BCA-CASH-ST02', { actorRoleId: 'BR-02' });
  const expInactive = BOP.transactions.recordExpense({
    category: 'Packaging',
    locationId: 'LOC-ST-02',
    amount: 300,
    date: '2026-12-06',
    paymentStatus: 'Paid',
    mode: 'Cash',
    paymentDate: '2026-12-06',
    bankCashAccountId: 'BCA-CASH-ST02',
    strictMasterRequired: true,
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(expInactive.ok, false, 'Must reject Inactive master for settlement');
});

// 7. GRN part payment: partial, second partial, final settlement, overpay, paid GRN
runTest('7. GRN part payments update paid, outstanding, status, and supplier balance', () => {
  const before = BOP.transactions.getSupplierGrnPayables('SUP-003').find(o => o.grnNumber === 'GRN-2026-0002');
  assert.ok(before, 'Seed GRN payable must exist');
  assert.strictEqual(before.paymentStatus, 'Unpaid');
  assert.strictEqual(before.outstanding, 13522);

  const partial = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-003',
    grnNumber: 'GRN-2026-0002',
    amount: 3522,
    mode: 'Bank Transfer',
    bankCashAccountId: 'BCA-BANK-HDFC',
    referenceNumber: 'UTR-PART-1',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(partial.ok, true, partial.error);
  assert.strictEqual(partial.data.allocatedGrnNumber, 'GRN-2026-0002');
  assert.ok(partial.data.paymentNumber);

  const afterPartial = BOP.transactions.getSupplierGrnPayables('SUP-003').find(o => o.grnNumber === 'GRN-2026-0002');
  assert.strictEqual(afterPartial.previouslyPaid, 3522);
  assert.strictEqual(afterPartial.outstanding, 10000);
  assert.strictEqual(afterPartial.paymentStatus, 'Partially Paid');
  assert.strictEqual(BOP.transactions.getSupplierBalanceState('SUP-003').balance, 10000);

  const second = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-003',
    grnNumber: 'GRN-2026-0002',
    amount: 4000,
    mode: 'UPI',
    bankCashAccountId: 'BCA-BANK-HDFC',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(second.ok, true, second.error);
  assert.notStrictEqual(second.data.paymentNumber, partial.data.paymentNumber);

  const over = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-003',
    grnNumber: 'GRN-2026-0002',
    amount: 7000,
    mode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(over.ok, false);

  const wrongSupplier = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-002',
    grnNumber: 'GRN-2026-0002',
    amount: 100,
    mode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(wrongSupplier.ok, false);

  const finalPay = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-003',
    grnNumber: 'GRN-2026-0002',
    amount: 6000,
    mode: 'Bank Transfer',
    bankCashAccountId: 'BCA-BANK-HDFC',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(finalPay.ok, true, finalPay.error);

  const settled = BOP.transactions.getSupplierGrnPayables('SUP-003').find(o => o.grnNumber === 'GRN-2026-0002');
  assert.strictEqual(settled.outstanding, 0);
  assert.strictEqual(settled.paymentStatus, 'Paid');
  assert.strictEqual(BOP.transactions.getSupplierBalanceState('SUP-003').balance, 0);

  const again = BOP.transactions.recordSupplierPayment({
    supplierId: 'SUP-003',
    grnNumber: 'GRN-2026-0002',
    amount: 1,
    mode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(again.ok, false);

  const seedPaid = BOP.transactions.getSupplierGrnPayables('SUP-002').find(o => o.grnNumber === 'GRN-2026-0001');
  assert.strictEqual(seedPaid.paymentStatus, 'Paid');
  assert.strictEqual(seedPaid.outstanding, 0);
});

console.log('All 7 CM-12 Operational Finance tests passed!');
