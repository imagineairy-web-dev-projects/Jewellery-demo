/**
 * CM-02 Product & Catalogue Management
 * Integrated with BOP Shared Business Foundation (window.BOP).
 */
(function () {
  'use strict';

  let activeProductId = null;
  let editingProductId = null;
  let searchQuery = '';
  let categoryFilter = 'ALL';
  let statusFilter = 'ALL';

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    populateCategoryFilters();
    setupListeners();
    renderAll();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function populateCategoryFilters() {
    const state = BOP.getState();
    const filterSel = document.getElementById('prod-filter-category');
    if (filterSel) {
      const prev = filterSel.value;
      filterSel.innerHTML = '<option value="ALL">All Categories</option>';
      state.categories.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        filterSel.appendChild(opt);
      });
      if (prev) filterSel.value = prev;
    }

    const formSel = document.getElementById('f-prod-category');
    if (formSel) {
      formSel.innerHTML = '<option value="">-- Select Category --</option>';
      state.categories.filter(c => c.status === 'Active').forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        formSel.appendChild(opt);
      });
    }
  }

  function getFilteredProducts() {
    const state = BOP.getState();
    const q = searchQuery.toLowerCase();
    return state.products.filter(p => {
      if (!BOP.transactions.isPermanentProduct(p)) return false;
      if (categoryFilter !== 'ALL' && p.categoryId !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.barcode || ''} ${p.category} ${p.collection || ''} ${p.plating || ''} ${p.baseMaterial || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateKPIs() {
    const state = BOP.getState();
    const permProducts = state.products.filter(p => BOP.transactions.isPermanentProduct(p));
    const total = permProducts.length;
    const active = permProducts.filter(p => p.status === 'Active').length;
    const inactive = permProducts.filter(p => p.status === 'Inactive').length;
    const activeCats = state.categories.filter(c => c.status === 'Active').length;

    const setKpi = (id, text) => {
      const el = document.querySelector(`#${id} .kpi-value`);
      if (el) el.textContent = String(text);
    };
    setKpi('kpi-total-skus', total);
    setKpi('kpi-active-skus', active);
    setKpi('kpi-inactive-skus', inactive);
    setKpi('kpi-categories-count', activeCats);
  }

  function renderAll() {
    updateKPIs();
    const filtered = getFilteredProducts();
    renderTable(filtered);

    const state = BOP.getState();
    if (!activeProductId && filtered.length > 0) activeProductId = filtered[0].id;
    const activeProd = state.products.find(p => p.id === activeProductId && BOP.transactions.isPermanentProduct(p)) || filtered[0] || null;
    renderDetailPanel(activeProd);
    renderNonCatalogueSection();
  }

  function renderNonCatalogueSection() {
    const tbody = document.getElementById('noncatalogue-items-tbody');
    if (!tbody) return;
    const state = BOP.getState();
    const items = (state.products || []).filter(p => !BOP.transactions.isPermanentProduct(p));
    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#64748B;padding:14px;">No temporary saleable or non-saleable items recorded yet.</td></tr>';
      return;
    }
    const activeCat = (state.categories || []).find(c => c.status === 'Active');
    tbody.innerHTML = items.map(p => {
      const isTemp = p.itemType === 'temporary_saleable';
      const typeLabel = isTemp ? 'Temporary Saleable' : 'Non-Saleable';
      const actionsHtml = isTemp
        ? `
          <button type="button" class="btn btn-primary btn-sm btn-promote-temp" data-id="${p.id}" style="padding:3px 8px;font-size:11px;">Promote</button>
          ${p.status !== 'Closed' ? `<button type="button" class="btn btn-outline btn-sm btn-close-temp" data-id="${p.id}" style="padding:3px 8px;font-size:11px;">Close</button>` : ''}
        `
        : '<span style="font-size:11px;color:#64748B;">Not sellable</span>';
      return `
        <tr>
          <td><strong>${p.sku}</strong></td>
          <td>${p.name}</td>
          <td>${typeLabel}</td>
          <td>${p.category || '—'}</td>
          <td style="text-align:right;">${isTemp ? BOP.ui.formatCurrency(p.sellingPrice || 0) : '—'}</td>
          <td><span class="status-badge ${p.status === 'Active' ? 'completed' : 'cancelled'}">${p.status}</span></td>
          <td style="text-align:right;">${actionsHtml}</td>
        </tr>
      `;
    }).join('');

    const activeUser = (state.users || []).find(u => state.session && u.id === state.session.activeUserId);
    const actorRoleId = activeUser ? activeUser.roleId : 'BR-04';
    const actorName = activeUser ? activeUser.name : actorRoleId;

    tbody.querySelectorAll('.btn-promote-temp').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const catId = activeCat ? activeCat.id : 'CAT-001';
        const res = BOP.transactions.promoteTemporaryToPermanent(id, { categoryId: catId }, { actorRoleId, actorName });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        showToast(`Promoted ${res.data.sku} to permanent catalogue (${res.data.category}); history preserved.`);
        renderAll();
      });
    });

    tbody.querySelectorAll('.btn-close-temp').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const res = BOP.transactions.closeTemporarySaleableItem(id, { actorRoleId, actorName });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        showToast(`Closed Temporary SKU ${res.data.sku}; history retained.`);
        renderAll();
      });
    });
  }

  function renderTable(list) {
    const tbody = document.getElementById('products-table-body');
    const empty = document.getElementById('products-empty-state');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (list.length === 0) {
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';

    list.forEach(p => {
      const tr = document.createElement('tr');
      if (p.id === activeProductId) tr.classList.add('selected-row');
      const badgeClass = p.status === 'Active' ? 'completed' : 'draft';

      const thumbHtml = p.image
        ? `<img src="${p.image}" alt="${p.name}" style="width:36px;height:36px;object-fit:cover;border-radius:6px;border:1px solid #e2e8f0;">`
        : `<div style="width:36px;height:36px;border-radius:6px;border:1px dashed #cbd5e1;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:10px;">No Img</div>`;

      tr.innerHTML = `
        <td>${thumbHtml}</td>
        <td><span class="item-code">${p.sku}</span><br><small style="color:#64748B;">${p.barcode || '—'}</small></td>
        <td class="text-left">
          <div class="font-medium">${p.name}</div>
          <small style="color:#64748B;">${p.collection || 'No collection'}${p.variant ? ' • ' + p.variant : ''}</small>
        </td>
        <td>${p.category}</td>
        <td>${p.plating || '—'}<br><small style="color:#64748B;">${p.baseMaterial || ''}</small></td>
        <td class="text-right">${BOP.ui.formatCurrency(p.purchaseCost)}</td>
        <td class="text-right font-semibold">${BOP.ui.formatCurrency(p.sellingPrice)}</td>
        <td><span class="status-badge ${badgeClass}">${p.status}</span></td>
        <td>
          <div class="action-buttons" style="display:flex;gap:4px;">
            <button type="button" class="btn btn-outline btn-edit-prod" data-id="${p.id}" style="padding:3px 7px;font-size:11px;">Edit</button>
            <button type="button" class="btn btn-outline btn-toggle-prod" data-id="${p.id}" style="padding:3px 7px;font-size:11px;">
              ${p.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        </td>
      `;

      tr.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        activeProductId = p.id;
        renderAll();
      });

      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-edit-prod').forEach(btn => {
      btn.addEventListener('click', (e) => {
        openProductModal(e.currentTarget.dataset.id);
      });
    });

    tbody.querySelectorAll('.btn-toggle-prod').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.dataset.id;
        const prod = BOP.getState().products.find(x => x.id === id);
        if (!prod) return;
        const nextStatus = prod.status === 'Active' ? 'Inactive' : 'Active';
        if (nextStatus === 'Inactive') {
          const avail = BOP.calculations.getStockSummary(BOP.getState(), { sku: prod.sku }).available;
          if (avail > 0 && !confirm(`Warning: ${prod.sku} currently has ${avail} available unit(s) in stock. Deactivating will block it from new sales and direct GRNs (existing stock & approved POs remain). Continue?`)) {
            return;
          }
        }
        const res = BOP.transactions.toggleProductStatus(id, nextStatus);
        if (!res.ok) showToast(res.error, 'error');
        else {
          showToast(`${prod.sku} marked ${nextStatus}.`);
          renderAll();
        }
      });
    });
  }

  function renderDetailPanel(prod) {
    const panel = document.getElementById('product-detail-panel');
    if (!panel) return;
    if (!prod) {
      document.getElementById('detail-prod-sku').textContent = '—';
      document.getElementById('detail-prod-name').textContent = 'No product selected';
      return;
    }

    const imgEl = document.getElementById('detail-prod-image');
    const noImgEl = document.getElementById('detail-prod-no-img');
    if (prod.image) {
      imgEl.src = prod.image;
      imgEl.style.display = 'block';
      noImgEl.style.display = 'none';
    } else {
      imgEl.style.display = 'none';
      noImgEl.style.display = 'block';
    }

    document.getElementById('detail-prod-sku').textContent = `${prod.sku} • ${prod.barcode || 'No Barcode'}`;
    document.getElementById('detail-prod-name').textContent = prod.name;

    const statusBadge = document.getElementById('detail-prod-status');
    statusBadge.textContent = prod.status;
    statusBadge.className = `status-badge ${prod.status === 'Active' ? 'completed' : 'draft'}`;

    document.getElementById('detail-prod-category').textContent = prod.subcategory ? `${prod.category} / ${prod.subcategory}` : prod.category;
    document.getElementById('detail-prod-collection').textContent = prod.collection || '—';
    document.getElementById('detail-prod-material').textContent = prod.baseMaterial || '—';
    document.getElementById('detail-prod-plating').textContent = prod.platingColour ? `${prod.plating || ''} (${prod.platingColour})` : (prod.plating || '—');
    document.getElementById('detail-prod-finish').textContent = prod.finish || '—';
    document.getElementById('detail-prod-stone').textContent = prod.stone || '—';

    document.getElementById('detail-prod-purchase').textContent = BOP.ui.formatCurrency(prod.purchaseCost);
    document.getElementById('detail-prod-landed').textContent = BOP.ui.formatCurrency(prod.landedCost);
    document.getElementById('detail-prod-selling').textContent = BOP.ui.formatCurrency(prod.sellingPrice);
    document.getElementById('detail-prod-tracking').textContent = prod.individualTracking ? 'Individual Piece' : 'SKU Quantity (Default)';

    const stock = BOP.calculations.getStockSummary(BOP.getState(), { sku: prod.sku });
    document.getElementById('detail-prod-stock-avail').textContent = `${stock.available} pcs`;
    document.getElementById('detail-prod-stock-transit').textContent = `${stock.inTransit} pcs`;

    const editBtn = document.getElementById('btn-detail-edit');
    editBtn.onclick = () => openProductModal(prod.id);

    const toggleBtn = document.getElementById('btn-detail-toggle-status');
    toggleBtn.textContent = prod.status === 'Active' ? 'Deactivate' : 'Activate';
    toggleBtn.onclick = () => {
      const next = prod.status === 'Active' ? 'Inactive' : 'Active';
      if (next === 'Inactive') {
        const avail = BOP.calculations.getStockSummary(BOP.getState(), { sku: prod.sku }).available;
        if (avail > 0 && !confirm(`Warning: ${prod.sku} currently has ${avail} available unit(s) in stock. Deactivating will block it from new sales and direct GRNs (existing stock & approved POs remain). Continue?`)) {
          return;
        }
      }
      const res = BOP.transactions.toggleProductStatus(prod.id, next);
      if (!res.ok) showToast(res.error, 'error');
      else {
        showToast(`${prod.sku} marked ${next}.`);
        renderAll();
      }
    };
  }

  function openProductModal(productId) {
    const modal = document.getElementById('product-modal');
    const errBox = document.getElementById('prod-form-error');
    errBox.style.display = 'none';
    errBox.textContent = '';

    populateCategoryFilters();
    editingProductId = productId || null;

    const skuInput = document.getElementById('f-prod-sku');
    const lockHint = document.getElementById('f-sku-lock-hint');

    if (editingProductId) {
      const state = BOP.getState();
      const prod = state.products.find(p => p.id === editingProductId);
      if (!prod) return;
      document.getElementById('product-modal-title').textContent = `Edit Product — ${prod.sku}`;
      document.getElementById('f-prod-name').value = prod.name;
      skuInput.value = prod.sku;

      const locked = BOP.transactions.hasProductTransactionalHistory(state, prod.sku, prod.id);
      skuInput.disabled = locked;
      lockHint.style.display = locked ? 'block' : 'none';

      document.getElementById('f-prod-category').value = prod.categoryId;
      document.getElementById('f-prod-subcategory').value = prod.subcategory || '';
      document.getElementById('f-prod-collection').value = prod.collection || '';
      document.getElementById('f-prod-variant').value = prod.variant || '';
      document.getElementById('f-prod-material').value = prod.baseMaterial || '';
      document.getElementById('f-prod-plating').value = prod.plating || '';
      document.getElementById('f-prod-plating-colour').value = prod.platingColour || '';
      document.getElementById('f-prod-finish').value = prod.finish || '';
      document.getElementById('f-prod-stone').value = prod.stone || '';
      document.getElementById('f-prod-barcode').value = prod.barcode || '';
      document.getElementById('f-prod-status').value = prod.status;
      document.getElementById('f-prod-purchase').value = prod.purchaseCost;
      document.getElementById('f-prod-landed').value = prod.landedCost;
      document.getElementById('f-prod-selling').value = prod.sellingPrice;
      document.getElementById('f-prod-image').value = prod.image || '';
      document.getElementById('f-prod-tracking').checked = Boolean(prod.individualTracking);
      document.getElementById('f-prod-desc').value = prod.description || '';
    } else {
      document.getElementById('product-modal-title').textContent = 'Add New Product';
      document.getElementById('product-form').reset();
      skuInput.disabled = false;
      lockHint.style.display = 'none';
      document.getElementById('f-prod-status').value = 'Active';
    }

    modal.classList.add('open');
  }

  function closeProductModal() {
    document.getElementById('product-modal').classList.remove('open');
  }

  function setupListeners() {
    document.getElementById('prod-search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderAll();
    });

    document.getElementById('prod-filter-category').addEventListener('change', (e) => {
      categoryFilter = e.target.value;
      renderAll();
    });

    document.getElementById('prod-filter-status').addEventListener('change', (e) => {
      statusFilter = e.target.value;
      renderAll();
    });

    document.getElementById('btn-new-product').addEventListener('click', () => openProductModal(null));
    document.getElementById('btn-close-prod-modal').addEventListener('click', closeProductModal);
    document.getElementById('btn-cancel-prod-modal').addEventListener('click', closeProductModal);

    document.getElementById('btn-new-category').addEventListener('click', () => {
      const name = prompt('Enter new imitation jewellery category name:');
      if (!name) return;
      const res = BOP.transactions.createCategory({ name: name });
      if (!res.ok) showToast(res.error, 'error');
      else {
        populateCategoryFilters();
        renderAll();
        showToast(`Category "${res.data.name}" added.`);
      }
    });

    document.getElementById('product-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('prod-form-error');
      errBox.style.display = 'none';

      const payload = {
        name: document.getElementById('f-prod-name').value,
        sku: document.getElementById('f-prod-sku').value,
        categoryId: document.getElementById('f-prod-category').value,
        subcategory: document.getElementById('f-prod-subcategory').value,
        collection: document.getElementById('f-prod-collection').value,
        variant: document.getElementById('f-prod-variant').value,
        baseMaterial: document.getElementById('f-prod-material').value,
        plating: document.getElementById('f-prod-plating').value,
        platingColour: document.getElementById('f-prod-plating-colour').value,
        finish: document.getElementById('f-prod-finish').value,
        stone: document.getElementById('f-prod-stone').value,
        barcode: document.getElementById('f-prod-barcode').value,
        status: document.getElementById('f-prod-status').value,
        purchaseCost: document.getElementById('f-prod-purchase').value,
        landedCost: document.getElementById('f-prod-landed').value,
        sellingPrice: document.getElementById('f-prod-selling').value,
        image: document.getElementById('f-prod-image').value,
        individualTracking: document.getElementById('f-prod-tracking').checked,
        description: document.getElementById('f-prod-desc').value
      };

      const res = editingProductId
        ? BOP.transactions.updateProduct(editingProductId, payload)
        : BOP.transactions.createProduct(payload);

      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.style.display = 'block';
        return;
      }

      activeProductId = res.data.id;
      closeProductModal();
      renderAll();
      showToast(editingProductId ? `Updated ${res.data.sku}` : `Created ${res.data.sku} (${res.data.name})`);
      if (Number(res.data.sellingPrice || 0) === 0) {
        showToast(`Note: ${res.data.sku} has a ₹0.00 reference selling price.`, 'info');
      }
    });
  }
})();
