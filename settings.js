(function () {
  'use strict';

  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  let activeTab = 'org-business';
  let activeActorId = 'USR-009';

  function getActiveActor() {
    const state = BOP.getState();
    const users = state.users || [];
    const sessionUid = state.session && state.session.activeUserId;
    const targetId = sessionUid || activeActorId;
    return users.find(u => u.id === targetId) || users.find(u => u.roleCode === 'BR-02') || users[0];
  }

  function initActorSelector() {
    const state = BOP.getState();
    const users = state.users || [];
    const sel = document.getElementById('cm16-actor-select');
    const sessionUid = state.session && state.session.activeUserId;
    const sessionUser = sessionUid ? users.find(u => u.id === sessionUid) : null;
    const admin = users.find(u => u.roleCode === 'BR-02');
    if (sessionUser) {
      activeActorId = sessionUser.id;
    } else if (admin) {
      activeActorId = admin.id;
      if (typeof BOP.setActiveContext === 'function') {
        BOP.setActiveContext({ activeUserId: activeActorId });
      }
    }

    sel.innerHTML = users.map(u => `<option value="${esc(u.id)}" ${u.id === activeActorId ? 'selected' : ''}>${esc(u.name)} (${esc(u.roleCode)})</option>`).join('');
    sel.addEventListener('change', () => {
      activeActorId = sel.value;
      if (typeof BOP.setActiveContext === 'function') {
        BOP.setActiveContext({ activeUserId: activeActorId });
      }
      updateActorHeader();
      render();
    });
    updateActorHeader();
  }

  function updateActorHeader() {
    const actor = getActiveActor();
    if (!actor) return;
    document.getElementById('cm16-user-name').textContent = actor.name;
    document.getElementById('cm16-user-role').textContent = `${actor.roleName || actor.roleCode} (${actor.roleCode})`;
    document.getElementById('cm16-avatar').textContent = actor.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

    const banner = document.getElementById('cm16-role-banner');
    const perm = BOP.transactions.assertAdminPermission(actor.roleCode, 'VIEW');
    if (!perm.ok) {
      banner.style.display = 'block';
      banner.style.background = '#FEF2F2';
      banner.style.color = '#991B1B';
      banner.style.border = '1px solid #FECACA';
      banner.textContent = perm.error;
    } else if (actor.roleCode === 'BR-09' || actor.roleCode === 'BR-03') {
      banner.style.display = 'block';
      banner.style.background = '#EFF6FF';
      banner.style.color = '#1E40AF';
      banner.style.border = '1px solid #BFDBFE';
      banner.textContent = `${actor.roleCode} (${actor.roleName}) has View-only access in CM-16 (CFG-019 / CJ-C3).`;
    } else {
      banner.style.display = 'none';
    }
  }

  function syncTabs() {
    document.querySelectorAll('.cm16-tab').forEach(btn => {
      const isAct = btn.getAttribute('data-tab') === activeTab;
      btn.className = `btn btn-sm cm16-tab ${isAct ? 'btn-primary' : 'btn-outline'}`;
    });
  }

  function canEdit() {
    const actor = getActiveActor();
    return BOP.transactions.assertAdminPermission(actor.roleCode, 'CONFIGURE').ok;
  }

  function render() {
    syncTabs();
    const container = document.getElementById('cm16-main-content');
    const actor = getActiveActor();
    const perm = BOP.transactions.assertAdminPermission(actor.roleCode, 'VIEW');
    if (!perm.ok) {
      container.innerHTML = `<section class="card items-table-card" style="padding:28px;text-align:center;color:#991B1B;"><strong>Access Restricted (CJ-C3):</strong> ${esc(perm.error)}</section>`;
      return;
    }

    if (activeTab === 'org-business') renderOrgBusiness(container);
    else if (activeTab === 'tax-numbering') renderTaxNumbering(container);
    else if (activeTab === 'thresholds-policies') renderThresholdsPolicies(container);
    else if (activeTab === 'schema-hooks') renderSchemaHooks(container);
    else if (activeTab === 'users-roles') renderUsersRoles(container);
    else if (activeTab === 'audit') renderAudit(container);

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderOrgBusiness(container) {
    const state = BOP.getState();
    const cfg = state.config || {};
    const org = state.organisation || {};
    const modes = cfg.paymentModes || BOP.transactions.CM16_ASSUMED_PAYMENT_MODES;
    const editable = canEdit();

    container.innerHTML = `
      <section class="card items-table-card" style="padding:20px;margin-bottom:18px;">
        <h3 style="margin:0 0 12px 0;font-size:15px;font-weight:600;color:#0F172A;">Organisation &amp; Business Settings</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
          <div class="form-group">
            <label>Organisation Name (CM-01 / CM-16)</label>
            <input type="text" id="cfg-org-name" class="form-control" value="${esc(org.name || '')}" ${editable ? '' : 'disabled'}>
          </div>
          <div class="form-group">
            <label>Costing Method Label (CJ-31 Assumed)</label>
            <input type="text" class="form-control" value="${esc(cfg.costingMethod || 'FIFO')} (Assumed Scope A)" readonly>
          </div>
          <div class="form-group">
            <label>Allow Direct GRN without PO (CM-05 Switch)</label>
            <select id="cfg-direct-grn" class="form-control" ${editable ? '' : 'disabled'}>
              <option value="true" ${cfg.allowDirectGrnWithoutPo !== false ? 'selected' : ''}>Enabled (Demo Allowed)</option>
              <option value="false" ${cfg.allowDirectGrnWithoutPo === false ? 'selected' : ''}>Disabled (PO Required)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Low-Stock Demo Threshold (CJ-09 Open)</label>
            <input type="number" id="cfg-low-stock" class="form-control" min="0" value="${esc(cfg.lowStockDefaultThreshold ?? 5)}" ${editable ? '' : 'disabled'}>
          </div>
          <div class="form-group">
            <label>Stock Count Frequency Days (CJ-22 Open — Soft Home)</label>
            <input type="number" id="cfg-count-freq" class="form-control" min="1" value="${esc(cfg.countFrequencyDays ?? 30)}" ${editable ? '' : 'disabled'}>
          </div>
          <div class="form-group">
            <label>Count Variance Tolerance % (CJ-22 Open — Soft Home)</label>
            <input type="number" id="cfg-count-tol" class="form-control" min="0" step="0.5" value="${esc(cfg.countVarianceTolerancePct ?? 2)}" ${editable ? '' : 'disabled'}>
          </div>
        </div>
        <div style="margin-bottom:14px;">
          <label style="display:block;font-size:12px;font-weight:500;color:#475569;margin-bottom:6px;">Allowed Payment Modes (CFG-026 Assumed Set — Old-Gold Forbidden)</label>
          <div style="display:flex;gap:14px;flex-wrap:wrap;">
            ${BOP.transactions.CM16_ASSUMED_PAYMENT_MODES.map(m => `
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;">
                <input type="checkbox" class="cfg-pay-mode" value="${esc(m)}" ${modes.includes(m) ? 'checked' : ''} ${editable ? '' : 'disabled'}> ${esc(m)}
              </label>
            `).join('')}
          </div>
        </div>
        ${editable ? '<button type="button" class="btn btn-primary" id="btn-save-org-biz">Save Organisation &amp; Business Settings</button>' : ''}
      </section>
    `;

    if (editable) {
      document.getElementById('btn-save-org-biz').addEventListener('click', () => {
        const actor = getActiveActor();
        const selectedModes = Array.from(document.querySelectorAll('.cfg-pay-mode:checked')).map(el => el.value);
        const res = BOP.transactions.updateConfiguration('BUSINESS', {
          orgName: document.getElementById('cfg-org-name').value,
          allowDirectGrnWithoutPo: document.getElementById('cfg-direct-grn').value === 'true',
          lowStockDefaultThreshold: Number(document.getElementById('cfg-low-stock').value),
          countFrequencyDays: Number(document.getElementById('cfg-count-freq').value),
          countVarianceTolerancePct: Number(document.getElementById('cfg-count-tol').value),
          paymentModes: selectedModes
        }, { actorRoleId: actor.roleCode, actorName: `${actor.name} (${actor.roleCode})` });
        if (!res.ok) return BOP.ui.showToast(res.error, 'error');
        BOP.ui.showToast('Saved Organisation & Business Settings', 'success');
      });
    }
  }

  function renderTaxNumbering(container) {
    const cfg = BOP.getState().config || {};
    const series = cfg.numberingSeries || {};
    const editable = canEdit();

    container.innerHTML = `
      <section class="card items-table-card" style="padding:20px;margin-bottom:18px;">
        <h3 style="margin:0 0 12px 0;font-size:15px;font-weight:600;color:#0F172A;">Tax Configuration (Imitation Jewellery — CJ-24 Open)</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
          <div class="form-group">
            <label>Default Tax Rate % (Configurable Demo — Never Hardcoded Precious 3%)</label>
            <input type="number" id="cfg-tax-rate" class="form-control" min="0" max="50" step="0.1" value="${esc(cfg.defaultTaxRatePct ?? 3)}" ${editable ? '' : 'disabled'}>
          </div>
          <div class="form-group">
            <label>Tax Label</label>
            <input type="text" id="cfg-tax-label" class="form-control" value="${esc(cfg.taxLabel || '')}" ${editable ? '' : 'disabled'}>
          </div>
        </div>
        <h3 style="margin:18px 0 12px 0;font-size:15px;font-weight:600;color:#0F172A;">Document Numbering Series (CFG-006)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px;">
          ${['PO', 'GRN', 'TRF', 'INV', 'RET', 'PAY', 'EXP'].map(k => `
            <div class="form-group">
              <label>${esc(k)} Prefix</label>
              <input type="text" class="form-control cfg-num-prefix" data-key="${esc(k)}" value="${esc(series[k] || k + '-2026-')}" ${editable ? '' : 'disabled'}>
            </div>
          `).join('')}
        </div>
        ${editable ? '<button type="button" class="btn btn-primary" id="btn-save-tax-num">Save Tax &amp; Numbering</button>' : ''}
      </section>
    `;

    if (editable) {
      document.getElementById('btn-save-tax-num').addEventListener('click', () => {
        const actor = getActiveActor();
        const numSeries = {};
        document.querySelectorAll('.cfg-num-prefix').forEach(el => { numSeries[el.getAttribute('data-key')] = el.value; });
        const res = BOP.transactions.updateConfiguration('TAX_AND_NUMBERING', {
          defaultTaxRatePct: Number(document.getElementById('cfg-tax-rate').value),
          taxLabel: document.getElementById('cfg-tax-label').value,
          numberingSeries: numSeries
        }, { actorRoleId: actor.roleCode, actorName: `${actor.name} (${actor.roleCode})` });
        if (!res.ok) return BOP.ui.showToast(res.error, 'error');
        BOP.ui.showToast('Saved Tax & Numbering Configuration', 'success');
      });
    }
  }

  function renderThresholdsPolicies(container) {
    const cfg = BOP.getState().config || {};
    const retPol = cfg.returnPolicy || {};
    const editable = canEdit();

    container.innerHTML = `
      <div style="margin-bottom:14px;padding:12px 16px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div style="font-size:13px;color:#1E40AF;">
          <strong>Discount-Limit / Discount-Exception Numerics (CFG-009 / PRC-020):</strong> Editable %/₹ limits live exclusively in <strong>CM-11 Pricing &amp; Discounts</strong>. CM-16 holds link-only posture.
        </div>
        <a href="pricing.html" class="btn btn-primary btn-sm">Edit Discount Policy in CM-11</a>
      </div>

      <section class="card items-table-card" style="padding:20px;margin-bottom:18px;">
        <h3 style="margin:0 0 12px 0;font-size:15px;font-weight:600;color:#0F172A;">Non-Discount Approval Threshold Settings (CJ-14 / CJ-20 / CJ-41 Open — Demo Gates)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:16px;">
          <div class="form-group"><label>PO Approval (₹)</label><input type="number" id="cfg-th-po" class="form-control" value="${esc(cfg.poApprovalThreshold ?? 25000)}" ${editable ? '' : 'disabled'}></div>
          <div class="form-group"><label>Stock Adjustment (₹)</label><input type="number" id="cfg-th-adj" class="form-control" value="${esc(cfg.adjustmentApprovalThreshold ?? 5000)}" ${editable ? '' : 'disabled'}></div>
          <div class="form-group"><label>Cash Refund (₹)</label><input type="number" id="cfg-th-ref" class="form-control" value="${esc(cfg.refundApprovalThreshold ?? 5000)}" ${editable ? '' : 'disabled'}></div>
          <div class="form-group"><label>Expense (₹)</label><input type="number" id="cfg-th-exp" class="form-control" value="${esc(cfg.expenseApprovalThreshold ?? 10000)}" ${editable ? '' : 'disabled'}></div>
          <div class="form-group"><label>Supplier Payment (₹)</label><input type="number" id="cfg-th-sp" class="form-control" value="${esc(cfg.supplierPaymentApprovalThreshold ?? 25000)}" ${editable ? '' : 'disabled'}></div>
          <div class="form-group">
            <label>SoD Mode (CJ-42 Open)</label>
            <select id="cfg-sod-mode" class="form-control" ${editable ? '' : 'disabled'}>
              <option value="Standard" ${cfg.sodMode === 'Standard' ? 'selected' : ''}>Standard (Recommended Demo)</option>
              <option value="Strict" ${cfg.sodMode === 'Strict' ? 'selected' : ''}>Strict</option>
              <option value="Relaxed" ${cfg.sodMode === 'Relaxed' ? 'selected' : ''}>Relaxed</option>
            </select>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
          <div class="form-group">
            <label>Controlled Adjustment Reason Codes (CJ-19 Open — comma separated)</label>
            <input type="text" id="cfg-reasons" class="form-control" value="${esc((cfg.adjustmentReasons || []).join(', '))}" ${editable ? '' : 'disabled'}>
          </div>
          <div class="form-group">
            <label>Return Policy Window Days (CJ-28 Open — Assumed Demo)</label>
            <input type="number" id="cfg-ret-days" class="form-control" min="1" value="${esc(retPol.returnWindowDays ?? 14)}" ${editable ? '' : 'disabled'}>
          </div>
        </div>
        ${editable ? '<button type="button" class="btn btn-primary" id="btn-save-thresh">Save Non-Discount Thresholds &amp; Policies</button>' : ''}
      </section>
    `;

    if (editable) {
      document.getElementById('btn-save-thresh').addEventListener('click', () => {
        const actor = getActiveActor();
        const reasons = document.getElementById('cfg-reasons').value.split(',').map(s => s.trim()).filter(Boolean);
        const res = BOP.transactions.updateConfiguration('THRESHOLDS_AND_POLICIES', {
          poApprovalThreshold: Number(document.getElementById('cfg-th-po').value),
          adjustmentApprovalThreshold: Number(document.getElementById('cfg-th-adj').value),
          refundApprovalThreshold: Number(document.getElementById('cfg-th-ref').value),
          expenseApprovalThreshold: Number(document.getElementById('cfg-th-exp').value),
          supplierPaymentApprovalThreshold: Number(document.getElementById('cfg-th-sp').value),
          sodMode: document.getElementById('cfg-sod-mode').value,
          adjustmentReasons: reasons,
          returnPolicy: { returnWindowDays: Number(document.getElementById('cfg-ret-days').value) }
        }, { actorRoleId: actor.roleCode, actorName: `${actor.name} (${actor.roleCode})` });
        if (!res.ok) return BOP.ui.showToast(res.error, 'error');
        BOP.ui.showToast('Saved Thresholds, Reason Codes & Return Policy', 'success');
      });
    }
  }

  function renderSchemaHooks(container) {
    const cfg = BOP.getState().config || {};
    const schema = cfg.attributeSchema || { mandatory: [], optional: [] };
    const bc = cfg.barcodeFormatMetadata || { allowedFields: [], templates: [] };
    const locMod = cfg.locationModelSettings || {};

    container.innerHTML = `
      <section class="card items-table-card" style="padding:20px;">
        <h3 style="margin:0 0 12px 0;font-size:15px;font-weight:600;color:#0F172A;">Schema, Barcode &amp; Location Model Hooks (CFG-012..014)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;">
          <div style="padding:14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
            <strong style="font-size:13.5px;">Product Attribute Schema (CM-02 Values)</strong>
            <div style="font-size:12.5px;color:#475569;margin-top:8px;">Mandatory: ${esc((schema.mandatory || []).join(', '))}</div>
            <div style="font-size:12.5px;color:#475569;margin-top:4px;">Optional (Imitation): ${esc((schema.optional || []).join(', '))}</div>
          </div>
          <div style="padding:14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
            <strong style="font-size:13.5px;">Barcode Format Metadata (CM-06 Prints)</strong>
            <div style="font-size:12.5px;color:#475569;margin-top:8px;">Allowed Fields: ${esc((bc.allowedFields || []).join(', '))}</div>
            <div style="font-size:12.5px;color:#475569;margin-top:4px;">Templates: ${esc((bc.templates || []).join(', '))}</div>
            <div style="font-size:11.5px;color:#64748B;margin-top:4px;">No HUID / hallmark / purity fields (CFG-013)</div>
          </div>
          <div style="padding:14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;">
            <strong style="font-size:13.5px;">Location Model Settings (CM-01 Masters)</strong>
            <div style="font-size:12.5px;color:#475569;margin-top:8px;">Retail Store &amp; Warehouse enabled; unique code required.</div>
            <div style="margin-top:8px;"><a href="locations.html" class="btn btn-outline btn-sm">Manage Stores &amp; Warehouses (CM-01)</a></div>
          </div>
        </div>
      </section>
    `;
  }

  function renderUsersRoles(container) {
    const state = BOP.getState();
    const users = state.users || [];
    const locs = state.locations || [];
    const actor = getActiveActor();
    const editable = canEdit();

    container.innerHTML = `
      <div style="margin-bottom:12px;padding:10px 14px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;font-size:12.5px;color:#92400E;">
        <strong>Simulated Personas (CFG-015 / CFG-016):</strong> Scope A roles are simulated (not production IdP/SSO). Privileged role grants (BR-01/02/03/08/09) require Owner (<strong>BR-01</strong>) approval (SoD-05).
      </div>
      <section class="card items-table-card" style="margin-bottom:18px;">
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>User</th><th>Current Role</th><th>Location Scope</th><th>Assign Role (BR-02 / BR-01)</th></tr></thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td><strong>${esc(u.name)}</strong><div style="font-size:11px;color:#64748B;">${esc(u.id)}</div></td>
                  <td><span class="status-badge">${esc(u.roleCode)} — ${esc(u.roleName)}</span></td>
                  <td>${esc(u.locationId || 'HEAD_OFFICE')}</td>
                  <td style="display:flex;gap:6px;align-items:center;">
                    <select class="form-control cfg-role-sel" data-uid="${esc(u.id)}" style="max-width:140px;padding:4px 6px;font-size:12px;" ${editable ? '' : 'disabled'}>
                      ${['BR-01', 'BR-02', 'BR-03', 'BR-04', 'BR-05', 'BR-06', 'BR-07', 'BR-08', 'BR-09'].map(rc => `<option value="${rc}" ${u.roleCode === rc ? 'selected' : ''}>${rc}</option>`).join('')}
                    </select>
                    <select class="form-control cfg-loc-sel" data-uid="${esc(u.id)}" style="max-width:150px;padding:4px 6px;font-size:12px;" ${editable ? '' : 'disabled'}>
                      <option value="HEAD_OFFICE" ${(!u.locationId || u.locationId === 'HEAD_OFFICE') ? 'selected' : ''}>HEAD_OFFICE</option>
                      ${locs.map(l => `<option value="${esc(l.id)}" ${u.locationId === l.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}
                    </select>
                    <button type="button" class="btn btn-outline btn-sm btn-assign-role" data-uid="${esc(u.id)}" ${editable ? '' : 'disabled'}>Apply</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
      <section class="card items-table-card" style="padding:16px 20px;background:#F8FAFC;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <strong style="font-size:13.5px;">Demo Reset (Prototype Utility Only — CFG-020)</strong>
            <div style="font-size:12px;color:#64748B;">Restores the initial Scope A seed dataset. Not a commercial ERP feature.</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="btn-cm16-demo-reset">Restore Demo Seed</button>
        </div>
      </section>
    `;

    container.querySelectorAll('.btn-assign-role').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-uid');
        const rc = container.querySelector(`.cfg-role-sel[data-uid="${uid}"]`).value;
        const loc = container.querySelector(`.cfg-loc-sel[data-uid="${uid}"]`).value;
        const res = BOP.transactions.assignUserRole(uid, rc, loc, {
          actorRoleId: actor.roleCode,
          approverRoleId: actor.roleCode,
          actorName: `${actor.name} (${actor.roleCode})`
        });
        if (!res.ok) return BOP.ui.showToast(res.error, 'error');
        render();
        BOP.ui.showToast(`Updated role for ${res.data.name} to ${rc}`, 'success');
      });
    });

    document.getElementById('btn-cm16-demo-reset').addEventListener('click', () => {
      if (confirm('Prototype Utility: Restore all demo data to initial seed state?')) {
        BOP.resetDemoData();
        window.location.reload();
      }
    });
  }

  function renderAudit(container) {
    const actor = getActiveActor();
    const res = BOP.transactions.getConfigAuditHistory({ actorRoleId: actor.roleCode });
    if (!res.ok) {
      container.innerHTML = `<section class="card items-table-card" style="padding:24px;color:#991B1B;">${esc(res.error)}</section>`;
      return;
    }
    const logs = res.data;
    container.innerHTML = `
      <div style="margin-bottom:12px;padding:10px 14px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;color:#475569;">
        <strong>Significant Config &amp; Access Audit Viewer (CFG-019 / CJ-C3 §10):</strong> Attributable configuration and role-grant history (not a SIEM platform; retention Open CJ-40).
      </div>
      <section class="card items-table-card">
        <div class="table-scroll-container">
          <table class="items-table inventory-table">
            <thead><tr><th>Audit ID</th><th>When</th><th>Actor</th><th>Section</th><th>Summary</th></tr></thead>
            <tbody>
              ${logs.map(l => `
                <tr>
                  <td><strong>${esc(l.id)}</strong></td>
                  <td>${esc(l.at)}</td>
                  <td>${esc(l.actor)}</td>
                  <td><span class="status-badge">${esc(l.section)}</span></td>
                  <td>${esc(l.summary)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    initActorSelector();
    render();

    document.querySelectorAll('.cm16-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        render();
      });
    });
  });
})();
