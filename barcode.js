/**
 * Barcode & Tagging — Integrated with BOP Shared Business Foundation
 * Printing labels records print history and NEVER alters inventory quantities.
 */
(function () {
  'use strict';

  let printItems = [];
  let activePreviewItem = null;
  let loadedGrn = null;
  let loadSourceType = 'GRN';
  let showMRP = true;
  let showPlating = true;

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    populateDropdowns();
    setupListeners();

    const params = new URLSearchParams(window.location.search);
    const grnParam = params.get('grn');
    if (grnParam) {
      const sel = document.getElementById('filter-grn');
      if (sel) {
        sel.value = grnParam;
        loadSelectedGrn();
      }
    } else {
      updateWorkflowUI();
      renderTable();
      updatePreview(null);
      updateQueueStats();
    }
    renderRegister();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function populateDropdowns() {
    const state = BOP.getState();
    const supSel = document.getElementById('filter-supplier');
    if (supSel) {
      supSel.innerHTML = '<option value="ALL">All Suppliers</option>';
      state.suppliers.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.code} | ${s.name}`;
        supSel.appendChild(opt);
      });
    }

    const grnSel = document.getElementById('filter-grn');
    if (grnSel) {
      grnSel.innerHTML = '<option value="">-- Select Completed GRN --</option>';
      state.grns
        .filter(g => g.status === 'Completed')
        .forEach(g => {
          const opt = document.createElement('option');
          opt.value = g.grnNumber;
          opt.textContent = `${g.grnNumber} (${g.supplierName} • ${g.date})`;
          grnSel.appendChild(opt);
        });
    }
  }

  function loadSelectedGrn() {
    const grnNumber = document.getElementById('filter-grn').value;
    if (!grnNumber) {
      showToast('Please select a completed GRN first.', 'info');
      return;
    }
    const state = BOP.getState();
    const grn = state.grns.find(g => g.grnNumber === grnNumber);
    if (!grn) {
      showToast('GRN not found in shared state.', 'error');
      return;
    }

    loadedGrn = grn;
    loadSourceType = 'GRN';
    document.getElementById('filter-date').value = grn.date || '';

    const printedSet = new Set(
      state.barcodeRecords
        .filter(r => r.grnNumber === grn.grnNumber && r.status === 'Printed')
        .map(r => r.sku)
    );

    printItems = (grn.items || []).map((it, idx) => {
      const prod = state.products.find(p => p.sku === it.sku || p.id === it.productId) || {};
      const existingRec = state.barcodeRecords.find(r => r.grnNumber === grn.grnNumber && r.sku === it.sku);
      return {
        id: idx + 1,
        issuanceId: existingRec ? existingRec.id : null,
        sku: it.sku,
        barcode: (existingRec && existingRec.barcode) || prod.barcode || ('CJ-' + it.sku),
        name: prod.name || it.name,
        category: prod.category || 'Jewellery',
        plating: prod.plating || 'Plated',
        baseMaterial: prod.baseMaterial || 'Alloy',
        sellingPrice: Number(prod.sellingPrice || 0),
        copies: Number(it.qty || 1),
        status: printedSet.has(it.sku) ? 'Printed' : 'Pending',
        selected: true
      };
    });

    activePreviewItem = printItems[0] || null;
    updateWorkflowUI();
    renderTable();
    updatePreview(activePreviewItem);
    updateQueueStats();
    showToast(`Loaded ${printItems.length} item(s) from ${grn.grnNumber}`);
  }

  function loadFromCatalogue() {
    const state = BOP.getState();
    loadedGrn = null;
    loadSourceType = 'CATALOGUE';
    document.getElementById('filter-date').value = '';
    const grnSel = document.getElementById('filter-grn');
    if (grnSel) grnSel.value = '';

    printItems = (state.products || [])
      .filter(p => p.status === 'Active')
      .map((prod, idx) => ({
        id: idx + 1,
        issuanceId: null,
        sku: prod.sku,
        barcode: prod.barcode || ('CJ-' + prod.sku),
        name: prod.name,
        category: prod.category || 'Jewellery',
        plating: prod.plating || 'Plated',
        baseMaterial: prod.baseMaterial || 'Alloy',
        sellingPrice: Number(prod.sellingPrice || 0),
        copies: 1,
        status: 'Pending',
        selected: idx < 5
      }));

    activePreviewItem = printItems[0] || null;
    updateWorkflowUI();
    renderTable();
    updatePreview(activePreviewItem);
    updateQueueStats();
    showToast(`Loaded ${printItems.length} Active SKU(s) from CM-02 Catalogue (no stock fabricated).`, 'info');
  }

  function updateWorkflowUI() {
    const hasItems = printItems.length > 0;
    const step2 = document.getElementById('step-review-card');
    const step3 = document.getElementById('step-preview-card');
    const step4 = document.getElementById('step-print-card');

    [step2, step3, step4].forEach(card => {
      if (card) card.classList.toggle('workflow-step-locked', !hasItems);
    });

    const lockIds = [
      'btn-select-all-rows', 'btn-clear-selection', 'search-item-desc',
      'header-select-checkbox', 'scan-barcode-input', 'btn-add-print-item',
      'btn-draft-print', 'btn-print-selected', 'btn-print-all'
    ];
    lockIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = !hasItems;
    });

    const statusEl = document.getElementById('grn-load-status');
    const hintEl = document.getElementById('footer-workflow-hint');
    const grnBtn = document.getElementById('btn-load-grn-items');
    const catBtn = document.getElementById('btn-load-catalogue');
    if (hasItems) {
      const isGrn = loadSourceType === 'GRN';
      if (grnBtn) {
        grnBtn.classList.toggle('btn-primary', isGrn);
        grnBtn.classList.toggle('btn-outline', !isGrn);
      }
      if (catBtn) {
        catBtn.classList.toggle('btn-primary', !isGrn);
        catBtn.classList.toggle('btn-outline', isGrn);
      }
      const srcLabel = loadedGrn ? loadedGrn.grnNumber : 'CM-02 Catalogue';
      if (statusEl) statusEl.textContent = `Loaded ${srcLabel} (${printItems.length} SKUs)`;
      if (hintEl) hintEl.textContent = 'Ready to generate Pending, preview, and print labels (zero stock impact)';
    } else {
      if (statusEl) statusEl.textContent = 'Select a Completed GRN or load from Catalogue to continue.';
      if (hintEl) hintEl.textContent = 'Start by selecting a source in Step 1';
    }
  }

  function renderTable() {
    const tbody = document.getElementById('barcode-table-body');
    const emptyState = document.getElementById('table-empty-state');
    if (!tbody) return;
    tbody.innerHTML = '';

    const q = (document.getElementById('search-item-desc').value || '').toLowerCase();
    const filtered = printItems.filter(it => {
      if (!q) return true;
      return `${it.barcode} ${it.sku} ${it.name} ${it.category}`.toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      return;
    }
    if (emptyState) emptyState.style.display = 'none';

    filtered.forEach(item => {
      const tr = document.createElement('tr');
      if (activePreviewItem && activePreviewItem.sku === item.sku) tr.classList.add('selected-row');
      const badgeClass = item.status === 'Printed' ? 'completed' : 'draft';

      tr.innerHTML = `
        <td><input type="checkbox" class="bc-row-check" data-sku="${item.sku}" ${item.selected ? 'checked' : ''}></td>
        <td><span class="item-code">${item.barcode}</span><br><small style="color:#64748B;">${item.sku}</small></td>
        <td class="text-left font-medium">${item.name}</td>
        <td>${item.category}</td>
        <td>${item.plating}</td>
        <td class="text-right font-semibold">${BOP.ui.formatCurrency(item.sellingPrice)}</td>
        <td><span class="status-badge ${badgeClass}">${item.status}</span></td>
        <td>
          <input type="number" class="form-control bc-copies-input" data-sku="${item.sku}" value="${item.copies}" min="1" step="1" style="width:68px;text-align:center;padding:4px;">
        </td>
        <td>
          <button type="button" class="btn btn-outline bc-preview-btn" data-sku="${item.sku}" style="padding:4px 8px;font-size:11px;">Preview</button>
        </td>
      `;

      tr.addEventListener('click', (e) => {
        if (e.target.closest('input') || e.target.closest('button')) return;
        activePreviewItem = item;
        renderTable();
        updatePreview(item);
      });

      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.bc-row-check').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const it = printItems.find(p => p.sku === e.target.dataset.sku);
        if (it) it.selected = e.target.checked;
        updateQueueStats();
      });
    });

    tbody.querySelectorAll('.bc-copies-input').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const it = printItems.find(p => p.sku === e.target.dataset.sku);
        if (it) it.copies = Math.max(1, parseInt(e.target.value || '1', 10));
        updateQueueStats();
      });
    });

    tbody.querySelectorAll('.bc-preview-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const it = printItems.find(p => p.sku === e.currentTarget.dataset.sku);
        if (it) {
          activePreviewItem = it;
          renderTable();
          updatePreview(it);
        }
      });
    });
  }

  function updatePreview(item) {
    const placeholder = document.getElementById('preview-placeholder');
    const tag = document.getElementById('preview-jewelry-tag');
    if (!item) {
      if (placeholder) placeholder.style.display = 'flex';
      if (tag) tag.style.display = 'none';
      return;
    }
    if (placeholder) placeholder.style.display = 'none';
    if (tag) tag.style.display = 'flex';

    document.getElementById('tag-barcode-text').textContent = item.barcode;
    document.getElementById('tag-item-code').textContent = item.sku;
    document.getElementById('tag-desc-title').textContent = item.name;
    document.getElementById('tag-category').textContent = item.category;
    document.getElementById('tag-plating').textContent = item.plating;
    document.getElementById('tag-material').textContent = item.baseMaterial;
    document.getElementById('tag-mrp').textContent = BOP.ui.formatCurrency(item.sellingPrice);

    const mrpRow = document.getElementById('tag-mrp-row');
    if (mrpRow) mrpRow.style.display = showMRP ? 'flex' : 'none';
    const platingRow = document.getElementById('tag-plating-row');
    if (platingRow) platingRow.style.display = showPlating ? 'flex' : 'none';

    const tpl = document.getElementById('template-select')?.value || 'DUAL_WING';
    tag.classList.remove('template-dual-wing', 'template-single-wing', 'template-hang-tag');
    if (tpl === 'SINGLE_WING') tag.classList.add('template-single-wing');
    else if (tpl === 'HANG_TAG') tag.classList.add('template-hang-tag');
    else tag.classList.add('template-dual-wing');
  }

  function updateQueueStats() {
    const selected = printItems.filter(it => it.selected);
    const totalCopies = selected.reduce((s, it) => s + Number(it.copies || 1), 0);
    document.getElementById('stats-selected-count').textContent = String(selected.length);
    document.getElementById('stats-total-copies').textContent = String(totalCopies);
  }

  function generatePendingIssuances(targets) {
    const template = document.getElementById('template-select').value;
    const needGen = targets.filter(t => !t.issuanceId);
    if (needGen.length > 0) {
      const genRes = BOP.transactions.generateBarcodes({
        sourceType: loadSourceType,
        grnNumber: loadedGrn ? loadedGrn.grnNumber : null,
        template: template,
        items: needGen.map(t => ({
          sku: t.sku,
          barcode: t.barcode,
          copies: t.copies
        }))
      });
      if (!genRes.ok) {
        showToast(genRes.error, 'error');
        return false;
      }
      genRes.data.forEach(rec => {
        const match = needGen.find(t => t.sku === rec.sku && !t.issuanceId);
        if (match) {
          match.issuanceId = rec.id;
          match.barcode = rec.barcode;
          match.status = 'Pending';
        }
      });
    }
    return true;
  }

  function executePrint(onlySelected) {
    const targets = onlySelected ? printItems.filter(it => it.selected) : printItems;
    if (targets.length === 0) {
      showToast('Select at least one item to print.', 'info');
      return;
    }
    if (!generatePendingIssuances(targets)) return;

    const template = document.getElementById('template-select').value;
    const ids = targets.map(t => t.issuanceId).filter(Boolean);
    const res = BOP.transactions.printBarcodeIssuances(ids, template);

    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }

    targets.forEach(t => { t.status = 'Printed'; });
    renderTable();
    renderRegister();
    const totalLabels = targets.reduce((s, t) => s + Number(t.copies || 1), 0);
    showToast(`Printed ${totalLabels} label(s) (${ids.length} issuance(s) -> Printed). Inventory unchanged.`);
  }

  function renderRegister() {
    const tbody = document.getElementById('reg-table-body');
    if (!tbody) return;
    const state = BOP.getState();
    const q = (document.getElementById('reg-search-input')?.value || '').trim().toLowerCase();
    const stFilter = document.getElementById('reg-status-filter')?.value || 'ALL';
    const srcFilter = document.getElementById('reg-source-filter')?.value || 'ALL';

    let rows = state.barcodeRecords || [];
    if (q) {
      const res = BOP.transactions.resolveBarcode(q);
      const matchedIds = new Set((res.ok ? res.data : []).map(m => m.issuance.id));
      rows = rows.filter(r => matchedIds.has(r.id) || (r.productName || '').toLowerCase().includes(q));
    }
    if (stFilter !== 'ALL') rows = rows.filter(r => (r.status || 'Printed') === stFilter);
    if (srcFilter !== 'ALL') rows = rows.filter(r => (r.sourceType || 'GRN') === srcFilter);

    tbody.innerHTML = '';
    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:#64748B;">No matching barcode issuances found in CM-06 Register.</td></tr>';
      return;
    }

    rows.forEach(rec => {
      const status = rec.status || 'Printed';
      const isPrinted = status === 'Printed';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="item-code">${rec.id}</span></td>
        <td><span class="item-code">${rec.barcode}</span>${rec.unitIdentityRef ? `<div style="font-size:10px;color:#0F766E;">Unit: ${rec.unitIdentityRef}</div>` : ''}</td>
        <td class="text-left"><div class="font-medium">${rec.productName || rec.sku}</div><div style="font-size:11px;color:#64748B;">${rec.sku}</div></td>
        <td>${rec.identityMode || 'SKU'}</td>
        <td>${rec.grnNumber || rec.sourceType || 'GRN'}</td>
        <td><span class="status-badge ${isPrinted ? 'completed' : 'draft'}">${status}</span></td>
        <td class="text-right">${rec.copies || 1}</td>
        <td class="text-right">${rec.reprintCount || 0}</td>
        <td class="text-right">
          ${isPrinted
            ? `<button type="button" class="btn btn-outline reg-reprint-btn" data-id="${rec.id}" style="padding:4px 8px;font-size:11px;">Reprint</button>`
            : `<button type="button" class="btn btn-primary reg-print-btn" data-id="${rec.id}" style="padding:4px 8px;font-size:11px;">Print</button>`}
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.reg-print-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const tpl = document.getElementById('template-select')?.value || 'DUAL_WING';
        const res = BOP.transactions.printBarcodeIssuances([id], tpl);
        if (!res.ok) { showToast(res.error, 'error'); return; }
        showToast(`Printed issuance ${id}. Inventory unchanged.`);
        renderRegister();
      });
    });

    tbody.querySelectorAll('.reg-reprint-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const reason = window.prompt('Reprint reason (optional, recorded in CJ-12 history):', 'Tag replacement');
        if (reason === null) return;
        const res = BOP.transactions.reprintBarcode(id, reason);
        if (!res.ok) { showToast(res.error, 'error'); return; }
        showToast(`Reprinted ${res.data.barcode} (Reprints: ${res.data.reprintCount}). Inventory unchanged.`);
        renderRegister();
      });
    });
  }

  function setupListeners() {
    document.getElementById('btn-load-grn-items').addEventListener('click', loadSelectedGrn);
    const catBtn = document.getElementById('btn-load-catalogue');
    if (catBtn) catBtn.addEventListener('click', loadFromCatalogue);
    document.getElementById('search-item-desc').addEventListener('input', renderTable);

    ['reg-search-input', 'reg-status-filter', 'reg-source-filter'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(id === 'reg-search-input' ? 'input' : 'change', renderRegister);
    });

    const genBtn = document.getElementById('btn-draft-print');
    if (genBtn) {
      genBtn.addEventListener('click', () => {
        const targets = printItems.filter(it => it.selected);
        if (targets.length === 0) { showToast('Select at least one item to generate.', 'info'); return; }
        if (generatePendingIssuances(targets)) {
          renderTable();
          renderRegister();
          showToast(`Generated ${targets.length} Pending issuance(s) in CM-06 Register.`);
        }
      });
    }

    document.getElementById('btn-select-all-rows').addEventListener('click', () => {
      printItems.forEach(it => { it.selected = true; });
      renderTable();
      updateQueueStats();
    });

    document.getElementById('btn-clear-selection').addEventListener('click', () => {
      printItems.forEach(it => { it.selected = false; });
      renderTable();
      updateQueueStats();
    });

    document.getElementById('header-select-checkbox').addEventListener('change', (e) => {
      printItems.forEach(it => { it.selected = e.target.checked; });
      renderTable();
      updateQueueStats();
    });

    const settingsTrigger = document.getElementById('barcode-settings-trigger');
    const settingsContent = document.getElementById('barcode-settings-content');
    if (settingsTrigger && settingsContent) {
      settingsTrigger.addEventListener('click', () => {
        settingsTrigger.classList.toggle('open');
        settingsContent.classList.toggle('open');
      });
    }

    document.getElementById('show-mrp-checkbox').addEventListener('change', (e) => {
      showMRP = e.target.checked;
      updatePreview(activePreviewItem);
    });
    document.getElementById('show-plating-checkbox').addEventListener('change', (e) => {
      showPlating = e.target.checked;
      updatePreview(activePreviewItem);
    });

    const templateSel = document.getElementById('template-select');
    if (templateSel) {
      templateSel.addEventListener('change', () => {
        updatePreview(activePreviewItem);
      });
    }

    document.getElementById('btn-print-selected').addEventListener('click', () => executePrint(true));
    document.getElementById('btn-print-all').addEventListener('click', () => executePrint(false));
    document.getElementById('btn-cancel-print').addEventListener('click', () => {
      window.location.href = 'grn_list.html';
    });
  }
})();
