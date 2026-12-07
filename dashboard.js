(function () {
  'use strict';

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  const fmt = (v) => BOP.calculations.formatCurrency(v || 0);

  let activeTab = 'org-dashboard';
  let activeActorId = 'USR-001';
  let fromDate = '';
  let toDate = '';
  let selectedLocationId = '';
  let selectedCategory = '';
  let selectedReportType = 'SALES';

  function getActiveActor() {
    const state = BOP.getState();
    const users = state.users || [];
    return users.find(u => u.id === activeActorId) || users[0];
  }

  function getAssignedStoreId(actor) {
    if (!actor) return 'LOC-ST-01';
    if (actor.locationId && actor.locationId !== 'HEAD_OFFICE') return actor.locationId;
    return 'LOC-ST-01';
  }

  function initSelectors() {
    const state = BOP.getState();
    const users = state.users || [];
    const actorSel = document.getElementById('cm14-actor-select');
    const owner = users.find(u => u.roleCode === 'BR-01');
    if (owner) activeActorId = owner.id;

    actorSel.innerHTML = users.map(u => `<option value="${esc(u.id)}" ${u.id === activeActorId ? 'selected' : ''}>${esc(u.name)} (${esc(u.roleCode)})</option>`).join('');
    actorSel.addEventListener('change', () => {
      activeActorId = actorSel.value;
      const actor = getActiveActor();
      if (actor && (actor.roleCode === 'BR-04' || actor.roleCode === 'BR-07')) {
        if (activeTab === 'org-dashboard') activeTab = actor.roleCode === 'BR-04' ? 'store-dashboard' : 'reports';
        selectedLocationId = getAssignedStoreId(actor);
        document.getElementById('cm14-location').value = selectedLocationId;
      } else if (actor && actor.roleCode === 'BR-05') {
        activeTab = 'reports';
        selectedReportType = 'INVENTORY';
        document.getElementById('cm14-rep-type').value = 'INVENTORY';
      } else if (actor && actor.roleCode === 'BR-06') {
        activeTab = 'reports';
        selectedReportType = 'PURCHASE';
        document.getElementById('cm14-rep-type').value = 'PURCHASE';
      }
      updateActorHeader();
      render();
    });

    const locSel = document.getElementById('cm14-location');
    const locs = (state.locations || []).filter(l => l.type === 'Store' || l.type === 'Warehouse');
    locSel.innerHTML = `<option value="">All Locations</option>` + locs.map(l => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('');

    const catSel = document.getElementById('cm14-category');
    const cats = state.categories || [];
    catSel.innerHTML = `<option value="">All Categories</option>` + cats.map(c => `<option value="${esc(c.name || c)}">${esc(c.name || c)}</option>`).join('');

    updateActorHeader();
  }

  function updateActorHeader() {
    const actor = getActiveActor();
    if (!actor) return;
    document.getElementById('cm14-user-name').textContent = actor.name;
    document.getElementById('cm14-user-role').textContent = `${actor.roleName || actor.roleCode} (${actor.roleCode})`;
    document.getElementById('cm14-avatar').textContent = actor.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

    const pubBtn = document.getElementById('btn-cm14-publish');
    if (pubBtn) pubBtn.style.display = actor.roleCode === 'BR-01' ? '' : 'none';

    const expBtn = document.getElementById('btn-cm14-export');
    const canExport = BOP.transactions.assertReportingPermission(actor.roleCode, 'EXPORT', { reportType: selectedReportType }).ok;
    if (expBtn) expBtn.style.display = (activeTab === 'reports' && canExport) ? '' : 'none';

    const banner = document.getElementById('cm14-role-banner');
    if (['BR-04', 'BR-05', 'BR-06', 'BR-07', 'BR-02'].includes(actor.roleCode)) {
      banner.style.display = 'block';
      banner.style.background = '#EFF6FF';
      banner.style.color = '#1E40AF';
      banner.style.border = '1px solid #BFDBFE';
      const notes = {
        'BR-02': 'Org Admin (BR-02): View & Maintain Definitions (G) within standard catalogue; no default Export.',
        'BR-04': `Store Manager (BR-04): Scoped to assigned store (${getAssignedStoreId(actor)}) across Store Dashboard and reports.`,
        'BR-05': 'Inventory Executive (BR-05): Limited to Inventory & Stock Movement reports (§10.1).',
        'BR-06': 'Procurement (BR-06): Limited to Purchase & GRN reports (§10.1).',
        'BR-07': 'Sales Executive (BR-07): View-only Sales / Product / Category reports for assigned store; no Export.'
      };
      banner.textContent = notes[actor.roleCode];
    } else {
      banner.style.display = 'none';
    }
  }

  function setupTabs() {
    const tabParam = new URLSearchParams(window.location.search).get('tab');
    if (tabParam && ['org-dashboard', 'store-dashboard', 'reports'].includes(tabParam)) {
      activeTab = tabParam;
    }
    document.querySelectorAll('.cm14-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        updateActorHeader();
        render();
      });
    });
  }

  function syncUIState() {
    document.querySelectorAll('.cm14-tab').forEach(btn => {
      const isAct = btn.getAttribute('data-tab') === activeTab;
      btn.className = `btn btn-sm cm14-tab ${isAct ? 'btn-primary' : 'btn-outline'}`;
    });
    document.getElementById('cm14-rep-type-wrap').style.display = activeTab === 'reports' ? '' : 'none';
    document.getElementById('cm14-cat-wrap').style.display = (activeTab === 'reports' && ['INVENTORY', 'PRODUCT', 'CATEGORY', 'EXPENSE'].includes(selectedReportType)) ? '' : 'none';
    updateActorHeader();
  }

  function getOpts() {
    const actor = getActiveActor();
    return {
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
      locationId: selectedLocationId || undefined,
      category: selectedCategory || undefined,
      actorRoleId: actor ? actor.roleCode : 'BR-01',
      assignedStoreId: getAssignedStoreId(actor)
    };
  }

  function renderBlocked(container, msg) {
    container.innerHTML = `<section class="card items-table-card" style="padding:28px;text-align:center;color:#991B1B;"><strong>Access Restricted (CJ-C3):</strong> ${esc(msg)}</section>`;
  }

  function render() {
    syncUIState();
    const container = document.getElementById('cm14-main-content');
    if (activeTab === 'org-dashboard') renderOrgDashboard(container);
    else if (activeTab === 'store-dashboard') renderStoreDashboard(container);
    else if (activeTab === 'reports') renderOperationalReport(container);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderOrgDashboard(container) {
    const res = BOP.transactions.assembleOrganisationDashboard(getOpts());
    if (!res.ok) return renderBlocked(container, res.error);
    const d = res.data;
    const t = d.profitability.totals;

    container.innerHTML = `
      <div style="margin-bottom:14px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>Organisation Dashboard (Blueprint M1):</strong> Net Sales, GP, and OP are consumed from <strong>CM-13</strong>. Inventory value is <strong>CM-07</strong> cost basis (FIFO Assumed). Cash-flow is <strong>CM-12</strong> display only.
      </div>
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:18px;">
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Net Sales (CM-13)</span><span class="kpi-value">${esc(fmt(t.netSales))}</span></div><div class="kpi-icon-container blue"><i data-lucide="trending-up"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Gross Profit (CM-13)</span><span class="kpi-value" style="color:#059669;">${esc(fmt(t.grossProfit))}</span></div><div class="kpi-icon-container green"><i data-lucide="award"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Operating Profit (CM-13)</span><span class="kpi-value">${esc(fmt(t.operatingProfit))}</span></div><div class="kpi-icon-container"><i data-lucide="bar-chart-3"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Inventory (Cost Basis)</span><span class="kpi-value">${esc(fmt(d.inventoryValueCostBasis))}</span><span style="font-size:11px;color:#64748B;">${d.inventoryQty} units on hand</span></div><div class="kpi-icon-container"><i data-lucide="package"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Active Retail Stores</span><span class="kpi-value">${d.activeStoreCount}</span></div><div class="kpi-icon-container blue"><i data-lucide="store"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Business Alerts (CM-15)</span><span class="kpi-value">${d.alertSummary ? d.alertSummary.totalActive : (d.pendingPOs + d.pendingGRNs + d.lowStockCount)}</span><span style="font-size:11px;color:#64748B;">PO: ${d.pendingPOs} | GRN: ${d.pendingGRNs} | Trf: ${d.inTransitTransfers} | Low: ${d.lowStockCount} <a href="notifications.html" style="color:#2563EB;margin-left:4px;">Open Centre</a></span></div><div class="kpi-icon-container"><i data-lucide="bell"></i></div></div>
      </div>

      <section class="card items-table-card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Store Performance Summary (Consumed from CM-13 — Retail Stores Only)</h3>
          <a href="performance.html?tab=consolidated-pnl" class="btn btn-outline btn-sm">Open CM-13 Consolidated P&amp;L</a>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>Retail Store</th><th style="text-align:right;">Invoices</th><th style="text-align:right;">Net Sales</th><th style="text-align:right;">Gross Profit</th><th style="text-align:right;">Operating Profit</th></tr></thead>
            <tbody>
              ${d.profitability.stores.map(s => `
                <tr>
                  <td><strong>${esc(s.locationName)}</strong></td>
                  <td style="text-align:right;">${s.invoiceCount}</td>
                  <td style="text-align:right;">${esc(fmt(s.netSales))}</td>
                  <td style="text-align:right;color:#059669;">${esc(fmt(s.grossProfit))}</td>
                  <td style="text-align:right;font-weight:700;">${esc(fmt(s.operatingProfit))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Recent Completed Transactions (CM-10 Sales &amp; Returns — RI-033)</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>Date</th><th>Module</th><th>Type</th><th>Reference</th><th>Location</th><th style="text-align:right;">Amount (Excl. Tax)</th><th>Drill</th></tr></thead>
            <tbody>
              ${d.recentTransactions.map(tx => `
                <tr>
                  <td>${esc(tx.date)}</td>
                  <td><span class="status-badge">${esc(tx.module)}</span></td>
                  <td>${esc(tx.type)}</td>
                  <td><strong>${esc(tx.reference)}</strong></td>
                  <td>${esc(tx.locationName)}</td>
                  <td style="text-align:right;font-weight:600;">${esc(fmt(tx.amount))}</td>
                  <td><a href="${esc(tx.href)}" class="btn btn-outline btn-sm">Open</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderStoreDashboard(container) {
    const opts = getOpts();
    const storeId = (opts.actorRoleId === 'BR-04' || opts.actorRoleId === 'BR-07')
      ? opts.assignedStoreId
      : (selectedLocationId || 'LOC-ST-01');
    const res = BOP.transactions.assembleStoreDashboard(storeId, opts);
    if (!res.ok) return renderBlocked(container, res.error);
    const d = res.data;

    container.innerHTML = `
      <div style="margin-bottom:14px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>Store Dashboard (${esc(d.locationName)}):</strong> Scoped operational summary. Profitability tiles consume <strong>CM-13</strong>.
      </div>
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin-bottom:18px;">
        ${d.profitability ? `
          <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Store Net Sales (CM-13)</span><span class="kpi-value">${esc(fmt(d.profitability.netSales))}</span></div><div class="kpi-icon-container blue"><i data-lucide="trending-up"></i></div></div>
          <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Store Gross Profit (CM-13)</span><span class="kpi-value" style="color:#059669;">${esc(fmt(d.profitability.grossProfit))}</span></div><div class="kpi-icon-container green"><i data-lucide="award"></i></div></div>
          <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Store Operating Profit</span><span class="kpi-value">${esc(fmt(d.profitability.operatingProfit))}</span></div><div class="kpi-icon-container"><i data-lucide="bar-chart-3"></i></div></div>
        ` : ''}
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Store Inventory (Cost Basis)</span><span class="kpi-value">${esc(fmt(d.inventoryValueCostBasis))}</span><span style="font-size:11px;color:#64748B;">${d.inventoryQty} units</span></div><div class="kpi-icon-container"><i data-lucide="package"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Pending GRNs / In-Transit</span><span class="kpi-value">${d.pendingGRNs} / ${d.inTransitIn}</span></div><div class="kpi-icon-container"><i data-lucide="truck"></i></div></div>
      </div>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Recent Store Sales (CM-10)</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>Date</th><th>Reference</th><th>Type</th><th style="text-align:right;">Amount (Excl. Tax)</th><th>Drill</th></tr></thead>
            <tbody>
              ${d.recentTransactions.length === 0 ? '<tr><td colspan="5" style="text-align:center;padding:20px;color:#64748B;">No recent sales for this location.</td></tr>' : d.recentTransactions.map(tx => `
                <tr>
                  <td>${esc(tx.date)}</td>
                  <td><strong>${esc(tx.reference)}</strong></td>
                  <td>${esc(tx.type)}</td>
                  <td style="text-align:right;font-weight:600;">${esc(fmt(tx.amount))}</td>
                  <td><a href="${esc(tx.href)}" class="btn btn-outline btn-sm">Open</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderOperationalReport(container) {
    const opts = getOpts();

    if (selectedReportType === 'COMPARISON_SHELL') {
      const res = BOP.transactions.presentProfitabilityReport('COMPARISON', opts);
      if (!res.ok) return renderBlocked(container, res.error);
      container.innerHTML = `
        <div style="margin-bottom:12px;padding:10px 14px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;font-size:12.5px;color:#1E40AF;display:flex;justify-content:space-between;align-items:center;">
          <span><strong>CM-13 Store Comparison Shell (RI-027):</strong> Consuming CM-13 directly with zero formula fork.</span>
          <a href="performance.html?tab=comparison" class="btn btn-primary btn-sm">Open in CM-13</a>
        </div>
        <section class="card items-table-card">
          <div class="table-scroll-container">
            <table class="items-table inventory-table">
              <thead><tr><th>Retail Store</th><th style="text-align:right;">Invoices</th><th style="text-align:right;">Net Sales</th><th style="text-align:right;">Gross Profit</th><th style="text-align:right;">Store Expenses</th><th style="text-align:right;">Operating Profit</th></tr></thead>
              <tbody>
                ${res.data.map(s => `
                  <tr><td><strong>${esc(s.locationName)}</strong></td><td style="text-align:right;">${s.invoiceCount}</td><td style="text-align:right;">${esc(fmt(s.netSales))}</td><td style="text-align:right;color:#059669;">${esc(fmt(s.grossProfit))}</td><td style="text-align:right;">${esc(fmt(s.storeExpenses))}</td><td style="text-align:right;font-weight:700;">${esc(fmt(s.operatingProfit))}</td></tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      `;
      return;
    }

    if (selectedReportType === 'PROFITABILITY_SHELL') {
      const res = BOP.transactions.presentProfitabilityReport('CONSOLIDATED', opts);
      if (!res.ok) return renderBlocked(container, res.error);
      const t = res.data.totals;
      container.innerHTML = `
        <div style="margin-bottom:12px;padding:10px 14px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;font-size:12.5px;color:#1E40AF;display:flex;justify-content:space-between;align-items:center;">
          <span><strong>CM-13 Profitability Shell (RI-032):</strong> Presenting CM-13 Consolidated P&amp;L unchanged. HO expenses separate (CJ-32 Open).</span>
          <a href="performance.html?tab=consolidated-pnl" class="btn btn-primary btn-sm">Open in CM-13</a>
        </div>
        <section class="card items-table-card">
          <div class="table-scroll-container">
            <table class="items-table inventory-table">
              <thead><tr><th>Location / Section</th><th style="text-align:right;">Net Sales</th><th style="text-align:right;">COGS</th><th style="text-align:right;">Gross Profit</th><th style="text-align:right;">Expenses</th><th style="text-align:right;">Operating Profit</th></tr></thead>
              <tbody>
                ${res.data.stores.map(s => `<tr><td><strong>${esc(s.locationName)}</strong></td><td style="text-align:right;">${esc(fmt(s.netSales))}</td><td style="text-align:right;">${esc(fmt(s.cogs))}</td><td style="text-align:right;color:#059669;">${esc(fmt(s.grossProfit))}</td><td style="text-align:right;">${esc(fmt(s.storeExpenses))}</td><td style="text-align:right;font-weight:600;">${esc(fmt(s.operatingProfit))}</td></tr>`).join('')}
                <tr style="background:#FFFBEB;"><td><strong>Head Office Expenses (Unallocated)</strong></td><td style="text-align:right;">—</td><td style="text-align:right;">—</td><td style="text-align:right;">—</td><td style="text-align:right;color:#DC2626;">${esc(fmt(t.headOfficeExpenses))}</td><td style="text-align:right;color:#DC2626;">-${esc(fmt(t.headOfficeExpenses))}</td></tr>
                <tr style="background:#F8FAFC;font-weight:700;"><td><strong>Consolidated Total</strong></td><td style="text-align:right;">${esc(fmt(t.netSales))}</td><td style="text-align:right;">${esc(fmt(t.cogs))}</td><td style="text-align:right;color:#059669;">${esc(fmt(t.grossProfit))}</td><td style="text-align:right;">${esc(fmt(t.storeExpenses + t.headOfficeExpenses))}</td><td style="text-align:right;">${esc(fmt(t.operatingProfit))}</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      `;
      return;
    }

    const res = BOP.transactions.assembleOperationalReport(selectedReportType, opts);
    if (!res.ok) return renderBlocked(container, res.error);
    const rows = res.data.rows;

    let head = '';
    let body = '';
    if (selectedReportType === 'SALES') {
      head = '<tr><th>Date</th><th>Type</th><th>Reference</th><th>Location</th><th>Customer</th><th style="text-align:right;">Gross</th><th style="text-align:right;">Discount</th><th style="text-align:right;">Return</th><th style="text-align:right;">Tax (Excl.)</th><th>Drill</th></tr>';
      body = rows.map(r => `<tr><td>${esc(r.date)}</td><td>${esc(r.type)}</td><td><strong>${esc(r.reference)}</strong></td><td>${esc(r.locationName)}</td><td>${esc(r.customerName)}</td><td style="text-align:right;">${esc(fmt(r.grossAmount))}</td><td style="text-align:right;">${esc(fmt(r.discountAmount))}</td><td style="text-align:right;color:#DC2626;">${esc(fmt(r.returnAmount))}</td><td style="text-align:right;color:#64748B;">${esc(fmt(r.taxExcluded))}</td><td><a href="${esc(r.href)}" class="btn btn-outline btn-sm">Open</a></td></tr>`).join('');
    } else if (selectedReportType === 'INVENTORY') {
      head = '<tr><th>SKU</th><th>Product</th><th>Category</th><th>Location</th><th style="text-align:right;">Avail</th><th style="text-align:right;">Res</th><th style="text-align:right;">Dmg/Hold</th><th style="text-align:right;">Cost-Basis Value</th><th>Alert</th></tr>';
      body = rows.map(r => `<tr><td><strong>${esc(r.sku)}</strong></td><td>${esc(r.productName)}</td><td>${esc(r.category)}</td><td>${esc(r.locationName)}</td><td style="text-align:right;">${r.available}</td><td style="text-align:right;">${r.reserved}</td><td style="text-align:right;">${r.damaged + r.hold}</td><td style="text-align:right;font-weight:600;">${esc(fmt(r.costBasisValue))}</td><td>${r.isLowStock ? '<span class="status-badge warning">Low Stock</span>' : '<span class="status-badge completed">OK</span>'}</td></tr>`).join('');
    } else if (selectedReportType === 'MOVEMENT') {
      head = '<tr><th>Date</th><th>Movement Type</th><th>Reference</th><th>SKU</th><th>Location</th><th>Bucket</th><th style="text-align:right;">Qty Change</th><th>Note</th></tr>';
      body = rows.map(r => `<tr><td>${esc(r.date)}</td><td><span class="status-badge">${esc(r.type)}</span></td><td><strong>${esc(r.reference)}</strong></td><td>${esc(r.sku)}</td><td>${esc(r.locationName)}</td><td>${esc(r.bucket)}</td><td style="text-align:right;font-weight:600;">${r.qtyChange}</td><td>${esc(r.note)}</td></tr>`).join('');
    } else if (selectedReportType === 'PURCHASE') {
      head = '<tr><th>Doc Type</th><th>Date</th><th>Reference</th><th>Supplier</th><th>Status</th><th style="text-align:right;">Ordered</th><th style="text-align:right;">Received</th><th style="text-align:right;">Amount</th><th>Drill</th></tr>';
      body = rows.map(r => `<tr><td><span class="status-badge">${esc(r.docType)}</span></td><td>${esc(r.date)}</td><td><strong>${esc(r.reference)}</strong></td><td>${esc(r.supplierName)}</td><td>${esc(r.status)}</td><td style="text-align:right;">${r.orderedQty}</td><td style="text-align:right;">${r.receivedQty}</td><td style="text-align:right;font-weight:600;">${esc(fmt(r.amount))}</td><td><a href="${esc(r.href)}" class="btn btn-outline btn-sm">Open</a></td></tr>`).join('');
    } else if (selectedReportType === 'PRODUCT') {
      head = '<tr><th>SKU</th><th>Product Name</th><th>Category</th><th style="text-align:right;">Qty Sold</th><th style="text-align:right;">Gross Sales (Excl. Tax)</th></tr>';
      body = rows.map(r => `<tr><td><strong>${esc(r.sku)}</strong></td><td>${esc(r.productName)}</td><td>${esc(r.category)}</td><td style="text-align:right;">${r.qtySold}</td><td style="text-align:right;font-weight:600;">${esc(fmt(r.grossSales))}</td></tr>`).join('');
    } else if (selectedReportType === 'CATEGORY') {
      head = '<tr><th>Category (CJ-07 Open)</th><th style="text-align:right;">SKUs Sold</th><th style="text-align:right;">Total Qty Sold</th><th style="text-align:right;">Gross Sales (Excl. Tax)</th></tr>';
      body = rows.map(r => `<tr><td><strong>${esc(r.category)}</strong></td><td style="text-align:right;">${r.skuCount}</td><td style="text-align:right;">${r.qtySold}</td><td style="text-align:right;font-weight:600;">${esc(fmt(r.grossSales))}</td></tr>`).join('');
    } else if (selectedReportType === 'EXPENSE') {
      head = '<tr><th>Date</th><th>Expense #</th><th>Attribution</th><th>Category</th><th>Payment Status</th><th style="text-align:right;">Amount</th><th>Drill</th></tr>';
      body = rows.map(r => `<tr><td>${esc(r.date)}</td><td><strong>${esc(r.expenseNumber)}</strong></td><td>${esc(r.attribution)}</td><td>${esc(r.category)}</td><td><span class="status-badge ${r.paymentStatus === 'Paid' ? 'completed' : 'warning'}">${esc(r.paymentStatus)}</span></td><td style="text-align:right;font-weight:600;">${esc(fmt(r.amount))}</td><td><a href="${esc(r.href)}" class="btn btn-outline btn-sm">Open</a></td></tr>`).join('');
    }

    container.innerHTML = `
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">${esc(selectedReportType)} Report (${rows.length} rows)</h3>
          <span style="font-size:12px;color:#64748B;">Transfers excluded from sales/purchases (RI-006)</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>${head}</thead>
            <tbody>${rows.length === 0 ? '<tr><td colspan="10" style="text-align:center;padding:24px;color:#64748B;">No records match the current filters.</td></tr>' : body}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  function exportReport() {
    const opts = getOpts();
    if (selectedReportType === 'COMPARISON_SHELL' || selectedReportType === 'PROFITABILITY_SHELL') {
      const pRes = BOP.transactions.exportPerformanceReport(opts);
      if (!pRes.ok) return BOP.ui.showToast(pRes.error, 'error');
      BOP.ui.showToast('Exported CM-13 Profitability report', 'success');
      return;
    }
    const res = BOP.transactions.exportOperationalReport(selectedReportType, opts);
    if (!res.ok) return BOP.ui.showToast(res.error, 'error');
    const rows = res.data.rows;
    if (!rows.length) return BOP.ui.showToast('No rows to export.', 'info');
    const cols = Object.keys(rows[0]).filter(k => k !== 'href');
    const csv = [cols.join(',')].concat(rows.map(r => cols.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cj-bop-${selectedReportType.toLowerCase()}-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    BOP.ui.showToast(`Exported ${selectedReportType} report (${rows.length} rows)`, 'success');
  }

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    initSelectors();
    setupTabs();
    render();

    document.getElementById('cm14-rep-type').addEventListener('change', (e) => {
      selectedReportType = e.target.value;
      render();
    });

    document.getElementById('btn-cm14-apply').addEventListener('click', () => {
      fromDate = document.getElementById('cm14-from-date').value;
      toDate = document.getElementById('cm14-to-date').value;
      selectedLocationId = document.getElementById('cm14-location').value;
      selectedCategory = document.getElementById('cm14-category').value;
      if (fromDate && toDate && fromDate > toDate) {
        return BOP.ui.showToast('From Date cannot be after To Date (RIV-001).', 'error');
      }
      render();
    });

    document.getElementById('btn-cm14-clear').addEventListener('click', () => {
      fromDate = '';
      toDate = '';
      selectedLocationId = '';
      selectedCategory = '';
      document.getElementById('cm14-from-date').value = '';
      document.getElementById('cm14-to-date').value = '';
      document.getElementById('cm14-location').value = '';
      document.getElementById('cm14-category').value = '';
      render();
    });

    document.getElementById('btn-cm14-export').addEventListener('click', exportReport);

    document.getElementById('btn-cm14-publish').addEventListener('click', () => {
      const actor = getActiveActor();
      const res = BOP.transactions.publishOrgDashboard({ actorRoleId: actor ? actor.roleCode : 'BR-01' });
      if (!res.ok) return BOP.ui.showToast(res.error, 'error');
      BOP.ui.showToast('Standard Organisation Dashboard published (BR-01).', 'success');
    });
  });
})();
