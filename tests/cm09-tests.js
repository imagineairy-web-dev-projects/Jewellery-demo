/**
 * CM-09 Customer Management Automated Test Suite
 */
const assert = require('assert');

// Minimal localStorage mock for Node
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

runTest('1. Create customer with mandatory Name + Active status; optional fields omitted (AC-1, CV-001..005)', () => {
  const minRes = BOP.transactions.createCustomer({
    name: 'Anindita Sen',
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(minRes.ok, true);
  assert.strictEqual(minRes.data.name, 'Anindita Sen');
  assert.strictEqual(minRes.data.status, 'Active');
  assert.strictEqual(minRes.data.code, '');
  assert.ok(minRes.data.createdBy.includes('BR-07'));

  // Validation failures
  assert.strictEqual(BOP.transactions.createCustomer({ name: '   ', actorRoleId: 'BR-07' }).ok, false, 'Empty name must fail');
  assert.strictEqual(BOP.transactions.createCustomer({ name: 'Test', status: 'VIP', actorRoleId: 'BR-07' }).ok, false, 'Invalid status must fail');
  assert.strictEqual(BOP.transactions.createCustomer({ name: 'Test', email: 'bad-email', actorRoleId: 'BR-07' }).ok, false, 'Invalid email must fail');
  assert.strictEqual(BOP.transactions.createCustomer({ name: 'Test', creditLimit: -10, actorRoleId: 'BR-07' }).ok, false, 'Negative credit limit must fail');

  // Unique customer reference when provided (CV-002)
  const refRes = BOP.transactions.createCustomer({ name: 'Buyer One', code: 'C-900', actorRoleId: 'BR-07' });
  assert.strictEqual(refRes.ok, true);
  const dupRefRes = BOP.transactions.createCustomer({ name: 'Buyer Two', code: 'c-900', actorRoleId: 'BR-07' });
  assert.strictEqual(dupRefRes.ok, false, 'Duplicate reference (case-insensitive) must fail');

  // Duplicate name with different/no reference allowed with soft warning
  const dupNameRes = BOP.transactions.createCustomer({ name: 'Anindita Sen', code: 'C-901', actorRoleId: 'BR-07' });
  assert.strictEqual(dupNameRes.ok, true);
  assert.ok(dupNameRes.warning && dupNameRes.warning.includes('Possible duplicate'));
});

runTest('2. Update customer preserves historical sales references unchanged (AC-2, §11.1)', () => {
  const beforeHist = BOP.transactions.getCustomerHistory('CUS-001');
  assert.ok(beforeHist.purchaseCount >= 1, 'Seeded CUS-001 has sales history');
  const firstSaleId = beforeHist.purchases[0].id;

  const upd = BOP.transactions.updateCustomer('CUS-001', {
    name: 'Sreemoyee Chatterjee-Bose',
    phone: '9831299999',
    city: 'Kolkata',
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(upd.ok, true);
  assert.strictEqual(upd.data.name, 'Sreemoyee Chatterjee-Bose');
  assert.ok(upd.data.updatedBy.includes('BR-07'));

  const saleAfter = BOP.getState().sales.find(s => s.id === firstSaleId);
  assert.strictEqual(saleAfter.customerId, 'CUS-001');
  assert.strictEqual(saleAfter.customerName, 'Sreemoyee Chatterjee', 'Historical sale snapshot remains unchanged');
});

runTest('3. Activate / Deactivate customer & Inactive-on-sale block vs Walk-in freedom (AC-3, AC-4, CR-002, CR-003)', () => {
  // Deactivate CUS-002
  const deact = BOP.transactions.toggleCustomerStatus('CUS-002', 'Inactive', { actorRoleId: 'BR-07', reason: 'Duplicate cleanup' });
  assert.strictEqual(deact.ok, true);
  assert.strictEqual(deact.data.status, 'Inactive');

  // Cannot deactivate twice
  const deactAgain = BOP.transactions.toggleCustomerStatus('CUS-002', 'Inactive', { actorRoleId: 'BR-07' });
  assert.strictEqual(deactAgain.ok, false);

  // Blocked on new registered sale (CR-002)
  const blockedSale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMethod: 'Cash'
  });
  assert.strictEqual(blockedSale.ok, false, 'Inactive customer must be blocked on new registered sale');
  assert.ok(blockedSale.error.includes('Inactive'));

  // Walk-in sale MUST still succeed without Customer ID (CR-003)
  const walkinSale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: null,
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMethod: 'Cash'
  });
  assert.strictEqual(walkinSale.ok, true, 'Walk-in sale must remain allowed');
  assert.strictEqual(walkinSale.data.customerId, null);
  assert.strictEqual(walkinSale.data.customerName, 'Walk-in Customer');

  // Re-Activate restores eligibility
  const react = BOP.transactions.toggleCustomerStatus('CUS-002', 'Active', { actorRoleId: 'BR-04' });
  assert.strictEqual(react.ok, true);
  const okSale = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-002',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMethod: 'Cash'
  });
  assert.strictEqual(okSale.ok, true, 'Reactivated customer can be selected on new sale');
});

runTest('4. Composed Purchase & Return History read model (AC-7, CR-007)', () => {
  const hist = BOP.transactions.getCustomerHistory('CUS-001');
  assert.ok(hist.purchaseCount >= 1);
  assert.ok(hist.returnCount >= 1);
  assert.ok(hist.totalSpent > 0);
});

runTest('5. Outstanding balance visibility follows CM-12 sole source of truth (AC-8, CR-006)', () => {
  // When CM-12 is integrated, returns numeric balance
  const balAvail = BOP.transactions.getCustomerBalanceState('CUS-001');
  assert.strictEqual(balAvail.available, true);
  assert.strictEqual(typeof balAvail.balance, 'number');
  // Seed CUS-001: fully paid sale + completed return with cash refund => AR 0 (not negative)
  assert.strictEqual(balAvail.balance, 0, 'Paid sale with refunded return must not show negative AR');

  // When CM-12 is not integrated, must not show unverified 0
  BOP.updateState(draft => { draft.config.cm12Integrated = false; });
  const balUnavail = BOP.transactions.getCustomerBalanceState('CUS-001');
  assert.strictEqual(balUnavail.available, false);
  assert.strictEqual(balUnavail.balance, null);
  assert.ok(balUnavail.label.includes('Unavailable'), 'Must not show unverified 0 when CM-12 not integrated');

  // Stale localStorage missing cm12Integrated must be repaired on reload (Customers panel regression)
  BOP.updateState(draft => { delete draft.config.cm12Integrated; });
  assert.strictEqual(BOP.getState().config.cm12Integrated, undefined);
  BOP.init({ forceReload: true });
  assert.strictEqual(BOP.getState().config.cm12Integrated, true, 'Missing cm12Integrated must default from seed on init');
  const balRepaired = BOP.transactions.getCustomerBalanceState('CUS-001');
  assert.strictEqual(balRepaired.available, true);
  assert.strictEqual(balRepaired.balance, 0);
});

runTest('6. Roles & permissions follow CJ-C3 (BR-07/BR-04 Ops, BR-06 None, Auditor View-only) (AC-9)', () => {
  assert.strictEqual(BOP.transactions.canViewCustomers('BR-07'), true);
  assert.strictEqual(BOP.transactions.canViewCustomers('BR-09'), true);
  assert.strictEqual(BOP.transactions.canViewCustomers('BR-06'), false, 'BR-06 has None on CM-09');

  const br06Create = BOP.transactions.createCustomer({ name: 'Blocked Buyer', actorRoleId: 'BR-06' });
  assert.strictEqual(br06Create.ok, false);

  const br09Create = BOP.transactions.createCustomer({ name: 'Auditor Attempt', actorRoleId: 'BR-09' });
  assert.strictEqual(br09Create.ok, false, 'Auditor is View-only');

  const br04Create = BOP.transactions.createCustomer({ name: 'Manager Created', actorRoleId: 'BR-04' });
  assert.strictEqual(br04Create.ok, true);
});

runTest('7. Soft duplicate merge simulation requires BR-04 & credit limit is NOT enforced (AC-10, AC-11, CR-008)', () => {
  const deniedSim = BOP.transactions.simulateCustomerDuplicateMerge('CUS-002', 'CUS-001', { actorRoleId: 'BR-07' });
  assert.strictEqual(deniedSim.ok, false, 'Merge simulation requires BR-04');

  const okSim = BOP.transactions.simulateCustomerDuplicateMerge('CUS-002', 'CUS-001', { actorRoleId: 'BR-04', note: 'Reviewed duplicate' });
  assert.strictEqual(okSim.ok, true);
  assert.strictEqual(okSim.data.simulated, true);

  // Provisional credit limit set to 100 must NOT block sale (CJ-35 Open / CR-008)
  const upd = BOP.transactions.updateCustomer('CUS-001', { creditLimit: 100, actorRoleId: 'BR-07' });
  assert.strictEqual(upd.ok, true);
  const saleOverLimit = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    customerId: 'CUS-001',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1490 }],
    paymentMethod: 'Cash'
  });
  assert.strictEqual(saleOverLimit.ok, true, 'Provisional credit limit must not block sale while CJ-35 Open');
});
