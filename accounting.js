document.addEventListener('DOMContentLoaded', () => {
  if (!window.BOP || !window.BOP.accounting) return;

  BOP.init();

  const TAB_TITLES = {
    overview: 'IAS Overview & Queue',
    journals: 'Vouchers & Journals',
    statements: 'TB, P&L & Balance Sheet',
    ledgers: 'GL, Cash & Bank Books',
    reconciliation: 'Ops vs IAS Reconciliation',
    coa: 'Chart of Accounts',
    periods: 'Periods & OB Cutover',
    export: 'Export (Simulate)'
  };

  let activeTab = new URLSearchParams(window.location.search).get('tab') || 'overview';
  if (!TAB_TITLES[activeTab]) activeTab = 'overview';

  let selectedLedgerAccount = '1000';
  let selectedMasterFilter = 'ALL';
  let selectedPartyType = 'Customer';

  function getMastersForAccount(accountCode, activeOnly) {
    if (!BOP.transactions || !BOP.transactions.getBankCashAccounts) return [];
    const kind = accountCode === '1000' ? 'cash' : (accountCode === '1010' ? 'bank' : null);
    if (!kind) return [];
    return BOP.transactions.getBankCashAccounts({
      kind: kind,
      status: activeOnly ? 'Active' : undefined
    });
  }

  function toast(msg, type) {
    if (BOP.ui && typeof BOP.ui.showToast === 'function') {
      BOP.ui.showToast(msg, type || 'info');
    } else {
      console.log('[IAS]', type || 'info', msg);
    }
  }

  function fmt(n) {
    return BOP.calculations ? BOP.calculations.formatCurrency(n || 0) : ('₹' + Number(n || 0).toFixed(2));
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initActorSwitcher() {
    const sel = document.getElementById('ias-actor-select');
    if (!sel) return;
    const state = BOP.getState();
    const users = state.users || [];
    sel.innerHTML = users.map(u =>
      `<option value="${esc(u.id)}">${esc(u.name)} (${esc(u.roleCode)})</option>`
    ).join('');
    if (state.session && state.session.activeUserId) {
      sel.value = state.session.activeUserId;
    }
    sel.addEventListener('change', () => {
      BOP.setActiveContext({ activeUserId: sel.value });
      render();
    });
  }

  function bindTabs() {
    document.querySelectorAll('.ias-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab') || 'overview';
        const url = new URL(window.location.href);
        url.searchParams.set('tab', activeTab);
        window.history.replaceState({}, '', url.toString());
        render();
      });
    });
  }

  function renderHeaderState() {
    const summary = BOP.accounting.getAccountingSummary();
    const pill = document.getElementById('ias-ob-status-pill');
    if (pill) {
      const complete = summary.cutoverStatus === 'Complete';
      pill.innerHTML = `<span class="status-badge ${complete ? 'completed' : 'pending'}">
        OB Cutover: ${esc(summary.cutoverStatus)} ${complete ? '(BS Reliable)' : '(BS Unreliable — AE-021)'}
      </span>`;
    }
    const bc = document.getElementById('ias-breadcrumb-tab');
    if (bc) bc.textContent = TAB_TITLES[activeTab] || 'IAS';

    document.querySelectorAll('.ias-tab-btn').forEach(btn => {
      const isMatch = btn.getAttribute('data-tab') === activeTab;
      btn.className = isMatch ? 'btn btn-primary btn-sm ias-tab-btn' : 'btn btn-outline btn-sm ias-tab-btn';
    });
  }

  function renderOverview(container) {
    const state = BOP.getState();
    const summary = BOP.accounting.getAccountingSummary();
    const tb = BOP.accounting.getTrialBalance();
    const events = (state.accounting && state.accounting.events) || [];
    const failedOrPending = events.filter(e => e.status === 'Failed' || e.status === 'Pending');

    container.innerHTML = `
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:20px;">
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Posted Vouchers / Journals</span>
            <span class="kpi-value">${summary.postedCount}</span>
            <span style="font-size:11.5px;color:#64748B;">Draft/Pending: ${summary.draftCount} · Reversed: ${summary.reversedCount}</span>
          </div>
          <div class="kpi-icon-container blue"><i data-lucide="file-text"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Trial Balance Check</span>
            <span class="kpi-value" style="color:${tb.isBalanced ? '#059669' : '#DC2626'};">${tb.isBalanced ? 'Balanced' : 'Unbalanced'}</span>
            <span style="font-size:11.5px;color:#64748B;">Dr ${fmt(tb.totalDebit)} = Cr ${fmt(tb.totalCredit)}</span>
          </div>
          <div class="kpi-icon-container ${tb.isBalanced ? 'green' : 'red'}"><i data-lucide="scale"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Auto Queue (Pending / Failed)</span>
            <span class="kpi-value" style="color:${(summary.pendingEvents + summary.failedEvents) > 0 ? '#DC2626' : '#059669'};">${summary.pendingEvents} / ${summary.failedEvents}</span>
            <span style="font-size:11.5px;color:#64748B;">Total events logged: ${events.length}</span>
          </div>
          <div class="kpi-icon-container ${(summary.pendingEvents + summary.failedEvents) > 0 ? 'red' : 'green'}"><i data-lucide="activity"></i></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-info">
            <span class="kpi-label">Export Batches (Simulated)</span>
            <span class="kpi-value">${summary.exportBatchCount}</span>
            <span style="font-size:11.5px;color:#64748B;">Target: Unnamed (CJ-37 Open)</span>
          </div>
          <div class="kpi-icon-container gold"><i data-lucide="upload-cloud"></i></div>
        </div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header-flex" style="margin-bottom:14px;">
          <h2 class="card-title" style="margin:0;">Failed &amp; Pending Accounting Events (P9 Recovery Queue)</h2>
          <span style="font-size:12px;color:#64748B;">IAS-AC-06f: Failures are never silently hidden; retry is idempotent.</span>
        </div>
        ${failedOrPending.length === 0
          ? '<p style="color:#059669;font-size:13px;margin:0;">All auto-posted operational accounting events are clean (0 Pending, 0 Failed).</p>'
          : `<div class="table-scroll-container"><table class="items-table inventory-table">
              <thead>
                <tr>
                  <th>Event ID</th><th>Source</th><th>Type</th><th>Date</th><th>Status</th><th>Attempts</th><th>Last Error</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${failedOrPending.map(e => `
                  <tr>
                    <td>${esc(e.id)}</td>
                    <td>${esc(e.sourceModule)} · ${esc(e.sourceDocumentId)}</td>
                    <td>${esc(e.eventType)}</td>
                    <td>${esc(e.accountingDate)}</td>
                    <td><span class="status-badge hold">${esc(e.status)}</span></td>
                    <td>${e.attempts}</td>
                    <td style="color:#B91C1C;font-size:12px;">${esc(e.lastError || '')}</td>
                    <td><button type="button" class="btn btn-primary btn-sm ias-retry-evt" data-evt-id="${esc(e.id)}">Retry Post</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>`
        }
      </div>

      <div class="card">
        <h2 class="card-title">Recent Accounting Events Log</h2>
        ${events.length === 0
          ? '<p style="color:#64748B;font-size:13px;margin:0;">No operational events emitted in this session yet. Complete a Sale, GRN, Expense, or Payment to see auto-postings.</p>'
          : `<div class="table-scroll-container"><table class="items-table inventory-table">
              <thead>
                <tr><th>Event ID</th><th>Idempotency Key</th><th>Date</th><th>Status</th><th>Journal / Note</th></tr>
              </thead>
              <tbody>
                ${events.slice(0, 20).map(e => `
                  <tr>
                    <td>${esc(e.id)}</td>
                    <td style="font-family:monospace;font-size:12px;">${esc(e.idempotencyKey)}</td>
                    <td>${esc(e.accountingDate)}</td>
                    <td><span class="status-badge ${e.status === 'Posted' ? 'completed' : (e.status === 'Skipped' ? 'draft' : 'hold')}">${esc(e.status)}</span></td>
                    <td style="font-size:12px;">${esc(e.journalId || e.note || e.lastError || '')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;

    container.querySelectorAll('.ias-retry-evt').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = BOP.accounting.retryFailedEvent(btn.getAttribute('data-evt-id'));
        if (res.ok) {
          toast('Event retried and Posted (' + res.journalId + ').', 'success');
        } else {
          toast(res.error || 'Retry failed.', 'error');
        }
        render();
      });
    });
  }

  function renderJournals(container) {
    const state = BOP.getState();
    const acct = state.accounting || {};
    const coa = acct.coa || [];
    const journals = acct.journals || [];
    const customers = state.customers || [];
    const suppliers = state.suppliers || [];

    const acctOpts = coa.filter(a => a.active !== false).map(a =>
      `<option value="${esc(a.code)}">${esc(a.code)} — ${esc(a.name)} (${esc(a.type)})</option>`
    ).join('');

    const partyOpts = [
      '<option value="">-- No Party --</option>',
      ...customers.map(c => `<option value="Customer:${esc(c.id)}">Customer: ${esc(c.name)} (${esc(c.id)})</option>`),
      ...suppliers.map(s => `<option value="Supplier:${esc(s.id)}">Supplier: ${esc(s.name)} (${esc(s.id)})</option>`)
    ].join('');

    container.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:16px;margin-bottom:20px;">
        <div class="card" style="padding:18px;">
          <h2 style="margin:0 0 10px 0;font-size:16px;">New Manual Journal (Restricted — AE-012)</h2>
          <p style="font-size:12px;color:#64748B;margin:0 0 12px 0;">Inventory (1200) is forbidden; AR/AP require Party; Cash/Bank/Tax require Reason Code. Threshold: ${fmt((acct.config && acct.config.journalApprovalThreshold) || 25000)} (CJ-41 Open).</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <div>
              <label style="font-size:12px;">Date</label>
              <input type="date" id="mj-date" class="form-control" value="${new Date().toISOString().slice(0, 10)}">
            </div>
            <div>
              <label style="font-size:12px;">Reason Code (if Cash/Bank/Tax)</label>
              <input type="text" id="mj-reason" class="form-control" placeholder="e.g. ADJ-EXP">
            </div>
          </div>
          <div style="margin-bottom:10px;">
            <label style="font-size:12px;">Narration</label>
            <input type="text" id="mj-narration" class="form-control" placeholder="Adjustment / accrual narration">
          </div>
          <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;margin-bottom:8px;">
            <div>
              <label style="font-size:11.5px;">Debit Account</label>
              <select id="mj-dr-acct" class="form-control">${acctOpts}</select>
            </div>
            <div>
              <label style="font-size:11.5px;">Debit Amount</label>
              <input type="number" id="mj-dr-amt" class="form-control" min="0" step="0.01" value="1000">
            </div>
            <div>
              <label style="font-size:11.5px;">Dr Party</label>
              <select id="mj-dr-party" class="form-control">${partyOpts}</select>
            </div>
          </div>
          <div id="mj-dr-master-wrap" style="display:none;margin-bottom:8px;">
            <label style="font-size:11.5px;">Debit Bank/Cash Master (CM-16) *</label>
            <select id="mj-dr-master" class="form-control"></select>
          </div>
          <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;margin-bottom:8px;">
            <div>
              <label style="font-size:11.5px;">Credit Account</label>
              <select id="mj-cr-acct" class="form-control">${acctOpts}</select>
            </div>
            <div>
              <label style="font-size:11.5px;">Credit Amount</label>
              <input type="number" id="mj-cr-amt" class="form-control" min="0" step="0.01" value="1000">
            </div>
            <div>
              <label style="font-size:11.5px;">Cr Party</label>
              <select id="mj-cr-party" class="form-control">${partyOpts}</select>
            </div>
          </div>
          <div id="mj-cr-master-wrap" style="display:none;margin-bottom:12px;">
            <label style="font-size:11.5px;">Credit Bank/Cash Master (CM-16) *</label>
            <select id="mj-cr-master" class="form-control"></select>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary" id="btn-mj-post">Post Manual Journal</button>
            <button type="button" class="btn btn-outline" id="btn-mj-draft">Save Draft / Submit</button>
          </div>
        </div>

        <div class="card" style="padding:18px;">
          <h2 style="margin:0 0 10px 0;font-size:16px;">New Contra Voucher (Cash &harr; Bank)</h2>
          <p style="font-size:12px;color:#64748B;margin:0 0 12px 0;">Transfers between Cash on Hand (1000) and Bank Accounts (1010).</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <div>
              <label style="font-size:12px;">From Account (Credit)</label>
              <select id="cnt-from" class="form-control">
                <option value="1000">1000 — Cash on Hand</option>
                <option value="1010">1010 — Bank Accounts</option>
              </select>
            </div>
            <div>
              <label style="font-size:12px;">To Account (Debit)</label>
              <select id="cnt-to" class="form-control">
                <option value="1010">1010 — Bank Accounts</option>
                <option value="1000">1000 — Cash on Hand</option>
              </select>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <div>
              <label style="font-size:12px;">From Master (CM-16)</label>
              <select id="cnt-from-master" class="form-control"></select>
            </div>
            <div>
              <label style="font-size:12px;">To Master (CM-16)</label>
              <select id="cnt-to-master" class="form-control"></select>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <div>
              <label style="font-size:12px;">Date</label>
              <input type="date" id="cnt-date" class="form-control" value="${new Date().toISOString().slice(0, 10)}">
            </div>
            <div>
              <label style="font-size:12px;">Amount</label>
              <input type="number" id="cnt-amt" class="form-control" min="0" step="0.01" value="5000">
            </div>
          </div>
          <div style="margin-bottom:12px;">
            <label style="font-size:12px;">Narration</label>
            <input type="text" id="cnt-narration" class="form-control" value="Cash deposit to bank">
          </div>
          <button type="button" class="btn btn-primary" id="btn-cnt-post">Post Contra Voucher</button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Voucher &amp; Journal Register (${journals.length})</h2>
        ${journals.length === 0
          ? '<p style="color:#64748B;font-size:13px;margin:0;">No journals recorded yet.</p>'
          : `<div class="table-scroll-container"><table class="items-table inventory-table">
              <thead>
                <tr>
                  <th>Voucher #</th><th>Type</th><th>Date</th><th>Source</th><th>Narration</th><th style="text-align:right;">Debit / Credit</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${journals.map(j => `
                  <tr>
                    <td><strong>${esc(j.voucherNumber)}</strong></td>
                    <td>${esc(j.voucherType)}</td>
                    <td>${esc(j.accountingDate)}</td>
                    <td style="font-size:12px;">${esc(j.sourceModule || j.mode)} ${j.sourceDocumentId ? '· ' + esc(j.sourceDocumentId) : ''}</td>
                    <td style="font-size:12px;">${esc(j.narration)}</td>
                    <td style="text-align:right;">${fmt(j.totalDebit)}</td>
                    <td><span class="status-badge ${j.status === 'Posted' ? 'completed' : (j.status === 'Reversed' ? 'draft' : 'pending')}">${esc(j.status)}</span></td>
                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                      ${j.status === 'Posted' ? `<button type="button" class="btn btn-outline btn-sm ias-rev-jrn" data-jrn-id="${esc(j.id)}">Reverse</button>` : ''}
                      ${(j.status === 'Draft' || j.status === 'Pending Approval') ? `<button type="button" class="btn btn-primary btn-sm ias-appr-jrn" data-jrn-id="${esc(j.id)}">Approve &amp; Post</button>` : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;

    // Default Dr/Cr accounts to P&L accounts for convenience
    const drSel = document.getElementById('mj-dr-acct');
    const crSel = document.getElementById('mj-cr-acct');
    if (drSel) drSel.value = '6000';
    if (crSel) crSel.value = '2500';

    function syncManualMaster(acctSelId, wrapId, masterSelId) {
      const acctCode = document.getElementById(acctSelId).value;
      const wrap = document.getElementById(wrapId);
      const sel = document.getElementById(masterSelId);
      if (acctCode === '1000' || acctCode === '1010') {
        const masters = getMastersForAccount(acctCode, true);
        wrap.style.display = 'block';
        sel.innerHTML = masters.length
          ? masters.map(m => `<option value="${esc(m.id)}" ${m.isDefault ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)}</option>`).join('')
          : '<option value="">-- No Active Master --</option>';
      } else {
        wrap.style.display = 'none';
        sel.innerHTML = '';
      }
    }
    if (drSel) drSel.addEventListener('change', () => syncManualMaster('mj-dr-acct', 'mj-dr-master-wrap', 'mj-dr-master'));
    if (crSel) crSel.addEventListener('change', () => syncManualMaster('mj-cr-acct', 'mj-cr-master-wrap', 'mj-cr-master'));
    syncManualMaster('mj-dr-acct', 'mj-dr-master-wrap', 'mj-dr-master');
    syncManualMaster('mj-cr-acct', 'mj-cr-master-wrap', 'mj-cr-master');

    function parseParty(val) {
      if (!val) return { partyType: null, partyId: null };
      const parts = val.split(':');
      return { partyType: parts[0], partyId: parts[1] };
    }

    function submitManual(postNow) {
      const drP = parseParty(document.getElementById('mj-dr-party').value);
      const crP = parseParty(document.getElementById('mj-cr-party').value);
      const drAcct = document.getElementById('mj-dr-acct').value;
      const crAcct = document.getElementById('mj-cr-acct').value;
      const drMaster = (drAcct === '1000' || drAcct === '1010') ? document.getElementById('mj-dr-master').value : null;
      const crMaster = (crAcct === '1000' || crAcct === '1010') ? document.getElementById('mj-cr-master').value : null;
      const res = BOP.accounting.createManualJournal({
        accountingDate: document.getElementById('mj-date').value,
        reasonCode: document.getElementById('mj-reason').value,
        narration: document.getElementById('mj-narration').value || 'Manual journal',
        postNow: postNow,
        lines: [
          {
            accountCode: drAcct,
            debit: Number(document.getElementById('mj-dr-amt').value || 0),
            credit: 0,
            bankCashAccountId: drMaster,
            partyType: drP.partyType,
            partyId: drP.partyId
          },
          {
            accountCode: crAcct,
            debit: 0,
            credit: Number(document.getElementById('mj-cr-amt').value || 0),
            bankCashAccountId: crMaster,
            partyType: crP.partyType,
            partyId: crP.partyId
          }
        ]
      });
      if (res.ok) {
        toast('Manual journal ' + res.journal.id + ' (' + res.journal.status + ') saved.', 'success');
        render();
      } else {
        toast(res.error, 'error');
      }
    }

    document.getElementById('btn-mj-post').addEventListener('click', () => submitManual(true));
    document.getElementById('btn-mj-draft').addEventListener('click', () => submitManual(false));

    function syncContraMasters() {
      const fromAcct = document.getElementById('cnt-from').value;
      const toAcct = document.getElementById('cnt-to').value;
      const fromMasters = getMastersForAccount(fromAcct, true);
      const toMasters = getMastersForAccount(toAcct, true);
      const fromSel = document.getElementById('cnt-from-master');
      const toSel = document.getElementById('cnt-to-master');
      if (fromSel) {
        fromSel.innerHTML = fromMasters.map(m => `<option value="${esc(m.id)}" ${m.isDefault ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)}</option>`).join('');
      }
      if (toSel) {
        toSel.innerHTML = toMasters.map(m => `<option value="${esc(m.id)}" ${m.isDefault ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)}</option>`).join('');
      }
    }
    document.getElementById('cnt-from').addEventListener('change', syncContraMasters);
    document.getElementById('cnt-to').addEventListener('change', syncContraMasters);
    syncContraMasters();

    document.getElementById('btn-cnt-post').addEventListener('click', () => {
      const res = BOP.accounting.createAndPostContra({
        fromAccountCode: document.getElementById('cnt-from').value,
        toAccountCode: document.getElementById('cnt-to').value,
        fromBankCashAccountId: document.getElementById('cnt-from-master') ? document.getElementById('cnt-from-master').value : null,
        toBankCashAccountId: document.getElementById('cnt-to-master') ? document.getElementById('cnt-to-master').value : null,
        accountingDate: document.getElementById('cnt-date').value,
        amount: Number(document.getElementById('cnt-amt').value || 0),
        narration: document.getElementById('cnt-narration').value
      });
      if (res.ok) {
        toast('Contra voucher ' + res.journal.id + ' Posted.', 'success');
        render();
      } else {
        toast(res.error, 'error');
      }
    });

    container.querySelectorAll('.ias-rev-jrn').forEach(btn => {
      btn.addEventListener('click', () => {
        const jid = btn.getAttribute('data-jrn-id');
        const reason = window.prompt('Enter mandatory reversal reason for ' + jid + ':', 'Correction');
        if (!reason) return;
        const res = BOP.accounting.reverseJournal(jid, reason);
        if (res.ok) {
          toast('Reversed ' + jid + ' via ' + res.reversingJournal.id, 'success');
          render();
        } else {
          toast(res.error, 'error');
        }
      });
    });

    container.querySelectorAll('.ias-appr-jrn').forEach(btn => {
      btn.addEventListener('click', () => {
        const jid = btn.getAttribute('data-jrn-id');
        const res = BOP.accounting.approveAndPostManualJournal(jid);
        if (res.ok) {
          toast('Approved & Posted ' + jid, 'success');
          render();
        } else {
          toast(res.error, 'error');
        }
      });
    });
  }

  function renderStatements(container) {
    const tb = BOP.accounting.getTrialBalance();
    const pnl = BOP.accounting.getAccountingPnL();
    const bs = BOP.accounting.getManagementBalanceSheet();

    container.innerHTML = `
      ${!bs.isReliable ? `
        <div class="card" style="padding:14px 18px;margin-bottom:18px;background:#FEF3C7;border:1px solid #F59E0B;color:#92400E;">
          <strong>AE-021 Reliability Gate:</strong> ${esc(bs.reliabilityWarning)}
        </div>
      ` : ''}

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header-flex" style="margin-bottom:14px;">
          <h2 class="card-title" style="margin:0;">Trial Balance (Posted Journals Only — IAS-AC-07)</h2>
          <span class="status-badge ${tb.isBalanced ? 'completed' : 'hold'}">${tb.isBalanced ? 'Balanced' : 'Out of Balance'}</span>
        </div>
        ${tb.rows.length === 0
          ? '<p style="color:#64748B;font-size:13px;margin:0;">No Posted activity yet.</p>'
          : `<div class="table-scroll-container"><table class="items-table inventory-table">
              <thead><tr><th>Code</th><th>Account</th><th>Type</th><th style="text-align:right;">Debit</th><th style="text-align:right;">Credit</th><th style="text-align:right;">Net</th></tr></thead>
              <tbody>
                ${tb.rows.map(r => `
                  <tr>
                    <td>${esc(r.accountCode)}</td>
                    <td>${esc(r.accountName)}</td>
                    <td>${esc(r.accountType)}</td>
                    <td style="text-align:right;">${fmt(r.debit)}</td>
                    <td style="text-align:right;">${fmt(r.credit)}</td>
                    <td style="text-align:right;">${fmt(r.netBalance)}</td>
                  </tr>
                `).join('')}
                <tr style="font-weight:700;background:#F8FAFC;">
                  <td colspan="3">Total (${tb.postedJournalCount} Posted journals)</td>
                  <td style="text-align:right;">${fmt(tb.totalDebit)}</td>
                  <td style="text-align:right;">${fmt(tb.totalCredit)}</td>
                  <td style="text-align:right;">${fmt(tb.totalDebit - tb.totalCredit)}</td>
                </tr>
              </tbody>
            </table></div>`
        }
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:16px;">
        <div class="card">
          <h2 class="card-title">Accounting P&amp;L (IAS)</h2>
          <div class="table-scroll-container"><table class="items-table inventory-table">
            <tbody>
              <tr><td>Gross Sales (4000)</td><td style="text-align:right;">${fmt(pnl.grossSales)}</td></tr>
              <tr><td>Less: Sales Returns (4100)</td><td style="text-align:right;">(${fmt(pnl.salesReturns)})</td></tr>
              <tr><td>Less: Sales Discounts (4200)</td><td style="text-align:right;">(${fmt(pnl.salesDiscounts)})</td></tr>
              <tr style="font-weight:600;"><td>Net Sales</td><td style="text-align:right;">${fmt(pnl.netSales)}</td></tr>
              <tr><td>Less: Cost of Goods Sold (5000)</td><td style="text-align:right;">(${fmt(pnl.cogs)})</td></tr>
              <tr style="font-weight:600;background:#F8FAFC;"><td>Gross Profit</td><td style="text-align:right;">${fmt(pnl.grossProfit)}</td></tr>
              <tr><td>Inventory Write-off / Adjust (5100)</td><td style="text-align:right;">${fmt(pnl.writeOffAndAdjust)}</td></tr>
              <tr><td>Store Operating Expenses (60xx)</td><td style="text-align:right;">${fmt(pnl.storeOperatingExpenses)}</td></tr>
              <tr><td>HO Expenses (6100 — CJ-32 Open)</td><td style="text-align:right;">${fmt(pnl.hoExpenses)}</td></tr>
              <tr style="font-weight:700;background:#F8FAFC;"><td>Accounting Operating Profit</td><td style="text-align:right;">${fmt(pnl.operatingProfit)}</td></tr>
            </tbody>
          </table></div>
        </div>

        <div class="card">
          <div class="card-header-flex" style="margin-bottom:14px;">
            <h2 class="card-title" style="margin:0;">Management Balance Sheet</h2>
            <span class="status-badge ${bs.isReliable ? 'completed' : 'pending'}">${bs.isReliable ? 'Reliable' : 'Unreliable'}</span>
          </div>
          <div class="table-scroll-container"><table class="items-table inventory-table">
            <tbody>
              <tr style="font-weight:600;background:#F8FAFC;"><td colspan="2">Assets</td></tr>
              ${bs.assets.map(a => `<tr><td>${esc(a.accountCode)} ${esc(a.accountName)}</td><td style="text-align:right;">${fmt(a.amount)}</td></tr>`).join('')}
              <tr style="font-weight:700;"><td>Total Assets</td><td style="text-align:right;">${fmt(bs.totalAssets)}</td></tr>
              <tr style="font-weight:600;background:#F8FAFC;"><td colspan="2">Liabilities &amp; Equity</td></tr>
              ${bs.liabilities.map(l => `<tr><td>${esc(l.accountCode)} ${esc(l.accountName)}</td><td style="text-align:right;">${fmt(l.amount)}</td></tr>`).join('')}
              ${bs.equity.map(e => `<tr><td>${esc(e.accountCode)} ${esc(e.accountName)}</td><td style="text-align:right;">${fmt(e.amount)}</td></tr>`).join('')}
              <tr><td>Current Period Operating Profit</td><td style="text-align:right;">${fmt(bs.currentPeriodProfit)}</td></tr>
              <tr style="font-weight:700;"><td>Total Liabilities &amp; Equity</td><td style="text-align:right;">${fmt(bs.totalLiabilitiesAndEquity)}</td></tr>
            </tbody>
          </table></div>
        </div>
      </div>
    `;
  }

  function renderLedgers(container) {
    const coa = BOP.accounting.getCOA();
    const isCashOrBank = selectedLedgerAccount === '1000' || selectedLedgerAccount === '1010';
    const mastersForBook = isCashOrBank ? getMastersForAccount(selectedLedgerAccount, false) : [];
    const masterSummary = isCashOrBank && BOP.accounting.getCashBankMasterSummary
      ? BOP.accounting.getCashBankMasterSummary(selectedLedgerAccount)
      : null;
    const gl = BOP.accounting.getGeneralLedger({
      accountCode: selectedLedgerAccount || undefined,
      bankCashAccountId: isCashOrBank ? selectedMasterFilter : undefined
    });
    const partyList = BOP.accounting.getPartyOutstanding(selectedPartyType);

    container.innerHTML = `
      <div class="card" style="margin-bottom:20px;">
        <div class="card-header-flex" style="gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <h2 class="card-title" style="margin:0;">General Ledger / Cash Book (1000) / Bank Book (1010)</h2>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="gl-acct-filter" class="form-control" style="max-width:240px;">
              <option value="">All Accounts</option>
              ${coa.map(a => `<option value="${esc(a.code)}" ${selectedLedgerAccount === a.code ? 'selected' : ''}>${esc(a.code)} — ${esc(a.name)}</option>`).join('')}
            </select>
            ${isCashOrBank ? `
              <select id="gl-master-filter" class="form-control" style="max-width:240px;">
                <option value="ALL" ${selectedMasterFilter === 'ALL' ? 'selected' : ''}>All Masters (Control Total)</option>
                ${mastersForBook.map(m => `<option value="${esc(m.id)}" ${selectedMasterFilter === m.id ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)} (${esc(m.status)})</option>`).join('')}
                <option value="UNALLOCATED" ${selectedMasterFilter === 'UNALLOCATED' ? 'selected' : ''}>Pooled / Unallocated</option>
              </select>
            ` : ''}
            <button type="button" class="btn btn-outline btn-sm" id="btn-cash-book">Cash Book (1000)</button>
            <button type="button" class="btn btn-outline btn-sm" id="btn-bank-book">Bank Book (1010)</button>
          </div>
        </div>
        ${masterSummary ? `
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px 14px;margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <strong style="font-size:13px;">${selectedLedgerAccount === '1000' ? 'Cash Book (1000)' : 'Bank Book (1010)'} — Per-Master Breakdown (IAS-AC-11c)</strong>
              <span style="font-size:12.5px;">
                Sum of Masters: <strong>${fmt(masterSummary.detailTotal)}</strong> ·
                Control GL Total: <strong>${fmt(masterSummary.controlTotal)}</strong> ·
                <span class="badge ${masterSummary.reconcilesToControl ? 'badge-success' : 'badge-danger'}">${masterSummary.reconcilesToControl ? 'Reconciled' : 'Variance'}</span>
              </span>
            </div>
            <div class="table-scroll-container">
              <table class="items-table inventory-table" style="font-size:12.5px;">
                <thead><tr><th>Master Code</th><th>Display Name</th><th>Status</th><th style="text-align:right;">Debit</th><th style="text-align:right;">Credit</th><th style="text-align:right;">Net Balance</th></tr></thead>
                <tbody>
                  ${masterSummary.rows.map(r => `
                    <tr>
                      <td><strong>${esc(r.code)}</strong></td>
                      <td>${esc(r.name)} ${r.isDefault ? '<span class="badge badge-success" style="font-size:10px;">Default</span>' : ''}</td>
                      <td>${esc(r.status)}</td>
                      <td style="text-align:right;">${fmt(r.debit)}</td>
                      <td style="text-align:right;">${fmt(r.credit)}</td>
                      <td style="text-align:right;"><strong>${fmt(r.netBalance)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
        ${gl.entries.length === 0
          ? '<p style="color:#64748B;font-size:13px;margin:0;">No posted ledger entries for this filter.</p>'
          : `<div class="table-scroll-container"><table class="items-table inventory-table">
              <thead><tr><th>Date</th><th>Voucher</th><th>Account</th><th>Master</th><th>Source</th><th>Narration</th><th style="text-align:right;">Debit</th><th style="text-align:right;">Credit</th><th style="text-align:right;">Balance</th></tr></thead>
              <tbody>
                ${gl.entries.map(e => `
                  <tr>
                    <td>${esc(e.accountingDate)}</td>
                    <td>${esc(e.voucherNumber)}</td>
                    <td>${esc(e.accountCode)} ${esc(e.accountName)}</td>
                    <td style="font-size:12px;">${esc(e.bankCashAccountName || (e.accountCode === '1000' || e.accountCode === '1010' ? 'Pooled / Unallocated' : '—'))}</td>
                    <td style="font-size:12px;">${esc(e.sourceModule)} · ${esc(e.sourceDocumentId)}</td>
                    <td style="font-size:12px;">${esc(e.narration)}</td>
                    <td style="text-align:right;">${fmt(e.debit)}</td>
                    <td style="text-align:right;">${fmt(e.credit)}</td>
                    <td style="text-align:right;">${fmt(e.runningBalance)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>`
        }
      </div>

      <div class="card">
        <div class="card-header-flex" style="margin-bottom:14px;">
          <h2 class="card-title" style="margin:0;">Accounting Sub-Ledger Outstanding (Reconcilable to CM-12)</h2>
          <select id="gl-party-type" class="form-control" style="max-width:220px;">
            <option value="Customer" ${selectedPartyType === 'Customer' ? 'selected' : ''}>Customer Receivables (1100)</option>
            <option value="Supplier" ${selectedPartyType === 'Supplier' ? 'selected' : ''}>Supplier Payables (2000)</option>
          </select>
        </div>
        ${partyList.length === 0
          ? '<p style="color:#64748B;font-size:13px;margin:0;">No posted party sub-ledger entries yet.</p>'
          : `<div class="table-scroll-container"><table class="items-table inventory-table">
              <thead><tr><th>Party ID</th><th>Party Name</th><th style="text-align:right;">Debit</th><th style="text-align:right;">Credit</th><th style="text-align:right;">IAS Balance</th></tr></thead>
              <tbody>
                ${partyList.map(p => `
                  <tr>
                    <td>${esc(p.partyId)}</td>
                    <td>${esc(p.partyName)}</td>
                    <td style="text-align:right;">${fmt(p.debit)}</td>
                    <td style="text-align:right;">${fmt(p.credit)}</td>
                    <td style="text-align:right;"><strong>${fmt(p.balance)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;

    document.getElementById('gl-acct-filter').addEventListener('change', (e) => {
      selectedLedgerAccount = e.target.value;
      selectedMasterFilter = 'ALL';
      render();
    });
    const mfSel = document.getElementById('gl-master-filter');
    if (mfSel) {
      mfSel.addEventListener('change', (e) => {
        selectedMasterFilter = e.target.value;
        render();
      });
    }
    document.getElementById('btn-cash-book').addEventListener('click', () => {
      selectedLedgerAccount = '1000';
      selectedMasterFilter = 'ALL';
      render();
    });
    document.getElementById('btn-bank-book').addEventListener('click', () => {
      selectedLedgerAccount = '1010';
      selectedMasterFilter = 'ALL';
      render();
    });
    document.getElementById('gl-party-type').addEventListener('change', (e) => {
      selectedPartyType = e.target.value;
      render();
    });
  }

  function renderReconciliation(container) {
    const rec = BOP.accounting.getOpsVsAccountingReconciliation();
    container.innerHTML = `
      <div class="card" style="margin-bottom:20px;">
        <h2 class="card-title" style="margin-bottom:6px;">Ops (CM-13) vs Accounting (IAS) P&amp;L Reconciliation</h2>
        <p style="font-size:12px;color:#64748B;margin:0 0 14px 0;">IAS produces this reconciliation artefact. CM-13 operational formulas are preserved unchanged.</p>
        <div class="table-scroll-container"><table class="items-table inventory-table">
          <thead><tr><th>Metric</th><th style="text-align:right;">CM-13 Operational P&amp;L</th><th style="text-align:right;">IAS Accounting P&amp;L</th><th style="text-align:right;">Variance (IAS - Ops)</th></tr></thead>
          <tbody>
            <tr><td>Net Sales</td><td style="text-align:right;">${fmt(rec.opsPnL.netSales)}</td><td style="text-align:right;">${fmt(rec.accountingPnL.netSales)}</td><td style="text-align:right;">${fmt(rec.variances.netSales)}</td></tr>
            <tr><td>COGS</td><td style="text-align:right;">${fmt(rec.opsPnL.cogs)}</td><td style="text-align:right;">${fmt(rec.accountingPnL.cogs)}</td><td style="text-align:right;">${fmt(rec.variances.cogs)}</td></tr>
            <tr><td>Gross Profit</td><td style="text-align:right;">${fmt(rec.opsPnL.grossProfit)}</td><td style="text-align:right;">${fmt(rec.accountingPnL.grossProfit)}</td><td style="text-align:right;">${fmt(rec.variances.grossProfit)}</td></tr>
            <tr><td>Total Expenses (Store + HO)</td><td style="text-align:right;">${fmt(rec.opsPnL.totalExpenses)}</td><td style="text-align:right;">${fmt(rec.accountingPnL.totalExpenses)}</td><td style="text-align:right;">${fmt(rec.accountingPnL.totalExpenses - rec.opsPnL.totalExpenses)}</td></tr>
            <tr style="font-weight:700;background:#F8FAFC;"><td>Operating Profit</td><td style="text-align:right;">${fmt(rec.opsPnL.operatingProfit)}</td><td style="text-align:right;">${fmt(rec.accountingPnL.operatingProfit)}</td><td style="text-align:right;">${fmt(rec.variances.operatingProfit)}</td></tr>
          </tbody>
        </table></div>
      </div>

      <div class="card">
        <h2 class="card-title">CM-12 Sub-Ledger Tie-Out &amp; Event Exceptions</h2>
        <div class="table-scroll-container" style="margin-bottom:12px;"><table class="items-table inventory-table">
          <thead><tr><th>Domain</th><th style="text-align:right;">CM-12 Ops Total</th><th style="text-align:right;">IAS Control Total</th><th style="text-align:right;">Variance</th></tr></thead>
          <tbody>
            <tr><td>Customer Receivables (AR)</td><td style="text-align:right;">${fmt(rec.subLedgerTieOut.opsAr)}</td><td style="text-align:right;">${fmt(rec.subLedgerTieOut.iasAr)}</td><td style="text-align:right;">${fmt(rec.subLedgerTieOut.arVariance)}</td></tr>
            <tr><td>Supplier Payables (AP)</td><td style="text-align:right;">${fmt(rec.subLedgerTieOut.opsAp)}</td><td style="text-align:right;">${fmt(rec.subLedgerTieOut.iasAp)}</td><td style="text-align:right;">${fmt(rec.subLedgerTieOut.apVariance)}</td></tr>
          </tbody>
        </table></div>
        <div style="font-size:12.5px;color:#475569;">
          Pending Events: <strong>${rec.pendingEventsCount}</strong> · Failed Events: <strong>${rec.failedEventsCount}</strong>
          <ul style="margin:8px 0 0 18px;">${rec.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
        </div>
      </div>
    `;
  }

  function renderCoa(container) {
    const coa = BOP.accounting.getCOA();
    container.innerHTML = `
      <div class="card" style="padding:18px;margin-bottom:20px;">
        <h2 style="margin:0 0 10px 0;font-size:16px;">Add / Update Account (IAS-COA)</h2>
        <div style="display:grid;grid-template-columns:1fr 2fr 1fr 2fr auto;gap:10px;align-items:end;">
          <div><label style="font-size:11.5px;">Code</label><input type="text" id="coa-code" class="form-control" placeholder="6030"></div>
          <div><label style="font-size:11.5px;">Name</label><input type="text" id="coa-name" class="form-control" placeholder="Marketing &amp; Events"></div>
          <div><label style="font-size:11.5px;">Type</label>
            <select id="coa-type" class="form-control">
              <option value="Expense">Expense</option><option value="Income">Income</option>
              <option value="Asset">Asset</option><option value="Liability">Liability</option>
              <option value="Equity">Equity</option><option value="COGS">COGS</option>
            </select>
          </div>
          <div><label style="font-size:11.5px;">Note</label><input type="text" id="coa-note" class="form-control" placeholder="Optional note"></div>
          <button type="button" class="btn btn-primary" id="btn-coa-save">Save Account</button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Chart of Accounts (${coa.length})</h2>
        <div class="table-scroll-container"><table class="items-table inventory-table">
          <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Manual Journal Rule</th><th>Status</th><th>Note</th></tr></thead>
          <tbody>
            ${coa.map(a => `
              <tr>
                <td><strong>${esc(a.code)}</strong></td>
                <td>${esc(a.name)}</td>
                <td>${esc(a.type)}</td>
                <td><span class="status-badge ${a.restriction === 'Forbidden' ? 'hold' : (a.restriction === 'Restricted' || a.restriction === 'OB_ONLY' ? 'pending' : 'completed')}">${esc(a.restriction || 'Allowed')}</span></td>
                <td>${a.active !== false ? 'Active' : 'Inactive'}</td>
                <td style="font-size:12px;color:#64748B;">${esc(a.note || '')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>
      </div>
    `;

    document.getElementById('btn-coa-save').addEventListener('click', () => {
      const res = BOP.accounting.upsertAccount({
        code: document.getElementById('coa-code').value,
        name: document.getElementById('coa-name').value,
        type: document.getElementById('coa-type').value,
        note: document.getElementById('coa-note').value
      });
      if (res.ok) {
        toast('Account ' + res.account.code + ' saved.', 'success');
        render();
      } else {
        toast(res.error, 'error');
      }
    });
  }

  function renderPeriodsAndOB(container) {
    const state = BOP.getState();
    const acct = state.accounting || {};
    const periods = acct.periods || [];
    const ob = acct.openingBalanceCutover || { status: 'Incomplete', checklist: {} };
    const chk = ob.checklist || {};

    container.innerHTML = `
      <div class="card" style="margin-bottom:20px;">
        <h2 class="card-title">Accounting Periods (IAS-Period · AE-007)</h2>
        <div class="table-scroll-container"><table class="items-table inventory-table">
          <thead><tr><th>Period</th><th>Range</th><th>Status</th><th>Locked By</th><th>Action</th></tr></thead>
          <tbody>
            ${periods.map(p => `
              <tr>
                <td><strong>${esc(p.name)}</strong> (${esc(p.id)})</td>
                <td>${esc(p.startDate)} to ${esc(p.endDate)}</td>
                <td><span class="status-badge ${p.status === 'Locked' ? 'hold' : 'completed'}">${esc(p.status)}</span></td>
                <td>${esc(p.lockedBy || '—')}</td>
                <td>
                  <button type="button" class="btn btn-outline btn-sm ias-toggle-period" data-prd-id="${esc(p.id)}" data-lock="${p.status === 'Locked' ? 'false' : 'true'}">
                    ${p.status === 'Locked' ? 'Unlock Period' : 'Lock Period'}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table></div>
      </div>

      <div class="card" style="padding:18px;margin-bottom:20px;">
        <h2 style="margin:0 0 10px 0;font-size:16px;">Opening Balance Cutover Checklist (AE-020..023 · IAS-OB)</h2>
        <p style="font-size:12.5px;color:#64748B;margin:0 0 12px 0;">Management Balance Sheet remains labelled <strong>Unreliable</strong> until all 5 cutover items are confirmed and marked Complete.</p>
        <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:14px;">
          <label><input type="checkbox" class="ob-chk" data-k="cashBank" ${chk.cashBank ? 'checked' : ''}> Opening Cash &amp; Bank</label>
          <label><input type="checkbox" class="ob-chk" data-k="ar" ${chk.ar ? 'checked' : ''}> Opening Customer AR</label>
          <label><input type="checkbox" class="ob-chk" data-k="ap" ${chk.ap ? 'checked' : ''}> Opening Supplier AP</label>
          <label><input type="checkbox" class="ob-chk" data-k="inventory" ${chk.inventory ? 'checked' : ''}> Opening Inventory Value</label>
          <label><input type="checkbox" class="ob-chk" data-k="equity" ${chk.equity ? 'checked' : ''}> Opening Equity / OB Clearing</label>
        </div>
        <div style="display:flex;gap:10px;">
          <button type="button" class="btn btn-primary" id="btn-ob-complete">Mark OB Cutover Complete</button>
          <button type="button" class="btn btn-outline" id="btn-ob-reopen">Reopen / Mark Incomplete</button>
        </div>
      </div>

      <div class="card" style="padding:18px;margin-bottom:20px;">
        <h2 style="margin:0 0 10px 0;font-size:16px;">Post Balanced Opening Balance Journal (Quick Cutover Entry)</h2>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr auto;gap:10px;align-items:end;">
          <div>
            <label style="font-size:11.5px;">Asset / Liability Account (Debit)</label>
            <select id="ob-acct" class="form-control">
              <option value="1000">1000 — Cash on Hand</option>
              <option value="1010">1010 — Bank Accounts</option>
              <option value="1200">1200 — Inventory (OB Allowed)</option>
            </select>
          </div>
          <div id="ob-master-wrap">
            <label style="font-size:11.5px;">Bank/Cash Master (AE-020a)</label>
            <select id="ob-master" class="form-control"></select>
          </div>
          <div><label style="font-size:11.5px;">Amount (balanced vs 3900 OB Equity)</label><input type="number" id="ob-amt" class="form-control" min="0" step="0.01" value="100000"></div>
          <div><label style="font-size:11.5px;">Date</label><input type="date" id="ob-date" class="form-control" value="2026-12-01"></div>
          <button type="button" class="btn btn-primary" id="btn-ob-post">Post OB Journal</button>
        </div>
      </div>

      ${(function () {
        if (!BOP.accounting.getCashBankMasterSummary) return '';
        const cashSum = BOP.accounting.getCashBankMasterSummary('1000');
        const bankSum = BOP.accounting.getCashBankMasterSummary('1010');
        if (Math.abs(cashSum.unallocatedBalance) < 0.01 && Math.abs(bankSum.unallocatedBalance) < 0.01) return '';
        return `
          <div class="card" style="padding:18px;border-left:4px solid #F59E0B;">
            <h2 style="margin:0 0 8px 0;font-size:16px;">Pooled Balance Cutover Attribution (CFG-029 / AE-020b / IAS-AC-11d)</h2>
            <p style="font-size:12.5px;color:#475569;margin:0 0 12px 0;">
              Historical pooled Cash/Bank balances must be attributed to ONE designated Active master via balanced OB cutover journal (no silent split).
            </p>
            ${Math.abs(cashSum.unallocatedBalance) >= 0.01 ? `
              <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
                <span>Pooled Cash (1000): <strong>${fmt(cashSum.unallocatedBalance)}</strong></span>
                <select id="attr-cash-master" class="form-control" style="max-width:260px;">
                  ${getMastersForAccount('1000', true).map(m => `<option value="${esc(m.id)}" ${m.isDefault ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)}</option>`).join('')}
                </select>
                <button type="button" class="btn btn-primary btn-sm" id="btn-attr-cash">Attribute Pooled Cash</button>
              </div>
            ` : ''}
            ${Math.abs(bankSum.unallocatedBalance) >= 0.01 ? `
              <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <span>Pooled Bank (1010): <strong>${fmt(bankSum.unallocatedBalance)}</strong></span>
                <select id="attr-bank-master" class="form-control" style="max-width:260px;">
                  ${getMastersForAccount('1010', true).map(m => `<option value="${esc(m.id)}" ${m.isDefault ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)}</option>`).join('')}
                </select>
                <button type="button" class="btn btn-primary btn-sm" id="btn-attr-bank">Attribute Pooled Bank</button>
              </div>
            ` : ''}
          </div>
        `;
      })()}
    `;

    container.querySelectorAll('.ias-toggle-period').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = BOP.accounting.setPeriodLock(btn.getAttribute('data-prd-id'), btn.getAttribute('data-lock') === 'true');
        if (res.ok) {
          toast('Period updated to ' + res.period.status, 'success');
          render();
        } else {
          toast(res.error, 'error');
        }
      });
    });

    function readChecklist() {
      const patch = {};
      container.querySelectorAll('.ob-chk').forEach(c => {
        patch[c.getAttribute('data-k')] = c.checked;
      });
      return patch;
    }

    document.getElementById('btn-ob-complete').addEventListener('click', () => {
      const res = BOP.accounting.updateOpeningBalanceCutover(readChecklist(), true);
      if (res.ok) {
        toast('Opening Balance Cutover marked Complete.', 'success');
        render();
      } else {
        toast(res.error, 'error');
      }
    });

    document.getElementById('btn-ob-reopen').addEventListener('click', () => {
      const res = BOP.accounting.updateOpeningBalanceCutover(readChecklist(), false);
      if (res.ok) {
        toast('Opening Balance Cutover marked Incomplete.', 'info');
        render();
      } else {
        toast(res.error, 'error');
      }
    });

    function syncObMasterSelect() {
      const acctCode = document.getElementById('ob-acct').value;
      const wrap = document.getElementById('ob-master-wrap');
      const sel = document.getElementById('ob-master');
      if (acctCode === '1000' || acctCode === '1010') {
        const masters = getMastersForAccount(acctCode, true);
        wrap.style.display = 'block';
        sel.innerHTML = masters.length
          ? masters.map(m => `<option value="${esc(m.id)}" ${m.isDefault ? 'selected' : ''}>${esc(m.code)} — ${esc(m.name)}</option>`).join('')
          : '<option value="">-- No Active Master --</option>';
      } else {
        wrap.style.display = 'none';
        sel.innerHTML = '';
      }
    }
    document.getElementById('ob-acct').addEventListener('change', syncObMasterSelect);
    syncObMasterSelect();

    document.getElementById('btn-ob-post').addEventListener('click', () => {
      const amt = Number(document.getElementById('ob-amt').value || 0);
      const acctCode = document.getElementById('ob-acct').value;
      const masterId = (acctCode === '1000' || acctCode === '1010') ? document.getElementById('ob-master').value : null;
      const res = BOP.accounting.createOpeningBalanceJournal({
        accountingDate: document.getElementById('ob-date').value,
        narration: 'Opening Balance Cutover (' + acctCode + ')',
        requireMaster: acctCode === '1000' || acctCode === '1010',
        lines: [
          { accountCode: acctCode, debit: amt, credit: 0, bankCashAccountId: masterId },
          { accountCode: '3900', debit: 0, credit: amt }
        ]
      });
      if (res.ok) {
        toast('Opening Balance Journal ' + res.journal.id + ' Posted.', 'success');
        render();
      } else {
        toast(res.error, 'error');
      }
    });

    const btnAttrCash = document.getElementById('btn-attr-cash');
    if (btnAttrCash) {
      btnAttrCash.addEventListener('click', () => {
        const res = BOP.accounting.attributePooledBalanceToMaster({
          accountCode: '1000',
          targetMasterId: document.getElementById('attr-cash-master').value
        });
        if (res.ok) {
          toast('Attributed pooled Cash via ' + res.journal.id, 'success');
          render();
        } else {
          toast(res.error, 'error');
        }
      });
    }
    const btnAttrBank = document.getElementById('btn-attr-bank');
    if (btnAttrBank) {
      btnAttrBank.addEventListener('click', () => {
        const res = BOP.accounting.attributePooledBalanceToMaster({
          accountCode: '1010',
          targetMasterId: document.getElementById('attr-bank-master').value
        });
        if (res.ok) {
          toast('Attributed pooled Bank via ' + res.journal.id, 'success');
          render();
        } else {
          toast(res.error, 'error');
        }
      });
    }
  }

  function renderExport(container) {
    const state = BOP.getState();
    const batches = (state.accounting && state.accounting.exportBatches) || [];
    container.innerHTML = `
      <div class="card" style="padding:18px;margin-bottom:20px;">
        <h2 style="margin:0 0 8px 0;font-size:16px;">Controlled External Accounting Export (Simulate — EX-001..008)</h2>
        <p style="font-size:12.5px;color:#64748B;margin:0 0 12px 0;">
          IAS remains accounting SoT. Export produces a tracked batch with status; external systems cannot silently modify Posted IAS entries. Target system remains <strong>CJ-37 Open</strong>.
        </p>
        <button type="button" class="btn btn-primary" id="btn-export-sim">Generate Simulated Export Batch</button>
      </div>

      <div class="card">
        <h2 class="card-title">Export Batch History (${batches.length})</h2>
        ${batches.length === 0
          ? '<p style="color:#64748B;font-size:13px;margin:0;">No export batches generated yet.</p>'
          : `<div class="table-scroll-container"><table class="items-table inventory-table">
              <thead><tr><th>Batch ID</th><th>Target System</th><th>Journals</th><th>Re-exported</th><th>Status</th><th>Exported By</th><th>Note</th></tr></thead>
              <tbody>
                ${batches.map(b => `
                  <tr>
                    <td><strong>${esc(b.id)}</strong></td>
                    <td>${esc(b.targetSystem)}</td>
                    <td>${b.journalCount}</td>
                    <td>${b.reExportCount}</td>
                    <td><span class="status-badge completed">${esc(b.status)}</span></td>
                    <td>${esc(b.exportedBy)}</td>
                    <td style="font-size:12px;">${esc(b.note)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;

    document.getElementById('btn-export-sim').addEventListener('click', () => {
      const res = BOP.accounting.createExportBatch({});
      if (res.ok) {
        toast('Export batch ' + res.batch.id + ' generated (' + res.batch.journalCount + ' journals).', 'success');
        render();
      } else {
        toast(res.error, 'error');
      }
    });
  }

  function currentActorRole() {
    const state = BOP.getState();
    const uid = state.session && state.session.activeUserId;
    const actor = uid && (state.users || []).find(u => u.id === uid);
    return (actor && actor.roleCode) || 'BR-01';
  }

  function render() {
    renderHeaderState();
    const container = document.getElementById('ias-main-container');
    if (!container) return;

    const tabs = document.getElementById('ias-tabs');
    const roleCode = currentActorRole();
    if (BOP.accounting.hasPermission && !BOP.accounting.hasPermission(roleCode, 'IAS-V')) {
      if (tabs) tabs.style.display = 'none';
      container.innerHTML = `<div class="empty-state" role="alert" style="padding:28px;border:1px solid #FECACA;background:#FEF2F2;border-radius:8px;">
        <h2 style="margin:0 0 8px 0;color:#991B1B;">IAS view not permitted</h2>
        <p style="margin:0;color:#7F1D1D;">Role <strong>${esc(roleCode)}</strong> does not have IAS-V access. Use Preview as / Settings to switch to an authorised persona (BR-01/02/03/04/08/09).</p>
      </div>`;
      if (typeof lucide !== 'undefined') lucide.createIcons();
      return;
    }
    if (tabs) tabs.style.display = '';

    if (activeTab === 'overview') renderOverview(container);
    else if (activeTab === 'journals') renderJournals(container);
    else if (activeTab === 'statements') renderStatements(container);
    else if (activeTab === 'ledgers') renderLedgers(container);
    else if (activeTab === 'reconciliation') renderReconciliation(container);
    else if (activeTab === 'coa') renderCoa(container);
    else if (activeTab === 'periods') renderPeriodsAndOB(container);
    else if (activeTab === 'export') renderExport(container);

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  initActorSwitcher();
  bindTabs();
  render();
});
