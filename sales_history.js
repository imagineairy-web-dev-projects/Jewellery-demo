/**
 * CM-10 Sales Register, Invoice Details & Estimates/Holds Viewer
 */
(function () {
  'use strict';

  let activeTab = 'SALES';
  let searchQuery = '';
  let selectedId = null;

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();
    setupListeners();
    renderAll();
  });

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function updateKPIs() {
    const state = BOP.getState();
    const completed = (state.sales || []).filter(s => s.status === 'Completed');
    const netTotal = completed.reduce((sum, s) => sum + Number(s.netSales || 0), 0);
    const activeHolds = (state.heldSales || []).filter(h => h.status === 'Held').length;
    const savedEsts = (state.estimates || []).filter(e => e.status === 'Saved').length;

    const setKpi = (id, val) => {
      const el = document.querySelector(`#${id} .kpi-value`);
      if (el) el.textContent = String(val);
    };
    setKpi('kpi-total-invoices', completed.length);
    setKpi('kpi-gross-revenue', BOP.ui.formatCurrency(netTotal));
    setKpi('kpi-held-count', activeHolds);
    setKpi('kpi-est-count', savedEsts);
  }

  function getRows() {
    const state = BOP.getState();
    const q = searchQuery.trim().toLowerCase();
    let list = [];
    if (activeTab === 'SALES') {
      list = (state.sales || []).map(s => ({ ...s, ref: s.invoiceNumber || s.id, kind: 'SALE' }));
    } else if (activeTab === 'HOLDS') {
      list = (state.heldSales || []).map(h => ({ ...h, ref: h.holdNumber || h.id, kind: 'HOLD' }));
    } else {
      list = (state.estimates || []).map(e => ({ ...e, ref: e.estimateNumber || e.id, kind: 'EST' }));
    }
    return list.filter(item => {
      if (!q) return true;
      const itemSkus = (item.items || []).map(it => `${it.sku} ${it.name}`).join(' ');
      const hay = `${item.ref} ${item.customerName || ''} ${item.locationName || ''} ${itemSkus}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderAll() {
    updateKPIs();
    const rows = getRows();
    const tbody = document.getElementById('sh-table-body');
    tbody.innerHTML = '';

    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#64748B;padding:20px;">No documents found.</td></tr>';
      renderDetail(null);
      return;
    }

    if (!selectedId || !rows.find(r => r.id === selectedId)) {
      selectedId = rows[0].id;
    }

    rows.forEach(r => {
      const tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      if (r.id === selectedId) tr.style.backgroundColor = '#f8fafc';
      const badgeCls = r.status === 'Completed' ? 'completed' : (r.status === 'Held' ? 'pending' : 'draft');
      tr.innerHTML = `
        <td><strong>${esc(r.ref)}</strong></td>
        <td>${esc(r.date || '—')}</td>
        <td>${esc(r.locationName || r.locationId)}</td>
        <td>${esc(r.customerName || 'Walk-in Customer')}</td>
        <td><strong>${esc(BOP.ui.formatCurrency(r.grandTotal || 0))}</strong></td>
        <td><span class="status-badge ${badgeCls}">${esc(r.status)}</span></td>
        <td class="text-right"><button type="button" class="btn btn-outline btn-xs">View</button></td>
      `;
      tr.addEventListener('click', () => {
        selectedId = r.id;
        renderAll();
      });
      tbody.appendChild(tr);
    });

    const active = rows.find(r => r.id === selectedId) || null;
    renderDetail(active);
  }

  function renderDetail(doc) {
    const empty = document.getElementById('sh-detail-empty');
    const body = document.getElementById('sh-detail-body');
    const refEl = document.getElementById('sh-detail-ref');
    const badge = document.getElementById('sh-detail-status');

    if (!doc) {
      refEl.textContent = 'Select a Document';
      badge.style.display = 'none';
      empty.style.display = 'block';
      body.style.display = 'none';
      return;
    }

    empty.style.display = 'none';
    body.style.display = 'block';
    refEl.textContent = doc.ref;
    badge.style.display = 'inline-block';
    badge.textContent = doc.status;
    badge.className = `status-badge ${doc.status === 'Completed' ? 'completed' : 'draft'}`;

    document.getElementById('sh-d-date').textContent = doc.date || '—';
    document.getElementById('sh-d-store').textContent = doc.locationName || doc.locationId;
    document.getElementById('sh-d-customer').textContent = doc.customerName || 'Walk-in Customer';
    document.getElementById('sh-d-total').textContent = BOP.ui.formatCurrency(doc.grandTotal || 0);

    const finEl = document.getElementById('sh-d-finance');
    if (doc.kind === 'SALE') {
      const paid = BOP.ui.formatCurrency(doc.amountPaid || 0);
      const due = BOP.ui.formatCurrency(doc.balanceDue || 0);
      finEl.innerHTML = `Discount: ${BOP.ui.formatCurrency(doc.discountAmount || 0)} · Tax: ${BOP.ui.formatCurrency(doc.taxAmount || 0)} · Paid: <strong>${paid}</strong>` +
        (Number(doc.balanceDue || 0) > 0 ? ` · <span style="color:#dc2626;">Outstanding: ${due}</span>` : '');
    } else {
      finEl.textContent = doc.kind === 'HOLD' ? 'Stock reserved in CM-07 (Available → Reserved).' : 'Saved estimate (no stock impact).';
    }

    const itemsBox = document.getElementById('sh-d-items');
    itemsBox.innerHTML = (doc.items || []).map(it => `
      <div style="display:flex;justify-content:space-between;padding:7px 9px;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;">
        <div><strong>${esc(it.name || it.sku)}</strong> <span style="color:#64748B;">(${esc(it.sku)})</span></div>
        <div>${esc(it.qty)} × ${esc(BOP.ui.formatCurrency(it.unitPrice || 0))}</div>
      </div>
    `).join('');

    const retBtn = document.getElementById('sh-btn-return');
    if (doc.kind === 'SALE' && doc.status === 'Completed') {
      retBtn.style.display = 'inline-block';
      retBtn.href = `returns.html?invoice=${encodeURIComponent(doc.invoiceNumber)}`;
    } else {
      retBtn.style.display = 'none';
    }

    document.getElementById('sh-btn-print').onclick = () => window.print();
  }

  function setupListeners() {
    document.getElementById('sh-search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderAll();
    });
    document.querySelectorAll('[data-doc-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-doc-tab]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.getAttribute('data-doc-tab');
        selectedId = null;
        renderAll();
      });
    });
  }
})();
