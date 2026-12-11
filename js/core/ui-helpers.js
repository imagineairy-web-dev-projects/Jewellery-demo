/**
 * BOP Shared UI Helpers (Calcutta Jewellers Prototype)
 * Injects the Demo Environment indicator and Reset Demo Data control into the header.
 */
(function (root) {
  'use strict';

  const BOP = (root.BOP = root.BOP || {});

  function sanitizeUserMessage(message) {
    var raw = String(message == null ? '' : message);
    if (!raw) return raw;
    // Keep codes in console for developers; show plain language to users.
    if (typeof console !== 'undefined' && /(?:CM|CJ|SoD|BR|SR|SRV|INVV|OPSV|CFG|PL|PRC|M15)-\w+/i.test(raw)) {
      console.info('[BOP]', raw);
    }
    var cleaned = raw
      .replace(/\s*\((?:CM|CJ|SoD|BR|SR|SRV|INVV|OPSV|CFG|PL|PRC|CJ-C\d)[^)]*\)/gi, '')
      .replace(/\b(?:CM|CJ|SoD|BR|SR|SRV|INVV|OPSV|CFG|PL|PRC)-\d+[A-Za-z0-9-]*/gi, '')
      .replace(/\bCJ-C\d+\b/gi, '')
      .replace(/\bScenario [A-G]\b/gi, '')
      .replace(/\bScope [AB]\b/gi, '')
      .replace(/\bSSoT\b/gi, '')
      .replace(/\bM15\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([.,;:])/g, '$1')
      .trim();
    return cleaned || 'Something went wrong. Please try again.';
  }

  function showToast(message, type) {
    const t = type || 'success';
    const container = document.getElementById('toast-container');
    if (!container) return;

    const safeMessage = sanitizeUserMessage(message);
    const toast = document.createElement('div');
    toast.className = 'toast ' + t;
    const iconName = t === 'error' ? 'alert-circle' : (t === 'info' ? 'info' : 'check-circle-2');
    const iconClass = t === 'error' ? 'toast-error-icon' : (t === 'info' ? 'toast-info-icon' : 'toast-success-icon');

    toast.innerHTML =
      '<i data-lucide="' + iconName + '" class="' + iconClass + '"></i>' +
      '<span></span>';
    toast.querySelector('span').textContent = safeMessage;

    container.appendChild(toast);
    if (typeof root.lucide !== 'undefined') {
      root.lucide.createIcons();
    }

    setTimeout(function () {
      toast.remove();
    }, 3200);
  }

  function injectDemoHeaderControls() {
    if (typeof document === 'undefined') return;
    const headerRight = document.querySelector('.header .header-right') ||
      document.querySelector('.top-header .header-right') ||
      document.querySelector('.pos-header-right');
    if (!headerRight || document.getElementById('bop-demo-controls')) return;

    const wrap = document.createElement('div');
    wrap.id = 'bop-demo-controls';
    wrap.style.cssText = 'display:inline-flex;align-items:center;gap:8px;margin-right:8px;';

    const badge = document.createElement('span');
    badge.textContent = 'DEMO';
    badge.title = 'Demo environment — changes stay in this browser only';
    badge.style.cssText =
      'background:#FEF3C7;color:#92400E;border:1px solid #F59E0B;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;letter-spacing:0.04em;';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.id = 'bop-reset-demo-btn';
    resetBtn.className = 'btn btn-secondary';
    resetBtn.style.cssText = 'padding:5px 10px;font-size:12px;display:inline-flex;align-items:center;gap:5px;';
    resetBtn.innerHTML = '<i data-lucide="rotate-ccw" style="width:13px;height:13px;"></i><span>Reset Demo</span>';
    resetBtn.addEventListener('click', function () {
      if (confirm('Reset all demo data (stock, receipts, sales, transfers, expenses) back to the starting sample?')) {
        BOP.resetDemoData();
        showToast('Demo restored to the starting sample.', 'info');
        setTimeout(function () {
          root.location.reload();
        }, 450);
      }
    });

    const bellLink = document.createElement('a');
    bellLink.href = 'notifications.html';
    bellLink.title = 'Notifications';
    bellLink.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:999px;background:#F1F5F9;color:#334155;font-size:12px;font-weight:600;text-decoration:none;border:1px solid #E2E8F0;';
    let unreadCount = 0;
    if (BOP.transactions && typeof BOP.transactions.getAlertSummaryForCm14 === 'function') {
      const sum = BOP.transactions.getAlertSummaryForCm14({});
      if (sum.ok) unreadCount = sum.data.unreadCount;
    }
    bellLink.innerHTML = '<i data-lucide="bell" style="width:13px;height:13px;"></i><span>' + unreadCount + '</span>';

    wrap.appendChild(bellLink);
    wrap.appendChild(badge);
    wrap.appendChild(resetBtn);
    headerRight.insertBefore(wrap, headerRight.firstChild);

    if (typeof root.lucide !== 'undefined') {
      root.lucide.createIcons();
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      BOP.init();
      injectDemoHeaderControls();
    });
  }

  function escapeHtml(val) {
    return String(val === undefined || val === null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatFieldGrid(fields) {
    const valid = fields.filter(function (f) { return f && f.value !== undefined && f.value !== null && f.value !== ''; });
    if (valid.length === 0) return '';
    return (
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px;">' +
      valid.map(function (f) {
        return (
          '<div>' +
          '<div style="font-size:11px;color:#64748B;text-transform:uppercase;letter-spacing:0.03em;">' + escapeHtml(f.label) + '</div>' +
          '<div style="font-size:13px;font-weight:600;color:#0F172A;margin-top:2px;">' + escapeHtml(f.value) + '</div>' +
          '</div>'
        );
      }).join('') +
      '</div>'
    );
  }

  function buildSourceTransactionSection(state, m, locMap) {
    const ref = m.reference;
    const type = String(m.type || '');

    const trf = (state.stockTransfers || []).find(function (t) { return t.transferNumber === ref || t.id === ref; });
    if (trf || type.indexOf('TRANSFER_') === 0) {
      if (!trf) {
        return { title: 'Transfer Details', html: '<div style="font-size:12.5px;color:#64748B;">Transfer record for reference <strong>' + escapeHtml(ref) + '</strong> not found in state.</div>' };
      }
      const line = (trf.items || []).find(function (it) { return it.sku === m.sku; });
      const dispatchedQty = line ? Number(line.qty || 0) : null;
      const receivedQty = line ? Number(line.receivedQty || 0) : null;
      const closedQty = line ? Number(line.shortfallClosedQty || 0) : null;
      const outstandingQty = line ? Math.max(0, dispatchedQty - receivedQty - closedQty) : null;
      return {
        title: 'Transfer Details',
        html: formatFieldGrid([
          { label: 'Transfer Ref', value: trf.transferNumber || trf.id },
          { label: 'Status', value: trf.status },
          { label: 'Transfer Date', value: trf.date },
          { label: 'Source', value: trf.fromLocationName || locMap[trf.fromLocationId] || trf.fromLocationId },
          { label: 'Destination', value: trf.toLocationName || locMap[trf.toLocationId] || trf.toLocationId },
          { label: 'Dispatched (' + m.sku + ')', value: dispatchedQty !== null ? dispatchedQty + ' pcs' : null },
          { label: 'Received (' + m.sku + ')', value: receivedQty !== null ? receivedQty + ' pcs' : null },
          { label: 'Shortfall Closed (' + m.sku + ')', value: closedQty > 0 ? closedQty + ' pcs' : null },
          { label: 'Outstanding (' + m.sku + ')', value: outstandingQty !== null ? outstandingQty + ' pcs' : null },
          { label: 'Created By', value: trf.createdBy },
          { label: 'Dispatched At', value: trf.dispatchedAt },
          { label: 'Dispatched By', value: trf.dispatchedBy },
          { label: 'Received At', value: trf.receivedAt },
          { label: 'Received By', value: trf.receivedBy },
          { label: 'Cancelled At', value: trf.cancelledAt },
          { label: 'Notes', value: trf.notes }
        ])
      };
    }

    const grn = (state.grns || []).find(function (g) { return g.grnNumber === ref || g.id === ref; });
    if (grn || type.indexOf('GRN_') === 0) {
      if (!grn) {
        return { title: 'GRN Details', html: '<div style="font-size:12.5px;color:#64748B;">GRN record for reference <strong>' + escapeHtml(ref) + '</strong> not found in state.</div>' };
      }
      const line = (grn.items || []).find(function (it) { return it.sku === m.sku; });
      return {
        title: 'GRN Details',
        html: formatFieldGrid([
          { label: 'GRN Ref', value: grn.grnNumber || grn.id },
          { label: 'Status', value: grn.status },
          { label: 'GRN Date', value: grn.date },
          { label: 'Supplier', value: grn.supplierName || grn.supplierId },
          { label: 'Receiving Location', value: grn.locationName || locMap[grn.locationId] || grn.locationId },
          { label: 'Linked PO', value: grn.poNumber },
          { label: 'Line Qty (' + m.sku + ')', value: line && line.qty !== undefined ? line.qty + ' pcs' : null },
          { label: 'Accepted Qty', value: line && line.qtyAccepted !== undefined ? line.qtyAccepted + ' pcs' : null },
          { label: 'Damaged Qty', value: line && line.qtyDamaged !== undefined && line.qtyDamaged > 0 ? line.qtyDamaged + ' pcs' : null },
          { label: 'Held Qty', value: line && line.qtyHeld !== undefined && line.qtyHeld > 0 ? line.qtyHeld + ' pcs' : null },
          { label: 'Completed At', value: grn.completedAt },
          { label: 'Created By', value: grn.createdBy },
          { label: 'Received By', value: grn.receivedBy }
        ])
      };
    }

    const sale = (state.sales || []).find(function (s) { return s.invoiceNumber === ref || s.id === ref; });
    if (sale || type === 'SALE') {
      if (!sale) {
        return { title: 'Sale Details', html: '<div style="font-size:12.5px;color:#64748B;">Sale record for reference <strong>' + escapeHtml(ref) + '</strong> not found in state.</div>' };
      }
      const line = (sale.items || []).find(function (it) { return it.sku === m.sku; });
      return {
        title: 'Sale Details',
        html: formatFieldGrid([
          { label: 'Invoice Ref', value: sale.invoiceNumber || sale.id },
          { label: 'Status', value: sale.status },
          { label: 'Sale Date', value: sale.date },
          { label: 'Location', value: sale.locationName || locMap[sale.locationId] || sale.locationId },
          { label: 'Customer', value: sale.customerName },
          { label: 'Salesperson', value: sale.salesperson },
          { label: 'Sold Qty (' + m.sku + ')', value: line && line.qty !== undefined ? line.qty + ' pcs' : null },
          { label: 'Unit Price', value: line && line.unitPrice !== undefined ? BOP.calculations.formatCurrency(line.unitPrice) : null },
          { label: 'Line Total', value: line && line.lineTotal !== undefined ? BOP.calculations.formatCurrency(line.lineTotal) : null },
          { label: 'Created At', value: sale.createdAt }
        ])
      };
    }

    const ret = (state.salesReturns || []).find(function (r) { return r.returnNumber === ref || r.id === ref; });
    if (ret || type === 'SALES_RETURN') {
      if (!ret) {
        return { title: 'Sales Return Details', html: '<div style="font-size:12.5px;color:#64748B;">Return record for reference <strong>' + escapeHtml(ref) + '</strong> not found in state.</div>' };
      }
      const line = (ret.items || []).find(function (it) { return it.sku === m.sku; });
      return {
        title: 'Sales Return Details',
        html: formatFieldGrid([
          { label: 'Return Ref', value: ret.returnNumber || ret.id },
          { label: 'Original Invoice', value: ret.invoiceNumber },
          { label: 'Status', value: ret.status },
          { label: 'Return Date', value: ret.date },
          { label: 'Location', value: ret.locationName || locMap[ret.locationId] || ret.locationId },
          { label: 'Customer', value: ret.customerName },
          { label: 'Restock Condition', value: ret.restockStatus || ret.condition },
          { label: 'Returned Qty (' + m.sku + ')', value: line && line.qty !== undefined ? line.qty + ' pcs' : null },
          { label: 'Refund Amount', value: ret.totalRefundAmount !== undefined ? BOP.calculations.formatCurrency(ret.totalRefundAmount) : null },
          { label: 'Reason', value: ret.reason },
          { label: 'Completed At', value: ret.completedAt },
          { label: 'Created By', value: ret.createdBy }
        ])
      };
    }

    const adj = (state.stockAdjustments || []).find(function (a) { return a.adjustmentNumber === ref || a.id === ref; });
    if (adj || type === 'ADJUSTMENT') {
      if (!adj) {
        return { title: 'Adjustment Details', html: '<div style="font-size:12.5px;color:#64748B;">Adjustment record for reference <strong>' + escapeHtml(ref) + '</strong> not found in state.</div>' };
      }
      return {
        title: 'Stock Adjustment Details',
        html: formatFieldGrid([
          { label: 'Adjustment Ref', value: adj.adjustmentNumber || adj.id },
          { label: 'Status', value: adj.status },
          { label: 'Date', value: adj.date },
          { label: 'Location', value: adj.locationName || locMap[adj.locationId] || adj.locationId },
          { label: 'Reason', value: adj.reason },
          { label: 'Stock Bucket', value: adj.bucket },
          { label: 'Delta Qty', value: adj.deltaQty > 0 ? '+' + adj.deltaQty : String(adj.deltaQty) },
          { label: 'Created By', value: adj.createdBy },
          { label: 'Approved By', value: adj.approvedBy },
          { label: 'Posted At', value: adj.postedAt }
        ])
      };
    }

    const cnt = (state.stockCounts || []).find(function (c) { return c.countNumber === ref || c.id === ref; });
    if (cnt || type === 'COUNT_VARIANCE') {
      if (!cnt) {
        return { title: 'Stock Count Details', html: '<div style="font-size:12.5px;color:#64748B;">Stock count record for reference <strong>' + escapeHtml(ref) + '</strong> not found in state.</div>' };
      }
      const line = (cnt.items || []).find(function (it) { return it.sku === m.sku; });
      return {
        title: 'Stock Count Details',
        html: formatFieldGrid([
          { label: 'Count Ref', value: cnt.countNumber || cnt.id },
          { label: 'Status', value: cnt.status },
          { label: 'Date', value: cnt.date },
          { label: 'Location', value: cnt.locationName || locMap[cnt.locationId] || cnt.locationId },
          { label: 'Baseline Qty', value: line && line.baselineQty !== undefined ? line.baselineQty + ' pcs' : null },
          { label: 'Counted Qty', value: line && line.countedQty !== undefined ? line.countedQty + ' pcs' : null },
          { label: 'Variance', value: line && line.variance !== undefined ? (line.variance > 0 ? '+' : '') + line.variance : null },
          { label: 'Created By', value: cnt.createdBy },
          { label: 'Approved By', value: cnt.approvedBy },
          { label: 'Completed At', value: cnt.completedAt }
        ])
      };
    }

    const dmg = (state.damagedDispositions || []).find(function (d) { return d.id === ref; });
    if (dmg || type.indexOf('DAMAGE_') === 0) {
      if (!dmg) {
        return { title: 'Damaged Stock Details', html: '<div style="font-size:12.5px;color:#64748B;">Damaged disposition record for reference <strong>' + escapeHtml(ref) + '</strong> not found in state.</div>' };
      }
      return {
        title: 'Damaged Stock Details',
        html: formatFieldGrid([
          { label: 'Disposition Ref', value: dmg.id },
          { label: 'Date', value: dmg.date },
          { label: 'Location', value: dmg.locationName || locMap[dmg.locationId] || dmg.locationId },
          { label: 'Condition / Disposition', value: dmg.disposition },
          { label: 'Quantity', value: dmg.qty + ' pcs' },
          { label: 'Reason', value: dmg.reason || '—' },
          { label: 'Created By', value: dmg.createdBy }
        ])
      };
    }

    const hold = (state.heldSales || []).find(function (h) { return h.id === ref; });
    if (hold || type === 'RESERVE' || type === 'RELEASE') {
      if (!hold) {
        return { title: 'Reservation Details', html: '<div style="font-size:12.5px;color:#64748B;">Held sale record for reference <strong>' + escapeHtml(ref) + '</strong> not found in state.</div>' };
      }
      return {
        title: 'Reservation / Hold Details',
        html: formatFieldGrid([
          { label: 'Hold Ref', value: hold.id },
          { label: 'Status', value: hold.status },
          { label: 'Date', value: hold.date },
          { label: 'Location', value: hold.locationName || locMap[hold.locationId] || hold.locationId },
          { label: 'Customer', value: hold.customerName },
          { label: 'Consumed Invoice', value: hold.consumedInvoiceNumber },
          { label: 'Created By', value: hold.createdBy }
        ])
      };
    }

    return {
      title: 'Transaction Details',
      html: '<div style="font-size:12.5px;color:#64748B;">No linked source document found for reference <strong>' + escapeHtml(ref) + '</strong>.</div>'
    };
  }

  function ensureMovementDetailModal() {
    if (typeof document === 'undefined') return null;
    let modal = document.getElementById('movement-detail-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'movement-detail-modal';
    modal.className = 'modal-overlay';
    modal.innerHTML =
      '<div class="card" style="width:100%;max-width:680px;padding:24px;margin:16px;max-height:90vh;overflow-y:auto;">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px;">' +
          '<div>' +
            '<h3 style="margin:0;font-size:16px;font-weight:700;" id="mov-detail-title">Movement Details</h3>' +
            '<p id="mov-detail-subtitle" style="margin:3px 0 0;font-size:12.5px;color:#64748B;"></p>' +
          '</div>' +
          '<button type="button" id="mov-detail-close" style="background:none;border:none;font-size:20px;cursor:pointer;line-height:1;">&times;</button>' +
        '</div>' +
        '<div id="mov-detail-body" style="display:flex;flex-direction:column;gap:16px;"></div>' +
        '<div style="display:flex;justify-content:flex-end;margin-top:18px;">' +
          '<button type="button" class="btn btn-outline" id="mov-detail-close-btn">Close</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    modal.querySelector('#mov-detail-close').addEventListener('click', function () { modal.classList.remove('open'); });
    modal.querySelector('#mov-detail-close-btn').addEventListener('click', function () { modal.classList.remove('open'); });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) modal.classList.remove('open');
    });
    return modal;
  }

  function openMovementDetailModal(movementId) {
    const state = BOP.getState();
    const m = (state.stockMovements || []).find(function (x) { return x.id === movementId; });
    if (!m) return;
    const modal = ensureMovementDetailModal();
    if (!modal) return;

    const locMap = {};
    (state.locations || []).forEach(function (l) { locMap[l.id] = l.name; });

    modal.querySelector('#mov-detail-title').textContent = 'Movement Details — ' + m.type;
    modal.querySelector('#mov-detail-subtitle').textContent = m.id + ' • Ref: ' + m.reference + ' • ' + m.date;

    const movSummaryHtml = formatFieldGrid([
      { label: 'Movement ID', value: m.id },
      { label: 'Event Type', value: m.type },
      { label: 'Reference', value: m.reference },
      { label: 'Date', value: m.date },
      { label: 'SKU', value: m.sku },
      { label: 'Location', value: locMap[m.locationId] || m.locationId },
      { label: 'Stock Bucket', value: m.bucket },
      { label: 'Qty Change', value: (m.qtyChange > 0 ? '+' : '') + m.qtyChange },
      { label: 'Note', value: m.note || '—' }
    ]);

    const txSection = buildSourceTransactionSection(state, m, locMap);
    const relatedMovs = (state.stockMovements || []).filter(function (x) { return x.reference === m.reference; });
    const relatedHtml = relatedMovs.length === 0
      ? '<div style="font-size:12.5px;color:#64748B;">No related movements found.</div>'
      : (
        '<div class="table-scroll-container">' +
          '<table class="items-table" style="font-size:12px;">' +
            '<thead><tr><th>Date</th><th>Event</th><th>SKU</th><th class="text-left">Location</th><th>Bucket</th><th class="text-right">Qty</th></tr></thead>' +
            '<tbody>' +
              relatedMovs.map(function (rm) {
                const isCurrent = rm.id === m.id;
                const qtyColor = rm.qtyChange > 0 ? '#065F46' : '#991B1B';
                return (
                  '<tr style="' + (isCurrent ? 'background:#FEF3C7;' : '') + '">' +
                    '<td>' + escapeHtml(rm.date) + '</td>' +
                    '<td>' + escapeHtml(rm.type) + (isCurrent ? ' <small style="color:#92400E;">(Selected)</small>' : '') + '</td>' +
                    '<td><span class="item-code">' + escapeHtml(rm.sku) + '</span></td>' +
                    '<td class="text-left">' + escapeHtml(locMap[rm.locationId] || rm.locationId) + '</td>' +
                    '<td>' + escapeHtml(rm.bucket) + '</td>' +
                    '<td class="text-right font-semibold" style="color:' + qtyColor + ';">' + (rm.qtyChange > 0 ? '+' : '') + rm.qtyChange + '</td>' +
                  '</tr>'
                );
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>'
      );

    modal.querySelector('#mov-detail-body').innerHTML =
      '<div><h4 style="margin:0 0 8px;font-size:13px;font-weight:700;color:#334155;">Movement Record</h4>' + movSummaryHtml + '</div>' +
      '<div><h4 style="margin:0 0 8px;font-size:13px;font-weight:700;color:#334155;">' + escapeHtml(txSection.title) + '</h4>' + txSection.html + '</div>' +
      '<div><h4 style="margin:0 0 8px;font-size:13px;font-weight:700;color:#334155;">Connected Events (' + escapeHtml(m.reference) + ')</h4>' + relatedHtml + '</div>';

    modal.classList.add('open');
  }

  BOP.ui = {
    showToast: showToast,
    sanitizeUserMessage: sanitizeUserMessage,
    formatCurrency: function (v) { return BOP.calculations.formatCurrency(v); },
    injectDemoHeaderControls: injectDemoHeaderControls,
    openMovementDetailModal: openMovementDetailModal
  };
})(typeof window !== 'undefined' ? window : globalThis);
