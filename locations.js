/**
 * Organisation & Locations (CM-01) — Integrated with BOP Shared Master
 */
(function () {
  'use strict';

  let activeLocationId = null;
  let editingLocationId = null;
  let searchQuery = '';
  let filterType = 'ALL';
  let filterStatus = 'ALL';

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();
    setupListeners();
    renderAll();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function getParentLabel(state, loc) {
    const org = state.organisation || { id: 'ORG-CJ-01', name: 'Calcutta Jewellers' };
    if (!loc.parentId || loc.parentId === org.id) {
      return `${org.name} (Organisation)`;
    }
    const parent = (state.locations || []).find(l => l.id === loc.parentId);
    return parent ? `${parent.name} (${parent.type})` : loc.parentId;
  }

  function renderOrganisation() {
    const state = BOP.getState();
    const org = state.organisation || {};
    document.getElementById('org-name-display').textContent = org.name || 'Calcutta Jewellers';
    document.getElementById('org-meta-display').textContent = `${org.businessType || 'Imitation & Plated Jewellery'} • Currency: ${org.currency || 'INR'} (${org.currencySymbol || '₹'})`;
    const leText = org.legalEntityName
      ? `${org.legalEntityName}${org.legalEntityCode ? ' (' + org.legalEntityCode + ')' : ''}`
      : 'Not configured (optional)';
    document.getElementById('org-legal-display').textContent = leText;
  }

  function renderKPIs(locations) {
    document.getElementById('kpi-loc-total').textContent = String(locations.length);
    document.getElementById('kpi-loc-active').textContent = String(locations.filter(l => l.status === 'Active').length);
    document.getElementById('kpi-loc-wh').textContent = String(locations.filter(l => l.type === 'Warehouse').length);
    document.getElementById('kpi-loc-store').textContent = String(locations.filter(l => l.type === 'Store').length);
  }

  function getFilteredLocations() {
    const state = BOP.getState();
    const q = searchQuery.toLowerCase();
    return (state.locations || []).filter(loc => {
      if (filterType !== 'ALL' && loc.type !== filterType) return false;
      if (filterStatus !== 'ALL' && loc.status !== filterStatus) return false;
      if (q) {
        const hay = `${loc.code || ''} ${loc.name} ${loc.type} ${loc.manager || ''} ${loc.address || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderTable(list) {
    const state = BOP.getState();
    const tbody = document.getElementById('locations-table-body');
    const empty = document.getElementById('loc-empty-state');
    tbody.innerHTML = '';

    if (list.length === 0) {
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';

    list.forEach(loc => {
      const tr = document.createElement('tr');
      if (loc.id === activeLocationId) tr.classList.add('selected-row');
      const isAct = loc.status === 'Active';
      tr.innerHTML = `
        <td><span class="item-code">${loc.code || loc.id}</span></td>
        <td class="text-left font-medium">
          ${loc.name}
          ${loc.isDefaultReceiving ? '<span style="font-size:10px;background:#DBEAFE;color:#1E40AF;padding:1px 6px;border-radius:4px;margin-left:6px;">Default Receiving</span>' : ''}
        </td>
        <td>${loc.type}</td>
        <td class="text-left" style="font-size:12px;color:#475569;">${getParentLabel(state, loc)}</td>
        <td><span class="status-badge ${isAct ? 'completed' : 'draft'}" ${!isAct ? 'style="background:#FEE2E2;color:#991B1B;"' : ''}>${loc.status}</span></td>
        <td>
          <div class="action-buttons">
            <button type="button" class="btn btn-outline btn-edit-row" data-id="${loc.id}" style="padding:4px 8px;font-size:11px;">Edit</button>
          </div>
        </td>
      `;
      tr.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        activeLocationId = loc.id;
        renderAll();
      });
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('.btn-edit-row').forEach(btn => {
      btn.addEventListener('click', (e) => {
        openLocationModal(e.currentTarget.dataset.id);
      });
    });
  }

  function renderDetailPanel(loc) {
    const state = BOP.getState();
    const panel = document.getElementById('loc-detail-panel');
    if (!loc) {
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'block';

    document.getElementById('detail-loc-code').textContent = loc.code || loc.id;
    document.getElementById('detail-loc-name').textContent = loc.name;

    const statusBadge = document.getElementById('detail-loc-status');
    statusBadge.textContent = loc.status;
    statusBadge.className = `status-badge ${loc.status === 'Active' ? 'completed' : 'cancelled'}`;
    statusBadge.style.cssText = loc.status === 'Inactive' ? 'background:#FEE2E2;color:#991B1B;' : '';

    const locked = BOP.transactions.isLocationStructurallyLocked(loc.id);
    const lockBadge = document.getElementById('detail-loc-lock');
    lockBadge.textContent = locked ? 'Type/Parent Locked (Used)' : 'Structure Unlocked';
    lockBadge.style.cssText = locked
      ? 'background:#FEF3C7;color:#92400E;'
      : 'background:#EEF2FF;color:#3730A3;';

    document.getElementById('detail-loc-type').textContent = loc.type;
    document.getElementById('detail-loc-parent').textContent = getParentLabel(state, loc);
    document.getElementById('detail-loc-manager').textContent = loc.manager || '—';
    document.getElementById('detail-loc-default').textContent = loc.isDefaultReceiving ? 'Yes' : 'No';
    document.getElementById('detail-loc-address').textContent = loc.address || '—';

    const toggleBtn = document.getElementById('btn-toggle-loc-status');
    toggleBtn.querySelector('span').textContent = loc.status === 'Active' ? 'Deactivate' : 'Activate';
    toggleBtn.onclick = () => {
      const target = loc.status === 'Active' ? 'Inactive' : 'Active';
      const res = BOP.transactions.toggleLocationStatus(loc.id, target);
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      showToast(res.warning || `${loc.name} is now ${target}.`, res.warning ? 'info' : 'success');
      renderAll();
    };

    document.getElementById('btn-edit-loc').onclick = () => openLocationModal(loc.id);
  }

  function renderAll() {
    const state = BOP.getState();
    renderOrganisation();
    renderKPIs(state.locations || []);
    const filtered = getFilteredLocations();
    renderTable(filtered);
    if (!activeLocationId && filtered.length > 0) activeLocationId = filtered[0].id;
    const activeLoc = (state.locations || []).find(l => l.id === activeLocationId) || filtered[0] || null;
    renderDetailPanel(activeLoc);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function populateParentOptions(type, selectedParentId) {
    const state = BOP.getState();
    const sel = document.getElementById('f-loc-parent');
    const org = state.organisation || { id: 'ORG-CJ-01', name: 'Calcutta Jewellers' };
    sel.innerHTML = '';

    if (type === 'Warehouse' || type === 'Store') {
      const opt = document.createElement('option');
      opt.value = org.id;
      opt.textContent = `${org.name} (Organisation)`;
      sel.appendChild(opt);
      sel.value = org.id;
    } else {
      (state.locations || [])
        .filter(l => l.type === 'Warehouse' || l.type === 'Store')
        .forEach(l => {
          const opt = document.createElement('option');
          opt.value = l.id;
          opt.textContent = `${l.name} (${l.type})`;
          sel.appendChild(opt);
        });
      if (selectedParentId) sel.value = selectedParentId;
    }
  }

  function openLocationModal(locId) {
    editingLocationId = locId || null;
    const state = BOP.getState();
    const modal = document.getElementById('location-modal');
    const lockBanner = document.getElementById('loc-lock-banner');
    const typeSel = document.getElementById('f-loc-type');
    const parentSel = document.getElementById('f-loc-parent');

    if (editingLocationId) {
      const loc = state.locations.find(l => l.id === editingLocationId);
      if (!loc) return;
      const locked = BOP.transactions.isLocationStructurallyLocked(loc.id);
      document.getElementById('loc-modal-title').textContent = `Edit Location — ${loc.name}`;
      document.getElementById('f-loc-name').value = loc.name;
      document.getElementById('f-loc-code').value = loc.code || '';
      typeSel.value = loc.type;
      populateParentOptions(loc.type, loc.parentId);
      document.getElementById('f-loc-manager').value = loc.manager || '';
      document.getElementById('f-loc-address').value = loc.address || '';
      document.getElementById('f-loc-default').checked = Boolean(loc.isDefaultReceiving);

      typeSel.disabled = locked;
      parentSel.disabled = locked;
      lockBanner.style.display = locked ? 'block' : 'none';
    } else {
      document.getElementById('loc-modal-title').textContent = 'New Location';
      document.getElementById('f-loc-name').value = '';
      document.getElementById('f-loc-code').value = '';
      typeSel.value = 'Store';
      populateParentOptions('Store');
      document.getElementById('f-loc-manager').value = '';
      document.getElementById('f-loc-address').value = '';
      document.getElementById('f-loc-default').checked = false;
      typeSel.disabled = false;
      parentSel.disabled = false;
      lockBanner.style.display = 'none';
    }
    modal.classList.add('open');
  }

  function openOrgModal() {
    const org = BOP.getState().organisation || {};
    document.getElementById('f-org-name').value = org.name || '';
    document.getElementById('f-org-trade').value = org.tradeName || '';
    document.getElementById('f-org-le-name').value = org.legalEntityName || '';
    document.getElementById('f-org-le-code').value = org.legalEntityCode || '';
    document.getElementById('org-modal').classList.add('open');
  }

  function setupListeners() {
    document.getElementById('loc-search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderAll();
    });

    document.getElementById('loc-status-filter').addEventListener('change', (e) => {
      filterStatus = e.target.value;
      renderAll();
    });

    document.querySelectorAll('#loc-type-chips .chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#loc-type-chips .chip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterType = btn.dataset.type || 'ALL';
        renderAll();
      });
    });

    document.getElementById('f-loc-type').addEventListener('change', (e) => {
      populateParentOptions(e.target.value);
    });

    document.getElementById('btn-new-location').addEventListener('click', () => openLocationModal(null));
    document.getElementById('loc-modal-close').addEventListener('click', () => { document.getElementById('location-modal').classList.remove('open'); });
    document.getElementById('loc-modal-cancel').addEventListener('click', () => { document.getElementById('location-modal').classList.remove('open'); });

    document.getElementById('loc-modal-save').addEventListener('click', () => {
      const payload = {
        name: document.getElementById('f-loc-name').value,
        code: document.getElementById('f-loc-code').value,
        type: document.getElementById('f-loc-type').value,
        parentId: document.getElementById('f-loc-parent').value,
        manager: document.getElementById('f-loc-manager').value,
        address: document.getElementById('f-loc-address').value,
        isDefaultReceiving: document.getElementById('f-loc-default').checked
      };
      const res = editingLocationId
        ? BOP.transactions.updateLocation(editingLocationId, payload)
        : BOP.transactions.createLocation(payload);
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      document.getElementById('location-modal').classList.remove('open');
      activeLocationId = res.data.id;
      showToast(editingLocationId ? `Updated ${res.data.name}` : `Created ${res.data.name}`);
      renderAll();
    });

    document.getElementById('btn-edit-org').addEventListener('click', openOrgModal);
    document.getElementById('org-modal-close').addEventListener('click', () => { document.getElementById('org-modal').classList.remove('open'); });
    document.getElementById('org-modal-cancel').addEventListener('click', () => { document.getElementById('org-modal').classList.remove('open'); });

    document.getElementById('org-modal-save').addEventListener('click', () => {
      const res = BOP.transactions.updateOrganisationProfile({
        name: document.getElementById('f-org-name').value,
        tradeName: document.getElementById('f-org-trade').value,
        legalEntityName: document.getElementById('f-org-le-name').value,
        legalEntityCode: document.getElementById('f-org-le-code').value
      });
      if (!res.ok) {
        showToast(res.error, 'error');
        return;
      }
      document.getElementById('org-modal').classList.remove('open');
      showToast('Organisation profile updated.');
      renderAll();
    });
  }
})();
