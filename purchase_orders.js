/**
 * CM-04 Procurement Management (Purchase Orders)
 * Integrated with BOP Shared Business Foundation (window.BOP).
 */
(function () {
  'use strict';

  let activePoId = null;
  let editingPoId = null;
  let searchQuery = '';
  let statusFilter = 'ALL';
  let modalLines = [];

  const STATUS_BADGE_MAP = {
    'Draft': 'po-badge-draft',
    'Pending Approval': 'po-badge-pending',
    'Rejected': 'po-badge-rejected',
    'Open': 'po-badge-open',
    'Partial': 'po-badge-partial',
    'Complete': 'po-badge-complete',
    'Cancelled': 'po-badge-cancelled'
  };

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    populatePersonaSelector();
    setupListeners();
    renderAll();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function fmtCurrency(val) {
    return BOP.calculations.formatCurrency(val);
  }

  function getActiveUser() {
    const state = BOP.getState();
    const uid = state.session && state.session.activeUserId;
    return (state.users || []).find(u => u.id === uid) || (state.users || [])[0] || null;
  }

  function getRoleCapabilities(user) {
    if (!user) return { canMutate: false, canApprove: false, isViewOnly: true };
    const code = user.roleCode;
    const canApprove = code === 'BR-01' || code === 'BR-03' || code === 'BR-04';
    const canMutate = canApprove || code === 'BR-05' || code === 'BR-06';
    return {
      canMutate,
      canApprove,
      isViewOnly: !canMutate
    };
  }

  function getInitials(name) {
    if (!name) return 'U';
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
  }

  function populatePersonaSelector() {
    const state = BOP.getState();
    const sel = document.getElementById('po-persona-select');
    if (!sel) return;

    sel.innerHTML = '';
    (state.users || []).forEach(u => {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = `${u.name} (${u.roleCode} - ${u.roleName})`;
      sel.appendChild(opt);
    });

    const activeUser = getActiveUser();
    if (activeUser) sel.value = activeUser.id;
    syncPersonaUI();
  }

  function syncPersonaUI() {
    const state = BOP.getState();
    const user = getActiveUser();
    const caps = getRoleCapabilities(user);

    const avatarEl = document.getElementById('header-user-avatar');
    const nameEl = document.getElementById('header-user-name');
    const roleEl = document.getElementById('header-user-role');
    if (user) {
      if (avatarEl) avatarEl.textContent = getInitials(user.name);
      if (nameEl) nameEl.textContent = user.name;
      if (roleEl) roleEl.textContent = `${user.roleName} (${user.roleCode})`;
    }

    const sodBadge = document.getElementById('po-sod-badge');
    if (sodBadge) {
      const sodMode = (state.config && state.config.sodMode) || 'Standard';
      sodBadge.textContent = `SoD-02: ${sodMode}`;
    }

    const newPoBtn = document.getElementById('btn-new-po');
    if (newPoBtn) {
      newPoBtn.style.display = caps.isViewOnly ? 'none' : 'inline-flex';
    }

    const banner = document.getElementById('po-readonly-banner');
    const bannerText = document.getElementById('po-readonly-text');
    if (banner) {
      if (caps.isViewOnly && user) {
        banner.style.display = 'flex';
        if (bannerText) {
          bannerText.textContent = `View-only role active (${user.name}, ${user.roleCode} - ${user.roleName}): creating, editing, submitting, approving, or cancelling POs is restricted.`;
        }
      } else {
        banner.style.display = 'none';
      }
    }
  }

  function getCompletedGrnsForPo(state, po) {
    return (state.grns || []).filter(g =>
      g.status === 'Completed' && (g.poId === po.id || g.poNumber === po.poNumber)
    );
  }

  function getDerivedReceivedQty(po, completedGrns, sku) {
    if (completedGrns.length === 0) {
      const line = (po.items || []).find(i => i.sku === sku);
      return line ? Number(line.receivedQty || 0) : 0;
    }
    let sum = 0;
    completedGrns.forEach(g => {
      const match = (g.items || []).find(gi => gi.sku === sku);
      if (match) sum += Number(match.qty || 0);
    });
    return sum;
  }

  function getPoQtySummary(state, po) {
    const completedGrns = getCompletedGrnsForPo(state, po);
    let ordered = 0;
    let received = 0;
    (po.items || []).forEach(it => {
      ordered += Number(it.orderedQty || 0);
      received += getDerivedReceivedQty(po, completedGrns, it.sku);
    });
    return { lines: (po.items || []).length, ordered, received };
  }

  function updateKPIs() {
    const state = BOP.getState();
    const pos = state.purchaseOrders || [];

    const total = pos.length;
    const openPartial = pos.filter(p => p.status === 'Open' || p.status === 'Partial').length;
    const pending = pos.filter(p => p.status === 'Pending Approval').length;

    let openCommitment = 0;
    pos.filter(p => p.status === 'Open' || p.status === 'Partial').forEach(po => {
      const completedGrns = getCompletedGrnsForPo(state, po);
      const taxRate = Number(po.taxRate !== undefined ? po.taxRate : (state.config.defaultTaxRatePct || 3));
      let remSub = 0;
      (po.items || []).forEach(it => {
        const rec = getDerivedReceivedQty(po, completedGrns, it.sku);
        const out = Math.max(0, Number(it.orderedQty || 0) - rec);
        remSub += out * Number(it.unitCost || 0);
      });
      openCommitment = BOP.calculations.round2(openCommitment + remSub * (1 + taxRate / 100));
    });

    const setKpi = (id, text) => {
      const el = document.querySelector(`#${id} .kpi-value`);
      if (el) el.textContent = String(text);
    };
    setKpi('kpi-total-pos', total);
    setKpi('kpi-open-partial-pos', openPartial);
    setKpi('kpi-pending-pos', pending);
    setKpi('kpi-open-commitment', fmtCurrency(openCommitment));
  }

  function getFilteredPOs() {
    const state = BOP.getState();
    const q = searchQuery.toLowerCase();
    return (state.purchaseOrders || []).filter(po => {
      if (statusFilter !== 'ALL' && po.status !== statusFilter) return false;
      if (q) {
        const hay = `${po.poNumber} ${po.supplierName} ${po.locationName || ''} ${po.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderAll() {
    syncPersonaUI();
    updateKPIs();
    const filtered = getFilteredPOs();
    renderTable(filtered);

    const state = BOP.getState();
    if (!activePoId && filtered.length > 0) activePoId = filtered[0].id;
    const activePo = (state.purchaseOrders || []).find(p => p.id === activePoId) || filtered[0] || null;
    if (activePo) activePoId = activePo.id;
    renderDetailPanel(activePo);
  }

  function renderTable(list) {
    const tbody = document.getElementById('po-table-body');
    const empty = document.getElementById('po-empty-state');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (list.length === 0) {
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';

    const state = BOP.getState();
    list.forEach(po => {
      const tr = document.createElement('tr');
      if (po.id === activePoId) tr.classList.add('selected-row');

      const qtySum = getPoQtySummary(state, po);
      const badgeClass = STATUS_BADGE_MAP[po.status] || 'po-badge-draft';

      tr.innerHTML = `
        <td><span class="item-code">${po.poNumber}</span></td>
        <td>${po.date || '—'}</td>
        <td class="text-left"><strong>${po.supplierName}</strong></td>
        <td class="text-left">${po.locationName || po.locationId}</td>
        <td class="col-number">${qtySum.lines} lines (${qtySum.ordered} / ${qtySum.received})</td>
        <td class="col-number"><strong>${fmtCurrency(po.totalAmount)}</strong></td>
        <td><span class="status-badge ${badgeClass}">${po.status}</span></td>
        <td>
          <button type="button" class="btn btn-outline btn-view-po" data-id="${po.id}" style="padding:4px 10px;font-size:12px;">View</button>
        </td>
      `;

      tr.addEventListener('click', () => {
        activePoId = po.id;
        renderAll();
      });
      tr.querySelector('.btn-view-po').addEventListener('click', (e) => {
        e.stopPropagation();
        activePoId = po.id;
        renderAll();
      });

      tbody.appendChild(tr);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderDetailPanel(po) {
    const state = BOP.getState();
    const user = getActiveUser();
    const caps = getRoleCapabilities(user);

    const numEl = document.getElementById('detail-po-number');
    const supEl = document.getElementById('detail-po-supplier');
    const locEl = document.getElementById('detail-po-location');
    const statusEl = document.getElementById('detail-po-status');
    const linesBody = document.getElementById('detail-po-lines-body');
    const actionsEl = document.getElementById('detail-po-actions');
    const grnsListEl = document.getElementById('detail-po-grns-list');

    if (!po) {
      if (numEl) numEl.textContent = '—';
      if (supEl) supEl.textContent = 'No Purchase Order Selected';
      if (locEl) locEl.textContent = '—';
      if (statusEl) {
        statusEl.textContent = '—';
        statusEl.className = 'status-badge po-badge-draft';
      }
      if (linesBody) linesBody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#94a3b8;padding:14px;">Select a PO to inspect lines.</td></tr>';
      if (actionsEl) actionsEl.innerHTML = '';
      if (grnsListEl) grnsListEl.textContent = 'No completed GRNs linked.';
      return;
    }

    if (numEl) numEl.textContent = po.poNumber;
    if (supEl) supEl.textContent = po.supplierName;
    if (locEl) locEl.textContent = `Destination: ${po.locationName || po.locationId}`;
    if (statusEl) {
      statusEl.textContent = po.status;
      statusEl.className = `status-badge ${STATUS_BADGE_MAP[po.status] || 'po-badge-draft'}`;
    }

    document.getElementById('detail-po-date').textContent = po.date || '—';
    document.getElementById('detail-po-expected').textContent = po.expectedDate || '—';
    document.getElementById('detail-po-created-by').textContent = po.createdBy || '—';
    document.getElementById('detail-po-submitted-by').textContent = po.submittedBy || '—';
    document.getElementById('detail-po-approved-by').textContent = po.approvedBy
      ? (po.selfApprovedException ? `${po.approvedBy} (Self-Approved Exception)` : po.approvedBy)
      : '—';
    document.getElementById('detail-po-notes').textContent = po.notes || 'None';

    const reasonWrap = document.getElementById('detail-po-reason-wrap');
    const reasonLabel = document.getElementById('detail-po-reason-label');
    const reasonText = document.getElementById('detail-po-reason-text');
    if (po.status === 'Rejected' && po.rejectionReason) {
      reasonWrap.style.display = 'block';
      reasonLabel.textContent = 'Rejection Reason:';
      reasonText.textContent = po.rejectionReason;
    } else if (po.status === 'Cancelled' && po.cancellationReason) {
      reasonWrap.style.display = 'block';
      reasonLabel.textContent = 'Cancellation Reason:';
      reasonText.textContent = po.cancellationReason;
    } else if (po.selfApprovedException && po.selfApproveReason) {
      reasonWrap.style.display = 'block';
      reasonLabel.textContent = 'SoD-02 Exception Reason:';
      reasonText.textContent = po.selfApproveReason;
    } else {
      reasonWrap.style.display = 'none';
    }

    const completedGrns = getCompletedGrnsForPo(state, po);
    let anyReceived = false;

    if (linesBody) {
      linesBody.innerHTML = '';
      (po.items || []).forEach(it => {
        const ord = Number(it.orderedQty || 0);
        const rec = getDerivedReceivedQty(po, completedGrns, it.sku);
        const out = Math.max(0, ord - rec);
        if (rec > 0) anyReceived = true;
        const lineAmt = BOP.calculations.round2(ord * Number(it.unitCost || 0));

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${it.sku}</strong><br><span style="color:#64748B;font-size:11px;">${it.name}</span></td>
          <td class="num">${ord}</td>
          <td class="num">${rec}</td>
          <td class="num" style="font-weight:600;color:${out > 0 ? '#1E40AF' : '#166534'};">${out}</td>
          <td class="num">${fmtCurrency(it.unitCost)}</td>
          <td class="num"><strong>${fmtCurrency(lineAmt)}</strong></td>
        `;
        linesBody.appendChild(tr);
      });
    }

    const taxRate = Number(po.taxRate !== undefined ? po.taxRate : (state.config.defaultTaxRatePct || 3));
    document.getElementById('detail-po-subtotal').textContent = fmtCurrency(po.subtotal);
    document.getElementById('detail-po-tax-label').textContent = `Tax (${taxRate}%):`;
    document.getElementById('detail-po-tax').textContent = fmtCurrency(po.taxAmount);
    document.getElementById('detail-po-total').textContent = fmtCurrency(po.totalAmount);

    const threshold = Number((state.config && state.config.poApprovalThreshold) || 25000);
    const sodMode = (state.config && state.config.sodMode) || 'Standard';
    document.getElementById('detail-threshold-text').textContent =
      `Demo Threshold: POs above ${fmtCurrency(threshold)} require CJ-C3 approval (SoD-02 mode: ${sodMode}).`;

    // Contextual Lifecycle Actions
    if (actionsEl) {
      actionsEl.innerHTML = '';
      if (!caps.isViewOnly) {
        if (po.status === 'Draft' || po.status === 'Rejected') {
          addActionBtn(actionsEl, 'Edit PO', 'btn-outline', 'pencil', () => openEditPoModal(po));
          addActionBtn(actionsEl, 'Submit / Confirm', 'btn-primary', 'send', () => handleSubmitPo(po));
          addActionBtn(actionsEl, 'Cancel PO', 'btn-danger-outline', 'x-circle', () => handleCancelPo(po));
        } else if (po.status === 'Pending Approval') {
          addActionBtn(actionsEl, 'Approve PO', 'btn-success', 'check-circle-2', () => handleApprovePo(po));
          addActionBtn(actionsEl, 'Reject PO', 'btn-danger-outline', 'x-octagon', () => handleRejectPo(po));
          addActionBtn(actionsEl, 'Cancel PO', 'btn-outline', 'x-circle', () => handleCancelPo(po));
        } else if (po.status === 'Open' || po.status === 'Partial') {
          const link = document.createElement('a');
          link.href = `index.html?po=${encodeURIComponent(po.poNumber)}`;
          link.className = 'btn btn-primary';
          link.style.cssText = 'flex:1;justify-content:center;text-decoration:none;';
          link.innerHTML = '<i data-lucide="package-plus"></i><span>Receive Goods (GRN)</span>';
          actionsEl.appendChild(link);

          if (!anyReceived) {
            addActionBtn(actionsEl, 'Cancel PO', 'btn-danger-outline', 'x-circle', () => handleCancelPo(po));
          }
        }
      }
    }

    // Linked Completed GRNs
    if (grnsListEl) {
      if (completedGrns.length === 0) {
        grnsListEl.innerHTML = '<span style="color:#94a3b8;">No completed GRNs linked to this PO yet.</span>';
      } else {
        grnsListEl.innerHTML = '';
        completedGrns.forEach(g => {
          const units = (g.items || []).reduce((s, i) => s + Number(i.qty || 0), 0);
          const div = document.createElement('div');
          div.className = 'po-grn-ref-item';
          div.innerHTML = `
            <div>
              <strong>${g.grnNumber}</strong>
              <span style="color:#64748B;"> • ${g.date}</span>
            </div>
            <div>
              <span>${units} pcs • </span>
              <strong>${fmtCurrency(g.totalAmount)}</strong>
            </div>
          `;
          grnsListEl.appendChild(div);
        });
      }
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function addActionBtn(container, label, cls, icon, handler) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn ${cls}`;
    btn.style.cssText = 'flex:1;justify-content:center;';
    btn.innerHTML = `<i data-lucide="${icon}"></i><span>${label}</span>`;
    btn.addEventListener('click', handler);
    container.appendChild(btn);
  }

  function handleSubmitPo(po) {
    const user = getActiveUser();
    const uid = user ? user.id : undefined;

    if (po.status === 'Rejected') {
      const resetRes = BOP.transactions.updatePurchaseOrder(po.id, {});
      if (!resetRes.ok) {
        showToast(resetRes.error, 'error');
        return;
      }
    }

    const res = BOP.transactions.submitPurchaseOrder(po.id, uid);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`PO ${res.data.poNumber} submitted → ${res.data.status}.`, 'success');
    renderAll();
  }

  function handleApprovePo(po) {
    const state = BOP.getState();
    const user = getActiveUser();
    const uid = user ? user.id : undefined;
    const submitterId = po.submittedByUserId || po.createdByUserId;
    const sodMode = (state.config && state.config.sodMode) || 'Standard';

    let opts = {};
    if (uid && submitterId && uid === submitterId && sodMode === 'Relaxed') {
      const reason = prompt('SoD-02 Relaxed Mode: Enter documented exception reason for self-approval:');
      if (reason === null) return;
      opts.selfApproveReason = reason;
    }

    const res = BOP.transactions.approvePurchaseOrder(po.id, uid, opts);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`PO ${res.data.poNumber} approved → Open.`, 'success');
    renderAll();
  }

  function handleRejectPo(po) {
    const user = getActiveUser();
    const uid = user ? user.id : undefined;
    const reason = prompt(`Enter rejection reason for PO ${po.poNumber}:`, 'Unit cost / quantity revision required');
    if (reason === null) return;

    const res = BOP.transactions.rejectPurchaseOrder(po.id, uid, reason);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`PO ${res.data.poNumber} rejected.`, 'info');
    renderAll();
  }

  function handleCancelPo(po) {
    const user = getActiveUser();
    const uid = user ? user.id : undefined;
    const reason = prompt(`Enter cancellation reason for PO ${po.poNumber}:`, 'Cancelled by procurement');
    if (reason === null) return;

    const res = BOP.transactions.cancelPurchaseOrder(po.id, reason, uid);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    showToast(`PO ${res.data.poNumber} cancelled.`, 'info');
    renderAll();
  }

  // =========================================================================
  // Create / Edit PO Modal
  // =========================================================================

  function populateModalDropdowns(selectedSupplierId, selectedLocationId) {
    const state = BOP.getState();
    const supSel = document.getElementById('f-po-supplier');
    const locSel = document.getElementById('f-po-location');

    if (supSel) {
      supSel.innerHTML = '<option value="">-- Select Active Supplier --</option>';
      (state.suppliers || []).filter(s => s.status === 'Active').forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.name} (${s.city || s.code})`;
        supSel.appendChild(opt);
      });
      if (selectedSupplierId) supSel.value = selectedSupplierId;
    }

    if (locSel) {
      locSel.innerHTML = '';
      (state.locations || []).filter(l => l.status === 'Active').forEach(l => {
        const opt = document.createElement('option');
        opt.value = l.id;
        opt.textContent = `${l.name} (${l.type})`;
        locSel.appendChild(opt);
      });
      locSel.value = selectedLocationId || 'LOC-WH-01';
    }
  }

  function openNewPoModal() {
    editingPoId = null;
    document.getElementById('po-modal-title').textContent = 'Create Purchase Order';
    document.getElementById('po-form-error').style.display = 'none';

    const state = BOP.getState();
    populateModalDropdowns('', 'LOC-WH-01');

    const defaultExpected = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    document.getElementById('f-po-expected').value = defaultExpected;
    document.getElementById('f-po-notes').value = '';

    const firstActiveProd = (state.products || []).find(p => p.status === 'Active');
    modalLines = firstActiveProd
      ? [{ productId: firstActiveProd.id, sku: firstActiveProd.sku, orderedQty: 10, unitCost: Number(firstActiveProd.purchaseCost || 0) }]
      : [];

    renderModalLines();
    document.getElementById('po-modal').classList.add('open');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function openEditPoModal(po) {
    editingPoId = po.id;
    document.getElementById('po-modal-title').textContent = `Edit Purchase Order (${po.poNumber})`;
    document.getElementById('po-form-error').style.display = 'none';

    populateModalDropdowns(po.supplierId, po.locationId);
    document.getElementById('f-po-expected').value = po.expectedDate || '';
    document.getElementById('f-po-notes').value = po.notes || '';

    modalLines = (po.items || []).map(it => ({
      productId: it.productId,
      sku: it.sku,
      orderedQty: Number(it.orderedQty || 1),
      unitCost: Number(it.unitCost || 0)
    }));

    renderModalLines();
    document.getElementById('po-modal').classList.add('open');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function closePoModal() {
    document.getElementById('po-modal').classList.remove('open');
  }

  function renderModalLines() {
    const state = BOP.getState();
    const activeProducts = (state.products || []).filter(p => p.status === 'Active');
    const wrap = document.getElementById('po-lines-builder');
    if (!wrap) return;
    wrap.innerHTML = '';

    modalLines.forEach((line, idx) => {
      const row = document.createElement('div');
      row.className = 'po-builder-row';

      const prodSel = document.createElement('select');
      prodSel.className = 'form-control';
      prodSel.style.fontSize = '12px';
      activeProducts.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.sku;
        opt.textContent = `${p.sku} — ${p.name}`;
        prodSel.appendChild(opt);
      });
      if (line.sku) prodSel.value = line.sku;

      const qtyInp = document.createElement('input');
      qtyInp.type = 'number';
      qtyInp.className = 'form-control';
      qtyInp.min = '1';
      qtyInp.step = '1';
      qtyInp.value = line.orderedQty;

      const costInp = document.createElement('input');
      costInp.type = 'number';
      costInp.className = 'form-control';
      costInp.min = '0';
      costInp.step = '1';
      costInp.value = line.unitCost;

      const lineTotalSpan = document.createElement('span');
      lineTotalSpan.style.cssText = 'text-align:right;font-weight:600;font-size:12px;';
      lineTotalSpan.textContent = fmtCurrency(Number(line.orderedQty || 0) * Number(line.unitCost || 0));

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'btn btn-outline';
      rmBtn.style.cssText = 'padding:5px 8px;color:#B91C1C;border-color:#FCA5A5;';
      rmBtn.innerHTML = '<i data-lucide="trash-2" style="width:14px;height:14px;"></i>';
      rmBtn.title = 'Remove line';

      prodSel.addEventListener('change', () => {
        const p = activeProducts.find(pr => pr.sku === prodSel.value);
        if (p) {
          modalLines[idx].sku = p.sku;
          modalLines[idx].productId = p.id;
          modalLines[idx].unitCost = Number(p.purchaseCost || 0);
          costInp.value = modalLines[idx].unitCost;
          lineTotalSpan.textContent = fmtCurrency(Number(modalLines[idx].orderedQty || 0) * modalLines[idx].unitCost);
          updateModalTotals();
        }
      });

      qtyInp.addEventListener('input', () => {
        modalLines[idx].orderedQty = Number(qtyInp.value);
        lineTotalSpan.textContent = fmtCurrency(Number(modalLines[idx].orderedQty || 0) * Number(modalLines[idx].unitCost || 0));
        updateModalTotals();
      });

      costInp.addEventListener('input', () => {
        modalLines[idx].unitCost = Number(costInp.value);
        lineTotalSpan.textContent = fmtCurrency(Number(modalLines[idx].orderedQty || 0) * Number(modalLines[idx].unitCost || 0));
        updateModalTotals();
      });

      rmBtn.addEventListener('click', () => {
        if (modalLines.length <= 1) {
          showToast('At least one PO line is required.', 'error');
          return;
        }
        modalLines.splice(idx, 1);
        renderModalLines();
      });

      row.appendChild(prodSel);
      row.appendChild(qtyInp);
      row.appendChild(costInp);
      row.appendChild(lineTotalSpan);
      row.appendChild(rmBtn);
      wrap.appendChild(row);
    });

    updateModalTotals();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function updateModalTotals() {
    const state = BOP.getState();
    const taxRate = Number((state.config && state.config.defaultTaxRatePct) || 3);
    const threshold = Number((state.config && state.config.poApprovalThreshold) || 25000);

    let subtotal = 0;
    modalLines.forEach(l => {
      const q = Number(l.orderedQty || 0);
      const c = Number(l.unitCost || 0);
      if (q > 0 && c >= 0) {
        subtotal = BOP.calculations.round2(subtotal + q * c);
      }
    });
    const taxAmount = BOP.calculations.round2((subtotal * taxRate) / 100);
    const totalAmount = BOP.calculations.round2(subtotal + taxAmount);

    document.getElementById('f-po-subtotal').textContent = fmtCurrency(subtotal);
    document.getElementById('f-po-tax-label').textContent = `Estimated Tax (${taxRate}%):`;
    document.getElementById('f-po-tax').textContent = fmtCurrency(taxAmount);
    document.getElementById('f-po-total').textContent = fmtCurrency(totalAmount);

    const hintEl = document.getElementById('f-po-threshold-hint');
    if (hintEl) {
      if (totalAmount > threshold) {
        hintEl.textContent = `Exceeds ${fmtCurrency(threshold)} demo threshold — submitting will route to Pending Approval (CJ-C3).`;
        hintEl.style.color = '#B45309';
      } else {
        hintEl.textContent = `At/below ${fmtCurrency(threshold)} demo threshold — submitting will confirm directly to Open.`;
        hintEl.style.color = '#166534';
      }
    }
  }

  function savePoFromModal(andSubmit) {
    const errEl = document.getElementById('po-form-error');
    errEl.style.display = 'none';

    const user = getActiveUser();
    const uid = user ? user.id : undefined;

    const payload = {
      supplierId: document.getElementById('f-po-supplier').value,
      locationId: document.getElementById('f-po-location').value,
      expectedDate: document.getElementById('f-po-expected').value,
      notes: document.getElementById('f-po-notes').value,
      userId: uid,
      items: modalLines.map(l => ({
        productId: l.productId,
        sku: l.sku,
        orderedQty: l.orderedQty,
        unitCost: l.unitCost
      }))
    };

    const res = editingPoId
      ? BOP.transactions.updatePurchaseOrder(editingPoId, payload)
      : BOP.transactions.createPurchaseOrder(payload);

    if (!res.ok) {
      errEl.textContent = res.error;
      errEl.style.display = 'block';
      return;
    }

    const savedPo = res.data;
    activePoId = savedPo.id;

    if (andSubmit) {
      const subRes = BOP.transactions.submitPurchaseOrder(savedPo.id, uid);
      if (!subRes.ok) {
        errEl.textContent = subRes.error;
        errEl.style.display = 'block';
        renderAll();
        return;
      }
      showToast(`PO ${subRes.data.poNumber} saved & submitted → ${subRes.data.status}.`, 'success');
    } else {
      showToast(`PO ${savedPo.poNumber} saved as Draft.`, 'success');
    }

    closePoModal();
    renderAll();
  }

  function setupListeners() {
    const personaSel = document.getElementById('po-persona-select');
    if (personaSel) {
      personaSel.addEventListener('change', () => {
        BOP.setActiveContext({ activeUserId: personaSel.value });
        renderAll();
      });
    }

    const searchInp = document.getElementById('po-search-input');
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim();
        renderAll();
      });
    }

    const statusSel = document.getElementById('po-filter-status');
    if (statusSel) {
      statusSel.addEventListener('change', (e) => {
        statusFilter = e.target.value;
        renderAll();
      });
    }

    const newBtn = document.getElementById('btn-new-po');
    if (newBtn) newBtn.addEventListener('click', openNewPoModal);

    const closeBtn = document.getElementById('btn-close-po-modal');
    const cancelBtn = document.getElementById('btn-cancel-po-modal');
    if (closeBtn) closeBtn.addEventListener('click', closePoModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closePoModal);

    const addLineBtn = document.getElementById('btn-add-po-line');
    if (addLineBtn) {
      addLineBtn.addEventListener('click', () => {
        const state = BOP.getState();
        const firstActiveProd = (state.products || []).find(p => p.status === 'Active');
        if (!firstActiveProd) {
          showToast('No active products available to add.', 'error');
          return;
        }
        modalLines.push({
          productId: firstActiveProd.id,
          sku: firstActiveProd.sku,
          orderedQty: 5,
          unitCost: Number(firstActiveProd.purchaseCost || 0)
        });
        renderModalLines();
      });
    }

    const saveDraftBtn = document.getElementById('btn-save-po-draft');
    const saveSubmitBtn = document.getElementById('btn-save-po-submit');
    if (saveDraftBtn) saveDraftBtn.addEventListener('click', () => savePoFromModal(false));
    if (saveSubmitBtn) saveSubmitBtn.addEventListener('click', () => savePoFromModal(true));
  }
})();
