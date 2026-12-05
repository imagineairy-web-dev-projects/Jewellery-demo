/**
 * CM-11 Pricing & Discounts
 */
(function () {
  'use strict';

  let activeTab = 'PRICELIST';
  let searchQuery = '';
  let selectedSku = null;
  let activeActorUserId = 'USR-001'; // Default BR-01 Owner on CM-11

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();
    populateActorSelect();
    setupListeners();
    renderAll();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getActor() {
    const state = BOP.getState();
    return (state.users || []).find(u => u.id === activeActorUserId) || { id: 'USR-001', roleCode: 'BR-01', name: 'Vikramaditya Bose', roleName: 'Organisation Owner' };
  }

  function populateActorSelect() {
    const sel = document.getElementById('cm11-actor-select');
    if (!sel) return;
    const state = BOP.getState();
    sel.innerHTML = '';
    (state.users || []).forEach(u => {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = `${u.name} (${u.roleCode})`;
      sel.appendChild(opt);
    });
    sel.value = activeActorUserId;
    syncActorHeader();
  }

  function syncActorHeader() {
    const u = getActor();
    document.getElementById('cm11-avatar').textContent = u.name.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
    document.getElementById('cm11-user-name').textContent = u.name;
    document.getElementById('cm11-user-role').textContent = `${u.roleName} (${u.roleCode})`;
  }

  function updateKPIs() {
    const state = BOP.getState();
    const activeSkus = (state.products || []).filter(p => p.status === 'Active').length;
    const pol = BOP.transactions.getDiscountPolicy();
    const pendingProps = (state.priceProposals || []).filter(p => p.status === 'Pending').length;
    const histCount = (state.priceHistory || []).length;

    const setKpi = (id, val) => {
      const el = document.querySelector(`#${id} .kpi-value`);
      if (el) el.textContent = String(val);
    };
    setKpi('kpi-priced-skus', activeSkus);
    setKpi('kpi-discount-limit', `${pol.normalDiscountLimitPct}%`);
    setKpi('kpi-pending-proposals', pendingProps);
    setKpi('kpi-history-count', histCount);
  }

  function renderRoleBanner(actor) {
    const banner = document.getElementById('cm11-role-banner');
    const discBtn = document.getElementById('btn-open-discount-modal');
    const canOpsOrProp = ['BR-01', 'BR-03', 'BR-04'].includes(actor.roleCode);
    if (discBtn) discBtn.style.display = canOpsOrProp ? '' : 'none';

    if (actor.roleCode === 'BR-06') {
      banner.style.display = 'block';
      banner.style.background = '#fee2e2';
      banner.style.color = '#991b1b';
      banner.style.border = '1px solid #fecaca';
      banner.textContent = 'BR-06 (Procurement Executive): None access for CM-11 price policy Ops.';
    } else if (actor.roleCode === 'BR-03' || actor.roleCode === 'BR-04') {
      banner.style.display = 'block';
      banner.style.background = '#eff6ff';
      banner.style.color = '#1e40af';
      banner.style.border = '1px solid #bfdbfe';
      banner.textContent = `${actor.roleCode} (${actor.roleName}): Propose mode — submitted price/policy changes require BR-01 approval (WF-CM11-03).`;
    } else if (actor.roleCode !== 'BR-01') {
      banner.style.display = 'block';
      banner.style.background = '#fef3c7';
      banner.style.color = '#92400e';
      banner.style.border = '1px solid #fde68a';
      banner.textContent = `View-only mode (${actor.roleCode}): Only BR-01 (Publish/Approve) or BR-03/BR-04 (Propose) can modify CM-11 prices or discount policy.`;
    } else {
      banner.style.display = 'none';
    }
  }

  function renderAll() {
    const actor = getActor();
    renderRoleBanner(actor);
    updateKPIs();
    renderTable(actor);
    renderDetailPanel(actor);
  }

  function renderTable(actor) {
    const state = BOP.getState();
    const thead = document.getElementById('pr-table-head');
    const tbody = document.getElementById('pr-table-body');
    const q = searchQuery.trim().toLowerCase();
    tbody.innerHTML = '';

    if (activeTab === 'PRICELIST') {
      thead.innerHTML = `
        <tr>
          <th>SKU</th>
          <th>Product Name</th>
          <th>Category</th>
          <th>Cost (Read-Only)</th>
          <th>Working Price</th>
          <th>Status</th>
          <th class="text-right">Action</th>
        </tr>
      `;
      const list = (state.products || []).filter(p => {
        if (!q) return true;
        return `${p.sku} ${p.name} ${p.category}`.toLowerCase().includes(q);
      });
      if (!selectedSku && list.length > 0) selectedSku = list[0].sku;

      list.forEach(p => {
        const info = BOP.transactions.getWorkingSellingPrice(p.sku);
        const tr = document.createElement('tr');
        tr.style.cursor = 'pointer';
        if (p.sku === selectedSku) tr.style.backgroundColor = '#f8fafc';
        const canEdit = ['BR-01', 'BR-03', 'BR-04'].includes(actor.roleCode) && p.status === 'Active';
        tr.innerHTML = `
          <td><strong>${esc(p.sku)}</strong></td>
          <td>${esc(p.name)}</td>
          <td>${esc(p.category)}</td>
          <td>${info.costContext !== null ? esc(BOP.ui.formatCurrency(info.costContext)) : '—'}</td>
          <td><strong>${esc(BOP.ui.formatCurrency(info.sellingPrice))}</strong></td>
          <td><span class="status-badge ${p.status === 'Active' ? 'completed' : 'cancelled'}">${esc(p.status)}</span></td>
          <td class="text-right">
            ${canEdit ? `<button type="button" class="btn btn-outline btn-xs btn-edit-sku" data-sku="${esc(p.sku)}">${actor.roleCode === 'BR-01' ? 'Change' : 'Propose'}</button>` : '<span style="font-size:11px;color:#94a3b8;">View</span>'}
          </td>
        `;
        tr.addEventListener('click', (e) => {
          if (e.target.closest('.btn-edit-sku')) {
            openPriceModal(p.sku);
            return;
          }
          selectedSku = p.sku;
          renderAll();
        });
        tbody.appendChild(tr);
      });
    } else if (activeTab === 'PROPOSALS') {
      thead.innerHTML = `
        <tr>
          <th>Proposal #</th>
          <th>Target</th>
          <th>Change</th>
          <th>Proposed By</th>
          <th>Status</th>
          <th class="text-right">Action</th>
        </tr>
      `;
      const props = (state.priceProposals || []).filter(pr => {
        if (!q) return true;
        return `${pr.id} ${pr.sku} ${pr.productName} ${pr.proposedByName}`.toLowerCase().includes(q);
      });
      if (props.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#64748B;padding:20px;">No pricing or policy proposals yet.</td></tr>';
        return;
      }
      props.forEach(pr => {
        const tr = document.createElement('tr');
        const changeTxt = pr.kind === 'DISCOUNT_POLICY'
          ? `${pr.oldLimitPct}% → ${pr.newLimitPct}%`
          : `${BOP.ui.formatCurrency(pr.oldPrice)} → ${BOP.ui.formatCurrency(pr.newPrice)}`;
        const canAppr = pr.status === 'Pending' && actor.roleCode === 'BR-01' && pr.proposedByUserId !== actor.id;
        const badgeCls = pr.status === 'Approved' ? 'completed' : (pr.status === 'Rejected' ? 'cancelled' : 'pending');
        tr.innerHTML = `
          <td><strong>${esc(pr.id)}</strong></td>
          <td>${esc(pr.sku)} · ${esc(pr.productName)}</td>
          <td><strong>${esc(changeTxt)}</strong></td>
          <td>${esc(pr.proposedByName)} (${esc(pr.proposedByRole)})</td>
          <td><span class="status-badge ${badgeCls}">${esc(pr.status)}</span></td>
          <td class="text-right" style="white-space:nowrap;">
            ${canAppr ? `<button type="button" class="btn btn-primary btn-xs btn-appr-prop" data-id="${esc(pr.id)}">Approve</button> <button type="button" class="btn btn-outline btn-xs btn-rej-prop" data-id="${esc(pr.id)}">Reject</button>` : '—'}
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('.btn-appr-prop').forEach(btn => {
        btn.addEventListener('click', () => handleDecision(btn.dataset.id, 'Approved'));
      });
      tbody.querySelectorAll('.btn-rej-prop').forEach(btn => {
        btn.addEventListener('click', () => handleDecision(btn.dataset.id, 'Rejected'));
      });
    } else {
      thead.innerHTML = `
        <tr>
          <th>History #</th>
          <th>Target</th>
          <th>Old → New</th>
          <th>Changed By</th>
          <th>Approver</th>
          <th>Date</th>
        </tr>
      `;
      const hist = (state.priceHistory || []).filter(h => {
        if (!q) return true;
        return `${h.sku} ${h.productName} ${h.changedBy}`.toLowerCase().includes(q);
      });
      if (hist.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#64748B;padding:20px;">No price or policy changes recorded yet.</td></tr>';
        return;
      }
      hist.forEach(h => {
        const tr = document.createElement('tr');
        const oldStr = h.kind === 'DISCOUNT_POLICY' ? `${h.oldPrice}%` : BOP.ui.formatCurrency(h.oldPrice);
        const newStr = h.kind === 'DISCOUNT_POLICY' ? `${h.newPrice}%` : BOP.ui.formatCurrency(h.newPrice);
        tr.innerHTML = `
          <td><strong>${esc(h.id)}</strong></td>
          <td>${esc(h.sku)} · ${esc(h.productName)}</td>
          <td>${esc(oldStr)} → <strong>${esc(newStr)}</strong></td>
          <td>${esc(h.changedBy)}</td>
          <td>${esc(h.approverBy || '—')}</td>
          <td>${esc(h.changedAt)}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  function renderDetailPanel(actor) {
    const empty = document.getElementById('pr-detail-empty');
    const body = document.getElementById('pr-detail-body');
    const title = document.getElementById('pr-detail-title');
    const badge = document.getElementById('pr-detail-status');

    const info = selectedSku ? BOP.transactions.getWorkingSellingPrice(selectedSku) : null;
    if (!info) {
      title.textContent = 'Select a Product';
      badge.style.display = 'none';
      empty.style.display = 'block';
      body.style.display = 'none';
      return;
    }

    empty.style.display = 'none';
    body.style.display = 'block';
    title.textContent = `${info.name} (${info.sku})`;
    badge.style.display = 'inline-block';
    badge.textContent = info.status;
    badge.className = `status-badge ${info.status === 'Active' ? 'completed' : 'cancelled'}`;

    const pol = BOP.transactions.getDiscountPolicy();
    document.getElementById('pr-d-sell').textContent = BOP.ui.formatCurrency(info.sellingPrice);
    document.getElementById('pr-d-cost').textContent = info.costContext !== null ? BOP.ui.formatCurrency(info.costContext) : 'Unavailable';
    document.getElementById('pr-d-margin').textContent = info.marginPct !== null ? `${BOP.ui.formatCurrency(info.marginAmount)} (${info.marginPct}%)` : '—';
    document.getElementById('pr-d-limit').textContent = `${pol.normalDiscountLimitPct}% (Demo)`;

    const state = BOP.getState();
    const skuHist = (state.priceHistory || []).filter(h => h.sku === info.sku);
    const histBox = document.getElementById('pr-d-history');
    if (skuHist.length === 0) {
      histBox.innerHTML = '<div style="font-size:12px;color:#64748B;">No price changes recorded for this SKU yet.</div>';
    } else {
      histBox.innerHTML = skuHist.map(h => `
        <div style="padding:7px 9px;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;">
          <div><strong>${esc(BOP.ui.formatCurrency(h.oldPrice))} → ${esc(BOP.ui.formatCurrency(h.newPrice))}</strong> <span style="color:#64748B;">(${esc(h.changedAt)})</span></div>
          <div style="font-size:11px;color:#64748B;">By: ${esc(h.changedBy)}${h.reason ? ' · ' + esc(h.reason) : ''}</div>
        </div>
      `).join('');
    }

    const editBtn = document.getElementById('pr-btn-edit-price');
    const canAct = ['BR-01', 'BR-03', 'BR-04'].includes(actor.roleCode) && info.status === 'Active';
    editBtn.style.display = canAct ? 'block' : 'none';
    editBtn.textContent = actor.roleCode === 'BR-01' ? 'Change Selling Price' : 'Propose Selling Price';
    editBtn.onclick = () => openPriceModal(info.sku);
  }

  function openPriceModal(sku) {
    const actor = getActor();
    const info = BOP.transactions.getWorkingSellingPrice(sku);
    if (!info) return;
    document.getElementById('price-form-error').style.display = 'none';
    document.getElementById('price-modal-title').textContent = actor.roleCode === 'BR-01' ? 'Change Selling Price (BR-01)' : `Propose Selling Price (${actor.roleCode})`;
    document.getElementById('btn-submit-price').textContent = actor.roleCode === 'BR-01' ? 'Publish Price' : 'Submit Proposal';
    document.getElementById('pm-sku-label').value = `${info.sku} — ${info.name}`;
    document.getElementById('pm-old-price').value = BOP.ui.formatCurrency(info.sellingPrice);
    document.getElementById('pm-new-price').value = String(info.sellingPrice);
    document.getElementById('pm-reason').value = '';
    document.getElementById('price-modal').dataset.sku = sku;
    document.getElementById('price-modal').classList.add('open');
  }

  function handleDecision(propId, decision) {
    const actor = getActor();
    const res = BOP.transactions.approvePricingProposal(propId, decision, {
      actorRoleId: actor.roleCode,
      actorUserId: actor.id,
      actorName: actor.name
    });
    if (!res.ok) return showToast(res.error, 'error');
    renderAll();
    showToast(`Proposal ${propId} ${decision}.`);
  }

  function setupListeners() {
    document.getElementById('cm11-actor-select').addEventListener('change', (e) => {
      activeActorUserId = e.target.value;
      syncActorHeader();
      renderAll();
    });

    document.getElementById('pr-search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderAll();
    });

    document.querySelectorAll('[data-pr-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-pr-tab]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.dataset.prTab;
        renderAll();
      });
    });

    document.getElementById('btn-close-price-modal').addEventListener('click', () => document.getElementById('price-modal').classList.remove('open'));
    document.getElementById('btn-cancel-price-modal').addEventListener('click', () => document.getElementById('price-modal').classList.remove('open'));

    document.getElementById('price-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('price-form-error');
      errBox.style.display = 'none';
      const actor = getActor();
      const sku = document.getElementById('price-modal').dataset.sku;
      const payload = {
        sku,
        newPrice: document.getElementById('pm-new-price').value,
        reason: document.getElementById('pm-reason').value.trim(),
        actorRoleId: actor.roleCode,
        actorUserId: actor.id,
        actorName: actor.name
      };
      const res = actor.roleCode === 'BR-01'
        ? BOP.transactions.changeSellingPrice(payload)
        : BOP.transactions.proposePriceChange(payload);
      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.style.display = 'block';
        return;
      }
      document.getElementById('price-modal').classList.remove('open');
      renderAll();
      showToast(actor.roleCode === 'BR-01' ? `Published new price for ${sku}.` : `Submitted price proposal ${res.data.id} for BR-01 approval.`);
    });

    document.getElementById('btn-open-discount-modal').addEventListener('click', () => {
      const actor = getActor();
      const pol = BOP.transactions.getDiscountPolicy();
      document.getElementById('disc-form-error').style.display = 'none';
      document.getElementById('dp-limit-pct').value = String(pol.normalDiscountLimitPct);
      document.getElementById('dp-beyond-rule').value = pol.beyondLimitRule;
      document.getElementById('btn-save-disc-policy').textContent = actor.roleCode === 'BR-01' ? 'Save Policy' : 'Propose Policy Change';
      document.getElementById('discount-policy-modal').classList.add('open');
    });

    document.getElementById('btn-close-disc-modal').addEventListener('click', () => document.getElementById('discount-policy-modal').classList.remove('open'));
    document.getElementById('btn-cancel-disc-modal').addEventListener('click', () => document.getElementById('discount-policy-modal').classList.remove('open'));

    document.getElementById('discount-policy-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('disc-form-error');
      errBox.style.display = 'none';
      const actor = getActor();
      const payload = {
        normalDiscountLimitPct: document.getElementById('dp-limit-pct').value,
        beyondLimitRule: document.getElementById('dp-beyond-rule').value.trim(),
        actorRoleId: actor.roleCode,
        actorUserId: actor.id,
        actorName: actor.name
      };
      const res = actor.roleCode === 'BR-01'
        ? BOP.transactions.maintainDiscountPolicy(payload)
        : BOP.transactions.proposeDiscountPolicyChange(payload);
      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.style.display = 'block';
        return;
      }
      document.getElementById('discount-policy-modal').classList.remove('open');
      renderAll();
      showToast(actor.roleCode === 'BR-01' ? 'Discount policy updated (CM-10 threshold synced).' : `Submitted policy proposal ${res.data.id} for BR-01 approval.`);
    });
  }
})();
