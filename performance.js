(function () {
  'use strict';

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  const fmt = (v) => BOP.calculations.formatCurrency(v || 0);

  let activeTab = 'overview';
  let activeActorId = 'USR-001';
  let selectedStoreId = 'LOC-ST-01';
  let fromDate = '';
  let toDate = '';

  function getActiveActor() {
    const state = BOP.getState();
    const users = state.users || [];
    return users.find(u => u.id === activeActorId) || users[0];
  }

  function getAssignedStoreId(actor) {
    if (!actor) return null;
    if (actor.locationId && actor.locationId !== 'HEAD_OFFICE') return actor.locationId;
    return 'LOC-ST-01';
  }

  function initSelectors() {
    const state = BOP.getState();
    const users = state.users || [];
    const actorSel = document.getElementById('cm13-actor-select');
    const owner = users.find(u => u.roleCode === 'BR-01');
    if (owner) activeActorId = owner.id;
    actorSel.innerHTML = users.map(u => `<option value="${esc(u.id)}" ${u.id === activeActorId ? 'selected' : ''}>${esc(u.name)} (${esc(u.roleCode)})</option>`).join('');
    actorSel.addEventListener('change', () => {
      activeActorId = actorSel.value;
      const actor = getActiveActor();
      if (actor && actor.roleCode === 'BR-04') {
        selectedStoreId = getAssignedStoreId(actor);
        document.getElementById('cm13-store-select').value = selectedStoreId;
      }
      updateActorHeader();
      render();
    });

    const storeSel = document.getElementById('cm13-store-select');
    const stores = (state.locations || []).filter(l => l.type === 'Store');
    if (stores.length && !stores.some(s => s.id === selectedStoreId)) {
      selectedStoreId = stores[0].id;
    }
    storeSel.innerHTML = stores.map(s => `<option value="${esc(s.id)}" ${s.id === selectedStoreId ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
    storeSel.addEventListener('change', () => {
      selectedStoreId = storeSel.value;
      render();
    });

    updateActorHeader();
  }

  function updateActorHeader() {
    const actor = getActiveActor();
    if (!actor) return;
    document.getElementById('cm13-user-name').textContent = actor.name;
    document.getElementById('cm13-user-role').textContent = `${actor.roleName || actor.roleCode} (${actor.roleCode})`;
    document.getElementById('cm13-avatar').textContent = actor.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

    const banner = document.getElementById('cm13-role-banner');
    const exportBtn = document.getElementById('btn-cm13-export');
    const canExport = BOP.transactions.assertPerformancePermission(actor.roleCode, 'EXPORT').ok;
    if (exportBtn) exportBtn.style.display = canExport ? '' : 'none';

    if (['BR-04', 'BR-05', 'BR-06', 'BR-07'].includes(actor.roleCode)) {
      banner.style.display = 'block';
      banner.style.background = '#EFF6FF';
      banner.style.color = '#1E40AF';
      banner.style.border = '1px solid #BFDBFE';
      const notes = {
        'BR-04': `Store Manager (${actor.roleCode}) is scoped to assigned store (${getAssignedStoreId(actor)}) and cannot view Consolidated P&L (PL-027).`,
        'BR-05': `Inventory Executive (${actor.roleCode}) is limited to Store-wise Inventory context only (§10.1).`,
        'BR-06': `Procurement (${actor.roleCode}) is limited to Multi-Store Overview headline sales only (§10.1).`,
        'BR-07': `Sales Executive (${actor.roleCode}) is limited to Store-wise Sales & Sales Transaction Drill (§10.1).`
      };
      banner.textContent = notes[actor.roleCode];
    } else {
      banner.style.display = 'none';
    }
  }

  function setupTabs() {
    const tabParam = new URLSearchParams(window.location.search).get('tab');
    if (tabParam && ['overview', 'store-pnl', 'consolidated-pnl', 'comparison', 'store-sales', 'store-inventory', 'history'].includes(tabParam)) {
      activeTab = tabParam;
    }
    document.querySelectorAll('.cm13-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        render();
      });
    });
  }

  function syncTabs() {
    document.querySelectorAll('.cm13-tab').forEach(btn => {
      const isAct = btn.getAttribute('data-tab') === activeTab;
      btn.className = `btn btn-sm cm13-tab ${isAct ? 'btn-primary' : 'btn-outline'}`;
    });
    document.querySelectorAll('.sidebar-nav a[href^="performance.html?tab="]').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `performance.html?tab=${activeTab}`);
    });
  }

  function getPeriodOpts() {
    const actor = getActiveActor();
    return {
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      actorRoleId: actor ? actor.roleCode : 'BR-01',
      assignedStoreId: getAssignedStoreId(actor)
    };
  }

  function renderBlocked(container, msg) {
    container.innerHTML = `<section class="card items-table-card" style="padding:28px;text-align:center;color:#991B1B;"><strong>Access Restricted (CJ-C3):</strong> ${esc(msg)}</section>`;
  }

  function render() {
    syncTabs();
    const container = document.getElementById('cm13-main-content');
    if (activeTab === 'overview') renderOverview(container);
    else if (activeTab === 'store-pnl') renderStorePnL(container);
    else if (activeTab === 'consolidated-pnl') renderConsolidatedPnL(container);
    else if (activeTab === 'comparison') renderComparison(container);
    else if (activeTab === 'store-sales') renderStoreSales(container);
    else if (activeTab === 'store-inventory') renderStoreInventory(container);
    else if (activeTab === 'history') renderHistory(container);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderOverview(container) {
    const opts = getPeriodOpts();
    const res = BOP.transactions.assembleStoreComparison(Object.assign({}, opts, { surface: 'MULTI_STORE_OVERVIEW' }));
    if (!res.ok) return renderBlocked(container, res.error);
    const stores = res.data;
    const isProc = opts.actorRoleId === 'BR-06';

    const totalNetSales = stores.reduce((s, r) => s + r.netSales, 0);
    const totalInvoices = stores.reduce((s, r) => s + r.invoiceCount, 0);

    container.innerHTML = `
      <div style="margin-bottom:14px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>Multi-Store Overview (PL-032):</strong> Retail Store locations only. Warehouse is excluded from store P&amp;L rows; cash refunds never cut revenue a second time.
      </div>
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:20px;">
        <div class="kpi-card">
          <div class="kpi-info"><span class="kpi-label">Active Retail Stores</span><span class="kpi-value">${stores.length}</span></div>
          <div class="kpi-icon-container blue"><i data-lucide="store"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info"><span class="kpi-label">Total Net Sales (Excl. Tax)</span><span class="kpi-value">${esc(fmt(totalNetSales))}</span></div>
          <div class="kpi-icon-container green"><i data-lucide="trending-up"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info"><span class="kpi-label">Completed Invoices</span><span class="kpi-value">${totalInvoices}</span></div>
          <div class="kpi-icon-container"><i data-lucide="file-text"></i></div>
        </div>
      </div>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Retail Store Headline Performance</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr>
                <th>Store</th>
                <th style="text-align:right;">Invoices</th>
                <th style="text-align:right;">Net Sales</th>
                ${isProc ? '' : '<th style="text-align:right;">COGS</th><th style="text-align:right;">Gross Profit</th><th style="text-align:right;">Store Expenses</th><th style="text-align:right;">Operating Profit</th>'}
              </tr>
            </thead>
            <tbody>
              ${stores.map(s => `
                <tr>
                  <td><strong>${esc(s.locationName)}</strong></td>
                  <td style="text-align:right;">${s.invoiceCount}</td>
                  <td style="text-align:right;font-weight:600;">${esc(fmt(s.netSales))}</td>
                  ${isProc ? '' : `
                    <td style="text-align:right;">${esc(fmt(s.cogs))}</td>
                    <td style="text-align:right;color:#059669;font-weight:600;">${esc(fmt(s.grossProfit))}</td>
                    <td style="text-align:right;">${esc(fmt(s.storeExpenses))}</td>
                    <td style="text-align:right;font-weight:700;color:${s.operatingProfit >= 0 ? '#0F172A' : '#DC2626'};">${esc(fmt(s.operatingProfit))}</td>
                  `}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderStorePnL(container) {
    const opts = getPeriodOpts();
    const res = BOP.transactions.assembleStorePnL(selectedStoreId, opts);
    if (!res.ok) return renderBlocked(container, res.error);
    const p = res.data;

    container.innerHTML = `
      <div style="margin-bottom:14px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>Store P&amp;L Basis:</strong> ${esc(p.costingMethodLabel)} | ${esc(p.hoAllocationNote)} | Tax Collected (${esc(fmt(p.taxCollected))}) excluded from Net Sales.
      </div>
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:20px;">
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Net Sales</span><span class="kpi-value">${esc(fmt(p.netSales))}</span></div><div class="kpi-icon-container blue"><i data-lucide="trending-up"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Gross Profit</span><span class="kpi-value" style="color:#059669;">${esc(fmt(p.grossProfit))}</span></div><div class="kpi-icon-container green"><i data-lucide="award"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Store Expenses</span><span class="kpi-value">${esc(fmt(p.storeExpenses))}</span></div><div class="kpi-icon-container"><i data-lucide="receipt"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Operating Profit</span><span class="kpi-value" style="color:${p.operatingProfit >= 0 ? '#059669' : '#DC2626'};">${esc(fmt(p.operatingProfit))}</span></div><div class="kpi-icon-container"><i data-lucide="bar-chart-3"></i></div></div>
      </div>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Operational P&amp;L Statement — ${esc(p.locationName)}</h3>
          <span style="font-size:12px;color:#64748B;">Gross Margin: ${p.grossMarginPct !== null ? p.grossMarginPct + '%' : '—'}</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>P&amp;L Line Item</th><th>Rule / Source</th><th style="text-align:right;">Amount</th></tr></thead>
            <tbody>
              <tr><td><strong>Gross Sales (Excl. Tax)</strong></td><td>CM-10 completed sales (completion date ∈ period)</td><td style="text-align:right;">${esc(fmt(p.grossSales))}</td></tr>
              <tr><td>Less: Discounts Applied</td><td>CM-10 sale discount facts (PL-016)</td><td style="text-align:right;color:#DC2626;">-${esc(fmt(p.discounts))}</td></tr>
              <tr><td>Less: Sales Returns</td><td>CM-10 completed returns (refunds ≠ second cut)</td><td style="text-align:right;color:#DC2626;">-${esc(fmt(p.returns))}</td></tr>
              <tr style="background:#F8FAFC;"><td><strong>Net Sales</strong></td><td>Gross Sales − Discounts − Returns (PL-003)</td><td style="text-align:right;font-weight:700;">${esc(fmt(p.netSales))}</td></tr>
              <tr><td>Less: COGS (FIFO Assumed)</td><td>CM-07 cost basis; Available-restock returns reversed (PL-030)</td><td style="text-align:right;color:#DC2626;">-${esc(fmt(p.cogs))}</td></tr>
              <tr style="background:#F0FDF4;"><td><strong>Gross Profit</strong></td><td>Net Sales − COGS (PL-007)</td><td style="text-align:right;font-weight:700;color:#059669;">${esc(fmt(p.grossProfit))}</td></tr>
              <tr><td>Less: Store Operating Expenses</td><td>CM-12 recognition once by expense date (PL-011)</td><td style="text-align:right;color:#DC2626;">-${esc(fmt(p.storeExpenses))}</td></tr>
              <tr><td>Less: Allocated HO Expenses</td><td>Not allocated — CJ-32 Open (PL-010)</td><td style="text-align:right;color:#64748B;">${esc(fmt(0))}</td></tr>
              ${p.writeOffLoss > 0 ? `<tr><td>Write-off / Damage Cost [Provisional — CJ-21 Open]</td><td>CM-08 / CM-07 separately labelled (PL-024)</td><td style="text-align:right;color:#B45309;">${esc(fmt(p.writeOffLoss))}</td></tr>` : ''}
              <tr style="background:#F8FAFC;"><td><strong>Operating Profit</strong></td><td>Gross Profit − Store Expenses (PL-009)</td><td style="text-align:right;font-weight:700;font-size:15px;">${esc(fmt(p.operatingProfit))}</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderConsolidatedPnL(container) {
    const res = BOP.transactions.assembleConsolidatedPnL(getPeriodOpts());
    if (!res.ok) return renderBlocked(container, res.error);
    const c = res.data;
    const t = c.totals;

    container.innerHTML = `
      <div style="margin-bottom:14px;padding:10px 14px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;font-size:12.5px;color:#92400E;">
        <strong>Consolidated P&amp;L (CJ-32 Open):</strong> ${esc(c.hoAllocationNote)}. Warehouse is excluded from retail-store P&amp;L rows.
      </div>
      <section class="card items-table-card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Consolidated Organisational P&amp;L</h3>
          <span style="font-size:12px;color:#64748B;">${esc(c.costingMethodLabel)}</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Location / Section</th><th style="text-align:right;">Net Sales</th><th style="text-align:right;">COGS</th><th style="text-align:right;">Gross Profit</th><th style="text-align:right;">Operating Expenses</th><th style="text-align:right;">Operating Profit</th></tr>
            </thead>
            <tbody>
              ${c.stores.map(s => `
                <tr>
                  <td><strong>${esc(s.locationName)}</strong></td>
                  <td style="text-align:right;">${esc(fmt(s.netSales))}</td>
                  <td style="text-align:right;">${esc(fmt(s.cogs))}</td>
                  <td style="text-align:right;color:#059669;">${esc(fmt(s.grossProfit))}</td>
                  <td style="text-align:right;">${esc(fmt(s.storeExpenses))}</td>
                  <td style="text-align:right;font-weight:600;">${esc(fmt(s.operatingProfit))}</td>
                </tr>
              `).join('')}
              <tr style="background:#FFFBEB;">
                <td><strong>Head Office Expenses (Unallocated — CJ-32 Open)</strong></td>
                <td style="text-align:right;">—</td>
                <td style="text-align:right;">—</td>
                <td style="text-align:right;">—</td>
                <td style="text-align:right;color:#DC2626;font-weight:600;">${esc(fmt(t.headOfficeExpenses))}</td>
                <td style="text-align:right;color:#DC2626;">-${esc(fmt(t.headOfficeExpenses))}</td>
              </tr>
              <tr style="background:#F8FAFC;font-weight:700;">
                <td><strong>Consolidated Total</strong></td>
                <td style="text-align:right;">${esc(fmt(t.netSales))}</td>
                <td style="text-align:right;">${esc(fmt(t.cogs))}</td>
                <td style="text-align:right;color:#059669;">${esc(fmt(t.grossProfit))}</td>
                <td style="text-align:right;">${esc(fmt(t.storeExpenses + t.headOfficeExpenses))}</td>
                <td style="text-align:right;font-size:15px;">${esc(fmt(t.operatingProfit))}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderComparison(container) {
    const res = BOP.transactions.assembleStoreComparison(getPeriodOpts());
    if (!res.ok) return renderBlocked(container, res.error);
    const stores = res.data;
    container.innerHTML = `
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Store Comparison (Same Period, Single Formula Authority)</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr>
                <th>Store</th><th style="text-align:right;">Invoices</th><th style="text-align:right;">ATV (Provisional)</th><th style="text-align:right;">Net Sales</th><th style="text-align:right;">Gross Profit</th><th style="text-align:right;">Gross Margin</th><th style="text-align:right;">Store Exp</th><th style="text-align:right;">Operating Profit</th>
              </tr>
            </thead>
            <tbody>
              ${stores.map(s => `
                <tr>
                  <td><strong>${esc(s.locationName)}</strong></td>
                  <td style="text-align:right;">${s.invoiceCount}</td>
                  <td style="text-align:right;">${esc(fmt(s.avgTransactionValue))}</td>
                  <td style="text-align:right;">${esc(fmt(s.netSales))}</td>
                  <td style="text-align:right;color:#059669;">${esc(fmt(s.grossProfit))}</td>
                  <td style="text-align:right;">${s.grossMarginPct !== null ? s.grossMarginPct + '%' : '—'}</td>
                  <td style="text-align:right;">${esc(fmt(s.storeExpenses))}</td>
                  <td style="text-align:right;font-weight:700;">${esc(fmt(s.operatingProfit))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderStoreSales(container) {
    const opts = getPeriodOpts();
    const perm = BOP.transactions.assertPerformancePermission(opts.actorRoleId, 'STORE_SALES', { locationId: selectedStoreId, assignedStoreId: opts.assignedStoreId });
    if (!perm.ok) return renderBlocked(container, perm.error);

    const state = BOP.getState();
    const stores = (state.locations || []).filter(l => l.type === 'Store');
    const rows = stores.map(st => BOP.calculations.calculateStoreProfitability(state, st.id, { fromDate: opts.fromDate, toDate: opts.toDate }));

    container.innerHTML = `
      <div style="margin-bottom:12px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>Store-wise Sales (PL-015..PL-018):</strong> Tax collected is shown for exclusion transparency only. ATV = Net Sales ÷ Invoice Count (Provisional).
      </div>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Store-wise Sales Summary</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Store</th><th style="text-align:right;">Invoices</th><th style="text-align:right;">Gross Sales</th><th style="text-align:right;">Discounts</th><th style="text-align:right;">Returns</th><th style="text-align:right;">Net Sales</th><th style="text-align:right;">Tax (Excl.)</th><th style="text-align:right;">ATV (Prov.)</th></tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td><strong>${esc(r.locationName)}</strong></td>
                  <td style="text-align:right;">${r.invoiceCount}</td>
                  <td style="text-align:right;">${esc(fmt(r.grossSales))}</td>
                  <td style="text-align:right;color:#DC2626;">-${esc(fmt(r.discounts))}</td>
                  <td style="text-align:right;color:#DC2626;">-${esc(fmt(r.returns))}</td>
                  <td style="text-align:right;font-weight:700;">${esc(fmt(r.netSales))}</td>
                  <td style="text-align:right;color:#64748B;">${esc(fmt(r.taxCollected))}</td>
                  <td style="text-align:right;">${esc(fmt(r.avgTransactionValue))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderStoreInventory(container) {
    const res = BOP.transactions.getStoreInventoryContext(getPeriodOpts());
    if (!res.ok) return renderBlocked(container, res.error);
    const rows = res.data;
    container.innerHTML = `
      <div style="margin-bottom:12px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>As-Of Snapshot (PL-019 / PL-031):</strong> Inventory value is strictly CM-07 cost basis (FIFO Assumed), never selling price. Distinct from period flow metrics.
      </div>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Store-wise Inventory Performance Context</h3>
          <span style="font-size:12px;color:#64748B;">${esc(rows[0] ? rows[0].snapshotLabel : '')}</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Location</th><th>Type</th><th style="text-align:right;">Available</th><th style="text-align:right;">Reserved</th><th style="text-align:right;">Damaged</th><th style="text-align:right;">Hold</th><th style="text-align:right;">Total On Hand</th><th style="text-align:right;">Cost-Basis Value</th></tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td><strong>${esc(r.locationName)}</strong></td>
                  <td><span class="status-badge">${esc(r.locationType)}</span></td>
                  <td style="text-align:right;">${r.availableQty}</td>
                  <td style="text-align:right;">${r.reservedQty}</td>
                  <td style="text-align:right;">${r.damagedQty}</td>
                  <td style="text-align:right;">${r.holdQty}</td>
                  <td style="text-align:right;font-weight:600;">${r.totalOnHand}</td>
                  <td style="text-align:right;font-weight:700;">${esc(fmt(r.inventoryValueCostBasis))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderHistory(container) {
    const res = BOP.transactions.getStoreTransactionHistory(selectedStoreId, getPeriodOpts());
    if (!res.ok) return renderBlocked(container, res.error);
    const items = res.data;
    container.innerHTML = `
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Store Transaction History (Read-Only P&amp;L Drill)</h3>
          <span style="font-size:12px;color:#64748B;">${items.length} Source Facts</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Date</th><th>Source</th><th>Type</th><th>Reference</th><th style="text-align:right;">Net Sales Impact</th><th style="text-align:right;">COGS Impact</th><th style="text-align:right;">Expense Impact</th><th>Drill</th></tr>
            </thead>
            <tbody>
              ${items.length === 0 ? '<tr><td colspan="8" style="text-align:center;padding:24px;color:#64748B;">No transactions in selected store/period.</td></tr>' : items.map(it => `
                <tr>
                  <td>${esc(it.date)}</td>
                  <td><span class="status-badge">${esc(it.sourceModule)}</span></td>
                  <td>${esc(it.type)}</td>
                  <td><strong>${esc(it.reference)}</strong></td>
                  <td style="text-align:right;">${esc(fmt(it.netSalesImpact))}</td>
                  <td style="text-align:right;">${esc(fmt(it.cogsImpact))}</td>
                  <td style="text-align:right;">${esc(fmt(it.expenseImpact))}</td>
                  <td><a href="${esc(it.href)}" class="btn btn-outline btn-sm">Open Source</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function exportCsv() {
    const res = BOP.transactions.exportPerformanceReport(getPeriodOpts());
    if (!res.ok) return BOP.ui.showToast(res.error, 'error');
    const stores = res.data.consolidated.stores;
    const lines = ['Store,Invoices,Gross Sales,Discounts,Returns,Net Sales,COGS,Gross Profit,Store Expenses,Operating Profit'];
    stores.forEach(s => {
      lines.push(`"${s.locationName}",${s.invoiceCount},${s.grossSales},${s.discounts},${s.returns},${s.netSales},${s.cogs},${s.grossProfit},${s.storeExpenses},${s.operatingProfit}`);
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cj-bop-store-pnl-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    BOP.ui.showToast('Exported Store Performance & P&L CSV', 'success');
  }

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    initSelectors();
    setupTabs();
    render();

    document.getElementById('btn-cm13-apply').addEventListener('click', () => {
      fromDate = document.getElementById('cm13-from-date').value;
      toDate = document.getElementById('cm13-to-date').value;
      if (fromDate && toDate && fromDate > toDate) {
        return BOP.ui.showToast('From Date cannot be after To Date (PLV-001).', 'error');
      }
      render();
    });

    document.getElementById('btn-cm13-clear').addEventListener('click', () => {
      fromDate = '';
      toDate = '';
      document.getElementById('cm13-from-date').value = '';
      document.getElementById('cm13-to-date').value = '';
      render();
    });

    document.getElementById('btn-cm13-export').addEventListener('click', exportCsv);
  });
})();
