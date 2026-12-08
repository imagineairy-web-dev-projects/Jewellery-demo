/**
 * CM-10 Sales & Billing Automated Test Suite
 */
const assert = require('assert');

const store = {};
globalThis.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
  clear: () => { Object.keys(store).forEach(k => delete store[k]); }
};

require('../js/core/seed.js');
require('../js/core/state.js');
require('../js/core/calculations.js');
require('../js/core/transactions.js');

const BOP = globalThis.BOP;

function runTest(name, fn) {
  BOP.resetDemoData();
  BOP.init({ forceReload: true });
  try {
    fn();
    console.log('PASS:', name);
  } catch (err) {
    console.error('FAIL:', name);
    console.error(err);
    process.exitCode = 1;
  }
}

runTest('1. Scenario D Finalise Sale, Walk-in vs Active customer, PR-004, idempotent retry (AC 1-5, SR-001..007, SR-026)', () => {
  const beforeAvail = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available;

  // Walk-in sale succeeds
  const walkin = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    invoiceNumber: 'INV-TEST-001',
    customerId: null,
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMode: 'UPI',
    bankCashAccountId: 'BCA-BANK-HDFC',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(walkin.ok, true);
  assert.strictEqual(walkin.data.customerId, null);
  assert.strictEqual(walkin.data.status, 'Completed');

  const afterAvail = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available;
  assert.strictEqual(afterAvail, beforeAvail - 1, 'Available must decrease once');

  // Idempotent retry on same invoiceNumber must reject without duplicating
  const retry = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    invoiceNumber: 'INV-TEST-001',
    customerId: null,
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(retry.ok, false);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, afterAvail);

  // Inactive SKU blocked (PR-004)
  BOP.transactions.toggleProductStatus('PRD-002', 'Inactive');
  const inactSku = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1002', qty: 1, unitPrice: 1990 }],
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(inactSku.ok, false);
});

runTest('2. Discount SoD-03 self-approval block, no Old-Gold, underpayment allowed (AC 7, 9, 15, 23, SR-011, SR-013, SR-030)', () => {
  // Old-gold tender blocked (SRV-007)
  const og = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMode: 'Old Gold Exchange',
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(og.ok, false);

  // Beyond-limit discount (>15%) blocked without approver
  const noAppr = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    discountInput: 500,
    discountMode: 'AMOUNT',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(noAppr.ok, false);

  // Self-approval blocked (SR-030)
  const selfAppr = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    discountInput: 500,
    discountMode: 'AMOUNT',
    actorRoleId: 'BR-04',
    actorUserId: 'USR-003',
    approverRoleId: 'BR-04',
    approverUserId: 'USR-003'
  });
  assert.strictEqual(selfAppr.ok, false);

  // Independent approver succeeds + underpayment records balanceDue without credit-limit block (SR-013)
  const okDisc = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-001',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    discountInput: 500,
    discountMode: 'AMOUNT',
    paymentBreakdown: [{ mode: 'Cash', amount: 500, bankCashAccountId: 'BCA-CASH-MAIN' }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006',
    approverRoleId: 'BR-04',
    approverUserId: 'USR-003'
  });
  assert.strictEqual(okDisc.ok, true);
  assert.ok(okDisc.data.balanceDue > 0, 'Underpayment records outstanding view');
});

runTest('3. Coordinated Finalise Sale failure recovery (§11.6, AC 18, SRV-014)', () => {
  const beforeAvail = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available;
  const beforeSalesLen = BOP.getState().sales.length;
  const beforePayLen = BOP.getState().payments.length;

  const cm07Fail = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    simulateCm07Failure: true,
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(cm07Fail.ok, false);
  assert.strictEqual(BOP.getState().sales.length, beforeSalesLen);
  assert.strictEqual(BOP.getState().payments.length, beforePayLen);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, beforeAvail);

  const cm12Fail = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    simulateCm12Failure: true,
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(cm12Fail.ok, false);
  assert.strictEqual(BOP.getState().sales.length, beforeSalesLen);
  assert.strictEqual(BOP.getState().payments.length, beforePayLen);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, beforeAvail);
});

runTest('4. Estimate & Hold Sale / Release / Consume Reserved without double-deducting Available (AC 10, 22, SR-029)', () => {
  const startSum = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' });
  const startAvail = startSum.available;
  const startReserved = startSum.reserved;

  // Estimate moves zero stock
  const est = BOP.transactions.saveEstimate({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(est.ok, true);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, startAvail);

  // Hold moves Available -> Reserved
  const hold1 = BOP.transactions.holdSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 2, unitPrice: 1490 }],
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(hold1.ok, true);
  let sum = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' });
  assert.strictEqual(sum.available, startAvail - 2);
  assert.strictEqual(sum.reserved, startReserved + 2);

  // Release returns Reserved -> Available
  const rel = BOP.transactions.releaseHeldSale(hold1.data.id, { actorRoleId: 'BR-07' });
  assert.strictEqual(rel.ok, true);
  sum = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' });
  assert.strictEqual(sum.available, startAvail);
  assert.strictEqual(sum.reserved, startReserved);

  // Hold then Finalise consumes Reserved ONLY (Available not reduced twice)
  const hold2 = BOP.transactions.holdSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(hold2.ok, true);
  const availAfterHold = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available;
  const finHold = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    heldSaleId: hold2.data.id,
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(finHold.ok, true);
  sum = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' });
  assert.strictEqual(sum.reserved, startReserved, 'Reserved consumed');
  assert.strictEqual(sum.available, availAfterHold, 'Available must NOT be reduced a second time');
});

runTest('5. Scenario F Returns: Open Draft cap (SR-027), Cash Refund only (SR-028), Coordinated Complete & Idempotency (AC 11, 19-21, 23)', () => {
  // Create a 2-qty sale
  const sale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 2, unitPrice: 3000 }],
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(sale.ok, true);

  // Draft 1 allocates 1 unit
  const d1 = BOP.transactions.initiateSalesReturn({
    invoiceNumber: sale.data.invoiceNumber,
    items: [{ sku: 'NK-1001', qty: 1 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(d1.ok, true);

  // Draft 2 for 2 units must fail (1 + 2 > 2 sold) (SR-027 / SRV-016)
  const dOver = BOP.transactions.initiateSalesReturn({
    invoiceNumber: sale.data.invoiceNumber,
    items: [{ sku: 'NK-1001', qty: 2 }],
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(dOver.ok, false);

  // Cancel Draft 1 frees capacity
  assert.strictEqual(BOP.transactions.cancelSalesReturnDraft(d1.data.id, { actorRoleId: 'BR-07' }).ok, true);

  // Initiate Draft for 2 units (refund > 5000 -> requires independent approver)
  const d2 = BOP.transactions.initiateSalesReturn({
    invoiceNumber: sale.data.invoiceNumber,
    items: [{ sku: 'NK-1001', qty: 2 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(d2.ok, true);

  // Credit-note settlement rejected while CJ-27 Open (SR-028 / SRV-017)
  const cnFail = BOP.transactions.completeSalesReturn(d2.data.id, {
    reason: 'Size mismatch',
    condition: 'Available',
    settlementType: 'CREDIT_NOTE',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006',
    approverRoleId: 'BR-04',
    approverUserId: 'USR-003'
  });
  assert.strictEqual(cnFail.ok, false);

  // Simulated CM-12 failure rolls back cleanly (§11.6 / AC 19)
  const availBefore = BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available;
  const cm12Fail = BOP.transactions.completeSalesReturn(d2.data.id, {
    reason: 'Size mismatch',
    condition: 'Available',
    refundMode: 'Cash',
    simulateCm12Failure: true,
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006',
    approverRoleId: 'BR-04',
    approverUserId: 'USR-003'
  });
  assert.strictEqual(cm12Fail.ok, false);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, availBefore);

  // Complete succeeds once with independent approver
  const comp = BOP.transactions.completeSalesReturn(d2.data.id, {
    reason: 'Size mismatch',
    condition: 'Available',
    refundMode: 'Cash',
    refundBankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006',
    approverRoleId: 'BR-04',
    approverUserId: 'USR-003'
  });
  assert.strictEqual(comp.ok, true);
  assert.strictEqual(BOP.calculations.getStockSummary(BOP.getState(), { sku: 'NK-1001', locationId: 'LOC-ST-01' }).available, availBefore + 2);

  // Idempotent retry rejected (SRV-015)
  const retryComp = BOP.transactions.completeSalesReturn(d2.data.id, {
    reason: 'Size mismatch',
    condition: 'Available',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006',
    approverRoleId: 'BR-04',
    approverUserId: 'USR-003'
  });
  assert.strictEqual(retryComp.ok, false);
});

runTest('6. CJ-C3 Permissions: BR-06 None, Auditor View-only, BR-07/BR-04 Ops (AC 14)', () => {
  assert.strictEqual(BOP.transactions.canViewSales('BR-06'), false);
  assert.strictEqual(BOP.transactions.canViewSales('BR-09'), true);
  assert.strictEqual(BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    actorRoleId: 'BR-06'
  }).ok, false);
  assert.strictEqual(BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    actorRoleId: 'BR-09'
  }).ok, false);
});

runTest('7. DEF-03 Partial & Full Return Proportional Invoice-Discount Proration & CM-13 P&L Consistency', () => {
  // 7a. Equal-value products (1 x 800 + 1 x 800, ₹100 invoice discount, 3% GST -> ₹772.50 refund for 1)
  BOP.resetDemoData();
  // Ensure sufficient stock at LOC-ST-01 for ER-2001 and NK-1001
  const grnDraft = BOP.transactions.saveDraftGRN({
    supplierId: 'SUP-001',
    locationId: 'LOC-ST-01',
    items: [
      { sku: 'ER-1006', qty: 10, unitCost: 200 },
      { sku: 'NK-1001', qty: 10, unitCost: 400 }
    ],
    actorRoleId: 'BR-05',
    actorUserId: 'USR-004'
  });
  assert.strictEqual(grnDraft.ok, true, grnDraft.error);
  const grnComp = BOP.transactions.completeGRN(grnDraft.data.id, 'BR-05');
  assert.strictEqual(grnComp.ok, true, grnComp.error);
  const saleEq = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [
      { sku: 'ER-1006', qty: 1, unitPrice: 800 },
      { sku: 'NK-1001', qty: 1, unitPrice: 800 }
    ],
    discountInput: 100,
    discountMode: 'AMOUNT',
    allowDiscountOverride: true,
    taxRate: 3,
    paymentMode: 'UPI',
    bankCashAccountId: 'BCA-BANK-HDFC',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(saleEq.ok, true, saleEq.error);
  assert.strictEqual(saleEq.data.netSales, 1500);
  const plBefore = BOP.transactions.assembleStorePnL('LOC-ST-01').data;

  const retEq = BOP.transactions.initiateSalesReturn({
    invoiceNumber: saleEq.data.invoiceNumber,
    items: [{ sku: 'ER-1006', qty: 1 }],
    reason: 'Style change',
    condition: 'Available',
    refundMode: 'Cash',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(retEq.ok, true);
  assert.strictEqual(retEq.data.netReturnAmount, 750);
  assert.strictEqual(retEq.data.taxRefundAmount, 22.5);
  assert.strictEqual(retEq.data.totalRefundAmount, 772.5);

  const compEq = BOP.transactions.completeSalesReturn(retEq.data.id, {
    reason: 'Style change',
    condition: 'Available',
    refundMode: 'Cash',
    refundBankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(compEq.ok, true);
  const plAfter = BOP.transactions.assembleStorePnL('LOC-ST-01').data;
  assert.strictEqual(BOP.calculations.round2(plBefore.netSales - plAfter.netSales), 750);
  // Original invoice remains immutable
  const origCheck = BOP.getState().sales.find(s => s.id === saleEq.data.id);
  assert.strictEqual(origCheck.netSales, 1500);
  assert.strictEqual(origCheck.grandTotal, 1545);

  // 7b. Different line values (1000 + 500, ₹150 inv discount -> ₹100 + ₹50 allocated) & multi-tax (12%)
  const saleDiff = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [
      { sku: 'NK-1001', qty: 1, unitPrice: 1000 },
      { sku: 'ER-1006', qty: 1, unitPrice: 500 }
    ],
    discountInput: 150,
    discountMode: 'AMOUNT',
    allowDiscountOverride: true,
    taxRate: 12,
    paymentMode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(saleDiff.ok, true);
  const retDiff1 = BOP.transactions.initiateSalesReturn({
    invoiceNumber: saleDiff.data.invoiceNumber,
    items: [{ sku: 'NK-1001', qty: 1 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(retDiff1.ok, true);
  assert.strictEqual(retDiff1.data.netReturnAmount, 900);
  assert.strictEqual(retDiff1.data.taxRefundAmount, 108);
  assert.strictEqual(retDiff1.data.totalRefundAmount, 1008);

  // 7c. Multiple quantities of same SKU + sequential partial returns + full remainder + rounding safety
  // 3 x 100 = 300, ₹10 inv discount -> net 290. Returning 1 + 1 + 1 must sum to 290.00 exactly
  const saleSeq = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'ER-1006', qty: 3, unitPrice: 100 }],
    discountInput: 10,
    discountMode: 'AMOUNT',
    taxRate: 3,
    paymentMode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(saleSeq.ok, true);
  const r1 = BOP.transactions.initiateSalesReturn({
    invoiceNumber: saleSeq.data.invoiceNumber,
    items: [{ sku: 'ER-1006', qty: 1 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  const r2 = BOP.transactions.initiateSalesReturn({
    invoiceNumber: saleSeq.data.invoiceNumber,
    items: [{ sku: 'ER-1006', qty: 1 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  const r3 = BOP.transactions.initiateSalesReturn({
    invoiceNumber: saleSeq.data.invoiceNumber,
    items: [{ sku: 'ER-1006', qty: 1 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(r1.data.netReturnAmount, 96.67);
  assert.strictEqual(r2.data.netReturnAmount, 96.67);
  assert.strictEqual(r3.data.netReturnAmount, 96.66);
  assert.strictEqual(BOP.calculations.round2(r1.data.netReturnAmount + r2.data.netReturnAmount + r3.data.netReturnAmount), 290);
  assert.strictEqual(
    BOP.calculations.round2(r1.data.taxRefundAmount + r2.data.taxRefundAmount + r3.data.taxRefundAmount),
    saleSeq.data.taxAmount
  );

  // Exceeding remaining eligible quantity is blocked
  const rOver = BOP.transactions.initiateSalesReturn({
    invoiceNumber: saleSeq.data.invoiceNumber,
    items: [{ sku: 'ER-1006', qty: 1 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(rOver.ok, false);

  // 7d. Line-level discount + invoice-level discount combined
  const saleCombo = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [
      { sku: 'ER-1006', qty: 1, unitPrice: 500 },
      { sku: 'NK-1001', qty: 1, unitPrice: 600 }
    ],
    discountInput: 100,
    discountMode: 'AMOUNT',
    allowDiscountOverride: true,
    taxRate: 3,
    paymentMode: 'Cash',
    bankCashAccountId: 'BCA-CASH-MAIN',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(saleCombo.ok, true);
  // Simulate lineDiscount recorded on line (eligible: 500-100=400, 600 -> 1000 total -> 40 & 60 inv disc)
  BOP.updateState(d => {
    const s = d.sales.find(x => x.id === saleCombo.data.id);
    s.items[0].lineDiscount = 100;
  });
  const retCombo = BOP.transactions.initiateSalesReturn({
    invoiceNumber: saleCombo.data.invoiceNumber,
    items: [{ sku: 'ER-1006', qty: 1 }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(retCombo.ok, true);
  assert.strictEqual(retCombo.data.netReturnAmount, 360);
});

runTest('8. DEC-NEW-08a Option A / S3-f 2a: CM-10 sale & return require Active Bank/Cash Account Master alongside mode', () => {
  // 8a. Finalise Sale with split tender records Active bankCashAccountId alongside mode
  const splitSale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-001',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentBreakdown: [
      { mode: 'Cash', amount: 500, bankCashAccountId: 'BCA-CASH-MAIN' },
      { mode: 'UPI', amount: 1034.7, bankCashAccountId: 'BCA-BANK-ICICI' }
    ],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(splitSale.ok, true, splitSale.error);
  const salePayments = BOP.getState().payments.filter(p => p.referenceNumber === splitSale.data.invoiceNumber);
  assert.strictEqual(salePayments.length, 2);
  assert.ok(salePayments.some(p => p.mode === 'Cash' && p.bankCashAccountId === 'BCA-CASH-MAIN'));
  assert.ok(salePayments.some(p => p.mode === 'UPI' && p.bankCashAccountId === 'BCA-BANK-ICICI'));

  // 8b. Finalise Sale rejects missing master (Cash and non-cash)
  const missingCash = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMode: 'Cash',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(missingCash.ok, false, 'Sale must reject missing Cash master');

  const missingUpi = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMode: 'UPI',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(missingUpi.ok, false, 'Sale must reject missing Bank master for UPI');

  // 8c. Finalise Sale rejects wrong-kind master (Cash mode with bank master)
  const wrongKind = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentBreakdown: [{ mode: 'Cash', amount: 1534.7, bankCashAccountId: 'BCA-BANK-HDFC' }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(wrongKind.ok, false, 'Sale must reject bank master for Cash tender');

  // 8d. Finalise Sale rejects Inactive master
  BOP.transactions.deactivateBankCashAccount('BCA-CASH-ST02', { actorRoleId: 'BR-02' });
  const inactMaster = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentBreakdown: [{ mode: 'Cash', amount: 1534.7, bankCashAccountId: 'BCA-CASH-ST02' }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(inactMaster.ok, false, 'Sale must reject Inactive master');

  // 8e. Old-gold mode still rejected (CFG-026)
  const ogMode = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentBreakdown: [{ mode: 'Old Gold', amount: 1534.7, bankCashAccountId: 'BCA-CASH-MAIN' }],
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(ogMode.ok, false, 'Old-gold mode remains forbidden');

  // 8f. Return refund rejects missing master and succeeds with Active master
  const badRet = BOP.transactions.processSalesReturn({
    invoiceNumber: splitSale.data.invoiceNumber,
    items: [{ sku: 'NK-1001', qty: 1 }],
    condition: 'Available',
    reason: 'Test',
    refundMode: 'Cash',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(badRet.ok, false, 'Return refund must reject missing master');
});
