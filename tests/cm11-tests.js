/**
 * CM-11 Pricing & Discounts Automated Test Suite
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

runTest('1. BR-01 Change Selling Price aligns CM-02 reference, writes Price History, leaves historical sales unchanged, & CM-10 consumes new price (AC 1-3, 6, 15)', () => {
  const beforeInfo = BOP.transactions.getWorkingSellingPrice('NK-1001');
  assert.strictEqual(beforeInfo.sellingPrice, 1490);
  assert.ok(beforeInfo.costContext > 0, 'Read-only cost context available');

  const histSale = BOP.getState().sales.find(s => s.id === 'SAL-001');
  const histLinePrice = histSale.items.find(i => i.sku === 'NK-1001').unitPrice;

  const chg = BOP.transactions.changeSellingPrice({
    sku: 'NK-1001',
    newPrice: 1650,
    reason: 'Festive revision',
    actorRoleId: 'BR-01',
    actorUserId: 'USR-001'
  });
  assert.strictEqual(chg.ok, true);
  assert.strictEqual(chg.data.oldPrice, 1490);
  assert.strictEqual(chg.data.newPrice, 1650);

  // CM-02 reference must equal CM-11 Current (PRC-004 / AC 15)
  const prodAfter = BOP.getState().products.find(p => p.sku === 'NK-1001');
  assert.strictEqual(prodAfter.sellingPrice, 1650);
  assert.strictEqual(BOP.transactions.getWorkingSellingPrice('NK-1001').sellingPrice, 1650);

  // Price History recorded
  const hist = BOP.getState().priceHistory.filter(h => h.sku === 'NK-1001');
  assert.strictEqual(hist.length, 1);
  assert.strictEqual(hist[0].oldPrice, 1490);
  assert.strictEqual(hist[0].newPrice, 1650);

  // Historical completed invoice unchanged (PRC-011)
  const histSaleAfter = BOP.getState().sales.find(s => s.id === 'SAL-001');
  assert.strictEqual(histSaleAfter.items.find(i => i.sku === 'NK-1001').unitPrice, histLinePrice);

  // Future CM-10 cart/sale resolves new CM-11 working price
  const saleRes = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1 }],
    actorRoleId: 'BR-07'
  });
  assert.strictEqual(saleRes.ok, true);
  assert.strictEqual(saleRes.data.items[0].unitPrice, 1650);
});

runTest('2. Inactive SKU rejected for new price Ops while Price History remains viewable (AC 16, PRC-017, PRCV-001a)', () => {
  assert.strictEqual(BOP.transactions.changeSellingPrice({
    sku: 'NK-1001',
    newPrice: 1550,
    actorRoleId: 'BR-01'
  }).ok, true);

  BOP.transactions.toggleProductStatus('PRD-001', 'Inactive');

  const chgInact = BOP.transactions.changeSellingPrice({
    sku: 'NK-1001',
    newPrice: 1700,
    actorRoleId: 'BR-01'
  });
  assert.strictEqual(chgInact.ok, false);

  const propInact = BOP.transactions.proposePriceChange({
    sku: 'NK-1001',
    newPrice: 1700,
    actorRoleId: 'BR-03'
  });
  assert.strictEqual(propInact.ok, false);

  // History remains viewable
  assert.strictEqual(BOP.getState().priceHistory.filter(h => h.sku === 'NK-1001').length, 1);
});

runTest('3. Validation rules block negative price, metal/old-gold fields, cost edits, & wholesale engines (AC 7-10, PRCV-001..009)', () => {
  assert.strictEqual(BOP.transactions.changeSellingPrice({ sku: 'NO-SUCH-SKU', newPrice: 500, actorRoleId: 'BR-01' }).ok, false);
  assert.strictEqual(BOP.transactions.changeSellingPrice({ sku: 'NK-1001', newPrice: -10, actorRoleId: 'BR-01' }).ok, false);
  assert.strictEqual(BOP.transactions.changeSellingPrice({ sku: 'NK-1001', newPrice: 1500, metalRate: 6000, actorRoleId: 'BR-01' }).ok, false);
  assert.strictEqual(BOP.transactions.changeSellingPrice({ sku: 'NK-1001', newPrice: 1500, oldGoldRate: 5000, actorRoleId: 'BR-01' }).ok, false);
  assert.strictEqual(BOP.transactions.changeSellingPrice({ sku: 'NK-1001', newPrice: 1500, landedCost: 400, actorRoleId: 'BR-01' }).ok, false);
  assert.strictEqual(BOP.transactions.changeSellingPrice({ sku: 'NK-1001', newPrice: 1500, wholesalePrice: 900, actorRoleId: 'BR-01' }).ok, false);
});

runTest('4. Discount Policy SSoT syncs CM-10 demo threshold & requires beyond-limit rule (AC 4, 5, 17, PRC-020, PRCV-003)', () => {
  // Missing beyond-limit approval rule fails (PRCV-003)
  assert.strictEqual(BOP.transactions.maintainDiscountPolicy({
    normalDiscountLimitPct: 10,
    beyondLimitRule: 'No rule',
    actorRoleId: 'BR-01'
  }).ok, false);

  // Valid policy save updates CM-11 & CM-10 threshold
  const pol = BOP.transactions.maintainDiscountPolicy({
    normalDiscountLimitPct: 10,
    beyondLimitRule: 'Discounts above 10% demo limit require independent approval (BR-04+).',
    actorRoleId: 'BR-01'
  });
  assert.strictEqual(pol.ok, true);
  assert.strictEqual(BOP.transactions.getDiscountPolicy().normalDiscountLimitPct, 10);

  // CM-10 now blocks a 12% discount without approver because CM-11 lowered demo limit to 10%
  const sale12 = BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1000 }],
    discountInput: 120,
    discountMode: 'AMOUNT',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  });
  assert.strictEqual(sale12.ok, false);
});

runTest('5. Propose -> Approve workflow, SoD self-approval block, & CJ-C3 permissions (AC 13, 14, PRC-018, PRC-019, PRCV-006)', () => {
  // BR-06 None
  assert.strictEqual(BOP.transactions.canAccessPricingPolicyOps('BR-06'), false);
  assert.strictEqual(BOP.transactions.proposePriceChange({ sku: 'NK-1001', newPrice: 1600, actorRoleId: 'BR-06' }).ok, false);

  // BR-07 View-only
  assert.strictEqual(BOP.transactions.changeSellingPrice({ sku: 'NK-1001', newPrice: 1600, actorRoleId: 'BR-07' }).ok, false);

  // BR-03 cannot direct-publish, must propose
  assert.strictEqual(BOP.transactions.changeSellingPrice({ sku: 'NK-1001', newPrice: 1600, actorRoleId: 'BR-03' }).ok, false);
  const prop1 = BOP.transactions.proposePriceChange({
    sku: 'NK-1001',
    newPrice: 1600,
    reason: 'Ops Mgr proposal',
    actorRoleId: 'BR-03',
    actorUserId: 'USR-002',
    actorName: 'Debashis Roy'
  });
  assert.strictEqual(prop1.ok, true);

  // BR-03 cannot approve
  assert.strictEqual(BOP.transactions.approvePricingProposal(prop1.data.id, 'Approved', { actorRoleId: 'BR-03' }).ok, false);

  // BR-01 self-approval blocked (PRCV-006)
  const selfProp = BOP.transactions.proposePriceChange({
    sku: 'NK-1001',
    newPrice: 1600,
    actorRoleId: 'BR-01',
    actorUserId: 'USR-001',
    actorName: 'Vikramaditya Bose'
  });
  assert.strictEqual(selfProp.ok, true);
  assert.strictEqual(BOP.transactions.approvePricingProposal(selfProp.data.id, 'Approved', {
    actorRoleId: 'BR-01',
    actorUserId: 'USR-001'
  }).ok, false, 'Proposer cannot be sole approver');

  // BR-01 independent approval of BR-03 proposal publishes price
  const appr = BOP.transactions.approvePricingProposal(prop1.data.id, 'Approved', {
    actorRoleId: 'BR-01',
    actorUserId: 'USR-001',
    actorName: 'Vikramaditya Bose'
  });
  assert.strictEqual(appr.ok, true);
  assert.strictEqual(BOP.transactions.getWorkingSellingPrice('NK-1001').sellingPrice, 1600);

  // 0% discount limit must be respected by completeSale (PRC-020)
  assert.strictEqual(BOP.transactions.maintainDiscountPolicy({
    normalDiscountLimitPct: 0,
    beyondLimitRule: 'All discounts require approval when demo limit is 0%.',
    actorRoleId: 'BR-01'
  }).ok, true);
  assert.strictEqual(BOP.transactions.completeSale({
    locationId: 'LOC-ST-01',
    items: [{ sku: 'NK-1001', qty: 1, unitPrice: 1000 }],
    discountInput: 50,
    discountMode: 'AMOUNT',
    actorRoleId: 'BR-07',
    actorUserId: 'USR-006'
  }).ok, false);

  // CM-02 updateProduct sellingPrice edit routes through CM-11 Price History
  const histBefore = BOP.getState().priceHistory.length;
  const cm02Upd = BOP.transactions.updateProduct('PRD-001', { sellingPrice: 1620 });
  assert.strictEqual(cm02Upd.ok, true);
  assert.strictEqual(BOP.getState().priceHistory.length, histBefore + 1);
});
