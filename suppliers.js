/**
 * CM-03 Supplier Management
 * Integrated with BOP Shared Business Foundation (window.BOP).
 */
(function () {
  'use strict';

  let activeSupplierId = null;
  let editingSupplierId = null;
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

  function getFilteredSuppliers() {
    const state = BOP.getState();
    const q = searchQuery.trim().toLowerCase();
    return (state.suppliers || []).filter(s => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (q) {
        const hay = `${s.name || ''} ${s.code || ''} ${s.city || ''} ${s.contactPerson || ''} ${s.phone || ''} ${s.classification || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateKPIs() {
    const state = BOP.getState();
    const suppliers = state.suppliers || [];
    const total = suppliers.length;
    const active = suppliers.filter(s => s.status === 'Active').length;
    const inactive = suppliers.filter(s => s.status === 'Inactive').length;
    const completedGrnSpend = (state.grns || [])
      .filter(g => g.status === 'Completed')
      .reduce((sum, g) => sum + Number(g.totalAmount || 0), 0);

    const setKpi = (id, text) => {
      const el = document.querySelector(`#${id} .kpi-value`);
      if (el) el.textContent = String(text);
    };

    setKpi('kpi-total-suppliers', total);
    setKpi('kpi-active-suppliers', active);
    setKpi('kpi-inactive-suppliers', inactive);
    setKpi('kpi-total-grn-spend', BOP.ui.formatCurrency(completedGrnSpend));
  }

  function renderAll() {
    updateKPIs();
    const filtered = getFilteredSuppliers();
    renderTable(filtered);

    const state = BOP.getState();
    if (!activeSupplierId && filtered.length > 0) {
      activeSupplierId = filtered[0].id;
    }
    const activeSup = (state.suppliers || []).find(s => s.id === activeSupplierId) || filtered[0] || null;
    if (activeSup) activeSupplierId = activeSup.id;
    renderDetailPanel(activeSup);
  }

  function renderTable(list) {
    const tbody = document.getElementById('suppliers-table-body');
    const empty = document.getElementById('suppliers-empty-state');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (list.length === 0) {
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';

    list.forEach(sup => {
      const tr = document.createElement('tr');
      if (sup.id === activeSupplierId) tr.classList.add('selected-row');
      const badgeClass = sup.status === 'Active' ? 'completed' : 'draft';
      const contactLine = sup.contactPerson || '—';
      const cityPhone = [sup.city, sup.phone].filter(Boolean).join(' • ') || '—';
      const termsLabel = sup.paymentTerms || (sup.paymentDueDays != null ? `Net ${sup.paymentDueDays} Days` : '—');

      tr.innerHTML = `
        <td><span class="item-code">${esc(sup.code)}</span></td>
        <td class="text-left">
          <div class="font-medium">${esc(sup.name)}</div>
          <small style="color:#64748B;">${esc(sup.email || sup.state || '')}</small>
        </td>
        <td>${esc(sup.classification || '—')}</td>
        <td class="text-left">
          <div>${esc(contactLine)}</div>
          <small style="color:#64748B;">${esc(cityPhone)}</small>
        </td>
        <td>${esc(termsLabel)}</td>
        <td><span class="status-badge ${badgeClass}">${esc(sup.status)}</span></td>
        <td>
          <div class="action-buttons" style="display:flex;gap:4px;">
            <button type="button" class="btn btn-outline btn-edit-sup" data-id="${esc(sup.id)}" style="padding:3px 7px;font-size:11px;">Edit</button>
            <button type="button" class="btn btn-outline btn-toggle-sup" data-id="${esc(sup.id)}" style="padding:3px 7px;font-size:11px;">
              ${sup.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </td>
      `;

      tr.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        activeSupplierId = sup.id;
        renderAll();
      });

      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-edit-sup').forEach(btn => {
      btn.addEventListener('click', (e) => {
        openSupplierModal(e.currentTarget.dataset.id);
      });
    });

    tbody.querySelectorAll('.btn-toggle-sup').forEach(btn => {
      btn.addEventListener('click', (e) => {
        handleToggleStatus(e.currentTarget.dataset.id);
      });
    });
  }

  function getOpenOrPartialPOsForSupplier(state, supplierId) {
    return (state.purchaseOrders || []).filter(po =>
      po.supplierId === supplierId && (po.status === 'Open' || po.status === 'Partial')
    );
  }

  function confirmDeactivationIfOpenPOs(state, sup) {
    const openPOs = getOpenOrPartialPOsForSupplier(state, sup.id);
    if (openPOs.length === 0) return true;
    const poRefs = openPOs.map(p => p.poNumber).join(', ');
    return confirm(
      `Warning: "${sup.name}" currently has ${openPOs.length} Open/Partial PO(s) (${poRefs}).\n\n` +
      `Deactivating this supplier will block them from new Purchase Orders and new direct GRNs, ` +
      `while existing Open/Partial POs remain receivable.\n\nDo you want to continue?`
    );
  }

  function handleToggleStatus(supplierId) {
    const state = BOP.getState();
    const sup = (state.suppliers || []).find(s => s.id === supplierId);
    if (!sup) return;
    const nextStatus = sup.status === 'Active' ? 'Inactive' : 'Active';

    if (nextStatus === 'Inactive' && !confirmDeactivationIfOpenPOs(state, sup)) {
      return;
    }

    const res = BOP.transactions.toggleSupplierStatus(sup.id, nextStatus);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`${sup.name} marked ${nextStatus}.`);
    renderAll();
  }

  function renderDetailPanel(sup) {
    const panel = document.getElementById('supplier-detail-panel');
    if (!panel) return;

    const editBtn = document.getElementById('btn-detail-edit');
    const toggleBtn = document.getElementById('btn-detail-toggle-status');

    if (!sup) {
      document.getElementById('detail-sup-code').textContent = '—';
      document.getElementById('detail-sup-name').textContent = 'No supplier selected';
      document.getElementById('detail-sup-status').textContent = '—';
      document.getElementById('detail-sup-status').className = 'status-badge draft';
      document.getElementById('detail-sup-classification').textContent = '—';
      document.getElementById('detail-sup-contact').textContent = '—';
      document.getElementById('detail-sup-phone').textContent = '—';
      document.getElementById('detail-sup-email').textContent = '—';
      document.getElementById('detail-sup-terms').textContent = '—';
      document.getElementById('detail-sup-address').textContent = '—';
      document.getElementById('detail-sup-notes').textContent = '—';
      document.getElementById('detail-sup-balance-box').innerHTML = 'Select a supplier to view balance status.';
      document.getElementById('detail-sup-po-count').textContent = '0';
      document.getElementById('detail-sup-grn-count').textContent = '0';
      document.getElementById('detail-sup-grn-spend').textContent = BOP.ui.formatCurrency(0);
      document.getElementById('detail-sup-history-list').innerHTML = '';
      editBtn.disabled = true;
      toggleBtn.disabled = true;
      return;
    }

    editBtn.disabled = false;
    toggleBtn.disabled = false;

    document.getElementById('detail-sup-code').textContent = sup.code || sup.id;
    document.getElementById('detail-sup-name').textContent = sup.name;

    const statusBadge = document.getElementById('detail-sup-status');
    statusBadge.textContent = sup.status;
    statusBadge.className = `status-badge ${sup.status === 'Active' ? 'completed' : 'draft'}`;

    document.getElementById('detail-sup-classification').textContent = sup.classification || 'Unclassified';
    document.getElementById('detail-sup-contact').textContent = sup.contactPerson || '—';
    document.getElementById('detail-sup-phone').textContent = sup.phone || '—';
    document.getElementById('detail-sup-email').textContent = sup.email || '—';

    const termsText = sup.paymentTerms
      ? (sup.paymentDueDays != null ? `${sup.paymentTerms} (${sup.paymentDueDays}d)` : sup.paymentTerms)
      : (sup.paymentDueDays != null ? `Net ${sup.paymentDueDays} Days` : '—');
    document.getElementById('detail-sup-terms').textContent = termsText;

    const addrParts = [sup.address, sup.city, sup.state, sup.pin].filter(Boolean);
    document.getElementById('detail-sup-address').textContent = addrParts.length ? addrParts.join(', ') : '—';
    document.getElementById('detail-sup-notes').textContent = sup.notes || '—';

    // SR-005: Outstanding Balance Panel
    const balanceBox = document.getElementById('detail-sup-balance-box');
    const balState = BOP.transactions.getSupplierBalanceState(sup.id);
    if (!balState.available) {
      balanceBox.style.background = '#FFFBEB';
      balanceBox.style.borderColor = '#FDE68A';
      balanceBox.style.color = '#92400E';
      balanceBox.innerHTML = `
        <div style="font-weight:600;margin-bottom:2px;">${esc(balState.label || 'Unavailable — Not yet integrated (CM-12)')}</div>
        <div style="font-size:11.5px;color:#B45309;">Supplier payable ledger is owned by Finance (CM-12). No unverified balance is displayed.</div>
      `;
    } else {
      balanceBox.style.background = '#F0FDF4';
      balanceBox.style.borderColor = '#BBF7D0';
      balanceBox.style.color = '#166534';
      balanceBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:500;">Payable Balance:</span>
          <strong style="font-size:15px;">${esc(balState.label)}</strong>
        </div>
      `;
    }

    // SR-006: Purchase History Panel (Read-Only)
    const state = BOP.getState();
    const pos = (state.purchaseOrders || []).filter(p => p.supplierId === sup.id);
    const grns = (state.grns || []).filter(g => g.supplierId === sup.id);
    const completedGrns = grns.filter(g => g.status === 'Completed');
    const grnSpend = completedGrns.reduce((sum, g) => sum + Number(g.totalAmount || 0), 0);

    document.getElementById('detail-sup-po-count').textContent = String(pos.length);
    document.getElementById('detail-sup-grn-count').textContent = String(completedGrns.length);
    document.getElementById('detail-sup-grn-spend').textContent = BOP.ui.formatCurrency(grnSpend);

    const historyList = document.getElementById('detail-sup-history-list');
    historyList.innerHTML = '';

    const combined = [
      ...pos.map(p => ({
        kind: 'PO',
        ref: p.poNumber,
        date: p.date,
        status: p.status,
        amount: p.totalAmount,
        href: 'purchase_orders.html'
      })),
      ...grns.map(g => ({
        kind: 'GRN',
        ref: g.grnNumber,
        date: g.date,
        status: g.status,
        amount: g.totalAmount,
        href: 'grn_list.html'
      }))
    ].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    if (combined.length === 0) {
      historyList.innerHTML = '<div style="font-size:12px;color:#64748B;padding:8px 0;">No Purchase Orders or GRNs recorded for this supplier yet.</div>';
    } else {
      combined.forEach(item => {
        const row = document.createElement('a');
        row.href = item.href;
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:7px 9px;border:1px solid #e2e8f0;border-radius:6px;text-decoration:none;color:#0f172a;background:#fff;font-size:12px;';
        const statusCls = (item.status === 'Completed' || item.status === 'Complete') ? 'completed' : 'draft';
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

    editBtn.onclick = () => openSupplierModal(sup.id);
    toggleBtn.textContent = sup.status === 'Active' ? 'Deactivate' : 'Activate';
    toggleBtn.onclick = () => handleToggleStatus(sup.id);
  }

  function openSupplierModal(supplierId) {
    const modal = document.getElementById('supplier-modal');
    const errBox = document.getElementById('sup-form-error');
    errBox.style.display = 'none';
    errBox.textContent = '';

    editingSupplierId = supplierId || null;

    if (editingSupplierId) {
      const state = BOP.getState();
      const sup = (state.suppliers || []).find(s => s.id === editingSupplierId);
      if (!sup) return;
      document.getElementById('supplier-modal-title').textContent = `Edit Supplier — ${sup.code}`;
      document.getElementById('f-sup-name').value = sup.name || '';
      document.getElementById('f-sup-status').value = sup.status || 'Active';
      document.getElementById('f-sup-code').value = sup.code || '';
      document.getElementById('f-sup-classification').value = sup.classification || '';
      document.getElementById('f-sup-contact').value = sup.contactPerson || '';
      document.getElementById('f-sup-phone').value = sup.phone || '';
      document.getElementById('f-sup-email').value = sup.email || '';
      document.getElementById('f-sup-terms').value = sup.paymentTerms || '';
      document.getElementById('f-sup-due-days').value = sup.paymentDueDays != null ? sup.paymentDueDays : '';
      document.getElementById('f-sup-city').value = sup.city || '';
      document.getElementById('f-sup-state').value = sup.state || '';
      document.getElementById('f-sup-pin').value = sup.pin || '';
      document.getElementById('f-sup-address').value = sup.address || '';
      document.getElementById('f-sup-notes').value = sup.notes || '';
    } else {
      document.getElementById('supplier-modal-title').textContent = 'Add New Supplier';
      document.getElementById('supplier-form').reset();
      document.getElementById('f-sup-status').value = 'Active';
    }

    modal.classList.add('open');
  }

  function closeSupplierModal() {
    document.getElementById('supplier-modal').classList.remove('open');
  }

  function setupListeners() {
    document.getElementById('sup-search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderAll();
    });

    document.getElementById('sup-filter-status').addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderAll();
    });

    document.getElementById('btn-new-supplier').addEventListener('click', () => openSupplierModal(null));
    document.getElementById('btn-close-sup-modal').addEventListener('click', closeSupplierModal);
    document.getElementById('btn-cancel-sup-modal').addEventListener('click', closeSupplierModal);

    document.getElementById('supplier-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('sup-form-error');
      errBox.style.display = 'none';

      const payload = {
        name: document.getElementById('f-sup-name').value,
        status: document.getElementById('f-sup-status').value,
        code: document.getElementById('f-sup-code').value,
        classification: document.getElementById('f-sup-classification').value,
        contactPerson: document.getElementById('f-sup-contact').value,
        phone: document.getElementById('f-sup-phone').value,
        email: document.getElementById('f-sup-email').value,
        paymentTerms: document.getElementById('f-sup-terms').value,
        paymentDueDays: document.getElementById('f-sup-due-days').value,
        city: document.getElementById('f-sup-city').value,
        state: document.getElementById('f-sup-state').value,
        pin: document.getElementById('f-sup-pin').value,
        address: document.getElementById('f-sup-address').value,
        notes: document.getElementById('f-sup-notes').value
      };

      if (editingSupplierId) {
        const state = BOP.getState();
        const existing = (state.suppliers || []).find(s => s.id === editingSupplierId);
        if (existing && existing.status === 'Active' && payload.status === 'Inactive') {
          if (!confirmDeactivationIfOpenPOs(state, existing)) {
            return;
          }
        }
      }

      const res = editingSupplierId
        ? BOP.transactions.updateSupplier(editingSupplierId, payload)
        : BOP.transactions.createSupplier(payload);

      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.style.display = 'block';
        return;
      }

      activeSupplierId = res.data.id;
      closeSupplierModal();
      renderAll();
      showToast(editingSupplierId ? `Updated ${res.data.name} (${res.data.code})` : `Created ${res.data.name} (${res.data.code})`);
    });
  }
})();
