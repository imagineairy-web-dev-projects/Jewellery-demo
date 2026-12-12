(function () {
  'use strict';

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  let activeTab = 'centre';
  let activeActorId = 'USR-001';
  let familyFilter = '';
  let locationFilter = '';
  let readFilter = 'all';

  function getActiveActor() {
    const state = BOP.getState();
    const users = state.users || [];
    return users.find(u => u.id === activeActorId) || users[0];
  }

  function getAssignedLocationId(actor) {
    if (!actor) return null;
    if (actor.roleCode === 'BR-05') return actor.locationId || 'LOC-WH-01';
    if (actor.locationId && actor.locationId !== 'HEAD_OFFICE') return actor.locationId;
    return 'LOC-ST-01';
  }

  function initSelectors() {
    const state = BOP.getState();
    const users = state.users || [];
    const actorSel = document.getElementById('cm15-actor-select');
    const owner = users.find(u => u.roleCode === 'BR-01');
    if (owner) activeActorId = owner.id;

    actorSel.innerHTML = users.map(u => `<option value="${esc(u.id)}" ${u.id === activeActorId ? 'selected' : ''}>${esc(u.name)} (${esc(u.roleCode)})</option>`).join('');
    actorSel.addEventListener('change', () => {
      activeActorId = actorSel.value;
      updateActorHeader();
      render();
    });

    const locSel = document.getElementById('cm15-location');
    const locs = (state.locations || []).filter(l => l.type === 'Store' || l.type === 'Warehouse');
    locSel.innerHTML = `<option value="">All Locations</option>` + locs.map(l => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('');

    updateActorHeader();
  }

  function updateActorHeader() {
    const actor = getActiveActor();
    if (!actor) return;
    document.getElementById('cm15-user-name').textContent = actor.name;
    document.getElementById('cm15-user-role').textContent = `${actor.roleName || actor.roleCode} (${actor.roleCode})`;
    document.getElementById('cm15-avatar').textContent = actor.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

    const apprBtn = document.getElementById('btn-cm15-approve-rules');
    if (apprBtn) apprBtn.style.display = actor.roleCode === 'BR-01' ? '' : 'none';

    const banner = document.getElementById('cm15-role-banner');
    if (['BR-04', 'BR-05', 'BR-07'].includes(actor.roleCode)) {
      banner.style.display = 'block';
      banner.style.background = '#EFF6FF';
      banner.style.color = '#1E40AF';
      banner.style.border = '1px solid #BFDBFE';
      banner.textContent = `${actor.roleCode} (${actor.roleName}) is scoped to assigned location (${getAssignedLocationId(actor)}) only (NA-009).`;
    } else if (actor.roleCode === 'BR-02') {
      banner.style.display = 'block';
      banner.style.background = '#F0FDF4';
      banner.style.color = '#166534';
      banner.style.border = '1px solid #BBF7D0';
      banner.textContent = 'Organisation Admin: can maintain alert rules. Organisation-level approval needs the owner.';
    } else {
      banner.style.display = 'none';
    }
  }

  function syncTabs() {
    document.querySelectorAll('.cm15-tab').forEach(btn => {
      const isAct = btn.getAttribute('data-tab') === activeTab;
      btn.className = `btn btn-sm cm15-tab ${isAct ? 'btn-primary' : 'btn-outline'}`;
    });
    document.getElementById('cm15-filter-bar').style.display = activeTab === 'centre' ? '' : 'none';
  }

  function render() {
    syncTabs();
    const container = document.getElementById('cm15-main-content');
    if (activeTab === 'centre') renderCentre(container);
    else renderRules(container);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderCentre(container) {
    const actor = getActiveActor();
    const opts = {
      actorRoleId: actor.roleCode,
      actorUserId: actor.id,
      assignedLocationId: getAssignedLocationId(actor),
      family: familyFilter || undefined,
      locationId: locationFilter || undefined,
      readFilter: readFilter
    };
    const res = BOP.transactions.getAttentionAlerts(opts);
    if (!res.ok) {
      container.innerHTML = `<section class="card items-table-card" style="padding:28px;text-align:center;color:#991B1B;">${esc(res.error)}</section>`;
      return;
    }

    const alerts = res.data;
    const sumRes = BOP.transactions.getAlertSummaryForCm14({
      actorRoleId: actor.roleCode,
      actorUserId: actor.id,
      assignedLocationId: getAssignedLocationId(actor)
    });
    const sum = sumRes.ok ? sumRes.data : { totalActive: alerts.length, unreadCount: 0, byFamily: {} };
    const copsRes = BOP.transactions.getCentralOpsNotices({ actorRoleId: actor.roleCode, actorUserId: actor.id });
    const copsNotices = copsRes.ok ? copsRes.data : [];

    container.innerHTML = `
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin-bottom:18px;">
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Active Open Items</span><span class="kpi-value">${sum.totalActive}</span></div><div class="kpi-icon-container blue"><i data-lucide="bell"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">My Unread</span><span class="kpi-value" style="color:#D97706;">${sum.unreadCount}</span></div><div class="kpi-icon-container"><i data-lucide="mail"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Pending Approvals</span><span class="kpi-value">${sum.byFamily.PENDING_APPROVAL || 0}</span></div><div class="kpi-icon-container"><i data-lucide="shield-alert"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Low Stock / Discrepancy</span><span class="kpi-value">${(sum.byFamily.LOW_STOCK || 0) + (sum.byFamily.STOCK_DISCREPANCY || 0)}</span></div><div class="kpi-icon-container"><i data-lucide="alert-triangle"></i></div></div>
        <div class="kpi-card"><div class="kpi-info"><span class="kpi-label">Unsettled Payments</span><span class="kpi-value">${sum.byFamily.UNSETTLED_PAYMENT || 0}</span></div><div class="kpi-icon-container"><i data-lucide="wallet"></i></div></div>
      </div>

      <section class="card items-table-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Attention Items (${alerts.length})</h3>
          <span style="font-size:12px;color:#64748B;">Marking Read is personal only — open the source module to act (NA-007)</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Severity</th><th>Family</th><th>Title &amp; Detail</th><th>Location</th><th>Date</th><th>State</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${alerts.length === 0 ? '<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748B;">No active attention items match the current filters/scope.</td></tr>' : alerts.map(a => `
                <tr style="${a.isRead ? 'opacity:0.75;' : ''}">
                  <td><span class="status-badge ${a.severity === 'Urgent' ? 'warning' : ''}">${esc(a.severity)}</span></td>
                  <td><span class="status-badge">${esc(a.family)}</span></td>
                  <td><strong>${esc(a.title)}</strong><div style="font-size:11.5px;color:#64748B;">${esc(a.detail)}</div></td>
                  <td>${esc(a.locationName)}</td>
                  <td>${esc(a.raisedDate)}</td>
                  <td><span class="status-badge ${a.isRead ? 'completed' : 'warning'}">${a.isRead ? 'Read' : 'Unread'}</span></td>
                  <td style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline btn-sm btn-toggle-read" data-key="${esc(a.key)}" data-read="${a.isRead ? '1' : '0'}">${a.isRead ? 'Mark Unread' : 'Mark Read'}</button>
                    <a href="${esc(a.href)}" class="btn btn-primary btn-sm">Open Source</a>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      ${copsNotices.length > 0 ? `
      <section class="card items-table-card" style="margin-top:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Central Operations GRN Notices (${copsNotices.length})</h3>
          <span style="font-size:12px;color:#64748B;">Informational only (HGRN-13 / CJ-50) — reading a notice does NOT approve or complete a GRN</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Event</th><th>GRN</th><th>Location</th><th>Summary</th><th>State</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${copsNotices.map(n => `
                <tr style="${n.isRead ? 'opacity:0.75;' : ''}">
                  <td><span class="status-badge">${esc(n.eventKind)}</span></td>
                  <td><strong>${esc(n.grnNumber)}</strong></td>
                  <td>${esc(n.locationName)}</td>
                  <td>${esc(n.summary)}</td>
                  <td><span class="status-badge ${n.isRead ? 'completed' : 'warning'}">${n.isRead ? 'Read' : 'Unread'}</span></td>
                  <td>
                    ${!n.isRead ? `<button type="button" class="btn btn-outline btn-sm btn-read-cops" data-id="${esc(n.id)}">Mark Read</button>` : '<span style="font-size:11px;color:#64748B;">Read</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
      ` : ''}
    `;

    container.querySelectorAll('.btn-read-cops').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        BOP.transactions.markCentralOpsNoticeRead(id, { actorUserId: actor.id });
        renderTab();
      });
    });

    container.querySelectorAll('.btn-toggle-read').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-key');
        const isRead = btn.getAttribute('data-read') === '1';
        const resToggle = isRead
          ? BOP.transactions.markAlertUnread(key, { actorRoleId: actor.roleCode, actorUserId: actor.id })
          : BOP.transactions.markAlertRead(key, { actorRoleId: actor.roleCode, actorUserId: actor.id });
        if (!resToggle.ok) return BOP.ui.showToast(resToggle.error, 'error');
        render();
        BOP.ui.showToast(isRead ? 'Marked unread (personal state)' : 'Marked read (source obligation unchanged)', 'info');
      });
    });
  }

  function renderRules(container) {
    const state = BOP.getState();
    const actor = getActiveActor();
    const rules = state.alertRules || [];
    const approval = state.alertRulesApproval;
    const canMaintain = BOP.transactions.assertNotificationPermission(actor.roleCode, 'MAINTAIN_RULES').ok;

    container.innerHTML = `
      <div style="margin-bottom:12px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>Alert catalogue:</strong> Standard alert families. Admins maintain rules; the owner approves organisation rules. Last approved: ${approval ? `${esc(approval.approvedBy)} @ ${esc(String(approval.approvedAt).slice(0, 10))}` : 'Default'}.
      </div>
      <section class="card items-table-card">
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>Family ID</th><th>Label</th><th>Severity</th><th>Description</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${rules.map(r => `
                <tr>
                  <td><strong>${esc(r.id)}</strong></td>
                  <td>${esc(r.label)}</td>
                  <td><span class="status-badge ${r.severity === 'Urgent' ? 'warning' : ''}">${esc(r.severity)}</span></td>
                  <td style="font-size:12px;color:#475569;">${esc(r.description)}</td>
                  <td><span class="status-badge ${r.enabled ? 'completed' : 'cancelled'}">${r.enabled ? 'Enabled' : 'Disabled'}</span></td>
                  <td>
                    <button type="button" class="btn btn-outline btn-sm btn-toggle-rule" data-id="${esc(r.id)}" data-enabled="${r.enabled ? '1' : '0'}" ${canMaintain ? '' : 'disabled'}>
                      ${r.enabled ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      ${copsNotices.length > 0 ? `
      <section class="card items-table-card" style="margin-top:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:15px;font-weight:600;color:#0F172A;">Central Operations GRN Notices (${copsNotices.length})</h3>
          <span style="font-size:12px;color:#64748B;">Informational only (HGRN-13 / CJ-50) — reading a notice does NOT approve or complete a GRN</span>
        </div>
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead>
              <tr><th>Event</th><th>GRN</th><th>Location</th><th>Summary</th><th>State</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${copsNotices.map(n => `
                <tr style="${n.isRead ? 'opacity:0.75;' : ''}">
                  <td><span class="status-badge">${esc(n.eventKind)}</span></td>
                  <td><strong>${esc(n.grnNumber)}</strong></td>
                  <td>${esc(n.locationName)}</td>
                  <td>${esc(n.summary)}</td>
                  <td><span class="status-badge ${n.isRead ? 'completed' : 'warning'}">${n.isRead ? 'Read' : 'Unread'}</span></td>
                  <td>
                    ${!n.isRead ? `<button type="button" class="btn btn-outline btn-sm btn-read-cops" data-id="${esc(n.id)}">Mark Read</button>` : '<span style="font-size:11px;color:#64748B;">Read</span>'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
      ` : ''}
    `;

    container.querySelectorAll('.btn-toggle-rule').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const enabled = btn.getAttribute('data-enabled') === '1';
        const res = BOP.transactions.maintainAlertRule(id, { enabled: !enabled }, { actorRoleId: actor.roleCode });
        if (!res.ok) return BOP.ui.showToast(res.error, 'error');
        render();
        BOP.ui.showToast(`Rule ${id} ${!enabled ? 'enabled' : 'disabled'}`, 'success');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    initSelectors();
    render();

    document.querySelectorAll('.cm15-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        render();
      });
    });

    document.getElementById('btn-cm15-apply').addEventListener('click', () => {
      familyFilter = document.getElementById('cm15-family').value;
      locationFilter = document.getElementById('cm15-location').value;
      readFilter = document.getElementById('cm15-read-filter').value;
      render();
    });

    document.getElementById('btn-cm15-refresh').addEventListener('click', render);

    document.getElementById('btn-cm15-approve-rules').addEventListener('click', () => {
      const actor = getActiveActor();
      const res = BOP.transactions.approveAlertRules({ actorRoleId: actor.roleCode, actorUserId: actor.id });
      if (!res.ok) return BOP.ui.showToast(res.error, 'error');
      render();
      BOP.ui.showToast('Organisation alert rules approved', 'success');
    });
  });
})();
