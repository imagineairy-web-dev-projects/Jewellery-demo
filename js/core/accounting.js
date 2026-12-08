/**
 * BOP Integrated Accounting Subsystem (IAS) — Scope A
 * Double-entry posting engine, COA, auto-posting event handlers, manual journals,
 * contra, opening balance cutover, statements, reconciliation, and export simulate.
 *
 * Authority: CJ-SPEC-IAS (PO Approved 7 Dec 2026) & BOP-IAS-CROSS-MODULE-ACCOUNTING-EVENT-CONTRACTS.
 */
(function (root) {
  'use strict';

  const BOP = (root.BOP = root.BOP || {});

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function fail(message, extra) {
    return Object.assign({ ok: false, error: message }, extra || {});
  }

  function ok(data) {
    return Object.assign({ ok: true }, data || {});
  }

  const IAS_PERMISSIONS = {
    'IAS-V': ['BR-01', 'BR-02', 'BR-03', 'BR-04', 'BR-08', 'BR-09'],
    'IAS-J': ['BR-01', 'BR-02', 'BR-08'],
    'IAS-Appr': ['BR-01', 'BR-02'],
    'IAS-Period': ['BR-01', 'BR-02'],
    'IAS-COA': ['BR-01', 'BR-02'],
    'IAS-Export': ['BR-01', 'BR-02', 'BR-08'],
    'IAS-OB': ['BR-01', 'BR-02', 'BR-08']
  };

  function resolveActor(state, options) {
    const opts = options || {};
    const users = state.users || [];
    const uid = opts.actorUserId || (state.session && state.session.activeUserId);
    const userById = uid ? users.find(function (u) { return u.id === uid; }) : null;
    const roleCode = opts.actorRoleId || (userById && userById.roleCode) || 'BR-01';
    const userName = opts.actorName || (userById && userById.name) || roleCode;
    return {
      userId: userById ? userById.id : (uid || 'SYSTEM'),
      roleCode: roleCode,
      name: userName
    };
  }

  function hasPermission(roleCode, perm) {
    const allowed = IAS_PERMISSIONS[perm] || [];
    return allowed.indexOf(roleCode) !== -1;
  }

  function assertPermission(state, options, perm, actionLabel) {
    const actor = resolveActor(state, options);
    if (!hasPermission(actor.roleCode, perm)) {
      return { allowed: false, actor: actor, error: 'Permission denied (' + perm + ') for ' + (actionLabel || 'IAS action') + ' as ' + actor.roleCode + '.' };
    }
    return { allowed: true, actor: actor };
  }

  function ensureAccounting(draft) {
    if (!draft.accounting) {
      if (typeof BOP.createSeedData === 'function') {
        const fresh = BOP.createSeedData();
        draft.accounting = fresh.accounting;
      } else {
        draft.accounting = {
          coa: [],
          periods: [],
          journals: [],
          events: [],
          openingBalanceCutover: { status: 'Incomplete', checklist: {} },
          exportBatches: [],
          auditTrail: [],
          config: { purchaseRecognitionMode: 'A', journalApprovalThreshold: 25000 }
        };
      }
    }
    if (!Array.isArray(draft.accounting.coa)) draft.accounting.coa = [];
    if (!Array.isArray(draft.accounting.periods)) draft.accounting.periods = [];
    if (!Array.isArray(draft.accounting.journals)) draft.accounting.journals = [];
    if (!Array.isArray(draft.accounting.events)) draft.accounting.events = [];
    if (!Array.isArray(draft.accounting.exportBatches)) draft.accounting.exportBatches = [];
    if (!Array.isArray(draft.accounting.auditTrail)) draft.accounting.auditTrail = [];
    if (!draft.accounting.config) draft.accounting.config = { purchaseRecognitionMode: 'A', journalApprovalThreshold: 25000 };
    if (!draft.accounting.openingBalanceCutover) {
      draft.accounting.openingBalanceCutover = {
        status: 'Incomplete',
        completedAt: null,
        completedBy: null,
        checklist: { cashBank: false, ar: false, ap: false, inventory: false, equity: false }
      };
    }
    return draft.accounting;
  }

  function nextSeriesNumber(draft, seriesKey, defaultPrefix) {
    if (!draft.counters) draft.counters = {};
    const counterKey = seriesKey + '-2026';
    const nextVal = (draft.counters[counterKey] || 0) + 1;
    draft.counters[counterKey] = nextVal;
    const prefix = (draft.config && draft.config.numberingSeries && draft.config.numberingSeries[seriesKey]) || defaultPrefix;
    return prefix + String(nextVal).padStart(4, '0');
  }

  function addAudit(acct, action, entityType, entityId, actor, details) {
    acct.auditTrail.unshift({
      id: 'IASAUD-' + String(acct.auditTrail.length + 1).padStart(5, '0'),
      at: new Date().toISOString(),
      action: action,
      entityType: entityType,
      entityId: entityId,
      actorUserId: actor ? actor.userId : 'SYSTEM',
      actorRole: actor ? actor.roleCode : 'SYSTEM',
      actorName: actor ? actor.name : 'System',
      details: details || ''
    });
  }

  function findAccount(coa, code) {
    return (coa || []).find(function (a) { return a.code === String(code); }) || null;
  }

  function resolvePeriod(periods, dateStr) {
    const d = (dateStr || todayISO()).slice(0, 10);
    return (periods || []).find(function (p) {
      return d >= p.startDate && d <= p.endDate;
    }) || null;
  }

  function checkPeriodOpen(acct, accountingDate, allowLockedForOB) {
    const period = resolvePeriod(acct.periods, accountingDate);
    if (!period) {
      return { ok: true, periodId: 'PRD-UNASSIGNED', periodName: 'Unassigned' };
    }
    if (period.status === 'Locked' && !allowLockedForOB) {
      return { ok: false, error: 'Accounting period ' + period.name + ' (' + period.id + ') is Locked (AE-007).' };
    }
    return { ok: true, periodId: period.id, periodName: period.name };
  }

  function resolveIasBankCashMaster(accountCode, requestedMasterId, state, options) {
    const s = state || BOP.getState();
    const opts = options || {};
    const requiredKind = accountCode === '1000' ? 'cash' : 'bank';
    const masters = (s.config && Array.isArray(s.config.bankCashAccounts)) ? s.config.bankCashAccounts : [];

    if (requestedMasterId) {
      const found = masters.find(function (a) { return a.id === requestedMasterId || a.code === requestedMasterId; });
      if (!found) {
        return fail('Bank/Cash Account Master not found: ' + requestedMasterId + ' (IAS-AC-11c).');
      }
      if (found.status !== 'Active') {
        return fail('Bank/Cash Account Master "' + found.name + '" is Inactive (IAS-AC-11c).');
      }
      if (found.kind !== requiredKind) {
        return fail('GL account ' + accountCode + ' requires a ' + requiredKind + ' account master, but "' + found.name + '" is ' + found.kind + ' (IAS-AC-11c).');
      }
      return ok({ id: found.id, name: found.name, code: found.code, kind: found.kind });
    }

    if (opts.requireMaster) {
      return fail('GL account ' + accountCode + ' requires an Active CM-16 Bank/Cash Account Master (AE-020a / IAS-AC-11c).');
    }

    if (masters.length > 0) {
      const candidate = masters.find(function (a) { return a.kind === requiredKind && a.status === 'Active' && a.isDefault; })
        || masters.find(function (a) { return a.kind === requiredKind && a.status === 'Active'; });
      if (!candidate) {
        return fail('No Active ' + requiredKind + ' account master configured in CM-16 (IAS-AC-11c).');
      }
      return ok({ id: candidate.id, name: candidate.name, code: candidate.code, kind: candidate.kind });
    }

    return ok(null);
  }

  /**
   * Validate journal lines against AE-001, AE-012, and Event Contracts §7.
   * mode: 'AUTO' | 'MANUAL' | 'CONTRA' | 'OB' | 'REVERSAL'
   */
  function validateLines(lines, coa, mode, reasonCode, state, options) {
    if (!Array.isArray(lines) || lines.length < 2) {
      return fail('Journal must contain at least 2 lines.');
    }

    const s = state || BOP.getState();
    let totalDr = 0;
    let totalCr = 0;
    const normalized = [];

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i] || {};
      const acct = findAccount(coa, raw.accountCode);
      if (!acct) {
        return fail('Unknown COA account code: ' + raw.accountCode);
      }
      if (acct.active === false) {
        return fail('Account ' + acct.code + ' (' + acct.name + ') is inactive (' + (acct.note || 'disabled') + ').');
      }

      const dr = round2(raw.debit || 0);
      const cr = round2(raw.credit || 0);
      if (dr < 0 || cr < 0) {
        return fail('Negative debit/credit amounts are not allowed.');
      }
      if (dr > 0 && cr > 0) {
        return fail('A single journal line cannot have both Debit and Credit > 0.');
      }
      if (dr === 0 && cr === 0) {
        return fail('Zero-amount journal line is not allowed on account ' + acct.code + '.');
      }

      // Mode-specific restrictions (AE-012 / IAS-AC-06e)
      if (mode === 'MANUAL') {
        if (acct.manualForbidden || acct.controlType === 'INVENTORY') {
          return fail('Manual journal cannot post to Inventory account ' + acct.code + ' (IAS-AC-06e). Use stock events or Opening Balance.');
        }
        if (acct.obOnly || acct.restriction === 'OB_ONLY') {
          return fail('Account ' + acct.code + ' (' + acct.name + ') is restricted to Opening Balance cutover (IAS-OB).');
        }
        if (acct.requiresParty && !raw.partyId) {
          return fail('Control account ' + acct.code + ' (' + acct.name + ') requires a partyId (IAS-AC-06e).');
        }
        if ((acct.cashClass || acct.bankClass || acct.controlType === 'TAX') && !reasonCode && !raw.reasonCode) {
          return fail('Restricted account ' + acct.code + ' (' + acct.name + ') requires an explicit reasonCode.');
        }
      } else if (mode === 'CONTRA') {
        if (!acct.cashClass && !acct.bankClass) {
          return fail('Contra voucher only allows Cash/Bank accounts (1000/1010). Invalid account: ' + acct.code);
        }
      } else if (mode === 'OB') {
        if (['Asset', 'Liability', 'Equity'].indexOf(acct.type) === -1) {
          return fail('Opening Balance journal only allows Asset, Liability, or Equity accounts. Invalid: ' + acct.code);
        }
        if (acct.requiresParty && !raw.partyId) {
          return fail('Opening Balance for ' + acct.code + ' (' + acct.name + ') requires a partyId.');
        }
      }

      let resolvedMaster = null;
      if ((acct.cashClass || acct.bankClass) && !raw.skipMasterResolveForPooledReclass) {
        const effOpts = (mode === 'MANUAL' || mode === 'CONTRA')
          ? Object.assign({}, options || {}, { requireMaster: true })
          : options;
        const mRes = resolveIasBankCashMaster(acct.code, raw.bankCashAccountId || null, s, effOpts);
        if (!mRes.ok) return mRes;
        resolvedMaster = mRes.id ? mRes : null;
      }

      totalDr = round2(totalDr + dr);
      totalCr = round2(totalCr + cr);

      normalized.push({
        lineNo: i + 1,
        accountCode: acct.code,
        accountName: acct.name,
        accountType: acct.type,
        debit: dr,
        credit: cr,
        partyType: raw.partyType || acct.requiresParty || null,
        partyId: raw.partyId || null,
        bankCashAccountId: resolvedMaster ? resolvedMaster.id : (raw.bankCashAccountId || null),
        bankCashAccountName: resolvedMaster ? resolvedMaster.name : (raw.bankCashAccountName || null),
        locationId: raw.locationId || null,
        narration: raw.narration || ''
      });
    }

    if (mode === 'CONTRA' && normalized.length >= 2) {
      const m0 = normalized[0].bankCashAccountId;
      const m1 = normalized[1].bankCashAccountId;
      if (m0 && m1 && m0 === m1) {
        return fail('Contra transfer requires different source and destination Bank/Cash Account Masters.');
      }
    }

    if (totalDr <= 0 || totalCr <= 0 || totalDr !== totalCr) {
      return fail('Unbalanced journal: Total Debits (' + totalDr + ') must equal Total Credits (' + totalCr + ') (AE-001 / IAS-AC-01).');
    }

    return ok({ lines: normalized, totalDebit: totalDr, totalCredit: totalCr });
  }

  // =========================================================================
  // COA & PERIOD MANAGEMENT
  // =========================================================================

  function getCOA() {
    const state = BOP.getState();
    return BOP.deepClone((state.accounting && state.accounting.coa) || []);
  }

  function upsertAccount(input, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-COA', 'maintain COA');
    if (!perm.allowed) return fail(perm.error);

    const code = String(input && input.code ? input.code : '').trim();
    const name = String(input && input.name ? input.name : '').trim();
    const type = String(input && input.type ? input.type : '').trim();
    if (!code || !name || ['Asset', 'Liability', 'Equity', 'Income', 'Expenses', 'Expense', 'COGS'].indexOf(type) === -1) {
      return fail('Valid account code, name, and type (Asset/Liability/Equity/Income/Expense/COGS) are required.');
    }
    const normalizedType = type === 'Expenses' ? 'Expense' : type;

    let saved = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const existing = findAccount(acct.coa, code);
      if (existing) {
        if (existing.system && input.active === false) {
          throw new Error('Cannot deactivate system control account ' + code);
        }
        existing.name = name;
        existing.note = input.note !== undefined ? input.note : existing.note;
        if (typeof input.active === 'boolean') existing.active = input.active;
        saved = BOP.deepClone(existing);
        addAudit(acct, 'COA_UPDATE', 'Account', code, perm.actor, 'Updated ' + code + ' ' + name);
      } else {
        const created = {
          code: code,
          name: name,
          type: normalizedType,
          restriction: input.restriction || 'Allowed',
          active: input.active !== false,
          system: false,
          note: input.note || ''
        };
        acct.coa.push(created);
        saved = BOP.deepClone(created);
        addAudit(acct, 'COA_CREATE', 'Account', code, perm.actor, 'Created ' + code + ' ' + name);
      }
    });
    return ok({ account: saved });
  }

  function getPeriods() {
    const state = BOP.getState();
    return BOP.deepClone((state.accounting && state.accounting.periods) || []);
  }

  function setPeriodLock(periodId, lock, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-Period', lock ? 'lock period' : 'unlock period');
    if (!perm.allowed) return fail(perm.error);

    const acctRead = state.accounting || {};
    const target = (acctRead.periods || []).find(function (p) { return p.id === periodId; });
    if (!target) return fail('Accounting period not found: ' + periodId);

    if (lock) {
      const unresolved = (acctRead.events || []).filter(function (e) {
        return (e.status === 'Pending' || e.status === 'Failed') && e.accountingDate >= target.startDate && e.accountingDate <= target.endDate;
      });
      if (unresolved.length > 0 && !(options && options.acceptExceptions)) {
        return fail('Period ' + target.name + ' has ' + unresolved.length + ' Pending/Failed accounting event(s). Resolve or pass acceptExceptions:true.');
      }
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const p = acct.periods.find(function (x) { return x.id === periodId; });
      p.status = lock ? 'Locked' : 'Open';
      p.lockedAt = lock ? new Date().toISOString() : null;
      p.lockedBy = lock ? perm.actor.name : null;
      updated = BOP.deepClone(p);
      addAudit(acct, lock ? 'PERIOD_LOCK' : 'PERIOD_UNLOCK', 'Period', periodId, perm.actor, p.name + ' -> ' + p.status);
    });

    return ok({ period: updated });
  }

  // =========================================================================
  // AUTO-POSTING EVENT ENGINE (P1 - P4, P9)
  // =========================================================================

  function modeToCashOrBankAccount(mode) {
    const m = String(mode || 'Cash').toLowerCase();
    return m === 'cash' ? '1000' : '1010';
  }

  function mapExpenseAccount(expense) {
    if (expense.locationId === 'HEAD_OFFICE' || expense.scope === 'HO') {
      return '6100';
    }
    const cat = String(expense.category || '').toLowerCase();
    if (cat.indexOf('rent') !== -1 || cat.indexOf('util') !== -1) return '6010';
    if (cat.indexOf('staff') !== -1 || cat.indexOf('salary') !== -1 || cat.indexOf('ops') !== -1) return '6020';
    return '6000';
  }

  function buildPostingForEvent(event, acct) {
    const type = event.eventType;
    const p = event.payload || {};
    const locId = event.storeOrHo || p.locationId || 'HEAD_OFFICE';

    if (type === 'SALE-FINAL') {
      const lines = [];
      const tenderLines = Array.isArray(p.tenderLines) ? p.tenderLines : [];
      let tendered = 0;
      tenderLines.forEach(function (tl) {
        const amt = round2(tl.amount || 0);
        if (amt > 0) {
          tendered = round2(tendered + amt);
          lines.push({
            accountCode: modeToCashOrBankAccount(tl.mode),
            debit: amt,
            credit: 0,
            bankCashAccountId: tl.bankCashAccountId || null,
            bankCashAccountName: tl.bankCashAccountName || null,
            locationId: locId,
            narration: 'Sale tender (' + tl.mode + ')'
          });
        }
      });

      const grandTotal = round2(p.grandTotal || 0);
      const arAmt = round2(grandTotal - tendered);
      if (arAmt > 0.009) {
        if (!p.customerId) {
          return fail('AR balance on SALE-FINAL requires customerId.');
        }
        lines.push({
          accountCode: '1100',
          debit: arAmt,
          credit: 0,
          partyType: 'Customer',
          partyId: p.customerId,
          locationId: locId,
          narration: 'Customer Receivable (' + (p.settlementClass || 'PARTIAL') + ')'
        });
      }

      const subtotal = round2(p.subtotal || 0);
      const discountAmt = round2(p.discountAmount || 0);
      const taxAmt = round2(p.taxAmount || 0);

      if (subtotal > 0) {
        lines.push({ accountCode: '4000', debit: 0, credit: subtotal, locationId: locId, narration: 'Sales revenue' });
      }
      if (discountAmt > 0) {
        lines.push({ accountCode: '4200', debit: discountAmt, credit: 0, locationId: locId, narration: 'Sales discount' });
      }
      if (taxAmt > 0) {
        lines.push({ accountCode: '2100', debit: 0, credit: taxAmt, locationId: locId, narration: 'Tax payable on sale' });
      }

      const cogs = round2(p.cogsTotal || 0);
      if (cogs > 0) {
        lines.push({ accountCode: '5000', debit: cogs, credit: 0, locationId: locId, narration: 'FIFO COGS' });
        lines.push({ accountCode: '1200', debit: 0, credit: cogs, locationId: locId, narration: 'Inventory reduction on sale' });
      }

      return ok({ voucherType: 'Sales', narration: 'Auto Sales Voucher for ' + event.sourceDocumentId, lines: lines });
    }

    if (type === 'RETURN-COMPLETE') {
      const lines = [];
      const grossRet = round2(p.grossReturnSubtotal || 0);
      const discRev = round2(p.discountReversed || 0);
      const taxRev = round2(p.taxReversed || 0);
      const refundAmt = round2(p.refundAmount || 0);
      const arAdj = round2(p.arAdjustment || 0);
      const availCogs = round2(p.availableCogsReversed || 0);

      if (grossRet > 0) {
        lines.push({ accountCode: '4100', debit: grossRet, credit: 0, locationId: locId, narration: 'Sales return (gross)' });
      }
      if (discRev > 0) {
        lines.push({ accountCode: '4200', debit: 0, credit: discRev, locationId: locId, narration: 'Discount reversal per snapshot' });
      }
      if (taxRev > 0) {
        lines.push({ accountCode: '2100', debit: taxRev, credit: 0, locationId: locId, narration: 'Tax reversal per snapshot' });
      }
      if (arAdj > 0) {
        if (!p.customerId) return fail('AR adjustment on RETURN-COMPLETE requires customerId.');
        lines.push({ accountCode: '1100', debit: 0, credit: arAdj, partyType: 'Customer', partyId: p.customerId, locationId: locId, narration: 'AR reduction on return' });
      }
      if (refundAmt > 0) {
        lines.push({
          accountCode: modeToCashOrBankAccount(p.refundMode || 'Cash'),
          debit: 0,
          credit: refundAmt,
          bankCashAccountId: p.refundBankCashAccountId || p.bankCashAccountId || null,
          bankCashAccountName: p.refundBankCashAccountName || p.bankCashAccountName || null,
          locationId: locId,
          narration: 'Cash refund on return (no second revenue cut)'
        });
      }
      if (availCogs > 0) {
        lines.push({ accountCode: '1200', debit: availCogs, credit: 0, locationId: locId, narration: 'Available stock restock (PL-030)' });
        lines.push({ accountCode: '5000', debit: 0, credit: availCogs, locationId: locId, narration: 'COGS reversal for Available return' });
      }
      if (lines.length === 0) {
        return ok({ skip: true, reason: 'Zero-value return snapshot' });
      }
      return ok({ voucherType: 'Sales', narration: 'Auto Return Voucher for ' + event.sourceDocumentId, lines: lines });
    }

    if (type === 'GRN-COMPLETE') {
      const totalValue = round2(p.totalValue || 0);
      if (totalValue <= 0) return ok({ skip: true, reason: 'Zero-value GRN' });
      if (!p.supplierId) return fail('GRN-COMPLETE requires supplierId.');
      // DEC-NEW-10 Assumed Option A: Dr Inventory (1200), Cr Supplier Payables (2000)
      const creditAccount = (acct.config && acct.config.purchaseRecognitionMode === 'B') ? '2010' : '2000';
      return ok({
        voucherType: 'Purchase',
        narration: 'Auto Purchase Voucher (DEC-NEW-10 Assumed A) for ' + event.sourceDocumentId,
        lines: [
          { accountCode: '1200', debit: totalValue, credit: 0, locationId: locId, narration: 'Inventory received on GRN' },
          { accountCode: creditAccount, debit: 0, credit: totalValue, partyType: 'Supplier', partyId: p.supplierId, locationId: locId, narration: 'Supplier payable recognised at GRN' }
        ]
      });
    }

    if (type === 'RCPT') {
      if (p.embeddedInSaleId) {
        return ok({ skip: true, reason: 'Embedded in SALE-FINAL (' + p.embeddedInSaleId + ') — SR-03 skipped to prevent duplicate cash/revenue.' });
      }
      const amt = round2(p.amount || 0);
      if (amt <= 0) return fail('RCPT amount must be > 0.');
      if (!p.customerId) return fail('Standalone RCPT requires customerId.');
      return ok({
        voucherType: 'Receipt',
        narration: 'Auto Receipt Voucher for ' + event.sourceDocumentId,
        lines: [
          { accountCode: modeToCashOrBankAccount(p.mode || 'Cash'), debit: amt, credit: 0, bankCashAccountId: p.bankCashAccountId || null, bankCashAccountName: p.bankCashAccountName || null, locationId: locId, narration: 'Customer receipt (' + (p.mode || 'Cash') + ')' },
          { accountCode: '1100', debit: 0, credit: amt, partyType: 'Customer', partyId: p.customerId, locationId: locId, narration: 'Clear Customer AR (SR-04)' }
        ]
      });
    }

    if (type === 'SUP-PAY') {
      const amt = round2(p.amount || 0);
      if (amt <= 0) return fail('SUP-PAY amount must be > 0.');
      if (!p.supplierId) return fail('SUP-PAY requires supplierId.');
      return ok({
        voucherType: 'Payment',
        narration: 'Auto Supplier Payment Voucher for ' + event.sourceDocumentId,
        lines: [
          { accountCode: '2000', debit: amt, credit: 0, partyType: 'Supplier', partyId: p.supplierId, locationId: locId, narration: 'Supplier payable settlement' },
          { accountCode: modeToCashOrBankAccount(p.mode || 'Bank Transfer'), debit: 0, credit: amt, bankCashAccountId: p.bankCashAccountId || null, bankCashAccountName: p.bankCashAccountName || null, locationId: locId, narration: 'Payment outflow (' + (p.mode || 'Bank Transfer') + ')' }
        ]
      });
    }

    if (type === 'EXP-REC') {
      const amt = round2(p.amount || 0);
      if (amt <= 0) return fail('EXP-REC amount must be > 0.');
      const expAcct = mapExpenseAccount(p);
      const isPaid = p.status === 'Paid';
      const crAcct = isPaid ? modeToCashOrBankAccount(p.mode || 'Cash') : '2500';
      return ok({
        voucherType: 'Payment',
        narration: 'Auto Expense Recognition (' + (isPaid ? 'Paid' : 'Unpaid') + ') for ' + event.sourceDocumentId,
        lines: [
          { accountCode: expAcct, debit: amt, credit: 0, locationId: locId, narration: p.category || 'Operating expense' },
          { accountCode: crAcct, debit: 0, credit: amt, bankCashAccountId: isPaid ? (p.bankCashAccountId || null) : null, bankCashAccountName: isPaid ? (p.bankCashAccountName || null) : null, locationId: locId, narration: isPaid ? 'Immediate cash/bank settlement' : 'Unpaid expense accrual (OF-023)' }
        ]
      });
    }

    if (type === 'EXP-PAID') {
      if (p.wasPaidAtCreate) {
        return ok({ skip: true, reason: 'Expense already paid at EXP-REC — no second entry (OF-023).' });
      }
      const amt = round2(p.amount || 0);
      if (amt <= 0) return fail('EXP-PAID amount must be > 0.');
      return ok({
        voucherType: 'Payment',
        narration: 'Auto Expense Settlement (clears accrual) for ' + event.sourceDocumentId,
        lines: [
          { accountCode: '2500', debit: amt, credit: 0, locationId: locId, narration: 'Clear unpaid expense accrual (OF-023)' },
          { accountCode: modeToCashOrBankAccount(p.mode || 'Cash'), debit: 0, credit: amt, bankCashAccountId: p.bankCashAccountId || null, bankCashAccountName: p.bankCashAccountName || null, locationId: locId, narration: 'Cash/bank outflow on expense Paid' }
        ]
      });
    }

    if (type === 'STOCK-ADJ' || type === 'STOCK-DAMAGED' || type === 'STOCK-COUNT') {
      const val = round2(p.valueDelta || 0);
      if (val === 0) return ok({ skip: true, reason: 'Zero inventory value impact' });
      const absVal = Math.abs(val);
      const lines = val < 0
        ? [
            { accountCode: '5100', debit: absVal, credit: 0, locationId: locId, narration: p.reason || 'Inventory write-off / adjustment' },
            { accountCode: '1200', debit: 0, credit: absVal, locationId: locId, narration: 'Inventory value reduction' }
          ]
        : [
            { accountCode: '1200', debit: absVal, credit: 0, locationId: locId, narration: 'Inventory value increase' },
            { accountCode: '5100', debit: 0, credit: absVal, locationId: locId, narration: p.reason || 'Inventory count surplus' }
          ];
      return ok({ voucherType: 'Journal', narration: 'Auto Stock Value Adjustment for ' + event.sourceDocumentId, lines: lines });
    }

    if (type === 'STOCK-TRANSFER') {
      return ok({ skip: true, reason: 'Inter-location transfer has no P&L or net org inventory value impact (IAS-AC-13).' });
    }

    return fail('Unsupported accounting eventType: ' + type);
  }

  function processEventInDraft(draft, eventInput, actor) {
    const acct = ensureAccounting(draft);
    const key = eventInput.idempotencyKey || (eventInput.sourceModule + '+' + eventInput.sourceDocumentId + '+' + eventInput.eventType);
    const existing = acct.events.find(function (e) { return e.idempotencyKey === key; });

    if (existing && (existing.status === 'Posted' || existing.status === 'Skipped')) {
      return ok({ idempotent: true, status: existing.status, eventId: existing.id, journalId: existing.journalId || null });
    }

    const evt = existing || {
      id: nextSeriesNumber(draft, 'IASEVT', 'IASEVT-'),
      idempotencyKey: key,
      sourceModule: eventInput.sourceModule,
      sourceDocumentId: eventInput.sourceDocumentId,
      eventType: eventInput.eventType,
      accountingDate: (eventInput.accountingDate || todayISO()).slice(0, 10),
      storeOrHo: eventInput.storeOrHo || 'HEAD_OFFICE',
      payload: eventInput.payload || {},
      status: 'Pending',
      attempts: 0,
      lastError: null,
      journalId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (!existing) {
      acct.events.unshift(evt);
    } else {
      evt.accountingDate = (eventInput.accountingDate || evt.accountingDate || todayISO()).slice(0, 10);
      evt.payload = eventInput.payload || evt.payload;
    }

    evt.attempts += 1;
    evt.updatedAt = new Date().toISOString();

    if (eventInput.simulateFailure) {
      evt.status = 'Failed';
      evt.lastError = eventInput.simulateFailure;
      return fail(evt.lastError, { failed: true, eventId: evt.id });
    }

    const periodCheck = checkPeriodOpen(acct, evt.accountingDate, false);
    if (!periodCheck.ok) {
      evt.status = 'Failed';
      evt.lastError = periodCheck.error;
      return fail(periodCheck.error, { failed: true, eventId: evt.id });
    }

    const built = buildPostingForEvent(evt, acct);
    if (!built.ok) {
      evt.status = 'Failed';
      evt.lastError = built.error;
      return fail(built.error, { failed: true, eventId: evt.id });
    }

    if (built.skip) {
      evt.status = 'Skipped';
      evt.lastError = null;
      evt.note = built.reason;
      return ok({ status: 'Skipped', eventId: evt.id, note: built.reason });
    }

    const val = validateLines(built.lines, acct.coa, 'AUTO', null, draft);
    if (!val.ok) {
      evt.status = 'Failed';
      evt.lastError = val.error;
      return fail(val.error, { failed: true, eventId: evt.id });
    }

    const jNum = nextSeriesNumber(draft, 'JV', 'JV-2026-');
    const journal = {
      id: jNum,
      voucherNumber: jNum,
      voucherType: built.voucherType,
      mode: 'AUTO',
      status: 'Posted',
      accountingDate: evt.accountingDate,
      periodId: periodCheck.periodId,
      storeOrHo: evt.storeOrHo,
      narration: built.narration,
      sourceModule: evt.sourceModule,
      sourceDocumentId: evt.sourceDocumentId,
      eventType: evt.eventType,
      idempotencyKey: key,
      lines: val.lines,
      totalDebit: val.totalDebit,
      totalCredit: val.totalCredit,
      createdBy: actor ? actor.name : 'System Auto-Post',
      postedBy: actor ? actor.name : 'System Auto-Post',
      createdAt: new Date().toISOString(),
      postedAt: new Date().toISOString()
    };

    acct.journals.unshift(journal);
    evt.status = 'Posted';
    evt.lastError = null;
    evt.journalId = journal.id;
    addAudit(acct, 'AUTO_POST', 'Journal', journal.id, actor, key);

    return ok({ status: 'Posted', eventId: evt.id, journalId: journal.id, journal: BOP.deepClone(journal) });
  }

  function emitAccountingEvent(eventInput, options) {
    const state = BOP.getState();
    const actor = resolveActor(state, options);
    let result = null;
    BOP.updateState(function (draft) {
      result = processEventInDraft(draft, eventInput, actor);
    });
    return result;
  }

  function retryFailedEvent(eventId, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-J', 'retry failed accounting event');
    if (!perm.allowed) return fail(perm.error);

    const existing = ((state.accounting && state.accounting.events) || []).find(function (e) { return e.id === eventId; });
    if (!existing) return fail('Accounting event not found: ' + eventId);

    let result = null;
    BOP.updateState(function (draft) {
      result = processEventInDraft(draft, {
        idempotencyKey: existing.idempotencyKey,
        sourceModule: existing.sourceModule,
        sourceDocumentId: existing.sourceDocumentId,
        eventType: existing.eventType,
        accountingDate: existing.accountingDate,
        storeOrHo: existing.storeOrHo,
        payload: existing.payload
      }, perm.actor);
    });
    return result;
  }

  // =========================================================================
  // MANUAL JOURNAL, CONTRA, OPENING BALANCE & REVERSAL (P5)
  // =========================================================================

  function createManualJournal(input, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-J', 'create manual journal');
    if (!perm.allowed) return fail(perm.error);

    const acctRead = state.accounting || {};
    const val = validateLines(input.lines, acctRead.coa || [], 'MANUAL', input.reasonCode, state, { requireMaster: true });
    if (!val.ok) return val;

    const accountingDate = (input.accountingDate || todayISO()).slice(0, 10);
    const periodCheck = checkPeriodOpen(acctRead, accountingDate, false);
    if (!periodCheck.ok) return fail(periodCheck.error);

    const threshold = (acctRead.config && acctRead.config.journalApprovalThreshold) || 25000;
    const requiresApproval = val.totalDebit > threshold;
    const postNow = Boolean(input.postNow);

    if (postNow && requiresApproval) {
      return fail('Manual journal amount (' + val.totalDebit + ') exceeds demo threshold (' + threshold + '). Save as Pending Approval for IAS-Appr (AE-009).');
    }

    let created = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const jNum = nextSeriesNumber(draft, 'JV', 'JV-2026-');
      const status = postNow ? 'Posted' : (input.submitForApproval || requiresApproval ? 'Pending Approval' : 'Draft');
      const journal = {
        id: jNum,
        voucherNumber: jNum,
        voucherType: 'Journal',
        mode: 'MANUAL',
        status: status,
        accountingDate: accountingDate,
        periodId: periodCheck.periodId,
        storeOrHo: input.storeOrHo || 'HEAD_OFFICE',
        narration: input.narration || 'Manual Journal',
        reasonCode: input.reasonCode || '',
        lines: val.lines,
        totalDebit: val.totalDebit,
        totalCredit: val.totalCredit,
        createdByUserId: perm.actor.userId,
        createdBy: perm.actor.name,
        postedBy: status === 'Posted' ? perm.actor.name : null,
        createdAt: new Date().toISOString(),
        postedAt: status === 'Posted' ? new Date().toISOString() : null
      };
      acct.journals.unshift(journal);
      addAudit(acct, 'MANUAL_JOURNAL_' + status.toUpperCase().replace(/\s+/g, '_'), 'Journal', journal.id, perm.actor, journal.narration);
      created = BOP.deepClone(journal);
    });

    return ok({ journal: created });
  }

  function approveAndPostManualJournal(journalId, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-Appr', 'approve and post journal');
    if (!perm.allowed) return fail(perm.error);

    const acctRead = state.accounting || {};
    const target = (acctRead.journals || []).find(function (j) { return j.id === journalId; });
    if (!target) return fail('Journal not found: ' + journalId);
    if (target.status === 'Posted' || target.status === 'Reversed') {
      return fail('Journal ' + journalId + ' is already ' + target.status + '.');
    }
    if (target.createdByUserId && target.createdByUserId === perm.actor.userId) {
      return fail('SoD violation: creator cannot approve their own manual journal (Event Contracts §7.3).');
    }

    const periodCheck = checkPeriodOpen(acctRead, target.accountingDate, false);
    if (!periodCheck.ok) return fail(periodCheck.error);

    const val = validateLines(target.lines, acctRead.coa || [], target.mode === 'CONTRA' ? 'CONTRA' : (target.mode === 'OB' ? 'OB' : 'MANUAL'), target.reasonCode);
    if (!val.ok) return val;

    let updated = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const j = acct.journals.find(function (x) { return x.id === journalId; });
      j.status = 'Posted';
      j.approvedBy = perm.actor.name;
      j.approvedByUserId = perm.actor.userId;
      j.postedBy = perm.actor.name;
      j.postedAt = new Date().toISOString();
      addAudit(acct, 'JOURNAL_APPROVE_POST', 'Journal', j.id, perm.actor, 'Approved & posted');
      updated = BOP.deepClone(j);
    });

    return ok({ journal: updated });
  }

  function createAndPostContra(input, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-J', 'create contra voucher');
    if (!perm.allowed) return fail(perm.error);

    const amt = round2(input.amount || 0);
    if (amt <= 0) return fail('Contra amount must be > 0.');
    const lines = [
      {
        accountCode: input.toAccountCode,
        debit: amt,
        credit: 0,
        bankCashAccountId: input.toBankCashAccountId || null,
        locationId: input.storeOrHo || 'HEAD_OFFICE',
        narration: input.narration || 'Contra deposit/transfer'
      },
      {
        accountCode: input.fromAccountCode,
        debit: 0,
        credit: amt,
        bankCashAccountId: input.fromBankCashAccountId || null,
        locationId: input.storeOrHo || 'HEAD_OFFICE',
        narration: input.narration || 'Contra withdrawal/transfer'
      }
    ];
    const acctRead = state.accounting || {};
    const val = validateLines(lines, acctRead.coa || [], 'CONTRA', null, state, { requireMaster: true });
    if (!val.ok) return val;

    const accountingDate = (input.accountingDate || todayISO()).slice(0, 10);
    const periodCheck = checkPeriodOpen(acctRead, accountingDate, false);
    if (!periodCheck.ok) return fail(periodCheck.error);

    let created = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const cNum = nextSeriesNumber(draft, 'CNT', 'CNT-2026-');
      const journal = {
        id: cNum,
        voucherNumber: cNum,
        voucherType: 'Contra',
        mode: 'CONTRA',
        status: 'Posted',
        accountingDate: accountingDate,
        periodId: periodCheck.periodId,
        storeOrHo: input.storeOrHo || 'HEAD_OFFICE',
        narration: input.narration || ('Contra ' + input.fromAccountCode + ' -> ' + input.toAccountCode),
        lines: val.lines,
        totalDebit: val.totalDebit,
        totalCredit: val.totalCredit,
        createdByUserId: perm.actor.userId,
        createdBy: perm.actor.name,
        postedBy: perm.actor.name,
        createdAt: new Date().toISOString(),
        postedAt: new Date().toISOString()
      };
      acct.journals.unshift(journal);
      addAudit(acct, 'CONTRA_POST', 'Journal', journal.id, perm.actor, journal.narration);
      created = BOP.deepClone(journal);
    });

    return ok({ journal: created });
  }

  function reverseJournal(journalId, reason, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-J', 'reverse posted journal');
    if (!perm.allowed) return fail(perm.error);

    if (!reason || !String(reason).trim()) {
      return fail('Reversal reason is mandatory (AE-002).');
    }

    const acctRead = state.accounting || {};
    const orig = (acctRead.journals || []).find(function (j) { return j.id === journalId; });
    if (!orig) return fail('Journal not found: ' + journalId);
    if (orig.status !== 'Posted') {
      return fail('Only Posted journals can be reversed. Current status: ' + orig.status);
    }

    const revDate = (options && options.reversalDate) || todayISO();
    const periodCheck = checkPeriodOpen(acctRead, revDate, false);
    if (!periodCheck.ok) return fail(periodCheck.error);

    let revJournal = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const target = acct.journals.find(function (j) { return j.id === journalId; });
      const revNum = nextSeriesNumber(draft, 'JV', 'JV-2026-');
      const revLines = target.lines.map(function (l, idx) {
        return {
          lineNo: idx + 1,
          accountCode: l.accountCode,
          accountName: l.accountName,
          accountType: l.accountType,
          debit: l.credit,
          credit: l.debit,
          partyType: l.partyType || null,
          partyId: l.partyId || null,
          bankCashAccountId: l.bankCashAccountId || null,
          bankCashAccountName: l.bankCashAccountName || null,
          locationId: l.locationId || null,
          narration: 'Reversal of ' + target.id + ': ' + (l.narration || '')
        };
      });

      const rev = {
        id: revNum,
        voucherNumber: revNum,
        voucherType: target.voucherType,
        mode: 'REVERSAL',
        status: 'Posted',
        accountingDate: revDate,
        periodId: periodCheck.periodId,
        storeOrHo: target.storeOrHo,
        narration: 'Reversal of ' + target.id + ' — ' + String(reason).trim(),
        reversesJournalId: target.id,
        lines: revLines,
        totalDebit: target.totalCredit,
        totalCredit: target.totalDebit,
        createdByUserId: perm.actor.userId,
        createdBy: perm.actor.name,
        postedBy: perm.actor.name,
        createdAt: new Date().toISOString(),
        postedAt: new Date().toISOString()
      };

      target.status = 'Reversed';
      target.reversedById = rev.id;
      target.reversedAt = rev.postedAt;
      target.reversalReason = String(reason).trim();

      acct.journals.unshift(rev);
      addAudit(acct, 'JOURNAL_REVERSE', 'Journal', target.id, perm.actor, 'Reversed by ' + rev.id + ': ' + reason);
      revJournal = BOP.deepClone(rev);
    });

    return ok({ reversingJournal: revJournal, originalJournalId: journalId });
  }

  function createOpeningBalanceJournal(input, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-OB', 'post opening balance');
    if (!perm.allowed) return fail(perm.error);

    const acctRead = state.accounting || {};
    const val = validateLines(input.lines, acctRead.coa || [], 'OB', null, state, { requireMaster: Boolean(input.requireMaster) });
    if (!val.ok) return val;

    const accountingDate = (input.accountingDate || todayISO()).slice(0, 10);
    const periodCheck = checkPeriodOpen(acctRead, accountingDate, true);

    let created = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const obNum = nextSeriesNumber(draft, 'OB', 'OB-2026-');
      const journal = {
        id: obNum,
        voucherNumber: obNum,
        voucherType: 'Opening Balance',
        mode: 'OB',
        status: 'Posted',
        accountingDate: accountingDate,
        periodId: periodCheck.periodId,
        storeOrHo: 'HEAD_OFFICE',
        narration: input.narration || 'Opening Balance Cutover Journal',
        lines: val.lines,
        totalDebit: val.totalDebit,
        totalCredit: val.totalCredit,
        createdByUserId: perm.actor.userId,
        createdBy: perm.actor.name,
        postedBy: perm.actor.name,
        createdAt: new Date().toISOString(),
        postedAt: new Date().toISOString()
      };
      acct.journals.unshift(journal);
      addAudit(acct, 'OB_JOURNAL_POST', 'Journal', journal.id, perm.actor, journal.narration);
      created = BOP.deepClone(journal);
    });

    return ok({ journal: created });
  }

  function updateOpeningBalanceCutover(checklistPatch, markComplete, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-OB', 'update opening balance cutover');
    if (!perm.allowed) return fail(perm.error);

    let cutover = null;
    let err = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const ob = acct.openingBalanceCutover;
      ob.checklist = Object.assign({}, ob.checklist, checklistPatch || {});
      if (markComplete) {
        const c = ob.checklist;
        if (!(c.cashBank && c.ar && c.ap && c.inventory && c.equity)) {
          err = 'All cutover checklist items (cashBank, ar, ap, inventory, equity) must be confirmed before marking OB Complete (AE-021).';
          return;
        }
        ob.status = 'Complete';
        ob.completedAt = new Date().toISOString();
        ob.completedBy = perm.actor.name;
        addAudit(acct, 'OB_CUTOVER_COMPLETE', 'Cutover', 'OB', perm.actor, 'Marked OB cutover Complete');
      } else if (markComplete === false) {
        ob.status = 'Incomplete';
        ob.completedAt = null;
        ob.completedBy = null;
      }
      cutover = BOP.deepClone(ob);
    });

    if (err) return fail(err);
    return ok({ openingBalanceCutover: cutover });
  }

  // =========================================================================
  // LEDGERS, STATEMENTS & RECONCILIATION (P6)
  // =========================================================================

  function getPostedJournals(filters) {
    const state = BOP.getState();
    const f = filters || {};
    const journals = (state.accounting && state.accounting.journals) || [];
    return journals.filter(function (j) {
      // Both Posted and Reversed journals were posted to books; Reversed + its linked REVERSAL net to 0 (AE-002).
      if (j.status !== 'Posted' && j.status !== 'Reversed') return false;
      if (f.fromDate && j.accountingDate < f.fromDate) return false;
      if (f.toDate && j.accountingDate > f.toDate) return false;
      if (f.locationId && f.locationId !== 'ALL' && j.storeOrHo !== f.locationId) return false;
      return true;
    });
  }

  function getTrialBalance(filters) {
    const state = BOP.getState();
    const coa = (state.accounting && state.accounting.coa) || [];
    const posted = getPostedJournals(filters);
    const map = {};

    coa.forEach(function (a) {
      map[a.code] = {
        accountCode: a.code,
        accountName: a.name,
        accountType: a.type,
        debit: 0,
        credit: 0,
        netBalance: 0
      };
    });

    posted.forEach(function (j) {
      (j.lines || []).forEach(function (l) {
        if (!map[l.accountCode]) {
          map[l.accountCode] = { accountCode: l.accountCode, accountName: l.accountName, accountType: l.accountType, debit: 0, credit: 0, netBalance: 0 };
        }
        map[l.accountCode].debit = round2(map[l.accountCode].debit + (l.debit || 0));
        map[l.accountCode].credit = round2(map[l.accountCode].credit + (l.credit || 0));
      });
    });

    const rows = Object.keys(map).sort().map(function (code) {
      const r = map[code];
      r.netBalance = round2(r.debit - r.credit);
      return r;
    }).filter(function (r) { return r.debit > 0 || r.credit > 0; });

    const totalDebit = round2(rows.reduce(function (s, r) { return s + r.debit; }, 0));
    const totalCredit = round2(rows.reduce(function (s, r) { return s + r.credit; }, 0));

    return {
      rows: rows,
      totalDebit: totalDebit,
      totalCredit: totalCredit,
      isBalanced: totalDebit === totalCredit,
      postedJournalCount: posted.length
    };
  }

  function getGeneralLedger(filters) {
    const f = filters || {};
    const posted = getPostedJournals(f).slice().reverse();
    const entries = [];
    let running = 0;

    posted.forEach(function (j) {
      (j.lines || []).forEach(function (l) {
        if (f.accountCode && l.accountCode !== f.accountCode) return;
        if (f.partyType && l.partyType !== f.partyType) return;
        if (f.partyId && l.partyId !== f.partyId) return;
        if (f.bankCashAccountId && f.bankCashAccountId !== 'ALL') {
          if (f.bankCashAccountId === 'UNALLOCATED') {
            if (l.bankCashAccountId) return;
          } else if (l.bankCashAccountId !== f.bankCashAccountId) {
            return;
          }
        }
        running = round2(running + (l.debit || 0) - (l.credit || 0));
        entries.push({
          journalId: j.id,
          voucherNumber: j.voucherNumber,
          voucherType: j.voucherType,
          accountingDate: j.accountingDate,
          sourceModule: j.sourceModule || 'IAS',
          sourceDocumentId: j.sourceDocumentId || j.id,
          accountCode: l.accountCode,
          accountName: l.accountName,
          partyType: l.partyType,
          partyId: l.partyId,
          bankCashAccountId: l.bankCashAccountId || null,
          bankCashAccountName: l.bankCashAccountName || null,
          debit: l.debit,
          credit: l.credit,
          runningBalance: running,
          narration: l.narration || j.narration
        });
      });
    });

    return { entries: entries, closingBalance: running };
  }

  /**
   * IAS-AC-11c / DEC-NEW-08a Option A:
   * Per-master Cash Book (1000) / Bank Book (1010) summary whose sum equals the control GL total.
   */
  function getCashBankMasterSummary(accountCode, filters) {
    const code = accountCode === '1010' ? '1010' : '1000';
    const kind = code === '1000' ? 'cash' : 'bank';
    const state = BOP.getState();
    const masters = ((state.config && state.config.bankCashAccounts) || []).filter(function (a) {
      return a.kind === kind;
    });
    const f = Object.assign({}, filters || {}, { accountCode: code, bankCashAccountId: 'ALL' });
    const gl = getGeneralLedger(f);

    const byMaster = {};
    masters.forEach(function (m) {
      byMaster[m.id] = {
        masterId: m.id,
        code: m.code,
        name: m.name,
        kind: m.kind,
        status: m.status,
        isDefault: Boolean(m.isDefault),
        debit: 0,
        credit: 0,
        netBalance: 0,
        entryCount: 0
      };
    });

    const unallocated = {
      masterId: 'UNALLOCATED',
      code: 'POOLED',
      name: 'Pooled / Unallocated (Pre-Cutover)',
      kind: kind,
      status: 'Pooled',
      isDefault: false,
      debit: 0,
      credit: 0,
      netBalance: 0,
      entryCount: 0
    };

    gl.entries.forEach(function (e) {
      const bucket = (e.bankCashAccountId && byMaster[e.bankCashAccountId]) ? byMaster[e.bankCashAccountId] : unallocated;
      bucket.debit = round2(bucket.debit + (e.debit || 0));
      bucket.credit = round2(bucket.credit + (e.credit || 0));
      bucket.netBalance = round2(bucket.debit - bucket.credit);
      bucket.entryCount += 1;
    });

    const rows = Object.keys(byMaster).map(function (k) { return byMaster[k]; });
    if (unallocated.entryCount > 0 || unallocated.netBalance !== 0) {
      rows.push(unallocated);
    }

    const detailTotal = round2(rows.reduce(function (s, r) { return s + r.netBalance; }, 0));
    const controlTotal = round2(gl.closingBalance);

    return {
      accountCode: code,
      kind: kind,
      rows: rows,
      unallocatedBalance: unallocated.netBalance,
      detailTotal: detailTotal,
      controlTotal: controlTotal,
      reconcilesToControl: detailTotal === controlTotal
    };
  }

  /**
   * CFG-029 / AE-020b / IAS-AC-11d:
   * Attribute historical pooled (unallocated) Cash/Bank control balance to ONE designated Active master
   * via a balanced Opening Balance cutover reclassification journal (no silent split across invented masters).
   */
  function attributePooledBalanceToMaster(input, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-OB', 'attribute pooled cash/bank balance to master');
    if (!perm.allowed) return fail(perm.error);

    const accountCode = (input && input.accountCode === '1010') ? '1010' : '1000';
    const summary = getCashBankMasterSummary(accountCode);
    const pooled = round2(summary.unallocatedBalance);
    if (Math.abs(pooled) < 0.01) {
      return fail('No pooled/unallocated balance exists on control account ' + accountCode + ' to attribute.');
    }

    const masterRes = resolveIasBankCashMaster(accountCode, input && input.targetMasterId, state, { requireMaster: true });
    if (!masterRes.ok) return masterRes;
    const targetMaster = masterRes;

    const absAmt = Math.abs(pooled);
    const rawLines = pooled > 0
      ? [
          { accountCode: accountCode, debit: absAmt, credit: 0, bankCashAccountId: targetMaster.id, narration: 'Cutover attribution to ' + targetMaster.name + ' (CFG-029 / AE-020b)' },
          { accountCode: accountCode, debit: 0, credit: absAmt, skipMasterResolveForPooledReclass: true, bankCashAccountId: null, bankCashAccountName: 'Pooled / Unallocated', narration: 'Clear pooled ' + accountCode + ' balance (no silent split)' }
        ]
      : [
          { accountCode: accountCode, debit: absAmt, credit: 0, skipMasterResolveForPooledReclass: true, bankCashAccountId: null, bankCashAccountName: 'Pooled / Unallocated', narration: 'Clear pooled ' + accountCode + ' balance (no silent split)' },
          { accountCode: accountCode, debit: 0, credit: absAmt, bankCashAccountId: targetMaster.id, narration: 'Cutover attribution to ' + targetMaster.name + ' (CFG-029 / AE-020b)' }
        ];

    const acctRead = state.accounting || {};
    const val = validateLines(rawLines, acctRead.coa || [], 'OB', null, state);
    if (!val.ok) return val;

    const accountingDate = ((input && input.accountingDate) || todayISO()).slice(0, 10);
    const periodCheck = checkPeriodOpen(acctRead, accountingDate, true);

    let created = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const obNum = nextSeriesNumber(draft, 'OB', 'OB-2026-');
      const journal = {
        id: obNum,
        voucherNumber: obNum,
        voucherType: 'Opening Balance',
        mode: 'OB',
        status: 'Posted',
        accountingDate: accountingDate,
        periodId: periodCheck.periodId,
        storeOrHo: 'HEAD_OFFICE',
        narration: (input && input.narration) || ('Pooled ' + accountCode + ' cutover attribution to ' + targetMaster.code + ' (AE-020b)'),
        lines: val.lines,
        totalDebit: val.totalDebit,
        totalCredit: val.totalCredit,
        createdByUserId: perm.actor.userId,
        createdBy: perm.actor.name,
        postedBy: perm.actor.name,
        createdAt: new Date().toISOString(),
        postedAt: new Date().toISOString()
      };
      acct.journals.unshift(journal);
      addAudit(acct, 'OB_POOLED_ATTRIBUTION', 'Journal', journal.id, perm.actor, 'Attributed pooled ' + accountCode + ' (' + pooled + ') to ' + targetMaster.code);
      created = BOP.deepClone(journal);
    });

    return ok({ journal: created, attributedAmount: pooled, targetMaster: targetMaster });
  }

  function getAccountingPnL(filters) {
    const tb = getTrialBalance(filters);
    const byCode = {};
    tb.rows.forEach(function (r) { byCode[r.accountCode] = r; });

    const sales = byCode['4000'] ? round2(byCode['4000'].credit - byCode['4000'].debit) : 0;
    const salesReturns = byCode['4100'] ? round2(byCode['4100'].debit - byCode['4100'].credit) : 0;
    const salesDiscounts = byCode['4200'] ? round2(byCode['4200'].debit - byCode['4200'].credit) : 0;
    const netSales = round2(sales - salesReturns - salesDiscounts);

    const cogs = byCode['5000'] ? round2(byCode['5000'].debit - byCode['5000'].credit) : 0;
    const grossProfit = round2(netSales - cogs);

    const writeOff = byCode['5100'] ? round2(byCode['5100'].debit - byCode['5100'].credit) : 0;
    const operatingExpenses = tb.rows
      .filter(function (r) { return r.accountCode.indexOf('60') === 0; })
      .reduce(function (s, r) { return round2(s + (r.debit - r.credit)); }, 0);
    const hoExpenses = byCode['6100'] ? round2(byCode['6100'].debit - byCode['6100'].credit) : 0;
    const totalExpenses = round2(writeOff + operatingExpenses + hoExpenses);
    const operatingProfit = round2(grossProfit - totalExpenses);

    return {
      grossSales: sales,
      salesReturns: salesReturns,
      salesDiscounts: salesDiscounts,
      netSales: netSales,
      cogs: cogs,
      grossProfit: grossProfit,
      writeOffAndAdjust: writeOff,
      storeOperatingExpenses: operatingExpenses,
      hoExpenses: hoExpenses,
      totalExpenses: totalExpenses,
      operatingProfit: operatingProfit
    };
  }

  function getManagementBalanceSheet(filters) {
    const state = BOP.getState();
    const tb = getTrialBalance(filters);
    const pnl = getAccountingPnL(filters);
    const ob = (state.accounting && state.accounting.openingBalanceCutover) || { status: 'Incomplete' };

    const assets = tb.rows.filter(function (r) { return r.accountType === 'Asset'; }).map(function (r) {
      return { accountCode: r.accountCode, accountName: r.accountName, amount: round2(r.debit - r.credit) };
    });
    const liabilities = tb.rows.filter(function (r) { return r.accountType === 'Liability'; }).map(function (r) {
      return { accountCode: r.accountCode, accountName: r.accountName, amount: round2(r.credit - r.debit) };
    });
    const equity = tb.rows.filter(function (r) { return r.accountType === 'Equity'; }).map(function (r) {
      return { accountCode: r.accountCode, accountName: r.accountName, amount: round2(r.credit - r.debit) };
    });

    const totalAssets = round2(assets.reduce(function (s, a) { return s + a.amount; }, 0));
    const totalLiabilities = round2(liabilities.reduce(function (s, l) { return s + l.amount; }, 0));
    const totalEquityBeforePnL = round2(equity.reduce(function (s, e) { return s + e.amount; }, 0));
    const totalEquity = round2(totalEquityBeforePnL + pnl.operatingProfit);

    const isReliable = ob.status === 'Complete';
    return {
      isReliable: isReliable,
      reliabilityWarning: isReliable ? null : 'Management Balance Sheet is UNRELIABLE / INCOMPLETE until Opening Balance Cutover is marked Complete (AE-021 / IAS-AC-09).',
      cutoverStatus: ob.status,
      assets: assets,
      liabilities: liabilities,
      equity: equity,
      currentPeriodProfit: pnl.operatingProfit,
      totalAssets: totalAssets,
      totalLiabilities: totalLiabilities,
      totalEquity: totalEquity,
      totalLiabilitiesAndEquity: round2(totalLiabilities + totalEquity),
      isBalanced: totalAssets === round2(totalLiabilities + totalEquity)
    };
  }

  function getPartyOutstanding(partyType) {
    const state = BOP.getState();
    const acctCode = partyType === 'Supplier' ? '2000' : '1100';
    const gl = getGeneralLedger({ accountCode: acctCode });
    const byParty = {};

    gl.entries.forEach(function (e) {
      const pid = e.partyId || 'UNASSIGNED';
      if (!byParty[pid]) byParty[pid] = { partyId: pid, debit: 0, credit: 0, balance: 0 };
      byParty[pid].debit = round2(byParty[pid].debit + e.debit);
      byParty[pid].credit = round2(byParty[pid].credit + e.credit);
    });

    const list = Object.keys(byParty).map(function (pid) {
      const row = byParty[pid];
      row.balance = partyType === 'Supplier' ? round2(row.credit - row.debit) : round2(row.debit - row.credit);
      if (partyType === 'Supplier') {
        const sup = (state.suppliers || []).find(function (s) { return s.id === pid; });
        row.partyName = sup ? sup.name : pid;
      } else {
        const cus = (state.customers || []).find(function (c) { return c.id === pid; });
        row.partyName = cus ? cus.name : pid;
      }
      return row;
    });

    return list;
  }

  function getOpsVsAccountingReconciliation(filters) {
    const state = BOP.getState();
    const f = filters || {};
    const opsResult = (BOP.calculations && typeof BOP.calculations.calculateConsolidatedProfitability === 'function')
      ? BOP.calculations.calculateConsolidatedProfitability(state, f)
      : null;
    const opsTotals = (opsResult && opsResult.totals) || {};
    const acctPnL = getAccountingPnL(f);

    const events = (state.accounting && state.accounting.events) || [];
    const pendingCount = events.filter(function (e) { return e.status === 'Pending'; }).length;
    const failedCount = events.filter(function (e) { return e.status === 'Failed'; }).length;

    const opsAr = (BOP.transactions && typeof BOP.transactions.getCustomerReceivables === 'function')
      ? round2(BOP.transactions.getCustomerReceivables().reduce(function (s, r) { return s + (Number(r.outstanding) || 0); }, 0))
      : round2((state.customers || []).reduce(function (s, c) { return s + (Number(c.outstandingBalance) || 0); }, 0));
    const iasAr = round2(getPartyOutstanding('Customer').reduce(function (s, r) { return s + r.balance; }, 0));

    const opsAp = (BOP.transactions && typeof BOP.transactions.getSupplierPayables === 'function')
      ? round2(BOP.transactions.getSupplierPayables().reduce(function (s, r) { return s + (Number(r.outstanding) || 0); }, 0))
      : round2((state.supplierPayables || []).reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0));
    const iasAp = round2(getPartyOutstanding('Supplier').reduce(function (s, r) { return s + r.balance; }, 0));

    const opsNetSales = round2(opsTotals.netSales || 0);
    const opsCogs = round2(opsTotals.cogs || 0);
    const opsGrossProfit = round2(opsTotals.grossProfit || 0);
    const opsTotalExpenses = round2((opsTotals.storeExpenses || 0) + (opsTotals.headOfficeExpenses || 0));
    const opsOperatingProfit = round2(opsTotals.operatingProfit || 0);

    return {
      opsPnL: {
        netSales: opsNetSales,
        cogs: opsCogs,
        grossProfit: opsGrossProfit,
        totalExpenses: opsTotalExpenses,
        operatingProfit: opsOperatingProfit
      },
      accountingPnL: {
        netSales: acctPnL.netSales,
        cogs: acctPnL.cogs,
        grossProfit: acctPnL.grossProfit,
        totalExpenses: acctPnL.totalExpenses,
        operatingProfit: acctPnL.operatingProfit
      },
      variances: {
        netSales: round2(acctPnL.netSales - opsNetSales),
        cogs: round2(acctPnL.cogs - opsCogs),
        grossProfit: round2(acctPnL.grossProfit - opsGrossProfit),
        operatingProfit: round2(acctPnL.operatingProfit - opsOperatingProfit)
      },
      subLedgerTieOut: {
        opsAr: opsAr,
        iasAr: iasAr,
        arVariance: round2(iasAr - opsAr),
        opsAp: opsAp,
        iasAp: iasAp,
        apVariance: round2(iasAp - opsAp)
      },
      pendingEventsCount: pendingCount,
      failedEventsCount: failedCount,
      notes: [
        'CM-13 operational P&L formulas are preserved unchanged; IAS owns this reconciliation artefact (DEC-NEW-04/25).',
        'Variances may arise from pre-cutover seeded history, manual journals, or Pending/Failed accounting events.'
      ]
    };
  }

  // =========================================================================
  // CONTROLLED EXPORT BOUNDARY SIMULATE (P8)
  // =========================================================================

  function createExportBatch(filters, options) {
    const state = BOP.getState();
    const perm = assertPermission(state, options, 'IAS-Export', 'create accounting export batch');
    if (!perm.allowed) return fail(perm.error);

    const posted = getPostedJournals(filters);
    if (posted.length === 0) {
      return fail('No Posted journals found in the selected range to export.');
    }

    let batch = null;
    BOP.updateState(function (draft) {
      const acct = ensureAccounting(draft);
      const batchId = nextSeriesNumber(draft, 'EXB', 'EXB-2026-');
      const alreadyExportedIds = new Set();
      acct.exportBatches.forEach(function (b) {
        (b.journalIds || []).forEach(function (jid) { alreadyExportedIds.add(jid); });
      });

      const journalIds = posted.map(function (j) { return j.id; });
      const reExportCount = journalIds.filter(function (jid) { return alreadyExportedIds.has(jid); }).length;

      batch = {
        id: batchId,
        targetSystem: (acct.config && acct.config.externalSystemName) || 'Unnamed (CJ-37 Open)',
        format: (filters && filters.format) || 'JSON-SIMULATE',
        status: 'Exported (Simulated)',
        journalCount: journalIds.length,
        reExportCount: reExportCount,
        journalIds: journalIds,
        exportedAt: new Date().toISOString(),
        exportedBy: perm.actor.name,
        note: reExportCount > 0 ? (reExportCount + ' journal(s) marked re-exported; no duplicate IAS posting created (EX-005).') : 'Fresh export batch (EX-002/004).'
      };

      acct.exportBatches.unshift(batch);
      addAudit(acct, 'EXPORT_SIMULATE', 'ExportBatch', batchId, perm.actor, 'Exported ' + journalIds.length + ' journals');
    });

    return ok({ batch: BOP.deepClone(batch) });
  }

  function getAccountingSummary() {
    const state = BOP.getState();
    const acct = (state.accounting) || {};
    const events = acct.events || [];
    const journals = acct.journals || [];
    return {
      coaCount: (acct.coa || []).length,
      postedCount: journals.filter(function (j) { return j.status === 'Posted'; }).length,
      draftCount: journals.filter(function (j) { return j.status === 'Draft' || j.status === 'Pending Approval'; }).length,
      reversedCount: journals.filter(function (j) { return j.status === 'Reversed'; }).length,
      pendingEvents: events.filter(function (e) { return e.status === 'Pending'; }).length,
      failedEvents: events.filter(function (e) { return e.status === 'Failed'; }).length,
      cutoverStatus: (acct.openingBalanceCutover && acct.openingBalanceCutover.status) || 'Incomplete',
      exportBatchCount: (acct.exportBatches || []).length
    };
  }

  BOP.accounting = {
    IAS_PERMISSIONS: IAS_PERMISSIONS,
    hasPermission: hasPermission,
    getCOA: getCOA,
    upsertAccount: upsertAccount,
    getPeriods: getPeriods,
    setPeriodLock: setPeriodLock,
    emitAccountingEvent: emitAccountingEvent,
    retryFailedEvent: retryFailedEvent,
    createManualJournal: createManualJournal,
    approveAndPostManualJournal: approveAndPostManualJournal,
    createAndPostContra: createAndPostContra,
    reverseJournal: reverseJournal,
    createOpeningBalanceJournal: createOpeningBalanceJournal,
    updateOpeningBalanceCutover: updateOpeningBalanceCutover,
    getTrialBalance: getTrialBalance,
    getGeneralLedger: getGeneralLedger,
    getCashBankMasterSummary: getCashBankMasterSummary,
    attributePooledBalanceToMaster: attributePooledBalanceToMaster,
    getAccountingPnL: getAccountingPnL,
    getManagementBalanceSheet: getManagementBalanceSheet,
    getPartyOutstanding: getPartyOutstanding,
    getOpsVsAccountingReconciliation: getOpsVsAccountingReconciliation,
    createExportBatch: createExportBatch,
    getAccountingSummary: getAccountingSummary
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BOP.accounting;
  }
})(typeof window !== 'undefined' ? window : globalThis);
