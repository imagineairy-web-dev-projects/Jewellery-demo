/**
 * CM-10 Sales Returns (Scenario F)
 */
(function () {
  'use strict';

  let selectedReturnId = null;

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();
    setupListeners();
    renderAll();

    const params = new URLSearchParams(window.location.search);
    const inv = params.get('invoice');
    if (inv) openReturnModal(inv);
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderAll() {
    const state = BOP.getState();
    const returns = state.salesReturns || [];
    const tbody = document.getElementById('ret-table-body');
    tbody.innerHTML = '';

    if (returns.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#64748B;padding:20px;">No sales returns recorded yet.</td></tr>';
      renderDetail(null);
      return;
    }

    if (!selectedReturnId || !returns.find(r => r.id === selectedReturnId)) {
      selectedReturnId = returns[0].id;
    }

    returns.forEach(r => {
      const tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      if (r.id === selectedReturnId) tr.style.backgroundColor = '#f8fafc';
      const st = r.status || 'Completed';
      const badgeCls = st === 'Completed' ? 'completed' : (st === 'Cancelled' ? 'cancelled' : 'draft');
      tr.innerHTML = `
        <td><strong>${esc(r.returnNumber || r.id)}</strong></td>
        <td>${esc(r.invoiceNumber)}</td>
        <td>${esc(r.date || '—')}</td>
        <td>${esc(r.customerName || 'Walk-in Customer')}</td>
        <td>${esc(r.restockStatus || r.condition || '—')}</td>
        <td><strong>${esc(BOP.ui.formatCurrency(r.totalRefundAmount || 0))}</strong></td>
        <td><span class="status-badge ${badgeCls}">${esc(st)}</span></td>
        <td class="text-right"><button type="button" class="btn btn-outline btn-xs">View</button></td>
      `;
      tr.addEventListener('click', () => {
        selectedReturnId = r.id;
        renderAll();
      });
      tbody.appendChild(tr);
    });

    const active = returns.find(r => r.id === selectedReturnId) || null;
    renderDetail(active);
  }

  function renderDetail(ret) {
    const empty = document.getElementById('ret-detail-empty');
    const body = document.getElementById('ret-detail-body');
    const refEl = document.getElementById('ret-detail-ref');
    const badge = document.getElementById('ret-detail-status');

    if (!ret) {
      refEl.textContent = 'Select a Return';
      badge.style.display = 'none';
      empty.style.display = 'block';
      body.style.display = 'none';
      return;
    }

    const st = ret.status || 'Completed';
    empty.style.display = 'none';
    body.style.display = 'block';
    refEl.textContent = ret.returnNumber || ret.id;
    badge.style.display = 'inline-block';
    badge.textContent = st;
    badge.className = `status-badge ${st === 'Completed' ? 'completed' : (st === 'Cancelled' ? 'cancelled' : 'draft')}`;

    document.getElementById('ret-d-inv').textContent = ret.invoiceNumber;
    document.getElementById('ret-d-cust').textContent = ret.customerName || 'Walk-in Customer';
    document.getElementById('ret-d-outcome').textContent = ret.restockStatus || ret.condition || 'Pending';
    document.getElementById('ret-d-refund').textContent = `${BOP.ui.formatCurrency(ret.totalRefundAmount || 0)} (${ret.refundMode || 'Cash'})`;
    document.getElementById('ret-d-reason').textContent = `Reason: ${ret.reason || '—'}`;

    document.getElementById('ret-d-items').innerHTML = (ret.items || []).map(it => `
      <div style="display:flex;justify-content:space-between;padding:7px 9px;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;">
        <div><strong>${esc(it.name || it.sku)}</strong> (${esc(it.sku)})</div>
        <div>Qty: ${esc(it.qty)} · ${esc(BOP.ui.formatCurrency(it.returnAmount || 0))}</div>
      </div>
    `).join('');

    const actions = document.getElementById('ret-d-actions');
    actions.innerHTML = '';
    if (st === 'Draft') {
      const compBtn = document.createElement('button');
      compBtn.className = 'btn btn-primary';
      compBtn.style.flex = '1';
      compBtn.textContent = 'Complete Draft Return';
      compBtn.onclick = () => {
        const res = BOP.transactions.completeSalesReturn(ret.id, {
          reason: ret.reason || 'Customer return',
          condition: ret.condition || 'Hold',
          refundMode: ret.refundMode || 'Cash'
        });
        if (!res.ok) return showToast(res.error, 'error');
        renderAll();
        showToast(`Completed return ${res.data.returnNumber}`);
      };

      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'btn btn-outline';
      cancelBtn.style.flex = '1';
      cancelBtn.textContent = 'Cancel Draft';
      cancelBtn.onclick = () => {
        const res = BOP.transactions.cancelSalesReturnDraft(ret.id);
        if (!res.ok) return showToast(res.error, 'error');
        renderAll();
        showToast(`Cancelled Draft ${ret.returnNumber} (returnable qty freed).`, 'info');
      };
      actions.appendChild(compBtn);
      actions.appendChild(cancelBtn);
    } else if (st === 'Completed') {
      const refLink = document.createElement('a');
      refLink.className = 'btn btn-outline';
      refLink.style.flex = '1';
      refLink.style.textAlign = 'center';
      refLink.href = 'payments.html?tab=refunds';
      refLink.textContent = 'View refund details';
      actions.appendChild(refLink);
    }
  }

  function populateInvoiceSelect(prefillInvoice) {
    const sel = document.getElementById('ret-invoice-select');
    const state = BOP.getState();
    sel.innerHTML = '';
    (state.sales || []).filter(s => s.status === 'Completed').forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.invoiceNumber;
      opt.textContent = `${s.invoiceNumber} — ${s.customerName} (${BOP.ui.formatCurrency(s.grandTotal)})`;
      sel.appendChild(opt);
    });
    if (prefillInvoice) sel.value = prefillInvoice;
    renderReturnableLines();
  }

  function renderReturnableLines() {
    const invNo = document.getElementById('ret-invoice-select').value;
    const box = document.getElementById('ret-lines-container');
    if (!invNo) {
      box.innerHTML = '<div style="font-size:12px;color:#64748B;">No completed invoices found.</div>';
      return;
    }
    const lines = BOP.transactions.getReturnableQuantities(invNo) || [];
    box.innerHTML = lines.map(l => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid #e2e8f0;border-radius:6px;margin-bottom:6px;font-size:12.5px;">
        <div>
          <strong>${esc(l.name)}</strong> (${esc(l.sku)})
          <div style="font-size:11px;color:#64748B;">Sold: ${l.soldQty} · Returned: ${l.completedReturnedQty} · Open Drafts: ${l.openDraftQty} · <strong>Remaining: ${l.remainingReturnableQty}</strong></div>
        </div>
        <input type="number" class="form-control ret-qty-input" data-sku="${esc(l.sku)}" min="0" max="${l.remainingReturnableQty}" value="${l.remainingReturnableQty > 0 ? 1 : 0}" style="max-width:85px;">
      </div>
    `).join('');

    const state = BOP.getState();
    const apprSel = document.getElementById('ret-approver-select');
    const apprBox = document.getElementById('ret-approver-box');
    const activeUid = state.session && state.session.activeUserId;
    apprBox.style.display = 'block';
    apprSel.innerHTML = '<option value="">Not required (unless refund > ₹5,000)</option>';
    (state.users || [])
      .filter(u => ['BR-04', 'BR-03', 'BR-01'].includes(u.roleCode) && u.id !== activeUid)
      .forEach(u => {
        const opt = document.createElement('option');
        opt.value = `${u.id}|${u.roleCode}`;
        opt.textContent = `${u.name} (${u.roleCode})`;
        apprSel.appendChild(opt);
      });
  }

  function gatherReturnItems() {
    const items = [];
    document.querySelectorAll('.ret-qty-input').forEach(inp => {
      const qty = Number(inp.value || 0);
      if (qty > 0) items.push({ sku: inp.dataset.sku, qty });
    });
    return items;
  }

  function openReturnModal(prefillInvoice) {
    document.getElementById('ret-form-error').style.display = 'none';
    document.getElementById('ret-reason').value = '';
    populateInvoiceSelect(prefillInvoice);
    document.getElementById('return-modal').classList.add('open');
  }

  function setupListeners() {
    document.getElementById('btn-new-return').addEventListener('click', () => openReturnModal(null));
    document.getElementById('btn-close-ret-modal').addEventListener('click', () => document.getElementById('return-modal').classList.remove('open'));
    document.getElementById('ret-invoice-select').addEventListener('change', renderReturnableLines);
    document.getElementById('ret-refund-mode').addEventListener('change', populateReturnMasterSelect);

    function populateReturnMasterSelect() {
      const sel = document.getElementById('ret-refund-master');
      if (!sel || !BOP.transactions.getBankCashAccounts) return;
      const mode = document.getElementById('ret-refund-mode').value || 'Cash';
      const kind = BOP.transactions.modeToMasterKind ? BOP.transactions.modeToMasterKind(mode) : 'cash';
      const masters = BOP.transactions.getBankCashAccounts({ status: 'Active' }).filter(m => kind === 'any' || m.kind === kind);
      sel.innerHTML = masters.length
        ? masters.map(m => `<option value="${esc(m.id)}" ${m.isDefault ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)}</option>`).join('')
        : '<option value="">-- No Active Master --</option>';
    }
    populateReturnMasterSelect();

    document.getElementById('btn-save-ret-draft').addEventListener('click', () => {
      const errBox = document.getElementById('ret-form-error');
      errBox.style.display = 'none';
      const items = gatherReturnItems();
      const res = BOP.transactions.initiateSalesReturn({
        invoiceNumber: document.getElementById('ret-invoice-select').value,
        items,
        reason: document.getElementById('ret-reason').value.trim(),
        condition: document.getElementById('ret-outcome').value,
        refundMode: document.getElementById('ret-refund-mode').value,
        refundBankCashAccountId: document.getElementById('ret-refund-master') ? document.getElementById('ret-refund-master').value : ''
      });
      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.style.display = 'block';
        return;
      }
      document.getElementById('return-modal').classList.remove('open');
      selectedReturnId = res.data.id;
      renderAll();
      showToast(`Saved Draft Return ${res.data.returnNumber} (returnable qty allocated).`);
    });

    document.getElementById('return-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = document.getElementById('ret-form-error');
      errBox.style.display = 'none';
      const items = gatherReturnItems();
      const apprVal = document.getElementById('ret-approver-select').value;
      const [approverUserId, approverRoleId] = apprVal ? apprVal.split('|') : [undefined, undefined];

      const res = BOP.transactions.processSalesReturn({
        invoiceNumber: document.getElementById('ret-invoice-select').value,
        items,
        reason: document.getElementById('ret-reason').value.trim(),
        condition: document.getElementById('ret-outcome').value,
        refundMode: document.getElementById('ret-refund-mode').value,
        refundBankCashAccountId: document.getElementById('ret-refund-master') ? document.getElementById('ret-refund-master').value : '',
        strictMasterRequired: true,
        approverUserId,
        approverRoleId
      });
      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.style.display = 'block';
        return;
      }
      document.getElementById('return-modal').classList.remove('open');
      selectedReturnId = res.data.id;
      renderAll();
      showToast(`Completed Return ${res.data.returnNumber} (${res.data.restockStatus}).`);
    });
  }
})();
