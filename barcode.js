/**
 * Barcode & Tagging — Integrated with BOP Shared Business Foundation
 * Printing labels records print history and NEVER alters inventory quantities.
 */
(function () {
  'use strict';

  let printItems = [];
  let activePreviewItem = null;
  let loadedGrn = null;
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
    document.getElementById('filter-date').value = grn.date || '';

    const printedSet = new Set(
      state.barcodeRecords
        .filter(r => r.grnNumber === grn.grnNumber)
        .map(r => r.sku)
    );

    printItems = (grn.items || []).map((it, idx) => {
      const prod = state.products.find(p => p.sku === it.sku || p.id === it.productId) || {};
      return {
        id: idx + 1,
        sku: it.sku,
        barcode: prod.barcode || it.sku,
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

  function updateWorkflowUI() {
    const hasGrn = Boolean(loadedGrn && printItems.length > 0);
    const step2 = document.getElementById('step-review-card');
    const step3 = document.getElementById('step-preview-card');
    const step4 = document.getElementById('step-print-card');

    [step2, step3, step4].forEach(card => {
      if (card) card.classList.toggle('workflow-step-locked', !hasGrn);
    });

    const lockIds = [
      'btn-select-all-rows', 'btn-clear-selection', 'search-item-desc',
      'header-select-checkbox', 'scan-barcode-input', 'btn-add-print-item',
      'btn-draft-print', 'btn-print-selected', 'btn-print-all'
    ];
    lockIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = !hasGrn;
    });

    const statusEl = document.getElementById('grn-load-status');
    const hintEl = document.getElementById('footer-workflow-hint');
    if (hasGrn) {
      if (statusEl) statusEl.textContent = `Loaded ${loadedGrn.grnNumber} (${printItems.length} SKUs)`;
      if (hintEl) hintEl.textContent = 'Ready to preview and print labels (does not change stock)';
    } else {
      if (statusEl) statusEl.textContent = 'Select a GRN above, then load its items to continue.';
      if (hintEl) hintEl.textContent = 'Start by selecting a GRN in Step 1';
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
  }

  function updateQueueStats() {
    const selected = printItems.filter(it => it.selected);
    const totalCopies = selected.reduce((s, it) => s + Number(it.copies || 1), 0);
    document.getElementById('stats-selected-count').textContent = String(selected.length);
    document.getElementById('stats-total-copies').textContent = String(totalCopies);
  }

  function executePrint(onlySelected) {
    const targets = onlySelected ? printItems.filter(it => it.selected) : printItems;
    if (targets.length === 0) {
      showToast('Select at least one item to print.', 'info');
      return;
    }
    const template = document.getElementById('template-select').value;
    const res = BOP.transactions.recordBarcodePrint({
      grnNumber: loadedGrn ? loadedGrn.grnNumber : null,
      locationId: loadedGrn ? loadedGrn.locationId : 'LOC-WH-01',
      template: template,
      items: targets.map(t => ({
        sku: t.sku,
        name: t.name,
        barcode: t.barcode,
        copies: t.copies
      }))
    });

    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }

    targets.forEach(t => { t.status = 'Printed'; });
    renderTable();
    const totalLabels = targets.reduce((s, t) => s + Number(t.copies || 1), 0);
    showToast(`Recorded print job (${totalLabels} labels). Inventory quantities unchanged.`);
  }

  function setupListeners() {
    document.getElementById('btn-load-grn-items').addEventListener('click', loadSelectedGrn);
    document.getElementById('search-item-desc').addEventListener('input', renderTable);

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

    document.getElementById('btn-print-selected').addEventListener('click', () => executePrint(true));
    document.getElementById('btn-print-all').addEventListener('click', () => executePrint(false));
    document.getElementById('btn-cancel-print').addEventListener('click', () => {
      window.location.href = 'grn_list.html';
    });
  }
})();
