/**
 * GRN Register — Integrated with BOP Shared Business Foundation
 */
(function () {
  'use strict';

  let activeGrnId = null;
  let searchQuery = '';
  let activeQuickChip = 'ALL';
  let advFilters = { supplier: 'ALL', warehouse: 'ALL', status: 'ALL' };
  const selectedIds = new Set();

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    populateFilterDropdowns();
    hideSkeletonAndRender();
    setupEventListeners();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function populateFilterDropdowns() {
    const state = BOP.getState();
    const supSel = document.getElementById('adv-supplier');
    if (supSel) {
      supSel.innerHTML = '<option value="ALL">All Suppliers</option>';
      state.suppliers.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.name;
        opt.textContent = s.name;
        supSel.appendChild(opt);
      });
    }

    const whSel = document.getElementById('adv-warehouse');
    if (whSel) {
      whSel.innerHTML = '<option value="ALL">All Locations</option>';
      state.locations.forEach(l => {
        const opt = document.createElement('option');
        opt.value = l.name;
        opt.textContent = l.name;
        whSel.appendChild(opt);
      });
    }
  }

  function hideSkeletonAndRender() {
    const skel = document.getElementById('grn-skeleton-body');
    const body = document.getElementById('grn-table-body');
    if (skel) skel.style.display = 'none';
    if (body) body.style.display = '';
    renderAll();
  }

  function getFilteredGrns() {
    const state = BOP.getState();
    const q = searchQuery.toLowerCase();
    return state.grns.filter(g => {
      if (q) {
        const hay = `${g.grnNumber} ${g.supplierName} ${g.invoiceNo} ${g.poNumber || ''} ${g.employee} ${g.locationName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const mode = g.receiptMode || ((g.poId || g.poNumber) ? 'PO_LINKED' : 'DIRECT');
      if (activeQuickChip === 'PO_LINKED' || activeQuickChip === 'DIRECT') {
        if (mode !== activeQuickChip) return false;
      } else if (activeQuickChip !== 'ALL' && g.status !== activeQuickChip) {
        return false;
      }
      if (advFilters.supplier !== 'ALL' && g.supplierName !== advFilters.supplier) return false;
      if (advFilters.warehouse !== 'ALL' && g.locationName !== advFilters.warehouse) return false;
      if (advFilters.status !== 'ALL' && g.status !== advFilters.status) return false;
      return true;
    });
  }

  function renderAll() {
    const state = BOP.getState();
    updateKPIs(state.grns);
    const filtered = getFilteredGrns();
    renderTable(filtered);

    if (!activeGrnId && filtered.length > 0) {
      activeGrnId = filtered[0].id;
    }
    const activeGrn = state.grns.find(g => g.id === activeGrnId) || filtered[0] || null;
    renderDetailPanel(activeGrn);
    updateBulkBar();
  }

  function updateKPIs(grns) {
    const total = grns.length;
    const completed = grns.filter(g => g.status === 'Completed').length;
    const drafts = grns.filter(g => g.status === 'Draft').length;
    const totalVal = grns.reduce((s, g) => s + Number(g.totalAmount || 0), 0);

    const setEl = (selector, text) => {
      const el = document.querySelector(selector);
      if (el) el.textContent = text;
    };
    setEl('#kpi-total-grns .kpi-value', String(total));
    setEl('#kpi-total-val .kpi-value', BOP.ui.formatCurrency(totalVal));
    setEl('#kpi-completed .kpi-value', String(completed));
    setEl('#kpi-drafts .kpi-value', String(drafts));
  }

  function renderTable(list) {
    const tbody = document.getElementById('grn-table-body');
    const emptyState = document.getElementById('table-empty-state');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (list.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      return;
    }
    if (emptyState) emptyState.style.display = 'none';

    list.forEach(grn => {
      const tr = document.createElement('tr');
      if (grn.id === activeGrnId) tr.classList.add('selected-row');
      const totalUnits = (grn.items || []).reduce((s, it) => s + Number(it.qty || 0), 0);
      const badgeClass = grn.status === 'Completed' ? 'completed' : (grn.status === 'Cancelled' || grn.status === 'Rejected' ? 'cancelled' : 'draft');
      const badgeStyle = (grn.status === 'Cancelled' || grn.status === 'Rejected')
        ? 'style="background:#FEE2E2;color:#991B1B;"'
        : (grn.status === 'Pending Approval' ? 'style="background:#FEF3C7;color:#92400E;"' : (grn.status === 'Reversed' ? 'style="background:#E2E8F0;color:#334155;"' : ''));
      const modeLabel = (grn.poId || grn.poNumber) ? `PO: ${grn.poNumber}` : 'Direct';

      tr.innerHTML = `
        <td><input type="checkbox" class="grn-row-check" data-id="${grn.id}" ${selectedIds.has(grn.id) ? 'checked' : ''}></td>
        <td><span class="item-code">${grn.grnNumber}</span><div style="font-size:11px;color:#64748B;">${modeLabel}</div></td>
        <td>${grn.date}</td>
        <td class="text-left font-medium">${grn.supplierName}</td>
        <td>${grn.invoiceNo || '—'}</td>
        <td>${grn.locationName}</td>
        <td class="text-right">${totalUnits} pcs</td>
        <td class="text-right font-semibold">${BOP.ui.formatCurrency(grn.totalAmount)}</td>
        <td><span class="status-badge ${badgeClass}" ${badgeStyle}>${grn.status}</span></td>
        <td>
          <div class="action-buttons">
            ${grn.status === 'Draft'
              ? `<button type="button" class="btn btn-primary btn-complete-inline" data-id="${grn.id}" style="padding:4px 8px;font-size:11px;">Complete</button>`
              : (grn.status === 'Pending Approval'
                ? `<button type="button" class="btn btn-primary btn-approve-inline" data-id="${grn.id}" style="padding:4px 8px;font-size:11px;">Approve</button>
                   <button type="button" class="btn btn-outline btn-reject-inline" data-id="${grn.id}" style="padding:4px 8px;font-size:11px;color:#B91C1C;">Reject</button>`
                : (grn.status === 'Rejected'
                  ? `<button type="button" class="btn btn-outline btn-reopen-inline" data-id="${grn.id}" style="padding:4px 8px;font-size:11px;">Return to Draft</button>`
                  : (grn.status === 'Completed'
                    ? `<a href="barcode.html?grn=${encodeURIComponent(grn.grnNumber)}" class="btn btn-outline" style="padding:4px 8px;font-size:11px;text-decoration:none;">Barcodes</a>`
                    : `<span style="font-size:11px;color:#94A3B8;">${grn.status}</span>`)))}
          </div>
        </td>
      `;

      tr.addEventListener('click', (e) => {
        if (e.target.closest('input[type="checkbox"]') || e.target.closest('button') || e.target.closest('a')) return;
        activeGrnId = grn.id;
        renderAll();
      });

      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.grn-row-check').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const id = e.target.dataset.id;
        if (e.target.checked) selectedIds.add(id);
        else selectedIds.delete(id);
        updateBulkBar();
      });
    });

    function getActiveActor() {
      const st = BOP.getState();
      const u = (st.users || []).find(usr => st.session && usr.id === st.session.activeUserId);
      return u ? { roleId: u.roleId, name: u.name, locationId: u.locationId } : { roleId: 'BR-03', name: 'Operations Manager', locationId: null };
    }

    tbody.querySelectorAll('.btn-complete-inline').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const actor = getActiveActor();
        const res = BOP.transactions.completeGRN(id, actor.roleId, { assignedLocationId: actor.locationId });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        if (res.data.status === 'Pending Approval') {
          showToast(`${res.data.grnNumber} routed to Pending Approval (manager approval required).`, 'info');
        } else {
          showToast(`${res.data.grnNumber} completed! Inventory updated.`);
        }
        renderAll();
      });
    });

    tbody.querySelectorAll('.btn-approve-inline').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const actor = getActiveActor();
        const res = BOP.transactions.approveGRN(id, actor.roleId, '', { actorName: actor.name, assignedLocationId: actor.locationId });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        showToast(`${res.data.grnNumber} approved and completed!`);
        renderAll();
      });
    });

    tbody.querySelectorAll('.btn-reject-inline').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const reason = window.prompt('Enter rejection reason (required):');
        if (!reason || !reason.trim()) return;
        const actor = getActiveActor();
        const res = BOP.transactions.rejectGRN(id, reason.trim(), actor.roleId, { actorName: actor.name, assignedLocationId: actor.locationId });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        showToast(`${res.data.grnNumber} rejected. History retained.`, 'info');
        renderAll();
      });
    });

    tbody.querySelectorAll('.btn-reopen-inline').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const actor = getActiveActor();
        const res = BOP.transactions.returnRejectedGRNToDraft(id, actor.roleId, { actorName: actor.name, assignedLocationId: actor.locationId });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        showToast(`${res.data.grnNumber} returned to Draft for correction.`);
        renderAll();
      });
    });
  }

  function renderDetailPanel(grn) {
    const panel = document.getElementById('grn-detail-panel');
    const empty = document.getElementById('detail-panel-empty-state');
    if (!grn) {
      if (panel) panel.style.display = 'none';
      if (empty) empty.style.display = 'block';
      return;
    }
    if (panel) panel.style.display = 'block';
    if (empty) empty.style.display = 'none';

    document.getElementById('detail-grn-number').textContent = grn.grnNumber;
    document.getElementById('detail-supplier-name').textContent = grn.supplierName;

    const badge = document.getElementById('detail-status-badge');
    badge.textContent = grn.status;
    badge.className = `status-badge ${grn.status === 'Completed' ? 'completed' : (grn.status === 'Cancelled' || grn.status === 'Rejected' ? 'cancelled' : 'draft')}`;
    badge.style.cssText = (grn.status === 'Cancelled' || grn.status === 'Rejected')
      ? 'background:#FEE2E2;color:#991B1B;'
      : (grn.status === 'Pending Approval' ? 'background:#FEF3C7;color:#92400E;' : (grn.status === 'Reversed' ? 'background:#E2E8F0;color:#334155;' : ''));

    const modeBadge = document.getElementById('detail-mode-badge');
    if (modeBadge) {
      const isPo = Boolean(grn.poId || grn.poNumber);
      modeBadge.textContent = isPo ? `PO-Linked (${grn.poNumber})` : 'Direct GRN';
    }

    document.getElementById('detail-invoice-no').textContent = grn.invoiceNo || '—';
    document.getElementById('detail-invoice-date').textContent = grn.invoiceDate || grn.date;
    document.getElementById('detail-warehouse').textContent = grn.locationName;
    document.getElementById('detail-employee').textContent = grn.employee || '—';

    const itemsBody = document.getElementById('grn-detail-items-body');
    itemsBody.innerHTML = '';
    (grn.items || []).forEach(it => {
      const splitInfo = (it.qtyDamaged || it.qtyHeld)
        ? `<div style="font-size:10px;color:#64748B;">Acc: ${it.qtyAccepted ?? it.qty}, Dmg: ${it.qtyDamaged || 0}, Hold: ${it.qtyHeld || 0}</div>`
        : '';
      const discInfo = it.discrepancyNote
        ? `<div style="font-size:10px;color:#B45309;">Note: ${it.discrepancyNote}</div>`
        : '';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="padding:8px;">${it.name} <span style="color:#64748B;font-size:11px;">(${it.sku})</span>${splitInfo}${discInfo}</td>
        <td style="padding:8px;text-align:right;">${it.qty}</td>
        <td style="padding:8px;text-align:right;">${BOP.ui.formatCurrency(it.landedUnitCost || it.unitCost)}</td>
        <td style="padding:8px;text-align:right;font-weight:600;">${BOP.ui.formatCurrency(it.amount)}</td>
      `;
      itemsBody.appendChild(tr);
    });

    document.getElementById('detail-subtotal').textContent = BOP.ui.formatCurrency(grn.subtotal);
    document.getElementById('detail-other-charges').textContent = BOP.ui.formatCurrency(grn.additionalCosts || 0);
    document.getElementById('detail-taxes').textContent = BOP.ui.formatCurrency(grn.taxAmount || 0);
    document.getElementById('detail-grand-total').textContent = BOP.ui.formatCurrency(grn.totalAmount);

    const editBtn = document.getElementById('btn-edit-grn');
    const cancelBtn = document.getElementById('btn-cancel-grn');
    if (editBtn) {
      if (grn.status === 'Draft') {
        editBtn.style.display = 'flex';
        editBtn.innerHTML = '<i data-lucide="pencil"></i><span>Edit Draft</span>';
        editBtn.onclick = () => { window.location.href = `index.html?grn=${encodeURIComponent(grn.grnNumber)}`; };
      } else if (grn.status === 'Completed') {
        editBtn.style.display = 'flex';
        editBtn.innerHTML = '<i data-lucide="qr-code"></i><span>Print Barcodes</span>';
        editBtn.onclick = () => { window.location.href = `barcode.html?grn=${encodeURIComponent(grn.grnNumber)}`; };
      } else {
        editBtn.style.display = 'none';
      }
    }
    if (cancelBtn) {
      if (grn.status === 'Draft') {
        cancelBtn.style.display = 'flex';
        cancelBtn.innerHTML = '<i data-lucide="x-circle"></i><span>Cancel Draft</span>';
        cancelBtn.onclick = () => {
          const res = BOP.transactions.cancelDraftGRN(grn.id);
          if (!res.ok) {
            showToast(res.error, 'error');
            return;
          }
          showToast(`Draft ${grn.grnNumber} cancelled.`, 'info');
          renderAll();
        };
      } else if (grn.status === 'Completed') {
        cancelBtn.style.display = 'flex';
        cancelBtn.innerHTML = '<i data-lucide="rotate-ccw"></i><span>Governed Correction</span>';
        cancelBtn.onclick = () => {
          const reason = window.prompt('Enter governed correction reason (BR-01 / BR-03 only):');
          if (!reason || !reason.trim()) return;
          const st = BOP.getState();
          const u = (st.users || []).find(usr => st.session && usr.id === st.session.activeUserId);
          const roleId = u ? u.roleId : 'BR-03';
          const res = BOP.transactions.correctCompletedGRN(grn.id, { reason: reason.trim(), actorName: u ? u.name : roleId }, roleId);
          if (!res.ok) {
            showToast(res.error, 'error');
            return;
          }
          showToast(`GRN ${grn.grnNumber} reversed via governed correction ${res.data.correctionRef}.`);
          renderAll();
        };
      } else {
        cancelBtn.style.display = 'none';
      }
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function updateBulkBar() {
    const bar = document.getElementById('bottom-bulk-actions');
    const count = document.getElementById('bulk-selected-count');
    if (count) count.textContent = String(selectedIds.size);
    if (bar) bar.style.display = selectedIds.size > 0 ? 'flex' : 'none';
  }

  function setupEventListeners() {
    const searchInput = document.getElementById('grn-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderAll();
      });
    }

    const toggleAdv = document.getElementById('btn-toggle-filters');
    const advPanel = document.getElementById('advanced-filters-panel');
    if (toggleAdv && advPanel) {
      toggleAdv.addEventListener('click', () => {
        advPanel.style.display = advPanel.style.display === 'none' ? 'block' : 'none';
      });
    }

    ['adv-supplier', 'adv-warehouse', 'adv-status'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', () => {
          advFilters.supplier = document.getElementById('adv-supplier').value;
          advFilters.warehouse = document.getElementById('adv-warehouse').value;
          advFilters.status = document.getElementById('adv-status').value;
          renderAll();
        });
      }
    });

    document.querySelectorAll('.chip-btn').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.chip-btn').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeQuickChip = chip.dataset.filter || 'ALL';
        renderAll();
      });
    });

    const resetBtn = document.getElementById('btn-reset-adv-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        advFilters = { supplier: 'ALL', warehouse: 'ALL', status: 'ALL' };
        document.getElementById('adv-supplier').value = 'ALL';
        document.getElementById('adv-warehouse').value = 'ALL';
        document.getElementById('adv-status').value = 'ALL';
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        renderAll();
      });
    }

    const refreshBtn = document.getElementById('btn-refresh-grns');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        renderAll();
        showToast('GRN Register refreshed from shared BOP state.', 'info');
      });
    }

    const printBtn = document.getElementById('btn-print-grn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    const bulkClose = document.getElementById('btn-bulk-close');
    if (bulkClose) {
      bulkClose.addEventListener('click', () => {
        selectedIds.clear();
        renderAll();
      });
    }

    const selectAll = document.getElementById('header-select-all-grn');
    if (selectAll) {
      selectAll.addEventListener('change', (e) => {
        const filtered = getFilteredGrns();
        if (e.target.checked) {
          filtered.forEach(g => selectedIds.add(g.id));
        } else {
          filtered.forEach(g => selectedIds.delete(g.id));
        }
        renderAll();
      });
    }

    const emptyClear = document.getElementById('btn-empty-clear-filters');
    if (emptyClear) {
      emptyClear.addEventListener('click', () => {
        if (resetBtn) resetBtn.click();
      });
    }

    const bulkPrint = document.getElementById('btn-bulk-print');
    if (bulkPrint) {
      bulkPrint.addEventListener('click', () => window.print());
    }

    const bulkExport = document.getElementById('btn-bulk-export');
    if (bulkExport) {
      bulkExport.addEventListener('click', () => {
        const state = BOP.getState();
        const rows = state.grns.filter(g => selectedIds.has(g.id));
        const csv = ['GRN Number,Date,Supplier,Mode,Location,Status,Total'].concat(
          rows.map(g => `${g.grnNumber},${g.date},"${g.supplierName}",${g.receiptMode || 'DIRECT'},"${g.locationName}",${g.status},${g.totalAmount}`)
        ).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'grn-export.csv';
        a.click();
        URL.revokeObjectURL(url);
        showToast(`Exported ${rows.length} GRN(s) to CSV.`);
      });
    }

    const bulkDelete = document.getElementById('btn-bulk-delete');
    if (bulkDelete) {
      bulkDelete.addEventListener('click', () => {
        let cancelled = 0;
        let skipped = 0;
        selectedIds.forEach(id => {
          const res = BOP.transactions.cancelDraftGRN(id);
          if (res.ok) cancelled++;
          else skipped++;
        });
        selectedIds.clear();
        renderAll();
        showToast(`Cancelled ${cancelled} Draft GRN(s)${skipped ? `; ${skipped} non-Draft skipped` : ''}.`, cancelled ? 'info' : 'error');
      });
    }
  }
})();
