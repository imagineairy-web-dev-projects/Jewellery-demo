/**
 * Receive Goods (GRN) — Integrated with BOP Shared Business Foundation
 */
(function () {
  'use strict';

  let grnLines = [];
  let editingDraftId = null;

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
        document.getElementById('supplier-select').value = existing.supplierId || '';
        document.getElementById('invoice-no-input').value = existing.invoiceNo || '';
        document.getElementById('invoice-date-input').value = existing.invoiceDate || '';
        document.getElementById('warehouse-select').value = existing.locationId || 'LOC-WH-01';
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
            qty: it.qty,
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
      tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:24px;color:#64748B;">No items added yet. Scan a barcode or search a product above.</td></tr>';
      return;
    }

    calc.items.forEach((item, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td><span class="item-code">${item.sku}</span></td>
        <td class="text-left font-medium">${item.name}</td>
        <td>${item.category || ''} ${item.plating ? '• ' + item.plating : ''}</td>
        <td class="text-right">
          <input type="number" class="form-control inline-qty-input" data-idx="${index}" value="${item.qty}" min="1" step="1" style="width:76px;text-align:right;padding:4px 6px;">
        </td>
        <td class="text-right">
          <input type="number" class="form-control inline-cost-input" data-idx="${index}" value="${item.unitCost}" min="0" step="5" style="width:92px;text-align:right;padding:4px 6px;">
        </td>
        <td class="text-right">${BOP.ui.formatCurrency(item.landedUnitCost)}</td>
        <td class="text-right font-semibold">${BOP.ui.formatCurrency(item.amount)}</td>
        <td>
          <div class="action-buttons">
            <button type="button" class="delete-row-btn" data-idx="${index}" title="Remove Line"><i data-lucide="trash-2"></i></button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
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
    const halfTax = BOP.calculations.round2(calc.taxAmount / 2);
    document.getElementById('calc-cgst').textContent = BOP.ui.formatCurrency(halfTax);
    document.getElementById('calc-sgst').textContent = BOP.ui.formatCurrency(halfTax);
    document.getElementById('calc-other').textContent = BOP.ui.formatCurrency(calc.additionalCosts);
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
        poSelect.value = 'none';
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
    if (!searchInput || !addBtn) return;

    const handleAdd = () => {
      const q = (searchInput.value || '').trim().toLowerCase();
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
          p.barcode.toLowerCase() === q ||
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
  }

  function buildPayload() {
    const poVal = document.getElementById('po-select').value;
    const state = BOP.getState();
    const po = poVal !== 'none' ? state.purchaseOrders.find(p => p.id === poVal) : null;
    return {
      id: editingDraftId || undefined,
      supplierId: document.getElementById('supplier-select').value,
      invoiceNo: document.getElementById('invoice-no-input').value.trim(),
      invoiceDate: document.getElementById('invoice-date-input').value,
      poId: po ? po.id : null,
      poNumber: po ? po.poNumber : null,
      locationId: document.getElementById('warehouse-select').value,
      employee: document.getElementById('employee-select').value,
      additionalCosts: Number(document.getElementById('other-charges').value || 0),
      taxRate: Number(document.getElementById('tax-type').value || 0),
      items: grnLines.map(l => ({
        productId: l.productId,
        sku: l.sku,
        name: l.name,
        qty: l.qty,
        unitCost: l.unitCost
      }))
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
      const payload = buildPayload();
      if (!payload.invoiceNo) {
        showToast('Supplier Invoice No. is required.', 'error');
        return;
      }
      const res = BOP.transactions.completeGRN(payload);
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      editingDraftId = null;
      const badge = document.querySelector('.title-with-badge .status-badge');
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
