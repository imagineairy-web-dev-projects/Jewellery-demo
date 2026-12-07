/**
 * Inventory Overview — Integrated with BOP Shared Business Foundation
 * Reads SKU x Location records, FIFO valuation, and stock movements from BOP.getState().
 */
(function () {
  'use strict';

  let activeRowId = null;
  let searchQuery = '';
  const activeChipFilters = new Set();
  const selectedIds = new Set();
  let advFilters = {
    category: 'ALL',
    plating: 'ALL',
    material: 'ALL',
    location: 'ALL',
    status: 'ALL'
  };

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    populateFilterDropdowns();
    hideSkeleton();
    setupListeners();
    renderAll();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function hideSkeleton() {
    const skel = document.getElementById('inventory-skeleton-body');
    const body = document.getElementById('inventory-table-body');
    if (skel) skel.style.display = 'none';
    if (body) body.style.display = '';
  }

  function populateFilterDropdowns() {
    const state = BOP.getState();
    const catSel = document.getElementById('adv-category');
    if (catSel) {
      catSel.innerHTML = '<option value="ALL">All Categories</option>';
      state.categories.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.name;
        opt.textContent = c.name;
        catSel.appendChild(opt);
      });
    }

    const branchSel = document.getElementById('adv-branch');
    if (branchSel) {
      branchSel.innerHTML = '<option value="ALL">All Locations</option>';
      state.locations.forEach(l => {
        const opt = document.createElement('option');
        opt.value = l.id;
        opt.textContent = `${l.name} (${l.type})`;
        branchSel.appendChild(opt);
      });
    }

    const statusSel = document.getElementById('adv-status');
    if (statusSel) {
      statusSel.innerHTML = `
        <option value="ALL">All Statuses</option>
        <option value="Available">Available</option>
        <option value="Reserved">Reserved</option>
        <option value="In Transit">In Transit</option>
        <option value="Damaged">Damaged</option>
        <option value="Hold">Hold</option>
      `;
    }
  }

  function buildJoinedRows() {
    const state = BOP.getState();
    const locMap = {};
    state.locations.forEach(l => { locMap[l.id] = l; });
    const prodMap = {};
    state.products.forEach(p => { prodMap[p.sku] = p; });

    return state.inventory.map(inv => {
      const prod = prodMap[inv.sku] || {};
      const loc = locMap[inv.locationId] || { id: inv.locationId, name: inv.locationId, type: 'Store' };
      const val = BOP.calculations.calculateInventoryValuation(state, { sku: inv.sku, locationId: inv.locationId });
      const statusLabel = inv.available > 0
        ? 'Available'
        : (inv.reserved > 0
          ? 'Reserved'
          : (inv.inTransit > 0
            ? 'In Transit'
            : (inv.damaged > 0 ? 'Damaged' : (inv.hold > 0 ? 'Hold' : 'Zero On-Hand'))));

      return {
        id: inv.id,
        sku: inv.sku,
        barcode: prod.barcode || inv.sku,
        name: prod.name || inv.sku,
        category: prod.category || 'Jewellery',
        plating: prod.plating || 'Plated',
        baseMaterial: prod.baseMaterial || 'Alloy',
        stone: prod.stone || 'None',
        image: prod.image || 'gold_necklace.png',
        landedCost: Number(prod.landedCost || prod.purchaseCost || 0),
        sellingPrice: Number(prod.sellingPrice || 0),
        reorderLevel: Number(prod.reorderLevel || 5),
        locationId: inv.locationId,
        locationName: loc.name,
        locationType: loc.type,
        available: Number(inv.available || 0),
        reserved: Number(inv.reserved || 0),
        inTransit: Number(inv.inTransit || 0),
        damaged: Number(inv.damaged || 0),
        hold: Number(inv.hold || 0),
        fifoValue: val.totalValue,
        statusLabel: statusLabel
      };
    });
  }

  function filterRows(rows) {
    const q = searchQuery.toLowerCase();
    return rows.filter(r => {
      if (q) {
        const hay = `${r.sku} ${r.barcode} ${r.name} ${r.category} ${r.plating} ${r.locationName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (advFilters.category !== 'ALL' && r.category !== advFilters.category) return false;
      if (advFilters.plating !== 'ALL' && r.plating !== advFilters.plating) return false;
      if (advFilters.material !== 'ALL' && r.baseMaterial !== advFilters.material) return false;
      if (advFilters.location !== 'ALL' && r.locationId !== advFilters.location) return false;
      if (advFilters.status !== 'ALL') {
        if (advFilters.status === 'Available' && r.available <= 0) return false;
        if (advFilters.status === 'Reserved' && r.reserved <= 0) return false;
        if (advFilters.status === 'In Transit' && r.inTransit <= 0) return false;
        if (advFilters.status === 'Damaged' && r.damaged <= 0) return false;
        if (advFilters.status === 'Hold' && r.hold <= 0) return false;
      }

      if (activeChipFilters.size > 0) {
        let matched = false;
        activeChipFilters.forEach(chip => {
          if (r.category === chip) matched = true;
          if (r.plating.toLowerCase().includes(chip.toLowerCase())) matched = true;
          if (chip === 'In Transit' && r.inTransit > 0) matched = true;
          if (chip === 'Low Stock' && r.available > 0 && r.available <= r.reorderLevel) matched = true;
        });
        if (!matched) return false;
      }
      return true;
    });
  }

  function updateKPIs() {
    const state = BOP.getState();
    const summary = BOP.calculations.getStockSummary(state);
    const val = BOP.calculations.calculateInventoryValuation(state);
    const lowStockCount = buildJoinedRows().filter(r => r.available > 0 && r.available <= r.reorderLevel).length;

    const setKpi = (id, text) => {
      const el = document.querySelector(`#${id} .kpi-value`);
      if (el) el.textContent = text;
    };
    setKpi('kpi-total-items', `${summary.totalOrg} pcs`);
    setKpi('kpi-total-value', BOP.ui.formatCurrency(val.totalValue));
    setKpi('kpi-available', `${summary.available} pcs`);
    setKpi('kpi-reserved', `${summary.reserved + summary.inTransit} pcs`);
    setKpi('kpi-low-stock', String(lowStockCount));
  }

  function renderAll() {
    updateKPIs();
    const allRows = buildJoinedRows();
    const filtered = filterRows(allRows);
    renderTable(filtered);

    if (!activeRowId && filtered.length > 0) activeRowId = filtered[0].id;
    const active = allRows.find(r => r.id === activeRowId) || filtered[0] || null;
    renderDetailPanel(active);
    renderMovementHistory();
    updateBulkBar();
  }

  function renderTable(list) {
    const tbody = document.getElementById('inventory-table-body');
    const empty = document.getElementById('table-empty-state');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (list.length === 0) {
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';

    list.forEach(item => {
      const tr = document.createElement('tr');
      if (item.id === activeRowId) tr.classList.add('selected-row');
      const badgeClass = item.available > 0 ? 'completed' : 'draft';

      tr.innerHTML = `
        <td><input type="checkbox" class="inv-row-check" data-id="${item.id}" ${selectedIds.has(item.id) ? 'checked' : ''}></td>
        <td><img src="${item.image}" alt="${item.name}" style="width:36px;height:36px;object-fit:cover;border-radius:6px;border:1px solid #e2e8f0;"></td>
        <td><span class="item-code">${item.sku}</span><br><small style="color:#64748B;">${item.barcode}</small></td>
        <td class="text-left font-medium">${item.name}</td>
        <td>${item.category}</td>
        <td>${item.plating}</td>
        <td>${item.locationName}</td>
        <td class="text-right font-semibold">${item.available}</td>
        <td class="text-right">${item.inTransit}</td>
        <td class="text-right font-semibold">${BOP.ui.formatCurrency(item.fifoValue)}</td>
        <td><span class="status-badge ${badgeClass}">${item.statusLabel}</span></td>
        <td>
          <button type="button" class="btn btn-outline btn-inspect-row" data-id="${item.id}" style="padding:3px 7px;font-size:11px;">Details</button>
        </td>
      `;

      tr.addEventListener('click', (e) => {
        if (e.target.closest('input') || e.target.closest('button')) return;
        activeRowId = item.id;
        renderAll();
      });

      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.inv-row-check').forEach(cb => {
      cb.addEventListener('change', (e) => {
        if (e.target.checked) selectedIds.add(e.target.dataset.id);
        else selectedIds.delete(e.target.dataset.id);
        updateBulkBar();
      });
    });

    tbody.querySelectorAll('.btn-inspect-row').forEach(btn => {
      btn.addEventListener('click', (e) => {
        activeRowId = e.currentTarget.dataset.id;
        renderAll();
      });
    });
  }

  function renderDetailPanel(item) {
    const panel = document.getElementById('inventory-detail-panel');
    const empty = document.getElementById('detail-panel-empty-state');
    if (!item) {
      if (panel) panel.style.display = 'none';
      if (empty) empty.style.display = 'block';
      return;
    }
    if (panel) panel.style.display = 'block';
    if (empty) empty.style.display = 'none';

    document.getElementById('detail-image').src = item.image;
    document.getElementById('detail-barcode').textContent = `${item.sku} • ${item.barcode}`;
    document.getElementById('detail-name').textContent = item.name;
    document.getElementById('detail-status').textContent = item.statusLabel;

    document.getElementById('detail-category').textContent = item.category;
    document.getElementById('detail-purity').textContent = item.plating;
    document.getElementById('detail-gross-wt').textContent = `${item.available} / ${item.reserved}`;
    document.getElementById('detail-net-wt').textContent = `${item.inTransit} / ${item.damaged} / ${item.hold}`;

    document.getElementById('detail-metal-val').textContent = BOP.ui.formatCurrency(item.landedCost);
    document.getElementById('detail-making-charge').textContent = BOP.ui.formatCurrency(item.fifoValue);
    document.getElementById('detail-mrp').textContent = BOP.ui.formatCurrency(item.sellingPrice);

    document.getElementById('detail-branch').textContent = item.locationName;
    document.getElementById('detail-location').textContent = `${item.locationType} (${item.locationId})`;
    document.getElementById('detail-huid').textContent = `${item.baseMaterial} • ${item.stone}`;

    const timeline = document.getElementById('detail-timeline');
    if (timeline) {
      const state = BOP.getState();
      const movs = (state.stockMovements || []).filter(m => m.sku === item.sku && m.locationId === item.locationId).slice(0, 6);
      if (movs.length === 0) {
        timeline.innerHTML = '<div style="font-size:12px;color:#64748B;">No recorded movements for this SKU/location yet.</div>';
      } else {
        timeline.innerHTML = movs.map(m => `
          <div class="timeline-node completed">
            <div class="node-icon"><i data-lucide="activity"></i></div>
            <div class="node-details">
              <span class="node-title">${m.type} (${m.qtyChange > 0 ? '+' : ''}${m.qtyChange} ${m.bucket})</span>
              <span class="node-date">${m.date} • ${m.reference}</span>
            </div>
          </div>
        `).join('');
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    }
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
      tbody.appendChild(tr);
    });
  }

  function updateBulkBar() {
    const bar = document.getElementById('bottom-bulk-actions');
    const count = document.getElementById('bulk-selected-count');
    if (count) count.textContent = String(selectedIds.size);
    if (bar) bar.style.display = selectedIds.size > 0 ? 'flex' : 'none';
  }

  function setupListeners() {
    const searchInput = document.getElementById('inventory-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderAll();
      });
    }

    const movSearch = document.getElementById('mov-search-input');
    if (movSearch) {
      movSearch.addEventListener('input', renderMovementHistory);
    }

    const toggleAdv = document.getElementById('btn-toggle-filters');
    const advPanel = document.getElementById('advanced-filters-panel');
    if (toggleAdv && advPanel) {
      toggleAdv.addEventListener('click', () => {
        advPanel.style.display = advPanel.style.display === 'none' ? 'block' : 'none';
      });
    }

    document.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        btn.classList.toggle('active');
        if (activeChipFilters.has(f)) activeChipFilters.delete(f);
        else activeChipFilters.add(f);
        renderAll();
      });
    });

    ['adv-category', 'adv-metal', 'adv-purity', 'adv-branch', 'adv-status'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', () => {
          advFilters.category = document.getElementById('adv-category').value;
          advFilters.plating = document.getElementById('adv-metal').value;
          advFilters.material = document.getElementById('adv-purity').value;
          advFilters.location = document.getElementById('adv-branch').value;
          advFilters.status = document.getElementById('adv-status').value;
          renderAll();
        });
      }
    });

    const resetBtn = document.getElementById('btn-reset-adv-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        advFilters = { category: 'ALL', plating: 'ALL', material: 'ALL', location: 'ALL', status: 'ALL' };
        activeChipFilters.clear();
        document.querySelectorAll('.chip-btn').forEach(c => c.classList.remove('active'));
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        renderAll();
      });
    }

    const refreshBtn = document.getElementById('btn-refresh-inventory');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        renderAll();
        showToast('Inventory refreshed from shared BOP state.', 'info');
      });
    }

    const bulkClose = document.getElementById('btn-bulk-close');
    if (bulkClose) {
      bulkClose.addEventListener('click', () => {
        selectedIds.clear();
        renderAll();
      });
    }
  }
})();
