/**
 * CM-09 Customer Management
 * Integrated with BOP Shared Business Foundation (window.BOP).
 */
(function () {
  'use strict';

  let activeCustomerId = null;
  let editingCustomerId = null;
  let searchQuery = '';
  let statusFilter = 'ALL';

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    setupListeners();
    renderAll();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveUser() {
    const state = BOP.getState();
    const uid = state.session && state.session.activeUserId;
    return (state.users || []).find(u => u.id === uid) || { roleCode: 'BR-04', name: 'Ananya Sen' };
  }

  function getRolePermissions() {
    const user = getActiveUser();
    const role = user.roleCode || 'BR-04';
    const canView = BOP.transactions.canViewCustomers(role);
    const canOps = role === 'BR-07' || role === 'BR-04';
    const canMergeSim = role === 'BR-04';
    return { user, role, canView, canOps, canMergeSim };
  }

  function getFilteredCustomers() {
    const state = BOP.getState();
    const q = searchQuery.trim().toLowerCase();
    return (state.customers || []).filter(c => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (q) {
        const hay = `${c.name || ''} ${c.code || ''} ${c.id || ''} ${c.phone || ''} ${c.email || ''} ${c.city || ''} ${c.contactName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateKPIs() {
    const state = BOP.getState();
    const customers = state.customers || [];
    const total = customers.length;
    const active = customers.filter(c => c.status === 'Active').length;
    const inactive = customers.filter(c => c.status === 'Inactive').length;
    const regSales = (state.sales || [])
      .filter(s => s.status === 'Completed' && s.customerId)
      .reduce((sum, s) => sum + Number(s.grandTotal || s.netSales || 0), 0);

    const setKpi = (id, text) => {
      const el = document.querySelector(`#${id} .kpi-value`);
      if (el) el.textContent = String(text);
    };

    setKpi('kpi-total-customers', total);
    setKpi('kpi-active-customers', active);
    setKpi('kpi-inactive-customers', inactive);
    setKpi('kpi-registered-sales', BOP.ui.formatCurrency(regSales));
  }

  function renderRoleBanner(perms) {
    const banner = document.getElementById('cm09-role-banner');
    const addBtn = document.getElementById('btn-add-customer');
    const mergeBtn = document.getElementById('btn-simulate-merge');

    if (addBtn) addBtn.style.display = perms.canOps ? '' : 'none';
    if (mergeBtn) mergeBtn.style.display = perms.canMergeSim ? '' : 'none';

    if (!perms.canView) {
      banner.style.display = 'block';
      banner.style.background = '#fee2e2';
      banner.style.color = '#991b1b';
      banner.style.border = '1px solid #fecaca';
      banner.textContent = `Access Denied: Role ${perms.role} (Procurement Executive) has None access on CM-09 Customer Management.`;
      return;
    }

    if (!perms.canOps) {
      banner.style.display = 'block';
      banner.style.background = '#fef3c7';
      banner.style.color = '#92400e';
      banner.style.border = '1px solid #fde68a';
      banner.textContent = `View-only mode (${perms.role}): Creating, editing, or activating/deactivating customers requires BR-07 (Sales Executive) or BR-04 (Store Manager).`;
    } else {
      banner.style.display = 'none';
    }
  }

  function renderAll() {
    const perms = getRolePermissions();
    renderRoleBanner(perms);

    const tbody = document.getElementById('customers-table-body');
    if (!perms.canView) {
      if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#991b1b;padding:20px;">Not authorised to view Customer Directory.</td></tr>';
      renderDetailPanel(null, perms);
      return;
    }

    updateKPIs();
    const filtered = getFilteredCustomers();
    renderTable(filtered, perms);

    const state = BOP.getState();
    if (!activeCustomerId && filtered.length > 0) {
      activeCustomerId = filtered[0].id;
    }
    const activeCust = (state.customers || []).find(c => c.id === activeCustomerId) || filtered[0] || null;
    if (activeCust) activeCustomerId = activeCust.id;
    renderDetailPanel(activeCust, perms);
  }

  function renderTable(customers, perms) {
    const tbody = document.getElementById('customers-table-body');
    const countLabel = document.getElementById('customer-count-label');
    if (countLabel) countLabel.textContent = `${customers.length} customer${customers.length === 1 ? '' : 's'}`;
    if (!tbody) return;

    const state = BOP.getState();
    tbody.innerHTML = '';

    if (customers.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#64748B;padding:20px;">No customers match your search/filter.</td></tr>';
      return;
    }

    customers.forEach(c => {
      const tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      if (c.id === activeCustomerId) tr.style.backgroundColor = '#f8fafc';

      const salesCount = (state.sales || []).filter(s => s.customerId === c.id).length;
      const badgeCls = c.status === 'Active' ? 'completed' : 'cancelled';

      tr.innerHTML = `
        <td><span style="font-weight:600;color:#475569;">${esc(c.code || c.id)}</span></td>
        <td>
          <div style="font-weight:600;color:#0f172a;">${esc(c.name)}</div>
          ${c.contactName ? `<div style="font-size:11px;color:#64748B;">Contact: ${esc(c.contactName)}</div>` : ''}
        </td>
        <td>
          <div>${esc(c.phone || '—')}</div>
          ${c.email ? `<div style="font-size:11px;color:#64748B;">${esc(c.email)}</div>` : ''}
        </td>
        <td>${esc(c.city || '—')}</td>
        <td>${salesCount}</td>
        <td><span class="status-badge ${badgeCls}">${esc(c.status)}</span></td>
        <td class="text-right" style="white-space:nowrap;">
          <button type="button" class="btn btn-outline btn-xs btn-view-cust" data-id="${esc(c.id)}">View</button>
          ${perms.canOps ? `<button type="button" class="btn btn-outline btn-xs btn-edit-cust" data-id="${esc(c.id)}">Edit</button>` : ''}
        </td>
      `;

      tr.addEventListener('click', (e) => {
        if (e.target.closest('.btn-edit-cust')) {
          openCustomerModal(c.id);
          return;
        }
        activeCustomerId = c.id;
        renderAll();
      });

      tbody.appendChild(tr);
    });
  }

  function renderDetailPanel(cust, perms) {
    const empty = document.getElementById('detail-empty-state');
    const content = document.getElementById('detail-cust-content');
    const nameEl = document.getElementById('detail-cust-name');
    const statusBadge = document.getElementById('detail-cust-status');

    if (!cust) {
      nameEl.textContent = 'Select a Customer';
      statusBadge.style.display = 'none';
      empty.style.display = 'block';
      content.style.display = 'none';
      return;
    }

    empty.style.display = 'none';
    content.style.display = 'block';
    nameEl.textContent = cust.name;
    statusBadge.style.display = 'inline-block';
    statusBadge.textContent = cust.status;
    statusBadge.className = `status-badge ${cust.status === 'Active' ? 'completed' : 'cancelled'}`;

    const state = BOP.getState();
    const locObj = cust.preferredLocationId
      ? (state.locations || []).find(l => l.id === cust.preferredLocationId)
      : null;

    document.getElementById('detail-cust-code').textContent = cust.code ? `${cust.code} (${cust.id})` : cust.id;
    document.getElementById('detail-cust-location').textContent = locObj ? `${locObj.name} (${locObj.code})` : 'Org-wide';
    document.getElementById('detail-cust-contact').textContent = cust.contactName || '—';
    document.getElementById('detail-cust-phone').textContent = cust.phone || '—';
    document.getElementById('detail-cust-email').textContent = cust.email || '—';

    const addrParts = [cust.address, cust.city, cust.state, cust.pin].filter(Boolean);
    document.getElementById('detail-cust-address').textContent = addrParts.length ? addrParts.join(', ') : '—';

    const creditEl = document.getElementById('detail-cust-credit-limit');
    creditEl.textContent = (cust.creditLimit !== null && cust.creditLimit !== undefined && cust.creditLimit !== '')
      ? `${BOP.ui.formatCurrency(cust.creditLimit)} (Provisional — not enforced)`
      : 'Not set (CJ-35 Open)';

    const auditParts = [];
    if (cust.createdBy) auditParts.push(`Created by ${cust.createdBy} on ${cust.createdAt || '—'}`);
    if (cust.updatedBy) auditParts.push(`Updated by ${cust.updatedBy} on ${cust.updatedAt || '—'}`);
    document.getElementById('detail-cust-audit').textContent = auditParts.length ? auditParts.join(' · ') : 'Seeded master record';

    // CR-006: CM-12 sole source of truth for Outstanding Balance
    const balBox = document.getElementById('detail-cust-balance-box');
    const balState = BOP.transactions.getCustomerBalanceState(cust.id);
    if (!balState.available) {
      balBox.style.background = '#fffbeb';
      balBox.style.borderColor = '#fde68a';
      balBox.style.color = '#92400e';
      balBox.textContent = balState.label;
    } else {
      balBox.style.background = '#f0fdf4';
      balBox.style.borderColor = '#bbf7d0';
      balBox.style.color = '#166534';
      balBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:500;">Receivable Balance:</span>
          <strong style="font-size:15px;">${esc(balState.label)}</strong>
        </div>
      `;
    }

    // CR-007: Composed Purchase & Return History
    const hist = BOP.transactions.getCustomerHistory(cust.id);
    document.getElementById('detail-cust-sale-count').textContent = String(hist.purchaseCount);
    document.getElementById('detail-cust-return-count').textContent = String(hist.returnCount);
    document.getElementById('detail-cust-total-spend').textContent = BOP.ui.formatCurrency(hist.totalSpent);

    const historyList = document.getElementById('detail-cust-history-list');
    historyList.innerHTML = '';

    const combined = [
      ...hist.purchases.map(s => ({
        kind: 'Sale',
        ref: s.invoiceNumber || s.id,
        date: s.date,
        status: s.status,
        amount: s.grandTotal || s.netSales || 0,
        href: 'sales_history.html'
      })),
      ...hist.returns.map(r => ({
        kind: 'Return',
        ref: r.returnNumber || r.id,
        date: r.date,
        status: r.status || 'Completed',
        amount: r.totalRefundAmount || r.netReturnAmount || 0,
        href: 'returns.html'
      })),
      ...hist.refunds.map(p => ({
        kind: p.type,
        ref: p.paymentNumber || p.id,
        date: p.date,
        status: 'Posted',
        amount: p.amount,
        href: 'payments.html'
      }))
    ].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    if (combined.length === 0) {
      historyList.innerHTML = '<div style="font-size:12px;color:#64748B;padding:8px 0;">No purchases or returns recorded for this customer yet.</div>';
    } else {
      combined.forEach(item => {
        const row = document.createElement('a');
        row.href = item.href;
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:7px 9px;border:1px solid #e2e8f0;border-radius:6px;text-decoration:none;color:#0f172a;background:#fff;font-size:12px;';
        const statusCls = (item.status === 'Completed' || item.status === 'Posted') ? 'completed' : 'draft';
        row.innerHTML = `
          <div>
            <span style="font-weight:600;">${esc(item.ref)}</span>
            <span style="color:#64748B;margin-left:4px;">(${esc(item.kind)})</span>
            <div style="font-size:11px;color:#64748B;">${esc(item.date || '—')}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:600;">${esc(BOP.ui.formatCurrency(item.amount || 0))}</div>
            <span class="status-badge ${statusCls}" style="font-size:10px;padding:1px 6px;">${esc(item.status)}</span>
          </div>
        `;
        historyList.appendChild(row);
      });
    }

    const editBtn = document.getElementById('detail-btn-edit');
    const toggleBtn = document.getElementById('detail-btn-toggle');
    editBtn.style.display = perms.canOps ? '' : 'none';
    toggleBtn.style.display = perms.canOps ? '' : 'none';
    editBtn.onclick = () => openCustomerModal(cust.id);
    toggleBtn.textContent = cust.status === 'Active' ? 'Deactivate' : 'Activate';
    toggleBtn.onclick = () => handleToggleStatus(cust.id);
  }

  function populateLocationSelect() {
    const sel = document.getElementById('cust-location');
    if (!sel) return;
    const state = BOP.getState();
    sel.innerHTML = '<option value="">Org-wide (No preference)</option>';
    (state.locations || []).forEach(loc => {
      const opt = document.createElement('option');
      opt.value = loc.id;
      opt.textContent = `${loc.name} (${loc.code})`;
      sel.appendChild(opt);
    });
  }

  function openCustomerModal(customerId) {
    const modal = document.getElementById('customer-modal');
    const errBox = document.getElementById('cust-form-error');
    errBox.style.display = 'none';
    errBox.textContent = '';

    populateLocationSelect();
    editingCustomerId = customerId || null;

    if (editingCustomerId) {
      const state = BOP.getState();
      const c = (state.customers || []).find(x => x.id === editingCustomerId);
      if (!c) return;
      document.getElementById('customer-modal-title').textContent = `Edit Customer — ${c.name}`;
      document.getElementById('cust-name').value = c.name || '';
      document.getElementById('cust-code').value = c.code || '';
      document.getElementById('cust-status').value = c.status || 'Active';
      document.getElementById('cust-contact').value = c.contactName || '';
      document.getElementById('cust-phone').value = c.phone || '';
      document.getElementById('cust-email').value = c.email || '';
      document.getElementById('cust-location').value = c.preferredLocationId || '';
      document.getElementById('cust-address').value = c.address || '';
      document.getElementById('cust-city').value = c.city || '';
      document.getElementById('cust-state').value = c.state || '';
      document.getElementById('cust-pin').value = c.pin || '';
      document.getElementById('cust-credit-limit').value = (c.creditLimit !== null && c.creditLimit !== undefined) ? c.creditLimit : '';
      document.getElementById('cust-notes').value = c.notes || '';
    } else {
      document.getElementById('customer-modal-title').textContent = 'Add Customer';
      document.getElementById('customer-form').reset();
      document.getElementById('cust-status').value = 'Active';
    }

    modal.classList.add('open');
  }

  function closeCustomerModal() {
    document.getElementById('customer-modal').classList.remove('open');
    editingCustomerId = null;
  }

  function handleSaveCustomer(e) {
    e.preventDefault();
    const errBox = document.getElementById('cust-form-error');
    errBox.style.display = 'none';

    const payload = {
      name: document.getElementById('cust-name').value.trim(),
      code: document.getElementById('cust-code').value.trim(),
      status: document.getElementById('cust-status').value,
      contactName: document.getElementById('cust-contact').value.trim(),
      phone: document.getElementById('cust-phone').value.trim(),
      email: document.getElementById('cust-email').value.trim(),
      preferredLocationId: document.getElementById('cust-location').value,
      address: document.getElementById('cust-address').value.trim(),
      city: document.getElementById('cust-city').value.trim(),
      state: document.getElementById('cust-state').value.trim(),
      pin: document.getElementById('cust-pin').value.trim(),
      creditLimit: document.getElementById('cust-credit-limit').value,
      notes: document.getElementById('cust-notes').value.trim()
    };

    const res = editingCustomerId
      ? BOP.transactions.updateCustomer(editingCustomerId, payload)
      : BOP.transactions.createCustomer(payload);

    if (!res.ok) {
      errBox.textContent = res.error;
      errBox.style.display = 'block';
      return;
    }

    activeCustomerId = res.data.id;
    closeCustomerModal();
    renderAll();
    if (res.warning) {
      showToast(res.warning, 'info');
    } else {
      showToast(editingCustomerId ? `Updated customer "${res.data.name}"` : `Added customer "${res.data.name}"`);
    }
  }

  function handleToggleStatus(customerId) {
    const state = BOP.getState();
    const c = (state.customers || []).find(x => x.id === customerId);
    if (!c) return;
    const nextStatus = c.status === 'Active' ? 'Inactive' : 'Active';
    const res = BOP.transactions.toggleCustomerStatus(c.id, nextStatus);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    renderAll();
    if (res.warning) {
      showToast(res.warning, 'info');
    } else {
      showToast(`Customer "${res.data.name}" is now ${nextStatus}`);
    }
  }

  function openMergeModal() {
    const modal = document.getElementById('merge-modal');
    const errBox = document.getElementById('merge-form-error');
    errBox.style.display = 'none';

    const state = BOP.getState();
    const customers = state.customers || [];
    const srcSel = document.getElementById('merge-source');
    const tgtSel = document.getElementById('merge-target');
    srcSel.innerHTML = '';
    tgtSel.innerHTML = '';

    customers.forEach(c => {
      const label = `${c.name} (${c.code || c.id}) [${c.status}]`;
      const o1 = document.createElement('option');
      o1.value = c.id;
      o1.textContent = label;
      srcSel.appendChild(o1);

      const o2 = document.createElement('option');
      o2.value = c.id;
      o2.textContent = label;
      tgtSel.appendChild(o2);
    });

    if (customers.length > 1) {
      srcSel.value = activeCustomerId || customers[0].id;
      const other = customers.find(c => c.id !== srcSel.value);
      if (other) tgtSel.value = other.id;
    }

    document.getElementById('merge-note').value = '';
    modal.classList.add('open');
  }

  function handleSimulateMerge(e) {
    e.preventDefault();
    const errBox = document.getElementById('merge-form-error');
    errBox.style.display = 'none';
    const srcId = document.getElementById('merge-source').value;
    const tgtId = document.getElementById('merge-target').value;
    const note = document.getElementById('merge-note').value.trim();

    const res = BOP.transactions.simulateCustomerDuplicateMerge(srcId, tgtId, { note });
    if (!res.ok) {
      errBox.textContent = res.error;
      errBox.style.display = 'block';
      return;
    }
    document.getElementById('merge-modal').classList.remove('open');
    showToast('Simulated BR-04 duplicate review logged in activity history.', 'info');
  }

  function setupListeners() {
    const searchInput = document.getElementById('customer-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderAll();
      });
    }

    document.querySelectorAll('[data-status-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-status-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        statusFilter = btn.getAttribute('data-status-filter') || 'ALL';
        renderAll();
      });
    });

    const addBtn = document.getElementById('btn-add-customer');
    if (addBtn) addBtn.addEventListener('click', () => openCustomerModal(null));

    const closeBtn = document.getElementById('btn-close-cust-modal');
    const cancelBtn = document.getElementById('btn-cancel-cust-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeCustomerModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeCustomerModal);

    const form = document.getElementById('customer-form');
    if (form) form.addEventListener('submit', handleSaveCustomer);

    const mergeBtn = document.getElementById('btn-simulate-merge');
    const closeMergeBtn = document.getElementById('btn-close-merge-modal');
    const cancelMergeBtn = document.getElementById('btn-cancel-merge-modal');
    const mergeForm = document.getElementById('merge-form');
    if (mergeBtn) mergeBtn.addEventListener('click', openMergeModal);
    if (closeMergeBtn) closeMergeBtn.addEventListener('click', () => document.getElementById('merge-modal').classList.remove('open'));
    if (cancelMergeBtn) cancelMergeBtn.addEventListener('click', () => document.getElementById('merge-modal').classList.remove('open'));
    if (mergeForm) mergeForm.addEventListener('submit', handleSimulateMerge);
  }
})();
