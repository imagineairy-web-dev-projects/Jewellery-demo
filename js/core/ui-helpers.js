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

  BOP.ui = {
    showToast: showToast,
    sanitizeUserMessage: sanitizeUserMessage,
    formatCurrency: function (v) { return BOP.calculations.formatCurrency(v); },
    injectDemoHeaderControls: injectDemoHeaderControls
  };
})(typeof window !== 'undefined' ? window : globalThis);
