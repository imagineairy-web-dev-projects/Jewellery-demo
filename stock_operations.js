/**
 * Stock Operations (CM-08) — Transfers, Counts, Adjustments, Damaged Disposition
 */
(function () {
  'use strict';

  let activeTab = 'transfers';

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['transfers', 'counts', 'adjustments', 'damaged', 'movements'].includes(tabParam)) {
      activeTab = tabParam;
    }

    setupListeners();
    switchTab(activeTab);
    renderAll();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('#ops-tabs .chip-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    ['transfers', 'counts', 'adjustments', 'damaged', 'movements'].forEach(t => {
      const el = document.getElementById(`tab-${t}`);
      if (el) el.style.display = t === tab ? 'block' : 'none';
    });
  }

  function renderAll() {
    renderTransfers();
    renderCounts();
    renderAdjustments();
    renderDamaged();
    renderMovementHistory();
  }

  function renderTransfers() {
    const tbody = document.getElementById('transfers-table-body');
    if (!tbody) return;
    const list = BOP.getState().stockTransfers || [];
    tbody.innerHTML = '';
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748B;">No stock transfers recorded.</td></tr>';
      return;
    }

    list.forEach(trf => {
      const items = trf.items || [];
      const totalQty = items.reduce((s, it) => s + Number(it.qty || 0), 0);
      const recQty = items.reduce((s, it) => s + Number(it.receivedQty || 0), 0);
      const closedQty = items.reduce((s, it) => s + Number(it.shortfallClosedQty || 0), 0);
      const outstandingQty = Math.max(0, totalQty - recQty - closedQty);
      const skuSummary = items.length === 1
        ? items[0].sku
        : `${items.length} SKUs (${items.map(it => it.sku).join(', ')})`;
      const badgeClass = trf.status === 'Received' ? 'completed' : (trf.status === 'Cancelled' ? 'cancelled' : 'draft');
      let actions = '';
      if (trf.status === 'Draft') {
        actions = `
          <button type="button" class="btn btn-primary trf-dispatch-btn" data-id="${trf.id}" style="padding:4px 8px;font-size:11px;">Dispatch</button>
          <button type="button" class="btn btn-outline trf-cancel-btn" data-id="${trf.id}" style="padding:4px 8px;font-size:11px;">Cancel</button>
        `;
      } else if (trf.status === 'In Transit' || trf.status === 'Partially Received') {
        actions = `
          <button type="button" class="btn btn-primary trf-receive-btn" data-id="${trf.id}" style="padding:4px 8px;font-size:11px;">Receive</button>
          ${trf.status === 'Partially Received' ? `<button type="button" class="btn btn-outline trf-shortfall-btn" data-id="${trf.id}" style="padding:4px 8px;font-size:11px;">Close Shortfall</button>` : ''}
        `;
      } else {
        actions = `<span style="font-size:11px;color:#64748B;">${trf.status}</span>`;
      }

      const qtyMeta = closedQty > 0
        ? `<br><small style="color:#64748B;">${closedQty} closed • ${outstandingQty} open</small>`
        : (outstandingQty > 0 && trf.status !== 'Draft' && trf.status !== 'Cancelled'
          ? `<br><small style="color:#64748B;">${outstandingQty} in transit</small>`
          : '');

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="item-code">${trf.transferNumber}</span><br><small style="color:#64748B;">${skuSummary}</small></td>
        <td>${trf.date}</td>
        <td class="text-left">${trf.fromLocationName}</td>
        <td class="text-left">${trf.toLocationName}</td>
        <td class="text-right">${recQty} / ${totalQty} pcs${qtyMeta}</td>
        <td><span class="status-badge ${badgeClass}">${trf.status}</span></td>
        <td class="text-right"><div class="action-buttons">${actions}</div></td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.trf-dispatch-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        const res = BOP.transactions.dispatchStockTransfer(e.currentTarget.dataset.id, 'Subhajit Ghosh', 'BR-05');
        if (!res.ok) showToast(res.error, 'error');
        else { showToast(`Dispatched ${res.data.transferNumber}.`); renderAll(); }
      });
    });

    tbody.querySelectorAll('.trf-cancel-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        const res = BOP.transactions.cancelDraftTransfer(e.currentTarget.dataset.id, 'BR-05');
        if (!res.ok) showToast(res.error, 'error');
        else { showToast(`Cancelled ${res.data.transferNumber}.`, 'info'); renderAll(); }
      });
    });

    tbody.querySelectorAll('.trf-receive-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        openReceiveModal(e.currentTarget.dataset.id);
      });
    });

    tbody.querySelectorAll('.trf-shortfall-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        openShortfallModal(e.currentTarget.dataset.id);
      });
    });
  }

  function renderCounts() {
    const tbody = document.getElementById('counts-table-body');
    if (!tbody) return;
    const list = BOP.getState().stockCounts || [];
    tbody.innerHTML = '';
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748B;">No stock counts recorded yet.</td></tr>';
      return;
    }

    list.forEach(cnt => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="item-code">${cnt.countNumber}</span></td>
        <td>${cnt.date}</td>
        <td class="text-left">${cnt.locationName}</td>
        <td>${(cnt.items || []).length}</td>
        <td>${cnt.isMaterial ? 'Yes' : 'No'}</td>
        <td><span class="status-badge ${cnt.status === 'Completed' ? 'completed' : 'draft'}">${cnt.status}</span></td>
        <td class="text-right">
          ${cnt.status !== 'Completed'
            ? `<button type="button" class="btn btn-primary cnt-complete-btn" data-id="${cnt.id}" style="padding:4px 8px;font-size:11px;">Complete</button>`
            : '<span style="font-size:11px;color:#64748B;">Completed</span>'}
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.cnt-complete-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        const res = BOP.transactions.completeStockCount(e.currentTarget.dataset.id, 'BR-03', 'Debashis Roy');
        if (!res.ok) showToast(res.error, 'error');
        else { showToast(`Completed ${res.data.countNumber}.`); renderAll(); }
      });
    });
  }

  function renderAdjustments() {
    const tbody = document.getElementById('adj-table-body');
    if (!tbody) return;
    const list = BOP.getState().stockAdjustments || [];
    tbody.innerHTML = '';
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:24px;color:#64748B;">No stock adjustments recorded yet.</td></tr>';
      return;
    }

    list.forEach(adj => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="item-code">${adj.adjustmentNumber}</span></td>
        <td>${adj.date}</td>
        <td class="text-left">${adj.locationName}</td>
        <td><span class="item-code">${adj.sku}</span></td>
        <td>${adj.reason}</td>
        <td class="text-right font-semibold">${adj.deltaQty > 0 ? '+' : ''}${adj.deltaQty}</td>
        <td><span class="status-badge ${adj.status === 'Posted' ? 'completed' : 'draft'}">${adj.status}</span></td>
        <td class="text-right">
          ${adj.status !== 'Posted'
            ? `<button type="button" class="btn btn-primary adj-post-btn" data-id="${adj.id}" style="padding:4px 8px;font-size:11px;">Post</button>`
            : '<span style="font-size:11px;color:#64748B;">Posted</span>'}
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.adj-post-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        const res = BOP.transactions.postStockAdjustment(e.currentTarget.dataset.id, 'BR-03', 'Debashis Roy');
        if (!res.ok) showToast(res.error, 'error');
        else { showToast(`Posted ${res.data.adjustmentNumber}.`); renderAll(); }
      });
    });
  }

  function renderDamaged() {
    const tbody = document.getElementById('dmg-table-body');
    if (!tbody) return;
    const list = BOP.getState().damagedDispositions || [];
    tbody.innerHTML = '';
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748B;">No damaged dispositions recorded yet.</td></tr>';
      return;
    }

    list.forEach(d => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="item-code">${d.id}</span></td>
        <td>${d.date}</td>
        <td class="text-left">${d.locationName}</td>
        <td><span class="item-code">${d.sku}</span></td>
        <td class="text-right">${d.qty}</td>
        <td>${d.disposition}</td>
        <td class="text-left">${d.reason || '—'}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderMovementHistory() {
    const tbody = document.getElementById('movement-history-body');
    if (!tbody) return;
    const state = BOP.getState();
    const locMap = {};
    (state.locations || []).forEach(l => { locMap[l.id] = l.name; });
    const q = (document.getElementById('mov-search-input')?.value || '').trim().toLowerCase();

    const rows = (state.stockMovements || []).filter(m => {
      if (!q) return true;
      return `${m.reference} ${m.type} ${m.sku} ${locMap[m.locationId] || m.locationId} ${m.note || ''}`.toLowerCase().includes(q);
    });

    tbody.innerHTML = '';
    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px;color:#64748B;">No stock movements match the filter.</td></tr>';
      return;
    }

    rows.forEach(m => {
      const tr = document.createElement('tr');
      const qtyColor = m.qtyChange > 0 ? '#065F46' : '#991B1B';
      tr.style.cursor = 'pointer';
      tr.title = 'Click to view movement details';
      tr.innerHTML = `
        <td><span class="item-code">${m.reference}</span></td>
        <td>${m.date}</td>
        <td>${m.type}</td>
        <td><span class="item-code">${m.sku}</span></td>
        <td class="text-left">${locMap[m.locationId] || m.locationId}</td>
        <td>${m.bucket}</td>
        <td class="text-right font-semibold" style="color:${qtyColor};">${m.qtyChange > 0 ? '+' : ''}${m.qtyChange}</td>
        <td class="text-left" style="font-size:12px;color:#475569;">${m.note || '—'}</td>
      `;
      tr.addEventListener('click', () => {
        if (BOP.ui && typeof BOP.ui.openMovementDetailModal === 'function') {
          BOP.ui.openMovementDetailModal(m.id);
        }
      });
      tbody.appendChild(tr);
    });
  }

  let activeReceiveTransferId = null;
  let activeShortfallTransferId = null;

  function getActiveProducts() {
    return (BOP.getState().products || []).filter(p => p.status === 'Active');
  }

  function getAvailableAtLocation(sku, locationId) {
    return BOP.calculations.getStockSummary(BOP.getState(), { sku, locationId }).available;
  }

  function populateSkuSelect(selectEl, fromLocationId, selectedSku) {
    const prev = selectedSku || selectEl.value;
    const products = getActiveProducts();
    selectEl.innerHTML = '';
    products.forEach((p, idx) => {
      const avail = fromLocationId ? getAvailableAtLocation(p.sku, fromLocationId) : 0;
      const opt = document.createElement('option');
      opt.value = p.sku;
      opt.textContent = `${p.sku} — ${p.name} (Avail: ${avail})`;
      if (prev ? p.sku === prev : idx === 0) opt.selected = true;
      selectEl.appendChild(opt);
    });
  }

  function updateTransferRowRemoveButtons() {
    const container = document.getElementById('trf-items-container');
    if (!container) return;
    const rows = container.querySelectorAll('.trf-item-row');
    rows.forEach(row => {
      const btn = row.querySelector('.trf-remove-row-btn');
      if (btn) btn.disabled = rows.length <= 1;
    });
  }

  function addTransferItemRow(initialSku, initialQty) {
    const container = document.getElementById('trf-items-container');
    const fromLocId = document.getElementById('f-trf-from')?.value || '';
    if (!container) return;

    const row = document.createElement('div');
    row.className = 'trf-item-row';
    row.style.cssText = 'display:grid;grid-template-columns:1fr 90px auto;gap:8px;align-items:center;';
    row.innerHTML = `
      <select class="form-control trf-item-sku"></select>
      <input type="number" class="form-control trf-item-qty" value="${initialQty || 1}" min="1">
      <button type="button" class="btn btn-outline trf-remove-row-btn" title="Remove item" style="padding:6px 10px;">&times;</button>
    `;
    const skuSel = row.querySelector('.trf-item-sku');
    populateSkuSelect(skuSel, fromLocId, initialSku);

    row.querySelector('.trf-remove-row-btn').addEventListener('click', () => {
      if (container.querySelectorAll('.trf-item-row').length > 1) {
        row.remove();
        updateTransferRowRemoveButtons();
      }
    });

    container.appendChild(row);
    updateTransferRowRemoveButtons();
  }

  function refreshTransferRowAvailability() {
    const fromLocId = document.getElementById('f-trf-from')?.value || '';
    document.querySelectorAll('#trf-items-container .trf-item-sku').forEach(sel => {
      populateSkuSelect(sel, fromLocId, sel.value);
    });
  }

  function openTransferModal() {
    const state = BOP.getState();
    const activeLocs = (state.locations || []).filter(l => l.status === 'Active');
    const fromSel = document.getElementById('f-trf-from');
    const toSel = document.getElementById('f-trf-to');

    fromSel.innerHTML = '';
    toSel.innerHTML = '';
    activeLocs.forEach((l, idx) => {
      const opt1 = document.createElement('option');
      opt1.value = l.id;
      opt1.textContent = `${l.name} (${l.type})`;
      fromSel.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = l.id;
      opt2.textContent = `${l.name} (${l.type})`;
      if (idx === 1) opt2.selected = true;
      toSel.appendChild(opt2);
    });

    const container = document.getElementById('trf-items-container');
    container.innerHTML = '';
    addTransferItemRow(null, 2);

    document.getElementById('transfer-modal').classList.add('open');
  }

  function openReceiveModal(transferId) {
    const trf = (BOP.getState().stockTransfers || []).find(t => t.id === transferId);
    if (!trf) return;
    activeReceiveTransferId = trf.id;

    document.getElementById('rec-trf-title').textContent = `Receive ${trf.transferNumber}`;
    document.getElementById('rec-trf-subtitle').textContent = `${trf.fromLocationName} → ${trf.toLocationName} • Status: ${trf.status}`;

    const tbody = document.getElementById('rec-trf-items-body');
    tbody.innerHTML = '';
    (trf.items || []).forEach(line => {
      const qty = Number(line.qty || 0);
      const received = Number(line.receivedQty || 0);
      const closed = Number(line.shortfallClosedQty || 0);
      const remaining = Math.max(0, qty - received - closed);

      const tr = document.createElement('tr');
      tr.dataset.sku = line.sku;
      tr.innerHTML = `
        <td><span class="item-code">${line.sku}</span></td>
        <td class="text-left">${line.name || line.sku}</td>
        <td class="text-right">${qty}</td>
        <td class="text-right">${received}</td>
        <td class="text-right">${closed}</td>
        <td class="text-right font-semibold">${remaining}</td>
        <td class="text-right">
          <input type="number" class="form-control rec-line-qty" data-sku="${line.sku}" min="0" max="${remaining}" value="${remaining}" ${remaining === 0 ? 'disabled' : ''} style="width:90px;text-align:right;margin-left:auto;">
        </td>
      `;
      tbody.appendChild(tr);
    });

    document.getElementById('receive-transfer-modal').classList.add('open');
  }

  function openShortfallModal(transferId) {
    const trf = (BOP.getState().stockTransfers || []).find(t => t.id === transferId);
    if (!trf) return;
    const openLines = (trf.items || []).filter(l => (Number(l.qty) - Number(l.receivedQty || 0) - Number(l.shortfallClosedQty || 0)) > 0);
    if (openLines.length === 0) return;

    activeShortfallTransferId = trf.id;
    document.getElementById('sf-modal-title').textContent = `Close Shortfall — ${trf.transferNumber}`;
    const skuSel = document.getElementById('f-sf-sku');
    const qtyInput = document.getElementById('f-sf-qty');
    const reasonInput = document.getElementById('f-sf-reason');

    skuSel.innerHTML = '';
    openLines.forEach((l, idx) => {
      const rem = Number(l.qty) - Number(l.receivedQty || 0) - Number(l.shortfallClosedQty || 0);
      const opt = document.createElement('option');
      opt.value = l.sku;
      opt.dataset.rem = String(rem);
      opt.textContent = `${l.sku} — ${l.name || l.sku} (Outstanding: ${rem})`;
      if (idx === 0) opt.selected = true;
      skuSel.appendChild(opt);
    });

    const firstRem = Number(skuSel.options[0].dataset.rem || 1);
    qtyInput.max = String(firstRem);
    qtyInput.value = String(firstRem);
    reasonInput.value = 'Shrinkage';

    document.getElementById('shortfall-modal').classList.add('open');
  }

  function setupListeners() {
    document.querySelectorAll('#ops-tabs .chip-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    const movSearch = document.getElementById('mov-search-input');
    if (movSearch) {
      movSearch.addEventListener('input', renderMovementHistory);
    }

    document.getElementById('btn-new-transfer').addEventListener('click', openTransferModal);
    document.getElementById('trf-modal-close').addEventListener('click', () => { document.getElementById('transfer-modal').classList.remove('open'); });
    document.getElementById('trf-modal-cancel').addEventListener('click', () => { document.getElementById('transfer-modal').classList.remove('open'); });
    document.getElementById('f-trf-from').addEventListener('change', refreshTransferRowAvailability);
    document.getElementById('btn-trf-add-row').addEventListener('click', () => {
      const usedSkus = new Set(Array.from(document.querySelectorAll('#trf-items-container .trf-item-sku')).map(s => s.value));
      const nextProd = getActiveProducts().find(p => !usedSkus.has(p.sku));
      addTransferItemRow(nextProd ? nextProd.sku : null, 1);
    });

    document.getElementById('trf-modal-save').addEventListener('click', () => {
      const fromLocationId = document.getElementById('f-trf-from').value;
      const toLocationId = document.getElementById('f-trf-to').value;
      const rows = Array.from(document.querySelectorAll('#trf-items-container .trf-item-row'));
      const items = [];
      const seenSkus = new Set();

      for (let i = 0; i < rows.length; i++) {
        const sku = rows[i].querySelector('.trf-item-sku').value;
        const qty = Number(rows[i].querySelector('.trf-item-qty').value);
        if (!sku) {
          showToast('Each row must have a product SKU selected.', 'error');
          return;
        }
        if (seenSkus.has(sku)) {
          showToast(`Duplicate SKU "${sku}" selected. Combine quantities into a single row.`, 'error');
          return;
        }
        if (!Number.isFinite(qty) || qty <= 0) {
          showToast(`Quantity must be greater than 0 for ${sku}.`, 'error');
          return;
        }
        seenSkus.add(sku);
        items.push({ sku, qty });
      }

      const res = BOP.transactions.createStockTransfer({
        fromLocationId,
        toLocationId,
        items
      }, 'BR-05');
      if (!res.ok) { showToast(res.error, 'error'); return; }
      document.getElementById('transfer-modal').classList.remove('open');
      showToast(`Created Draft ${res.data.transferNumber} (${res.data.items.length} line${res.data.items.length > 1 ? 's' : ''}).`);
      switchTab('transfers');
      renderAll();
    });

    document.getElementById('rec-modal-close').addEventListener('click', () => { document.getElementById('receive-transfer-modal').classList.remove('open'); });
    document.getElementById('rec-modal-cancel').addEventListener('click', () => { document.getElementById('receive-transfer-modal').classList.remove('open'); });
    document.getElementById('rec-modal-confirm').addEventListener('click', () => {
      if (!activeReceiveTransferId) return;
      const inputs = Array.from(document.querySelectorAll('#rec-trf-items-body .rec-line-qty'));
      const receivedItems = inputs.map(inp => ({
        sku: inp.dataset.sku,
        receivedQty: Number(inp.value)
      }));
      const res = BOP.transactions.receiveStockTransfer(activeReceiveTransferId, receivedItems, 'Ananya Sen', 'BR-04');
      if (!res.ok) { showToast(res.error, 'error'); return; }
      document.getElementById('receive-transfer-modal').classList.remove('open');
      activeReceiveTransferId = null;
      showToast(`Received ${res.data.transferNumber} (${res.data.status}).`);
      renderAll();
    });

    document.getElementById('sf-modal-close').addEventListener('click', () => { document.getElementById('shortfall-modal').classList.remove('open'); });
    document.getElementById('sf-modal-cancel').addEventListener('click', () => { document.getElementById('shortfall-modal').classList.remove('open'); });
    document.getElementById('f-sf-sku').addEventListener('change', (e) => {
      const opt = e.target.selectedOptions[0];
      if (!opt) return;
      const rem = Number(opt.dataset.rem || 1);
      const qtyInput = document.getElementById('f-sf-qty');
      qtyInput.max = String(rem);
      qtyInput.value = String(rem);
    });
    document.getElementById('sf-modal-confirm').addEventListener('click', () => {
      if (!activeShortfallTransferId) return;
      const sku = document.getElementById('f-sf-sku').value;
      const qty = Number(document.getElementById('f-sf-qty').value);
      const reason = document.getElementById('f-sf-reason').value;
      const res = BOP.transactions.closeTransferShortfall(activeShortfallTransferId, sku, qty, reason, 'BR-03');
      if (!res.ok) { showToast(res.error, 'error'); return; }
      document.getElementById('shortfall-modal').classList.remove('open');
      activeShortfallTransferId = null;
      showToast(`Closed shortfall on ${res.data.transferNumber} (${res.data.status}).`);
      renderAll();
    });

    document.getElementById('btn-new-count').addEventListener('click', () => {
      const sku = window.prompt('Enter SKU for ad hoc count at Central Warehouse:', 'NK-1001');
      if (!sku) return;
      const countedStr = window.prompt('Enter counted physical quantity:', '18');
      if (countedStr === null) return;
      const res = BOP.transactions.createStockCount({
        locationId: 'LOC-WH-01',
        items: [{ sku: sku.trim(), countedQty: Number(countedStr) }]
      }, 'BR-05');
      if (!res.ok) showToast(res.error, 'error');
      else { showToast(`Created ${res.data.countNumber}.`); renderAll(); }
    });

    document.getElementById('btn-new-adj').addEventListener('click', () => {
      const sku = window.prompt('Enter SKU for adjustment at Central Warehouse:', 'NK-1001');
      if (!sku) return;
      const deltaStr = window.prompt('Enter delta qty (e.g. -1 or 1):', '-1');
      if (!deltaStr) return;
      const res = BOP.transactions.createStockAdjustment({
        locationId: 'LOC-WH-01',
        sku: sku.trim(),
        deltaQty: Number(deltaStr),
        reason: 'Shrinkage',
        isMaterial: true
      }, 'BR-05');
      if (!res.ok) showToast(res.error, 'error');
      else { showToast(`Created ${res.data.adjustmentNumber} (Pending Approval).`); renderAll(); }
    });

    document.getElementById('btn-new-dmg').addEventListener('click', () => {
      const sku = window.prompt('Enter SKU for Damaged Stock action at Central Warehouse:', 'NK-1001');
      if (!sku) return;
      const disp = window.prompt('Enter disposition (Move to Damaged | Write-off | Return to Supplier):', 'Move to Damaged');
      if (!disp) return;
      const qtyStr = window.prompt('Enter quantity:', '1');
      if (!qtyStr) return;
      const res = BOP.transactions.recordDamagedDisposition({
        locationId: 'LOC-WH-01',
        sku: sku.trim(),
        qty: Number(qtyStr),
        disposition: disp.trim(),
        reason: disp.trim() === 'Move to Damaged' ? 'Damaged in storage' : `${disp.trim()} disposition`,
        isMaterial: disp.trim() === 'Write-off',
        approverRoleId: disp.trim() === 'Write-off' ? 'BR-03' : undefined,
        approverName: disp.trim() === 'Write-off' ? 'Debashis Roy' : undefined,
        user: 'Subhajit Ghosh'
      }, 'BR-05');
      if (!res.ok) showToast(res.error, 'error');
      else { showToast(`Recorded ${res.data.id} (${res.data.disposition}).`); renderAll(); }
    });
  }
})();
