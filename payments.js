(function () {
  'use strict';

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  const fmt = (v) => BOP.calculations.formatCurrency(v || 0);

  let activeTab = 'overview';
  let activeActorId = 'USR-008';
  let selectedDetailRecord = null;

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function getActiveActor() {
    const state = BOP.getState();
    const users = state.users || [];
    return users.find(u => u.id === activeActorId) || users.find(u => u.roleCode === 'BR-08') || users[0];
  }

  function initActorSelector() {
    const state = BOP.getState();
    const sel = document.getElementById('cm12-actor-select');
    if (!sel) return;
    const users = state.users || [];
    const defaultFin = users.find(u => u.roleCode === 'BR-08');
    if (defaultFin) activeActorId = defaultFin.id;

    sel.innerHTML = users.map(u => `<option value="${esc(u.id)}" ${u.id === activeActorId ? 'selected' : ''}>${esc(u.name)} (${esc(u.roleCode)})</option>`).join('');
    sel.addEventListener('change', () => {
      activeActorId = sel.value;
      updateActorHeader();
      render();
    });
    updateActorHeader();
  }

  function updateActorHeader() {
    const actor = getActiveActor();
    if (!actor) return;
    document.getElementById('cm12-user-name').textContent = actor.name;
    document.getElementById('cm12-user-role').textContent = `${actor.roleName || actor.roleCode} (${actor.roleCode})`;
    const initials = actor.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
    document.getElementById('cm12-avatar').textContent = initials;

    const banner = document.getElementById('cm12-role-banner');
    const permView = BOP.transactions.assertFinancePermission(actor.roleCode, 'VIEW');
    if (!permView.ok) {
      banner.style.display = 'block';
      banner.style.background = '#FEF2F2';
      banner.style.color = '#991B1B';
      banner.style.border = '1px solid #FECACA';
      banner.textContent = permView.error;
    } else if (['BR-09', 'BR-06', 'BR-07', 'BR-02'].includes(actor.roleCode)) {
      banner.style.display = 'block';
      banner.style.background = '#EFF6FF';
      banner.style.color = '#1E40AF';
      banner.style.border = '1px solid #BFDBFE';
      banner.textContent = `${actor.roleCode} (${actor.roleName}) has restricted View/Scope access in CM-12 (CJ-C3). FinOps mutations require BR-08 (or BR-04 for Store Expense).`;
    } else {
      banner.style.display = 'none';
    }
  }

  function setupTabs() {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['overview', 'payments', 'receivables', 'payables', 'expenses', 'refunds', 'cash'].includes(tabParam)) {
      activeTab = tabParam;
    }

    document.querySelectorAll('.cm12-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        render();
      });
    });
  }

  function syncTabButtons() {
    document.querySelectorAll('.cm12-tab').forEach(btn => {
      const isAct = btn.getAttribute('data-tab') === activeTab;
      btn.className = `btn btn-sm cm12-tab ${isAct ? 'btn-primary' : 'btn-outline'}`;
    });
    document.querySelectorAll('.sidebar-nav a[href^="payments.html?tab="]').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `payments.html?tab=${activeTab}`);
    });
  }

  function render() {
    syncTabButtons();
    const container = document.getElementById('cm12-main-content');
    const actor = getActiveActor();
    const perm = BOP.transactions.assertFinancePermission(actor.roleCode, 'VIEW');
    if (!perm.ok) {
      container.innerHTML = `<div class="card"><div class="card-body" style="padding:32px;text-align:center;color:#991B1B;"><strong>Access Restricted:</strong> ${esc(perm.error)}</div></div>`;
      return;
    }

    if (activeTab === 'overview') renderOverview(container);
    else if (activeTab === 'payments') renderPaymentRegister(container);
    else if (activeTab === 'receivables') renderReceivables(container);
    else if (activeTab === 'payables') renderPayables(container);
    else if (activeTab === 'expenses') renderExpenseRegister(container);
    else if (activeTab === 'refunds') renderRefundRegister(container);
    else if (activeTab === 'cash') renderStoreCashSummary(container);

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderOverview(container) {
    const ov = BOP.transactions.getFinanceOverview();
    const cf = ov.cashFlow;
    container.innerHTML = `
      <div style="margin-bottom:14px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>Accounts overview:</strong> Tracks cash movements, receivables, payables, and expense recognition. This is not store profit, bank reconciliation, or a full ledger.
      </div>
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:20px;">
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Cash Receipts Inflow</span>
            <span class="kpi-value" style="color:#059669;">${esc(fmt(cf.receiptsIn))}</span>
          </div>
          <div class="kpi-icon-container green"><i data-lucide="arrow-down-left"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Total Cash Outflow</span>
            <span class="kpi-value" style="color:#DC2626;">${esc(fmt(cf.totalOutflow))}</span>
            <span style="font-size:11px;color:#64748B;">Sup: ${esc(fmt(cf.supplierPaymentsOut))} | Ref: ${esc(fmt(cf.refundsOut))} | Paid Exp: ${esc(fmt(cf.paidExpensesOut))}</span>
          </div>
          <div class="kpi-icon-container"><i data-lucide="arrow-up-right"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Net Ops Cash Movement</span>
            <span class="kpi-value">${esc(fmt(cf.netCashMovement))}</span>
          </div>
          <div class="kpi-icon-container blue"><i data-lucide="wallet"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Customer Receivables (${ov.receivableCount})</span>
            <span class="kpi-value" style="color:#D97706;">${esc(fmt(ov.totalCustomerReceivable))}</span>
          </div>
          <div class="kpi-icon-container"><i data-lucide="users"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Supplier Payables (${ov.payableCount})</span>
            <span class="kpi-value" style="color:#B45309;">${esc(fmt(ov.totalSupplierPayable))}</span>
          </div>
          <div class="kpi-icon-container"><i data-lucide="truck"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Expenses Recognised (Total)</span>
            <span class="kpi-value">${esc(fmt(ov.expensesSummary.totalExpenses))}</span>
            <span style="font-size:11px;color:#64748B;">Unpaid (non-cash): ${esc(fmt(cf.unpaidExpensesExcluded))}</span>
          </div>
          <div class="kpi-icon-container"><i data-lucide="receipt"></i></div>
        </div>
      </div>
    `;
  }

  function renderPaymentRegister(container) {
    const state = BOP.getState();
    const payments = (state.payments || []).filter(p => p.type !== 'Sales Refund');
    container.innerHTML = `
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Payment Register (Receipts &amp; Supplier Payments)</h3>
          <span style="font-size:12px;color:#64748B;">${payments.length} Posted Entries</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr>
                <th>Payment #</th><th>Date</th><th>Type</th><th>Party</th><th>Reference</th><th>Mode</th><th>Direction</th><th style="text-align:right;">Amount</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${payments.length === 0 ? '<tr><td colspan="9" style="text-align:center;padding:24px;color:#64748B;">No payments recorded.</td></tr>' : payments.map(p => `
                <tr>
                  <td><strong>${esc(p.paymentNumber)}</strong></td>
                  <td>${esc(p.date)}</td>
                  <td>${esc(p.type)}</td>
                  <td>${esc(p.partyName)}</td>
                  <td>${esc(p.referenceNumber || '-')}</td>
                  <td><span class="status-badge">${esc(p.mode)}</span></td>
                  <td><span class="status-badge ${p.direction === 'Inflow' ? 'completed' : 'warning'}">${esc(p.direction)}</span></td>
                  <td style="text-align:right;font-weight:600;">${esc(fmt(p.amount))}</td>
                  <td><button type="button" class="btn btn-outline btn-sm btn-view-tx" data-kind="payment" data-id="${esc(p.id)}">Details</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
    bindDetailButtons(container);
  }

  function renderReceivables(container) {
    const list = BOP.transactions.getCustomerReceivables();
    container.innerHTML = `
      <div style="margin-bottom:12px;padding:10px 14px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;font-size:12.5px;color:#92400E;">
        <strong>Note:</strong> Shows open balances only. Credit accounts, instalments, and credit notes are not available in this demo.
      </div>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Customer receivables</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Customer</th><th>Phone</th><th>Status / Note</th><th style="text-align:right;">Outstanding Balance</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${list.length === 0 ? '<tr><td colspan="5" style="text-align:center;padding:24px;color:#64748B;">No outstanding customer receivables.</td></tr>' : list.map(r => `
                <tr>
                  <td><strong>${esc(r.customerName)}</strong></td>
                  <td>${esc(r.phone || '-')}</td>
                  <td><span class="status-badge">${esc(r.status)}</span></td>
                  <td style="text-align:right;font-weight:700;color:#B45309;">${esc(fmt(r.outstanding))}</td>
                  <td><button type="button" class="btn btn-outline btn-sm btn-collect-cust" data-cid="${esc(r.customerId || '')}" data-inv="${esc(r.invoiceNumber || '')}" data-amt="${esc(r.outstanding)}">Collect Receipt</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
    container.querySelectorAll('.btn-collect-cust').forEach(btn => {
      btn.addEventListener('click', () => {
        openCustReceiptModal(btn.getAttribute('data-cid'), btn.getAttribute('data-inv'), btn.getAttribute('data-amt'));
      });
    });
  }

  function renderPayables(container) {
    const state = BOP.getState();
    const list = BOP.transactions.getSupplierPayables();
    const obligations = BOP.transactions.getSupplierGrnPayables();
    container.innerHTML = `
      <section class="card items-table-card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Supplier payables</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Supplier</th><th>Status</th><th style="text-align:right;">Payable Balance</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${list.map(p => `
                <tr>
                  <td><strong>${esc(p.supplierName)}</strong></td>
                  <td><span class="status-badge ${p.status === 'Active' ? 'completed' : 'warning'}">${esc(p.status)}</span></td>
                  <td style="text-align:right;font-weight:700;">${esc(p.label)}</td>
                  <td><button type="button" class="btn btn-outline btn-sm btn-pay-sup" data-sid="${esc(p.supplierId)}">Pay Supplier</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">GRN Payable Obligations</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Obligation #</th><th>Date</th><th>GRN #</th><th>Supplier</th><th style="text-align:right;">Original</th><th style="text-align:right;">Paid</th><th style="text-align:right;">Outstanding</th><th>Payment Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${obligations.length === 0 ? '<tr><td colspan="9" style="text-align:center;padding:24px;color:#64748B;">No GRN payables recognised.</td></tr>' : obligations.map(o => `
                <tr>
                  <td><strong>${esc(o.payableNumber)}</strong></td>
                  <td>${esc(o.grnDate)}</td>
                  <td>${esc(o.grnNumber)}</td>
                  <td>${esc(o.supplierName)}</td>
                  <td style="text-align:right;font-weight:600;">${esc(fmt(o.originalAmount))}</td>
                  <td style="text-align:right;">${esc(fmt(o.previouslyPaid))}</td>
                  <td style="text-align:right;font-weight:700;">${esc(fmt(o.outstanding))}</td>
                  <td><span class="status-badge ${o.paymentStatus === 'Paid' ? 'completed' : 'warning'}">${esc(o.paymentStatus)}</span></td>
                  <td>${o.outstanding > 0 ? `<button type="button" class="btn btn-outline btn-sm btn-pay-grn" data-sid="${esc(o.supplierId)}" data-grn="${esc(o.grnNumber)}">Pay</button>` : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
    container.querySelectorAll('.btn-pay-sup').forEach(btn => {
      btn.addEventListener('click', () => {
        openSupPaymentModal(btn.getAttribute('data-sid'), '');
      });
    });
    container.querySelectorAll('.btn-pay-grn').forEach(btn => {
      btn.addEventListener('click', () => {
        openSupPaymentModal(btn.getAttribute('data-sid'), '', btn.getAttribute('data-grn'));
      });
    });
  }

  function renderExpenseRegister(container) {
    const state = BOP.getState();
    const expenses = state.expenses || [];
    container.innerHTML = `
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Expense Register (Store &amp; Head Office)</h3>
          <span style="font-size:12px;color:#64748B;">${expenses.length} Expenses</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Expense #</th><th>Date</th><th>Attribution</th><th>Category</th><th>Description</th><th>Payment Status</th><th>Mode / Pay Date</th><th style="text-align:right;">Amount</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${expenses.map(e => {
                const isPaid = e.paymentStatus === 'Paid' || (!e.paymentStatus && e.mode);
                return `
                  <tr>
                    <td><strong>${esc(e.expenseNumber)}</strong></td>
                    <td>${esc(e.date)}</td>
                    <td><span class="status-badge">${esc(e.locationName || e.scope)}</span></td>
                    <td>${esc(e.category)}</td>
                    <td>${esc(e.description)}</td>
                    <td><span class="status-badge ${isPaid ? 'completed' : 'warning'}">${isPaid ? 'Paid' : 'Unpaid'}</span></td>
                    <td>${isPaid ? `${esc(e.mode)} (${esc(e.paymentDate || e.date)})` : '<span style="color:#64748B;">Not yet paid</span>'}</td>
                    <td style="text-align:right;font-weight:600;">${esc(fmt(e.amount))}</td>
                    <td style="display:flex;gap:6px;">
                      ${!isPaid ? `<button type="button" class="btn btn-primary btn-sm btn-mark-paid" data-id="${esc(e.id)}">Mark Paid</button>` : ''}
                      <button type="button" class="btn btn-outline btn-sm btn-view-tx" data-kind="expense" data-id="${esc(e.id)}">Details</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
    container.querySelectorAll('.btn-mark-paid').forEach(btn => {
      btn.addEventListener('click', () => openMarkPaidModal(btn.getAttribute('data-id')));
    });
    bindDetailButtons(container);
  }

  function renderRefundRegister(container) {
    const refunds = BOP.transactions.getRefundRegister();
    container.innerHTML = `
      <div style="margin-bottom:12px;padding:10px 14px;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;font-size:12.5px;color:#166534;">
        <strong>Refunds:</strong> Cash refunds are cash movements only — they never cut sales a second time (returns already reduce net sales).
      </div>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Refund Register &amp; Refund Details</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Refund #</th><th>Date</th><th>Return #</th><th>Original Invoice</th><th>Customer</th><th>Mode</th><th style="text-align:right;">Cash Out</th><th style="text-align:right;">Revenue Cut</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${refunds.map(r => `
                <tr>
                  <td><strong>${esc(r.paymentNumber)}</strong></td>
                  <td>${esc(r.date)}</td>
                  <td>${esc(r.referenceNumber)}</td>
                  <td>${esc(r.originalInvoiceNumber || (r.refundDetails && r.refundDetails.invoiceNumber) || '-')}</td>
                  <td>${esc(r.partyName)}</td>
                  <td><span class="status-badge">${esc(r.mode)}</span></td>
                  <td style="text-align:right;font-weight:700;color:#DC2626;">${esc(fmt(r.amount))}</td>
                  <td style="text-align:right;color:#64748B;">${esc(fmt(0))}</td>
                  <td><button type="button" class="btn btn-outline btn-sm btn-view-tx" data-kind="payment" data-id="${esc(r.id)}">Refund Details</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
    bindDetailButtons(container);
  }

  function renderStoreCashSummary(container) {
    const state = BOP.getState();
    const cf = BOP.calculations.calculateOpsCashFlow(state);
    const modes = Object.keys(cf.byMode);
    const stores = (state.locations || []).filter(l => l.type === 'Store' || l.id === 'HEAD_OFFICE');
    const storeRows = stores.concat([{ id: 'HEAD_OFFICE', name: 'Head Office' }]).filter((v, idx, arr) => arr.findIndex(x => x.id === v.id) === idx);

    container.innerHTML = `
      <section class="card items-table-card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Cash Movement by Payment Mode (Excludes Unpaid Expenses)</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>Payment Mode</th><th style="text-align:right;">Cash Inflow</th><th style="text-align:right;">Cash Outflow</th><th style="text-align:right;">Net Movement</th></tr></thead>
            <tbody>
              ${modes.map(m => `
                <tr>
                  <td><strong>${esc(m)}</strong></td>
                  <td style="text-align:right;color:#059669;">${esc(fmt(cf.byMode[m].inflow))}</td>
                  <td style="text-align:right;color:#DC2626;">${esc(fmt(cf.byMode[m].outflow))}</td>
                  <td style="text-align:right;font-weight:700;">${esc(fmt(cf.byMode[m].net))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Store &amp; Head Office Cash Summary</h3>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>Location</th><th style="text-align:right;">Inflow</th><th style="text-align:right;">Outflow</th><th style="text-align:right;">Net Cash</th></tr></thead>
            <tbody>
              ${storeRows.map(loc => {
                const lcf = BOP.calculations.calculateOpsCashFlow(state, { locationId: loc.id });
                return `
                  <tr>
                    <td><strong>${esc(loc.name)}</strong></td>
                    <td style="text-align:right;color:#059669;">${esc(fmt(lcf.totalInflow))}</td>
                    <td style="text-align:right;color:#DC2626;">${esc(fmt(lcf.totalOutflow))}</td>
                    <td style="text-align:right;font-weight:700;">${esc(fmt(lcf.netCashMovement))}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function bindDetailButtons(container) {
    container.querySelectorAll('.btn-view-tx').forEach(btn => {
      btn.addEventListener('click', () => {
        const kind = btn.getAttribute('data-kind');
        const id = btn.getAttribute('data-id');
        openDetailsModal(kind, id);
      });
    });
  }

  function openModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('open');
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('open');
  }

  function populateMasterSelect(selectId, mode) {
    const sel = document.getElementById(selectId);
    if (!sel || !BOP.transactions.getBankCashAccounts) return;
    const kind = BOP.transactions.modeToMasterKind ? BOP.transactions.modeToMasterKind(mode) : 'cash';
    const masters = BOP.transactions.getBankCashAccounts({ status: 'Active' }).filter(m => kind === 'any' || m.kind === kind);
    sel.innerHTML = masters.length
      ? masters.map(m => `<option value="${esc(m.id)}" ${m.isDefault ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)}</option>`).join('')
      : '<option value="">-- No Active Master --</option>';
  }

  function openAddExpenseModal() {
    const state = BOP.getState();
    const catSel = document.getElementById('exp-category');
    catSel.innerHTML = BOP.transactions.CM12_EXPENSE_CATEGORIES.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    const locSel = document.getElementById('exp-location');
    const stores = (state.locations || []).filter(l => l.type === 'Store' && l.status === 'Active');
    locSel.innerHTML = `<option value="HEAD_OFFICE">Head Office</option>` + stores.map(s => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
    document.getElementById('exp-date').value = todayISO();
    document.getElementById('exp-pay-date').value = todayISO();
    document.getElementById('exp-amount').value = '';
    document.getElementById('exp-desc').value = '';
    document.getElementById('exp-pay-status').value = 'Paid';
    populateMasterSelect('exp-master', document.getElementById('exp-mode').value);
    toggleExpensePayFields();
    openModal('modal-add-expense');
  }

  function toggleExpensePayFields() {
    const isPaid = document.getElementById('exp-pay-status').value === 'Paid';
    document.getElementById('exp-mode-group').style.display = isPaid ? 'block' : 'none';
    const mg = document.getElementById('exp-master-group');
    if (mg) mg.style.display = isPaid ? 'block' : 'none';
    document.getElementById('exp-pay-date-group').style.display = isPaid ? 'block' : 'none';
  }

  function openMarkPaidModal(expId) {
    const state = BOP.getState();
    const exp = (state.expenses || []).find(e => e.id === expId);
    if (!exp) return;
    document.getElementById('mp-exp-id').value = exp.id;
    document.getElementById('mp-summary').innerHTML = `<strong>${esc(exp.expenseNumber)}</strong> — ${esc(exp.category)} (${esc(fmt(exp.amount))})<br><span style="color:#64748B;">${esc(exp.description)}</span>`;
    document.getElementById('mp-date').value = todayISO();
    populateMasterSelect('mp-master', document.getElementById('mp-mode').value);
    openModal('modal-mark-paid');
  }

  function fillSupplierGrnOptions(supplierId, selectedGrn) {
    const grnSel = document.getElementById('sp-grn');
    const rows = (BOP.transactions.getSupplierGrnPayables(supplierId) || []).filter(o => o.outstanding > 0);
    if (!rows.length) {
      grnSel.innerHTML = '<option value="">-- No outstanding GRN --</option>';
      document.getElementById('sp-amount').value = '';
      renderSelectedGrnSummary(null);
      return;
    }
    const chosen = selectedGrn && rows.some(o => o.grnNumber === selectedGrn) ? selectedGrn : rows[0].grnNumber;
    grnSel.innerHTML = rows.map(o => `<option value="${esc(o.grnNumber)}" ${o.grnNumber === chosen ? 'selected' : ''}>${esc(o.grnNumber)} — outstanding ${esc(fmt(o.outstanding))}</option>`).join('');
    const selected = rows.find(o => o.grnNumber === chosen) || rows[0];
    document.getElementById('sp-amount').value = selected ? selected.outstanding : '';
    renderSelectedGrnSummary(selected);
  }

  function renderSelectedGrnSummary(row) {
    const box = document.getElementById('sp-grn-summary');
    if (!row) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }
    box.style.display = 'block';
    box.innerHTML = `
      <div><strong>${esc(row.grnNumber)}</strong> · ${esc(row.grnDate || '—')}</div>
      <div>Original payable: <strong>${esc(fmt(row.originalAmount))}</strong></div>
      <div>Previously paid: <strong>${esc(fmt(row.previouslyPaid))}</strong></div>
      <div>Outstanding: <strong>${esc(fmt(row.outstanding))}</strong></div>
      <div>Payment status: <strong>${esc(row.paymentStatus)}</strong></div>
    `;
  }

  function openSupPaymentModal(supplierId, defaultAmt, grnNumber) {
    const state = BOP.getState();
    const sel = document.getElementById('sp-supplier');
    const sups = (state.suppliers || []).filter(s => s.status === 'Active');
    const chosenSupplier = supplierId || (sups[0] && sups[0].id) || '';
    sel.innerHTML = sups.map(s => `<option value="${esc(s.id)}" ${s.id === chosenSupplier ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
    fillSupplierGrnOptions(chosenSupplier, grnNumber || '');
    if (defaultAmt) document.getElementById('sp-amount').value = defaultAmt;
    document.getElementById('sp-date').value = todayISO();
    document.getElementById('sp-ref').value = '';
    populateMasterSelect('sp-master', document.getElementById('sp-mode').value);
    openModal('modal-sup-payment');
  }

  function openCustReceiptModal(customerId, invNo, defaultAmt) {
    const state = BOP.getState();
    const sel = document.getElementById('cr-customer');
    const custs = (state.customers || []).filter(c => c.status === 'Active');
    sel.innerHTML = `<option value="">-- Select Customer --</option>` + custs.map(c => `<option value="${esc(c.id)}" ${c.id === customerId ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
    document.getElementById('cr-amount').value = defaultAmt || '';
    document.getElementById('cr-date').value = todayISO();
    document.getElementById('cr-ref').value = invNo || '';
    populateMasterSelect('cr-master', document.getElementById('cr-mode').value);
    openModal('modal-cust-receipt');
  }

  const DETAIL_FIELD_LABELS = {
    id: 'ID',
    paymentNumber: 'Payment Number',
    expenseNumber: 'Expense Number',
    date: 'Date',
    type: 'Type',
    category: 'Category',
    direction: 'Direction',
    partyId: 'Party ID',
    partyName: 'Party Name',
    vendorName: 'Vendor Name',
    referenceNumber: 'Reference Number',
    originalInvoiceNumber: 'Original Invoice Number',
    locationId: 'Location ID',
    locationName: 'Location Name',
    mode: 'Payment Mode',
    bankCashAccountId: 'Bank / Cash Account ID',
    bankCashAccountName: 'Bank / Cash Account',
    amount: 'Amount',
    status: 'Status',
    sourceModule: 'Source Module',
    approverUserId: 'Approver User ID',
    approvedBy: 'Approved By',
    recordedBy: 'Recorded By',
    createdBy: 'Created By',
    notes: 'Notes',
    note: 'Note',
    reason: 'Reason'
  };

  function formatDetailLabel(key) {
    if (DETAIL_FIELD_LABELS[key]) return DETAIL_FIELD_LABELS[key];
    return String(key || '')
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/^./, c => c.toUpperCase())
      .replace(/\bId\b/g, 'ID');
  }

  function formatDetailValue(key, val) {
    if (val === null || val === undefined || val === '') return '—';
    if (/amount$/i.test(key) && typeof val === 'number') return fmt(val);
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
  }

  function openDetailsModal(kind, id) {
    const state = BOP.getState();
    const rec = kind === 'expense'
      ? (state.expenses || []).find(e => e.id === id)
      : (state.payments || []).find(p => p.id === id);
    if (!rec) return;
    selectedDetailRecord = { kind, id: rec.id };

    document.getElementById('txd-title').textContent = kind === 'expense' ? `Expense Details — ${rec.expenseNumber}` : `${rec.type} — ${rec.paymentNumber}`;
    let html = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;">`;
    Object.keys(rec).forEach(k => {
      if (k === 'auditHistory' || k === 'refundDetails') return;
      html += `<div><span style="color:#64748B;">${esc(formatDetailLabel(k))}:</span> <strong>${esc(formatDetailValue(k, rec[k]))}</strong></div>`;
    });
    html += `</div>`;
    if (Array.isArray(rec.auditHistory) && rec.auditHistory.length > 0) {
      html += `<div style="margin-top:14px;padding-top:10px;border-top:1px solid #E2E8F0;"><strong style="font-size:12.5px;">Audit History</strong><ul style="margin:6px 0 0 18px;font-size:12px;">` +
        rec.auditHistory.map(a => `<li>${esc(a.action)} (${esc(a.fromStatus || '-')} → ${esc(a.toStatus)}) by ${esc(a.actor)} @ ${esc(a.at)}</li>`).join('') +
        `</ul></div>`;
    }
    document.getElementById('txd-body').innerHTML = html;
    openModal('modal-tx-details');
  }

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    initActorSelector();
    setupTabs();
    render();

    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close')));
    });

    document.querySelectorAll('.modal-overlay').forEach(ov => {
      ov.addEventListener('click', (e) => {
        if (e.target === ov) ov.classList.remove('open');
      });
    });

    document.getElementById('btn-open-add-expense').addEventListener('click', openAddExpenseModal);
    document.getElementById('btn-open-sup-payment').addEventListener('click', () => openSupPaymentModal('', ''));
    document.getElementById('sp-supplier').addEventListener('change', (e) => fillSupplierGrnOptions(e.target.value, ''));
    document.getElementById('sp-grn').addEventListener('change', (e) => {
      const supplierId = document.getElementById('sp-supplier').value;
      const row = (BOP.transactions.getSupplierGrnPayables(supplierId) || []).find(o => o.grnNumber === e.target.value);
      document.getElementById('sp-amount').value = row ? row.outstanding : '';
      renderSelectedGrnSummary(row || null);
    });
    document.getElementById('btn-open-cust-receipt').addEventListener('click', () => openCustReceiptModal('', '', ''));
    document.getElementById('exp-pay-status').addEventListener('change', toggleExpensePayFields);
    document.getElementById('exp-mode').addEventListener('change', (e) => populateMasterSelect('exp-master', e.target.value));
    document.getElementById('mp-mode').addEventListener('change', (e) => populateMasterSelect('mp-master', e.target.value));
    document.getElementById('sp-mode').addEventListener('change', (e) => populateMasterSelect('sp-master', e.target.value));
    document.getElementById('cr-mode').addEventListener('change', (e) => populateMasterSelect('cr-master', e.target.value));

    document.getElementById('btn-save-expense').addEventListener('click', () => {
      const actor = getActiveActor();
      const payStatus = document.getElementById('exp-pay-status').value;
      const res = BOP.transactions.recordExpense({
        category: document.getElementById('exp-category').value,
        locationId: document.getElementById('exp-location').value,
        amount: Number(document.getElementById('exp-amount').value),
        date: document.getElementById('exp-date').value,
        paymentStatus: payStatus,
        mode: payStatus === 'Paid' ? document.getElementById('exp-mode').value : null,
        bankCashAccountId: payStatus === 'Paid' ? document.getElementById('exp-master').value : null,
        strictMasterRequired: payStatus === 'Paid',
        paymentDate: payStatus === 'Paid' ? document.getElementById('exp-pay-date').value : null,
        description: document.getElementById('exp-desc').value,
        actorRoleId: actor.roleCode,
        actorUserId: actor.id,
        recordedBy: `${actor.name} (${actor.roleCode})`
      });
      if (!res.ok) return BOP.ui.showToast(res.error, 'error');
      closeModal('modal-add-expense');
      activeTab = 'expenses';
      render();
      BOP.ui.showToast(`Recorded expense ${res.data.expenseNumber} (${res.data.paymentStatus})`, 'success');
    });

    document.getElementById('btn-confirm-mark-paid').addEventListener('click', () => {
      const actor = getActiveActor();
      const res = BOP.transactions.markExpensePaid(document.getElementById('mp-exp-id').value, {
        mode: document.getElementById('mp-mode').value,
        bankCashAccountId: document.getElementById('mp-master').value,
        strictMasterRequired: true,
        paymentDate: document.getElementById('mp-date').value,
        actorRoleId: actor.roleCode,
        actorName: `${actor.name} (${actor.roleCode})`
      });
      if (!res.ok) return BOP.ui.showToast(res.error, 'error');
      closeModal('modal-mark-paid');
      render();
      BOP.ui.showToast(`Marked ${res.data.expenseNumber} as Paid`, 'success');
    });

    document.getElementById('btn-save-sup-payment').addEventListener('click', () => {
      const btn = document.getElementById('btn-save-sup-payment');
      if (btn.disabled) return;
      const grnNumber = document.getElementById('sp-grn').value;
      if (!grnNumber) return BOP.ui.showToast('Select an outstanding GRN before recording the payment.', 'error');
      btn.disabled = true;
      const actor = getActiveActor();
      const res = BOP.transactions.recordSupplierPayment({
        supplierId: document.getElementById('sp-supplier').value,
        grnNumber: grnNumber,
        amount: Number(document.getElementById('sp-amount').value),
        mode: document.getElementById('sp-mode').value,
        bankCashAccountId: document.getElementById('sp-master').value,
        strictMasterRequired: true,
        date: document.getElementById('sp-date').value,
        referenceNumber: document.getElementById('sp-ref').value,
        actorRoleId: actor.roleCode,
        actorUserId: actor.id,
        actorName: `${actor.name} (${actor.roleCode})`
      });
      btn.disabled = false;
      if (!res.ok) return BOP.ui.showToast(res.error, 'error');
      closeModal('modal-sup-payment');
      activeTab = 'payables';
      render();
      BOP.ui.showToast(`Posted supplier payment ${res.data.paymentNumber} against ${grnNumber}`, 'success');
    });

    document.getElementById('btn-save-cust-receipt').addEventListener('click', () => {
      const actor = getActiveActor();
      const res = BOP.transactions.recordCustomerReceipt({
        customerId: document.getElementById('cr-customer').value || null,
        amount: Number(document.getElementById('cr-amount').value),
        mode: document.getElementById('cr-mode').value,
        bankCashAccountId: document.getElementById('cr-master').value,
        strictMasterRequired: true,
        date: document.getElementById('cr-date').value,
        referenceNumber: document.getElementById('cr-ref').value,
        actorRoleId: actor.roleCode,
        actorName: `${actor.name} (${actor.roleCode})`
      });
      if (!res.ok) return BOP.ui.showToast(res.error, 'error');
      closeModal('modal-cust-receipt');
      activeTab = 'receivables';
      render();
      BOP.ui.showToast(`Posted customer receipt ${res.data.paymentNumber}`, 'success');
    });

    document.getElementById('btn-txd-correct').addEventListener('click', () => {
      if (!selectedDetailRecord) return;
      const res = BOP.transactions.blockSilentFinanceEdit(selectedDetailRecord.kind, selectedDetailRecord.id);
      BOP.ui.showToast(res.error, 'info');
    });
  });
})();
