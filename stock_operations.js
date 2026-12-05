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
    if (tabParam && ['transfers', 'counts', 'adjustments', 'damaged'].includes(tabParam)) {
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
    ['transfers', 'counts', 'adjustments', 'damaged'].forEach(t => {
      const el = document.getElementById(`tab-${t}`);
      if (el) el.style.display = t === tab ? 'block' : 'none';
    });
  }

  function renderAll() {
    renderTransfers();
    renderCounts();
    renderAdjustments();
    renderDamaged();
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
      const totalQty = (trf.items || []).reduce((s, it) => s + Number(it.qty || 0), 0);
      const recQty = (trf.items || []).reduce((s, it) => s + Number(it.receivedQty || 0), 0);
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

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="item-code">${trf.transferNumber}</span></td>
        <td>${trf.date}</td>
        <td class="text-left">${trf.fromLocationName}</td>
        <td class="text-left">${trf.toLocationName}</td>
        <td class="text-right">${recQty} / ${totalQty} pcs</td>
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
        const id = e.currentTarget.dataset.id;
        const trf = (BOP.getState().stockTransfers || []).find(t => t.id === id);
        if (!trf) return;
        const line = trf.items[0];
        const rem = Number(line.qty) - Number(line.receivedQty || 0) - Number(line.shortfallClosedQty || 0);
        const qtyStr = trf.items.length === 1
          ? window.prompt(`Receive qty for ${line.sku} (remaining In Transit: ${rem}):`, String(rem))
          : null;
        if (qtyStr === null && trf.items.length === 1) return;
        const override = trf.items.length === 1 ? [{ sku: line.sku, receivedQty: Number(qtyStr) }] : null;
        const res = BOP.transactions.receiveStockTransfer(id, override, 'Ananya Sen', 'BR-04');
        if (!res.ok) showToast(res.error, 'error');
        else { showToast(`Received ${res.data.transferNumber} (${res.data.status}).`); renderAll(); }
      });
    });

    tbody.querySelectorAll('.trf-shortfall-btn').forEach(b => {
      b.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const trf = (BOP.getState().stockTransfers || []).find(t => t.id === id);
        if (!trf) return;
        const line = trf.items.find(l => (Number(l.qty) - Number(l.receivedQty || 0) - Number(l.shortfallClosedQty || 0)) > 0);
        if (!line) return;
        const rem = Number(line.qty) - Number(line.receivedQty || 0) - Number(line.shortfallClosedQty || 0);
        const reason = window.prompt(`Reason to close remaining ${rem} In Transit shortfall for ${line.sku}:`, 'Shrinkage');
        if (!reason) return;
        const res = BOP.transactions.closeTransferShortfall(id, line.sku, rem, reason, 'BR-03');
        if (!res.ok) showToast(res.error, 'error');
        else { showToast(`Closed shortfall on ${res.data.transferNumber} (${res.data.status}).`); renderAll(); }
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

  function openTransferModal() {
    const state = BOP.getState();
    const activeLocs = (state.locations || []).filter(l => l.status === 'Active');
    const fromSel = document.getElementById('f-trf-from');
    const toSel = document.getElementById('f-trf-to');
    const skuSel = document.getElementById('f-trf-sku');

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

    skuSel.innerHTML = '';
    (state.products || []).filter(p => p.status === 'Active').forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.sku;
      opt.textContent = `${p.sku} — ${p.name}`;
      skuSel.appendChild(opt);
    });

    document.getElementById('transfer-modal').classList.add('open');
  }

  function setupListeners() {
    document.querySelectorAll('#ops-tabs .chip-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('btn-new-transfer').addEventListener('click', openTransferModal);
    document.getElementById('trf-modal-close').addEventListener('click', () => { document.getElementById('transfer-modal').classList.remove('open'); });
    document.getElementById('trf-modal-cancel').addEventListener('click', () => { document.getElementById('transfer-modal').classList.remove('open'); });

    document.getElementById('trf-modal-save').addEventListener('click', () => {
      const res = BOP.transactions.createStockTransfer({
        fromLocationId: document.getElementById('f-trf-from').value,
        toLocationId: document.getElementById('f-trf-to').value,
        items: [{
          sku: document.getElementById('f-trf-sku').value,
          qty: Number(document.getElementById('f-trf-qty').value || 1)
        }]
      }, 'BR-05');
      if (!res.ok) { showToast(res.error, 'error'); return; }
      document.getElementById('transfer-modal').classList.remove('open');
      showToast(`Created Draft ${res.data.transferNumber}.`);
      switchTab('transfers');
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
