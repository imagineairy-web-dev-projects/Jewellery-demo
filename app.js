/**
 * Receive Goods (GRN) — Integrated with BOP Shared Business Foundation
 */
(function () {
  'use strict';

  let grnLines = [];
  let editingDraftId = null;
  const openNoteIndices = new Set();

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    populateDropdowns();
    loadInitialContext();
    renderTable();
    updateSummary();

    setupAccordionListeners();
    setupFormListeners();
    setupActionListeners();
    setupAutocomplete();
    setupKeyboardShortcuts();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function populateDropdowns() {
    const state = BOP.getState();

    const supSelect = document.getElementById('supplier-select');
    if (supSelect) {
      supSelect.innerHTML = '';
      state.suppliers.filter(s => s.status === 'Active').forEach(sup => {
        const opt = document.createElement('option');
        opt.value = sup.id;
        opt.textContent = `${sup.code} | ${sup.name}`;
        supSelect.appendChild(opt);
      });
    }

    const poSelect = document.getElementById('po-select');
    if (poSelect) {
      poSelect.innerHTML = '<option value="none">None (Direct Receipt)</option>';
      state.purchaseOrders
        .filter(po => po.status === 'Open' || po.status === 'Partial')
        .forEach(po => {
          const opt = document.createElement('option');
          opt.value = po.id;
          opt.textContent = `${po.poNumber} — ${po.supplierName} (${po.status})`;
          poSelect.appendChild(opt);
        });
    }

    const whSelect = document.getElementById('warehouse-select');
    if (whSelect) {
      whSelect.innerHTML = '';
      state.locations.filter(l => l.status === 'Active').forEach(loc => {
        const opt = document.createElement('option');
        opt.value = loc.id;
        opt.textContent = `${loc.name} (${loc.type})`;
        if (loc.isDefaultReceiving) opt.selected = true;
        whSelect.appendChild(opt);
      });
    }

    const empSelect = document.getElementById('employee-select');
    if (empSelect) {
      empSelect.innerHTML = '';
      state.users.filter(u => u.status === 'Active').forEach(u => {
        const opt = document.createElement('option');
        opt.value = u.name;
        opt.textContent = `${u.name} (${u.roleName})`;
        empSelect.appendChild(opt);
      });
    }

    const invDate = document.getElementById('invoice-date-input');
    if (invDate && !invDate.value) {
      invDate.value = new Date().toISOString().slice(0, 10);
    }
  }

  function loadInitialContext() {
    const state = BOP.getState();
    const params = new URLSearchParams(window.location.search);
    const grnParam = params.get('grn');
    const poParam = params.get('po');

    if (poParam) {
      const po = state.purchaseOrders.find(p => p.id === poParam || p.poNumber === poParam);
      if (po && (po.status === 'Open' || po.status === 'Partial')) {
        const poSel = document.getElementById('po-select');
        if (poSel) poSel.value = po.id;
        loadPoIntoForm(po);
        return;
      }
    }

    if (grnParam) {
      const existing = state.grns.find(g => g.id === grnParam || g.grnNumber === grnParam);
      if (existing && existing.status === 'Draft') {
        editingDraftId = existing.id;
        const poSel = document.getElementById('po-select');
        if (poSel) {
          poSel.value = existing.poId || 'none';
          if (existing.items && existing.items.length > 0) {
            poSel.disabled = true;
          }
        }
        const supSelect = document.getElementById('supplier-select');
        if (supSelect && existing.supplierId) {
          if (!Array.from(supSelect.options).some(o => o.value === existing.supplierId)) {
            const opt = document.createElement('option');
            opt.value = existing.supplierId;
            opt.textContent = `${existing.supplierName} (Inactive — PO-linked)`;
            supSelect.appendChild(opt);
          }
          supSelect.value = existing.supplierId;
        }
        document.getElementById('invoice-no-input').value = existing.invoiceNo || '';
        document.getElementById('invoice-date-input').value = existing.invoiceDate || '';
        document.getElementById('warehouse-select').value = existing.locationId || 'LOC-WH-01';
        const notesEl = document.getElementById('notes-input');
        if (notesEl) notesEl.value = existing.notes || '';
        document.getElementById('other-charges').value = existing.additionalCosts || 0;
        document.getElementById('tax-type').value = String(existing.taxRate !== undefined ? existing.taxRate : 3);
        grnLines = existing.items.map(it => {
          const prod = state.products.find(p => p.sku === it.sku);
          return {
            productId: it.productId,
            sku: it.sku,
            name: it.name,
            category: prod ? prod.category : '',
            plating: prod ? prod.plating : '',
            individualTracking: prod ? Boolean(prod.individualTracking) : false,
            qty: it.qty,
            qtyDamaged: it.qtyDamaged || 0,
            qtyHeld: it.qtyHeld || 0,
            discrepancyNote: it.discrepancyNote || '',
            unitIdentities: it.unitIdentities || [],
            unitCost: it.unitCost
          };
        });
        showToast(`Loaded Draft ${existing.grnNumber}`, 'info');
        return;
      }
    }

    // Default starter lines from Active CJ imitation catalogue for easy demonstration
    const starterSkus = ['NK-1001', 'ER-1006', 'BG-1011'];
    grnLines = starterSkus
      .map(sku => state.products.find(p => p.sku === sku && p.status === 'Active'))
      .filter(Boolean)
      .map((p, idx) => ({
        productId: p.id,
        sku: p.sku,
        name: p.name,
        category: p.category,
        plating: p.plating,
        qty: idx === 0 ? 5 : 4,
        unitCost: p.purchaseCost
      }));
  }

  function loadPoIntoForm(po) {
    const state = BOP.getState();
    const supSelect = document.getElementById('supplier-select');
    if (supSelect) {
      if (!Array.from(supSelect.options).some(o => o.value === po.supplierId)) {
        const opt = document.createElement('option');
        opt.value = po.supplierId;
        opt.textContent = `${po.supplierName} (Inactive — PO-linked)`;
        supSelect.appendChild(opt);
      }
      supSelect.value = po.supplierId;
    }
    document.getElementById('warehouse-select').value = po.locationId;
    grnLines = po.items
      .filter(it => (it.orderedQty - (it.receivedQty || 0)) > 0)
      .map(it => {
        const prod = state.products.find(p => p.sku === it.sku);
        return {
          productId: it.productId,
          sku: it.sku,
          name: it.name,
          category: prod ? prod.category : '',
          plating: prod ? prod.plating : '',
          qty: it.orderedQty - (it.receivedQty || 0),
          unitCost: it.unitCost
        };
      });
  }

  function getCalcResult() {
    const extra = Number(document.getElementById('other-charges').value || 0);
    const taxRate = Number(document.getElementById('tax-type').value || 0);
    return BOP.calculations.calculateGrnTotals(grnLines, extra, taxRate);
  }

  function renderTable() {
    const tbody = document.getElementById('items-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    const calc = getCalcResult();
    if (calc.items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:24px;color:#64748B;">No items added yet. Scan a barcode or search a product above.</td></tr>';
      return;
    }

    const state = BOP.getState();
    const poVal = document.getElementById('po-select') ? document.getElementById('po-select').value : 'none';
    const linkedPo = poVal !== 'none' ? state.purchaseOrders.find(p => p.id === poVal) : null;

    calc.items.forEach((item, index) => {
      const lineRef = grnLines[index] || {};
      const prod = state.products.find(p => p.sku === item.sku || p.id === item.productId);
      const isTracked = prod ? Boolean(prod.individualTracking) : Boolean(lineRef.individualTracking);
      let poMetaHtml = '';
      if (linkedPo) {
        const poLine = (linkedPo.items || []).find(pl => pl.sku === item.sku);
        if (poLine) {
          const prevRec = Number(poLine.receivedQty || 0);
          const outstanding = Math.max(0, Number(poLine.orderedQty || 0) - prevRec);
          const excessQty = Math.max(0, item.qty - outstanding);
          const overWarn = excessQty > 0
            ? `<span class="grn-over-warn" role="alert">Over-receipt Warning: Ordered ${poLine.orderedQty}, Receiving ${item.qty}, Excess +${excessQty}</span>`
            : '';
          poMetaHtml = `<div class="grn-po-meta"><span>Ord: ${poLine.orderedQty}</span><span>Prev: ${prevRec}</span><span>Outst: ${outstanding}</span>${overWarn}</div>`;
        }
      }
      const dmg = Math.max(0, Number(lineRef.qtyDamaged || 0));
      const hld = Math.max(0, Number(lineRef.qtyHeld || 0));
      const acc = item.qty - dmg - hld;
      const isReconcileError = acc < 0;
      const hasNote = Boolean((lineRef.discrepancyNote || '').trim());
      const showSubrow = isTracked || hasNote || openNoteIndices.has(index);
      const unitIdsVal = Array.isArray(lineRef.unitIdentities) ? lineRef.unitIdentities.join(', ') : '';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td class="text-left">
          <div class="grn-prod-cell">
            <div class="grn-prod-title">
              <span class="item-code">${item.sku}</span>
              <span class="grn-prod-name">${item.name}</span>
            </div>
            <div class="grn-prod-meta">${item.category || ''}${item.plating ? ' • ' + item.plating : ''}</div>
            ${poMetaHtml}
          </div>
        </td>
        <td class="text-right">
          <input type="number" id="grn-qty-${index}" name="grnQty_${index}" class="grn-qty-input inline-qty-input" data-idx="${index}" value="${item.qty}" min="1" step="1" aria-label="Received quantity for ${item.sku}">
        </td>
        <td>
          <div class="grn-condition-group ${isReconcileError ? 'has-error' : ''}" title="Accepted = Received − Damaged − Hold">
            <div class="grn-cond-field">
              <span class="grn-cond-label">Accepted</span>
              <span class="grn-acc-pill ${isReconcileError ? 'is-error' : ''}">${acc}</span>
            </div>
            <div class="grn-cond-field">
              <span class="grn-cond-label">Damaged</span>
              <input type="number" id="grn-dmg-${index}" name="grnDmg_${index}" class="grn-cond-input inline-dmg-input" data-idx="${index}" value="${dmg}" min="0" aria-label="Damaged quantity for ${item.sku}">
            </div>
            <div class="grn-cond-field">
              <span class="grn-cond-label">Hold</span>
              <input type="number" id="grn-hold-${index}" name="grnHold_${index}" class="grn-cond-input inline-hold-input" data-idx="${index}" value="${hld}" min="0" aria-label="Hold quantity for ${item.sku}">
            </div>
          </div>
          ${isReconcileError ? `<div class="grn-cond-error">Damaged + Hold (${dmg + hld}) exceeds Received (${item.qty}).</div>` : ''}
        </td>
        <td class="text-right">
          <input type="number" id="grn-cost-${index}" name="grnCost_${index}" class="grn-cost-input inline-cost-input" data-idx="${index}" value="${item.unitCost}" min="0" step="0.01" aria-label="Purchase cost for ${item.sku}">
        </td>
        <td class="text-right">${BOP.ui.formatCurrency(item.landedUnitCost)}</td>
        <td class="text-right font-semibold">${BOP.ui.formatCurrency(item.amount)}</td>
        <td>
          <div class="action-buttons">
            <button type="button" class="grn-note-btn inline-note-toggle ${hasNote ? 'has-note' : ''}" data-idx="${index}" title="${hasNote ? 'Edit discrepancy note' : 'Add discrepancy note'}">
              <i data-lucide="message-square-plus"></i>
              <span>${hasNote ? 'Note' : ''}</span>
            </button>
            <button type="button" class="delete-row-btn" data-idx="${index}" title="Remove Line"><i data-lucide="trash-2"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);

      if (showSubrow) {
        const subTr = document.createElement('tr');
        subTr.className = 'grn-subrow';
        subTr.innerHTML = `
          <td colspan="8">
            <div class="grn-subrow-inner">
              ${(hasNote || openNoteIndices.has(index)) ? `
                <span class="grn-subrow-label">Discrepancy Note:</span>
                <input type="text" class="grn-disc-input inline-disc-input" data-idx="${index}" value="${(lineRef.discrepancyNote || '').replace(/"/g, '&quot;')}" placeholder="Optional discrepancy or variance note...">
              ` : ''}
              ${isTracked ? `
                <span class="grn-subrow-label" style="color:#0F766E;">Unit IDs (${item.qty} req):</span>
                <input type="text" class="grn-units-input inline-units-input" data-idx="${index}" value="${unitIdsVal.replace(/"/g, '&quot;')}" placeholder="Comma-separated unit IDs">
              ` : ''}
            </div>
          </td>
        `;
        tbody.appendChild(subTr);
      }
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();

    tbody.querySelectorAll('.inline-qty-input').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.idx);
        const val = Math.max(1, parseInt(e.target.value || '1', 10));
        grnLines[idx].qty = val;
        renderTable();
        updateSummary();
      });
    });

    tbody.querySelectorAll('.inline-cost-input').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.idx);
        const val = Math.max(0, parseFloat(e.target.value || '0'));
        grnLines[idx].unitCost = val;
        renderTable();
        updateSummary();
      });
    });

    tbody.querySelectorAll('.inline-dmg-input').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.idx);
        grnLines[idx].qtyDamaged = Math.max(0, parseInt(e.target.value || '0', 10));
        renderTable();
      });
    });

    tbody.querySelectorAll('.inline-hold-input').forEach(inp => {
      inp.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.idx);
        grnLines[idx].qtyHeld = Math.max(0, parseInt(e.target.value || '0', 10));
        renderTable();
      });
    });

    tbody.querySelectorAll('.inline-disc-input').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const idx = Number(e.target.dataset.idx);
        grnLines[idx].discrepancyNote = e.target.value;
      });
    });

    tbody.querySelectorAll('.inline-units-input').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const idx = Number(e.target.dataset.idx);
        grnLines[idx].unitIdentities = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
      });
    });

    tbody.querySelectorAll('.inline-note-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(e.currentTarget.dataset.idx);
        if (openNoteIndices.has(idx)) openNoteIndices.delete(idx);
        else openNoteIndices.add(idx);
        renderTable();
      });
    });

    tbody.querySelectorAll('.delete-row-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(e.currentTarget.dataset.idx);
        const removed = grnLines.splice(idx, 1)[0];
        renderTable();
        updateSummary();
        showToast(`Removed ${removed.sku}`, 'info');
      });
    });
  }

  function updateSummary() {
    const calc = getCalcResult();
    const totalQty = calc.items.reduce((s, it) => s + it.qty, 0);

    document.getElementById('table-total-qty').textContent = `${totalQty} pcs`;
    document.getElementById('table-total-amount').textContent = BOP.ui.formatCurrency(calc.subtotal);

    document.getElementById('summary-total-items').textContent = String(calc.items.length);
    document.getElementById('summary-total-qty').textContent = `${totalQty} pcs`;
    document.getElementById('summary-other-charges').textContent = BOP.ui.formatCurrency(calc.additionalCosts);
    document.getElementById('summary-invoice-amt').textContent = BOP.ui.formatCurrency(calc.subtotal);
    document.getElementById('summary-total-tax').textContent = BOP.ui.formatCurrency(calc.taxAmount);
    document.getElementById('summary-total-amt').textContent = BOP.ui.formatCurrency(calc.totalAmount);

    document.getElementById('calc-subtotal').textContent = BOP.ui.formatCurrency(calc.subtotal);
    const taxRate = Number(document.getElementById('tax-type') ? document.getElementById('tax-type').value : 0);
    const halfPct = Number((taxRate / 2).toFixed(2));
    const cgstLbl = document.getElementById('calc-cgst-label');
    const sgstLbl = document.getElementById('calc-sgst-label');
    if (cgstLbl) cgstLbl.textContent = `CGST (${halfPct}%):`;
    if (sgstLbl) sgstLbl.textContent = `SGST (${halfPct}%):`;
    const halfTax = BOP.calculations.round2(calc.taxAmount / 2);
    document.getElementById('calc-cgst').textContent = BOP.ui.formatCurrency(halfTax);
    document.getElementById('calc-sgst').textContent = BOP.ui.formatCurrency(halfTax);
    document.getElementById('calc-other').textContent = BOP.ui.formatCurrency(calc.additionalCosts);
    updateHybridGrnBanner();
  }

  function setupAccordionListeners() {
    const advTrigger = document.getElementById('advanced-options-trigger');
    const advContent = document.getElementById('advanced-options-content');
    if (advTrigger && advContent) {
      advTrigger.addEventListener('click', () => {
        advTrigger.classList.toggle('open');
        advContent.classList.toggle('open');
      });
    }
    const calcTrigger = document.getElementById('calc-trigger-btn');
    const calcContent = document.getElementById('calc-details-content');
    if (calcTrigger && calcContent) {
      calcTrigger.addEventListener('click', () => {
        calcTrigger.classList.toggle('open');
        calcContent.classList.toggle('open');
      });
    }
  }

  function setupFormListeners() {
    document.getElementById('tax-type').addEventListener('change', () => { renderTable(); updateSummary(); });
    document.getElementById('other-charges').addEventListener('input', () => { renderTable(); updateSummary(); });

    const clearPoBtn = document.getElementById('clear-po-btn');
    const poSelect = document.getElementById('po-select');
    if (clearPoBtn && poSelect) {
      clearPoBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (editingDraftId && grnLines.length > 0) {
          showToast('Cannot switch receipt mode after lines exist on a saved draft.', 'error');
          return;
        }
        poSelect.value = 'none';
        renderTable();
      });
    }

    if (poSelect) {
      poSelect.addEventListener('change', () => {
        const poId = poSelect.value;
        if (poId === 'none') return;
        const state = BOP.getState();
        const po = state.purchaseOrders.find(p => p.id === poId);
        if (!po) return;

        loadPoIntoForm(po);
        renderTable();
        updateSummary();
        showToast(`Loaded pending items from ${po.poNumber}`, 'info');
      });
    }
  }

  function addProductToGrn(product, qty) {
    if (!product) return;
    if (product.status !== 'Active') {
      showToast(`Product ${product.sku} is Inactive and cannot be added to a new GRN.`, 'error');
      return;
    }
    const existing = grnLines.find(l => l.sku === product.sku);
    if (existing) {
      existing.qty += qty;
    } else {
      grnLines.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        category: product.category,
        plating: product.plating,
        qty: qty,
        unitCost: product.purchaseCost
      });
    }
    renderTable();
    updateSummary();
    showToast(`Added ${qty} × ${product.sku} (${product.name})`);
  }

  function setupAutocomplete() {
    const searchInput = document.getElementById('item-search-input');
    const qtyInput = document.getElementById('qty-input');
    const addBtn = document.getElementById('add-item-btn');
    const datalist = document.getElementById('grn-active-skus');
    const manualBtn = document.getElementById('add-manual-item-btn');
    const manualModal = document.getElementById('manual-item-modal');
    const manualCloseBtn = document.getElementById('btn-close-manual-modal');
    const manualSearchInput = document.getElementById('manual-picker-search');
    const manualQtyInput = document.getElementById('manual-picker-qty');
    const manualTbody = document.getElementById('manual-picker-tbody');
    if (!searchInput || !addBtn) return;

    function refreshDatalist() {
      if (!datalist) return;
      const state = BOP.getState();
      const activeProducts = (state.products || []).filter(p => p.status === 'Active');
      datalist.innerHTML = activeProducts.map(p =>
        `<option value="${p.sku}">${p.sku} — ${p.name} (${p.barcode || ''})</option>`
      ).join('');
    }
    refreshDatalist();

    const handleAdd = () => {
      const rawVal = (searchInput.value || '').trim();
      const q = rawVal.toLowerCase();
      const skuPrefix = rawVal.split('—')[0].trim().toLowerCase();
      const qty = Math.max(1, parseInt(qtyInput.value || '1', 10));
      if (!q) {
        showToast('Enter a SKU, barcode, or product name to add.', 'info');
        searchInput.focus();
        return;
      }
      const state = BOP.getState();
      const match = state.products.find(p =>
        p.status === 'Active' && (
          p.sku.toLowerCase() === q ||
          p.sku.toLowerCase() === skuPrefix ||
          (p.barcode && p.barcode.toLowerCase() === q) ||
          p.name.toLowerCase().includes(q)
        )
      );
      if (!match) {
        showToast(`No active product found matching "${searchInput.value}".`, 'error');
        return;
      }
      addProductToGrn(match, qty);
      searchInput.value = '';
      qtyInput.value = '1';
      searchInput.focus();
    };

    addBtn.addEventListener('click', handleAdd);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAdd();
      }
    });

    function renderManualPickerRows(filterText) {
      if (!manualTbody) return;
      const state = BOP.getState();
      const q = (filterText || '').trim().toLowerCase();
      const activeProducts = (state.products || []).filter(p => {
        if (!BOP.transactions.isPermanentProduct(p)) return false;
        if (p.status !== 'Active') return false;
        if (!q) return true;
        return p.sku.toLowerCase().includes(q)
          || p.name.toLowerCase().includes(q)
          || (p.barcode && p.barcode.toLowerCase().includes(q))
          || (p.category && p.category.toLowerCase().includes(q));
      });
      if (activeProducts.length === 0) {
        manualTbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#64748B;padding:16px;">No active catalogue items match your search.</td></tr>';
        return;
      }
      manualTbody.innerHTML = activeProducts.map(p => `
        <tr>
          <td><strong>${p.sku}</strong></td>
          <td>${p.name}</td>
          <td>${p.category || '—'}</td>
          <td style="text-align:right;">${BOP.ui.formatCurrency(p.purchaseCost)}</td>
          <td style="text-align:right;">
            <button type="button" class="btn btn-primary btn-sm btn-pick-manual-sku" data-pid="${p.id}">Add</button>
          </td>
        </tr>
      `).join('');

      manualTbody.querySelectorAll('.btn-pick-manual-sku').forEach(btn => {
        btn.addEventListener('click', () => {
          const pid = btn.getAttribute('data-pid');
          const prod = (BOP.getState().products || []).find(x => x.id === pid);
          const qty = Math.max(1, parseInt((manualQtyInput && manualQtyInput.value) || '1', 10));
          if (prod) {
            addProductToGrn(prod, qty);
            if (manualModal) manualModal.classList.remove('open');
          }
        });
      });
    }

    if (manualBtn && manualModal) {
      manualBtn.addEventListener('click', () => {
        refreshDatalist();
        if (manualSearchInput) manualSearchInput.value = '';
        if (manualQtyInput) manualQtyInput.value = '1';
        renderManualPickerRows('');
        manualModal.classList.add('open');
        if (manualSearchInput) manualSearchInput.focus();
      });
    }
    if (manualCloseBtn && manualModal) {
      manualCloseBtn.addEventListener('click', () => manualModal.classList.remove('open'));
    }
    if (manualModal) {
      manualModal.addEventListener('click', (e) => {
        if (e.target === manualModal) manualModal.classList.remove('open');
      });
    }
    if (manualSearchInput) {
      manualSearchInput.addEventListener('input', (e) => renderManualPickerRows(e.target.value));
    }

    // DEC-PROTO-02: Temporary Saleable Item modal
    const tempBtn = document.getElementById('add-temp-item-btn');
    const tempModal = document.getElementById('temp-item-modal');
    const tempClose = document.getElementById('btn-close-temp-modal');
    const tempCancel = document.getElementById('btn-cancel-temp-modal');
    const tempConfirm = document.getElementById('btn-confirm-temp-item');
    if (tempBtn && tempModal) {
      tempBtn.addEventListener('click', () => {
        document.getElementById('temp-item-name').value = '';
        document.getElementById('temp-item-qty').value = '1';
        document.getElementById('temp-item-cost').value = '500';
        document.getElementById('temp-item-price').value = '950';
        tempModal.classList.add('open');
      });
    }
    if (tempClose) tempClose.addEventListener('click', () => tempModal.classList.remove('open'));
    if (tempCancel) tempCancel.addEventListener('click', () => tempModal.classList.remove('open'));
    if (tempConfirm) {
      tempConfirm.addEventListener('click', () => {
        const state = BOP.getState();
        const activeUser = (state.users || []).find(u => state.session && u.id === state.session.activeUserId);
        const actorRoleId = activeUser ? activeUser.roleId : 'BR-05';
        const name = document.getElementById('temp-item-name').value.trim();
        const qty = Math.max(1, parseInt(document.getElementById('temp-item-qty').value || '1', 10));
        const cost = Number(document.getElementById('temp-item-cost').value || 0);
        const price = Number(document.getElementById('temp-item-price').value || 0);
        const res = BOP.transactions.createTemporarySaleableItem({
          name,
          purchaseCost: cost,
          sellingPrice: price,
          locationId: document.getElementById('warehouse-select').value,
          actorRoleId
        });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        addProductToGrn(res.data, qty);
        tempModal.classList.remove('open');
        showToast(`Created Temporary SKU ${res.data.sku} and added to GRN.`);
      });
    }

    // DEC-PROTO-02: Non-Saleable Item modal
    const nsBtn = document.getElementById('add-nonsaleable-item-btn');
    const nsModal = document.getElementById('nonsaleable-item-modal');
    const nsClose = document.getElementById('btn-close-ns-modal');
    const nsCancel = document.getElementById('btn-cancel-ns-modal');
    const nsConfirm = document.getElementById('btn-confirm-ns-item');
    if (nsBtn && nsModal) {
      nsBtn.addEventListener('click', () => {
        document.getElementById('ns-item-name').value = '';
        document.getElementById('ns-item-qty').value = '1';
        document.getElementById('ns-item-cost').value = '300';
        nsModal.classList.add('open');
      });
    }
    if (nsClose) nsClose.addEventListener('click', () => nsModal.classList.remove('open'));
    if (nsCancel) nsCancel.addEventListener('click', () => nsModal.classList.remove('open'));
    if (nsConfirm) {
      nsConfirm.addEventListener('click', () => {
        const state = BOP.getState();
        const activeUser = (state.users || []).find(u => state.session && u.id === state.session.activeUserId);
        const actorRoleId = activeUser ? activeUser.roleId : 'BR-05';
        const name = document.getElementById('ns-item-name').value.trim();
        const category = document.getElementById('ns-item-category').value;
        const qty = Math.max(1, parseInt(document.getElementById('ns-item-qty').value || '1', 10));
        const cost = Number(document.getElementById('ns-item-cost').value || 0);
        const res = BOP.transactions.createNonSaleableItem({
          name,
          nonSaleableCategory: category,
          purchaseCost: cost,
          locationId: document.getElementById('warehouse-select').value,
          actorRoleId
        });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        addProductToGrn(res.data, qty);
        nsModal.classList.remove('open');
        showToast(`Created Non-Saleable Item ${res.data.sku} (${category}) and added to GRN.`);
      });
    }

    const unresCheck = document.getElementById('unresolved-inspection-check');
    if (unresCheck) {
      unresCheck.addEventListener('change', () => updateHybridGrnBanner());
    }
    const qtyMismatchCheck = document.getElementById('quantity-mismatch-check');
    if (qtyMismatchCheck) {
      qtyMismatchCheck.addEventListener('change', () => updateHybridGrnBanner());
    }
  }

  function updateHybridGrnBanner() {
    const banner = document.getElementById('hybrid-grn-banner');
    if (!banner) return;
    const state = BOP.getState();
    const payload = buildPayload();
    if (!payload.items || payload.items.length === 0) {
      banner.textContent = 'Add items to classify Routine vs Exception';
      banner.style.color = '#64748B';
      return;
    }
    const po = payload.poId ? (state.purchaseOrders || []).find(p => p.id === payload.poId) : null;
    const exceptions = BOP.transactions.evaluateGrnExceptions(state, payload, { po });
    if (exceptions.length === 0) {
      banner.textContent = 'Routine PO Receipt — Completes directly';
      banner.style.color = '#0F766E';
    } else {
      banner.textContent = 'Exception (' + exceptions.map(e => e.label).join(', ') + ') — Routes to Pending Approval';
      banner.style.color = '#B45309';
    }
  }

  function buildPayload() {
    const poVal = document.getElementById('po-select').value;
    const state = BOP.getState();
    const po = poVal !== 'none' ? state.purchaseOrders.find(p => p.id === poVal) : null;
    const notesEl = document.getElementById('notes-input');
    return {
      id: editingDraftId || undefined,
      supplierId: document.getElementById('supplier-select').value,
      invoiceNo: document.getElementById('invoice-no-input').value.trim(),
      invoiceDate: document.getElementById('invoice-date-input').value,
      poId: po ? po.id : null,
      poNumber: po ? po.poNumber : null,
      locationId: document.getElementById('warehouse-select').value,
      employee: document.getElementById('employee-select').value,
      notes: notesEl ? notesEl.value.trim() : '',
      unresolvedInspection: Boolean(document.getElementById('unresolved-inspection-check') && document.getElementById('unresolved-inspection-check').checked),
      quantityMismatch: Boolean(document.getElementById('quantity-mismatch-check') && document.getElementById('quantity-mismatch-check').checked),
      additionalCosts: Number(document.getElementById('other-charges').value || 0),
      taxRate: Number(document.getElementById('tax-type').value || 0),
      items: grnLines.map(l => {
        const dmg = Number(l.qtyDamaged || 0);
        const hld = Number(l.qtyHeld || 0);
        const hasSplit = dmg > 0 || hld > 0;
        const item = {
          productId: l.productId,
          sku: l.sku,
          name: l.name,
          qty: l.qty,
          unitCost: l.unitCost,
          discrepancyNote: l.discrepancyNote || ''
        };
        if (hasSplit) {
          item.qtyAccepted = Number(l.qty) - dmg - hld;
          item.qtyDamaged = dmg;
          item.qtyHeld = hld;
        }
        if (Array.isArray(l.unitIdentities) && l.unitIdentities.length > 0) {
          item.unitIdentities = l.unitIdentities;
        }
        return item;
      })
    };
  }

  function setupActionListeners() {
    const draftBtn = document.getElementById('btn-draft');
    const saveBtn = document.getElementById('btn-save');
    const savePrintBtn = document.getElementById('btn-save-print');
    const cancelBtn = document.getElementById('btn-cancel');

    if (draftBtn) {
      draftBtn.addEventListener('click', () => {
        const res = BOP.transactions.saveDraftGRN(buildPayload());
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        editingDraftId = res.data.id;
        showToast(`Draft ${res.data.grnNumber} saved to BOP state.`);
      });
    }

    const handleComplete = (openBarcodeAfter) => {
      const state = BOP.getState();
      const activeUser = (state.users || []).find(u => state.session && u.id === state.session.activeUserId);
      const actorRoleId = activeUser ? activeUser.roleId : 'BR-05';
      const payload = buildPayload();
      const res = BOP.transactions.completeGRN(payload, actorRoleId);
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      editingDraftId = null;
      const badge = document.querySelector('.title-with-badge .status-badge');
      if (res.data.status === 'Pending Approval') {
        if (badge) {
          badge.textContent = 'Pending Approval';
          badge.className = 'status-badge pending';
        }
        const reasons = (res.data.exceptionReasons || []).map(r => r.label).join(', ');
        showToast(`GRN ${res.data.grnNumber} routed to Pending Approval (${reasons}). Manager approval required before stock becomes Available.`);
        return;
      }
      if (badge) {
        badge.textContent = 'Completed';
        badge.className = 'status-badge completed';
      }
      showToast(`GRN ${res.data.grnNumber} completed! Inventory updated.`);
      if (openBarcodeAfter) {
        setTimeout(() => {
          window.location.href = `barcode.html?grn=${encodeURIComponent(res.data.grnNumber)}`;
        }, 700);
      }
    };

    if (saveBtn) saveBtn.addEventListener('click', () => handleComplete(false));
    if (savePrintBtn) savePrintBtn.addEventListener('click', () => handleComplete(true));

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        window.location.href = 'grn_list.html';
      });
    }
  }

  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'F2') { e.preventDefault(); document.getElementById('btn-save').click(); }
      if (e.key === 'F4') { e.preventDefault(); document.getElementById('btn-draft').click(); }
      if (e.key === 'F3') { e.preventDefault(); document.getElementById('item-search-input').focus(); }
      if (e.key === 'F9') { e.preventDefault(); document.getElementById('btn-save-print').click(); }
    });
  }
})();
