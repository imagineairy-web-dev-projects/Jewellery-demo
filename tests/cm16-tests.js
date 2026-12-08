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

// 1. Tax, Numbering, Reason Codes & Non-Discount Thresholds (CFG-005..008, AC 1, 3, 5, 6)
runTest('1. BR-02 updates configurable tax, numbering, reasons, & non-discount thresholds with audit & persistence (AC 1, 3, 5, 6)', () => {
  const res = BOP.transactions.updateConfiguration('TAX_AND_THRESHOLDS', {
    defaultTaxRatePct: 5,
    poApprovalThreshold: 30000,
    adjustmentReasons: ['Damaged / Broken', 'Count Variance', 'Custom Demo Reason'],
    numberingSeries: { PO: 'CJ-PO-2026-' }
  }, { actorRoleId: 'BR-02', actorName: 'Arindam Kar (BR-02)' });

  assert.strictEqual(res.ok, true, res.error);
  const reloaded = BOP.init({ forceReload: true });
  assert.strictEqual(reloaded.config.defaultTaxRatePct, 5);
  assert.strictEqual(reloaded.config.poApprovalThreshold, 30000);
  assert.ok(reloaded.config.adjustmentReasons.includes('Custom Demo Reason'));
  assert.strictEqual(reloaded.config.numberingSeries.PO, 'CJ-PO-2026-');
  assert.ok(reloaded.configAuditLog.length >= 2, 'Config change must write attributable audit log');
});

// 2. Boundary Guards: Discount Numerics (CFG-009), Location CRUD (CFG-014), Precious Metal (CFG-021), Payment Modes (CFG-026)
runTest('2. Boundary guards block discount-numeric edits, CM-01 CRUD, precious-metal settings, & old-gold/invalid payment modes (AC 4, 7, 12, 13)', () => {
  // Discount-limit numerics stay in CM-11 (CFG-009 / PRC-020)
  const discAttempt = BOP.transactions.updateConfiguration('THRESHOLDS', { maxDiscountPct: 20 }, { actorRoleId: 'BR-02' });
  assert.strictEqual(discAttempt.ok, false);

  // Location Store/WH CRUD stays in CM-01 (CFG-014)
  const locAttempt = BOP.transactions.updateConfiguration('LOCATION_MASTER_CRUD', { createLocation: true }, { actorRoleId: 'BR-02' });
  assert.strictEqual(locAttempt.ok, false);

  // Precious-metal / HUID settings forbidden (CFG-021)
  const metalAttempt = BOP.transactions.updateConfiguration('BUSINESS', { hallmarkRequired: true }, { actorRoleId: 'BR-02' });
  assert.strictEqual(metalAttempt.ok, false);

  // Old-gold & unapproved payment modes rejected (CFG-026)
  const ogMode = BOP.transactions.updateConfiguration('BUSINESS', { paymentModes: ['Cash', 'Old Gold'] }, { actorRoleId: 'BR-02' });
  assert.strictEqual(ogMode.ok, false);
  const customMode = BOP.transactions.updateConfiguration('BUSINESS', { paymentModes: ['Crypto'] }, { actorRoleId: 'BR-02' });
  assert.strictEqual(customMode.ok, false);
  const validModes = BOP.transactions.updateConfiguration('BUSINESS', { paymentModes: ['Cash', 'UPI', 'Card'] }, { actorRoleId: 'BR-02' });
  assert.strictEqual(validModes.ok, true);
});

// 3. Role Assignment (SoD-05 / CFG-016), Audit Viewer (CFG-019), & Permissions (AC 2, 9, 10)
runTest('3. Privileged role grants require BR-01 Owner approval (SoD-05); Auditor View-only; non-admin blocked (AC 2, 9, 10)', () => {
  // BR-02 can assign non-privileged role BR-07
  const nonPriv = BOP.transactions.assignUserRole('USR-006', 'BR-07', 'LOC-ST-02', { actorRoleId: 'BR-02' });
  assert.strictEqual(nonPriv.ok, true, nonPriv.error);

  // BR-02 cannot self-approve privileged role grant BR-08 without BR-01
  const privNoOwner = BOP.transactions.assignUserRole('USR-006', 'BR-08', 'HEAD_OFFICE', { actorRoleId: 'BR-02', approverRoleId: 'BR-02' });
  assert.strictEqual(privNoOwner.ok, false);

  // With BR-01 Owner approval, privileged role grant succeeds
  const privWithOwner = BOP.transactions.assignUserRole('USR-006', 'BR-08', 'HEAD_OFFICE', { actorRoleId: 'BR-02', approverRoleId: 'BR-01' });
  assert.strictEqual(privWithOwner.ok, true, privWithOwner.error);

  // BR-09 Auditor can view audit history, blocked from configuring
  assert.strictEqual(BOP.transactions.getConfigAuditHistory({ actorRoleId: 'BR-09' }).ok, true);
  assert.strictEqual(BOP.transactions.updateConfiguration('BUSINESS', { allowDirectGrnWithoutPo: false }, { actorRoleId: 'BR-09' }).ok, false);

  // BR-05 Inventory Exec blocked from CM-16
  assert.strictEqual(BOP.transactions.assertAdminPermission('BR-05', 'VIEW').ok, false);
});

// 4. DEF-05: Shared active session actor persists across simulated reload & drives permissions (BR-03, BR-04, BR-07, BR-09)
(function testActorSync() {
  BOP.resetDemoData();
  BOP.setActiveContext({ activeUserId: 'USR-003' }); // BR-04
  BOP.init({ forceReload: true });
  assert.strictEqual(BOP.getState().session.activeUserId, 'USR-003');
  assert.strictEqual(BOP.transactions.assertAdminPermission('BR-02', 'CONFIGURE').ok, true);
  assert.strictEqual(BOP.transactions.assertAdminPermission('BR-09', 'CONFIGURE').ok, false);
  assert.strictEqual(BOP.transactions.assertAdminPermission('BR-03', 'CONFIGURE').ok, false);
  assert.strictEqual(BOP.transactions.assertAdminPermission('BR-07', 'VIEW').ok, false);
  assert.strictEqual(BOP.transactions.canViewSales('BR-04'), true);
  assert.strictEqual(BOP.transactions.canViewSales('BR-09'), true);
  console.log('PASS: 4. DEF-05 Shared session actor persists across reload & enforces BR-03/04/07/09');
})();

// 5. DEC-NEW-08a Option A: Bank/Cash Account Master catalogue (CFG-028/029, WF-CM16-11, AC 20-23)
runTest('5. Bank/Cash Account Master catalogue: multiple Active cash+bank, modes separate, deactivate-not-delete, cutover readiness (CFG-028/029)', () => {
  const cashMasters = BOP.transactions.getBankCashAccounts({ kind: 'cash', status: 'Active' });
  const bankMasters = BOP.transactions.getBankCashAccounts({ kind: 'bank', status: 'Active' });
  assert.ok(cashMasters.length >= 2, 'Seed must support multiple Active cash accounts');
  assert.ok(bankMasters.length >= 2, 'Seed must support multiple Active bank accounts');

  // Readiness gate (CFG-029)
  const ready0 = BOP.transactions.getBankCashMasterCutoverReadiness();
  assert.strictEqual(ready0.ready, true, 'Seeded defaults satisfy CFG-029 readiness');

  // Create additional Active bank master
  const created = BOP.transactions.upsertBankCashAccount({
    code: 'BANK-SBI',
    name: 'SBI Reserve Account',
    kind: 'bank',
    bankLabel: 'SBI ••7712',
    isDefault: false,
    status: 'Active'
  }, { actorRoleId: 'BR-02', actorName: 'Admin' });
  assert.strictEqual(created.ok, true, created.error);
  assert.strictEqual(BOP.transactions.getBankCashAccounts({ kind: 'bank', status: 'Active' }).length, bankMasters.length + 1);

  // Reject inventing payment modes inside Bank/Cash Master catalogue
  const modeInMaster = BOP.transactions.upsertBankCashAccount({
    code: 'MODE-UPI',
    name: 'UPI Mode',
    kind: 'bank',
    isPaymentMode: true
  }, { actorRoleId: 'BR-02' });
  assert.strictEqual(modeInMaster.ok, false, 'Must reject inventing payment modes in master catalogue');

  // Reject storing IAS balances inside CM-16
  const balInMaster = BOP.transactions.upsertBankCashAccount({
    code: 'CASH-BAL',
    name: 'Cash With Balance',
    kind: 'cash',
    balance: 10000
  }, { actorRoleId: 'BR-02' });
  assert.strictEqual(balInMaster.ok, false, 'Must reject storing IAS balances inside CM-16');

  // Payment modes (CFG-026) remain separate & intact
  assert.ok(BOP.getState().config.paymentModes.includes('Cash'));
  assert.ok(BOP.getState().config.paymentModes.includes('UPI'));

  // Unused master can be deleted; master with IAS/settlement history cannot be hard-deleted (AC 23)
  const delUnused = BOP.transactions.deleteBankCashAccount(created.data.master.id, { actorRoleId: 'BR-02' });
  assert.strictEqual(delUnused.ok, true, 'Unused master with no history may be deleted');

  // Record a settlement referencing BCA-BANK-HDFC, then block hard-delete and allow deactivate
  const rcpt = BOP.transactions.recordCustomerReceipt({
    customerId: 'CUS-001',
    amount: 500,
    mode: 'UPI',
    bankCashAccountId: 'BCA-BANK-HDFC',
    strictMasterRequired: true,
    actorRoleId: 'BR-08'
  });
  assert.strictEqual(rcpt.ok, true, rcpt.error);

  const hardDelBlocked = BOP.transactions.deleteBankCashAccount('BCA-BANK-HDFC', { actorRoleId: 'BR-02' });
  assert.strictEqual(hardDelBlocked.ok, false, 'Hard-delete must be blocked when IAS/settlement history exists (AC 23)');

  const deact = BOP.transactions.deactivateBankCashAccount('BCA-BANK-HDFC', { actorRoleId: 'BR-02' });
  assert.strictEqual(deact.ok, true, deact.error);
  assert.strictEqual(deact.data.master.status, 'Inactive');
});

console.log('All 5 CM-16 Administration & Configuration tests passed!');
