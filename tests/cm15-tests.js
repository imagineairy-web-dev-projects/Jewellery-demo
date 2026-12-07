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

// 1. Assumed Scope A predicates & Primary-family / no double-count (NA-002, NA-025)
runTest('1. Scope A predicates (Open/Partial PO, Draft GRN, AR/AP/Unpaid) & primary-family no double-count (AC 1, 6)', () => {
  // Create a Draft PO (must NOT raise PENDING_PO) and an above-threshold Pending Approval PO (must raise PENDING_APPROVAL ONLY)
  const draftPo = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-002',
    items: [{ sku: 'NK-1001', qty: 2, unitCost: 500 }],
    actorRoleId: 'BR-06'
  });
  assert.strictEqual(draftPo.ok, true);

  const highPo = BOP.transactions.createPurchaseOrder({
    supplierId: 'SUP-002',
    items: [{ sku: 'NK-1001', qty: 100, unitCost: 500 }],
    actorRoleId: 'BR-06'
  });
  assert.strictEqual(highPo.ok, true);
  const subHigh = BOP.transactions.submitPurchaseOrder(highPo.data.id, 'BR-06');
  assert.strictEqual(subHigh.ok, true);
  assert.strictEqual(subHigh.data.status, 'Pending Approval');

  const alerts = BOP.transactions.getAttentionAlerts({ actorRoleId: 'BR-01', actorUserId: 'USR-001' }).data;
  // Draft PO must not raise
  assert.strictEqual(alerts.some(a => a.reference === draftPo.data.poNumber), false, 'Draft PO must not raise alert');
  // Pending Approval PO must raise ONLY under PENDING_APPROVAL, not PENDING_PO (NA-025)
  const highAlerts = alerts.filter(a => a.reference === highPo.data.poNumber);
  assert.strictEqual(highAlerts.length, 1, 'Pending Approval PO must appear once (no double-count)');
  assert.strictEqual(highAlerts[0].family, 'PENDING_APPROVAL');

  // Unsettled payment includes Unpaid Posted expense EXP-2026-0008
  assert.ok(alerts.some(a => a.family === 'UNSETTLED_PAYMENT' && a.reference === 'EXP-2026-0008'));

  // CM-14 summary consumes CM-15 primary-family counts
  const sum = BOP.transactions.getAlertSummaryForCm14({ actorRoleId: 'BR-01' }).data;
  assert.strictEqual(sum.totalActive, alerts.length);
});

// 2. Personal read state != source completion & source resolve clears alert (NA-007, NA-024)
runTest('2. Personal read state does not clear other users or complete source docs; source resolve clears alert (AC 3, 4)', () => {
  const grn = BOP.transactions.saveDraftGRN({
    supplierId: 'SUP-003',
    locationId: 'LOC-WH-01',
    items: [{ sku: 'ER-1006', qty: 5, unitCost: 100 }]
  }, 'BR-05');
  assert.strictEqual(grn.ok, true, grn.error);

  const u1Alerts = BOP.transactions.getAttentionAlerts({ actorRoleId: 'BR-01', actorUserId: 'USR-001' }).data;
  const grnAlert = u1Alerts.find(a => a.family === 'PENDING_GRN' && a.reference === grn.data.grnNumber);
  assert.ok(grnAlert, 'Draft GRN must raise PENDING_GRN');

  // USR-001 marks read -> personal only; USR-002 still sees it unread; GRN remains Draft
  const markRes = BOP.transactions.markAlertRead(grnAlert.key, { actorRoleId: 'BR-01', actorUserId: 'USR-001' });
  assert.strictEqual(markRes.ok, true);

  const u1After = BOP.transactions.getAttentionAlerts({ actorRoleId: 'BR-01', actorUserId: 'USR-001' }).data.find(a => a.key === grnAlert.key);
  const u2After = BOP.transactions.getAttentionAlerts({ actorRoleId: 'BR-03', actorUserId: 'USR-002' }).data.find(a => a.key === grnAlert.key);
  assert.strictEqual(u1After.isRead, true);
  assert.strictEqual(u2After.isRead, false, 'Read state must be personal to the viewer');
  assert.strictEqual(BOP.getState().grns.find(g => g.id === grn.data.id).status, 'Draft', 'Marking read must NOT complete GRN');

  // Completing the GRN in CM-05 clears the PENDING_GRN alert
  const compRes = BOP.transactions.completeGRN(grn.data.id, 'BR-05');
  assert.strictEqual(compRes.ok, true, compRes.error);
  const afterComplete = BOP.transactions.getAttentionAlerts({ actorRoleId: 'BR-01', actorUserId: 'USR-001' }).data;
  assert.strictEqual(afterComplete.some(a => a.key === grnAlert.key), false, 'Alert clears when source GRN completes');
});

// 3. Location/Role Scope, Rule Governance (BR-02 G / BR-01 A), No Default Export, & Non-Posting (AC 5, 9, 11, 12)
runTest('3. Scoped visibility (NA-009), BR-02 rules / BR-01 approve (NA-015), no default export (NA-021), & non-posting (AC 5, 9, 11, 12)', () => {
  // BR-04 Store Manager scoped to LOC-ST-01 must not see LOC-ST-02 alerts
  const st1Alerts = BOP.transactions.getAttentionAlerts({ actorRoleId: 'BR-04', actorUserId: 'USR-003', assignedLocationId: 'LOC-ST-01' }).data;
  assert.strictEqual(st1Alerts.some(a => a.locationId === 'LOC-ST-02'), false, 'BR-04 must not see unassigned store alerts');

  // BR-05 Inventory Exec must not see UNSETTLED_PAYMENT
  const invAlerts = BOP.transactions.getAttentionAlerts({ actorRoleId: 'BR-05', actorUserId: 'USR-005', assignedLocationId: 'LOC-WH-01' }).data;
  assert.strictEqual(invAlerts.some(a => a.family === 'UNSETTLED_PAYMENT'), false);

  // Rule maintenance: BR-02 allowed, BR-01 blocked; Rule approval: BR-01 allowed, BR-02 blocked
  assert.strictEqual(BOP.transactions.maintainAlertRule('LOW_STOCK', { enabled: false }, { actorRoleId: 'BR-02' }).ok, true);
  assert.strictEqual(BOP.transactions.maintainAlertRule('LOW_STOCK', { enabled: true }, { actorRoleId: 'BR-01' }).ok, false);
  assert.strictEqual(BOP.transactions.approveAlertRules({ actorRoleId: 'BR-01', actorUserId: 'USR-001' }).ok, true);
  assert.strictEqual(BOP.transactions.approveAlertRules({ actorRoleId: 'BR-02', actorUserId: 'USR-009' }).ok, false);

  // Default export rejected (NA-021) & source mutation blocked (NA-007)
  assert.strictEqual(BOP.transactions.assertNotificationPermission('BR-09', 'EXPORT').ok, false);
  assert.strictEqual(BOP.transactions.blockCm15SourceMutation().ok, false);
});

console.log('All 3 CM-15 Notifications & Alerts tests passed!');
