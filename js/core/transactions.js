/**
 * BOP Central Transaction Engine (Calcutta Jewellers Prototype)
 * All business mutations flow through these validated, atomic functions.
 */
(function (root) {
  'use strict';

  const BOP = (root.BOP = root.BOP || {});

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function fail(message) {
    return { ok: false, error: message };
  }

  function ok(data) {
    return { ok: true, data: data };
  }

  function emitIasEvent(eventInput, options) {
    if (BOP.accounting && typeof BOP.accounting.emitAccountingEvent === 'function') {
      return BOP.accounting.emitAccountingEvent(eventInput, options);
    }
    return null;
  }

  function getSkuUnitCostForAccounting(state, sku, locationId) {
    const inv = (state.inventory || []).find(function (r) { return r.sku === sku && r.locationId === locationId; });
    if (inv && Array.isArray(inv.costLots) && inv.costLots.length > 0) {
      return Number(inv.costLots[0].unitCost || 0);
    }
    const prod = (state.products || []).find(function (p) { return p.sku === sku; });
    return Number((prod && (prod.purchaseCost || prod.costPrice)) || 0);
  }

  function nextDraftRef(draft, prefix, counterKey, pad) {
    if (!draft.counters) draft.counters = {};
    const key = counterKey || prefix;
    const nextVal = (draft.counters[key] || 0) + 1;
    draft.counters[key] = nextVal;
    return prefix + '-' + String(nextVal).padStart(pad || 4, '0');
  }

  function findOrCreateInventoryRecord(draft, sku, productId, locationId) {
    let rec = draft.inventory.find(function (r) {
      return r.sku === sku && r.locationId === locationId;
    });
    if (!rec) {
      rec = {
        id: 'INV-' + sku + '-' + locationId,
        sku: sku,
        productId: productId,
        locationId: locationId,
        available: 0,
        reserved: 0,
        inTransit: 0,
        damaged: 0,
        hold: 0,
        costLots: []
      };
      draft.inventory.push(rec);
    }
    if (!Array.isArray(rec.costLots)) rec.costLots = [];
    return rec;
  }

  function consumeFifoLots(rec, qtyToConsume, fallbackUnitCost) {
    let remaining = Number(qtyToConsume || 0);
    let totalCost = 0;
    const lots = rec.costLots || [];

    for (let i = 0; i < lots.length && remaining > 0; i++) {
      const lot = lots[i];
      const availInLot = Number(lot.qtyRemaining || 0);
      if (availInLot <= 0) continue;
      const take = Math.min(availInLot, remaining);
      lot.qtyRemaining = availInLot - take;
      totalCost += take * Number(lot.unitCost || 0);
      remaining -= take;
    }

    if (remaining > 0) {
      totalCost += remaining * Number(fallbackUnitCost || 0);
    }

    rec.costLots = lots.filter(function (l) { return Number(l.qtyRemaining || 0) > 0; });
    return BOP.calculations.round2(totalCost);
  }

  function addActivity(draft, entry) {
    draft.activityHistory.unshift({
      id: nextDraftRef(draft, 'ACT', 'ACT', 4),
      type: entry.type,
      reference: entry.reference,
      date: entry.date || todayISO(),
      locationId: entry.locationId || 'HEAD_OFFICE',
      locationName: entry.locationName || 'Head Office',
      status: entry.status || 'Completed',
      summary: entry.summary
    });
  }

  function addMovement(draft, mov) {
    draft.stockMovements.unshift({
      id: nextDraftRef(draft, 'MOV', 'MOV', 4),
      date: mov.date || todayISO(),
      type: mov.type,
      reference: mov.reference,
      sku: mov.sku,
      locationId: mov.locationId,
      qtyChange: mov.qtyChange,
      bucket: mov.bucket || 'available',
      note: mov.note || ''
    });
  }

  function getLocationName(state, locationId) {
    if (locationId === 'HEAD_OFFICE') return 'Head Office';
    const loc = (state.locations || []).find(function (l) { return l.id === locationId; });
    return loc ? loc.name : locationId;
  }

  /**
   * Shared helper: Compute previously completed received qty for a PO line SKU.
   */
  function getPoLineCompletedQty(state, po, sku) {
    let sum = 0;
    const grns = state.grns || [];
    for (let i = 0; i < grns.length; i++) {
      const g = grns[i];
      if (g.status === 'Completed' && (g.poId === po.id || g.poNumber === po.poNumber)) {
        const match = (g.items || []).find(function (it) { return it.sku === sku; });
        if (match) sum += Number(match.qty || 0);
      }
    }
    return sum;
  }

  /**
   * Shared helper: Enforce BR-04 store scope for GRN completion/approval (HGRN-02).
   */
  function assertGrnStoreScope(state, actorRoleId, locationId, assignedLocationId) {
    if (actorRoleId !== 'BR-04') return ok(true);
    let scopeLoc = assignedLocationId || null;
    if (!scopeLoc && state.session && state.session.activeUserId) {
      const activeUser = (state.users || []).find(function (u) { return u.id === state.session.activeUserId; });
      if (activeUser && activeUser.roleId === 'BR-04' && activeUser.locationId) {
        scopeLoc = activeUser.locationId;
      }
    }
    if (!scopeLoc) {
      const firstBr04 = (state.users || []).find(function (u) { return u.roleId === 'BR-04' && u.locationId; });
      if (firstBr04) scopeLoc = firstBr04.locationId;
    }
    if (scopeLoc && locationId && locationId !== scopeLoc) {
      return fail('Store Manager (BR-04) cannot complete or approve GRN at ' + locationId + ' outside assigned store scope (' + scopeLoc + ').');
    }
    return ok(true);
  }

  /**
   * Shared helper: Evaluate Hybrid GRN exception triggers (DEC-PROTO-01 / Amendment A).
   * Returns array of { code, label, detail }. Empty array = Routine receipt.
   */
  function evaluateGrnExceptions(state, payload, precheckData) {
    const exceptions = [];
    const isPoLinked = Boolean(payload.poId || payload.poNumber);

    if (!isPoLinked) {
      exceptions.push({
        code: 'DIRECT_GRN',
        label: 'Direct GRN without PO',
        detail: 'Direct receipt without a Purchase Order requires manager approval before stock becomes Available.'
      });
    } else if (precheckData && precheckData.po) {
      const po = precheckData.po;
      const items = payload.items || [];
      const tolRaw = state.config && state.config.grnCostTolerancePct !== undefined ? state.config.grnCostTolerancePct : null;
      const tolPct = (tolRaw === null || tolRaw === undefined || tolRaw === '') ? null : Number(tolRaw);

      for (let i = 0; i < items.length; i++) {
        const line = items[i];
        const poLine = (po.items || []).find(function (pl) { return pl.sku === line.sku; });
        if (!poLine || line.productMismatch === true) {
          exceptions.push({
            code: 'PRODUCT_MISMATCH',
            label: 'Product Mismatch',
            detail: 'SKU ' + line.sku + ' does not match expected PO ' + po.poNumber + ' line.'
          });
          continue;
        }
        const prevRec = getPoLineCompletedQty(state, po, line.sku);
        const outstanding = Math.max(0, Number(poLine.orderedQty || 0) - prevRec);
        const recQty = Number(line.qty || 0);
        if (recQty > outstanding) {
          exceptions.push({
            code: 'OVER_RECEIPT',
            label: 'Over-Receipt vs PO',
            detail: line.sku + ': received ' + recQty + ' exceeds PO outstanding ' + outstanding + '.'
          });
        }
        const receiptCost = Number(line.unitCost !== undefined ? line.unitCost : line.rate || 0);
        const poCost = Number(poLine.unitCost || 0);
        if (receiptCost > poCost) {
          if (tolPct === null || isNaN(tolPct)) {
            exceptions.push({
              code: 'COST_ABOVE_TOLERANCE',
              label: 'Cost Above PO (Tolerance Unset — CJ-49)',
              detail: line.sku + ': receipt cost ' + receiptCost + ' exceeds PO cost ' + poCost + ' while tolerance is unset.'
            });
          } else if (receiptCost > poCost * (1 + tolPct / 100)) {
            exceptions.push({
              code: 'COST_ABOVE_TOLERANCE',
              label: 'Cost Above Configured Tolerance (' + tolPct + '%)',
              detail: line.sku + ': receipt cost ' + receiptCost + ' exceeds PO cost ' + poCost + ' + ' + tolPct + '%.'
            });
          }
        }
      }
    }

    const hasQtyMismatch = Boolean(
      payload.quantityMismatch === true ||
      (payload.items || []).some(function (it) { return it.quantityMismatch === true; })
    );
    if (hasQtyMismatch) {
      exceptions.push({
        code: 'QTY_MISMATCH',
        label: 'Quantity Mismatch',
        detail: 'Quantity discrepancy flagged by receiver.'
      });
    }

    const hasUnresolvedInspection = Boolean(
      payload.unresolvedInspection === true ||
      payload.qualityIssue === true ||
      (payload.items || []).some(function (it) { return it.unresolvedInspection === true || it.qualityIssue === true; })
    );
    if (hasUnresolvedInspection) {
      exceptions.push({
        code: 'UNRESOLVED_INSPECTION',
        label: 'Unresolved Inspection / Quality Issue',
        detail: 'Receiver flagged an unresolved inspection or quality issue.'
      });
    }

    return exceptions;
  }

  /**
   * Shared helper: Emit informational Central Operations GRN notice (HGRN-13).
   * Informational only — reading does NOT approve or complete any GRN.
   */
  function emitCentralOpsGrnNotice(draft, grn, eventKind, summary) {
    if (!Array.isArray(draft.centralOpsNotices)) draft.centralOpsNotices = [];
    draft.centralOpsNotices.unshift({
      id: nextDraftRef(draft, 'COPS-2026', 'COPS-2026', 4),
      grnId: grn.id,
      grnNumber: grn.grnNumber,
      eventKind: eventKind,
      status: grn.status,
      locationId: grn.locationId,
      locationName: grn.locationName,
      supplierName: grn.supplierName,
      summary: summary,
      informationalOnly: true,
      audienceRoles: ['BR-03', 'BR-01'],
      createdAt: new Date().toISOString(),
      readBy: {}
    });
  }

  /**
   * Shared helper: Validate GRN rules for PO-linked vs Direct GRN.
   */
  function validateGrnPreconditions(state, payload, existingGrn) {
    const locationId = payload.locationId || (existingGrn && existingGrn.locationId) || 'LOC-WH-01';
    const loc = (state.locations || []).find(function (l) { return l.id === locationId; });
    if (!loc) {
      return fail('Invalid receiving location: ' + locationId);
    }
    if (loc.status !== 'Active') {
      return fail('Inactive location "' + loc.name + '" cannot be selected for a new GRN.');
    }

    const isPoLinked = Boolean(payload.poId || payload.poNumber);
    const nextMode = isPoLinked ? 'PO_LINKED' : 'DIRECT';

    if (existingGrn && Array.isArray(existingGrn.items) && existingGrn.items.length > 0) {
      const prevMode = existingGrn.receiptMode || ((existingGrn.poId || existingGrn.poNumber) ? 'PO_LINKED' : 'DIRECT');
      if (prevMode !== nextMode) {
        return fail('Cannot switch GRN receipt mode (' + prevMode + ' -> ' + nextMode + ') after lines exist.');
      }
    }

    if (isPoLinked) {
      const po = (state.purchaseOrders || []).find(function (p) {
        return p.id === payload.poId || p.poNumber === payload.poNumber;
      });
      if (!po) return fail('Linked Purchase Order not found.');
      if (po.status !== 'Open' && po.status !== 'Partial') {
        return fail('Cannot receive against PO ' + po.poNumber + ' with status "' + po.status + '".');
      }
      if (payload.supplierId && po.supplierId && payload.supplierId !== po.supplierId) {
        return fail('PO-linked GRN supplier must match PO ' + po.poNumber + '.');
      }

      const items = payload.items || [];
      let hasOverReceipt = false;
      for (let i = 0; i < items.length; i++) {
        const line = items[i];
        const poLine = (po.items || []).find(function (pl) { return pl.sku === line.sku; });
        if (!poLine) {
          // Under Hybrid GRN (HGRN-06), an existing product SKU not on PO is a PRODUCT_MISMATCH exception if product exists
          const prodExists = (state.products || []).find(function (p) { return p.sku === line.sku || p.id === line.productId; });
          if (!prodExists) {
            return fail('SKU ' + line.sku + ' is not on PO ' + po.poNumber + ' and does not exist in products.');
          }
          continue;
        }
        const prevRec = getPoLineCompletedQty(state, po, line.sku);
        const outstanding = Math.max(0, Number(poLine.orderedQty || 0) - prevRec);
        if (Number(line.qty || 0) > outstanding) {
          hasOverReceipt = true;
          if (state.config && state.config.blockOverReceipt === true && !payload.allowOverReceiptOverride) {
            return fail('Over-receipt blocked for ' + line.sku + ': received ' + line.qty + ' exceeds outstanding ' + outstanding + '.');
          }
        }
      }
      // PO-linked GRNs remain permitted even if supplier or product later became Inactive (SR-008, PR-004).
      return ok({ po: po, receiptMode: 'PO_LINKED', overReceiptWarning: hasOverReceipt });
    }

    // Direct GRN (no PO): requires Active supplier & Active SKUs
    if (!payload.supplierId) {
      return fail('Supplier is required for a Direct GRN.');
    }
    const sup = (state.suppliers || []).find(function (s) { return s.id === payload.supplierId; });
    if (!sup) {
      return fail('Supplier not found: ' + payload.supplierId);
    }
    if (sup.status !== 'Active') {
      return fail('Inactive supplier "' + sup.name + '" cannot be used on a new direct GRN.');
    }

    for (let i = 0; i < payload.items.length; i++) {
      const prod = (state.products || []).find(function (p) {
        return p.sku === payload.items[i].sku || p.id === payload.items[i].productId;
      });
      if (!prod) {
        return fail('Product not found: ' + (payload.items[i].sku || payload.items[i].productId));
      }
      if (prod.status !== 'Active') {
        return fail('Inactive product ' + prod.sku + ' cannot be added to a new direct GRN.');
      }
    }
    return ok({ po: null, receiptMode: 'DIRECT', overReceiptWarning: false });
  }

  /**
   * Shared helper: Validate GRN line quantities, costs, inspection split, and piece tracking for Complete.
   */
  function validateGrnLinesForComplete(state, items) {
    if (!Array.isArray(items) || items.length === 0) {
      return fail('Cannot complete GRN without at least one product line.');
    }
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const qty = Number(item.qty || 0);
      const unitCost = Number(item.unitCost !== undefined ? item.unitCost : item.rate || 0);
      if (qty <= 0) {
        return fail('All GRN items must have a received quantity greater than 0.');
      }
      if (unitCost < 0) {
        return fail('Receipt unit cost cannot be negative for ' + item.sku + '.');
      }

      const hasSplit = item.qtyAccepted !== undefined || item.qtyDamaged !== undefined || item.qtyHeld !== undefined;
      if (hasSplit) {
        const acc = Number(item.qtyAccepted || 0);
        const dmg = Number(item.qtyDamaged || 0);
        const hld = Number(item.qtyHeld || 0);
        if (acc < 0 || dmg < 0 || hld < 0) {
          return fail('Accepted, damaged, and held quantities cannot be negative for ' + item.sku + '.');
        }
        if (acc + dmg + hld !== qty) {
          return fail('Accepted (' + acc + ') + Damaged (' + dmg + ') + Held (' + hld + ') must equal Received (' + qty + ') for ' + item.sku + '.');
        }
      }

      const prod = (state.products || []).find(function (p) {
        return p.sku === item.sku || p.id === item.productId;
      });
      if (prod && prod.individualTracking === true) {
        const ids = Array.isArray(item.unitIdentities)
          ? item.unitIdentities.map(function (u) { return String(u || '').trim(); }).filter(Boolean)
          : [];
        if (ids.length !== qty) {
          return fail('Individual-piece tracking is On for ' + item.sku + ': ' + qty + ' unit identity/identities required before Complete.');
        }
      }
    }
    return ok(true);
  }

  /**
   * Save or update a Draft GRN (does NOT alter inventory).
   */
  function saveDraftGRN(input) {
    const state = BOP.getState();
    if (!input || !Array.isArray(input.items) || input.items.length === 0) {
      return fail('At least one product line is required to save a draft GRN.');
    }
    const existingRead = input.id ? (state.grns || []).find(function (g) { return g.id === input.id; }) : null;
    if (existingRead && (existingRead.status === 'Completed' || existingRead.status === 'Cancelled' || existingRead.status === 'Pending Approval' || existingRead.status === 'Rejected')) {
      return fail(existingRead.status + ' GRNs cannot be edited as draft.');
    }

    const precheck = validateGrnPreconditions(state, input, existingRead);
    if (!precheck.ok) return precheck;

    const locationId = input.locationId || 'LOC-WH-01';
    const supplier = (state.suppliers || []).find(function (s) { return s.id === input.supplierId; });
    const taxRate = input.taxRate !== undefined ? Number(input.taxRate) : Number(state.config.defaultTaxRatePct || 3);
    const calc = BOP.calculations.calculateGrnTotals(input.items, input.additionalCosts || 0, taxRate);

    let savedGrn = null;
    BOP.updateState(function (draft) {
      const existing = input.id ? draft.grns.find(function (g) { return g.id === input.id; }) : null;
      if (existing && (existing.status === 'Completed' || existing.status === 'Cancelled' || existing.status === 'Pending Approval' || existing.status === 'Rejected')) {
        throw new Error(existing.status + ' GRNs cannot be edited as draft.');
      }

      if (existing) {
        existing.date = input.date || existing.date;
        existing.receiptMode = precheck.data.receiptMode;
        existing.poId = input.poId !== undefined ? input.poId : existing.poId;
        existing.poNumber = input.poNumber !== undefined ? input.poNumber : existing.poNumber;
        existing.supplierId = input.supplierId || existing.supplierId;
        existing.supplierName = supplier ? supplier.name : (input.supplierName || existing.supplierName);
        existing.invoiceNo = input.invoiceNo !== undefined ? input.invoiceNo : existing.invoiceNo;
        existing.invoiceDate = input.invoiceDate || todayISO();
        existing.locationId = locationId;
        existing.locationName = getLocationName(draft, locationId);
        existing.employee = input.employee || existing.employee;
        existing.notes = input.notes !== undefined ? input.notes : (existing.notes || '');
        existing.overReceiptWarning = precheck.data.overReceiptWarning;
        existing.unresolvedInspection = Boolean(input.unresolvedInspection || input.qualityIssue);
        existing.quantityMismatch = Boolean(input.quantityMismatch);
        existing.items = calc.items;
        existing.subtotal = calc.subtotal;
        existing.additionalCosts = calc.additionalCosts;
        existing.taxRate = calc.taxRate;
        existing.taxAmount = calc.taxAmount;
        existing.totalAmount = calc.totalAmount;
        savedGrn = existing;
      } else {
        const grnNumber = nextDraftRef(draft, 'GRN-2026', 'GRN-2026', 4);
        savedGrn = {
          id: grnNumber,
          grnNumber: grnNumber,
          receiptMode: precheck.data.receiptMode,
          date: input.date || todayISO(),
          poId: input.poId || null,
          poNumber: input.poNumber || null,
          supplierId: input.supplierId || null,
          supplierName: supplier ? supplier.name : (input.supplierName || 'Direct Supplier'),
          invoiceNo: input.invoiceNo || '',
          invoiceDate: input.invoiceDate || todayISO(),
          locationId: locationId,
          locationName: getLocationName(draft, locationId),
          employee: input.employee || 'Demo User',
          notes: input.notes || '',
          overReceiptWarning: precheck.data.overReceiptWarning,
          unresolvedInspection: Boolean(input.unresolvedInspection || input.qualityIssue),
          quantityMismatch: Boolean(input.quantityMismatch),
          status: 'Draft',
          items: calc.items,
          subtotal: calc.subtotal,
          additionalCosts: calc.additionalCosts,
          taxRate: calc.taxRate,
          taxAmount: calc.taxAmount,
          totalAmount: calc.totalAmount,
          completedAt: null,
          cancelledAt: null
        };
        draft.grns.unshift(savedGrn);
      }

      addActivity(draft, {
        type: 'GRN',
        reference: savedGrn.grnNumber,
        date: savedGrn.date,
        locationId: savedGrn.locationId,
        locationName: savedGrn.locationName,
        status: 'Draft',
        summary: 'Saved draft GRN (' + savedGrn.items.length + ' lines, ' + BOP.calculations.formatCurrency(savedGrn.totalAmount) + ')'
      });
    });

    return ok(savedGrn);
  }

  /**
   * Shared helper: Apply stock, PO fulfilment, CM-12 payable/expense, and Central Ops notice
   * for a GRN that has reached Completed status (routine completion or approved exception).
   */
  function applyCompletedGrnEffects(draft, grn, actorRoleId) {
    let totalUnits = 0;
    let nonSaleableTotal = 0;
    let nonSaleableCategories = [];

    for (let i = 0; i < grn.items.length; i++) {
      const line = grn.items[i];
      const prod = draft.products.find(function (p) { return p.sku === line.sku || p.id === line.productId; });
      const productId = prod ? prod.id : line.productId;
      const sku = prod ? prod.sku : line.sku;
      const isNonSaleable = Boolean(prod && prod.itemType === 'non_saleable');

      if (isNonSaleable) {
        // NS-01 / NS-02: Non-Saleable Items NEVER post to Available and are never sellable
        line.qtyAccepted = 0;
        line.qtyDamaged = 0;
        line.qtyHeld = 0;
        line.nonSaleableQty = Number(line.qty || 0);
        const lineExpense = BOP.calculations.round2(
          Number(line.qty || 0) * Number(line.unitCost !== undefined ? line.unitCost : line.rate || 0)
        );
        nonSaleableTotal = BOP.calculations.round2(nonSaleableTotal + lineExpense);
        const nsCat = (prod.nonSaleableCategory || prod.category || 'Other');
        if (nonSaleableCategories.indexOf(nsCat) === -1) nonSaleableCategories.push(nsCat);

        addMovement(draft, {
          date: grn.date,
          type: 'GRN_RECEIPT_NON_SALEABLE',
          reference: grn.grnNumber,
          sku: sku,
          locationId: grn.locationId,
          qtyChange: Number(line.qty || 0),
          bucket: 'non_saleable',
          note: 'Non-saleable receipt (' + nsCat + ') from ' + grn.supplierName + ' (not sellable)'
        });
        totalUnits += Number(line.qty || 0);
        continue;
      }

      const invRec = findOrCreateInventoryRecord(draft, sku, productId, grn.locationId);
      const hasSplit = line.qtyAccepted !== undefined || line.qtyDamaged !== undefined || line.qtyHeld !== undefined;
      let qtyAccepted = hasSplit ? Number(line.qtyAccepted || 0) : Number(line.qty || 0);
      const qtyDamaged = hasSplit ? Number(line.qtyDamaged || 0) : 0;
      let qtyHeld = hasSplit ? Number(line.qtyHeld || 0) : 0;

      // DEF-HYBRID-02 (HGRN-09): Unresolved inspection/quality issue posts unresolved remainder to Hold (not Available)
      const lineUnresolved = Boolean(grn.unresolvedInspection || grn.qualityIssue || line.unresolvedInspection || line.qualityIssue);
      if (lineUnresolved && (!hasSplit || qtyHeld === 0)) {
        qtyHeld = Math.max(0, Number(line.qty || 0) - qtyDamaged);
        qtyAccepted = 0;
      }

      line.qtyAccepted = qtyAccepted;
      line.qtyDamaged = qtyDamaged;
      line.qtyHeld = qtyHeld;

      if (qtyAccepted > 0) {
        invRec.available += qtyAccepted;
        invRec.costLots.push({
          lotId: 'LOT-' + grn.grnNumber + '-' + (i + 1),
          grnNumber: grn.grnNumber,
          date: grn.date,
          unitCost: line.landedUnitCost !== undefined ? line.landedUnitCost : line.unitCost,
          qtyRemaining: qtyAccepted
        });
        addMovement(draft, {
          date: grn.date,
          type: 'GRN_RECEIPT',
          reference: grn.grnNumber,
          sku: sku,
          locationId: grn.locationId,
          qtyChange: qtyAccepted,
          bucket: 'available',
          note: 'Received from ' + grn.supplierName
        });
      }
      if (qtyDamaged > 0) {
        invRec.damaged += qtyDamaged;
        addMovement(draft, {
          date: grn.date,
          type: 'GRN_RECEIPT_DAMAGED',
          reference: grn.grnNumber,
          sku: sku,
          locationId: grn.locationId,
          qtyChange: qtyDamaged,
          bucket: 'damaged',
          note: 'Damaged intake from ' + grn.supplierName
        });
      }
      if (qtyHeld > 0) {
        invRec.hold += qtyHeld;
        addMovement(draft, {
          date: grn.date,
          type: 'GRN_RECEIPT_HOLD',
          reference: grn.grnNumber,
          sku: sku,
          locationId: grn.locationId,
          qtyChange: qtyHeld,
          bucket: 'hold',
          note: 'Inspection hold from ' + grn.supplierName
        });
      }

      if (prod && prod.itemType === 'temporary_saleable') {
        syncTemporaryItemStockStatus(draft, sku);
      }

      totalUnits += Number(line.qty || 0);
    }

    // Update linked PO fulfillment if applicable — derived from completed GRNs
    if (grn.poId || grn.poNumber) {
      const po = draft.purchaseOrders.find(function (p) {
        return p.id === grn.poId || p.poNumber === grn.poNumber;
      });
      if (po) {
        const completedForPo = draft.grns.filter(function (g) {
          return g.status === 'Completed' && (g.poId === po.id || g.poNumber === po.poNumber);
        });
        let allFulfilled = true;
        let anyReceived = false;
        for (let j = 0; j < po.items.length; j++) {
          const poLine = po.items[j];
          let sumRec = 0;
          for (let k = 0; k < completedForPo.length; k++) {
            const gMatch = (completedForPo[k].items || []).find(function (gi) { return gi.sku === poLine.sku; });
            if (gMatch) sumRec += Number(gMatch.qty || 0);
          }
          poLine.receivedQty = sumRec;
          if (poLine.receivedQty > 0) anyReceived = true;
          if (poLine.receivedQty < poLine.orderedQty) allFulfilled = false;
        }
        po.status = allFulfilled ? 'Complete' : (anyReceived ? 'Partial' : po.status);
      }
    }

    // NS-03: CM-12 Expense treatment for completed Non-Saleable Items (operating expense, not COGS/inventory)
    if (nonSaleableTotal > 0) {
      draft.expenses = draft.expenses || [];
      const alreadyExpensed = draft.expenses.some(function (e) {
        return e.sourceModule === 'CM-05' && e.grnId === grn.id;
      });
      if (!alreadyExpensed) {
        const rawCat = nonSaleableCategories[0] || 'Other';
        const mappedCat = CM12_EXPENSE_CATEGORIES.indexOf(rawCat) !== -1
          ? rawCat
          : (/pack/i.test(rawCat) ? 'Packaging' : 'Other');
        const expNo = nextDraftRef(draft, 'EXP-2026', 'EXP-2026', 4);
        draft.expenses.unshift({
          id: expNo,
          expenseNumber: expNo,
          date: grn.date,
          locationId: grn.locationId,
          locationName: grn.locationName,
          category: mappedCat,
          description: 'Non-saleable GRN ' + grn.grnNumber + ' (' + nonSaleableCategories.join(', ') + ')',
          amount: nonSaleableTotal,
          status: 'Unpaid',
          paidAt: null,
          paymentMode: null,
          sourceModule: 'CM-05',
          grnId: grn.id,
          grnNumber: grn.grnNumber,
          recordedBy: grn.employee || actorRoleId || 'System (CM-05 -> CM-12)',
          createdAt: new Date().toISOString()
        });
      }
    }

    addActivity(draft, {
      type: 'GRN',
      reference: grn.grnNumber,
      date: grn.date,
      locationId: grn.locationId,
      locationName: grn.locationName,
      status: 'Completed',
      summary: 'Completed GRN from ' + grn.supplierName + ' (' + totalUnits + ' units, ' + BOP.calculations.formatCurrency(grn.totalAmount) + ')'
    });

    // CM-12 (OF-012 / OF-012a): Recognise Supplier Payable Obligation once per Completed GRN when CM-12 integrated
    if (draft.config && draft.config.cm12Integrated && draft.config.grnContributesPayable !== false && grn.supplierId) {
      draft.supplierPayables = draft.supplierPayables || [];
      const alreadyRecognised = draft.supplierPayables.some(function (sp) {
        return sp.grnId === grn.id || sp.grnNumber === grn.grnNumber;
      });
      if (!alreadyRecognised) {
        const payableAmount = computeGrnPayableAmount(grn);
        if (payableAmount > 0) {
          const spNo = nextDraftRef(draft, 'SPAY-2026', 'SPAY-2026', 4);
          draft.supplierPayables.unshift({
            id: spNo,
            payableNumber: spNo,
            date: grn.date,
            supplierId: grn.supplierId,
            supplierName: grn.supplierName,
            grnId: grn.id,
            grnNumber: grn.grnNumber,
            amount: payableAmount,
            status: 'Posted',
            sourceModule: 'CM-05',
            perUnitBasisConfirmed: true,
            recordedBy: grn.employee || 'System (CM-05 -> CM-12)',
            createdAt: new Date().toISOString()
          });
        }
      }
    }

    emitCentralOpsGrnNotice(
      draft,
      grn,
      'GRN_COMPLETED',
      'GRN ' + grn.grnNumber + ' completed at ' + grn.locationName + ' (' + totalUnits + ' units, ' + BOP.calculations.formatCurrency(grn.totalAmount) + ')'
    );
  }

  /**
   * Complete a GRN (either by ID of an existing Draft GRN, or from a new GRN payload).
   * Routine PO-linked receipts within limits complete directly; exceptions enter Pending Approval.
   */
  function completeGRN(inputOrId, actorRoleId, options) {
    const opts = options || {};
    const state = BOP.getState();
    let targetGrn = null;
    let payloadForCheck = null;
    let existingRead = null;

    const effectiveRole = actorRoleId || (inputOrId && typeof inputOrId === 'object' ? inputOrId.actorRoleId : null);
    if (effectiveRole) {
      const allowedCompleteRoles = ['BR-05', 'BR-04'];
      if (allowedCompleteRoles.indexOf(effectiveRole) === -1) {
        return fail('Role ' + effectiveRole + ' is not authorised to Complete GRN (BR-05 / scoped BR-04 only).');
      }
    }

    if (typeof inputOrId === 'string') {
      targetGrn = (state.grns || []).find(function (g) {
        return g.id === inputOrId || g.grnNumber === inputOrId;
      });
      if (!targetGrn) return fail('GRN not found: ' + inputOrId);
      if (targetGrn.status === 'Completed' || targetGrn.status === 'Cancelled' || targetGrn.status === 'Pending Approval' || targetGrn.status === 'Rejected') {
        return fail('GRN ' + targetGrn.grnNumber + ' cannot be completed from status "' + targetGrn.status + '".');
      }
      existingRead = targetGrn;
      payloadForCheck = targetGrn;
    } else if (inputOrId && typeof inputOrId === 'object') {
      if (inputOrId.id) {
        existingRead = (state.grns || []).find(function (g) { return g.id === inputOrId.id; });
        if (existingRead && (existingRead.status === 'Completed' || existingRead.status === 'Cancelled' || existingRead.status === 'Pending Approval' || existingRead.status === 'Rejected')) {
          return fail('GRN ' + existingRead.grnNumber + ' cannot be completed from status "' + existingRead.status + '".');
        }
      }
      payloadForCheck = inputOrId;
    } else {
      return fail('Invalid GRN input.');
    }

    const targetLocId = payloadForCheck.locationId || (existingRead && existingRead.locationId) || 'LOC-WH-01';
    const scopeCheck = assertGrnStoreScope(state, effectiveRole, targetLocId, opts.assignedLocationId);
    if (!scopeCheck.ok) return scopeCheck;

    const lineCheck = validateGrnLinesForComplete(state, payloadForCheck.items);
    if (!lineCheck.ok) return lineCheck;

    const precheck = validateGrnPreconditions(state, payloadForCheck, existingRead);
    if (!precheck.ok) return precheck;

    const exceptions = evaluateGrnExceptions(state, payloadForCheck, precheck.data);
    const isException = exceptions.length > 0;

    let resultGrn = null;
    BOP.updateState(function (draft) {
      let grn = null;
      if (typeof inputOrId === 'string') {
        grn = draft.grns.find(function (g) { return g.id === inputOrId || g.grnNumber === inputOrId; });
      } else if (inputOrId.id) {
        grn = draft.grns.find(function (g) { return g.id === inputOrId.id; });
      }

      const payload = typeof inputOrId === 'string' ? grn : inputOrId;
      const locationId = payload.locationId || 'LOC-WH-01';
      const supplier = (draft.suppliers || []).find(function (s) { return s.id === payload.supplierId; });
      const taxRate = payload.taxRate !== undefined ? Number(payload.taxRate) : Number(draft.config.defaultTaxRatePct || 3);
      const calc = BOP.calculations.calculateGrnTotals(payload.items, payload.additionalCosts || 0, taxRate);

      if (!grn) {
        const grnNumber = nextDraftRef(draft, 'GRN-2026', 'GRN-2026', 4);
        grn = {
          id: grnNumber,
          grnNumber: grnNumber,
          receiptMode: precheck.data.receiptMode,
          date: payload.date || todayISO(),
          poId: payload.poId || null,
          poNumber: payload.poNumber || null,
          supplierId: payload.supplierId || null,
          supplierName: supplier ? supplier.name : (payload.supplierName || 'Direct Supplier'),
          invoiceNo: payload.invoiceNo || '',
          invoiceDate: payload.invoiceDate || todayISO(),
          locationId: locationId,
          locationName: getLocationName(draft, locationId),
          employee: payload.employee || 'Demo User',
          notes: payload.notes || '',
          overReceiptWarning: precheck.data.overReceiptWarning,
          unresolvedInspection: Boolean(payload.unresolvedInspection || payload.qualityIssue),
          quantityMismatch: Boolean(payload.quantityMismatch),
          exceptionReasons: exceptions,
          status: isException ? 'Pending Approval' : 'Completed',
          items: calc.items,
          subtotal: calc.subtotal,
          additionalCosts: calc.additionalCosts,
          taxRate: calc.taxRate,
          taxAmount: calc.taxAmount,
          totalAmount: calc.totalAmount,
          submittedForApprovalAt: isException ? new Date().toISOString() : null,
          submittedByRole: isException ? (effectiveRole || 'BR-05') : null,
          completedAt: isException ? null : new Date().toISOString(),
          cancelledAt: null
        };
        draft.grns.unshift(grn);
      } else {
        grn.date = payload.date || grn.date;
        grn.receiptMode = precheck.data.receiptMode;
        grn.supplierId = payload.supplierId || grn.supplierId;
        grn.supplierName = supplier ? supplier.name : (payload.supplierName || grn.supplierName);
        grn.invoiceNo = payload.invoiceNo !== undefined ? payload.invoiceNo : grn.invoiceNo;
        grn.invoiceDate = payload.invoiceDate || grn.invoiceDate;
        grn.locationId = locationId;
        grn.locationName = getLocationName(draft, locationId);
        grn.notes = payload.notes !== undefined ? payload.notes : (grn.notes || '');
        grn.overReceiptWarning = precheck.data.overReceiptWarning;
        grn.unresolvedInspection = Boolean(payload.unresolvedInspection || payload.qualityIssue);
        grn.quantityMismatch = Boolean(payload.quantityMismatch);
        grn.exceptionReasons = exceptions;
        grn.items = calc.items;
        grn.subtotal = calc.subtotal;
        grn.additionalCosts = calc.additionalCosts;
        grn.taxRate = calc.taxRate;
        grn.taxAmount = calc.taxAmount;
        grn.totalAmount = calc.totalAmount;
        if (isException) {
          grn.status = 'Pending Approval';
          grn.submittedForApprovalAt = new Date().toISOString();
          grn.submittedByRole = effectiveRole || 'BR-05';
          grn.completedAt = null;
        } else {
          grn.status = 'Completed';
          grn.completedAt = new Date().toISOString();
        }
      }

      if (isException) {
        addActivity(draft, {
          type: 'GRN',
          reference: grn.grnNumber,
          date: grn.date,
          locationId: grn.locationId,
          locationName: grn.locationName,
          status: 'Pending Approval',
          summary: 'GRN ' + grn.grnNumber + ' routed to Pending Approval (' + exceptions.map(function (e) { return e.label; }).join('; ') + ')'
        });
        emitCentralOpsGrnNotice(
          draft,
          grn,
          'GRN_PENDING_APPROVAL',
          'GRN ' + grn.grnNumber + ' awaiting manager approval (' + exceptions.map(function (e) { return e.label; }).join(', ') + ')'
        );
      } else {
        applyCompletedGrnEffects(draft, grn, effectiveRole);
      }

      resultGrn = grn;
    });

    if (resultGrn && resultGrn.status === 'Completed' && resultGrn.supplierId) {
      const grnVal = computeGrnPayableAmount(resultGrn);
      emitIasEvent({
        sourceModule: 'CM-05',
        sourceDocumentId: resultGrn.id,
        eventType: 'GRN-COMPLETE',
        accountingDate: resultGrn.date,
        storeOrHo: resultGrn.locationId,
        payload: {
          supplierId: resultGrn.supplierId,
          totalValue: grnVal
        }
      }, { actorRoleId: actorRoleId });
    }

    return ok(resultGrn);
  }

  /**
   * CM-05 (DEC-PROTO-01 / HGRN-11, HGRN-16): Approve a Pending Approval exception GRN.
   * BR-05 cannot self-approve exceptions. BR-04 approves within assigned store scope; BR-03 / BR-01 approve any.
   */
  function approveGRN(idOrNumber, actorRoleId, notes, options) {
    const opts = options || {};
    const state = BOP.getState();
    const role = actorRoleId || opts.actorRoleId;
    if (role && ['BR-04', 'BR-03', 'BR-01'].indexOf(role) === -1) {
      return fail('Role ' + role + ' is not authorised to approve exception GRNs (BR-04 within scope / BR-03 / BR-01 only).');
    }

    const target = (state.grns || []).find(function (g) {
      return g.id === idOrNumber || g.grnNumber === idOrNumber;
    });
    if (!target) return fail('GRN not found: ' + idOrNumber);
    if (target.status !== 'Pending Approval') {
      return fail('Only Pending Approval GRNs can be approved (current status: ' + target.status + ').');
    }

    const scopeCheck = assertGrnStoreScope(state, role, target.locationId, opts.assignedLocationId);
    if (!scopeCheck.ok) return scopeCheck;

    let approvedGrn = null;
    BOP.updateState(function (draft) {
      const grn = draft.grns.find(function (g) { return g.id === target.id; });
      if (!grn || grn.status !== 'Pending Approval') throw new Error('GRN is not in Pending Approval status.');
      grn.status = 'Completed';
      grn.approvedBy = opts.actorName || role || 'Manager';
      grn.approvedByRole = role || 'BR-03';
      grn.approvedAt = new Date().toISOString();
      grn.approvalNotes = notes ? String(notes).trim() : '';
      grn.completedAt = new Date().toISOString();

      applyCompletedGrnEffects(draft, grn, role);
      emitCentralOpsGrnNotice(
        draft,
        grn,
        'GRN_APPROVED',
        'Exception GRN ' + grn.grnNumber + ' approved by ' + grn.approvedBy + ' and completed.'
      );
      approvedGrn = grn;
    });

    if (approvedGrn && approvedGrn.supplierId) {
      const grnVal = computeGrnPayableAmount(approvedGrn);
      emitIasEvent({
        sourceModule: 'CM-05',
        sourceDocumentId: approvedGrn.id,
        eventType: 'GRN-COMPLETE',
        accountingDate: approvedGrn.date,
        storeOrHo: approvedGrn.locationId,
        payload: {
          supplierId: approvedGrn.supplierId,
          totalValue: grnVal
        }
      }, { actorRoleId: role });
    }

    return ok(approvedGrn);
  }

  /**
   * CM-05 (DEC-PROTO-01 / HGRN-12): Reject a Pending Approval exception GRN.
   * No Available stock is posted; status becomes Rejected and history is retained.
   */
  function rejectGRN(idOrNumber, reason, actorRoleId, options) {
    const opts = options || {};
    const state = BOP.getState();
    const role = actorRoleId || opts.actorRoleId;
    if (role && ['BR-04', 'BR-03', 'BR-01'].indexOf(role) === -1) {
      return fail('Role ' + role + ' is not authorised to reject exception GRNs.');
    }
    if (!reason || !String(reason).trim()) {
      return fail('Rejection reason is required.');
    }

    const target = (state.grns || []).find(function (g) {
      return g.id === idOrNumber || g.grnNumber === idOrNumber;
    });
    if (!target) return fail('GRN not found: ' + idOrNumber);
    if (target.status !== 'Pending Approval') {
      return fail('Only Pending Approval GRNs can be rejected (current status: ' + target.status + ').');
    }

    const scopeCheck = assertGrnStoreScope(state, role, target.locationId, opts.assignedLocationId);
    if (!scopeCheck.ok) return scopeCheck;

    let rejectedGrn = null;
    BOP.updateState(function (draft) {
      const grn = draft.grns.find(function (g) { return g.id === target.id; });
      if (!grn || grn.status !== 'Pending Approval') throw new Error('GRN is not in Pending Approval status.');
      const trimmedReason = String(reason).trim();
      const nowIso = new Date().toISOString();
      grn.status = 'Rejected';
      grn.rejectedBy = opts.actorName || role || 'Manager';
      grn.rejectedByRole = role || 'BR-03';
      grn.rejectedAt = nowIso;
      grn.rejectionReason = trimmedReason;
      if (!Array.isArray(grn.rejectionHistory)) grn.rejectionHistory = [];
      grn.rejectionHistory.push({
        rejectedBy: grn.rejectedBy,
        rejectedByRole: grn.rejectedByRole,
        rejectedAt: nowIso,
        reason: trimmedReason
      });

      addActivity(draft, {
        type: 'GRN',
        reference: grn.grnNumber,
        date: todayISO(),
        locationId: grn.locationId,
        locationName: grn.locationName,
        status: 'Rejected',
        summary: 'Rejected exception GRN ' + grn.grnNumber + ' (' + trimmedReason + ')'
      });
      emitCentralOpsGrnNotice(
        draft,
        grn,
        'GRN_REJECTED',
        'Exception GRN ' + grn.grnNumber + ' rejected by ' + grn.rejectedBy + ': ' + trimmedReason
      );
      rejectedGrn = grn;
    });

    return ok(rejectedGrn);
  }

  /**
   * CM-05 (DEC-PROTO-01 / HGRN-12): Return a Rejected GRN to Draft for correction.
   * Preserves rejectionHistory on the GRN.
   */
  function returnRejectedGRNToDraft(idOrNumber, actorRoleId, options) {
    const opts = options || {};
    const state = BOP.getState();
    const role = actorRoleId || opts.actorRoleId;
    if (role && ['BR-05', 'BR-04', 'BR-03', 'BR-01'].indexOf(role) === -1) {
      return fail('Role ' + role + ' is not authorised to return a Rejected GRN to Draft.');
    }
    const target = (state.grns || []).find(function (g) {
      return g.id === idOrNumber || g.grnNumber === idOrNumber;
    });
    if (!target) return fail('GRN not found: ' + idOrNumber);
    if (target.status !== 'Rejected') {
      return fail('Only Rejected GRNs can be returned to Draft (current status: ' + target.status + ').');
    }
    const scopeCheck = assertGrnStoreScope(state, role, target.locationId, opts.assignedLocationId);
    if (!scopeCheck.ok) return scopeCheck;

    let draftGrn = null;
    BOP.updateState(function (draft) {
      const grn = draft.grns.find(function (g) { return g.id === target.id; });
      grn.status = 'Draft';
      grn.returnedToDraftAt = new Date().toISOString();
      grn.returnedToDraftBy = opts.actorName || role || 'Receiver';
      addActivity(draft, {
        type: 'GRN',
        reference: grn.grnNumber,
        date: todayISO(),
        locationId: grn.locationId,
        locationName: grn.locationName,
        status: 'Draft',
        summary: 'Returned Rejected GRN ' + grn.grnNumber + ' to Draft for correction'
      });
      draftGrn = grn;
    });

    return ok(draftGrn);
  }

  /**
   * CM-05 (DEC-PROTO-01 / HGRN-15): Governed correction of a Completed GRN.
   * Never silently edits the original GRN; reverses stock/PO fulfilment with full audit trail
   * and optionally creates a linked replacement Draft GRN.
   */
  function correctCompletedGRN(idOrNumber, correctionInput, actorRoleId) {
    const state = BOP.getState();
    const inp = correctionInput || {};
    const role = actorRoleId || inp.actorRoleId;
    if (role && ['BR-01', 'BR-03'].indexOf(role) === -1) {
      return fail('Only Organisation Owner (BR-01) or Operations Manager (BR-03) may perform governed Completed GRN correction.');
    }
    const reason = inp.reason ? String(inp.reason).trim() : '';
    if (!reason) {
      return fail('Correction reason is required for governed Completed GRN correction.');
    }

    const target = (state.grns || []).find(function (g) {
      return g.id === idOrNumber || g.grnNumber === idOrNumber;
    });
    if (!target) return fail('GRN not found: ' + idOrNumber);
    if (target.status !== 'Completed') {
      return fail('Only Completed GRNs can be corrected via governed correction (current status: ' + target.status + ').');
    }
    if (target.correctedByRef) {
      return fail('GRN ' + target.grnNumber + ' has already been corrected (' + target.correctedByRef + ').');
    }

    // Verify available stock is sufficient to reverse accepted quantities
    for (let i = 0; i < (target.items || []).length; i++) {
      const line = target.items[i];
      const prod = (state.products || []).find(function (p) { return p.sku === line.sku || p.id === line.productId; });
      if (prod && prod.itemType === 'non_saleable') continue;
      const qtyAcc = Number(line.qtyAccepted || 0);
      if (qtyAcc > 0) {
        const inv = (state.inventory || []).find(function (r) { return r.sku === line.sku && r.locationId === target.locationId; });
        if (!inv || Number(inv.available || 0) < qtyAcc) {
          return fail('Cannot reverse GRN ' + target.grnNumber + ': insufficient Available stock for ' + line.sku + ' at ' + target.locationId + '.');
        }
      }
    }

    let result = null;
    BOP.updateState(function (draft) {
      const orig = draft.grns.find(function (g) { return g.id === target.id; });
      const corrRef = nextDraftRef(draft, 'GRNC-2026', 'GRNC-2026', 4);
      orig.status = 'Reversed';
      orig.correctedByRef = corrRef;
      orig.correctedAt = new Date().toISOString();
      orig.correctedBy = inp.actorName || role || 'Operations Manager';
      orig.correctionReason = reason;

      for (let i = 0; i < (orig.items || []).length; i++) {
        const line = orig.items[i];
        const prod = draft.products.find(function (p) { return p.sku === line.sku || p.id === line.productId; });
        if (prod && prod.itemType === 'non_saleable') {
          addMovement(draft, {
            date: todayISO(),
            type: 'GRN_CORRECTION_REVERSAL',
            reference: corrRef,
            sku: line.sku,
            locationId: orig.locationId,
            qtyChange: -Number(line.qty || 0),
            bucket: 'non_saleable',
            note: 'Governed correction of ' + orig.grnNumber + ': ' + reason
          });
          continue;
        }
        const inv = findOrCreateInventoryRecord(draft, line.sku, line.productId, orig.locationId);
        const qtyAcc = Number(line.qtyAccepted || 0);
        const qtyDmg = Number(line.qtyDamaged || 0);
        const qtyHld = Number(line.qtyHeld || 0);
        if (qtyAcc > 0) {
          inv.available = Math.max(0, inv.available - qtyAcc);
          consumeFifoLots(inv, qtyAcc, line.landedUnitCost || line.unitCost);
          addMovement(draft, {
            date: todayISO(),
            type: 'GRN_CORRECTION_REVERSAL',
            reference: corrRef,
            sku: line.sku,
            locationId: orig.locationId,
            qtyChange: -qtyAcc,
            bucket: 'available',
            note: 'Governed correction of ' + orig.grnNumber + ': ' + reason
          });
        }
        if (qtyDmg > 0) {
          inv.damaged = Math.max(0, inv.damaged - qtyDmg);
        }
        if (qtyHld > 0) {
          inv.hold = Math.max(0, inv.hold - qtyHld);
        }
        if (prod && prod.itemType === 'temporary_saleable') {
          syncTemporaryItemStockStatus(draft, line.sku);
        }
      }

      // Recalculate PO fulfilment excluding Reversed GRNs
      if (orig.poId || orig.poNumber) {
        const po = draft.purchaseOrders.find(function (p) { return p.id === orig.poId || p.poNumber === orig.poNumber; });
        if (po) {
          const completedForPo = draft.grns.filter(function (g) {
            return g.status === 'Completed' && (g.poId === po.id || g.poNumber === po.poNumber);
          });
          let allFulfilled = true;
          let anyReceived = false;
          for (let j = 0; j < po.items.length; j++) {
            const poLine = po.items[j];
            let sumRec = 0;
            for (let k = 0; k < completedForPo.length; k++) {
              const gMatch = (completedForPo[k].items || []).find(function (gi) { return gi.sku === poLine.sku; });
              if (gMatch) sumRec += Number(gMatch.qty || 0);
            }
            poLine.receivedQty = sumRec;
            if (poLine.receivedQty > 0) anyReceived = true;
            if (poLine.receivedQty < poLine.orderedQty) allFulfilled = false;
          }
          po.status = allFulfilled ? 'Complete' : (anyReceived ? 'Partial' : 'Open');
        }
      }

      // Void linked CM-05 non-saleable expense if any
      (draft.expenses || []).forEach(function (e) {
        if (e.sourceModule === 'CM-05' && e.grnId === orig.id) {
          e.status = 'Voided';
          e.voidReason = 'GRN ' + orig.grnNumber + ' corrected (' + corrRef + ')';
        }
      });

      addActivity(draft, {
        type: 'GRN',
        reference: orig.grnNumber,
        date: todayISO(),
        locationId: orig.locationId,
        locationName: orig.locationName,
        status: 'Reversed',
        summary: 'Governed correction ' + corrRef + ' on ' + orig.grnNumber + ' (' + reason + ')'
      });

      result = { originalGrn: orig, correctionRef: corrRef };
    });

    return ok(result);
  }

  /**
   * CM-15 (HGRN-13): Mark a Central Operations informational notice as read.
   * Never completes or approves a GRN.
   */
  function markCentralOpsNoticeRead(noticeId, options) {
    const opts = options || {};
    const state = BOP.getState();
    const userId = opts.actorUserId || (state.session && state.session.activeUserId) || 'USR-001';
    const target = (state.centralOpsNotices || []).find(function (n) { return n.id === noticeId; });
    if (!target) return fail('Central Ops notice not found: ' + noticeId);
    BOP.updateState(function (draft) {
      const n = (draft.centralOpsNotices || []).find(function (x) { return x.id === noticeId; });
      if (n) {
        n.readBy = n.readBy || {};
        n.readBy[userId] = true;
      }
    });
    return ok({ noticeId: noticeId, read: true });
  }

  /**
   * Cancel a Draft GRN (does NOT alter inventory or PO fulfilment).
   */
  function cancelDraftGRN(idOrNumber, actorRoleId) {
    const state = BOP.getState();
    const target = (state.grns || []).find(function (g) {
      return g.id === idOrNumber || g.grnNumber === idOrNumber;
    });
    if (!target) return fail('GRN not found: ' + idOrNumber);
    if (target.status !== 'Draft') {
      return fail('Only Draft GRNs can be cancelled (current status: ' + target.status + ').');
    }
    if (actorRoleId && ['BR-05', 'BR-04'].indexOf(actorRoleId) === -1) {
      return fail('Role ' + actorRoleId + ' is not authorised to cancel Draft GRN.');
    }

    let cancelledGrn = null;
    BOP.updateState(function (draft) {
      const grn = draft.grns.find(function (g) { return g.id === target.id; });
      if (!grn || grn.status !== 'Draft') throw new Error('Only Draft GRNs can be cancelled.');
      grn.status = 'Cancelled';
      grn.cancelledAt = new Date().toISOString();
      addActivity(draft, {
        type: 'GRN',
        reference: grn.grnNumber,
        date: todayISO(),
        locationId: grn.locationId,
        locationName: grn.locationName,
        status: 'Cancelled',
        summary: 'Cancelled Draft GRN ' + grn.grnNumber
      });
      cancelledGrn = grn;
    });

    return ok(cancelledGrn);
  }

  /**
   * Scope A governed stub for Reverse/Correct Completed GRN (CJ-17 / SoD-07).
   * Never silently overwrites a Completed GRN.
   */
  function reverseGRN(idOrNumber, reason, actorRoleId) {
    const state = BOP.getState();
    const target = (state.grns || []).find(function (g) {
      return g.id === idOrNumber || g.grnNumber === idOrNumber;
    });
    if (!target) return fail('GRN not found: ' + idOrNumber);
    if (target.status !== 'Completed') {
      return fail('Only Completed GRNs require Reverse/Correct (current status: ' + target.status + ').');
    }
    if (actorRoleId && ['BR-01', 'BR-03'].indexOf(actorRoleId) === -1) {
      return fail('Only Organisation Owner (BR-01) or Operations Manager (BR-03) may initiate Reverse/Correct (Z*).');
    }
    return fail('Governed Reverse/Correct (CJ-17) is Scope B; Completed GRN ' + target.grnNumber + ' cannot be silently edited. Reason logged: ' + (reason || 'N/A'));
  }

  /**
   * CM-07: Read-only availability check for CM-08 / CM-10 consumers (INV-020 / INVV-007).
   * BR-07 (Sales Executive) receives availability only, without unrestricted cost basis.
   */
  function getInventoryAvailability(sku, locationId, actorRoleId) {
    const state = BOP.getState();
    const summary = BOP.calculations.getStockSummary(state, { sku: sku, locationId: locationId });
    const res = {
      sku: sku,
      locationId: locationId || null,
      available: summary.available,
      reserved: summary.reserved,
      inTransit: summary.inTransit,
      damaged: summary.damaged,
      hold: summary.hold,
      totalOnHand: summary.totalOnHand,
      totalOrg: summary.totalOrg
    };
    if (!actorRoleId || actorRoleId !== 'BR-07') {
      const val = BOP.calculations.calculateInventoryValuation(state, { sku: sku, locationId: locationId });
      res.costBasisValue = val.totalValue;
      res.costingMethod = (state.config && state.config.costingMethod) || 'FIFO';
    }
    return ok(res);
  }

  /**
   * CM-07: Reflect Available <-> Reserved from authorised completed CM-10 held-sale/allocation only (WF-CM07-09 / §11.4 / INVV-012).
   * Rejects any CM-07-native Reserve attempt without a CM-10 sourceModule & reference.
   */
  function reflectHeldSaleReserve(input) {
    if (!input || input.sourceModule !== 'CM-10' || !String(input.reference || '').trim()) {
      return fail('Available <-> Reserved moves are only permitted via authorised CM-10 held-sale/allocation posts (INVV-012).');
    }
    const action = input.action === 'RELEASE' ? 'RELEASE' : (input.action === 'RESERVE' ? 'RESERVE' : null);
    if (!action) return fail('Action must be RESERVE or RELEASE.');

    const qty = Number(input.qty || 0);
    if (qty <= 0) return fail('Reserve/Release quantity must be greater than 0.');
    if (!input.sku || !input.locationId) return fail('SKU and locationId are required.');

    const state = BOP.getState();
    const inv = (state.inventory || []).find(function (r) {
      return r.sku === input.sku && r.locationId === input.locationId;
    });
    if (!inv) return fail('Inventory record not found for ' + input.sku + ' at ' + input.locationId);
    if (action === 'RESERVE' && Number(inv.available || 0) < qty) {
      return fail('Insufficient Available stock to reserve (' + inv.available + ' < ' + qty + ') (INVV-002).');
    }
    if (action === 'RELEASE' && Number(inv.reserved || 0) < qty) {
      return fail('Insufficient Reserved stock to release (' + inv.reserved + ' < ' + qty + ') (INVV-002).');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const rec = draft.inventory.find(function (r) {
        return r.sku === input.sku && r.locationId === input.locationId;
      });
      if (action === 'RESERVE') {
        rec.available -= qty;
        rec.reserved += qty;
      } else {
        rec.reserved -= qty;
        rec.available += qty;
      }
      addMovement(draft, {
        date: input.date || todayISO(),
        type: action === 'RESERVE' ? 'RESERVE' : 'RELEASE',
        sourceModule: 'CM-10',
        reference: String(input.reference).trim(),
        sku: input.sku,
        locationId: input.locationId,
        qtyChange: action === 'RESERVE' ? qty : -qty,
        bucket: 'reserved',
        note: (action === 'RESERVE' ? 'Held-sale/allocation reserve' : 'Held-sale/allocation release') + ' (' + input.reference + ')'
      });
      updated = rec;
    });

    return ok(updated);
  }

  /**
   * CM-07: Reflect authorised completed CM-08 count variance / stock operation outcome (WF-CM07-06 / §11.2 / INVV-013).
   * Baseline = CM-07 system on-hand; rejects count variance without CM-08 sourceModule & reference.
   */
  function reflectStockOperation(input) {
    if (!input || input.sourceModule !== 'CM-08' || !String(input.reference || '').trim()) {
      return fail('Count variance / stock operation reflect requires an authorised completed CM-08 source reference (INVV-013).');
    }
    if (!input.sku || !input.locationId) return fail('SKU and locationId are required.');
    const bucket = input.bucket || 'available';
    if (['available', 'damaged', 'hold'].indexOf(bucket) === -1) {
      return fail('Invalid on-hand bucket for CM-08 reflect: ' + bucket + ' (INVV-001).');
    }
    const deltaQty = Number(input.deltaQty || 0);
    if (deltaQty === 0) return fail('Delta quantity cannot be zero.');

    const state = BOP.getState();
    const existing = (state.inventory || []).find(function (r) {
      return r.sku === input.sku && r.locationId === input.locationId;
    });
    const currentBucketQty = existing ? Number(existing[bucket] || 0) : 0;
    if (currentBucketQty + deltaQty < 0) {
      return fail('On-hand quantity cannot go negative (' + currentBucketQty + ' + ' + deltaQty + ' < 0) (INVV-002).');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const prod = draft.products.find(function (p) { return p.sku === input.sku; });
      const rec = findOrCreateInventoryRecord(draft, input.sku, prod ? prod.id : input.productId, input.locationId);
      rec[bucket] += deltaQty;
      addMovement(draft, {
        date: input.date || todayISO(),
        type: input.eventType || 'COUNT_VARIANCE',
        sourceModule: 'CM-08',
        reference: String(input.reference).trim(),
        sku: input.sku,
        locationId: input.locationId,
        qtyChange: deltaQty,
        bucket: bucket,
        note: input.note || ('CM-08 reflect: ' + input.reference)
      });
      updated = rec;
    });

    return ok(updated);
  }

  /**
   * Inventory adjustment (stock count reconciliation, damage write-off, manual correction).
   */
  function adjustInventory(input) {
    const state = BOP.getState();
    const sku = input && input.sku;
    const locationId = input && input.locationId;
    const bucket = (input && input.bucket) || 'available';
    const deltaQty = Number((input && input.deltaQty) || 0);

    if (!sku || !locationId) return fail('SKU and location are required.');
    if (!['available', 'reserved', 'damaged', 'hold'].includes(bucket)) {
      return fail('Invalid inventory status bucket: ' + bucket);
    }
    if (deltaQty === 0) return fail('Adjustment quantity cannot be zero.');

    const prod = (state.products || []).find(function (p) { return p.sku === sku; });
    if (!prod) return fail('Product SKU not found: ' + sku);

    const existingInv = (state.inventory || []).find(function (r) {
      return r.sku === sku && r.locationId === locationId;
    });
    const currentBucketQty = existingInv ? Number(existingInv[bucket] || 0) : 0;
    if (currentBucketQty + deltaQty < 0) {
      return fail('Insufficient ' + bucket + ' stock for ' + sku + ' at ' + getLocationName(state, locationId) + '.');
    }

    let updatedRec = null;
    BOP.updateState(function (draft) {
      const invRec = findOrCreateInventoryRecord(draft, sku, prod.id, locationId);
      invRec[bucket] = Number(invRec[bucket] || 0) + deltaQty;

      if (bucket === 'available') {
        if (deltaQty > 0) {
          invRec.costLots.push({
            lotId: 'LOT-ADJ-' + Date.now(),
            grnNumber: input.reference || 'ADJUSTMENT',
            date: todayISO(),
            unitCost: Number(prod.landedCost || prod.purchaseCost || 0),
            qtyRemaining: deltaQty
          });
        } else {
          consumeFifoLots(invRec, Math.abs(deltaQty), prod.landedCost || prod.purchaseCost || 0);
        }
      }

      const ref = input.reference || nextDraftRef(draft, 'ADJ-2026', 'ADJ-2026', 4);
      addMovement(draft, {
        date: todayISO(),
        type: 'ADJUSTMENT',
        reference: ref,
        sku: sku,
        locationId: locationId,
        qtyChange: deltaQty,
        bucket: bucket,
        note: input.reason || 'Manual stock adjustment'
      });

      addActivity(draft, {
        type: 'Adjustment',
        reference: ref,
        date: todayISO(),
        locationId: locationId,
        locationName: getLocationName(draft, locationId),
        status: 'Completed',
        summary: 'Adjusted ' + sku + ' (' + bucket + ' ' + (deltaQty > 0 ? '+' : '') + deltaQty + ') — ' + (input.reason || 'Adjustment')
      });

      updatedRec = invRec;
    });

    return ok(updatedRec);
  }

  const CM08_ALLOWED_OPS_ROLES = ['BR-05', 'BR-04', 'BR-03', 'BR-01'];
  const CM08_ADJUSTMENT_REASONS = [
    'Count Variance',
    'Shrinkage',
    'Found Stock',
    'Damage Write-off',
    'Data Correction',
    'Sample / Demo Issue'
  ];

  function assertCm08OpsPermission(actorRoleId) {
    if (actorRoleId && CM08_ALLOWED_OPS_ROLES.indexOf(actorRoleId) === -1) {
      return fail('Role ' + actorRoleId + ' is not authorised for CM-08 stock operations (OPSV-012 / CJ-C3).');
    }
    return ok(true);
  }

  /**
   * Create a Draft Stock Transfer (WF-CM08-01).
   */
  function createStockTransfer(input, actorRoleId) {
    const perm = assertCm08OpsPermission(actorRoleId || (input && input.actorRoleId));
    if (!perm.ok) return perm;

    const state = BOP.getState();
    if (!input || !input.fromLocationId || !input.toLocationId) {
      return fail('Source and destination locations are required (OPSV-001).');
    }
    if (input.fromLocationId === input.toLocationId) {
      return fail('Source and destination locations must be different (OPSV-001).');
    }
    const fromLoc = (state.locations || []).find(function (l) { return l.id === input.fromLocationId; });
    const toLoc = (state.locations || []).find(function (l) { return l.id === input.toLocationId; });
    if (!fromLoc || fromLoc.status !== 'Active') {
      return fail('Source location must exist and be Active (OPSV-001).');
    }
    if (!toLoc || toLoc.status !== 'Active') {
      return fail('Destination location must exist and be Active (OPSV-001).');
    }
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail('At least one item is required for a stock transfer.');
    }

    const consolidatedMap = {};
    const consolidatedItems = [];
    for (let i = 0; i < input.items.length; i++) {
      const item = input.items[i];
      if (!item || !item.sku) {
        return fail('Each transfer line must specify a valid SKU.');
      }
      const qty = Number(item.qty);
      if (!Number.isFinite(qty) || qty <= 0) {
        return fail('Transfer quantity must be greater than 0.');
      }
      if (consolidatedMap[item.sku]) {
        consolidatedMap[item.sku].qty += qty;
      } else {
        const entry = {
          sku: item.sku,
          productId: item.productId,
          name: item.name,
          qty: qty
        };
        consolidatedMap[item.sku] = entry;
        consolidatedItems.push(entry);
      }
    }

    for (let i = 0; i < consolidatedItems.length; i++) {
      const item = consolidatedItems[i];
      const avail = BOP.calculations.getStockSummary(state, { sku: item.sku, locationId: input.fromLocationId }).available;
      if (avail < item.qty) {
        return fail('Insufficient available stock for ' + item.sku + ' at ' + getLocationName(state, input.fromLocationId) + ' (Available: ' + avail + ').');
      }
    }

    let created = null;
    BOP.updateState(function (draft) {
      const trfNo = nextDraftRef(draft, 'TRF-2026', 'TRF-2026', 4);
      created = {
        id: trfNo,
        transferNumber: trfNo,
        date: input.date || todayISO(),
        fromLocationId: input.fromLocationId,
        fromLocationName: getLocationName(draft, input.fromLocationId),
        toLocationId: input.toLocationId,
        toLocationName: getLocationName(draft, input.toLocationId),
        status: 'Draft',
        dispatchedAt: null,
        receivedAt: null,
        createdBy: input.user || actorRoleId || 'BR-05',
        notes: input.notes || '',
        items: consolidatedItems.map(function (it) {
          const prod = draft.products.find(function (p) { return p.sku === it.sku; });
          return {
            productId: prod ? prod.id : it.productId,
            sku: it.sku,
            name: prod ? prod.name : (it.name || it.sku),
            qty: Number(it.qty),
            receivedQty: 0,
            shortfallClosedQty: 0,
            unitCost: prod ? Number(prod.landedCost || prod.purchaseCost || 0) : 0
          };
        })
      };
      draft.stockTransfers.unshift(created);
    });

    return ok(created);
  }

  /**
   * Cancel a Draft Stock Transfer (OPS-009).
   */
  function cancelDraftTransfer(transferId, actorRoleId) {
    const perm = assertCm08OpsPermission(actorRoleId);
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const trf = (state.stockTransfers || []).find(function (t) {
      return t.id === transferId || t.transferNumber === transferId;
    });
    if (!trf) return fail('Stock transfer not found: ' + transferId);
    if (trf.status !== 'Draft') {
      return fail('Only Draft transfers can be cancelled (current status: ' + trf.status + ').');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.stockTransfers.find(function (t) { return t.id === trf.id; });
      target.status = 'Cancelled';
      target.cancelledAt = new Date().toISOString();
      updated = target;
    });
    return ok(updated);
  }

  /**
   * Dispatch a Draft Stock Transfer (WF-CM08-02 / OPS-024 / OPSV-015):
   * Reduces source available, increases source inTransit. Total org stock unchanged.
   */
  function dispatchStockTransfer(transferId, user, actorRoleId) {
    const perm = assertCm08OpsPermission(actorRoleId);
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const trf = (state.stockTransfers || []).find(function (t) {
      return t.id === transferId || t.transferNumber === transferId;
    });
    if (!trf) return fail('Stock transfer not found: ' + transferId);
    if (trf.status !== 'Draft') {
      return fail('Only Draft transfers can be dispatched (current status: ' + trf.status + ') (OPSV-002).');
    }

    const requiredBySku = {};
    for (let i = 0; i < trf.items.length; i++) {
      const it = trf.items[i];
      requiredBySku[it.sku] = (requiredBySku[it.sku] || 0) + Number(it.qty || 0);
    }
    const skusToCheck = Object.keys(requiredBySku);
    for (let i = 0; i < skusToCheck.length; i++) {
      const sku = skusToCheck[i];
      const avail = BOP.calculations.getStockSummary(state, { sku: sku, locationId: trf.fromLocationId }).available;
      if (avail < requiredBySku[sku]) {
        return fail('Insufficient available stock for ' + sku + ' at ' + trf.fromLocationName + ' (OPSV-002).');
      }
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.stockTransfers.find(function (t) { return t.id === trf.id; });
      let totalQty = 0;

      for (let i = 0; i < target.items.length; i++) {
        const line = target.items[i];
        const srcInv = findOrCreateInventoryRecord(draft, line.sku, line.productId, target.fromLocationId);

        const fifoCost = consumeFifoLots(srcInv, line.qty, line.unitCost);
        line.unitCost = line.qty > 0 ? BOP.calculations.round2(fifoCost / line.qty) : line.unitCost;

        srcInv.available -= line.qty;
        srcInv.inTransit += line.qty;
        totalQty += line.qty;

        addMovement(draft, {
          date: todayISO(),
          type: 'TRANSFER_OUT',
          sourceModule: 'CM-08',
          reference: target.transferNumber,
          sku: line.sku,
          locationId: target.fromLocationId,
          qtyChange: -line.qty,
          bucket: 'available',
          note: 'Dispatched to ' + target.toLocationName
        });
        addMovement(draft, {
          date: todayISO(),
          type: 'TRANSFER_IN_TRANSIT',
          sourceModule: 'CM-08',
          reference: target.transferNumber,
          sku: line.sku,
          locationId: target.fromLocationId,
          qtyChange: line.qty,
          bucket: 'inTransit',
          note: 'In transit at source for ' + target.toLocationName
        });
      }

      target.status = 'In Transit';
      target.dispatchedAt = new Date().toISOString();
      if (user) target.dispatchedBy = user;

      addActivity(draft, {
        type: 'Transfer',
        reference: target.transferNumber,
        date: todayISO(),
        locationId: target.fromLocationId,
        locationName: target.fromLocationName,
        status: 'In Transit',
        summary: 'Dispatched ' + totalQty + ' units to ' + target.toLocationName
      });

      updated = target;
    });

    return ok(updated);
  }

  /**
   * Receive an In-Transit or Partially Received Stock Transfer (WF-CM08-03 / OPS-025..028).
   * Moves source inTransit -> destination available for received qty only.
   * Blocks over-receive; leaves shortfall inTransit; preserves org total on every receive.
   */
  function receiveStockTransfer(transferId, receivedItemsOpt, user, actorRoleId) {
    const perm = assertCm08OpsPermission(actorRoleId);
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const trf = (state.stockTransfers || []).find(function (t) {
      return t.id === transferId || t.transferNumber === transferId;
    });
    if (!trf) return fail('Stock transfer not found: ' + transferId);
    if (trf.status !== 'In Transit' && trf.status !== 'Partially Received') {
      return fail('Only In Transit or Partially Received transfers can be received (current status: ' + trf.status + ') (OPSV-003).');
    }

    // Pre-validate all receive quantities against remaining inTransit (OPSV-004)
    const lineReceives = [];
    for (let i = 0; i < trf.items.length; i++) {
      const line = trf.items[i];
      const remaining = Number(line.qty) - Number(line.receivedQty || 0) - Number(line.shortfallClosedQty || 0);
      const override = Array.isArray(receivedItemsOpt)
        ? receivedItemsOpt.find(function (r) { return r.sku === line.sku; })
        : null;
      const recQty = override && override.receivedQty !== undefined ? Number(override.receivedQty) : remaining;

      if (!Number.isFinite(recQty) || recQty < 0) {
        return fail('Receive quantity must be a valid non-negative number for ' + line.sku + '.');
      }
      if (recQty > remaining) {
        return fail('Over-receive blocked for ' + line.sku + ': receive ' + recQty + ' exceeds remaining In Transit ' + remaining + ' (OPSV-004).');
      }
      lineReceives.push({ sku: line.sku, recQty: recQty, remaining: remaining });
    }

    if (lineReceives.every(function (lr) { return lr.recQty === 0; })) {
      return fail('At least one item must have a positive receive quantity.');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.stockTransfers.find(function (t) { return t.id === trf.id; });
      let totalReceivedThisStep = 0;
      let totalRemainingInTransit = 0;

      for (let i = 0; i < target.items.length; i++) {
        const line = target.items[i];
        const recQty = lineReceives[i].recQty;

        if (recQty > 0) {
          const srcInv = findOrCreateInventoryRecord(draft, line.sku, line.productId, target.fromLocationId);
          const dstInv = findOrCreateInventoryRecord(draft, line.sku, line.productId, target.toLocationId);

          srcInv.inTransit = Math.max(0, srcInv.inTransit - recQty);
          dstInv.available += recQty;
          dstInv.costLots.push({
            lotId: 'LOT-' + target.transferNumber + '-' + (i + 1) + '-' + Date.now(),
            grnNumber: target.transferNumber,
            date: todayISO(),
            unitCost: line.unitCost,
            qtyRemaining: recQty
          });

          line.receivedQty = Number(line.receivedQty || 0) + recQty;
          totalReceivedThisStep += recQty;

          addMovement(draft, {
            date: todayISO(),
            type: 'TRANSFER_IN_TRANSIT_OUT',
            sourceModule: 'CM-08',
            reference: target.transferNumber,
            sku: line.sku,
            locationId: target.fromLocationId,
            qtyChange: -recQty,
            bucket: 'inTransit',
            note: 'Cleared In Transit on receive at ' + target.toLocationName
          });
          addMovement(draft, {
            date: todayISO(),
            type: 'TRANSFER_IN',
            sourceModule: 'CM-08',
            reference: target.transferNumber,
            sku: line.sku,
            locationId: target.toLocationId,
            qtyChange: recQty,
            bucket: 'available',
            note: 'Received from ' + target.fromLocationName
          });
        }

        const remAfter = Number(line.qty) - Number(line.receivedQty || 0) - Number(line.shortfallClosedQty || 0);
        totalRemainingInTransit += Math.max(0, remAfter);
      }

      target.status = totalRemainingInTransit > 0 ? 'Partially Received' : 'Received';
      if (target.status === 'Received') {
        target.receivedAt = new Date().toISOString();
      }
      if (user) target.receivedBy = user;

      addActivity(draft, {
        type: 'Transfer',
        reference: target.transferNumber,
        date: todayISO(),
        locationId: target.toLocationId,
        locationName: target.toLocationName,
        status: target.status,
        summary: 'Received ' + totalReceivedThisStep + ' units from ' + target.fromLocationName + ' (' + target.status + ')'
      });

      updated = target;
    });

    return ok(updated);
  }

  /**
   * Close remaining In Transit shortfall on a Partially Received transfer via Adjustment/Damage Post (§5.5 / OPS-025).
   */
  function closeTransferShortfall(transferId, sku, qty, reason, actorRoleId) {
    const perm = assertCm08OpsPermission(actorRoleId);
    if (!perm.ok) return perm;
    if (!String(reason || '').trim()) return fail('Reason is required to close transfer shortfall (OPSV-007).');

    const state = BOP.getState();
    const trf = (state.stockTransfers || []).find(function (t) {
      return t.id === transferId || t.transferNumber === transferId;
    });
    if (!trf) return fail('Transfer not found: ' + transferId);
    if (trf.status !== 'Partially Received' && trf.status !== 'In Transit') {
      return fail('Transfer has no open In Transit shortfall.');
    }
    const line = (trf.items || []).find(function (l) { return l.sku === sku; });
    if (!line) return fail('SKU ' + sku + ' not found on transfer.');
    const remaining = Number(line.qty) - Number(line.receivedQty || 0) - Number(line.shortfallClosedQty || 0);
    const closeQty = Number(qty || remaining);
    if (closeQty <= 0 || closeQty > remaining) {
      return fail('Shortfall close qty must be between 1 and ' + remaining + '.');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.stockTransfers.find(function (t) { return t.id === trf.id; });
      const tLine = target.items.find(function (l) { return l.sku === sku; });
      const srcInv = findOrCreateInventoryRecord(draft, tLine.sku, tLine.productId, target.fromLocationId);
      srcInv.inTransit = Math.max(0, srcInv.inTransit - closeQty);
      tLine.shortfallClosedQty = Number(tLine.shortfallClosedQty || 0) + closeQty;

      addMovement(draft, {
        date: todayISO(),
        type: 'TRANSFER_SHORTFALL_CLOSE',
        sourceModule: 'CM-08',
        reference: target.transferNumber,
        sku: tLine.sku,
        locationId: target.fromLocationId,
        qtyChange: -closeQty,
        bucket: 'inTransit',
        note: 'Shortfall closed: ' + reason
      });

      const remTotal = target.items.reduce(function (s, l) {
        return s + Math.max(0, Number(l.qty) - Number(l.receivedQty || 0) - Number(l.shortfallClosedQty || 0));
      }, 0);
      if (remTotal === 0) {
        target.status = 'Received';
        target.receivedAt = new Date().toISOString();
      }
      updated = target;
    });

    return ok(updated);
  }

  /**
   * Create Stock Count (WF-CM08-04 / OPS-010 / OPSV-006).
   * Baseline = CM-07 system on-hand at count time.
   */
  function createStockCount(input, actorRoleId) {
    const perm = assertCm08OpsPermission(actorRoleId || (input && input.actorRoleId));
    if (!perm.ok) return perm;

    const state = BOP.getState();
    if (!input || !input.locationId) return fail('Location is required for Stock Count.');
    const loc = (state.locations || []).find(function (l) { return l.id === input.locationId; });
    if (!loc || loc.status !== 'Active') return fail('Location must exist and be Active.');
    if (!Array.isArray(input.items) || input.items.length === 0) return fail('At least one line is required for Stock Count.');

    let created = null;
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.stockCounts)) draft.stockCounts = [];
      const countNo = nextDraftRef(draft, 'CNT-2026', 'CNT', 4);
      const lines = input.items.map(function (it) {
        const prod = draft.products.find(function (p) { return p.sku === it.sku; });
        const baseline = BOP.calculations.getStockSummary(draft, { sku: it.sku, locationId: input.locationId }).available;
        const counted = Math.max(0, Number(it.countedQty !== undefined ? it.countedQty : baseline));
        return {
          sku: it.sku,
          name: prod ? prod.name : it.sku,
          baselineQty: baseline,
          countedQty: counted,
          variance: counted - baseline
        };
      });
      const hasVariance = lines.some(function (l) { return l.variance !== 0; });
      created = {
        id: countNo,
        countNumber: countNo,
        date: todayISO(),
        locationId: input.locationId,
        locationName: getLocationName(draft, input.locationId),
        baselineRef: 'CM07-SNAP-' + Date.now(),
        isMaterial: Boolean(input.isMaterial),
        hasVariance: hasVariance,
        status: (hasVariance && input.isMaterial) ? 'Pending Approval' : 'Draft',
        createdBy: input.user || actorRoleId || 'BR-05',
        createdByRole: actorRoleId || 'BR-05',
        approvedBy: null,
        items: lines
      };
      draft.stockCounts.unshift(created);
    });

    return ok(created);
  }

  /**
   * Complete Stock Count & reflect variances into CM-07 (OPSV-006 / OPSV-008 / SoD-01).
   */
  function completeStockCount(countId, approverRoleId, approverName) {
    const perm = assertCm08OpsPermission(approverRoleId);
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const cnt = (state.stockCounts || []).find(function (c) { return c.id === countId || c.countNumber === countId; });
    if (!cnt) return fail('Stock count not found: ' + countId);
    if (cnt.status === 'Completed') return fail('Stock count is already Completed.');
    if (!cnt.baselineRef) return fail('CM-07 baseline reference is required (OPSV-006).');

    if (cnt.isMaterial && cnt.hasVariance) {
      if (!approverRoleId || ['BR-01', 'BR-03', 'BR-04'].indexOf(approverRoleId) === -1) {
        return fail('Material count variance requires approval (BR-04 / BR-03 / BR-01) (OPSV-008).');
      }
      const sodMode = (state.config && state.config.sodMode) || 'Standard';
      const sameActor = (approverName && cnt.createdBy === approverName) || (approverRoleId && cnt.createdByRole === approverRoleId && !approverName);
      if (sodMode !== 'Relaxed' && sameActor) {
        return fail('SoD-01: Creator cannot be sole approver for material count variance.');
      }
    }

    for (let i = 0; i < cnt.items.length; i++) {
      const line = cnt.items[i];
      if (line.variance !== 0) {
        const refRes = reflectStockOperation({
          sourceModule: 'CM-08',
          reference: cnt.countNumber,
          eventType: 'COUNT_VARIANCE',
          sku: line.sku,
          locationId: cnt.locationId,
          bucket: 'available',
          deltaQty: line.variance,
          note: 'Count variance (baseline ' + line.baselineQty + ' -> counted ' + line.countedQty + ')'
        });
        if (!refRes.ok) return refRes;
      }
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.stockCounts.find(function (c) { return c.id === cnt.id; });
      target.status = 'Completed';
      target.completedAt = new Date().toISOString();
      if (approverName || approverRoleId) target.approvedBy = approverName || approverRoleId;
      updated = target;
    });
    if (updated && Array.isArray(updated.items)) {
      const st = BOP.getState();
      let totalValDelta = 0;
      updated.items.forEach(function (line) {
        if (line.variance && line.variance !== 0) {
          const uCost = getSkuUnitCostForAccounting(st, line.sku, updated.locationId);
          totalValDelta = BOP.calculations.round2(totalValDelta + (Number(line.variance) * uCost));
        }
      });
      if (totalValDelta !== 0) {
        emitIasEvent({
          sourceModule: 'CM-08',
          sourceDocumentId: updated.id,
          eventType: 'STOCK-COUNT',
          accountingDate: updated.date || todayISO(),
          storeOrHo: updated.locationId,
          payload: { valueDelta: totalValDelta, reason: 'Stock count variance (' + updated.countNumber + ')' }
        }, { actorRoleId: approverRoleId });
      }
    }
    return ok(updated);
  }

  /**
   * Create & Post Stock Adjustment (WF-CM08-05 / OPS-011..013 / OPSV-007 / OPSV-008).
   */
  function createStockAdjustment(input, actorRoleId) {
    const perm = assertCm08OpsPermission(actorRoleId || (input && input.actorRoleId));
    if (!perm.ok) return perm;

    if (!input || !input.locationId || !input.sku) return fail('Location and SKU are required.');
    if (!String(input.reason || '').trim()) return fail('Controlled reason is required for Stock Adjustment (OPSV-007).');
    if (CM08_ADJUSTMENT_REASONS.indexOf(input.reason) === -1) {
      return fail('Reason must be from controlled Assumed demo set: ' + CM08_ADJUSTMENT_REASONS.join(', '));
    }
    const deltaQty = Number(input.deltaQty || 0);
    if (deltaQty === 0) return fail('Adjustment delta cannot be zero.');

    let created = null;
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.stockAdjustments)) draft.stockAdjustments = [];
      const adjNo = nextDraftRef(draft, 'ADJ-2026', 'ADJ', 4);
      created = {
        id: adjNo,
        adjustmentNumber: adjNo,
        date: todayISO(),
        locationId: input.locationId,
        locationName: getLocationName(draft, input.locationId),
        sku: input.sku,
        bucket: input.bucket || 'available',
        deltaQty: deltaQty,
        reason: input.reason,
        isMaterial: Boolean(input.isMaterial),
        status: input.isMaterial ? 'Pending Approval' : 'Draft',
        createdBy: input.user || actorRoleId || 'BR-05',
        createdByRole: actorRoleId || 'BR-05',
        approvedBy: null
      };
      draft.stockAdjustments.unshift(created);
    });
    return ok(created);
  }

  function postStockAdjustment(adjId, approverRoleId, approverName) {
    const perm = assertCm08OpsPermission(approverRoleId);
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const adj = (state.stockAdjustments || []).find(function (a) { return a.id === adjId || a.adjustmentNumber === adjId; });
    if (!adj) return fail('Adjustment not found: ' + adjId);
    if (adj.status === 'Posted') return fail('Adjustment is already Posted.');

    if (adj.isMaterial) {
      if (!approverRoleId || ['BR-01', 'BR-03', 'BR-04'].indexOf(approverRoleId) === -1) {
        return fail('Material adjustment requires approval (BR-04 / BR-03 / BR-01) (OPSV-008).');
      }
      const sodMode = (state.config && state.config.sodMode) || 'Standard';
      const sameActor = (approverName && adj.createdBy === approverName) || (approverRoleId && adj.createdByRole === approverRoleId && !approverName);
      if (sodMode !== 'Relaxed' && sameActor) {
        return fail('SoD-01: Creator cannot be sole approver for material adjustment (OPSV-008).');
      }
    }

    const refRes = reflectStockOperation({
      sourceModule: 'CM-08',
      reference: adj.adjustmentNumber,
      eventType: 'ADJUSTMENT',
      sku: adj.sku,
      locationId: adj.locationId,
      bucket: adj.bucket,
      deltaQty: adj.deltaQty,
      note: 'Adjustment (' + adj.reason + ')'
    });
    if (!refRes.ok) return refRes;

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.stockAdjustments.find(function (a) { return a.id === adj.id; });
      target.status = 'Posted';
      target.postedAt = new Date().toISOString();
      if (approverName || approverRoleId) target.approvedBy = approverName || approverRoleId;
      updated = target;
    });
    if (updated && updated.deltaQty) {
      const st = BOP.getState();
      const uCost = getSkuUnitCostForAccounting(st, updated.sku, updated.locationId);
      const valDelta = BOP.calculations.round2(Number(updated.deltaQty) * uCost);
      if (valDelta !== 0) {
        emitIasEvent({
          sourceModule: 'CM-08',
          sourceDocumentId: updated.id,
          eventType: 'STOCK-ADJ',
          accountingDate: updated.date || todayISO(),
          storeOrHo: updated.locationId,
          payload: { sku: updated.sku, deltaQty: updated.deltaQty, valueDelta: valDelta, reason: updated.reason }
        }, { actorRoleId: approverRoleId });
      }
    }
    return ok(updated);
  }

  /**
   * Damaged Stock Disposition (WF-CM08-06 / OPS-014 / OPSV-009).
   */
  function recordDamagedDisposition(input, actorRoleId) {
    const perm = assertCm08OpsPermission(actorRoleId || (input && input.actorRoleId));
    if (!perm.ok) return perm;

    if (!input || !input.locationId || !input.sku) return fail('Location and SKU are required.');
    const qty = Number(input.qty || 0);
    if (qty <= 0) return fail('Quantity must be greater than 0.');
    const disposition = input.disposition || 'Move to Damaged';
    if (['Move to Damaged', 'Write-off', 'Return to Supplier'].indexOf(disposition) === -1) {
      return fail('Invalid disposition: ' + disposition);
    }

    const state = BOP.getState();
    if (disposition === 'Write-off' && input.isMaterial) {
      const approverRole = input.approverRoleId;
      if (!approverRole || ['BR-01', 'BR-03', 'BR-04'].indexOf(approverRole) === -1) {
        return fail('Material damage write-off requires approval (BR-04 / BR-03 / BR-01) (OPSV-008).');
      }
      const sodMode = (state.config && state.config.sodMode) || 'Standard';
      const creator = input.user || actorRoleId || 'BR-05';
      const approver = input.approverName || approverRole;
      const sameActor = (input.approverName && creator === input.approverName) || (actorRoleId && approverRole === actorRoleId && !input.approverName);
      if (sodMode !== 'Relaxed' && sameActor && creator === approver) {
        return fail('SoD-01: Creator cannot be sole approver for material damage write-off (OPSV-008).');
      }
    }

    const inv = (state.inventory || []).find(function (r) { return r.sku === input.sku && r.locationId === input.locationId; });
    if (disposition === 'Move to Damaged') {
      if (!inv || Number(inv.available || 0) < qty) {
        return fail('Insufficient Available stock to mark Damaged (OPSV-009).');
      }
    } else {
      if (!inv || Number(inv.damaged || 0) < qty) {
        return fail('Insufficient Damaged stock for ' + disposition + ' (OPSV-009).');
      }
    }

    let created = null;
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.damagedDispositions)) draft.damagedDispositions = [];
      const dmgNo = nextDraftRef(draft, 'DMG-2026', 'DMG', 4);
      const rec = draft.inventory.find(function (r) { return r.sku === input.sku && r.locationId === input.locationId; });

      if (disposition === 'Move to Damaged') {
        rec.available -= qty;
        rec.damaged += qty;
        addMovement(draft, {
          date: todayISO(),
          type: 'DAMAGE_MARK',
          sourceModule: 'CM-08',
          reference: dmgNo,
          sku: input.sku,
          locationId: input.locationId,
          qtyChange: qty,
          bucket: 'damaged',
          note: input.reason || 'Moved Available -> Damaged'
        });
      } else {
        rec.damaged -= qty;
        addMovement(draft, {
          date: todayISO(),
          type: disposition === 'Write-off' ? 'DAMAGE_WRITEOFF' : 'DAMAGE_RETURN_SUPPLIER',
          sourceModule: 'CM-08',
          reference: dmgNo,
          sku: input.sku,
          locationId: input.locationId,
          qtyChange: -qty,
          bucket: 'damaged',
          note: disposition + (input.reason ? ': ' + input.reason : '')
        });
      }

      created = {
        id: dmgNo,
        date: todayISO(),
        locationId: input.locationId,
        locationName: getLocationName(draft, input.locationId),
        sku: input.sku,
        qty: qty,
        disposition: disposition,
        reason: input.reason || '',
        createdBy: input.user || actorRoleId || 'BR-05'
      };
      draft.damagedDispositions.unshift(created);
    });
    if (created && created.disposition === 'Write-off') {
      const st = BOP.getState();
      const uCost = getSkuUnitCostForAccounting(st, created.sku, created.locationId);
      const valDelta = -BOP.calculations.round2(Number(created.qty) * uCost);
      if (valDelta !== 0) {
        emitIasEvent({
          sourceModule: 'CM-08',
          sourceDocumentId: created.id,
          eventType: 'STOCK-DAMAGED',
          accountingDate: created.date,
          storeOrHo: created.locationId,
          payload: { sku: created.sku, qty: created.qty, valueDelta: valDelta, reason: created.reason || 'Damaged write-off' }
        }, { actorRoleId: actorRoleId });
      }
    }
    return ok(created);
  }

  /**
   * Complete a Sale at a retail store.
   * Validates available stock, deducts FIFO COGS, updates inventory, records invoice & payments.
   */
  // =========================================================================
  // CM-10 — SALES & BILLING (POS, ESTIMATES, HOLDS, RETURNS)
  // =========================================================================

  function resolveSalesActor(state, input) {
    const users = state.users || [];
    const activeUserId = (input && input.actorUserId) || (state.session && state.session.activeUserId) || 'USR-003';
    const activeUser = users.find(function (u) { return u.id === activeUserId; }) || null;
    const roleCode = (input && input.actorRoleId) || (activeUser && activeUser.roleCode) || 'BR-04';
    const actorName = (input && input.actorName) || (activeUser && activeUser.name) || roleCode;
    return {
      userId: activeUser ? activeUser.id : activeUserId,
      roleCode: roleCode,
      name: actorName
    };
  }

  function assertSalesOpsPermission(actorRoleId, actionLabel) {
    if (actorRoleId === 'BR-06') {
      return fail('Role BR-06 (Procurement Executive) has None access on CM-10 Sales & Billing.');
    }
    if (['BR-07', 'BR-04'].indexOf(actorRoleId) === -1) {
      return fail('Role ' + actorRoleId + ' is View-only on CM-10 Sales & Billing (BR-07 / BR-04 Ops required for ' + actionLabel + ').');
    }
    return ok(true);
  }

  function canViewSales(actorRoleId) {
    return actorRoleId !== 'BR-06';
  }

  function assertIndependentApprover(actor, input, actionLabel) {
    const approverRole = input && input.approverRoleId;
    const approverUserId = input && input.approverUserId;
    if (!approverRole || ['BR-04', 'BR-03', 'BR-01'].indexOf(approverRole) === -1) {
      return fail(actionLabel + ' requires independent approval (BR-04 / BR-03 / BR-01) (SR-030 / SRV-018).');
    }
    if (approverUserId && approverUserId === actor.userId) {
      return fail('Self-approval is blocked under simulated Standard SoD: approver cannot be the same user as initiator/executor (' + actor.userId + ') (SR-030 / SoD-03).');
    }
    if (!approverUserId && approverRole === actor.roleCode) {
      return fail('Self-approval is blocked under simulated Standard SoD: approver role (' + approverRole + ') must be independent of initiator/executor (SR-030 / SoD-03).');
    }
    if (input && input.refundExecutorUserId && approverUserId && input.refundExecutorUserId === approverUserId) {
      return fail('Refund executor cannot be the independent approver for the same refund (SoD-03 / SoD-03a).');
    }
    return ok(true);
  }

  /**
   * Complete a Sale (Scenario D / §11.1 / §11.6 coordinated completion).
   * Atomically validates, reduces Available (or Reserved when consuming a Hold) once,
   * records CM-12 tender/AR triggers, and persists the Completed invoice.
   */
  function completeSale(input) {
    const state = BOP.getState();
    const actor = resolveSalesActor(state, input);
    const perm = assertSalesOpsPermission(actor.roleCode, 'Finalise Sale');
    if (!perm.ok) return perm;

    if (!input || !input.locationId) return fail('Store location is required (SRV-001).');
    const saleLoc = (state.locations || []).find(function (l) { return l.id === input.locationId; });
    if (!saleLoc || saleLoc.status !== 'Active') {
      return fail('Sale location must exist and be Active (SR-001).');
    }
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail('Cart is empty. Add at least one product (SRV-002).');
    }

    // Idempotent retry check (SR-026 / SRV-008 / SRV-015)
    if (input.invoiceNumber) {
      const dup = (state.sales || []).find(function (s) { return s.invoiceNumber === input.invoiceNumber; });
      if (dup) {
        return fail('Duplicate invoice reference: ' + input.invoiceNumber + ' is already ' + dup.status + ' (SR-026 / SRV-008).');
      }
    }

    // Reject old-gold / scrap exchange tender (SRV-007 / SR-011)
    if (input.paymentMode && /old.?gold|scrap/i.test(String(input.paymentMode))) {
      return fail('Old-gold / scrap exchange tender is not permitted in CM-10 (SRV-007).');
    }
    if (Array.isArray(input.paymentBreakdown)) {
      for (let pb = 0; pb < input.paymentBreakdown.length; pb++) {
        if (input.paymentBreakdown[pb] && input.paymentBreakdown[pb].mode && /old.?gold|scrap/i.test(String(input.paymentBreakdown[pb].mode))) {
          return fail('Old-gold / scrap exchange tender is not permitted in CM-10 (SRV-007).');
        }
      }
    }

    if (input.customerId) {
      const selectedCust = (state.customers || []).find(function (c) { return c.id === input.customerId; });
      if (!selectedCust) {
        return fail('Selected customer not found: ' + input.customerId + ' (SRV-005).');
      }
      if (selectedCust.status !== 'Active') {
        return fail('Inactive customer "' + selectedCust.name + '" cannot be selected as registered buyer on a new sale (CR-002 / SR-007). Proceed as Walk-in or activate customer.');
      }
    }

    const heldSale = input.heldSaleId
      ? (state.heldSales || []).find(function (h) { return h.id === input.heldSaleId; })
      : null;
    if (input.heldSaleId && (!heldSale || heldSale.status !== 'Held')) {
      return fail('Held sale not found or already consumed/released: ' + input.heldSaleId);
    }
    if (heldSale && heldSale.locationId !== input.locationId) {
      return fail('Held sale belongs to location ' + heldSale.locationId + ', not ' + input.locationId);
    }

    for (let i = 0; i < input.items.length; i++) {
      const line = input.items[i];
      const qty = Number(line.qty || 0);
      if (qty <= 0) return fail('Item quantity must be greater than 0.');
      const prod = (state.products || []).find(function (p) { return p.sku === line.sku || p.id === line.productId; });
      if (prod && prod.itemType === 'non_saleable') {
        return fail('Non-Saleable Item ' + prod.sku + ' cannot be selected or sold at the Sales Counter (NS-02).');
      }
      if (prod && prod.itemType === 'temporary_saleable' && prod.status === 'Closed') {
        return fail('Closed Temporary Saleable Item ' + prod.sku + ' cannot be sold (TMP-06).');
      }
      if (prod && prod.status !== 'Active') {
        return fail('Inactive or Out-of-Stock product ' + prod.sku + ' cannot be sold in a new transaction (PR-004 / SRV-003).');
      }
      const stockSum = BOP.calculations.getStockSummary(state, { sku: line.sku, locationId: input.locationId });
      const heldLine = heldSale && (heldSale.items || []).find(function (hl) { return hl.sku === line.sku; });
      const heldQty = heldLine ? Math.min(qty, Number(heldLine.qty || 0)) : 0;
      const availNeeded = qty - heldQty;
      if (heldQty > stockSum.reserved) {
        return fail('Insufficient Reserved stock for held line ' + line.sku + ' (Reserved: ' + stockSum.reserved + ').');
      }
      if (availNeeded > stockSum.available) {
        return fail('Insufficient stock for ' + line.sku + ' at ' + getLocationName(state, input.locationId) + ' (Available: ' + stockSum.available + ') (SRV-004).');
      }
    }

    const taxRate = input.taxRate !== undefined ? Number(input.taxRate) : Number(state.config.defaultTaxRatePct || 3);
    const totals = BOP.calculations.calculateSaleTotals(
      input.items,
      input.discountInput || input.discountAmount || 0,
      input.discountMode || 'AMOUNT',
      taxRate
    );

    const maxDiscPct = getDiscountPolicy().normalDiscountLimitPct;
    let discountApproval = null;
    if (totals.grossSales > 0) {
      const actualPct = (totals.discountAmount / totals.grossSales) * 100;
      if (actualPct > maxDiscPct + 0.01 && !input.allowDiscountOverride) {
        const apprCheck = assertIndependentApprover(actor, input, 'Discount exceeding demo limit (' + maxDiscPct + '%)');
        if (!apprCheck.ok) return apprCheck;
        discountApproval = {
          approverRoleId: input.approverRoleId,
          approverUserId: input.approverUserId || input.approverRoleId,
          thresholdPct: maxDiscPct,
          actualPct: BOP.calculations.round2(actualPct)
        };
      }
    }

    let createdSale = null;
    try {
      BOP.updateState(function (draft) {
        if (!Array.isArray(draft.heldSales)) draft.heldSales = [];
        const invoiceNumber = input.invoiceNumber || nextDraftRef(draft, 'INV-2026', 'INV-2026', 4);
        const cust = input.customerId ? draft.customers.find(function (c) { return c.id === input.customerId; }) : null;
        const customerName = cust ? cust.name : (input.customerName || 'Walk-in Customer');
        const saleDate = input.date || todayISO();

        if (input.simulateCm07Failure) {
          throw new Error('Simulated CM-07 stock reflection failure — Finalise aborted with zero partial outcomes (§11.6 / SRV-014).');
        }

        const draftHold = heldSale ? draft.heldSales.find(function (h) { return h.id === heldSale.id; }) : null;
        let cogsTotal = 0;
        let totalUnits = 0;
        const preparedItems = input.items.map(function (it) {
          const prod = draft.products.find(function (p) { return p.sku === it.sku || p.id === it.productId; });
          const sku = prod ? prod.sku : it.sku;
          const productId = prod ? prod.id : it.productId;
          const qty = Number(it.qty);
          const unitPrice = Number(it.unitPrice !== undefined ? it.unitPrice : (prod ? prod.sellingPrice : 0));
          const fallbackCost = prod ? Number(prod.landedCost || prod.purchaseCost || 0) : 0;

          const invRec = findOrCreateInventoryRecord(draft, sku, productId, input.locationId);
          const lineCogs = consumeFifoLots(invRec, qty, fallbackCost);

          const heldLine = draftHold && (draftHold.items || []).find(function (hl) { return hl.sku === sku; });
          const heldConsumeQty = heldLine ? Math.min(qty, Number(heldLine.qty || 0)) : 0;
          const availConsumeQty = qty - heldConsumeQty;

          if (heldConsumeQty > 0) {
            invRec.reserved -= heldConsumeQty;
            addMovement(draft, {
              date: saleDate,
              type: 'SALE',
              sourceModule: 'CM-10',
              reference: invoiceNumber,
              sku: sku,
              locationId: input.locationId,
              qtyChange: -heldConsumeQty,
              bucket: 'reserved',
              note: 'Consumed held sale ' + draftHold.id + ' for ' + customerName
            });
          }
          if (availConsumeQty > 0) {
            invRec.available -= availConsumeQty;
            addMovement(draft, {
              date: saleDate,
              type: 'SALE',
              sourceModule: 'CM-10',
              reference: invoiceNumber,
              sku: sku,
              locationId: input.locationId,
              qtyChange: -availConsumeQty,
              bucket: 'available',
              note: 'Sold to ' + customerName
            });
          }

          cogsTotal = BOP.calculations.round2(cogsTotal + lineCogs);
          totalUnits += qty;

          return {
            productId: productId,
            sku: sku,
            name: prod ? prod.name : (it.name || sku),
            qty: qty,
            unitPrice: unitPrice,
            unitCost: qty > 0 ? BOP.calculations.round2(lineCogs / qty) : fallbackCost,
            lineTotal: BOP.calculations.round2(qty * unitPrice),
            cogs: lineCogs
          };
        });

        if (draftHold) {
          draftHold.status = 'Consumed';
          draftHold.consumedInvoiceNumber = invoiceNumber;
          draftHold.consumedAt = saleDate;
        }

        if (input.simulateCm12Failure) {
          throw new Error('Simulated CM-12 tender/AR trigger failure — Finalise aborted with zero partial outcomes (§11.6 / SRV-014).');
        }

        const attemptId = input.coordinationAttemptId || null;
        if (attemptId && (draft.payments || []).some(function (p) { return p.coordinationAttemptId === attemptId && p.status === 'Posted'; })) {
          throw new Error('Duplicate settlement trigger rejected for coordination attempt ' + attemptId + ' (OF-019 / OFV-007).');
        }

        const paymentsInput = Array.isArray(input.paymentBreakdown)
          ? input.paymentBreakdown
          : [{ mode: input.paymentMode || 'Cash', amount: totals.grandTotal }];

        let amountPaid = 0;
        const resolvedBreakdown = [];
        for (let p = 0; p < paymentsInput.length; p++) {
          const payAmt = BOP.calculations.round2(paymentsInput[p].amount || 0);
          const payMode = paymentsInput[p].mode || 'Cash';
          if (payAmt > 0) {
            const modeCheck = validateFinancePaymentMode(payMode, draft);
            if (!modeCheck.ok) {
              throw new Error(modeCheck.error);
            }
            const masterCheck = resolveSettlementBankCashAccount(
              modeCheck.data,
              paymentsInput[p].bankCashAccountId || input.bankCashAccountId || null,
              draft,
              { strictMasterRequired: Boolean(input.strictMasterRequired) }
            );
            if (!masterCheck.ok) {
              throw new Error(masterCheck.error);
            }
            const master = masterCheck.data;
            amountPaid = BOP.calculations.round2(amountPaid + payAmt);
            resolvedBreakdown.push({
              mode: modeCheck.data,
              amount: payAmt,
              bankCashAccountId: master.id,
              bankCashAccountName: master.name
            });
            draft.payments.unshift({
              id: nextDraftRef(draft, 'PAY-2026', 'PAY-2026', 4),
              paymentNumber: nextDraftRef(draft, 'PAY-R', 'PAY-R', 4),
              date: saleDate,
              type: 'Sales Receipt',
              direction: 'Inflow',
              partyId: cust ? cust.id : null,
              partyName: customerName,
              referenceNumber: invoiceNumber,
              locationId: input.locationId,
              mode: modeCheck.data,
              bankCashAccountId: master.id,
              bankCashAccountName: master.name,
              amount: payAmt,
              status: 'Posted',
              sourceModule: 'CM-10',
              embeddedInSaleId: invoiceNumber,
              coordinationAttemptId: attemptId,
              recordedBy: actor.name + ' (' + actor.roleCode + ')'
            });
          }
        }

        createdSale = {
          id: invoiceNumber,
          invoiceNumber: invoiceNumber,
          date: saleDate,
          locationId: input.locationId,
          locationName: getLocationName(draft, input.locationId),
          customerId: cust ? cust.id : null,
          customerName: customerName,
          isWalkIn: !cust,
          salesperson: input.salesperson || actor.name,
          createdBy: actor.name + ' (' + actor.roleCode + ')',
          heldSaleId: draftHold ? draftHold.id : null,
          estimateId: input.estimateId || null,
          discountApproval: discountApproval,
          status: 'Completed',
          items: preparedItems,
          grossSales: totals.grossSales,
          discountAmount: totals.discountAmount,
          netSales: totals.netSales,
          taxRate: totals.taxRate,
          taxAmount: totals.taxAmount,
          grandTotal: totals.grandTotal,
          amountPaid: amountPaid,
          balanceDue: BOP.calculations.round2(Math.max(0, totals.grandTotal - amountPaid)),
          cogsTotal: cogsTotal,
          paymentBreakdown: resolvedBreakdown.length > 0 ? resolvedBreakdown : paymentsInput
        };

        draft.sales.unshift(createdSale);

        // TMP-05: Sync Temporary Saleable Item stock status (Active -> Out of Stock when Available reaches 0)
        for (let k = 0; k < preparedItems.length; k++) {
          syncTemporaryItemStockStatus(draft, preparedItems[k].sku);
        }

        addActivity(draft, {
          type: 'Sale',
          reference: invoiceNumber,
          date: saleDate,
          locationId: input.locationId,
          locationName: createdSale.locationName,
          status: 'Completed',
          summary: 'Sale to ' + customerName + ' (' + totalUnits + ' units, ' + BOP.calculations.formatCurrency(totals.grandTotal) + ')'
        });
      });
    } catch (coordErr) {
      return fail(coordErr.message || 'Finalise Sale failed during coordinated completion.');
    }

    if (createdSale) {
      const sClass = createdSale.balanceDue <= 0.009 ? 'FULL_TENDER' : (createdSale.amountPaid > 0 ? 'PARTIAL' : 'CREDIT_OPEN');
      emitIasEvent({
        sourceModule: 'CM-10',
        sourceDocumentId: createdSale.id,
        eventType: 'SALE-FINAL',
        accountingDate: createdSale.date,
        storeOrHo: createdSale.locationId,
        payload: {
          customerId: createdSale.customerId,
          settlementClass: sClass,
          tenderLines: (createdSale.paymentBreakdown || []).map(function (p) {
            return {
              mode: p.mode,
              amount: p.amount,
              bankCashAccountId: p.bankCashAccountId || null,
              bankCashAccountName: p.bankCashAccountName || null
            };
          }),
          subtotal: createdSale.grossSales,
          discountAmount: createdSale.discountAmount,
          taxAmount: createdSale.taxAmount,
          grandTotal: createdSale.grandTotal,
          cogsTotal: createdSale.cogsTotal
        }
      }, { actorUserId: input.actorUserId, actorRoleId: input.actorRoleId });
    }

    return ok(createdSale);
  }

  /**
   * CM-10 (§11.4): Save Estimate (non-final quote; zero stock or finance impact).
   */
  function saveEstimate(input) {
    const state = BOP.getState();
    const actor = resolveSalesActor(state, input);
    const perm = assertSalesOpsPermission(actor.roleCode, 'Save Estimate');
    if (!perm.ok) return perm;

    if (!input || !input.locationId) return fail('Store location is required.');
    const saleLoc = (state.locations || []).find(function (l) { return l.id === input.locationId; });
    if (!saleLoc || saleLoc.status !== 'Active') return fail('Location must exist and be Active.');
    if (!Array.isArray(input.items) || input.items.length === 0) return fail('Estimate must contain at least one item.');

    if (input.customerId) {
      const selectedCust = (state.customers || []).find(function (c) { return c.id === input.customerId; });
      if (!selectedCust || selectedCust.status !== 'Active') {
        return fail('Selected customer must exist and be Active.');
      }
    }

    for (let i = 0; i < input.items.length; i++) {
      const line = input.items[i];
      if (Number(line.qty || 0) <= 0) return fail('Item quantity must be greater than 0.');
      const prod = (state.products || []).find(function (p) { return p.sku === line.sku || p.id === line.productId; });
      if (prod && prod.status !== 'Active') return fail('Inactive SKU ' + prod.sku + ' cannot be added.');
    }

    const taxRate = input.taxRate !== undefined ? Number(input.taxRate) : Number(state.config.defaultTaxRatePct || 3);
    const totals = BOP.calculations.calculateSaleTotals(
      input.items,
      input.discountInput || input.discountAmount || 0,
      input.discountMode || 'AMOUNT',
      taxRate
    );

    let created = null;
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.estimates)) draft.estimates = [];
      const estNo = nextDraftRef(draft, 'EST-2026', 'EST-2026', 4);
      const cust = input.customerId ? draft.customers.find(function (c) { return c.id === input.customerId; }) : null;
      created = {
        id: estNo,
        estimateNumber: estNo,
        date: input.date || todayISO(),
        locationId: input.locationId,
        locationName: getLocationName(draft, input.locationId),
        customerId: cust ? cust.id : null,
        customerName: cust ? cust.name : (input.customerName || 'Walk-in Customer'),
        status: 'Saved',
        items: consolidatedItems.map(function (it) {
          const prod = draft.products.find(function (p) { return p.sku === it.sku || p.id === it.productId; });
          return {
            productId: prod ? prod.id : it.productId,
            sku: prod ? prod.sku : it.sku,
            name: prod ? prod.name : (it.name || it.sku),
            qty: Number(it.qty),
            unitPrice: Number(it.unitPrice !== undefined ? it.unitPrice : (prod ? prod.sellingPrice : 0))
          };
        }),
        grossSales: totals.grossSales,
        discountAmount: totals.discountAmount,
        netSales: totals.netSales,
        taxRate: totals.taxRate,
        taxAmount: totals.taxAmount,
        grandTotal: totals.grandTotal,
        createdBy: actor.name + ' (' + actor.roleCode + ')'
      };
      draft.estimates.unshift(created);
      addActivity(draft, {
        type: 'Estimate',
        reference: estNo,
        date: created.date,
        locationId: input.locationId,
        locationName: created.locationName,
        status: 'Saved',
        summary: 'Saved estimate ' + estNo + ' (' + BOP.calculations.formatCurrency(totals.grandTotal) + ')'
      });
    });

    return ok(created);
  }

  /**
   * CM-10 (§11.5): Hold Sale — saves Hold record and moves Available -> Reserved via CM-07.
   */
  function holdSale(input) {
    const state = BOP.getState();
    const actor = resolveSalesActor(state, input);
    const perm = assertSalesOpsPermission(actor.roleCode, 'Hold Sale');
    if (!perm.ok) return perm;

    if (!input || !input.locationId) return fail('Store location is required.');
    const saleLoc = (state.locations || []).find(function (l) { return l.id === input.locationId; });
    if (!saleLoc || saleLoc.status !== 'Active') return fail('Location must exist and be Active.');
    if (!Array.isArray(input.items) || input.items.length === 0) return fail('Cart is empty.');

    if (input.customerId) {
      const selectedCust = (state.customers || []).find(function (c) { return c.id === input.customerId; });
      if (!selectedCust || selectedCust.status !== 'Active') return fail('Selected customer must exist and be Active.');
    }

    for (let i = 0; i < input.items.length; i++) {
      const line = input.items[i];
      const qty = Number(line.qty || 0);
      if (qty <= 0) return fail('Item quantity must be greater than 0.');
      const prod = (state.products || []).find(function (p) { return p.sku === line.sku || p.id === line.productId; });
      if (prod && prod.status !== 'Active') return fail('Inactive SKU ' + prod.sku + ' cannot be held.');
      const avail = BOP.calculations.getStockSummary(state, { sku: line.sku, locationId: input.locationId }).available;
      if (avail < qty) return fail('Insufficient Available stock to hold ' + line.sku + ' (Available: ' + avail + ').');
    }

    const taxRate = input.taxRate !== undefined ? Number(input.taxRate) : Number(state.config.defaultTaxRatePct || 3);
    const totals = BOP.calculations.calculateSaleTotals(
      input.items,
      input.discountInput || input.discountAmount || 0,
      input.discountMode || 'AMOUNT',
      taxRate
    );

    let created = null;
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.heldSales)) draft.heldSales = [];
      const holdNo = nextDraftRef(draft, 'HOLD-2026', 'HOLD-2026', 4);
      const holdDate = input.date || todayISO();
      const cust = input.customerId ? draft.customers.find(function (c) { return c.id === input.customerId; }) : null;

      const preparedItems = input.items.map(function (it) {
        const prod = draft.products.find(function (p) { return p.sku === it.sku || p.id === it.productId; });
        const sku = prod ? prod.sku : it.sku;
        const productId = prod ? prod.id : it.productId;
        const qty = Number(it.qty);
        const invRec = findOrCreateInventoryRecord(draft, sku, productId, input.locationId);
        invRec.available -= qty;
        invRec.reserved += qty;

        addMovement(draft, {
          date: holdDate,
          type: 'RESERVE',
          sourceModule: 'CM-10',
          reference: holdNo,
          sku: sku,
          locationId: input.locationId,
          qtyChange: qty,
          bucket: 'reserved',
          note: 'Hold Sale reserve (' + holdNo + ')'
        });

        return {
          productId: productId,
          sku: sku,
          name: prod ? prod.name : (it.name || sku),
          qty: qty,
          unitPrice: Number(it.unitPrice !== undefined ? it.unitPrice : (prod ? prod.sellingPrice : 0))
        };
      });

      created = {
        id: holdNo,
        holdNumber: holdNo,
        date: holdDate,
        locationId: input.locationId,
        locationName: getLocationName(draft, input.locationId),
        customerId: cust ? cust.id : null,
        customerName: cust ? cust.name : (input.customerName || 'Walk-in Customer'),
        status: 'Held',
        items: preparedItems,
        discountAmount: totals.discountAmount,
        grandTotal: totals.grandTotal,
        createdBy: actor.name + ' (' + actor.roleCode + ')'
      };
      draft.heldSales.unshift(created);
      addActivity(draft, {
        type: 'Hold',
        reference: holdNo,
        date: holdDate,
        locationId: input.locationId,
        locationName: created.locationName,
        status: 'Held',
        summary: 'Held sale ' + holdNo + ' (' + BOP.calculations.formatCurrency(totals.grandTotal) + ')'
      });
    });

    return ok(created);
  }

  /**
   * CM-10 (§11.5): Release Held Sale — moves Reserved -> Available via CM-07.
   */
  function releaseHeldSale(holdId, options) {
    const state = BOP.getState();
    const actor = resolveSalesActor(state, options);
    const perm = assertSalesOpsPermission(actor.roleCode, 'Release Held Sale');
    if (!perm.ok) return perm;

    const existing = (state.heldSales || []).find(function (h) { return h.id === holdId; });
    if (!existing) return fail('Held sale not found: ' + holdId);
    if (existing.status !== 'Held') return fail('Held sale ' + holdId + ' is already ' + existing.status + '.');

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.heldSales.find(function (h) { return h.id === holdId; });
      const relDate = todayISO();
      (target.items || []).forEach(function (it) {
        const invRec = findOrCreateInventoryRecord(draft, it.sku, it.productId, target.locationId);
        const relQty = Math.min(Number(it.qty || 0), Number(invRec.reserved || 0));
        invRec.reserved -= relQty;
        invRec.available += relQty;
        addMovement(draft, {
          date: relDate,
          type: 'RELEASE',
          sourceModule: 'CM-10',
          reference: target.id,
          sku: it.sku,
          locationId: target.locationId,
          qtyChange: -relQty,
          bucket: 'reserved',
          note: 'Released held sale (' + target.id + ')'
        });
      });
      target.status = 'Released';
      target.releasedAt = relDate;
      target.releasedBy = actor.name + ' (' + actor.roleCode + ')';
      addActivity(draft, {
        type: 'Hold',
        reference: target.id,
        date: relDate,
        locationId: target.locationId,
        locationName: target.locationName,
        status: 'Released',
        summary: 'Released held sale ' + target.id
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-10 (SR-027): Compute Draft-aware returnable quantities per SKU for an invoice.
   */
  function getReturnableQuantities(saleIdOrInvoice, excludeDraftId) {
    const state = BOP.getState();
    const origSale = (state.sales || []).find(function (s) {
      return s.id === saleIdOrInvoice || s.invoiceNumber === saleIdOrInvoice;
    });
    if (!origSale) return null;

    const activeReturns = (state.salesReturns || []).filter(function (r) {
      return r.invoiceNumber === origSale.invoiceNumber && r.status !== 'Cancelled' && r.id !== excludeDraftId;
    });

    return (origSale.items || []).map(function (sl) {
      let completedQty = 0;
      let draftQty = 0;
      activeReturns.forEach(function (r) {
        const match = (r.items || []).find(function (ri) { return ri.sku === sl.sku; });
        if (match) {
          if (r.status === 'Draft') {
            draftQty += Number(match.qty || 0);
          } else {
            completedQty += Number(match.qty || 0);
          }
        }
      });
      return {
        sku: sl.sku,
        name: sl.name,
        soldQty: Number(sl.qty || 0),
        completedReturnedQty: completedQty,
        openDraftQty: draftQty,
        remainingReturnableQty: Math.max(0, Number(sl.qty || 0) - completedQty - draftQty)
      };
    });
  }

  function validateReturnDraftLines(state, origSale, items, excludeDraftId) {
    if (!Array.isArray(items) || items.length === 0) {
      return fail('At least one returned item is required.');
    }
    const activeReturns = (state.salesReturns || []).filter(function (r) {
      return r.invoiceNumber === origSale.invoiceNumber && r.status !== 'Cancelled' && r.id !== excludeDraftId;
    });

    for (let i = 0; i < items.length; i++) {
      const retLine = items[i];
      const retQty = Number(retLine.qty || 0);
      if (retQty <= 0) return fail('Return quantity must be greater than 0.');
      const soldLine = origSale.items.find(function (sl) { return sl.sku === retLine.sku; });
      if (!soldLine) return fail('SKU ' + retLine.sku + ' was not on invoice ' + origSale.invoiceNumber + '.');

      let allocated = 0;
      for (let pr = 0; pr < activeReturns.length; pr++) {
        const match = (activeReturns[pr].items || []).find(function (pi) { return pi.sku === retLine.sku; });
        if (match) allocated += Number(match.qty || 0);
      }
      if (allocated + retQty > soldLine.qty) {
        return fail('Return quantity exceeds remaining returnable quantity (including open Draft returns) for ' + retLine.sku + ' (SR-027 / SRV-016).');
      }
    }
    return ok(true);
  }

  /**
   * Allocate an invoice-level discount proportionally across eligible invoice lines
   * using largest-remainder paise rounding so the sum of allocations equals discountAmount exactly.
   */
  function allocateInvoiceDiscountToLines(origSale) {
    const saleItems = origSale.items || [];
    const lineMetrics = saleItems.map(function (sl, idx) {
      const preLineDisc = sl.lineTotal !== undefined
        ? Number(sl.lineTotal)
        : BOP.calculations.round2(Number(sl.qty || 0) * Number(sl.unitPrice || 0));
      const lineDisc = Number(sl.lineDiscount || 0);
      const eligibleValue = BOP.calculations.round2(Math.max(0, preLineDisc - lineDisc));
      return {
        idx: idx,
        sku: sl.sku,
        qty: Number(sl.qty || 0),
        eligibleValue: eligibleValue,
        allocatedInvDiscount: 0,
        netLineTotal: eligibleValue
      };
    });

    const totalEligible = lineMetrics.reduce(function (sum, m) {
      return BOP.calculations.round2(sum + m.eligibleValue);
    }, 0);
    const invDiscount = BOP.calculations.round2(
      Math.min(totalEligible, Math.max(0, Number(origSale.discountAmount || 0)))
    );

    if (invDiscount > 0 && totalEligible > 0) {
      const totalDiscPaise = Math.round(invDiscount * 100);
      let allocatedPaise = 0;
      const remainders = lineMetrics.map(function (m) {
        const exactPaise = (m.eligibleValue / totalEligible) * totalDiscPaise;
        const floored = Math.floor(exactPaise);
        allocatedPaise += floored;
        return { metric: m, floored: floored, frac: exactPaise - floored };
      });
      let leftover = totalDiscPaise - allocatedPaise;
      remainders
        .slice()
        .sort(function (a, b) {
          if (b.frac !== a.frac) return b.frac - a.frac;
          return a.metric.idx - b.metric.idx;
        })
        .forEach(function (entry) {
          if (leftover > 0) {
            entry.floored += 1;
            leftover -= 1;
          }
          entry.metric.allocatedInvDiscount = BOP.calculations.round2(entry.floored / 100);
          entry.metric.netLineTotal = BOP.calculations.round2(
            Math.max(0, entry.metric.eligibleValue - entry.metric.allocatedInvDiscount)
          );
        });
    }
    return lineMetrics;
  }

  /**
   * CM-10 (§11.2): Initiate Return (Draft) — allocates returnable qty without stock/finance effect.
   */
  function initiateSalesReturn(input) {
    const state = BOP.getState();
    const actor = resolveSalesActor(state, input);
    const perm = assertSalesOpsPermission(actor.roleCode, 'Initiate Return');
    if (!perm.ok) return perm;

    if (!input || (!input.saleId && !input.invoiceNumber)) {
      return fail('Original sale reference is required for a sales return (SRV-009).');
    }
    const origSale = (state.sales || []).find(function (s) {
      return s.id === input.saleId || s.invoiceNumber === input.invoiceNumber;
    });
    if (!origSale || origSale.status !== 'Completed') {
      return fail('Completed original sale not found (SRV-009).');
    }

    const lineCheck = validateReturnDraftLines(state, origSale, input.items, null);
    if (!lineCheck.ok) return lineCheck;

    let createdDraft = null;
    BOP.updateState(function (draft) {
      const returnNumber = nextDraftRef(draft, 'RET-2026', 'RET-2026', 4);
      const retDate = input.date || todayISO();
      const allocatedLines = allocateInvoiceDiscountToLines(origSale);
      const priorReturns = (draft.salesReturns || []).filter(function (r) {
        return (r.saleId === origSale.id || r.invoiceNumber === origSale.invoiceNumber) &&
          (r.status === 'Completed' || r.status === 'Draft');
      });

      let netReturnAmount = 0;
      const preparedItems = input.items.map(function (it) {
        const soldLine = origSale.items.find(function (sl) { return sl.sku === it.sku; });
        const metric = allocatedLines.find(function (m) { return m.sku === it.sku; });
        const lineNetTotal = metric ? metric.netLineTotal : BOP.calculations.round2(soldLine.qty * soldLine.unitPrice);

        let prevRetQty = 0;
        let prevRetNet = 0;
        for (let pr = 0; pr < priorReturns.length; pr++) {
          const match = (priorReturns[pr].items || []).find(function (pi) { return pi.sku === it.sku; });
          if (match) {
            prevRetQty += Number(match.qty || 0);
            prevRetNet = BOP.calculations.round2(prevRetNet + Number(match.returnAmount || 0));
          }
        }

        const qty = Number(it.qty);
        const remQty = Math.max(0, Number(soldLine.qty) - prevRetQty);
        const remNet = BOP.calculations.round2(Math.max(0, lineNetTotal - prevRetNet));
        let lineRetAmt;
        if (qty >= remQty) {
          lineRetAmt = remNet;
        } else {
          lineRetAmt = BOP.calculations.round2(Math.min(remNet, (lineNetTotal * qty) / Number(soldLine.qty)));
        }

        const grossLineVal = BOP.calculations.round2(qty * Number(soldLine.unitPrice || 0));
        const lineAllocatedDisc = BOP.calculations.round2(Math.max(0, grossLineVal - lineRetAmt));
        netReturnAmount = BOP.calculations.round2(netReturnAmount + lineRetAmt);
        return {
          productId: soldLine.productId,
          sku: soldLine.sku,
          name: soldLine.name,
          qty: qty,
          unitPrice: soldLine.unitPrice,
          unitCost: soldLine.unitCost,
          allocatedDiscount: lineAllocatedDisc,
          returnAmount: lineRetAmt
        };
      });

      const origNetSales = BOP.calculations.round2(
        origSale.netSales !== undefined ? Number(origSale.netSales) : Number(origSale.grossSales || 0) - Number(origSale.discountAmount || 0)
      );
      const priorNetReturned = priorReturns.reduce(function (s, r) {
        return BOP.calculations.round2(s + Number(r.netReturnAmount || 0));
      }, 0);
      const priorTaxRefunded = priorReturns.reduce(function (s, r) {
        return BOP.calculations.round2(s + Number(r.taxRefundAmount || 0));
      }, 0);
      const isFinalFullInvoiceReturn = BOP.calculations.round2(priorNetReturned + netReturnAmount) >= origNetSales - 0.001;
      const taxRefundAmount = (isFinalFullInvoiceReturn && origSale.taxAmount !== undefined)
        ? BOP.calculations.round2(Math.max(0, Number(origSale.taxAmount) - priorTaxRefunded))
        : BOP.calculations.round2((netReturnAmount * Number(origSale.taxRate || 0)) / 100);
      const totalRefundAmount = BOP.calculations.round2(netReturnAmount + taxRefundAmount);

      createdDraft = {
        id: returnNumber,
        returnNumber: returnNumber,
        date: retDate,
        saleId: origSale.id,
        invoiceNumber: origSale.invoiceNumber,
        locationId: origSale.locationId,
        locationName: origSale.locationName,
        customerId: origSale.customerId,
        customerName: origSale.customerName,
        status: 'Draft',
        reason: input.reason ? String(input.reason).trim() : '',
        condition: input.condition || '',
        restockStatus: '',
        items: preparedItems,
        netReturnAmount: netReturnAmount,
        taxRefundAmount: taxRefundAmount,
        totalRefundAmount: totalRefundAmount,
        refundMode: input.refundMode || 'Cash',
        createdBy: actor.name + ' (' + actor.roleCode + ')'
      };
      draft.salesReturns.unshift(createdDraft);
    });

    return ok(createdDraft);
  }

  /**
   * CM-10 (§11.2): Cancel Draft Return — frees returnable qty with zero stock/finance impact.
   */
  function cancelSalesReturnDraft(returnId, options) {
    const state = BOP.getState();
    const actor = resolveSalesActor(state, options);
    const perm = assertSalesOpsPermission(actor.roleCode, 'Cancel Return Draft');
    if (!perm.ok) return perm;

    const existing = (state.salesReturns || []).find(function (r) { return r.id === returnId; });
    if (!existing) return fail('Return not found: ' + returnId);
    if (existing.status !== 'Draft') return fail('Only Draft returns can be cancelled.');

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.salesReturns.find(function (r) { return r.id === returnId; });
      target.status = 'Cancelled';
      target.cancelledBy = actor.name + ' (' + actor.roleCode + ')';
      updated = target;
    });
    return ok(updated);
  }

  /**
   * CM-10 (§11.3 / §11.6): Complete an initiated Draft Return with coordinated atomicity.
   */
  function completeSalesReturn(returnId, options) {
    const state = BOP.getState();
    const actor = resolveSalesActor(state, options);
    const perm = assertSalesOpsPermission(actor.roleCode, 'Complete Return');
    if (!perm.ok) return perm;

    const existing = (state.salesReturns || []).find(function (r) { return r.id === returnId; });
    if (!existing) return fail('Return not found: ' + returnId);
    if (existing.status === 'Completed') {
      return fail('Sales return ' + existing.returnNumber + ' is already Completed (idempotent retry — no duplicate stock/refund) (SR-026 / SRV-015).');
    }
    if (existing.status === 'Cancelled') return fail('Cancelled return cannot be completed.');

    const reason = options && options.reason !== undefined ? String(options.reason).trim() : String(existing.reason || '').trim();
    if (!reason) return fail('Return reason is required to Complete Return (SRV-010).');

    const condition = (options && options.condition) || existing.condition;
    if (['Available', 'Resalable', 'Hold', 'Damaged'].indexOf(condition) === -1) {
      return fail('Inspection outcome (Available, Hold, or Damaged) is required to Complete Return (SRV-011).');
    }

    const settlementType = (options && options.settlementType) || '';
    const refundMode = (options && options.refundMode) || existing.refundMode || 'Cash';
    if (/credit.?note|store.?credit/i.test(settlementType) || /credit.?note|store.?credit/i.test(refundMode)) {
      return fail('Customer credit-note / store-credit settlement is out of Scope A while CJ-27 is Open; use cash refund only (SR-028 / SRV-017).');
    }

    const maxSelfRefund = Number((state.config && state.config.maxSelfRefundAmt) || 5000);
    let returnApproval = null;
    if (Number(existing.totalRefundAmount || 0) > maxSelfRefund || (options && options.abovePolicy)) {
      const apprCheck = assertIndependentApprover(actor, options, 'Above-threshold cash refund (> ' + maxSelfRefund + ')');
      if (!apprCheck.ok) return apprCheck;
      returnApproval = {
        approverRoleId: options.approverRoleId,
        approverUserId: options.approverUserId || options.approverRoleId
      };
    }

    const restockBucket = (condition === 'Available' || condition === 'Resalable') ? 'available' : (condition === 'Damaged' ? 'damaged' : 'hold');
    const restockStatus = (condition === 'Available' || condition === 'Resalable') ? 'Available' : (condition === 'Damaged' ? 'Damaged' : 'Hold');

    let completed = null;
    try {
      BOP.updateState(function (draft) {
        const target = draft.salesReturns.find(function (r) { return r.id === returnId; });
        if (options && options.simulateCm07Failure) {
          throw new Error('Simulated CM-07 stock reflection failure — Complete Return aborted (§11.6 / SRV-014).');
        }
        const retDate = (options && options.date) || todayISO();

        (target.items || []).forEach(function (it) {
          const invRec = findOrCreateInventoryRecord(draft, it.sku, it.productId, target.locationId);
          invRec[restockBucket] += Number(it.qty);
          if (restockBucket === 'available') {
            invRec.costLots.push({
              lotId: 'LOT-' + target.returnNumber + '-' + it.sku,
              grnNumber: target.returnNumber,
              date: retDate,
              unitCost: it.unitCost,
              qtyRemaining: Number(it.qty)
            });
          }
          addMovement(draft, {
            date: retDate,
            type: 'SALES_RETURN',
            sourceModule: 'CM-10',
            reference: target.returnNumber,
            sku: it.sku,
            locationId: target.locationId,
            qtyChange: Number(it.qty),
            bucket: restockBucket,
            note: 'Return (' + restockStatus + ') against ' + target.invoiceNumber
          });
        });

        if (options && options.simulateCm12Failure) {
          throw new Error('Simulated CM-12 cash refund trigger failure — Complete Return aborted (§11.6 / SRV-014).');
        }

        if (Number(target.totalRefundAmount || 0) > 0) {
          if (/credit|store\s*credit|voucher/i.test(String(refundMode || ''))) {
            throw new Error('Credit-note / store-credit settlement is out of Scope A while CJ-27 is Open (OF-007 / OFV-005).');
          }
          const modeCheck = validateFinancePaymentMode(refundMode, draft);
          if (!modeCheck.ok) {
            throw new Error(modeCheck.error);
          }
          const refundMasterCheck = resolveSettlementBankCashAccount(
            modeCheck.data,
            (options && (options.refundBankCashAccountId || options.bankCashAccountId)) || target.refundBankCashAccountId || null,
            draft,
            { strictMasterRequired: Boolean(options && options.strictMasterRequired) }
          );
          if (!refundMasterCheck.ok) {
            throw new Error(refundMasterCheck.error);
          }
          const refundMaster = refundMasterCheck.data;
          if (!target.invoiceNumber || !target.returnNumber) {
            throw new Error('Missing §13.1 minimum payload fields (return + original sale link) for Cash Refund (OFV-001).');
          }
          const refundThresh = Number((draft.config && draft.config.refundApprovalThreshold) || 5000);
          if (Number(target.totalRefundAmount) > refundThresh) {
            if (!returnApproval || !returnApproval.approverUserId) {
              throw new Error('Above-threshold cash refund requires independent approval (OF-020 / SoD-03).');
            }
            if (returnApproval.approverUserId === actor.userId) {
              throw new Error('Refund executor cannot self-approve above-threshold cash refund (OFV-006 / SoD-03).');
            }
          }
          const payNo = nextDraftRef(draft, 'PAY-2026', 'PAY-2026', 4);
          draft.payments.unshift({
            id: payNo,
            paymentNumber: payNo,
            date: retDate,
            type: 'Sales Refund',
            direction: 'Outflow',
            partyId: target.customerId,
            partyName: target.customerName,
            referenceNumber: target.returnNumber,
            originalInvoiceNumber: target.invoiceNumber,
            locationId: target.locationId,
            mode: modeCheck.data,
            bankCashAccountId: refundMaster.id,
            bankCashAccountName: refundMaster.name,
            amount: Number(target.totalRefundAmount),
            status: 'Posted',
            sourceModule: 'CM-12',
            revenueAdjustment: 0,
            refundDetails: {
              returnNumber: target.returnNumber,
              invoiceNumber: target.invoiceNumber,
              isCashMovementOnly: true,
              approval: returnApproval || null
            },
            recordedBy: actor.name + ' (' + actor.roleCode + ')'
          });
          target.refundBankCashAccountId = refundMaster.id;
          target.refundBankCashAccountName = refundMaster.name;
        }

        target.status = 'Completed';
        target.reason = reason;
        target.condition = condition;
        target.restockStatus = restockStatus;
        target.refundMode = refundMode;
        target.returnApproval = returnApproval;
        target.completedAt = retDate;
        target.completedBy = actor.name + ' (' + actor.roleCode + ')';

        addActivity(draft, {
          type: 'Return',
          reference: target.returnNumber,
          date: retDate,
          locationId: target.locationId,
          locationName: target.locationName,
          status: restockStatus,
          summary: 'Return against ' + target.invoiceNumber + ' (' + restockStatus + ', ' + BOP.calculations.formatCurrency(target.totalRefundAmount) + ' refunded)'
        });
        completed = target;
      });
    } catch (coordErr) {
      return fail(coordErr.message || 'Complete Return failed during coordinated completion.');
    }

    if (completed) {
      const grossRet = BOP.calculations.round2((completed.items || []).reduce(function (s, it) {
        return s + (Number(it.qty || 0) * Number(it.unitPrice || 0));
      }, 0));
      const discRev = BOP.calculations.round2(Math.max(0, grossRet - Number(completed.netReturnAmount || 0)));
      const availCogs = completed.restockStatus === 'Available'
        ? BOP.calculations.round2((completed.items || []).reduce(function (s, it) { return s + (Number(it.qty || 0) * Number(it.unitCost || 0)); }, 0))
        : 0;
      emitIasEvent({
        sourceModule: 'CM-10',
        sourceDocumentId: completed.id,
        eventType: 'RETURN-COMPLETE',
        accountingDate: completed.completedAt || completed.date || todayISO(),
        storeOrHo: completed.locationId,
        payload: {
          customerId: completed.customerId,
          originalSaleId: completed.saleId,
          restockStatus: completed.restockStatus,
          grossReturnSubtotal: grossRet,
          discountReversed: discRev,
          taxReversed: Number(completed.taxRefundAmount || 0),
          refundAmount: Number(completed.totalRefundAmount || 0),
          refundMode: completed.refundMode || 'Cash',
          refundBankCashAccountId: completed.refundBankCashAccountId || null,
          refundBankCashAccountName: completed.refundBankCashAccountName || null,
          arAdjustment: 0,
          availableCogsReversed: availCogs
        }
      }, options);
    }

    return ok(completed);
  }

  /**
   * Process a Sales Return in one step (backward-compatible wrapper over Initiate + Complete).
   */
  function processSalesReturn(input) {
    const draftRes = initiateSalesReturn(input);
    if (!draftRes.ok) return draftRes;
    const compRes = completeSalesReturn(draftRes.data.id, Object.assign({}, input, {
      reason: (input && input.reason) || 'Customer return',
      condition: (input && input.condition) || 'Hold'
    }));
    if (!compRes.ok) {
      // Roll back the temporary draft if immediate 1-step call failed validation/coordination
      BOP.updateState(function (draft) {
        draft.salesReturns = (draft.salesReturns || []).filter(function (r) { return r.id !== draftRes.data.id; });
      });
      return compRes;
    }
    return compRes;
  }

  const CM12_EXPENSE_CATEGORIES = ['Rent', 'Salaries (Ops)', 'Utilities', 'Packaging', 'Transport', 'Marketing', 'Maintenance', 'Other'];
  const CM12_ALLOWED_MODES = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Other'];

  function validateFinancePaymentMode(mode, state) {
    const raw = String(mode || '').trim();
    if (!raw) return fail('Payment mode is required (OFV-003).');
    if (/gold|scrap/i.test(raw)) {
      return fail('Old-gold / scrap exchange payment modes are forbidden in Scope A (OF-014 / OFV-003).');
    }
    const configured = (state && state.config && Array.isArray(state.config.paymentModes) && state.config.paymentModes.length)
      ? state.config.paymentModes
      : CM12_ALLOWED_MODES;
    const match = configured.find(function (m) { return String(m).toLowerCase() === raw.toLowerCase(); });
    if (!match) {
      return fail('Unknown or unconfigured payment mode "' + raw + '" rejected (OFV-003).');
    }
    return ok(match);
  }

  /**
   * Record a Store or Head Office expense (CM-12 §11.4, OF-023a..d, OFV-009..009d).
   * Expense recognition happens once at create; Paid requires mode + paymentDate.
   */
  function recordExpense(input) {
    if (!input || Number(input.amount || 0) <= 0) {
      return fail('Expense amount must be greater than 0 (OFV-002).');
    }
    if (!input.category || !String(input.category).trim()) {
      return fail('Expense category is required (OFV-009).');
    }
    const state = BOP.getState();
    if (input.actorRoleId) {
      const perm = assertFinancePermission(input.actorRoleId, 'EXPENSE_CREATE');
      if (!perm.ok) return perm;
    }

    const locationId = input.locationId || 'HEAD_OFFICE';
    const scope = locationId === 'HEAD_OFFICE' ? 'Head Office' : 'Store';
    if (scope === 'Store') {
      const locExists = (state.locations || []).some(function (l) { return l.id === locationId; });
      if (!locExists) return fail('Invalid store attribution for expense (OFV-009).');
    }

    const expDate = input.date || todayISO();
    const explicitStatus = input.paymentStatus;
    if (explicitStatus !== undefined && explicitStatus !== 'Paid' && explicitStatus !== 'Unpaid') {
      return fail('Expense paymentStatus must be Paid or Unpaid (OF-023b).');
    }
    // Legacy callers omitting paymentStatus default to Paid for backward compatibility
    const paymentStatus = explicitStatus || 'Paid';

    let validatedMode = null;
    let validatedMaster = null;
    let paymentDate = null;
    if (paymentStatus === 'Paid') {
      const modeInput = explicitStatus === undefined ? (input.mode || 'Cash') : input.mode;
      const pDateInput = explicitStatus === undefined ? (input.paymentDate || expDate) : input.paymentDate;
      if (!modeInput || !pDateInput) {
        return fail('Paid expense requires both payment mode and payment date (OF-023b / OFV-009a).');
      }
      const modeCheck = validateFinancePaymentMode(modeInput, state);
      if (!modeCheck.ok) return modeCheck;
      const masterCheck = resolveSettlementBankCashAccount(
        modeCheck.data,
        input.bankCashAccountId || null,
        state,
        { strictMasterRequired: Boolean(input.strictMasterRequired) }
      );
      if (!masterCheck.ok) return masterCheck;
      validatedMode = modeCheck.data;
      validatedMaster = masterCheck.data;
      paymentDate = pDateInput;
    }

    const expThreshold = Number((state.config && state.config.expenseApprovalThreshold) || 10000);
    if (Number(input.amount) > expThreshold && input.requireThresholdApproval) {
      if (!input.approverRoleId || ['BR-01', 'BR-03'].indexOf(input.approverRoleId) === -1) {
        return fail('Above-threshold expense requires BR-03 or BR-01 approval (OF-022).');
      }
      if (input.approverUserId && input.actorUserId && input.approverUserId === input.actorUserId) {
        return fail('Expense creator cannot self-approve above-threshold expense (OF-022).');
      }
    }

    const actorLabel = input.recordedBy || input.actorName || 'Demo User';
    let created = null;
    BOP.updateState(function (draft) {
      const expNo = nextDraftRef(draft, 'EXP-2026', 'EXP-2026', 4);
      const locName = getLocationName(draft, locationId);
      created = {
        id: expNo,
        expenseNumber: expNo,
        date: expDate,
        scope: scope,
        locationId: locationId,
        locationName: locName,
        category: String(input.category).trim(),
        description: input.description || input.category,
        amount: BOP.calculations.round2(input.amount),
        status: 'Posted',
        paymentStatus: paymentStatus,
        mode: validatedMode,
        bankCashAccountId: validatedMaster ? validatedMaster.id : null,
        bankCashAccountName: validatedMaster ? validatedMaster.name : null,
        paymentDate: paymentDate,
        recordedBy: actorLabel,
        approverRoleId: input.approverRoleId || null,
        auditHistory: [
          {
            action: 'CREATED',
            toStatus: paymentStatus,
            mode: validatedMode,
            paymentDate: paymentDate,
            actor: actorLabel,
            at: new Date().toISOString()
          }
        ]
      };
      draft.expenses.unshift(created);

      addActivity(draft, {
        type: 'Expense',
        reference: expNo,
        date: created.date,
        locationId: locationId,
        locationName: locName,
        status: paymentStatus,
        summary: scope + ' expense (' + paymentStatus + '): ' + created.category + ' (' + BOP.calculations.formatCurrency(created.amount) + ')'
      });
    });

    if (created) {
      emitIasEvent({
        sourceModule: 'CM-12',
        sourceDocumentId: created.id,
        eventType: 'EXP-REC',
        accountingDate: created.date,
        storeOrHo: created.locationId,
        payload: {
          locationId: created.locationId,
          scope: created.scope,
          category: created.category,
          amount: created.amount,
          status: created.paymentStatus,
          mode: created.mode,
          bankCashAccountId: created.bankCashAccountId || null,
          bankCashAccountName: created.bankCashAccountName || null
        }
      }, { actorUserId: input.actorUserId, actorRoleId: input.actorRoleId });
    }

    return ok(created);
  }

  /**
   * Record a standalone Payment (Customer receipt, Supplier payment, or Refund).
   */
  function recordPayment(input) {
    if (!input || Number(input.amount || 0) <= 0) {
      return fail('Payment amount must be greater than 0.');
    }
    const direction = input.direction || (input.type === 'Supplier Payment' || input.type === 'Sales Refund' ? 'Outflow' : 'Inflow');
    let created = null;

    BOP.updateState(function (draft) {
      const payNo = nextDraftRef(draft, 'PAY-2026', 'PAY-2026', 4);
      const locId = input.locationId || 'HEAD_OFFICE';
      created = {
        id: payNo,
        paymentNumber: payNo,
        date: input.date || todayISO(),
        type: input.type || 'Sales Receipt',
        direction: direction,
        partyId: input.partyId || null,
        partyName: input.partyName || 'Counterparty',
        referenceNumber: input.referenceNumber || '',
        locationId: locId,
        mode: input.mode || 'Cash',
        amount: BOP.calculations.round2(input.amount)
      };
      draft.payments.unshift(created);

      addActivity(draft, {
        type: 'Payment',
        reference: payNo,
        date: created.date,
        locationId: locId,
        locationName: getLocationName(draft, locId),
        status: direction,
        summary: created.type + ' — ' + created.partyName + ' (' + BOP.calculations.formatCurrency(created.amount) + ' via ' + created.mode + ')'
      });
    });

    return ok(created);
  }

  const AUTHORISED_BARCODE_TEMPLATES = ['DUAL_WING', 'SINGLE_WING', 'HANG_TAG', 'Jewellery Hang Tag (38x25mm)'];

  function assertBarcodeOpsPermission(actorRoleId) {
    if (actorRoleId && actorRoleId !== 'BR-05') {
      return fail('Role ' + actorRoleId + ' is not authorised for CM-06 Print/Generate/Reprint (BR-05 Ops/X only; BR-06/BR-08 None; BR-04 View only).');
    }
    return ok(true);
  }

  function assertValidBarcodeTemplate(template) {
    const tpl = template || 'DUAL_WING';
    if (AUTHORISED_BARCODE_TEMPLATES.indexOf(tpl) === -1) {
      return fail('Unauthorised barcode template: ' + tpl + ' (BCV-004).');
    }
    if (/huid|purity|karat|metal.?rate/i.test(tpl)) {
      return fail('Precious-metal / HUID fields are excluded from CM-06 labels (BCV-005).');
    }
    return ok(tpl);
  }

  /**
   * CM-06: Generate Pending barcode issuance records from Completed GRN or Catalogue/SKU (WF-CM06-01 / WF-CM06-02).
   * Never creates or alters inventory quantities.
   */
  function generateBarcodes(input, actorRoleId) {
    const perm = assertBarcodeOpsPermission(actorRoleId || (input && input.actorRoleId));
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const sourceType = (input && input.sourceType) || (input && input.grnNumber ? 'GRN' : 'CATALOGUE');
    if (sourceType === 'INVENTORY' && (!input || input.fabricateQty || !input.items || input.items.length === 0)) {
      return fail('Inventory qty-based load cannot fabricate on-hand quantities (BCV-011). Use Completed GRN or Catalogue/SKU selection.');
    }

    let sourceGrn = null;
    if (sourceType === 'GRN') {
      if (!input || !input.grnNumber) {
        return fail('Completed GRN reference is required when source is GRN (BCV-001).');
      }
      sourceGrn = (state.grns || []).find(function (g) {
        return g.grnNumber === input.grnNumber || g.id === input.grnNumber;
      });
      if (!sourceGrn) return fail('GRN not found: ' + input.grnNumber);
      if (sourceGrn.status !== 'Completed') {
        return fail('Cannot generate barcodes from ' + sourceGrn.status + ' GRN; only Completed GRNs are valid (BCV-001).');
      }
    }

    const items = (input && Array.isArray(input.items)) ? input.items : [];
    if (items.length === 0) {
      return fail('Select at least one SKU or unit to generate barcodes (BCV-002).');
    }

    const tplCheck = assertValidBarcodeTemplate(input.template);
    if (!tplCheck.ok) return tplCheck;

    const toCreate = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const copies = Number(it.copies !== undefined ? it.copies : 1);
      if (copies < 1) {
        return fail('Copy count must be at least 1 for ' + it.sku + ' (BCV-003).');
      }
      const prod = (state.products || []).find(function (p) {
        return p.sku === it.sku || (it.productId && p.id === it.productId);
      });
      if (!prod) return fail('Product not found in CM-02 master: ' + it.sku);
      if (prod.itemType === 'non_saleable') {
        return fail('Non-Saleable Item ' + prod.sku + ' cannot have sales barcode tags generated.');
      }
      if (prod.itemType === 'temporary_saleable') {
        const hasCompletedGrn = (state.grns || []).some(function (g) {
          return g.status === 'Completed' && (g.items || []).some(function (gi) { return gi.sku === prod.sku; });
        });
        if (!hasCompletedGrn) {
          return fail('Temporary Saleable Item ' + prod.sku + ' can only be labelled after its receipt is Completed.');
        }
      }

      const mode = it.identityMode === 'UNIT' ? 'UNIT' : 'SKU';
      if (mode === 'UNIT') {
        if (prod.individualTracking !== true) {
          return fail('Unit barcode generation is blocked when individual-piece tracking is Off for ' + prod.sku + ' (BCV-006).');
        }
        let unitIds = Array.isArray(it.unitIdentities) ? it.unitIdentities.filter(Boolean) : [];
        if (unitIds.length === 0 && sourceGrn) {
          const grnLine = (sourceGrn.items || []).find(function (gl) { return gl.sku === prod.sku; });
          if (grnLine && Array.isArray(grnLine.unitIdentities)) {
            unitIds = grnLine.unitIdentities.filter(Boolean);
          }
        }
        if (unitIds.length === 0) {
          return fail('Unit identities must exist from CM-05/CM-07 before generating unit barcodes for ' + prod.sku + ' (BCV-007).');
        }
        for (let u = 0; u < unitIds.length; u++) {
          toCreate.push({
            sku: prod.sku,
            productName: prod.name,
            sellingPrice: Number(prod.sellingPrice || 0),
            identityMode: 'UNIT',
            unitIdentityRef: unitIds[u],
            barcode: (it.barcode || ('CJ-' + prod.sku)) + '-' + unitIds[u],
            copies: copies
          });
        }
      } else {
        toCreate.push({
          sku: prod.sku,
          productName: prod.name,
          sellingPrice: Number(prod.sellingPrice || 0),
          identityMode: 'SKU',
          unitIdentityRef: null,
          barcode: it.barcode || ('CJ-' + prod.sku),
          copies: copies
        });
      }
    }

    const created = [];
    BOP.updateState(function (draft) {
      for (let i = 0; i < toCreate.length; i++) {
        const entry = toCreate[i];
        const rec = {
          id: nextDraftRef(draft, 'BC', 'BC', 3),
          date: todayISO(),
          grnNumber: sourceGrn ? sourceGrn.grnNumber : null,
          sourceType: sourceType,
          identityMode: entry.identityMode,
          unitIdentityRef: entry.unitIdentityRef,
          sku: entry.sku,
          productName: entry.productName,
          barcode: entry.barcode,
          sellingPrice: entry.sellingPrice,
          copies: entry.copies,
          template: tplCheck.data,
          status: 'Pending',
          createdBy: input.user || actorRoleId || 'BR-05',
          printedBy: null,
          printedAt: null,
          action: 'Generate',
          reprintCount: 0,
          reprintHistory: []
        };
        draft.barcodeRecords.unshift(rec);
        created.push(rec);
      }
    });

    return ok(created);
  }

  /**
   * CM-06: Print Pending barcode issuances (Pending -> Printed). Never alters inventory.
   */
  function printBarcodeIssuances(issuanceIds, template, actorRoleId, userLabel) {
    const perm = assertBarcodeOpsPermission(actorRoleId);
    if (!perm.ok) return perm;

    const ids = Array.isArray(issuanceIds) ? issuanceIds : [issuanceIds];
    if (ids.length === 0) return fail('Select at least one issuance to print (BCV-002).');

    const tplCheck = assertValidBarcodeTemplate(template);
    if (!tplCheck.ok) return tplCheck;

    const state = BOP.getState();
    for (let i = 0; i < ids.length; i++) {
      const rec = (state.barcodeRecords || []).find(function (r) { return r.id === ids[i]; });
      if (!rec) return fail('Barcode issuance not found: ' + ids[i]);
    }

    const printed = [];
    BOP.updateState(function (draft) {
      let totalLabels = 0;
      const batchId = 'BATCH-' + Date.now();
      for (let i = 0; i < ids.length; i++) {
        const rec = draft.barcodeRecords.find(function (r) { return r.id === ids[i]; });
        rec.status = 'Printed';
        rec.template = tplCheck.data;
        rec.printedBy = userLabel || actorRoleId || 'Demo User';
        rec.printedAt = new Date().toISOString();
        rec.batchId = batchId;
        rec.action = 'Print';
        totalLabels += Number(rec.copies || 1);
        printed.push(rec);
      }
      addActivity(draft, {
        type: 'Barcode',
        reference: printed[0].grnNumber || printed[0].id,
        date: todayISO(),
        locationId: 'LOC-WH-01',
        locationName: getLocationName(draft, 'LOC-WH-01'),
        status: 'Printed',
        summary: 'Printed ' + totalLabels + ' barcode label(s) across ' + printed.length + ' issuance(s)'
      });
    });

    return ok(printed);
  }

  /**
   * CM-06: Reprint an existing barcode issuance with audit history (CJ-12 Assumed / BCV-010).
   * Scope A executor = BR-05; BR-04 Approve not required. Inventory unchanged.
   */
  function reprintBarcode(issuanceId, reason, actorRoleId, userLabel) {
    const perm = assertBarcodeOpsPermission(actorRoleId);
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const existing = (state.barcodeRecords || []).find(function (r) { return r.id === issuanceId; });
    if (!existing) return fail('Barcode issuance not found: ' + issuanceId);

    let updated = null;
    BOP.updateState(function (draft) {
      const rec = draft.barcodeRecords.find(function (r) { return r.id === issuanceId; });
      if (!Array.isArray(rec.reprintHistory)) rec.reprintHistory = [];
      rec.reprintHistory.unshift({
        reprintedAt: new Date().toISOString(),
        reprintedBy: userLabel || actorRoleId || 'BR-05',
        reason: String(reason || 'Tag replacement').trim()
      });
      rec.reprintCount = Number(rec.reprintCount || 0) + 1;
      rec.status = 'Printed';
      rec.action = 'Reprint';

      addActivity(draft, {
        type: 'Barcode',
        reference: rec.id,
        date: todayISO(),
        locationId: 'LOC-WH-01',
        locationName: getLocationName(draft, 'LOC-WH-01'),
        status: 'Printed',
        summary: 'Reprinted barcode ' + rec.barcode + ' (' + rec.sku + ')'
      });
      updated = rec;
    });

    return ok(updated);
  }

  /**
   * CM-06 Register Search / Scenario B Resolve (WF-CM06-05 / BC-011).
   * Resolves barcode to CM-06 issuance + CM-02 product without touching inventory.
   */
  function resolveBarcode(query) {
    const state = BOP.getState();
    const q = String(query || '').trim().toLowerCase();
    if (!q) return ok([]);

    const matches = (state.barcodeRecords || []).filter(function (r) {
      return (r.barcode && r.barcode.toLowerCase() === q) ||
        (r.sku && r.sku.toLowerCase() === q) ||
        (r.unitIdentityRef && r.unitIdentityRef.toLowerCase() === q) ||
        (r.barcode && r.barcode.toLowerCase().includes(q));
    }).map(function (r) {
      const prod = (state.products || []).find(function (p) { return p.sku === r.sku; }) || null;
      return {
        issuance: r,
        product: prod
      };
    });
    return ok(matches);
  }

  /**
   * Record Barcode Print / Reprint without altering inventory quantities.
   */
  function recordBarcodePrint(input) {
    const perm = assertBarcodeOpsPermission(input && input.actorRoleId);
    if (!perm.ok) return perm;
    if (!input || !Array.isArray(input.items) || input.items.length === 0) {
      return fail('Select at least one item to print barcodes.');
    }
    const tplCheck = assertValidBarcodeTemplate(input.template);
    if (!tplCheck.ok) return tplCheck;

    const state = BOP.getState();
    if (input.grnNumber) {
      const grn = (state.grns || []).find(function (g) { return g.grnNumber === input.grnNumber || g.id === input.grnNumber; });
      if (grn && grn.status !== 'Completed') {
        return fail('Cannot print barcodes from ' + grn.status + ' GRN; only Completed GRNs are valid (BCV-001).');
      }
    }

    const records = [];
    BOP.updateState(function (draft) {
      let totalLabels = 0;
      for (let i = 0; i < input.items.length; i++) {
        const it = input.items[i];
        const copies = Math.max(1, Number(it.copies || 1));
        totalLabels += copies;
        const prod = (draft.products || []).find(function (p) { return p.sku === it.sku; });
        const rec = {
          id: nextDraftRef(draft, 'BC', 'BC', 3),
          date: todayISO(),
          grnNumber: input.grnNumber || null,
          sourceType: input.grnNumber ? 'GRN' : 'CATALOGUE',
          identityMode: it.identityMode || 'SKU',
          unitIdentityRef: it.unitIdentityRef || null,
          sku: it.sku,
          productName: it.name || it.description || it.sku,
          barcode: it.barcode || ('CJ-' + it.sku),
          sellingPrice: prod ? Number(prod.sellingPrice || 0) : Number(it.sellingPrice || 0),
          copies: copies,
          template: tplCheck.data,
          status: 'Printed',
          printedBy: input.user || 'Demo User',
          printedAt: new Date().toISOString(),
          action: input.action || 'Print',
          reprintCount: 0,
          reprintHistory: []
        };
        draft.barcodeRecords.unshift(rec);
        records.push(rec);
      }

      addActivity(draft, {
        type: 'Barcode',
        reference: input.grnNumber || records[0].id,
        date: todayISO(),
        locationId: input.locationId || 'LOC-WH-01',
        locationName: getLocationName(draft, input.locationId || 'LOC-WH-01'),
        status: 'Printed',
        summary: 'Printed ' + totalLabels + ' barcode label(s) across ' + input.items.length + ' SKU(s)'
      });
    });

    return ok(records);
  }

  /**
   * CM-02: Checks whether a product SKU has any transactional or stock history.
   */
  function hasProductTransactionalHistory(state, sku, productId) {
    const matchItem = function (it) {
      return it && (it.sku === sku || (productId && it.productId === productId));
    };
    if ((state.purchaseOrders || []).some(function (po) { return (po.items || []).some(matchItem); })) return true;
    if ((state.grns || []).some(function (g) { return (g.items || []).some(matchItem); })) return true;
    if ((state.sales || []).some(function (s) { return (s.items || []).some(matchItem); })) return true;
    if ((state.salesReturns || []).some(function (r) { return (r.items || []).some(matchItem); })) return true;
    if ((state.stockTransfers || []).some(function (t) { return (t.items || []).some(matchItem); })) return true;
    if ((state.stockMovements || []).some(function (m) { return m.sku === sku; })) return true;
    if ((state.barcodeRecords || []).some(function (b) { return b.sku === sku; })) return true;
    if ((state.inventory || []).some(function (inv) {
      return inv.sku === sku && (
        Number(inv.available || 0) > 0 ||
        Number(inv.reserved || 0) > 0 ||
        Number(inv.inTransit || 0) > 0 ||
        Number(inv.damaged || 0) > 0 ||
        Number(inv.hold || 0) > 0
      );
    })) return true;
    return false;
  }

  /**
   * CM-02: Create a new product in the shared catalogue.
   * Mandatory fields (Scope A): Product Name, SKU, Category.
   * Image, attributes, and prices are optional. Does NOT create inventory or barcodes.
   */
  function createProduct(input) {
    const state = BOP.getState();
    const name = input && input.name ? String(input.name).trim() : '';
    const sku = input && input.sku ? String(input.sku).trim() : '';
    const categoryId = input && input.categoryId ? String(input.categoryId).trim() : '';
    const categoryNameInput = input && input.category ? String(input.category).trim() : '';

    if (!name) return fail('Product Name is required.');
    if (!sku) return fail('SKU is required.');
    if (!categoryId && !categoryNameInput) return fail('Category is required.');

    const dupSku = (state.products || []).find(function (p) {
      return p.sku.toLowerCase() === sku.toLowerCase();
    });
    if (dupSku) {
      return fail('Duplicate SKU: "' + sku + '" is already assigned to ' + dupSku.name + '.');
    }

    const cat = (state.categories || []).find(function (c) {
      return (categoryId && c.id === categoryId) ||
        (categoryNameInput && c.name.toLowerCase() === categoryNameInput.toLowerCase());
    });
    if (!cat) return fail('Selected category does not exist.');
    if (cat.status !== 'Active') return fail('Category "' + cat.name + '" is Inactive and cannot accept new products.');

    const status = input.status === 'Inactive' ? 'Inactive' : 'Active';
    const purchaseCost = input.purchaseCost !== undefined && input.purchaseCost !== '' ? Number(input.purchaseCost) : 0;
    const landedCost = input.landedCost !== undefined && input.landedCost !== '' ? Number(input.landedCost) : purchaseCost;
    const sellingPrice = input.sellingPrice !== undefined && input.sellingPrice !== '' ? Number(input.sellingPrice) : 0;

    if (isNaN(purchaseCost) || purchaseCost < 0) return fail('Purchase cost must be 0 or greater.');
    if (isNaN(landedCost) || landedCost < 0) return fail('Landed cost must be 0 or greater.');
    if (isNaN(sellingPrice) || sellingPrice < 0) return fail('Selling price must be 0 or greater.');

    let created = null;
    BOP.updateState(function (draft) {
      const id = nextDraftRef(draft, 'PRD', 'PRD', 3);
      const barcode = input.barcode && String(input.barcode).trim()
        ? String(input.barcode).trim()
        : (draft.config.barcodePrefix || 'CJ890') + String(draft.counters.PRD || 1).padStart(4, '0');

      created = {
        id: id,
        sku: sku,
        barcode: barcode,
        name: name,
        categoryId: cat.id,
        category: cat.name,
        subcategory: input.subcategory ? String(input.subcategory).trim() : '',
        description: input.description ? String(input.description).trim() : '',
        baseMaterial: input.baseMaterial ? String(input.baseMaterial).trim() : '',
        plating: input.plating ? String(input.plating).trim() : '',
        platingColour: input.platingColour ? String(input.platingColour).trim() : '',
        finish: input.finish ? String(input.finish).trim() : '',
        stone: input.stone ? String(input.stone).trim() : '',
        collection: input.collection ? String(input.collection).trim() : '',
        variant: input.variant ? String(input.variant).trim() : '',
        purchaseCost: BOP.calculations.round2(purchaseCost),
        landedCost: BOP.calculations.round2(landedCost),
        sellingPrice: BOP.calculations.round2(sellingPrice),
        image: input.image ? String(input.image).trim() : '',
        status: status,
        individualTracking: Boolean(input.individualTracking),
        reorderLevel: input.reorderLevel !== undefined && input.reorderLevel !== '' ? Math.max(0, Number(input.reorderLevel)) : Number(draft.config.lowStockDefaultThreshold || 5)
      };

      draft.products.unshift(created);

      addActivity(draft, {
        type: 'Product',
        reference: created.sku,
        date: todayISO(),
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: created.status,
        summary: 'Created product "' + created.name + '" (' + created.sku + ') in ' + created.category
      });
    });

    return ok(created);
  }

  /**
   * CM-02: Update an existing product.
   * Blocks SKU modification if product has transactional history (PR-008).
   */
  function updateProduct(productId, updates) {
    const state = BOP.getState();
    const existing = (state.products || []).find(function (p) {
      return p.id === productId || p.sku === productId;
    });
    if (!existing) return fail('Product not found: ' + productId);

    const name = updates.name !== undefined ? String(updates.name).trim() : existing.name;
    const sku = updates.sku !== undefined ? String(updates.sku).trim() : existing.sku;
    if (!name) return fail('Product Name is required.');
    if (!sku) return fail('SKU is required.');

    if (sku.toLowerCase() !== existing.sku.toLowerCase()) {
      if (hasProductTransactionalHistory(state, existing.sku, existing.id)) {
        return fail('SKU cannot be edited because "' + existing.sku + '" already has transactional or stock history.');
      }
      const dupSku = (state.products || []).find(function (p) {
        return p.id !== existing.id && p.sku.toLowerCase() === sku.toLowerCase();
      });
      if (dupSku) {
        return fail('Duplicate SKU: "' + sku + '" is already assigned to ' + dupSku.name + '.');
      }
    }

    let cat = (state.categories || []).find(function (c) {
      if (updates.categoryId) return c.id === updates.categoryId;
      if (updates.category) return c.name.toLowerCase() === String(updates.category).trim().toLowerCase();
      return c.id === existing.categoryId || c.name === existing.category;
    });
    if (!cat) return fail('Category is required and must exist.');
    if (cat.status !== 'Active' && cat.id !== existing.categoryId) {
      return fail('Category "' + cat.name + '" is Inactive.');
    }

    const status = updates.status !== undefined
      ? (updates.status === 'Inactive' ? 'Inactive' : 'Active')
      : existing.status;

    const purchaseCost = updates.purchaseCost !== undefined && updates.purchaseCost !== '' ? Number(updates.purchaseCost) : existing.purchaseCost;
    const landedCost = updates.landedCost !== undefined && updates.landedCost !== '' ? Number(updates.landedCost) : existing.landedCost;
    const sellingPrice = updates.sellingPrice !== undefined && updates.sellingPrice !== '' ? Number(updates.sellingPrice) : existing.sellingPrice;

    if (isNaN(purchaseCost) || purchaseCost < 0) return fail('Purchase cost must be 0 or greater.');
    if (isNaN(landedCost) || landedCost < 0) return fail('Landed cost must be 0 or greater.');
    if (isNaN(sellingPrice) || sellingPrice < 0) return fail('Selling price must be 0 or greater.');

    const roundedSell = BOP.calculations.round2(sellingPrice);
    const oldSell = BOP.calculations.round2(Number(existing.sellingPrice || 0));
    const sellPriceChanged = roundedSell !== oldSell;
    if (sellPriceChanged && (existing.status !== 'Active' || status !== 'Active')) {
      return fail('Selling price changes must go through CM-11 for Active SKUs only (PRC-004 / PRC-017).');
    }

    if (updates.individualTracking !== undefined && Boolean(updates.individualTracking) && !existing.individualTracking) {
      const stockSummary = BOP.calculations.getStockSummary(state, { sku: existing.sku });
      if (stockSummary.totalOrg > 0) {
        return fail('Cannot enable individual-piece tracking while stock (' + stockSummary.totalOrg + ' pcs) exists without unit identities.');
      }
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.products.find(function (p) { return p.id === existing.id; });
      target.name = name;
      target.sku = sku;
      target.barcode = updates.barcode !== undefined ? String(updates.barcode).trim() : target.barcode;
      target.categoryId = cat.id;
      target.category = cat.name;
      target.subcategory = updates.subcategory !== undefined ? String(updates.subcategory).trim() : target.subcategory;
      target.description = updates.description !== undefined ? String(updates.description).trim() : target.description;
      target.baseMaterial = updates.baseMaterial !== undefined ? String(updates.baseMaterial).trim() : target.baseMaterial;
      target.plating = updates.plating !== undefined ? String(updates.plating).trim() : target.plating;
      target.platingColour = updates.platingColour !== undefined ? String(updates.platingColour).trim() : target.platingColour;
      target.finish = updates.finish !== undefined ? String(updates.finish).trim() : target.finish;
      target.stone = updates.stone !== undefined ? String(updates.stone).trim() : target.stone;
      target.collection = updates.collection !== undefined ? String(updates.collection).trim() : target.collection;
      target.variant = updates.variant !== undefined ? String(updates.variant).trim() : target.variant;
      target.purchaseCost = BOP.calculations.round2(purchaseCost);
      target.landedCost = BOP.calculations.round2(landedCost);
      target.sellingPrice = roundedSell;
      if (sellPriceChanged) {
        if (!Array.isArray(draft.priceHistory)) draft.priceHistory = [];
        draft.priceHistory.unshift({
          id: nextDraftRef(draft, 'PH-2026', 'PH-2026', 4),
          kind: 'SKU_PRICE',
          productId: target.id,
          sku: target.sku,
          productName: target.name,
          oldPrice: oldSell,
          newPrice: roundedSell,
          reason: 'CM-02 reference edit routed as CM-11 publish (PRC-004)',
          changedAt: todayISO(),
          changedBy: (updates && updates.actorName) || 'CM-02 / CM-11 Publish',
          approverBy: 'CM-11 Policy Alignment'
        });
      }
      target.image = updates.image !== undefined ? String(updates.image).trim() : target.image;
      target.status = status;
      if (updates.individualTracking !== undefined) {
        target.individualTracking = Boolean(updates.individualTracking);
      }
      if (updates.reorderLevel !== undefined && updates.reorderLevel !== '') {
        target.reorderLevel = Math.max(0, Number(updates.reorderLevel));
      }

      addActivity(draft, {
        type: 'Product',
        reference: target.sku,
        date: todayISO(),
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: target.status,
        summary: 'Updated product "' + target.name + '" (' + target.sku + ')'
      });

      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-02 (DEC-PROTO-02): Classification helpers — permanent vs temporary_saleable vs non_saleable.
   */
  const NON_SALEABLE_CATEGORIES = ['Packaging', 'Display Materials', 'Store Supplies', 'Internal Use', 'Other'];

  function isPermanentProduct(prod) {
    return Boolean(prod) && (!prod.itemType || prod.itemType === 'permanent');
  }

  function isTemporarySaleableItem(prod) {
    return Boolean(prod) && prod.itemType === 'temporary_saleable';
  }

  function isNonSaleableItem(prod) {
    return Boolean(prod) && prod.itemType === 'non_saleable';
  }

  function getPermanentProducts(stateOverride) {
    const st = stateOverride || BOP.getState();
    return (st.products || []).filter(isPermanentProduct);
  }

  function getTemporaryProducts(stateOverride) {
    const st = stateOverride || BOP.getState();
    return (st.products || []).filter(isTemporarySaleableItem);
  }

  function getNonSaleableItems(stateOverride) {
    const st = stateOverride || BOP.getState();
    return (st.products || []).filter(isNonSaleableItem);
  }

  function syncTemporaryItemStockStatus(draft, sku) {
    const prod = (draft.products || []).find(function (p) { return p.sku === sku; });
    if (!prod || prod.itemType !== 'temporary_saleable' || prod.status === 'Closed') return;
    const totalAvail = (draft.inventory || [])
      .filter(function (inv) { return inv.sku === sku; })
      .reduce(function (acc, inv) { return acc + Number(inv.available || 0); }, 0);
    prod.status = totalAvail > 0 ? 'Active' : 'Out of Stock';
  }

  /**
   * CM-02 (DEC-PROTO-02): Create a Temporary Saleable Item (unique Temporary SKU, excluded from permanent catalogue).
   */
  function createTemporarySaleableItem(input) {
    const inp = input || {};
    if (inp.actorRoleId && ['BR-05', 'BR-04', 'BR-03', 'BR-01'].indexOf(inp.actorRoleId) === -1) {
      return fail('Role ' + inp.actorRoleId + ' is not authorised to create a Temporary Saleable Item.');
    }
    const name = inp.name ? String(inp.name).trim() : '';
    if (!name) return fail('Item Name is required for a Temporary Saleable Item.');

    const purchaseCost = inp.purchaseCost !== undefined && inp.purchaseCost !== '' ? Number(inp.purchaseCost) : 0;
    const sellingPrice = inp.sellingPrice !== undefined && inp.sellingPrice !== '' ? Number(inp.sellingPrice) : 0;
    if (isNaN(purchaseCost) || purchaseCost < 0) return fail('Purchase cost must be 0 or greater.');
    if (isNaN(sellingPrice) || sellingPrice < 0) return fail('Selling price must be 0 or greater.');

    const state = BOP.getState();
    const requestedSku = inp.sku ? String(inp.sku).trim() : '';
    if (requestedSku) {
      const dup = (state.products || []).find(function (p) { return p.sku.toLowerCase() === requestedSku.toLowerCase(); });
      if (dup) return fail('Duplicate SKU: "' + requestedSku + '" is already assigned.');
    }

    let created = null;
    BOP.updateState(function (draft) {
      const id = nextDraftRef(draft, 'PRD', 'PRD', 3);
      const sku = requestedSku || nextDraftRef(draft, 'TMP', 'TMP', 4);
      const barcode = inp.barcode && String(inp.barcode).trim()
        ? String(inp.barcode).trim()
        : (draft.config.barcodePrefix || 'CJ890') + 'T' + String(draft.counters.TMP || 1).padStart(4, '0');
      created = {
        id: id,
        sku: sku,
        barcode: barcode,
        name: name,
        itemType: 'temporary_saleable',
        saleable: true,
        categoryId: 'CAT-TMP',
        category: 'Temporary',
        purchaseCost: BOP.calculations.round2(purchaseCost),
        landedCost: BOP.calculations.round2(purchaseCost),
        sellingPrice: BOP.calculations.round2(sellingPrice),
        status: 'Active',
        individualTracking: false,
        createdAt: new Date().toISOString(),
        createdBy: inp.actorName || inp.actorRoleId || 'Receiving Staff'
      };
      draft.products.unshift(created);
      addActivity(draft, {
        type: 'Product',
        reference: created.sku,
        date: todayISO(),
        locationId: inp.locationId || 'HEAD_OFFICE',
        locationName: inp.locationId ? getLocationName(draft, inp.locationId) : 'Head Office',
        status: 'Active',
        summary: 'Created Temporary Saleable Item "' + created.name + '" (' + created.sku + ')'
      });
    });
    return ok(created);
  }

  /**
   * CM-02 (DEC-PROTO-02): Create a Non-Saleable Item (excluded from Sales Counter and permanent catalogue).
   */
  function createNonSaleableItem(input) {
    const inp = input || {};
    if (inp.actorRoleId && ['BR-05', 'BR-04', 'BR-03', 'BR-01'].indexOf(inp.actorRoleId) === -1) {
      return fail('Role ' + inp.actorRoleId + ' is not authorised to create a Non-Saleable Item.');
    }
    const name = inp.name ? String(inp.name).trim() : '';
    if (!name) return fail('Item Name is required for a Non-Saleable Item.');
    const nsCategory = inp.nonSaleableCategory ? String(inp.nonSaleableCategory).trim() : (inp.category ? String(inp.category).trim() : 'Packaging');
    const purchaseCost = inp.purchaseCost !== undefined && inp.purchaseCost !== '' ? Number(inp.purchaseCost) : 0;
    if (isNaN(purchaseCost) || purchaseCost < 0) return fail('Purchase cost must be 0 or greater.');

    const state = BOP.getState();
    const requestedSku = inp.sku ? String(inp.sku).trim() : '';
    if (requestedSku) {
      const dup = (state.products || []).find(function (p) { return p.sku.toLowerCase() === requestedSku.toLowerCase(); });
      if (dup) return fail('Duplicate SKU: "' + requestedSku + '" is already assigned.');
    }

    let created = null;
    BOP.updateState(function (draft) {
      const id = nextDraftRef(draft, 'PRD', 'PRD', 3);
      const sku = requestedSku || nextDraftRef(draft, 'NS', 'NS', 4);
      created = {
        id: id,
        sku: sku,
        barcode: '',
        name: name,
        itemType: 'non_saleable',
        saleable: false,
        categoryId: 'CAT-NS',
        category: nsCategory,
        nonSaleableCategory: nsCategory,
        purchaseCost: BOP.calculations.round2(purchaseCost),
        landedCost: BOP.calculations.round2(purchaseCost),
        sellingPrice: 0,
        status: 'Active',
        individualTracking: false,
        createdAt: new Date().toISOString(),
        createdBy: inp.actorName || inp.actorRoleId || 'Receiving Staff'
      };
      draft.products.unshift(created);
      addActivity(draft, {
        type: 'Product',
        reference: created.sku,
        date: todayISO(),
        locationId: inp.locationId || 'HEAD_OFFICE',
        locationName: inp.locationId ? getLocationName(draft, inp.locationId) : 'Head Office',
        status: 'Active',
        summary: 'Created Non-Saleable Item "' + created.name + '" (' + created.sku + ', ' + nsCategory + ')'
      });
    });
    return ok(created);
  }

  /**
   * CM-02 (DEC-PROTO-02): Close a Temporary Saleable Item (cannot be sold once Closed; history preserved).
   */
  function closeTemporarySaleableItem(idOrSku, options) {
    const opts = options || {};
    if (opts.actorRoleId && ['BR-05', 'BR-04', 'BR-03', 'BR-01'].indexOf(opts.actorRoleId) === -1) {
      return fail('Role ' + opts.actorRoleId + ' is not authorised to close a Temporary Saleable Item.');
    }
    const state = BOP.getState();
    const target = (state.products || []).find(function (p) { return p.id === idOrSku || p.sku === idOrSku; });
    if (!target) return fail('Temporary item not found: ' + idOrSku);
    if (target.itemType !== 'temporary_saleable') {
      return fail('Only Temporary Saleable Items can be closed via this action.');
    }
    if (target.status === 'Closed') {
      return fail('Temporary item ' + target.sku + ' is already Closed.');
    }
    let updated = null;
    BOP.updateState(function (draft) {
      const p = draft.products.find(function (x) { return x.id === target.id; });
      p.status = 'Closed';
      p.closedAt = new Date().toISOString();
      p.closedBy = opts.actorName || opts.actorRoleId || 'Staff';
      addActivity(draft, {
        type: 'Product',
        reference: p.sku,
        date: todayISO(),
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: 'Closed',
        summary: 'Closed Temporary Saleable Item "' + p.name + '" (' + p.sku + '); history retained'
      });
      updated = p;
    });
    return ok(updated);
  }

  /**
   * CM-02 (DEC-PROTO-02 / TMP-04): Promote a Temporary Saleable Item to the permanent catalogue.
   * Preserves historical id, sku, barcode, and all GRN/inventory/sales references.
   */
  function promoteTemporaryToPermanent(idOrSku, patch, options) {
    const opts = options || {};
    const pData = patch || {};
    const role = opts.actorRoleId || pData.actorRoleId;
    if (role && ['BR-04', 'BR-03', 'BR-01'].indexOf(role) === -1) {
      return fail('Role ' + role + ' is not authorised to promote a Temporary Saleable Item to permanent catalogue (BR-04/BR-03/BR-01 only).');
    }
    const state = BOP.getState();
    const target = (state.products || []).find(function (p) { return p.id === idOrSku || p.sku === idOrSku; });
    if (!target) return fail('Temporary item not found: ' + idOrSku);
    if (target.itemType !== 'temporary_saleable') {
      return fail('Item ' + target.sku + ' is not a Temporary Saleable Item.');
    }

    const cat = (state.categories || []).find(function (c) {
      return (pData.categoryId && c.id === pData.categoryId) ||
        (pData.category && c.name.toLowerCase() === String(pData.category).trim().toLowerCase());
    });
    if (!cat) return fail('Valid permanent Category is required for promotion.');
    if (cat.status !== 'Active') return fail('Category "' + cat.name + '" is Inactive.');

    let promoted = null;
    BOP.updateState(function (draft) {
      const item = draft.products.find(function (x) { return x.id === target.id; });
      item.itemType = 'permanent';
      item.promotedFromTemporary = true;
      item.promotedAt = new Date().toISOString();
      item.promotedBy = opts.actorName || role || 'Catalogue Maintainer';
      item.categoryId = cat.id;
      item.category = cat.name;
      if (pData.name && String(pData.name).trim()) item.name = String(pData.name).trim();
      if (pData.sellingPrice !== undefined && pData.sellingPrice !== '') {
        item.sellingPrice = BOP.calculations.round2(Math.max(0, Number(pData.sellingPrice)));
      }
      item.status = 'Active';
      addActivity(draft, {
        type: 'Product',
        reference: item.sku,
        date: todayISO(),
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: 'Active',
        summary: 'Promoted Temporary SKU ' + item.sku + ' ("' + item.name + '") to permanent catalogue (' + item.category + '); history preserved'
      });
      promoted = item;
    });
    return ok(promoted);
  }

  /**
   * CM-02: Activate or Deactivate a product without affecting inventory or historical records.
   */
  function toggleProductStatus(productId, nextStatus) {
    const state = BOP.getState();
    const existing = (state.products || []).find(function (p) {
      return p.id === productId || p.sku === productId;
    });
    if (!existing) return fail('Product not found: ' + productId);

    const status = nextStatus === 'Inactive' ? 'Inactive' : 'Active';
    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.products.find(function (p) { return p.id === existing.id; });
      target.status = status;
      addActivity(draft, {
        type: 'Product',
        reference: target.sku,
        date: todayISO(),
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: status,
        summary: (status === 'Active' ? 'Activated' : 'Deactivated') + ' product "' + target.name + '" (' + target.sku + ')'
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-02: Create a new Product Category.
   */
  function createCategory(input) {
    const state = BOP.getState();
    const name = input && input.name ? String(input.name).trim() : '';
    if (!name) return fail('Category name is required.');
    const dup = (state.categories || []).find(function (c) {
      return c.name.toLowerCase() === name.toLowerCase();
    });
    if (dup) return fail('Category "' + name + '" already exists.');

    let created = null;
    BOP.updateState(function (draft) {
      const id = 'CAT-' + String((draft.categories.length || 0) + 1).padStart(2, '0');
      created = {
        id: id,
        name: name,
        status: 'Active',
        sortOrder: (draft.categories.length || 0) + 1
      };
      draft.categories.push(created);
    });
    return ok(created);
  }

  // =========================================================================
  // CM-03 — SUPPLIER MANAGEMENT
  // =========================================================================

  function isValidEmail(email) {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
  }

  /**
   * CM-03: Create a new supplier.
   * Mandatory: Supplier Name + Status (default Active). All other fields optional.
   */
  function createSupplier(input) {
    const state = BOP.getState();
    const name = input && input.name ? String(input.name).trim() : '';
    if (!name) return fail('Supplier Name is required.');

    const status = input && input.status === 'Inactive' ? 'Inactive' : 'Active';
    const code = input && input.code ? String(input.code).trim() : '';
    const email = input && input.email ? String(input.email).trim() : '';
    const dueDays = input && input.paymentDueDays !== undefined && input.paymentDueDays !== ''
      ? Number(input.paymentDueDays) : null;

    if (code) {
      const dupCode = (state.suppliers || []).find(function (s) {
        return s.code && s.code.toLowerCase() === code.toLowerCase();
      });
      if (dupCode) return fail('Duplicate Supplier Code: "' + code + '" already exists.');
    }
    if (!isValidEmail(email)) return fail('Invalid email format.');
    if (dueDays !== null && (isNaN(dueDays) || dueDays < 0)) {
      return fail('Payment due days must be 0 or greater.');
    }

    let created = null;
    BOP.updateState(function (draft) {
      const id = nextDraftRef(draft, 'SUP', 'SUP', 3);
      const finalCode = code || ('S-' + String(draft.counters.SUP || 1).padStart(3, '0'));
      created = {
        id: id,
        code: finalCode,
        name: name,
        classification: input.classification ? String(input.classification).trim() : '',
        contactPerson: input.contactPerson ? String(input.contactPerson).trim() : '',
        phone: input.phone ? String(input.phone).trim() : '',
        email: email,
        address: input.address ? String(input.address).trim() : '',
        city: input.city ? String(input.city).trim() : '',
        state: input.state ? String(input.state).trim() : '',
        pin: input.pin ? String(input.pin).trim() : '',
        paymentTerms: input.paymentTerms ? String(input.paymentTerms).trim() : '',
        paymentDueDays: dueDays,
        status: status,
        notes: input.notes ? String(input.notes).trim() : ''
      };
      draft.suppliers.unshift(created);

      addActivity(draft, {
        type: 'Supplier',
        reference: created.code,
        date: todayISO(),
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: created.status,
        summary: 'Created supplier "' + created.name + '" (' + created.code + ')'
      });
    });

    return ok(created);
  }

  /**
   * CM-03: Update an existing supplier.
   */
  function updateSupplier(supplierId, updates) {
    const state = BOP.getState();
    const existing = (state.suppliers || []).find(function (s) {
      return s.id === supplierId || s.code === supplierId;
    });
    if (!existing) return fail('Supplier not found: ' + supplierId);

    const name = updates.name !== undefined ? String(updates.name).trim() : existing.name;
    if (!name) return fail('Supplier Name is required.');

    const code = updates.code !== undefined ? String(updates.code).trim() : existing.code;
    if (code) {
      const dupCode = (state.suppliers || []).find(function (s) {
        return s.id !== existing.id && s.code && s.code.toLowerCase() === code.toLowerCase();
      });
      if (dupCode) return fail('Duplicate Supplier Code: "' + code + '" already exists.');
    }

    const email = updates.email !== undefined ? String(updates.email).trim() : existing.email;
    if (!isValidEmail(email)) return fail('Invalid email format.');

    const dueDays = updates.paymentDueDays !== undefined
      ? (updates.paymentDueDays === '' || updates.paymentDueDays === null ? null : Number(updates.paymentDueDays))
      : existing.paymentDueDays;
    if (dueDays !== null && (isNaN(dueDays) || dueDays < 0)) {
      return fail('Payment due days must be 0 or greater.');
    }

    const status = updates.status !== undefined
      ? (updates.status === 'Inactive' ? 'Inactive' : 'Active')
      : existing.status;

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.suppliers.find(function (s) { return s.id === existing.id; });
      target.name = name;
      if (code) target.code = code;
      if (updates.classification !== undefined) target.classification = String(updates.classification).trim();
      if (updates.contactPerson !== undefined) target.contactPerson = String(updates.contactPerson).trim();
      if (updates.phone !== undefined) target.phone = String(updates.phone).trim();
      target.email = email;
      if (updates.address !== undefined) target.address = String(updates.address).trim();
      if (updates.city !== undefined) target.city = String(updates.city).trim();
      if (updates.state !== undefined) target.state = String(updates.state).trim();
      if (updates.pin !== undefined) target.pin = String(updates.pin).trim();
      if (updates.paymentTerms !== undefined) target.paymentTerms = String(updates.paymentTerms).trim();
      target.paymentDueDays = dueDays;
      target.status = status;
      if (updates.notes !== undefined) target.notes = String(updates.notes).trim();

      addActivity(draft, {
        type: 'Supplier',
        reference: target.code,
        date: todayISO(),
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: target.status,
        summary: 'Updated supplier "' + target.name + '" (' + target.code + ')'
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-03: Activate or Deactivate a supplier.
   */
  function toggleSupplierStatus(supplierId, nextStatus) {
    const state = BOP.getState();
    const existing = (state.suppliers || []).find(function (s) {
      return s.id === supplierId || s.code === supplierId;
    });
    if (!existing) return fail('Supplier not found: ' + supplierId);

    const status = nextStatus === 'Inactive' ? 'Inactive' : 'Active';
    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.suppliers.find(function (s) { return s.id === existing.id; });
      target.status = status;
      addActivity(draft, {
        type: 'Supplier',
        reference: target.code,
        date: todayISO(),
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: status,
        summary: (status === 'Active' ? 'Activated' : 'Deactivated') + ' supplier "' + target.name + '" (' + target.code + ')'
      });
      updated = target;
    });
    return ok(updated);
  }

  /**
   * CM-03: Supplier Balance Presentation (SR-005).
   * CM-12 is sole source of truth. When CM-12 is not integrated, returns explicit Unavailable state.
   */
  function getSupplierBalanceState(supplierId) {
    const state = BOP.getState();
    if (!state.config || !state.config.cm12Integrated) {
      return {
        available: false,
        balance: null,
        label: 'Unavailable — Not yet integrated (CM-12)'
      };
    }
    const sup = (state.suppliers || []).find(function (s) { return s.id === supplierId; });
    if (!sup) return { available: false, balance: null, label: 'Unavailable' };
    const spList = Array.isArray(state.supplierPayables) && state.supplierPayables.length > 0
      ? state.supplierPayables.filter(function (sp) { return sp.supplierId === supplierId && sp.status !== 'Cancelled'; })
      : null;
    const billed = spList !== null
      ? spList.reduce(function (sum, sp) { return sum + Number(sp.amount || 0); }, 0)
      : (state.grns || [])
          .filter(function (g) { return g.supplierId === supplierId && g.status === 'Completed'; })
          .reduce(function (sum, g) { return sum + computeGrnPayableAmount(g); }, 0);
    const paid = (state.payments || [])
      .filter(function (p) { return p.partyId === supplierId && p.type === 'Supplier Payment' && p.status !== 'Cancelled'; })
      .reduce(function (sum, p) { return sum + Number(p.amount || 0); }, 0);
    const bal = BOP.calculations.round2(billed - paid);
    return {
      available: true,
      balance: bal,
      label: BOP.calculations.formatCurrency(bal)
    };
  }

  // =========================================================================
  // CM-09 — CUSTOMER MANAGEMENT
  // =========================================================================

  function resolveCustomerActor(state, input) {
    const users = state.users || [];
    const activeUserId = (input && input.actorUserId) || (state.session && state.session.activeUserId) || 'USR-003';
    const activeUser = users.find(function (u) { return u.id === activeUserId; }) || null;
    const roleCode = (input && input.actorRoleId) || (activeUser && activeUser.roleCode) || 'BR-04';
    const actorName = (input && input.actorName) || (activeUser && activeUser.name) || roleCode;
    return {
      userId: activeUser ? activeUser.id : activeUserId,
      roleCode: roleCode,
      name: actorName
    };
  }

  function assertCustomerOpsPermission(actorRoleId, actionLabel) {
    if (actorRoleId === 'BR-06') {
      return fail('Role BR-06 (Procurement Executive) has None access on CM-09 Customer Management.');
    }
    if (['BR-07', 'BR-04'].indexOf(actorRoleId) === -1) {
      return fail('Role ' + actorRoleId + ' is View-only on CM-09 Customer Management (BR-07 / BR-04 Ops required for ' + actionLabel + ').');
    }
    return ok(true);
  }

  function canViewCustomers(actorRoleId) {
    return actorRoleId !== 'BR-06';
  }

  /**
   * CM-09 (§11.1): Create Customer
   * Mandatory: Name + Status (Active/Inactive, default Active).
   * Contact, address, and customer reference are optional (reference unique when provided).
   */
  function createCustomer(input) {
    const state = BOP.getState();
    const actor = resolveCustomerActor(state, input);
    const perm = assertCustomerOpsPermission(actor.roleCode, 'Create Customer');
    if (!perm.ok) return perm;

    const name = input && input.name ? String(input.name).trim() : '';
    if (!name) return fail('Customer Name is required (CV-001).');

    let status = 'Active';
    if (input && input.status !== undefined && input.status !== '') {
      if (input.status !== 'Active' && input.status !== 'Inactive') {
        return fail('Customer Status must be Active or Inactive (CV-003).');
      }
      status = input.status;
    }

    const code = input && input.code ? String(input.code).trim() : '';
    if (code) {
      const dupCode = (state.customers || []).find(function (c) {
        return c.code && c.code.toLowerCase() === code.toLowerCase();
      });
      if (dupCode) return fail('Duplicate Customer Reference: "' + code + '" already exists (CV-002).');
    }

    const email = input && input.email ? String(input.email).trim() : '';
    if (!isValidEmail(email)) return fail('Invalid email format (CV-004).');

    let creditLimit = null;
    if (input && input.creditLimit !== undefined && input.creditLimit !== '' && input.creditLimit !== null) {
      creditLimit = Number(input.creditLimit);
      if (isNaN(creditLimit) || creditLimit < 0) {
        return fail('Provisional credit limit must be 0 or greater (CV-005).');
      }
    }

    const dupName = (state.customers || []).find(function (c) {
      return c.name && c.name.trim().toLowerCase() === name.toLowerCase();
    });

    let created = null;
    const now = todayISO();
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.customers)) draft.customers = [];
      const id = nextDraftRef(draft, 'CUS', 'CUS', 3);
      created = {
        id: id,
        code: code,
        name: name,
        contactName: input && input.contactName ? String(input.contactName).trim() : '',
        phone: input && input.phone ? String(input.phone).trim() : '',
        email: email,
        address: input && input.address ? String(input.address).trim() : '',
        city: input && input.city ? String(input.city).trim() : '',
        state: input && input.state ? String(input.state).trim() : '',
        pin: input && input.pin ? String(input.pin).trim() : '',
        preferredLocationId: input && input.preferredLocationId ? String(input.preferredLocationId).trim() : '',
        creditLimit: creditLimit,
        status: status,
        notes: input && input.notes ? String(input.notes).trim() : '',
        createdAt: now,
        createdBy: actor.name + ' (' + actor.roleCode + ')',
        updatedAt: now,
        updatedBy: actor.name + ' (' + actor.roleCode + ')'
      };
      draft.customers.unshift(created);

      addActivity(draft, {
        type: 'Customer',
        reference: created.code || created.id,
        date: now,
        locationId: created.preferredLocationId || 'HEAD_OFFICE',
        locationName: getLocationName(draft, created.preferredLocationId || 'HEAD_OFFICE'),
        status: created.status,
        summary: 'Created customer "' + created.name + '" (' + (created.code || created.id) + ') by ' + actor.roleCode
      });
    });

    const res = ok(created);
    if (dupName) {
      res.warning = 'Possible duplicate customer name "' + name + '" (matches ' + (dupName.code || dupName.id) + '). Soft warning only — BR-04 oversight applies for merge/override.';
    }
    return res;
  }

  /**
   * CM-09 (§11.1): Update Customer
   * Retains historical sale/return/payment references unchanged.
   */
  function updateCustomer(customerId, updates) {
    const state = BOP.getState();
    const actor = resolveCustomerActor(state, updates);
    const perm = assertCustomerOpsPermission(actor.roleCode, 'Update Customer');
    if (!perm.ok) return perm;

    const existing = (state.customers || []).find(function (c) {
      return c.id === customerId || (c.code && c.code === customerId);
    });
    if (!existing) return fail('Customer not found: ' + customerId);

    const name = updates && updates.name !== undefined ? String(updates.name).trim() : existing.name;
    if (!name) return fail('Customer Name is required (CV-001).');

    const code = updates && updates.code !== undefined ? String(updates.code).trim() : (existing.code || '');
    if (code) {
      const dupCode = (state.customers || []).find(function (c) {
        return c.id !== existing.id && c.code && c.code.toLowerCase() === code.toLowerCase();
      });
      if (dupCode) return fail('Duplicate Customer Reference: "' + code + '" already exists (CV-002).');
    }

    const email = updates && updates.email !== undefined ? String(updates.email).trim() : (existing.email || '');
    if (!isValidEmail(email)) return fail('Invalid email format (CV-004).');

    let status = existing.status;
    if (updates && updates.status !== undefined) {
      if (updates.status !== 'Active' && updates.status !== 'Inactive') {
        return fail('Customer Status must be Active or Inactive (CV-003).');
      }
      status = updates.status;
    }

    let creditLimit = existing.creditLimit !== undefined ? existing.creditLimit : null;
    if (updates && updates.creditLimit !== undefined) {
      if (updates.creditLimit === '' || updates.creditLimit === null) {
        creditLimit = null;
      } else {
        creditLimit = Number(updates.creditLimit);
        if (isNaN(creditLimit) || creditLimit < 0) {
          return fail('Provisional credit limit must be 0 or greater (CV-005).');
        }
      }
    }

    let updated = null;
    const now = todayISO();
    BOP.updateState(function (draft) {
      const target = draft.customers.find(function (c) { return c.id === existing.id; });
      target.name = name;
      target.code = code;
      if (updates && updates.contactName !== undefined) target.contactName = String(updates.contactName).trim();
      if (updates && updates.phone !== undefined) target.phone = String(updates.phone).trim();
      target.email = email;
      if (updates && updates.address !== undefined) target.address = String(updates.address).trim();
      if (updates && updates.city !== undefined) target.city = String(updates.city).trim();
      if (updates && updates.state !== undefined) target.state = String(updates.state).trim();
      if (updates && updates.pin !== undefined) target.pin = String(updates.pin).trim();
      if (updates && updates.preferredLocationId !== undefined) target.preferredLocationId = String(updates.preferredLocationId).trim();
      target.creditLimit = creditLimit;
      target.status = status;
      if (updates && updates.notes !== undefined) target.notes = String(updates.notes).trim();
      target.updatedAt = now;
      target.updatedBy = actor.name + ' (' + actor.roleCode + ')';

      addActivity(draft, {
        type: 'Customer',
        reference: target.code || target.id,
        date: now,
        locationId: target.preferredLocationId || 'HEAD_OFFICE',
        locationName: getLocationName(draft, target.preferredLocationId || 'HEAD_OFFICE'),
        status: target.status,
        summary: 'Updated customer "' + target.name + '" (' + (target.code || target.id) + ') by ' + actor.roleCode
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-09 (§11.2): Activate / Deactivate Customer
   * Target status must differ from current. Historical records remain untouched; walk-in sales remain allowed.
   */
  function toggleCustomerStatus(customerId, nextStatus, options) {
    const state = BOP.getState();
    const actor = resolveCustomerActor(state, options);
    const perm = assertCustomerOpsPermission(actor.roleCode, 'Activate / Deactivate Customer');
    if (!perm.ok) return perm;

    const existing = (state.customers || []).find(function (c) {
      return c.id === customerId || (c.code && c.code === customerId);
    });
    if (!existing) return fail('Customer not found: ' + customerId);

    if (nextStatus !== 'Active' && nextStatus !== 'Inactive') {
      return fail('Customer Status must be Active or Inactive (CV-003).');
    }
    if (nextStatus === existing.status) {
      return fail('Customer "' + existing.name + '" is already ' + existing.status + '.');
    }

    const openRefs = (state.sales || []).filter(function (s) {
      return s.customerId === existing.id && (s.status === 'Held' || s.status === 'Estimate');
    });

    let updated = null;
    const now = todayISO();
    const reason = options && options.reason ? String(options.reason).trim() : '';
    BOP.updateState(function (draft) {
      const target = draft.customers.find(function (c) { return c.id === existing.id; });
      target.status = nextStatus;
      target.updatedAt = now;
      target.updatedBy = actor.name + ' (' + actor.roleCode + ')';
      if (reason) target.statusReason = reason;

      addActivity(draft, {
        type: 'Customer',
        reference: target.code || target.id,
        date: now,
        locationId: target.preferredLocationId || 'HEAD_OFFICE',
        locationName: getLocationName(draft, target.preferredLocationId || 'HEAD_OFFICE'),
        status: nextStatus,
        summary: (nextStatus === 'Active' ? 'Activated' : 'Deactivated') + ' customer "' + target.name + '" (' + (target.code || target.id) + ')' + (reason ? ' — ' + reason : '') + ' by ' + actor.roleCode
      });
      updated = target;
    });

    const res = ok(updated);
    if (nextStatus === 'Inactive' && openRefs.length > 0) {
      res.warning = 'Customer "' + updated.name + '" deactivated while ' + openRefs.length + ' open estimate/held sale(s) reference this customer.';
    }
    return res;
  }

  /**
   * CM-09 (CR-006): Outstanding balance visibility panel.
   * CM-12 is the sole source of truth. Never return unverified 0 when CM-12 is not integrated.
   */
  function getCustomerBalanceState(customerId) {
    const state = BOP.getState();
    if (!state.config || !state.config.cm12Integrated) {
      return {
        available: false,
        balance: null,
        label: 'Unavailable — Not yet integrated (CM-12)'
      };
    }
    const cust = (state.customers || []).find(function (c) { return c.id === customerId; });
    if (!cust) return { available: false, balance: null, label: 'Unavailable' };

    const billed = (state.sales || [])
      .filter(function (s) { return s.customerId === customerId && s.status === 'Completed'; })
      .reduce(function (sum, s) { return sum + Number(s.grandTotal || s.netSales || 0); }, 0);
    const paid = (state.payments || [])
      .filter(function (p) {
        return p.partyId === customerId
          && (p.type === 'Sales Receipt' || p.type === 'Customer Receipt')
          && p.status !== 'Cancelled';
      })
      .reduce(function (sum, p) { return sum + Number(p.amount || 0); }, 0);
    const returned = (state.salesReturns || [])
      .filter(function (r) { return r.customerId === customerId && (!r.status || r.status === 'Completed'); })
      .reduce(function (sum, r) { return sum + Number(r.totalRefundAmount || r.netReturnAmount || 0); }, 0);
    // Cash refunds settle the return credit; omitting them falsely shows negative AR after a paid sale + refunded return.
    const refunded = (state.payments || [])
      .filter(function (p) {
        return p.partyId === customerId && p.type === 'Sales Refund' && p.status !== 'Cancelled';
      })
      .reduce(function (sum, p) { return sum + Number(p.amount || 0); }, 0);
    const bal = BOP.calculations.round2(billed - paid - returned + refunded);
    return {
      available: true,
      balance: bal,
      label: BOP.calculations.formatCurrency(bal)
    };
  }

  /**
   * CM-09 (CR-007): Composed purchase & return history read model (no shadow ledger).
   */
  function getCustomerHistory(customerId) {
    const state = BOP.getState();
    const purchases = (state.sales || [])
      .filter(function (s) { return s.customerId === customerId; })
      .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    const returns = (state.salesReturns || [])
      .filter(function (r) { return r.customerId === customerId; })
      .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    const refunds = (state.payments || [])
      .filter(function (p) { return p.partyId === customerId && (p.type === 'Sales Refund' || p.type === 'Sales Receipt' || p.type === 'Customer Receipt'); })
      .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });

    const totalSpent = purchases
      .filter(function (s) { return s.status === 'Completed'; })
      .reduce(function (sum, s) { return sum + Number(s.grandTotal || s.netSales || 0); }, 0);
    const totalReturned = returns
      .filter(function (r) { return !r.status || r.status === 'Completed'; })
      .reduce(function (sum, r) { return sum + Number(r.totalRefundAmount || r.netReturnAmount || 0); }, 0);

    return {
      purchases: purchases,
      returns: returns,
      refunds: refunds,
      purchaseCount: purchases.length,
      returnCount: returns.length,
      totalSpent: BOP.calculations.round2(totalSpent),
      totalReturned: BOP.calculations.round2(totalReturned)
    };
  }

  /**
   * CM-09 (WF-CM09-06 / CR-012): Soft / simulate duplicate handling only.
   * Sensitive merges/overrides require BR-04 (Store Manager). Never rewrites historical sales/AR.
   */
  function simulateCustomerDuplicateMerge(sourceCustomerId, targetCustomerId, options) {
    const state = BOP.getState();
    const actor = resolveCustomerActor(state, options);
    if (actor.roleCode !== 'BR-04') {
      return fail('Sensitive merge/override simulation requires BR-04 (Store Manager) authority (CR-012).');
    }
    const src = (state.customers || []).find(function (c) { return c.id === sourceCustomerId; });
    const tgt = (state.customers || []).find(function (c) { return c.id === targetCustomerId; });
    if (!src || !tgt) return fail('Both source and target customer records must exist.');
    if (src.id === tgt.id) return fail('Source and target customer cannot be the same record.');

    const now = todayISO();
    const note = (options && options.note) ? String(options.note).trim() : ('Simulated duplicate review: keep ' + tgt.id + ', review ' + src.id + ' (Scope A non-destructive simulation; historical sales untouched)');
    BOP.updateState(function (draft) {
      addActivity(draft, {
        type: 'Customer',
        reference: (tgt.code || tgt.id) + ' ← ' + (src.code || src.id),
        date: now,
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: 'Simulated',
        summary: note + ' by ' + actor.roleCode
      });
    });

    return ok({
      simulated: true,
      sourceId: src.id,
      targetId: tgt.id,
      approverRole: actor.roleCode,
      note: note
    });
  }

  // =========================================================================
  // CM-04 — PROCUREMENT MANAGEMENT (PURCHASE ORDERS)
  // =========================================================================

  function canApprovePO(user) {
    if (!user) return false;
    return user.roleCode === 'BR-01' || user.roleCode === 'BR-03' || user.roleCode === 'BR-04';
  }

  function validatePoPayload(state, input) {
    if (!input || !input.supplierId) return fail('Supplier is required.');
    const supplier = (state.suppliers || []).find(function (s) { return s.id === input.supplierId; });
    if (!supplier) return fail('Selected supplier not found.');
    if (supplier.status !== 'Active') {
      return fail('Inactive supplier "' + supplier.name + '" cannot be selected for a new PO.');
    }

    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail('At least one product line is required.');
    }

    for (let i = 0; i < input.items.length; i++) {
      const line = input.items[i];
      const qty = Number(line.orderedQty !== undefined ? line.orderedQty : line.qty || 0);
      const cost = Number(line.unitCost !== undefined ? line.unitCost : 0);
      if (isNaN(qty) || qty <= 0) return fail('Ordered quantity must be greater than 0.');
      if (isNaN(cost) || cost < 0) return fail('Purchase cost must be 0 or greater.');

      const prod = (state.products || []).find(function (p) {
        return p.sku === line.sku || p.id === line.productId;
      });
      if (!prod) return fail('Product SKU not found: ' + (line.sku || line.productId));
      if (prod.status !== 'Active') {
        return fail('Inactive product "' + prod.sku + '" cannot be added to a new PO line.');
      }
    }
    return ok(supplier);
  }

  function buildPoItemsAndTotals(state, rawItems, taxRatePct) {
    let subtotal = 0;
    const items = rawItems.map(function (it) {
      const prod = state.products.find(function (p) { return p.sku === it.sku || p.id === it.productId; });
      const orderedQty = Number(it.orderedQty !== undefined ? it.orderedQty : it.qty);
      const unitCost = BOP.calculations.round2(Number(it.unitCost !== undefined ? it.unitCost : (prod ? prod.purchaseCost : 0)));
      const lineAmount = BOP.calculations.round2(orderedQty * unitCost);
      subtotal = BOP.calculations.round2(subtotal + lineAmount);
      return {
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        orderedQty: orderedQty,
        receivedQty: 0,
        unitCost: unitCost,
        lineAmount: lineAmount
      };
    });
    const taxRate = taxRatePct !== undefined ? Number(taxRatePct) : Number(state.config.defaultTaxRatePct || 3);
    const taxAmount = BOP.calculations.round2((subtotal * taxRate) / 100);
    const totalAmount = BOP.calculations.round2(subtotal + taxAmount);
    return { items: items, subtotal: subtotal, taxRate: taxRate, taxAmount: taxAmount, totalAmount: totalAmount };
  }

  /**
   * CM-04: Create a Draft Purchase Order (does NOT alter inventory).
   */
  function createPurchaseOrder(input) {
    const state = BOP.getState();
    const check = validatePoPayload(state, input);
    if (!check.ok) return check;
    const supplier = check.data;
    const locationId = input.locationId || 'LOC-WH-01';
    const userId = input.userId || (state.session && state.session.activeUserId) || 'USR-005';
    const user = (state.users || []).find(function (u) { return u.id === userId; });
    const calc = buildPoItemsAndTotals(state, input.items, input.taxRate);

    let created = null;
    BOP.updateState(function (draft) {
      const poNumber = nextDraftRef(draft, 'PO-2026', 'PO-2026', 4);
      created = {
        id: poNumber,
        poNumber: poNumber,
        date: input.date || todayISO(),
        expectedDate: input.expectedDate || '',
        supplierId: supplier.id,
        supplierName: supplier.name,
        locationId: locationId,
        locationName: getLocationName(draft, locationId),
        status: 'Draft',
        createdByUserId: userId,
        createdBy: user ? user.name : 'Procurement User',
        submittedByUserId: null,
        submittedBy: null,
        approvedByUserId: null,
        approvedBy: null,
        notes: input.notes ? String(input.notes).trim() : '',
        items: calc.items,
        subtotal: calc.subtotal,
        taxRate: calc.taxRate,
        taxAmount: calc.taxAmount,
        totalAmount: calc.totalAmount
      };
      draft.purchaseOrders.unshift(created);

      addActivity(draft, {
        type: 'Purchase Order',
        reference: created.poNumber,
        date: created.date,
        locationId: created.locationId,
        locationName: created.locationName,
        status: 'Draft',
        summary: 'Created Draft PO for ' + supplier.name + ' (' + BOP.calculations.formatCurrency(created.totalAmount) + ')'
      });
    });

    return ok(created);
  }

  /**
   * CM-04: Edit a Draft or Rejected Purchase Order.
   */
  function updatePurchaseOrder(poId, updates) {
    const state = BOP.getState();
    const existing = (state.purchaseOrders || []).find(function (p) {
      return p.id === poId || p.poNumber === poId;
    });
    if (!existing) return fail('Purchase Order not found: ' + poId);
    if (existing.status !== 'Draft' && existing.status !== 'Rejected') {
      return fail('Only Draft or Rejected Purchase Orders can be edited (current: ' + existing.status + ').');
    }

    const merged = {
      supplierId: updates.supplierId || existing.supplierId,
      items: updates.items || existing.items,
      taxRate: updates.taxRate !== undefined ? updates.taxRate : existing.taxRate
    };
    const check = validatePoPayload(state, merged);
    if (!check.ok) return check;
    const supplier = check.data;
    const calc = buildPoItemsAndTotals(state, merged.items, merged.taxRate);
    const locationId = updates.locationId || existing.locationId;

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.purchaseOrders.find(function (p) { return p.id === existing.id; });
      target.supplierId = supplier.id;
      target.supplierName = supplier.name;
      target.locationId = locationId;
      target.locationName = getLocationName(draft, locationId);
      if (updates.expectedDate !== undefined) target.expectedDate = updates.expectedDate;
      if (updates.notes !== undefined) target.notes = String(updates.notes).trim();
      target.items = calc.items;
      target.subtotal = calc.subtotal;
      target.taxRate = calc.taxRate;
      target.taxAmount = calc.taxAmount;
      target.totalAmount = calc.totalAmount;
      if (target.status === 'Rejected') target.status = 'Draft';

      addActivity(draft, {
        type: 'Purchase Order',
        reference: target.poNumber,
        date: todayISO(),
        locationId: target.locationId,
        locationName: target.locationName,
        status: target.status,
        summary: 'Updated PO ' + target.poNumber + ' (' + BOP.calculations.formatCurrency(target.totalAmount) + ')'
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-04: Submit / Confirm a Draft PO.
   * Above configured demo threshold -> Pending Approval; at/below -> Open.
   * Never alters inventory.
   */
  function submitPurchaseOrder(poId, submitterUserId) {
    const state = BOP.getState();
    const existing = (state.purchaseOrders || []).find(function (p) {
      return p.id === poId || p.poNumber === poId;
    });
    if (!existing) return fail('Purchase Order not found: ' + poId);
    if (existing.status !== 'Draft') {
      return fail('Only Draft POs can be submitted (current: ' + existing.status + ').');
    }

    const check = validatePoPayload(state, existing);
    if (!check.ok) return check;

    const uid = submitterUserId || (state.session && state.session.activeUserId) || 'USR-005';
    const user = (state.users || []).find(function (u) { return u.id === uid; });
    const threshold = Number((state.config && state.config.poApprovalThreshold) || 25000);
    const needsApproval = Number(existing.totalAmount || 0) > threshold;
    const nextStatus = needsApproval ? 'Pending Approval' : 'Open';

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.purchaseOrders.find(function (p) { return p.id === existing.id; });
      target.status = nextStatus;
      target.submittedByUserId = uid;
      target.submittedBy = user ? user.name : 'Procurement User';

      addActivity(draft, {
        type: 'Purchase Order',
        reference: target.poNumber,
        date: todayISO(),
        locationId: target.locationId,
        locationName: target.locationName,
        status: nextStatus,
        summary: 'Submitted PO ' + target.poNumber + ' → ' + nextStatus + (needsApproval ? ' (exceeds demo threshold)' : '')
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-04: Approve a Pending Approval PO (CJ-C3 authority + SoD-02).
   */
  function approvePurchaseOrder(poId, approverUserId, opts) {
    const state = BOP.getState();
    const o = opts || {};
    const existing = (state.purchaseOrders || []).find(function (p) {
      return p.id === poId || p.poNumber === poId;
    });
    if (!existing) return fail('Purchase Order not found: ' + poId);
    if (existing.status !== 'Pending Approval') {
      return fail('Only Pending Approval POs can be approved (current: ' + existing.status + ').');
    }

    const uid = approverUserId || (state.session && state.session.activeUserId);
    const approver = (state.users || []).find(function (u) { return u.id === uid; });
    if (!approver || !canApprovePO(approver)) {
      return fail('Role permission denied: only BR-01 (Owner), BR-03 (Operations Manager), or scoped BR-04 (Store Manager) can approve POs.');
    }
    if (approver.roleCode === 'BR-04' && existing.locationId !== approver.defaultLocationId) {
      return fail('Scoped approval (Appr*): Store Manager can only approve POs for their assigned store (' + approver.defaultLocationId + ').');
    }

    const submitterId = existing.submittedByUserId || existing.createdByUserId;
    const isSameActor = Boolean(submitterId && uid === submitterId);
    const sodMode = (state.config && state.config.sodMode) || 'Standard';

    if (isSameActor) {
      if (sodMode !== 'Relaxed') {
        return fail('Segregation of duties (SoD-02): PO creator/submitter cannot approve their own PO.');
      }
      if (!o.selfApproveReason || !String(o.selfApproveReason).trim()) {
        return fail('Relaxed-mode self-approval requires a documented exception reason.');
      }
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.purchaseOrders.find(function (p) { return p.id === existing.id; });
      target.status = 'Open';
      target.approvedByUserId = approver.id;
      target.approvedBy = approver.name;
      if (isSameActor) {
        target.selfApprovedException = true;
        target.selfApproveReason = String(o.selfApproveReason).trim();
      }

      addActivity(draft, {
        type: 'Purchase Order',
        reference: target.poNumber,
        date: todayISO(),
        locationId: target.locationId,
        locationName: target.locationName,
        status: 'Open',
        summary: 'Approved PO ' + target.poNumber + ' by ' + approver.name + (isSameActor ? ' [SELF-APPROVED EXCEPTION: ' + target.selfApproveReason + ']' : '')
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-04: Reject a Pending Approval PO.
   */
  function rejectPurchaseOrder(poId, approverUserId, reason) {
    const state = BOP.getState();
    const existing = (state.purchaseOrders || []).find(function (p) {
      return p.id === poId || p.poNumber === poId;
    });
    if (!existing) return fail('Purchase Order not found: ' + poId);
    if (existing.status !== 'Pending Approval') {
      return fail('Only Pending Approval POs can be rejected.');
    }

    const uid = approverUserId || (state.session && state.session.activeUserId);
    const approver = (state.users || []).find(function (u) { return u.id === uid; });
    if (!approver || !canApprovePO(approver)) {
      return fail('Role permission denied: only authorised approvers can reject POs.');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.purchaseOrders.find(function (p) { return p.id === existing.id; });
      target.status = 'Rejected';
      target.rejectionReason = reason ? String(reason).trim() : 'Rejected by approver';

      addActivity(draft, {
        type: 'Purchase Order',
        reference: target.poNumber,
        date: todayISO(),
        locationId: target.locationId,
        locationName: target.locationName,
        status: 'Rejected',
        summary: 'Rejected PO ' + target.poNumber + ' (' + target.rejectionReason + ')'
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * CM-04: Cancel a PO (only permitted when zero receipts have occurred).
   */
  function cancelPurchaseOrder(poId, reason, userId) {
    const state = BOP.getState();
    const existing = (state.purchaseOrders || []).find(function (p) {
      return p.id === poId || p.poNumber === poId;
    });
    if (!existing) return fail('Purchase Order not found: ' + poId);
    if (existing.status === 'Complete' || existing.status === 'Partial' || existing.status === 'Cancelled') {
      return fail('Cannot cancel PO in "' + existing.status + '" status.');
    }
    const anyReceived = (existing.items || []).some(function (it) { return Number(it.receivedQty || 0) > 0; });
    if (anyReceived) {
      return fail('Cannot cancel PO because goods have already been received against it.');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.purchaseOrders.find(function (p) { return p.id === existing.id; });
      target.status = 'Cancelled';
      target.cancellationReason = reason ? String(reason).trim() : 'Cancelled';

      addActivity(draft, {
        type: 'Purchase Order',
        reference: target.poNumber,
        date: todayISO(),
        locationId: target.locationId,
        locationName: target.locationName,
        status: 'Cancelled',
        summary: 'Cancelled PO ' + target.poNumber + ' (' + target.cancellationReason + ')'
      });
      updated = target;
    });

    return ok(updated);
  }

  // =========================================================================
  // CM-01: Organisation & Locations Master
  // =========================================================================

  const ALLOWED_LOCATION_TYPES = ['Warehouse', 'Store', 'Stockroom', 'Sales location'];

  /**
   * Returns true when a location has stock balances (CM-07) or completed business transactions
   * (completed GRNs, dispatched/received transfers, completed sales, or inventory movements).
   * Draft/in-progress documents alone do NOT lock type/parent (LOC-024 / LOCV-010).
   */
  function isLocationStructurallyLocked(locationId, stateOverride) {
    const state = stateOverride || BOP.getState();
    const hasBalance = (state.inventory || []).some(function (inv) {
      if (inv.locationId !== locationId) return false;
      const total = Number(inv.available || 0) + Number(inv.reserved || 0) + Number(inv.inTransit || 0) + Number(inv.damaged || 0) + Number(inv.hold || 0);
      return total > 0;
    });
    if (hasBalance) return true;

    const hasMovement = (state.stockMovements || []).some(function (m) {
      return m.locationId === locationId;
    });
    if (hasMovement) return true;

    const hasCompletedGrn = (state.grns || []).some(function (g) {
      return g.status === 'Completed' && g.locationId === locationId;
    });
    if (hasCompletedGrn) return true;

    const hasTransfer = (state.stockTransfers || []).some(function (t) {
      return t.status !== 'Draft' && t.status !== 'Cancelled' && (t.fromLocationId === locationId || t.toLocationId === locationId);
    });
    if (hasTransfer) return true;

    const hasCompletedSale = (state.sales || []).some(function (s) {
      return s.status === 'Completed' && s.locationId === locationId;
    });
    return hasCompletedSale;
  }

  function validateLocationParent(state, type, parentId) {
    const orgId = state.organisation ? state.organisation.id : 'ORG-CJ-01';
    if (type === 'Warehouse' || type === 'Store') {
      const effectiveParent = parentId || orgId;
      if (effectiveParent !== orgId) {
        return fail('For Scope A, Warehouse and Store must have Organisation (' + orgId + ') as parent; Store-under-Warehouse nesting is not allowed (LOCV-009).');
      }
      return ok(orgId);
    }
    if (type === 'Stockroom' || type === 'Sales location') {
      if (!parentId || parentId === orgId) {
        return fail(type + ' must specify an owning Warehouse or Store as parent (LOCV-003).');
      }
      const parentLoc = (state.locations || []).find(function (l) { return l.id === parentId; });
      if (!parentLoc || (parentLoc.type !== 'Warehouse' && parentLoc.type !== 'Store')) {
        return fail('Parent for ' + type + ' must be an existing Warehouse or Store.');
      }
      return ok(parentId);
    }
    return fail('Invalid location type: ' + type);
  }

  /**
   * Maintain single Organisation profile (WF-CM01-01 / LOCV-005 / LOCV-006).
   */
  function updateOrganisationProfile(input, actorRoleId) {
    if (actorRoleId && ['BR-01', 'BR-02'].indexOf(actorRoleId) === -1) {
      return fail('Only Organisation Owner (BR-01) or Organisation Administrator (BR-02) may update Organisation profile.');
    }
    if (!input || !String(input.name || '').trim()) {
      return fail('Organisation name is required.');
    }
    if (input.createSecondOrg || input.secondLegalEntity) {
      return fail('Scope A supports one organisation and one optional legal-entity reference only (LOCV-005 / LOCV-006).');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const org = draft.organisation;
      org.name = String(input.name).trim();
      if (input.tradeName !== undefined) org.tradeName = String(input.tradeName).trim();
      if (input.businessType !== undefined) org.businessType = String(input.businessType).trim();
      if (input.legalEntityName !== undefined) org.legalEntityName = String(input.legalEntityName).trim();
      if (input.legalEntityCode !== undefined) org.legalEntityCode = String(input.legalEntityCode).trim();
      if (input.notes !== undefined) org.notes = String(input.notes).trim();
      org.updatedAt = new Date().toISOString();
      org.updatedBy = actorRoleId || 'BR-02';

      addActivity(draft, {
        type: 'Organisation',
        reference: org.id,
        date: todayISO(),
        locationId: org.id,
        locationName: org.name,
        status: org.status || 'Active',
        summary: 'Updated organisation profile: ' + org.name
      });
      updated = org;
    });
    return ok(updated);
  }

  /**
   * Create physical location in shared CM-01 master (WF-CM01-02 / LOCV-001..004 / LOCV-009).
   */
  function createLocation(input, actorRoleId) {
    if (actorRoleId && ['BR-01', 'BR-02', 'BR-03'].indexOf(actorRoleId) === -1) {
      return fail('Role ' + actorRoleId + ' is not authorised to create locations (BR-02 Ops / BR-01, BR-03 within policy).');
    }
    const state = BOP.getState();
    const name = String((input && input.name) || '').trim();
    if (!name) return fail('Location name is required (LOCV-001).');

    const type = input && input.type;
    if (ALLOWED_LOCATION_TYPES.indexOf(type) === -1) {
      return fail('Location type must be one of: ' + ALLOWED_LOCATION_TYPES.join(', ') + ' (LOCV-002).');
    }

    const code = String((input && input.code) || '').trim();
    if (code) {
      const dup = (state.locations || []).find(function (l) {
        return l.code && l.code.toLowerCase() === code.toLowerCase();
      });
      if (dup) return fail('Location code "' + code + '" already exists within the organisation (LOCV-004).');
    }

    const parentCheck = validateLocationParent(state, type, input.parentId);
    if (!parentCheck.ok) return parentCheck;

    const status = (input.status === 'Inactive') ? 'Inactive' : 'Active';
    let created = null;
    BOP.updateState(function (draft) {
      const num = (draft.counters.LOC || draft.locations.length) + 1;
      draft.counters.LOC = num;
      const prefix = type === 'Warehouse' ? 'LOC-WH-' : (type === 'Store' ? 'LOC-ST-' : 'LOC-SUB-');
      const id = prefix + String(num).padStart(2, '0');
      created = {
        id: id,
        code: code,
        name: name,
        type: type,
        parentId: parentCheck.data,
        address: String(input.address || '').trim(),
        manager: String(input.manager || '').trim(),
        status: status,
        isDefaultReceiving: Boolean(input.isDefaultReceiving),
        createdAt: new Date().toISOString(),
        createdBy: actorRoleId || 'BR-02'
      };
      if (created.isDefaultReceiving) {
        draft.locations.forEach(function (l) { l.isDefaultReceiving = false; });
      }
      draft.locations.push(created);

      addActivity(draft, {
        type: 'Location',
        reference: created.id,
        date: todayISO(),
        locationId: created.id,
        locationName: created.name,
        status: created.status,
        summary: 'Created ' + created.type + ' location: ' + created.name + (created.code ? ' (' + created.code + ')' : '')
      });
    });

    return ok(created);
  }

  /**
   * Update location (LOC-023 non-structural allowed; LOC-024 / LOCV-010 structural locked after use).
   */
  function updateLocation(locationId, updates, actorRoleId) {
    if (actorRoleId && ['BR-01', 'BR-02', 'BR-03'].indexOf(actorRoleId) === -1) {
      return fail('Role ' + actorRoleId + ' is not authorised to update locations.');
    }
    const state = BOP.getState();
    const existing = (state.locations || []).find(function (l) { return l.id === locationId; });
    if (!existing) return fail('Location not found: ' + locationId);

    const nextName = updates.name !== undefined ? String(updates.name).trim() : existing.name;
    if (!nextName) return fail('Location name is required (LOCV-001).');

    const nextCode = updates.code !== undefined ? String(updates.code).trim() : (existing.code || '');
    if (nextCode) {
      const dup = (state.locations || []).find(function (l) {
        return l.id !== existing.id && l.code && l.code.toLowerCase() === nextCode.toLowerCase();
      });
      if (dup) return fail('Location code "' + nextCode + '" already exists within the organisation (LOCV-004).');
    }

    const orgId = state.organisation ? state.organisation.id : 'ORG-CJ-01';
    const currentParentId = existing.parentId || ((existing.type === 'Warehouse' || existing.type === 'Store') ? orgId : existing.parentId);
    const nextType = updates.type !== undefined ? updates.type : existing.type;
    const nextParentId = updates.parentId !== undefined ? updates.parentId : currentParentId;
    const isStructuralChange = nextType !== existing.type || nextParentId !== currentParentId;

    if (isStructuralChange) {
      if (isLocationStructurallyLocked(existing.id, state)) {
        return fail('Cannot change location type or parent because "' + existing.name + '" has stock balances or completed transactions (LOCV-010). Create a new location and move stock via CM-08 transfer instead.');
      }
      if (ALLOWED_LOCATION_TYPES.indexOf(nextType) === -1) {
        return fail('Invalid location type: ' + nextType);
      }
      const parentCheck = validateLocationParent(state, nextType, nextParentId);
      if (!parentCheck.ok) return parentCheck;
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.locations.find(function (l) { return l.id === existing.id; });
      target.name = nextName;
      target.code = nextCode;
      if (updates.address !== undefined) target.address = String(updates.address).trim();
      if (updates.manager !== undefined) target.manager = String(updates.manager).trim();
      if (isStructuralChange) {
        target.type = nextType;
        target.parentId = nextParentId || (draft.organisation ? draft.organisation.id : 'ORG-CJ-01');
      }
      if (updates.isDefaultReceiving !== undefined) {
        if (updates.isDefaultReceiving) {
          draft.locations.forEach(function (l) { l.isDefaultReceiving = false; });
        }
        target.isDefaultReceiving = Boolean(updates.isDefaultReceiving);
      }
      target.updatedAt = new Date().toISOString();
      target.updatedBy = actorRoleId || 'BR-02';

      addActivity(draft, {
        type: 'Location',
        reference: target.id,
        date: todayISO(),
        locationId: target.id,
        locationName: target.name,
        status: target.status,
        summary: 'Updated location: ' + target.name
      });
      updated = target;
    });

    return ok(updated);
  }

  /**
   * Activate or Deactivate location (WF-CM01-04 / LOC-006 / LOC-012).
   */
  function toggleLocationStatus(locationId, targetStatus, actorRoleId) {
    if (actorRoleId && ['BR-01', 'BR-02', 'BR-03'].indexOf(actorRoleId) === -1) {
      return fail('Role ' + actorRoleId + ' is not authorised to change location status.');
    }
    const state = BOP.getState();
    const existing = (state.locations || []).find(function (l) { return l.id === locationId; });
    if (!existing) return fail('Location not found: ' + locationId);

    const nextStatus = targetStatus || (existing.status === 'Active' ? 'Inactive' : 'Active');
    if (nextStatus !== 'Active' && nextStatus !== 'Inactive') {
      return fail('Status must be Active or Inactive.');
    }
    if (nextStatus === existing.status) {
      return fail('Location "' + existing.name + '" is already ' + nextStatus + '.');
    }

    const stockSummary = BOP.calculations.getStockSummary(state, { locationId: existing.id });
    const hasStockWarning = nextStatus === 'Inactive' && stockSummary.totalOrg > 0;

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.locations.find(function (l) { return l.id === existing.id; });
      target.status = nextStatus;
      target.updatedAt = new Date().toISOString();
      target.updatedBy = actorRoleId || 'BR-02';

      addActivity(draft, {
        type: 'Location',
        reference: target.id,
        date: todayISO(),
        locationId: target.id,
        locationName: target.name,
        status: target.status,
        summary: (nextStatus === 'Active' ? 'Activated' : 'Deactivated') + ' location: ' + target.name
      });
      updated = target;
    });

    const res = ok(updated);
    if (hasStockWarning) {
      res.warning = 'Location "' + updated.name + '" deactivated while ' + stockSummary.totalOrg + ' unit(s) remain in CM-07 inventory (balances preserved).';
    }
    return res;
  }

  // =========================================================================
  // CM-11 — PRICING & DISCOUNTS
  // =========================================================================

  function resolvePricingActor(state, input) {
    const users = state.users || [];
    const activeUserId = (input && input.actorUserId) || (state.session && state.session.activeUserId) || 'USR-001';
    const activeUser = users.find(function (u) { return u.id === activeUserId; }) || null;
    const roleCode = (input && input.actorRoleId) || (activeUser && activeUser.roleCode) || 'BR-01';
    const actorName = (input && input.actorName) || (activeUser && activeUser.name) || roleCode;
    return {
      userId: activeUser ? activeUser.id : activeUserId,
      roleCode: roleCode,
      name: actorName
    };
  }

  function canAccessPricingPolicyOps(actorRoleId) {
    return actorRoleId !== 'BR-06';
  }

  function validateNoForbiddenPricingFields(input) {
    if (!input) return ok(true);
    if (input.metalRate !== undefined || input.purity !== undefined || input.makingCharge !== undefined || input.oldGoldRate !== undefined) {
      return fail('Metal-rate, purity, making-charge, and old-gold valuation fields are forbidden in CM-11 (PRC-001 / PRCV-004 / PRCV-005).');
    }
    if (input.purchaseCost !== undefined || input.landedCost !== undefined || input.inventoryCost !== undefined) {
      return fail('Inventory cost / valuation cannot be edited in CM-11 (read-only margin context only) (PRC-012 / PRCV-008).');
    }
    if (input.wholesalePrice !== undefined || input.tradePriceTier !== undefined) {
      return fail('Wholesale / trade-pricing engines are out of Scope A while CJ-37a is Open (PRC-015 / PRCV-009).');
    }
    return ok(true);
  }

  /**
   * CM-11 (PRC-004 / PRC-012): Read current governed working selling price + read-only margin context.
   */
  function getWorkingSellingPrice(skuOrProductId) {
    const state = BOP.getState();
    const prod = (state.products || []).find(function (p) {
      return p.sku === skuOrProductId || p.id === skuOrProductId;
    });
    if (!prod) return null;

    const sellingPrice = BOP.calculations.round2(Number(prod.sellingPrice || 0));
    const costRef = prod.landedCost !== undefined && prod.landedCost !== null
      ? Number(prod.landedCost)
      : (prod.purchaseCost !== undefined && prod.purchaseCost !== null ? Number(prod.purchaseCost) : null);

    let marginAmount = null;
    let marginPct = null;
    if (costRef !== null && !isNaN(costRef)) {
      marginAmount = BOP.calculations.round2(sellingPrice - costRef);
      marginPct = sellingPrice > 0 ? BOP.calculations.round2((marginAmount / sellingPrice) * 100) : null;
    }

    return {
      productId: prod.id,
      sku: prod.sku,
      name: prod.name,
      category: prod.category,
      status: prod.status,
      sellingPrice: sellingPrice,
      costContext: costRef,
      marginAmount: marginAmount,
      marginPct: marginPct
    };
  }

  /**
   * CM-11 (PRC-020): Read current discount policy / demo thresholds (SSoT for CM-10).
   */
  function getDiscountPolicy() {
    const state = BOP.getState();
    const pol = state.pricingPolicy || {};
    const limitPct = pol.normalDiscountLimitPct !== undefined
      ? Number(pol.normalDiscountLimitPct)
      : Number((state.config && state.config.maxDiscountPct) || 15);
    return {
      normalDiscountLimitPct: limitPct,
      beyondLimitRule: pol.beyondLimitRule || 'Discounts exceeding demo limit require independent approval (BR-04 / BR-03 / BR-01) at sale (SR-030).',
      demoLabel: pol.demoLabel || 'Demo Threshold — CJ-25 / CJ-41 Open (not closed production law)',
      isDemoThreshold: true,
      updatedAt: pol.updatedAt || null,
      updatedBy: pol.updatedBy || 'System Default'
    };
  }

  /**
   * CM-11 (§11.1): Change Selling Price (BR-01 direct Publish; BR-03/BR-04 must propose).
   * Aligns CM-02 selling-price reference equal to CM-11 Current & writes Price History.
   */
  function changeSellingPrice(input) {
    const state = BOP.getState();
    const actor = resolvePricingActor(state, input);
    if (actor.roleCode === 'BR-06') {
      return fail('Role BR-06 (Procurement Executive) has None access for CM-11 price policy Ops.');
    }
    if (actor.roleCode === 'BR-03' || actor.roleCode === 'BR-04') {
      return fail('Role ' + actor.roleCode + ' must submit a proposal (proposePriceChange) for BR-01 approval (WF-CM11-03 / CJ-46).');
    }
    if (actor.roleCode !== 'BR-01') {
      return fail('Role ' + actor.roleCode + ' is View-only on CM-11 selling price Ops (BR-01 Ops/Approve required).');
    }

    const forb = validateNoForbiddenPricingFields(input);
    if (!forb.ok) return forb;

    const skuOrId = input && (input.sku || input.productId);
    if (!skuOrId) return fail('Product SKU is required (PRCV-001).');
    const prod = (state.products || []).find(function (p) { return p.sku === skuOrId || p.id === skuOrId; });
    if (!prod) return fail('Product SKU not found in CM-02 catalogue: ' + skuOrId + ' (PRCV-001).');
    if (prod.status !== 'Active') {
      return fail('New selling-price Ops rejected: SKU "' + prod.sku + '" is Inactive (PRC-017 / PRCV-001a).');
    }

    const newPrice = input && input.newPrice !== undefined && input.newPrice !== '' ? Number(input.newPrice) : NaN;
    if (isNaN(newPrice) || newPrice < 0) {
      return fail('Selling price must be 0 or greater (PRC-005 / PRCV-002).');
    }

    const roundedPrice = BOP.calculations.round2(newPrice);
    const oldPrice = BOP.calculations.round2(Number(prod.sellingPrice || 0));
    const now = todayISO();
    let historyEntry = null;

    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.priceHistory)) draft.priceHistory = [];
      const target = draft.products.find(function (p) { return p.id === prod.id; });
      target.sellingPrice = roundedPrice;

      const histId = nextDraftRef(draft, 'PH-2026', 'PH-2026', 4);
      historyEntry = {
        id: histId,
        kind: 'SKU_PRICE',
        productId: target.id,
        sku: target.sku,
        productName: target.name,
        oldPrice: oldPrice,
        newPrice: roundedPrice,
        reason: input.reason ? String(input.reason).trim() : '',
        changedAt: now,
        changedBy: actor.name + ' (' + actor.roleCode + ')',
        approverBy: input.approverBy || (actor.name + ' (' + actor.roleCode + ')')
      };
      draft.priceHistory.unshift(historyEntry);

      addActivity(draft, {
        type: 'Pricing',
        reference: target.sku,
        date: now,
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: 'Published',
        summary: 'Published selling price for ' + target.sku + ': ' + BOP.calculations.formatCurrency(oldPrice) + ' → ' + BOP.calculations.formatCurrency(roundedPrice)
      });
    });

    return ok({
      sku: prod.sku,
      oldPrice: oldPrice,
      newPrice: roundedPrice,
      historyEntry: historyEntry
    });
  }

  /**
   * CM-11 (§11.3): Propose Selling Price Change (BR-03 / BR-04 / BR-01).
   */
  function proposePriceChange(input) {
    const state = BOP.getState();
    const actor = resolvePricingActor(state, input);
    if (actor.roleCode === 'BR-06') {
      return fail('Role BR-06 has None access for CM-11 price policy Ops.');
    }
    if (['BR-01', 'BR-03', 'BR-04'].indexOf(actor.roleCode) === -1) {
      return fail('Role ' + actor.roleCode + ' cannot propose selling-price changes (BR-03 / BR-04 / BR-01 required).');
    }

    const forb = validateNoForbiddenPricingFields(input);
    if (!forb.ok) return forb;

    const skuOrId = input && (input.sku || input.productId);
    if (!skuOrId) return fail('Product SKU is required (PRCV-001).');
    const prod = (state.products || []).find(function (p) { return p.sku === skuOrId || p.id === skuOrId; });
    if (!prod) return fail('Product SKU not found in CM-02 catalogue (PRCV-001).');
    if (prod.status !== 'Active') {
      return fail('New selling-price proposal rejected: SKU "' + prod.sku + '" is Inactive (PRC-017 / PRCV-001a).');
    }

    const newPrice = input && input.newPrice !== undefined && input.newPrice !== '' ? Number(input.newPrice) : NaN;
    if (isNaN(newPrice) || newPrice < 0) {
      return fail('Selling price must be 0 or greater (PRCV-002).');
    }

    let created = null;
    const now = todayISO();
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.priceProposals)) draft.priceProposals = [];
      const propId = nextDraftRef(draft, 'PRP-2026', 'PRP-2026', 4);
      created = {
        id: propId,
        kind: 'SKU_PRICE',
        productId: prod.id,
        sku: prod.sku,
        productName: prod.name,
        oldPrice: BOP.calculations.round2(Number(prod.sellingPrice || 0)),
        newPrice: BOP.calculations.round2(newPrice),
        reason: input.reason ? String(input.reason).trim() : '',
        status: 'Pending',
        proposedAt: now,
        proposedByUserId: actor.userId,
        proposedByRole: actor.roleCode,
        proposedByName: actor.name
      };
      draft.priceProposals.unshift(created);
    });

    return ok(created);
  }

  /**
   * CM-11 (§11.2 / PRC-020): Maintain Discount Policy / Demo Thresholds (BR-01 direct; BR-03/BR-04 propose).
   */
  function maintainDiscountPolicy(input) {
    const state = BOP.getState();
    const actor = resolvePricingActor(state, input);
    if (actor.roleCode === 'BR-06') {
      return fail('Role BR-06 has None access for CM-11 discount policy Ops.');
    }
    if (actor.roleCode === 'BR-03' || actor.roleCode === 'BR-04') {
      return fail('Role ' + actor.roleCode + ' must submit a policy proposal (proposeDiscountPolicyChange) for BR-01 approval.');
    }
    if (actor.roleCode !== 'BR-01') {
      return fail('Role ' + actor.roleCode + ' is View-only on CM-11 discount policy Ops (BR-01 required).');
    }

    const forb = validateNoForbiddenPricingFields(input);
    if (!forb.ok) return forb;

    const limitPct = input && input.normalDiscountLimitPct !== undefined && input.normalDiscountLimitPct !== ''
      ? Number(input.normalDiscountLimitPct)
      : NaN;
    if (isNaN(limitPct) || limitPct < 0 || limitPct > 100) {
      return fail('Demo normal discount limit (%) must be between 0 and 100.');
    }
    const beyondLimitRule = input && input.beyondLimitRule ? String(input.beyondLimitRule).trim() : '';
    if (!beyondLimitRule || !/appr|approv/i.test(beyondLimitRule)) {
      return fail('Discount policy must state that beyond-limit discounts require approval (PRCV-003).');
    }

    const prevPolicy = getDiscountPolicy();
    const now = todayISO();
    let saved = null;
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.priceHistory)) draft.priceHistory = [];
      draft.pricingPolicy = {
        normalDiscountLimitPct: BOP.calculations.round2(limitPct),
        beyondLimitRule: beyondLimitRule,
        demoLabel: 'Demo Threshold — CJ-25 / CJ-41 Open (not closed production law)',
        updatedAt: now,
        updatedBy: actor.name + ' (' + actor.roleCode + ')'
      };
      if (!draft.config) draft.config = {};
      draft.config.maxDiscountPct = BOP.calculations.round2(limitPct);

      draft.priceHistory.unshift({
        id: nextDraftRef(draft, 'PH-2026', 'PH-2026', 4),
        kind: 'DISCOUNT_POLICY',
        sku: 'DISCOUNT-POLICY',
        productName: 'Demo Discount Limit (%)',
        oldPrice: prevPolicy.normalDiscountLimitPct,
        newPrice: BOP.calculations.round2(limitPct),
        reason: beyondLimitRule,
        changedAt: now,
        changedBy: actor.name + ' (' + actor.roleCode + ')',
        approverBy: input.approverBy || (actor.name + ' (' + actor.roleCode + ')')
      });

      addActivity(draft, {
        type: 'Pricing',
        reference: 'DISCOUNT-POLICY',
        date: now,
        locationId: 'HEAD_OFFICE',
        locationName: 'Head Office',
        status: 'Published',
        summary: 'Updated demo discount limit: ' + prevPolicy.normalDiscountLimitPct + '% → ' + BOP.calculations.round2(limitPct) + '% (CJ-25/41 Open)'
      });
      saved = draft.pricingPolicy;
    });

    return ok(saved);
  }

  /**
   * CM-11 (§11.3): Propose Discount Policy Change (BR-03 / BR-04 / BR-01).
   */
  function proposeDiscountPolicyChange(input) {
    const state = BOP.getState();
    const actor = resolvePricingActor(state, input);
    if (['BR-01', 'BR-03', 'BR-04'].indexOf(actor.roleCode) === -1) {
      return fail('Role ' + actor.roleCode + ' cannot propose discount policy changes.');
    }
    const forb = validateNoForbiddenPricingFields(input);
    if (!forb.ok) return forb;

    const limitPct = input && input.normalDiscountLimitPct !== undefined && input.normalDiscountLimitPct !== ''
      ? Number(input.normalDiscountLimitPct)
      : NaN;
    if (isNaN(limitPct) || limitPct < 0 || limitPct > 100) {
      return fail('Demo normal discount limit (%) must be between 0 and 100.');
    }
    const beyondLimitRule = input && input.beyondLimitRule ? String(input.beyondLimitRule).trim() : '';
    if (!beyondLimitRule || !/appr|approv/i.test(beyondLimitRule)) {
      return fail('Discount policy must state that beyond-limit discounts require approval (PRCV-003).');
    }

    const prevPolicy = getDiscountPolicy();
    let created = null;
    const now = todayISO();
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.priceProposals)) draft.priceProposals = [];
      const propId = nextDraftRef(draft, 'DPP-2026', 'DPP-2026', 4);
      created = {
        id: propId,
        kind: 'DISCOUNT_POLICY',
        sku: 'DISCOUNT-POLICY',
        productName: 'Demo Discount Limit (%)',
        oldLimitPct: prevPolicy.normalDiscountLimitPct,
        newLimitPct: BOP.calculations.round2(limitPct),
        beyondLimitRule: beyondLimitRule,
        reason: input.reason ? String(input.reason).trim() : beyondLimitRule,
        status: 'Pending',
        proposedAt: now,
        proposedByUserId: actor.userId,
        proposedByRole: actor.roleCode,
        proposedByName: actor.name
      };
      draft.priceProposals.unshift(created);
    });

    return ok(created);
  }

  /**
   * CM-11 (§11.3): Approve / Reject Pricing or Discount Policy Proposal (BR-01 only; proposer ≠ sole approver).
   */
  function approvePricingProposal(proposalId, decision, options) {
    const state = BOP.getState();
    const actor = resolvePricingActor(state, options);
    if (actor.roleCode !== 'BR-01') {
      return fail('Only BR-01 (Organisation Owner) can approve or reject pricing/discount proposals (§11.3).');
    }
    if (decision !== 'Approved' && decision !== 'Rejected') {
      return fail('Decision must be Approved or Rejected.');
    }

    const proposal = (state.priceProposals || []).find(function (p) { return p.id === proposalId; });
    if (!proposal) return fail('Proposal not found: ' + proposalId);
    if (proposal.status !== 'Pending') return fail('Proposal ' + proposalId + ' is already ' + proposal.status + '.');

    if (decision === 'Approved' && proposal.proposedByUserId === actor.userId) {
      return fail('Self-approval is blocked: proposer cannot be the sole approver (PRC-019 / PRCV-006).');
    }

    if (decision === 'Approved' && proposal.kind === 'SKU_PRICE') {
      const prod = (state.products || []).find(function (p) { return p.id === proposal.productId || p.sku === proposal.sku; });
      if (!prod) return fail('Product SKU not found in CM-02 catalogue (PRCV-001).');
      if (prod.status !== 'Active') {
        return fail('Cannot approve price proposal: SKU "' + prod.sku + '" is now Inactive (PRC-017 / PRCV-001a).');
      }
    }

    const now = todayISO();
    let updated = null;
    BOP.updateState(function (draft) {
      if (!Array.isArray(draft.priceHistory)) draft.priceHistory = [];
      const targetProp = draft.priceProposals.find(function (p) { return p.id === proposalId; });
      targetProp.status = decision;
      targetProp.decidedAt = now;
      targetProp.decidedByUserId = actor.userId;
      targetProp.decidedByName = actor.name + ' (' + actor.roleCode + ')';

      if (decision === 'Approved') {
        if (targetProp.kind === 'SKU_PRICE') {
          const prod = draft.products.find(function (p) { return p.id === targetProp.productId || p.sku === targetProp.sku; });
          const oldP = BOP.calculations.round2(Number(prod.sellingPrice || 0));
          prod.sellingPrice = targetProp.newPrice;
          draft.priceHistory.unshift({
            id: nextDraftRef(draft, 'PH-2026', 'PH-2026', 4),
            kind: 'SKU_PRICE',
            productId: prod.id,
            sku: prod.sku,
            productName: prod.name,
            oldPrice: oldP,
            newPrice: targetProp.newPrice,
            reason: targetProp.reason,
            changedAt: now,
            changedBy: targetProp.proposedByName + ' (' + targetProp.proposedByRole + ')',
            approverBy: actor.name + ' (' + actor.roleCode + ')'
          });
          addActivity(draft, {
            type: 'Pricing',
            reference: prod.sku,
            date: now,
            locationId: 'HEAD_OFFICE',
            locationName: 'Head Office',
            status: 'Published',
            summary: 'Approved & published ' + prod.sku + ' price: ' + BOP.calculations.formatCurrency(oldP) + ' → ' + BOP.calculations.formatCurrency(targetProp.newPrice)
          });
        } else if (targetProp.kind === 'DISCOUNT_POLICY') {
          const prevLimit = getDiscountPolicy().normalDiscountLimitPct;
          draft.pricingPolicy = {
            normalDiscountLimitPct: targetProp.newLimitPct,
            beyondLimitRule: targetProp.beyondLimitRule,
            demoLabel: 'Demo Threshold — CJ-25 / CJ-41 Open (not closed production law)',
            updatedAt: now,
            updatedBy: actor.name + ' (' + actor.roleCode + ')'
          };
          if (!draft.config) draft.config = {};
          draft.config.maxDiscountPct = targetProp.newLimitPct;
          draft.priceHistory.unshift({
            id: nextDraftRef(draft, 'PH-2026', 'PH-2026', 4),
            kind: 'DISCOUNT_POLICY',
            sku: 'DISCOUNT-POLICY',
            productName: 'Demo Discount Limit (%)',
            oldPrice: prevLimit,
            newPrice: targetProp.newLimitPct,
            reason: targetProp.beyondLimitRule,
            changedAt: now,
            changedBy: targetProp.proposedByName + ' (' + targetProp.proposedByRole + ')',
            approverBy: actor.name + ' (' + actor.roleCode + ')'
          });
        }
      }
      updated = targetProp;
    });

    return ok(updated);
  }

  // =========================================================================
  // CM-12 — OPERATIONAL FINANCE
  // =========================================================================

  function assertFinancePermission(actorRoleId, action) {
    if (!actorRoleId) return ok(true);
    if (actorRoleId === 'BR-05') {
      return fail('Inventory Executive (BR-05) has no access to CM-12 Operational Finance (CJ-C3).');
    }
    if (actorRoleId === 'BR-09') {
      if (action === 'VIEW') return ok(true);
      return fail('Auditor (BR-09) has View-only access in CM-12 Operational Finance (CJ-C3).');
    }
    if (actorRoleId === 'BR-06') {
      if (action === 'VIEW' || action === 'VIEW_PAYABLES') return ok(true);
      return fail('Procurement (BR-06) cannot execute CM-12 financial payments or expenses (SoD-04 / CJ-C3).');
    }
    if (actorRoleId === 'BR-07') {
      if (action === 'VIEW' || action === 'VIEW_OWN_TENDERS') return ok(true);
      return fail('Sales Executive (BR-07) cannot execute standalone CM-12 FinOps transactions (CJ-C3).');
    }
    if (actorRoleId === 'BR-04') {
      if (action === 'VIEW' || action === 'EXPENSE_CREATE' || action === 'REFUND_APPROVE') return ok(true);
      return fail('Store Manager (BR-04) is limited to View, Store Expense, and Refund Approval in CM-12 (CJ-C3).');
    }
    if (['BR-08', 'BR-03', 'BR-01', 'BR-02'].indexOf(actorRoleId) !== -1) {
      if (actorRoleId === 'BR-02' && action !== 'VIEW') {
        return fail('Org Admin (BR-02) is View/Config only in CM-12, not day-to-day FinOps execution (CJ-C3).');
      }
      return ok(true);
    }
    return fail('Role ' + actorRoleId + ' is not recognised for CM-12 Operational Finance.');
  }

  /**
   * CM-12 (OF-012a): Compute supplier payable contribution for a Completed GRN.
   * Uses per-unit receipt cost * (Accepted + Damaged + Hold qty), NEVER extended line total * qty.
   */
  function computeGrnPayableAmount(grn) {
    if (!grn || !Array.isArray(grn.items)) return 0;
    let total = 0;
    for (let i = 0; i < grn.items.length; i++) {
      const line = grn.items[i];
      const hasSplit = line.qtyAccepted !== undefined || line.qtyDamaged !== undefined || line.qtyHeld !== undefined;
      const qty = hasSplit
        ? (Number(line.qtyAccepted || 0) + Number(line.qtyDamaged || 0) + Number(line.qtyHeld || 0))
        : Number(line.qty || 0);
      const perUnitCost = Number(line.unitCost !== undefined ? line.unitCost : (line.landedUnitCost || 0));
      total = BOP.calculations.round2(total + BOP.calculations.round2(perUnitCost * qty));
    }
    return total;
  }

  /**
   * CM-12 (§11.5, OF-012a, OFV-012a): Explicitly recognise Supplier Payable Obligation from a Completed GRN.
   */
  function recogniseSupplierPayableFromGrn(grnIdOrNumber, options) {
    const opts = options || {};
    const state = BOP.getState();
    const grn = (state.grns || []).find(function (g) {
      return g.id === grnIdOrNumber || g.grnNumber === grnIdOrNumber;
    });
    if (!grn) return fail('Completed GRN not found: ' + grnIdOrNumber + ' (OFV-012a).');
    if (grn.status !== 'Completed') {
      return fail('Only Completed GRNs may contribute supplier payable obligations (OFV-012a).');
    }
    if (!grn.supplierId) {
      return fail('GRN missing supplier identity (OFV-012a).');
    }
    const existing = (state.supplierPayables || []).find(function (sp) {
      return sp.grnId === grn.id || sp.grnNumber === grn.grnNumber;
    });
    if (existing) {
      return fail('Payable obligation already recognised for ' + grn.grnNumber + ' — idempotent reject (OF-012a / OFV-012a).');
    }
    const amount = computeGrnPayableAmount(grn);
    if (amount <= 0) {
      return fail('Derived per-unit GRN payable amount must be greater than 0 (OFV-012a).');
    }

    let created = null;
    BOP.updateState(function (draft) {
      draft.supplierPayables = draft.supplierPayables || [];
      const spNo = nextDraftRef(draft, 'SPAY-2026', 'SPAY-2026', 4);
      created = {
        id: spNo,
        payableNumber: spNo,
        date: grn.date || todayISO(),
        supplierId: grn.supplierId,
        supplierName: grn.supplierName,
        grnId: grn.id,
        grnNumber: grn.grnNumber,
        amount: amount,
        status: 'Posted',
        sourceModule: 'CM-05',
        perUnitBasisConfirmed: true,
        recordedBy: opts.actorName || 'FinOps (CM-12)',
        createdAt: new Date().toISOString()
      };
      draft.supplierPayables.unshift(created);
    });
    return ok(created);
  }

  /**
   * CM-12 (§11.4, OF-023d, OFV-009d): Transition an existing Posted Unpaid expense to Paid once.
   */
  function markExpensePaid(expenseIdOrNumber, input) {
    const opts = input || {};
    if (opts.actorRoleId) {
      const perm = assertFinancePermission(opts.actorRoleId, 'EXPENSE_MARK_PAID');
      if (!perm.ok) return perm;
    }
    const state = BOP.getState();
    const target = (state.expenses || []).find(function (e) {
      return e.id === expenseIdOrNumber || e.expenseNumber === expenseIdOrNumber;
    });
    if (!target) return fail('Expense not found: ' + expenseIdOrNumber + ' (OFV-009d).');
    if (target.status && target.status !== 'Posted') {
      return fail('Only Posted expenses can transition Unpaid -> Paid (OFV-009d).');
    }
    if (target.paymentStatus === 'Paid' || (!target.paymentStatus && target.mode)) {
      return fail('Expense ' + target.expenseNumber + ' is already Paid — duplicate cash-out rejected (OF-023d / OFV-009d).');
    }
    if (!opts.mode || !opts.paymentDate) {
      return fail('Marking expense Paid requires payment mode and payment date (OF-023d / OFV-009a).');
    }
    const modeCheck = validateFinancePaymentMode(opts.mode, state);
    if (!modeCheck.ok) return modeCheck;
    const masterCheck = resolveSettlementBankCashAccount(
      modeCheck.data,
      opts.bankCashAccountId || null,
      state,
      { strictMasterRequired: Boolean(opts.strictMasterRequired) }
    );
    if (!masterCheck.ok) return masterCheck;
    const master = masterCheck.data;

    const actorLabel = opts.actorName || opts.recordedBy || 'Nandini Sen (BR-08)';
    let updated = null;
    BOP.updateState(function (draft) {
      const exp = draft.expenses.find(function (e) { return e.id === target.id; });
      if (!exp || exp.paymentStatus === 'Paid') {
        throw new Error('Expense already Paid (OFV-009d).');
      }
      exp.paymentStatus = 'Paid';
      exp.mode = modeCheck.data;
      exp.bankCashAccountId = master.id;
      exp.bankCashAccountName = master.name;
      exp.paymentDate = opts.paymentDate;
      exp.paidBy = actorLabel;
      exp.paidAt = new Date().toISOString();
      exp.auditHistory = exp.auditHistory || [];
      exp.auditHistory.push({
        action: 'UNPAID_TO_PAID',
        fromStatus: 'Unpaid',
        toStatus: 'Paid',
        mode: modeCheck.data,
        paymentDate: opts.paymentDate,
        actor: actorLabel,
        at: exp.paidAt
      });

      addActivity(draft, {
        type: 'Expense',
        reference: exp.expenseNumber,
        date: opts.paymentDate,
        locationId: exp.locationId,
        locationName: exp.locationName,
        status: 'Paid',
        summary: 'Marked expense ' + exp.expenseNumber + ' Paid (' + BOP.calculations.formatCurrency(exp.amount) + ' via ' + modeCheck.data + ')'
      });
      updated = exp;
    });
    if (updated) {
      emitIasEvent({
        sourceModule: 'CM-12',
        sourceDocumentId: updated.id,
        eventType: 'EXP-PAID',
        accountingDate: updated.paymentDate || todayISO(),
        storeOrHo: updated.locationId,
        payload: {
          wasPaidAtCreate: false,
          amount: updated.amount,
          mode: updated.mode,
          bankCashAccountId: updated.bankCashAccountId || null,
          bankCashAccountName: updated.bankCashAccountName || null
        }
      }, { actorUserId: opts.actorUserId, actorRoleId: opts.actorRoleId });
    }
    return ok(updated);
  }

  /**
   * Demo GRN settlement: payments count against a GRN when they name that GRN.
   * Seed history still counts when the stored reference is the GRN number.
   */
  function paymentAppliesToGrn(payment, payable) {
    if (!payment || !payable) return false;
    if (payment.type !== 'Supplier Payment' || payment.status === 'Cancelled') return false;
    if (payment.partyId !== payable.supplierId) return false;
    if (payment.allocatedGrnNumber) {
      return payment.allocatedGrnNumber === payable.grnNumber;
    }
    return String(payment.referenceNumber || '').trim() === String(payable.grnNumber || '').trim();
  }

  function getGrnPayableSettlement(payable, stateOverride) {
    const state = stateOverride || BOP.getState();
    const originalAmount = BOP.calculations.round2(payable.amount || 0);
    const previouslyPaid = BOP.calculations.round2((state.payments || [])
      .filter(function (p) { return paymentAppliesToGrn(p, payable); })
      .reduce(function (sum, p) { return sum + Number(p.amount || 0); }, 0));
    const outstanding = BOP.calculations.round2(Math.max(0, originalAmount - previouslyPaid));
    let paymentStatus = 'Unpaid';
    if (outstanding <= 0) paymentStatus = 'Paid';
    else if (previouslyPaid > 0) paymentStatus = 'Partially Paid';
    return {
      payableId: payable.id,
      payableNumber: payable.payableNumber,
      grnId: payable.grnId,
      grnNumber: payable.grnNumber,
      grnDate: payable.date,
      supplierId: payable.supplierId,
      supplierName: payable.supplierName,
      originalAmount: originalAmount,
      previouslyPaid: previouslyPaid,
      outstanding: outstanding,
      paymentStatus: paymentStatus
    };
  }

  function getSupplierGrnPayables(supplierId) {
    const state = BOP.getState();
    return (state.supplierPayables || [])
      .filter(function (sp) {
        return sp.status !== 'Cancelled' && (!supplierId || sp.supplierId === supplierId);
      })
      .map(function (sp) { return getGrnPayableSettlement(sp, state); });
  }

  function findPayableForSupplierPayment(state, supplierId, input) {
    const requested = String((input && (input.grnNumber || input.grnId)) || '').trim();
    const ref = String((input && input.referenceNumber) || '').trim();
    const list = state.supplierPayables || [];
    if (requested) {
      const found = list.find(function (sp) {
        return sp.status !== 'Cancelled' && (sp.grnNumber === requested || sp.grnId === requested || sp.id === requested);
      });
      return { requested: true, payable: found || null };
    }
    if (!ref) return { requested: false, payable: null };
    const matched = list.find(function (sp) {
      return sp.status !== 'Cancelled' && sp.supplierId === supplierId && sp.grnNumber === ref;
    });
    return { requested: false, payable: matched || null };
  }

  /**
   * CM-12 (§11.3, OF-013): Record a Supplier Payment reducing supplier payable.
   */
  function recordSupplierPayment(input) {
    if (!input) return fail('Supplier payment input is required.');
    if (input.actorRoleId) {
      const perm = assertFinancePermission(input.actorRoleId, 'SUPPLIER_PAYMENT');
      if (!perm.ok) return perm;
    }
    if (!input.supplierId) return fail('Supplier identity (CM-03) is required (OFV-008).');
    const amount = BOP.calculations.round2(input.amount || 0);
    if (amount <= 0) return fail('Supplier payment amount must be greater than 0 (OFV-002).');

    const state = BOP.getState();
    const supplier = (state.suppliers || []).find(function (s) { return s.id === input.supplierId; });
    if (!supplier) return fail('Supplier not found: ' + input.supplierId + ' (OFV-008).');
    if (supplier.status === 'Inactive') return fail('Cannot record new payment for Inactive supplier.');

    const grnTarget = findPayableForSupplierPayment(state, supplier.id, input);
    if (grnTarget.requested && !grnTarget.payable) {
      return fail('Selected GRN payable was not found.');
    }
    if (grnTarget.payable && grnTarget.payable.supplierId !== supplier.id) {
      return fail('Selected GRN does not belong to the selected supplier.');
    }
    if (grnTarget.payable) {
      const settlement = getGrnPayableSettlement(grnTarget.payable, state);
      if (settlement.outstanding <= 0) {
        return fail('GRN ' + grnTarget.payable.grnNumber + ' is already Paid and cannot receive another payment.');
      }
      if (amount > settlement.outstanding) {
        return fail('Payment cannot exceed GRN ' + grnTarget.payable.grnNumber + ' outstanding of ' + settlement.outstanding + '.');
      }
    }

    const modeCheck = validateFinancePaymentMode(input.mode, state);
    if (!modeCheck.ok) return modeCheck;
    const masterCheck = resolveSettlementBankCashAccount(
      modeCheck.data,
      input.bankCashAccountId || null,
      state,
      { strictMasterRequired: Boolean(input.strictMasterRequired) }
    );
    if (!masterCheck.ok) return masterCheck;
    const supMaster = masterCheck.data;

    const thresh = Number((state.config && state.config.supplierPaymentApprovalThreshold) || 25000);
    if (amount > thresh && input.requireThresholdApproval) {
      if (!input.approverUserId || (input.actorUserId && input.approverUserId === input.actorUserId)) {
        return fail('Above-threshold supplier payment requires independent approval (SoD-04).');
      }
    }

    let created = null;
    BOP.updateState(function (draft) {
      const payNo = nextDraftRef(draft, 'PAY-2026', 'PAY-2026', 4);
      const locId = input.locationId || 'HEAD_OFFICE';
      created = {
        id: payNo,
        paymentNumber: payNo,
        date: input.date || todayISO(),
        type: 'Supplier Payment',
        direction: 'Outflow',
        partyId: supplier.id,
        partyName: supplier.name,
        referenceNumber: input.referenceNumber || (grnTarget.payable ? grnTarget.payable.grnNumber : ''),
        allocatedGrnNumber: grnTarget.payable ? grnTarget.payable.grnNumber : '',
        allocatedPayableId: grnTarget.payable ? grnTarget.payable.id : '',
        locationId: locId,
        mode: modeCheck.data,
        bankCashAccountId: supMaster.id,
        bankCashAccountName: supMaster.name,
        amount: amount,
        status: 'Posted',
        sourceModule: 'CM-12',
        approverUserId: input.approverUserId || null,
        recordedBy: input.actorName || input.recordedBy || 'Nandini Sen (BR-08)'
      };
      draft.payments.unshift(created);

      addActivity(draft, {
        type: 'Payment',
        reference: payNo,
        date: created.date,
        locationId: locId,
        locationName: getLocationName(draft, locId),
        status: 'Outflow',
        summary: 'Supplier Payment to ' + supplier.name + ' (' + BOP.calculations.formatCurrency(amount) + ' via ' + modeCheck.data + ')'
      });
    });

    if (created) {
      emitIasEvent({
        sourceModule: 'CM-12',
        sourceDocumentId: created.id,
        eventType: 'SUP-PAY',
        accountingDate: created.date,
        storeOrHo: created.locationId,
        payload: {
          supplierId: created.partyId,
          amount: created.amount,
          mode: created.mode,
          bankCashAccountId: created.bankCashAccountId || null,
          bankCashAccountName: created.bankCashAccountName || null
        }
      }, { actorUserId: input.actorUserId, actorRoleId: input.actorRoleId });
    }

    return ok(created);
  }

  /**
   * CM-12 (§11.1): Record a standalone Customer Payment Receipt against outstanding balance.
   */
  function recordCustomerReceipt(input) {
    if (!input) return fail('Customer receipt input is required.');
    if (input.actorRoleId) {
      const perm = assertFinancePermission(input.actorRoleId, 'CUSTOMER_RECEIPT');
      if (!perm.ok) return perm;
    }
    const amount = BOP.calculations.round2(input.amount || 0);
    if (amount <= 0) return fail('Receipt amount must be greater than 0 (OFV-002).');

    const state = BOP.getState();
    const customer = input.customerId
      ? (state.customers || []).find(function (c) { return c.id === input.customerId; })
      : null;
    if (!customer && !input.referenceNumber) {
      return fail('Customer ID or invoice reference is required for Customer Receipt (OFV-001).');
    }
    const modeCheck = validateFinancePaymentMode(input.mode, state);
    if (!modeCheck.ok) return modeCheck;
    const masterCheck = resolveSettlementBankCashAccount(
      modeCheck.data,
      input.bankCashAccountId || null,
      state,
      { strictMasterRequired: Boolean(input.strictMasterRequired) }
    );
    if (!masterCheck.ok) return masterCheck;
    const rcptMaster = masterCheck.data;

    let created = null;
    BOP.updateState(function (draft) {
      const payNo = nextDraftRef(draft, 'PAY-2026', 'PAY-2026', 4);
      const locId = input.locationId || (draft.session && draft.session.activeLocationId) || 'LOC-ST-01';
      created = {
        id: payNo,
        paymentNumber: payNo,
        date: input.date || todayISO(),
        type: 'Customer Receipt',
        direction: 'Inflow',
        partyId: customer ? customer.id : null,
        partyName: customer ? customer.name : (input.partyName || 'Walk-in Customer'),
        referenceNumber: input.referenceNumber || '',
        locationId: locId,
        mode: modeCheck.data,
        bankCashAccountId: rcptMaster.id,
        bankCashAccountName: rcptMaster.name,
        amount: amount,
        status: 'Posted',
        sourceModule: 'CM-12',
        recordedBy: input.actorName || input.recordedBy || 'Nandini Sen (BR-08)'
      };
      draft.payments.unshift(created);

      if (input.referenceNumber) {
        const sale = (draft.sales || []).find(function (s) { return s.invoiceNumber === input.referenceNumber; });
        if (sale) {
          sale.amountPaid = BOP.calculations.round2(Number(sale.amountPaid || 0) + amount);
          sale.balanceDue = BOP.calculations.round2(Math.max(0, Number(sale.grandTotal || 0) - sale.amountPaid));
        }
      }

      addActivity(draft, {
        type: 'Payment',
        reference: payNo,
        date: created.date,
        locationId: locId,
        locationName: getLocationName(draft, locId),
        status: 'Inflow',
        summary: 'Customer Receipt from ' + created.partyName + ' (' + BOP.calculations.formatCurrency(amount) + ' via ' + modeCheck.data + ')'
      });
    });

    if (created) {
      emitIasEvent({
        sourceModule: 'CM-12',
        sourceDocumentId: created.id,
        eventType: 'RCPT',
        accountingDate: created.date,
        storeOrHo: created.locationId,
        payload: {
          customerId: created.partyId,
          amount: created.amount,
          mode: created.mode,
          bankCashAccountId: created.bankCashAccountId || null,
          bankCashAccountName: created.bankCashAccountName || null,
          embeddedInSaleId: input.embeddedInSaleId || null
        }
      }, { actorUserId: input.actorUserId, actorRoleId: input.actorRoleId });
    }

    return ok(created);
  }

  /**
   * CM-12 (OF-022 / OFV-011): Block silent overwrite of any Posted finance record.
   */
  function blockSilentFinanceEdit(recordType, id, actorRoleId) {
    return fail('Silent overwrite of Posted ' + (recordType || 'finance record') + ' (' + (id || 'N/A') + ') is blocked (OF-022 / OFV-011). Governed Z* correction procedure is Scope B.');
  }

  /**
   * CM-12 (OF-016 / OFV-010): Block inventory cost / valuation edits from CM-12 surfaces.
   */
  function blockInventoryCostEditFromCm12() {
    return fail('Inventory cost basis and valuation are owned by CM-07 and are read-only in CM-12 (OF-016 / OFV-010).');
  }

  function getCustomerReceivables() {
    const state = BOP.getState();
    const list = [];
    (state.customers || []).forEach(function (c) {
      const bal = getCustomerBalanceState(c.id);
      if (bal.available && bal.balance > 0) {
        list.push({
          customerId: c.id,
          customerName: c.name,
          phone: c.phone || '',
          status: c.status,
          outstanding: bal.balance
        });
      }
    });
    // Also check provisional walk-in invoices with balanceDue > 0 (OF-027)
    (state.sales || []).forEach(function (s) {
      if (s.status === 'Completed' && !s.customerId && Number(s.balanceDue || 0) > 0) {
        list.push({
          customerId: null,
          customerName: 'Walk-in (' + s.invoiceNumber + ')',
          phone: '-',
          status: 'Provisional',
          invoiceNumber: s.invoiceNumber,
          outstanding: BOP.calculations.round2(s.balanceDue)
        });
      }
    });
    return list;
  }

  function getSupplierPayables() {
    const state = BOP.getState();
    return (state.suppliers || []).map(function (s) {
      const bal = getSupplierBalanceState(s.id);
      return {
        supplierId: s.id,
        supplierName: s.name,
        status: s.status,
        outstanding: bal.available ? bal.balance : null,
        label: bal.label
      };
    });
  }

  function getRefundRegister() {
    const state = BOP.getState();
    return (state.payments || []).filter(function (p) {
      return p.type === 'Sales Refund';
    });
  }

  function getFinanceOverview(filters) {
    const state = BOP.getState();
    const cashFlow = BOP.calculations.calculateOpsCashFlow(state, filters);
    const expSummary = BOP.calculations.calculateExpensesSummary(state, filters);
    const receivables = getCustomerReceivables();
    const payables = getSupplierPayables();
    const totalReceivable = BOP.calculations.round2(receivables.reduce(function (sum, r) { return sum + Number(r.outstanding || 0); }, 0));
    const totalPayable = BOP.calculations.round2(payables.reduce(function (sum, p) { return sum + Math.max(0, Number(p.outstanding || 0)); }, 0));
    return {
      cashFlow: cashFlow,
      expensesSummary: expSummary,
      totalCustomerReceivable: totalReceivable,
      totalSupplierPayable: totalPayable,
      receivableCount: receivables.length,
      payableCount: payables.filter(function (p) { return (p.outstanding || 0) > 0; }).length
    };
  }

  // =========================================================================
  // CM-13 — STORE PERFORMANCE & P&L
  // =========================================================================

  function assertPerformancePermission(actorRoleId, surface, options) {
    if (!actorRoleId) return ok(true);
    const opts = options || {};
    const s = surface || 'MULTI_STORE_OVERVIEW';

    if (['BR-01', 'BR-03', 'BR-08', 'BR-09'].indexOf(actorRoleId) !== -1) {
      return ok(true);
    }
    if (actorRoleId === 'BR-02') {
      if (s === 'EXPORT') {
        return fail('Org Admin (BR-02) is View-only on CM-13 (not default Export).');
      }
      return ok(true);
    }
    if (actorRoleId === 'BR-04') {
      if (s === 'CONSOLIDATED_PNL') {
        return fail('Store Manager (BR-04) is scoped to assigned store(s) and cannot view Consolidated P&L (PL-027 / PLV-002).');
      }
      if (opts.locationId && opts.assignedStoreId && opts.locationId !== opts.assignedStoreId) {
        return fail('Store Manager (BR-04) cannot view P&L for unassigned store ' + opts.locationId + ' (PL-027 / PLV-002).');
      }
      return ok(true);
    }
    if (actorRoleId === 'BR-05') {
      if (s === 'STORE_INVENTORY') return ok(true);
      return fail('Inventory Executive (BR-05) is limited to Store-wise Inventory context only in CM-13 (§10.1).');
    }
    if (actorRoleId === 'BR-06') {
      if (s === 'MULTI_STORE_OVERVIEW') return ok(true);
      return fail('Procurement (BR-06) is limited to Multi-Store Overview headline sales only in CM-13 (§10.1).');
    }
    if (actorRoleId === 'BR-07') {
      if (s === 'STORE_SALES' || s === 'TX_HISTORY') return ok(true);
      return fail('Sales Executive (BR-07) is limited to Store-wise Sales & Sales Drill for assigned store only in CM-13 (§10.1).');
    }
    return fail('Role ' + actorRoleId + ' is not recognised for CM-13.');
  }

  function validatePerformancePeriod(options) {
    const opts = options || {};
    if (opts.requirePeriod && (!opts.fromDate || !opts.toDate)) {
      return fail('Reporting period (fromDate and toDate) is required for CM-13 P&L (PLV-001).');
    }
    if (opts.fromDate && opts.toDate && String(opts.fromDate) > String(opts.toDate)) {
      return fail('Period fromDate cannot be after toDate (PLV-001).');
    }
    return ok(true);
  }

  /**
   * CM-13 (§11.1): Assemble Store-wise P&L for one retail store.
   */
  function assembleStorePnL(locationId, options) {
    const opts = options || {};
    const periodCheck = validatePerformancePeriod(opts);
    if (!periodCheck.ok) return periodCheck;
    if (!locationId) return fail('Store identity (CM-01) is required for Store-wise P&L (PLV-002).');
    if (opts.allocateHoExpenses && !opts.explicitAllocationBasis) {
      return fail('Silent Head-Office expense allocation without an explicit confirmed basis is rejected while CJ-32 is Open (PL-009 / PLV-006).');
    }

    const perm = assertPerformancePermission(opts.actorRoleId, 'STORE_PNL', {
      locationId: locationId,
      assignedStoreId: opts.assignedStoreId
    });
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const loc = (state.locations || []).find(function (l) { return l.id === locationId; });
    if (!loc) return fail('Location not found: ' + locationId + ' (PLV-002).');
    if (loc.type !== 'Store') {
      return fail('Warehouse/HO location "' + loc.name + '" is not a retail Store P&L peer (PL-032 / PLV-002).');
    }

    const pnl = BOP.calculations.calculateStoreProfitability(state, locationId, {
      fromDate: opts.fromDate,
      toDate: opts.toDate,
      allocateHoExpenses: false
    });
    pnl.costingMethodLabel = ((state.config && state.config.costingMethod) || 'FIFO') + ' Assumed (CJ-31)';
    pnl.atvLabel = 'Provisional: Net Sales ÷ Invoice Count (PL-018)';
    pnl.hoAllocationNote = 'HO expenses not allocated (CJ-32 Open)';
    return ok(pnl);
  }

  /**
   * CM-13 (§11.2): Assemble Consolidated P&L across retail stores + separate HO expenses.
   */
  function assembleConsolidatedPnL(options) {
    const opts = options || {};
    const periodCheck = validatePerformancePeriod(opts);
    if (!periodCheck.ok) return periodCheck;
    if (opts.allocateHoExpenses && !opts.explicitAllocationBasis) {
      return fail('Silent Head-Office expense allocation is rejected while CJ-32 is Open (PLV-006).');
    }

    const perm = assertPerformancePermission(opts.actorRoleId, 'CONSOLIDATED_PNL');
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const cons = BOP.calculations.calculateConsolidatedProfitability(state, {
      fromDate: opts.fromDate,
      toDate: opts.toDate
    });
    cons.costingMethodLabel = ((state.config && state.config.costingMethod) || 'FIFO') + ' Assumed (CJ-31)';
    cons.hoAllocationNote = 'Head-Office expenses shown separately (CJ-32 Open — no silent allocation)';
    return ok(cons);
  }

  /**
   * CM-13 (§11.3): Assemble Store Comparison / Multi-Store Overview.
   */
  function assembleStoreComparison(options) {
    const opts = options || {};
    const periodCheck = validatePerformancePeriod(opts);
    if (!periodCheck.ok) return periodCheck;
    const perm = assertPerformancePermission(opts.actorRoleId, opts.surface || 'COMPARISON');
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const cons = BOP.calculations.calculateConsolidatedProfitability(state, {
      fromDate: opts.fromDate,
      toDate: opts.toDate
    });
    return ok(cons.stores);
  }

  /**
   * CM-13 (PL-019 / PL-031): Store-wise Inventory performance context (cost basis as-of snapshot).
   */
  function getStoreInventoryContext(options) {
    const opts = options || {};
    const perm = assertPerformancePermission(opts.actorRoleId, 'STORE_INVENTORY');
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const locs = (state.locations || []).filter(function (l) {
      return l.type === 'Store' || l.type === 'Warehouse';
    });
    const rows = locs.map(function (l) {
      const stock = BOP.calculations.getStockSummary(state, { locationId: l.id });
      const val = BOP.calculations.calculateInventoryValuation(state, { locationId: l.id });
      return {
        locationId: l.id,
        locationName: l.name,
        locationType: l.type,
        availableQty: stock.available,
        reservedQty: stock.reserved,
        inTransitQty: stock.inTransit,
        damagedQty: stock.damaged,
        holdQty: stock.hold,
        totalOnHand: stock.totalOnHand,
        inventoryValueCostBasis: val.totalValue,
        snapshotLabel: opts.toDate ? ('As of ' + opts.toDate + ' (Cost Basis — FIFO Assumed)') : 'Current As-Of Snapshot (Cost Basis — FIFO Assumed)'
      };
    });
    return ok(rows);
  }

  /**
   * CM-13 (WF-CM13-05): Read-only Store Transaction History drill (sales, returns, expenses).
   */
  function getStoreTransactionHistory(locationId, options) {
    const opts = options || {};
    const perm = assertPerformancePermission(opts.actorRoleId, 'TX_HISTORY', {
      locationId: locationId,
      assignedStoreId: opts.assignedStoreId
    });
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const fromDate = opts.fromDate;
    const toDate = opts.toDate;
    function inRange(d) {
      if (!d) return true;
      if (fromDate && d < fromDate) return false;
      if (toDate && d > toDate) return false;
      return true;
    }

    const items = [];
    (state.sales || []).forEach(function (s) {
      const dt = s.completedAt ? String(s.completedAt).slice(0, 10) : s.date;
      if (s.status === 'Completed' && (!locationId || s.locationId === locationId) && inRange(dt)) {
        items.push({
          date: dt,
          sourceModule: 'CM-10',
          type: 'Completed Sale',
          reference: s.invoiceNumber,
          locationName: s.locationName || s.locationId,
          netSalesImpact: BOP.calculations.round2(Number(s.grossSales || 0) - Number(s.discountAmount || 0)),
          cogsImpact: Number(s.cogsTotal || 0),
          expenseImpact: 0,
          href: 'sales_history.html'
        });
      }
    });
    (state.salesReturns || []).forEach(function (r) {
      const dt = r.completedAt ? String(r.completedAt).slice(0, 10) : r.date;
      if ((!r.status || r.status === 'Completed') && (!locationId || r.locationId === locationId) && inRange(dt)) {
        let revCogs = 0;
        if (r.restockStatus === 'Available') {
          (r.items || []).forEach(function (it) {
            revCogs = BOP.calculations.round2(revCogs + Number(it.qty || 0) * Number(it.unitCost || 0));
          });
        }
        items.push({
          date: dt,
          sourceModule: 'CM-10 / CM-07',
          type: 'Sales Return (' + (r.restockStatus || 'Hold') + ')',
          reference: r.returnNumber,
          locationName: r.locationName || r.locationId,
          netSalesImpact: -BOP.calculations.round2(r.netReturnAmount || 0),
          cogsImpact: -revCogs,
          expenseImpact: 0,
          href: 'returns.html'
        });
      }
    });
    if (opts.actorRoleId !== 'BR-07') {
      (state.expenses || []).forEach(function (e) {
        if (e.status !== 'Cancelled' && e.status !== 'Draft' && (!locationId || e.locationId === locationId) && inRange(e.date)) {
          items.push({
            date: e.date,
            sourceModule: 'CM-12',
            type: 'Expense (' + (e.category || 'Other') + ')',
            reference: e.expenseNumber,
            locationName: e.locationName || e.scope,
            netSalesImpact: 0,
            cogsImpact: 0,
            expenseImpact: Number(e.amount || 0),
            href: 'payments.html?tab=expenses'
          });
        }
      });
    }

    items.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    return ok(items);
  }

  function exportPerformanceReport(options) {
    const opts = options || {};
    const perm = assertPerformancePermission(opts.actorRoleId, 'EXPORT');
    if (!perm.ok) return perm;
    const consRes = assembleConsolidatedPnL(opts);
    if (!consRes.ok) return consRes;
    return ok({
      exportedAt: new Date().toISOString(),
      exportedBy: opts.actorRoleId || 'BR-01',
      consolidated: consRes.data
    });
  }

  function blockCm13SourceMutation() {
    return fail('CM-13 is a read-only performance & P&L model and cannot create, edit, or post source sales, stock, expenses, or payments (PL-022 / PLV-007).');
  }

  // =========================================================================
  // CM-14 — REPORTING & INSIGHTS
  // =========================================================================

  function assertReportingPermission(actorRoleId, surface, options) {
    if (!actorRoleId) return ok(true);
    const opts = options || {};
    const s = surface || 'ORG_DASHBOARD';

    if (['BR-01', 'BR-03', 'BR-08', 'BR-09'].indexOf(actorRoleId) !== -1) {
      if (s === 'PUBLISH_DASHBOARD' && actorRoleId !== 'BR-01') {
        return fail('Only Organisation Owner (BR-01) may publish organisation dashboards (CJ-C3).');
      }
      if (s === 'MAINTAIN_DEFS') {
        return fail('Only Org Admin (BR-02) maintains report/dashboard definitions (CJ-C3).');
      }
      return ok(true);
    }
    if (actorRoleId === 'BR-02') {
      if (s === 'EXPORT') {
        return fail('Org Admin (BR-02) does not hold default Export (P) on CM-14 (CJ-C3).');
      }
      if (s === 'PUBLISH_DASHBOARD') {
        return fail('Only Organisation Owner (BR-01) may publish organisation dashboards (CJ-C3).');
      }
      return ok(true);
    }
    if (actorRoleId === 'BR-04') {
      if (s === 'ORG_DASHBOARD' || s === 'PUBLISH_DASHBOARD' || s === 'MAINTAIN_DEFS') {
        return fail('Store Manager (BR-04) is scoped to assigned store(s) and cannot access Organisation Dashboard (RI-015 / RIV-002).');
      }
      if (opts.locationId && opts.assignedStoreId && opts.locationId !== opts.assignedStoreId) {
        return fail('Store Manager (BR-04) cannot access store ' + opts.locationId + ' outside assigned scope (RIV-002).');
      }
      return ok(true);
    }
    if (actorRoleId === 'BR-05') {
      if (['INVENTORY', 'MOVEMENT', 'STORE_DASHBOARD', 'EXPORT'].indexOf(s) !== -1) {
        if (s === 'EXPORT' && opts.reportType && ['INVENTORY', 'MOVEMENT'].indexOf(opts.reportType) === -1) {
          return fail('Inventory Executive (BR-05) export is limited to Inventory/Movement reports (RIV-006).');
        }
        return ok(true);
      }
      return fail('Inventory Executive (BR-05) is limited to Inventory and Stock Movement reports in CM-14 (§10.1).');
    }
    if (actorRoleId === 'BR-06') {
      if (['PURCHASE', 'EXPORT'].indexOf(s) !== -1) {
        if (s === 'EXPORT' && opts.reportType && opts.reportType !== 'PURCHASE') {
          return fail('Procurement (BR-06) export is limited to Purchase reports (RIV-006).');
        }
        return ok(true);
      }
      return fail('Procurement (BR-06) is limited to Purchase / pending PO-GRN reports in CM-14 (§10.1).');
    }
    if (actorRoleId === 'BR-07') {
      if (['SALES', 'PRODUCT', 'CATEGORY', 'STORE_DASHBOARD'].indexOf(s) !== -1) {
        if (opts.locationId && opts.assignedStoreId && opts.locationId !== opts.assignedStoreId) {
          return fail('Sales Executive (BR-07) is scoped to assigned store only (RI-015).');
        }
        return ok(true);
      }
      if (s === 'EXPORT') {
        return fail('Sales Executive (BR-07) does not have Export (P) permission on CM-14 (§10.1 / RIV-006).');
      }
      return fail('Sales Executive (BR-07) is limited to Store Sales / Product / Category views in CM-14 (§10.1).');
    }
    return fail('Role ' + actorRoleId + ' is not recognised for CM-14.');
  }

  function inReportDateRange(dateStr, fromDate, toDate) {
    if (!dateStr) return false;
    const d = String(dateStr).slice(0, 10);
    if (fromDate && d < String(fromDate).slice(0, 10)) return false;
    if (toDate && d > String(toDate).slice(0, 10)) return false;
    return true;
  }

  /**
   * CM-14 (§11.1): Assemble Organisation Dashboard from shared data + CM-13 profitability.
   */
  function assembleOrganisationDashboard(options) {
    const opts = options || {};
    const perm = assertReportingPermission(opts.actorRoleId, 'ORG_DASHBOARD');
    if (!perm.ok) return perm;

    const consRes = assembleConsolidatedPnL({
      fromDate: opts.fromDate,
      toDate: opts.toDate,
      actorRoleId: opts.actorRoleId
    });
    if (!consRes.ok) return consRes;

    const state = BOP.getState();
    const activeStores = (state.locations || []).filter(function (l) { return l.type === 'Store' && l.status === 'Active'; });
    const invVal = BOP.calculations.calculateInventoryValuation(state, {});
    const stockSum = BOP.calculations.getStockSummary(state, {});
    const alertSumRes = getAlertSummaryForCm14({ actorRoleId: opts.actorRoleId, actorUserId: opts.actorUserId });
    const alertSummary = alertSumRes.ok ? alertSumRes.data : null;
    const pendingPOs = alertSummary ? alertSummary.byFamily.PENDING_PO : (state.purchaseOrders || []).filter(function (p) { return p.status === 'Open' || p.status === 'Partial'; }).length;
    const pendingGRNs = alertSummary ? alertSummary.byFamily.PENDING_GRN : (state.grns || []).filter(function (g) { return g.status === 'Draft'; }).length;
    const inTransitTransfers = alertSummary ? alertSummary.byFamily.TRANSFER_AWAITING_RECEIPT : (state.stockTransfers || []).filter(function (t) { return t.status === 'In Transit'; }).length;
    const lowStockCount = alertSummary ? alertSummary.byFamily.LOW_STOCK : (state.inventory || []).filter(function (i) { return Number(i.available || 0) <= Number((state.config && state.config.lowStockDefaultThreshold) || 5); }).length;
    const cashFlow = BOP.calculations.calculateOpsCashFlow(state, { fromDate: opts.fromDate, toDate: opts.toDate });

    // RI-033: Labelled recent transactions (at least completed CM-10 sales & returns)
    const recentTx = [];
    (state.sales || []).forEach(function (s) {
      if (s.status === 'Completed') {
        recentTx.push({
          date: s.completedAt ? String(s.completedAt).slice(0, 10) : s.date,
          module: 'CM-10',
          type: 'Sale',
          reference: s.invoiceNumber,
          locationName: s.locationName || s.locationId,
          amount: BOP.calculations.round2(Number(s.grossSales || 0) - Number(s.discountAmount || 0)),
          href: 'sales_history.html'
        });
      }
    });
    (state.salesReturns || []).forEach(function (r) {
      if (!r.status || r.status === 'Completed') {
        recentTx.push({
          date: r.completedAt ? String(r.completedAt).slice(0, 10) : r.date,
          module: 'CM-10',
          type: 'Sales Return',
          reference: r.returnNumber,
          locationName: r.locationName || r.locationId,
          amount: -BOP.calculations.round2(r.netReturnAmount || 0),
          href: 'returns.html'
        });
      }
    });
    recentTx.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });

    return ok({
      activeStoreCount: activeStores.length,
      profitability: consRes.data, // Consumed directly from CM-13 (RI-003)
      inventoryQty: stockSum.totalOnHand,
      inventoryValueCostBasis: invVal.totalValue, // CM-07 cost basis (RI-007)
      pendingPOs: pendingPOs,
      pendingGRNs: pendingGRNs,
      inTransitTransfers: inTransitTransfers,
      lowStockCount: lowStockCount,
      alertSummary: alertSummary,
      opsCashFlow: cashFlow, // CM-12 display only (RI-009)
      recentTransactions: recentTx.slice(0, 10)
    });
  }

  /**
   * CM-14 (WF-CM14-02): Assemble Store-scoped Dashboard.
   */
  function assembleStoreDashboard(locationId, options) {
    const opts = options || {};
    const perm = assertReportingPermission(opts.actorRoleId, 'STORE_DASHBOARD', {
      locationId: locationId,
      assignedStoreId: opts.assignedStoreId
    });
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const loc = (state.locations || []).find(function (l) { return l.id === locationId; });
    if (!loc) return fail('Location not found: ' + locationId + ' (RIV-002).');

    let pnl = null;
    if (loc.type === 'Store' && ['BR-05', 'BR-07'].indexOf(opts.actorRoleId) === -1) {
      const pnlRes = assembleStorePnL(locationId, {
        fromDate: opts.fromDate,
        toDate: opts.toDate,
        actorRoleId: opts.actorRoleId,
        assignedStoreId: opts.assignedStoreId
      });
      if (pnlRes.ok) pnl = pnlRes.data;
    }

    const stockSum = BOP.calculations.getStockSummary(state, { locationId: locationId });
    const invVal = BOP.calculations.calculateInventoryValuation(state, { locationId: locationId });
    const pendingGRNs = (state.grns || []).filter(function (g) { return g.locationId === locationId && g.status === 'Draft'; }).length;
    const inTransitIn = (state.stockTransfers || []).filter(function (t) { return t.toLocationId === locationId && t.status === 'In Transit'; }).length;

    const recentTx = [];
    (state.sales || []).forEach(function (s) {
      if (s.status === 'Completed' && s.locationId === locationId) {
        recentTx.push({
          date: s.completedAt ? String(s.completedAt).slice(0, 10) : s.date,
          module: 'CM-10',
          type: 'Sale',
          reference: s.invoiceNumber,
          amount: BOP.calculations.round2(Number(s.grossSales || 0) - Number(s.discountAmount || 0)),
          href: 'sales_history.html'
        });
      }
    });
    recentTx.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });

    return ok({
      locationId: loc.id,
      locationName: loc.name,
      locationType: loc.type,
      profitability: pnl,
      inventoryQty: stockSum.totalOnHand,
      inventoryValueCostBasis: invVal.totalValue,
      pendingGRNs: pendingGRNs,
      inTransitIn: inTransitIn,
      recentTransactions: recentTx.slice(0, 10)
    });
  }

  /**
   * CM-14 (§11.2): Assemble Cross-Module Operational Report.
   */
  function assembleOperationalReport(reportType, options) {
    const opts = options || {};
    const type = String(reportType || 'SALES').toUpperCase();
    if (opts.fromDate && opts.toDate && String(opts.fromDate) > String(opts.toDate)) {
      return fail('Period fromDate cannot be after toDate (RIV-001).');
    }

    const perm = assertReportingPermission(opts.actorRoleId, type, {
      locationId: opts.locationId,
      assignedStoreId: opts.assignedStoreId
    });
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const locFilter = (opts.actorRoleId === 'BR-04' || opts.actorRoleId === 'BR-07')
      ? (opts.assignedStoreId || opts.locationId)
      : opts.locationId;

    if (type === 'SALES') {
      const rows = [];
      (state.sales || []).forEach(function (s) {
        const dt = s.completedAt ? String(s.completedAt).slice(0, 10) : s.date;
        if (s.status !== 'Completed') return;
        if (locFilter && s.locationId !== locFilter) return;
        if (!inReportDateRange(dt, opts.fromDate, opts.toDate)) return;
        rows.push({
          date: dt,
          type: 'Completed Sale',
          reference: s.invoiceNumber,
          locationId: s.locationId,
          locationName: s.locationName || getLocationName(state, s.locationId),
          customerName: s.customerName || 'Walk-in',
          grossAmount: Number(s.grossSales || 0),
          discountAmount: Number(s.discountAmount || 0),
          returnAmount: 0,
          taxExcluded: Number(s.taxAmount || 0),
          href: 'sales_history.html'
        });
      });
      (state.salesReturns || []).forEach(function (r) {
        const dt = r.completedAt ? String(r.completedAt).slice(0, 10) : r.date;
        if (r.status && r.status !== 'Completed') return;
        if (locFilter && r.locationId !== locFilter) return;
        if (!inReportDateRange(dt, opts.fromDate, opts.toDate)) return;
        rows.push({
          date: dt,
          type: 'Sales Return (' + (r.restockStatus || 'Hold') + ')',
          reference: r.returnNumber,
          locationId: r.locationId,
          locationName: r.locationName || getLocationName(state, r.locationId),
          customerName: r.customerName || 'Walk-in',
          grossAmount: 0,
          discountAmount: 0,
          returnAmount: Number(r.netReturnAmount || 0),
          taxExcluded: Number(r.taxRefundAmount || 0),
          href: 'returns.html'
        });
      });
      rows.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      return ok({ reportType: 'SALES', rows: rows });
    }

    if (type === 'INVENTORY') {
      const lowThresh = Number((state.config && state.config.lowStockDefaultThreshold) || 5);
      const rows = [];
      (state.inventory || []).forEach(function (inv) {
        if (locFilter && inv.locationId !== locFilter) return;
        const prod = (state.products || []).find(function (p) { return p.sku === inv.sku; });
        if (opts.category && (!prod || prod.category !== opts.category)) return;
        const costVal = (inv.costLots || []).reduce(function (sum, lot) {
          return BOP.calculations.round2(sum + Number(lot.qtyRemaining || 0) * Number(lot.unitCost || 0));
        }, 0);
        rows.push({
          sku: inv.sku,
          productName: prod ? prod.name : inv.sku,
          category: prod ? prod.category : '-',
          locationId: inv.locationId,
          locationName: getLocationName(state, inv.locationId),
          available: Number(inv.available || 0),
          reserved: Number(inv.reserved || 0),
          inTransit: Number(inv.inTransit || 0),
          damaged: Number(inv.damaged || 0),
          hold: Number(inv.hold || 0),
          costBasisValue: costVal,
          isLowStock: Number(inv.available || 0) <= lowThresh,
          href: 'inventory.html'
        });
      });
      return ok({ reportType: 'INVENTORY', rows: rows });
    }

    if (type === 'MOVEMENT') {
      const rows = (state.stockMovements || []).filter(function (m) {
        if (locFilter && m.locationId !== locFilter) return false;
        if (!inReportDateRange(m.date, opts.fromDate, opts.toDate)) return false;
        return true;
      }).map(function (m) {
        return {
          date: m.date,
          type: m.type,
          reference: m.reference,
          sku: m.sku,
          locationName: getLocationName(state, m.locationId),
          bucket: m.bucket || 'available',
          qtyChange: Number(m.qtyChange || 0),
          note: m.note || '',
          href: 'stock_operations.html'
        };
      });
      return ok({ reportType: 'MOVEMENT', rows: rows });
    }

    if (type === 'PURCHASE') {
      const poRows = (state.purchaseOrders || []).filter(function (po) {
        if (!inReportDateRange(po.date, opts.fromDate, opts.toDate)) return false;
        return true;
      }).map(function (po) {
        const ordered = (po.items || []).reduce(function (s, it) { return s + Number(it.orderedQty || 0); }, 0);
        const received = (po.items || []).reduce(function (s, it) { return s + Number(it.receivedQty || 0); }, 0);
        return {
          docType: 'Purchase Order',
          date: po.date,
          reference: po.poNumber,
          supplierName: po.supplierName,
          status: po.status,
          orderedQty: ordered,
          receivedQty: received,
          amount: Number(po.totalAmount || 0),
          href: 'purchase_orders.html'
        };
      });
      const grnRows = (state.grns || []).filter(function (g) {
        if (locFilter && g.locationId !== locFilter) return false;
        if (!inReportDateRange(g.date, opts.fromDate, opts.toDate)) return false;
        return true;
      }).map(function (g) {
        const recQty = (g.items || []).reduce(function (s, it) { return s + Number(it.qty || 0); }, 0);
        return {
          docType: 'GRN',
          date: g.date,
          reference: g.grnNumber,
          supplierName: g.supplierName,
          status: g.status,
          orderedQty: recQty,
          receivedQty: recQty,
          amount: Number(g.totalAmount || 0),
          href: 'grn_list.html'
        };
      });
      return ok({ reportType: 'PURCHASE', rows: poRows.concat(grnRows) });
    }

    if (type === 'PRODUCT' || type === 'CATEGORY') {
      const skuMap = {};
      (state.sales || []).forEach(function (s) {
        const dt = s.completedAt ? String(s.completedAt).slice(0, 10) : s.date;
        if (s.status !== 'Completed') return;
        if (locFilter && s.locationId !== locFilter) return;
        if (!inReportDateRange(dt, opts.fromDate, opts.toDate)) return;
        (s.items || []).forEach(function (it) {
          const prod = (state.products || []).find(function (p) { return p.sku === it.sku; });
          const cat = prod ? prod.category : 'Uncategorised';
          if (opts.category && cat !== opts.category) return;
          if (!skuMap[it.sku]) {
            skuMap[it.sku] = {
              sku: it.sku,
              productName: prod ? prod.name : (it.name || it.sku),
              category: cat,
              qtySold: 0,
              grossSales: 0
            };
          }
          skuMap[it.sku].qtySold += Number(it.qty || 0);
          skuMap[it.sku].grossSales = BOP.calculations.round2(skuMap[it.sku].grossSales + Number(it.lineTotal || 0));
        });
      });

      if (type === 'PRODUCT') {
        const pRows = Object.keys(skuMap).map(function (k) { return skuMap[k]; })
          .sort(function (a, b) { return b.grossSales - a.grossSales; });
        return ok({ reportType: 'PRODUCT', rows: pRows });
      }
      const catMap = {};
      Object.keys(skuMap).forEach(function (k) {
        const r = skuMap[k];
        if (!catMap[r.category]) catMap[r.category] = { category: r.category, skuCount: 0, qtySold: 0, grossSales: 0 };
        catMap[r.category].skuCount += 1;
        catMap[r.category].qtySold += r.qtySold;
        catMap[r.category].grossSales = BOP.calculations.round2(catMap[r.category].grossSales + r.grossSales);
      });
      return ok({ reportType: 'CATEGORY', rows: Object.keys(catMap).map(function (c) { return catMap[c]; }) });
    }

    if (type === 'EXPENSE') {
      const rows = (state.expenses || []).filter(function (e) {
        if (e.status === 'Cancelled' || e.status === 'Draft') return false;
        if (locFilter && e.locationId !== locFilter) return false;
        if (opts.category && e.category !== opts.category) return false;
        if (!inReportDateRange(e.date, opts.fromDate, opts.toDate)) return false;
        return true;
      }).map(function (e) {
        return {
          date: e.date,
          expenseNumber: e.expenseNumber,
          attribution: e.locationName || e.scope,
          category: e.category,
          paymentStatus: e.paymentStatus || (e.mode ? 'Paid' : 'Unpaid'),
          amount: Number(e.amount || 0),
          href: 'payments.html?tab=expenses'
        };
      });
      return ok({ reportType: 'EXPENSE', rows: rows });
    }

    return fail('Unknown report type: ' + type);
  }

  /**
   * CM-14 (§11.3, RI-027, RI-032): Present Profitability / Store Comparison via CM-13 only.
   */
  function presentProfitabilityReport(mode, options) {
    const opts = options || {};
    if (mode === 'COMPARISON') {
      return assembleStoreComparison(opts);
    }
    if (mode === 'STORE_PNL') {
      return assembleStorePnL(opts.locationId, opts);
    }
    return assembleConsolidatedPnL(opts);
  }

  /**
   * CM-14 (WF-CM14-05, RIV-006): Permissioned export preserving View scope.
   */
  function exportOperationalReport(reportType, options) {
    const opts = options || {};
    const type = String(reportType || 'SALES').toUpperCase();
    const perm = assertReportingPermission(opts.actorRoleId, 'EXPORT', {
      reportType: type,
      locationId: opts.locationId,
      assignedStoreId: opts.assignedStoreId
    });
    if (!perm.ok) return perm;

    const rep = assembleOperationalReport(type, opts);
    if (!rep.ok) return rep;
    return ok({
      exportedAt: new Date().toISOString(),
      exportedBy: opts.actorRoleId || 'BR-01',
      reportType: type,
      rows: rep.data.rows
    });
  }

  /**
   * CM-14 (§11.4, RI-026, RIV-009): Maintain definitions (BR-02) / Publish org dashboard (BR-01).
   */
  function maintainReportDefinition(input) {
    const opts = input || {};
    const perm = assertReportingPermission(opts.actorRoleId, 'MAINTAIN_DEFS');
    if (!perm.ok) return perm;
    if (opts.customPnlFormula || opts.overrideNetSalesFormula) {
      return fail('Definition maintenance cannot introduce alternate P&L or Net Sales formulas (RI-026 / RIV-009).');
    }
    return ok({ maintainedBy: opts.actorRoleId, updatedAt: new Date().toISOString() });
  }

  function publishOrgDashboard(input) {
    const opts = input || {};
    const perm = assertReportingPermission(opts.actorRoleId, 'PUBLISH_DASHBOARD');
    if (!perm.ok) return perm;
    return ok({ publishedBy: opts.actorRoleId, publishedAt: new Date().toISOString() });
  }

  function blockCm14SourceMutation() {
    return fail('CM-14 Reporting & Insights is read/present-only and cannot post sales, stock, expenses, payments, POs, or GRNs (RI-024 / RIV-007).');
  }

  // =========================================================================
  // CM-15 — NOTIFICATIONS & ALERTS
  // =========================================================================

  const CM15_DEFAULT_RULES = [
    { id: 'PENDING_APPROVAL', label: 'Pending Approvals', severity: 'Urgent', enabled: true },
    { id: 'PENDING_PO', label: 'Pending Purchase Orders', severity: 'Attention', enabled: true },
    { id: 'PENDING_GRN', label: 'Pending GRNs', severity: 'Attention', enabled: true },
    { id: 'LOW_STOCK', label: 'Low Stock Alerts', severity: 'Urgent', enabled: true },
    { id: 'TRANSFER_AWAITING_RECEIPT', label: 'Transfers Awaiting Receipt', severity: 'Attention', enabled: true },
    { id: 'STOCK_DISCREPANCY', label: 'Stock Discrepancies', severity: 'Urgent', enabled: true },
    { id: 'UNSETTLED_PAYMENT', label: 'Unsettled Payments', severity: 'Attention', enabled: true }
  ];

  function assertNotificationPermission(actorRoleId, action) {
    if (!actorRoleId) return ok(true);
    const act = action || 'VIEW';
    if (act === 'EXPORT') {
      return fail('CM-15 does not grant default Export (P) permission (NA-021 / CJ-C3).');
    }
    if (act === 'MAINTAIN_RULES') {
      if (actorRoleId === 'BR-02') return ok(true);
      return fail('Only Organisation Administrator (BR-02) may maintain alert rule definitions (NA-015 / CJ-C3).');
    }
    if (act === 'APPROVE_RULES') {
      if (actorRoleId === 'BR-01') return ok(true);
      return fail('Only Organisation Owner (BR-01) may approve organisation-level alert rules (NA-015 / CJ-C3).');
    }
    if (['BR-01', 'BR-02', 'BR-03', 'BR-04', 'BR-05', 'BR-06', 'BR-07', 'BR-08', 'BR-09'].indexOf(actorRoleId) !== -1) {
      return ok(true);
    }
    return fail('Role ' + actorRoleId + ' is not recognised for CM-15.');
  }

  function isRuleEnabled(state, familyId) {
    const rules = (state.alertRules && state.alertRules.length) ? state.alertRules : CM15_DEFAULT_RULES;
    const found = rules.find(function (r) { return r.id === familyId; });
    return found ? found.enabled !== false : true;
  }

  function getRuleSeverity(state, familyId, fallback) {
    const rules = (state.alertRules && state.alertRules.length) ? state.alertRules : CM15_DEFAULT_RULES;
    const found = rules.find(function (r) { return r.id === familyId; });
    return (found && found.severity) || fallback || 'Attention';
  }

  function isAlertVisibleForRole(alert, actorRoleId, assignedLocationId) {
    if (!actorRoleId || ['BR-01', 'BR-02', 'BR-03', 'BR-09'].indexOf(actorRoleId) !== -1) {
      return true;
    }
    if (actorRoleId === 'BR-04') {
      // Store Manager: assigned store(s) only (no other stores; org-wide PO/AP excluded unless store-scoped)
      return !alert.locationId || alert.locationId === assignedLocationId;
    }
    if (actorRoleId === 'BR-05') {
      // Inventory Exec: inventory/GRN/transfer/discrepancy for assigned warehouse/stockroom
      if (['LOW_STOCK', 'PENDING_GRN', 'TRANSFER_AWAITING_RECEIPT', 'STOCK_DISCREPANCY', 'PENDING_APPROVAL'].indexOf(alert.family) === -1) {
        return false;
      }
      if (alert.family === 'PENDING_APPROVAL' && alert.sourceModule === 'CM-04') return false;
      return !alert.locationId || !assignedLocationId || alert.locationId === assignedLocationId;
    }
    if (actorRoleId === 'BR-06') {
      // Procurement: PO, GRN, PO approvals
      return ['PENDING_PO', 'PENDING_GRN', 'PENDING_APPROVAL'].indexOf(alert.family) !== -1 &&
        (alert.family !== 'PENDING_APPROVAL' || alert.sourceModule === 'CM-04');
    }
    if (actorRoleId === 'BR-07') {
      // Sales Exec: assigned store low-stock / sales-side alerts only
      if (['LOW_STOCK', 'PENDING_APPROVAL'].indexOf(alert.family) === -1) return false;
      if (alert.family === 'PENDING_APPROVAL' && alert.sourceModule !== 'CM-11' && alert.sourceModule !== 'CM-10') return false;
      return !alert.locationId || !assignedLocationId || alert.locationId === assignedLocationId;
    }
    if (actorRoleId === 'BR-08') {
      // Finance Exec: unsettled payments & financial approvals
      return ['UNSETTLED_PAYMENT', 'PENDING_APPROVAL'].indexOf(alert.family) !== -1;
    }
    return true;
  }

  /**
   * CM-15 (WF-CM15-01, NA-002, NA-025): Assemble shared Notification Centre alerts.
   * Enforces primary-family assignment (zero double-counting), personal read state, and role/location scope.
   */
  function getAttentionAlerts(options) {
    const opts = options || {};
    const perm = assertNotificationPermission(opts.actorRoleId, 'VIEW');
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const userId = opts.actorUserId || (state.session && state.session.activeUserId) || 'USR-001';
    const readMap = (state.alertReadState && state.alertReadState[userId]) || {};
    const lowThresh = Number((state.config && state.config.lowStockDefaultThreshold) || 5);
    const items = [];
    const seenObjectKeys = {};

    function pushAlert(a) {
      // Primary-family / no double-count guard (NA-025)
      if (a.objectKey) {
        if (seenObjectKeys[a.objectKey]) return;
        seenObjectKeys[a.objectKey] = true;
      }
      if (!isRuleEnabled(state, a.family)) return;
      if (!isAlertVisibleForRole(a, opts.actorRoleId, opts.assignedLocationId)) return;
      if (opts.family && a.family !== opts.family) return;
      if (opts.locationId && a.locationId !== opts.locationId) return;

      const isRead = Boolean(readMap[a.key]);
      if (opts.readFilter === 'unread' && isRead) return;
      if (opts.readFilter === 'read' && !isRead) return;

      items.push(Object.assign({}, a, {
        severity: getRuleSeverity(state, a.family, a.severity),
        isRead: isRead
      }));
    }

    // 1. PENDING_APPROVAL (Primary over PENDING_PO & STOCK_DISCREPANCY per NA-025)
    (state.purchaseOrders || []).forEach(function (po) {
      if (po.status === 'Pending Approval') {
        pushAlert({
          key: 'PO-APPR-' + po.id,
          objectKey: 'PO-' + po.id,
          family: 'PENDING_APPROVAL',
          sourceModule: 'CM-04',
          reference: po.poNumber,
          title: 'PO Awaiting Approval: ' + po.poNumber + ' (' + po.supplierName + ')',
          detail: 'Amount ' + BOP.calculations.formatCurrency(po.totalAmount || 0) + ' (Demo Threshold — CJ-14/41 Open)',
          locationId: po.locationId || null,
          locationName: po.locationId ? getLocationName(state, po.locationId) : 'Organisation',
          raisedDate: po.date,
          href: 'purchase_orders.html'
        });
      }
    });

    (state.stockCounts || []).forEach(function (sc) {
      if (sc.status === 'Pending Approval') {
        pushAlert({
          key: 'SC-APPR-' + sc.id,
          objectKey: 'SC-' + sc.id,
          family: 'PENDING_APPROVAL',
          sourceModule: 'CM-08',
          reference: sc.countNumber || sc.id,
          title: 'Stock Count Awaiting Approval: ' + (sc.countNumber || sc.id),
          detail: 'Material variance requires SoD-01 approval (CJ-20/41 Open)',
          locationId: sc.locationId || null,
          locationName: sc.locationId ? getLocationName(state, sc.locationId) : 'Store',
          raisedDate: sc.date,
          href: 'stock_operations.html?tab=counts'
        });
      }
    });

    (state.stockAdjustments || []).forEach(function (adj) {
      if (adj.status === 'Pending Approval') {
        pushAlert({
          key: 'ADJ-APPR-' + adj.id,
          objectKey: 'ADJ-' + adj.id,
          family: 'PENDING_APPROVAL',
          sourceModule: 'CM-08',
          reference: adj.adjustmentNumber || adj.id,
          title: 'Stock Adjustment Awaiting Approval: ' + (adj.adjustmentNumber || adj.id),
          detail: 'Requires SoD-01 approval (CJ-20/41 Open)',
          locationId: adj.locationId || null,
          locationName: adj.locationId ? getLocationName(state, adj.locationId) : 'Store',
          raisedDate: adj.date,
          href: 'stock_operations.html?tab=adjustments'
        });
      }
    });

    (state.grns || []).forEach(function (g) {
      if (g.status === 'Pending Approval') {
        pushAlert({
          key: 'GRN-APPR-' + g.id,
          objectKey: 'GRN-' + g.id,
          family: 'PENDING_APPROVAL',
          sourceModule: 'CM-05',
          reference: g.grnNumber,
          title: 'GRN Awaiting Exception Approval: ' + g.grnNumber,
          detail: (g.exceptionReasons || []).map(function (r) { return r.label; }).join('; ') || 'Exception receipt requires manager approval',
          locationId: g.locationId || null,
          locationName: g.locationName || getLocationName(state, g.locationId),
          raisedDate: g.date,
          href: 'grn_list.html'
        });
      }
    });

    (state.priceProposals || []).forEach(function (pp) {
      if (pp.status === 'Pending') {
        pushAlert({
          key: 'PP-APPR-' + pp.id,
          objectKey: 'PP-' + pp.id,
          family: 'PENDING_APPROVAL',
          sourceModule: 'CM-11',
          reference: pp.id,
          title: 'Pricing Proposal Pending: ' + (pp.sku || pp.type),
          detail: 'Requires BR-01 / BR-03 approval (CM-11)',
          locationId: null,
          locationName: 'Organisation',
          raisedDate: pp.proposedAt ? String(pp.proposedAt).slice(0, 10) : todayISO(),
          href: 'pricing.html'
        });
      }
    });

    // 2. PENDING_PO (Assumed predicate: Open or Partial ONLY — NA-002)
    (state.purchaseOrders || []).forEach(function (po) {
      if (po.status === 'Open' || po.status === 'Partial') {
        pushAlert({
          key: 'PO-OPEN-' + po.id,
          objectKey: 'PO-' + po.id,
          family: 'PENDING_PO',
          sourceModule: 'CM-04',
          reference: po.poNumber,
          title: 'Pending PO (' + po.status + '): ' + po.poNumber,
          detail: 'Supplier: ' + po.supplierName + ' — awaiting full receipt',
          locationId: po.locationId || null,
          locationName: po.locationId ? getLocationName(state, po.locationId) : 'Central Warehouse',
          raisedDate: po.date,
          href: 'purchase_orders.html'
        });
      }
    });

    // 3. PENDING_GRN (Assumed predicate: Draft ONLY — NA-002)
    (state.grns || []).forEach(function (g) {
      if (g.status === 'Draft') {
        pushAlert({
          key: 'GRN-DRAFT-' + g.id,
          objectKey: 'GRN-' + g.id,
          family: 'PENDING_GRN',
          sourceModule: 'CM-05',
          reference: g.grnNumber,
          title: 'Draft GRN Pending Completion: ' + g.grnNumber,
          detail: 'Supplier: ' + (g.supplierName || 'N/A'),
          locationId: g.locationId,
          locationName: g.locationName || getLocationName(state, g.locationId),
          raisedDate: g.date,
          href: 'grn_list.html'
        });
      }
    });

    // 4. LOW_STOCK (CM-07 balances <= demo threshold — CJ-09 Open)
    (state.inventory || []).forEach(function (inv) {
      if (Number(inv.available || 0) <= lowThresh) {
        const prod = (state.products || []).find(function (p) { return p.sku === inv.sku; });
        pushAlert({
          key: 'LOW-' + inv.sku + '-' + inv.locationId,
          objectKey: 'LOW-' + inv.sku + '-' + inv.locationId,
          family: 'LOW_STOCK',
          sourceModule: 'CM-07',
          reference: inv.sku,
          title: 'Low Stock: ' + (prod ? prod.name : inv.sku) + ' (' + inv.sku + ')',
          detail: 'Available: ' + Number(inv.available || 0) + ' ≤ Demo Threshold ' + lowThresh + ' (CJ-09 Open)',
          locationId: inv.locationId,
          locationName: getLocationName(state, inv.locationId),
          raisedDate: todayISO(),
          href: 'inventory.html'
        });
      }
    });

    // 5. TRANSFER_AWAITING_RECEIPT (CM-08 In Transit)
    (state.stockTransfers || []).forEach(function (trf) {
      if (trf.status === 'In Transit') {
        pushAlert({
          key: 'TRF-' + trf.id,
          objectKey: 'TRF-' + trf.id,
          family: 'TRANSFER_AWAITING_RECEIPT',
          sourceModule: 'CM-08',
          reference: trf.transferNumber,
          title: 'Transfer Awaiting Receipt: ' + trf.transferNumber,
          detail: 'From ' + (trf.fromLocationName || trf.fromLocationId) + ' → ' + (trf.toLocationName || trf.toLocationId),
          locationId: trf.toLocationId,
          locationName: trf.toLocationName || getLocationName(state, trf.toLocationId),
          raisedDate: trf.date,
          href: 'stock_operations.html?tab=transfers'
        });
      }
    });

    // 6. STOCK_DISCREPANCY (CM-08 open count variance not awaiting approval)
    (state.stockCounts || []).forEach(function (sc) {
      if (sc.status !== 'Pending Approval' && sc.status !== 'Completed' && sc.status !== 'Posted' && sc.hasVariance) {
        pushAlert({
          key: 'SC-DISC-' + sc.id,
          objectKey: 'SC-' + sc.id,
          family: 'STOCK_DISCREPANCY',
          sourceModule: 'CM-08',
          reference: sc.countNumber || sc.id,
          title: 'Open Stock Discrepancy: ' + (sc.countNumber || sc.id),
          detail: 'Variance detected (CJ-22 Open tolerance)',
          locationId: sc.locationId || null,
          locationName: sc.locationId ? getLocationName(state, sc.locationId) : 'Store',
          raisedDate: sc.date,
          href: 'stock_operations.html?tab=counts'
        });
      }
    });

    // 7. UNSETTLED_PAYMENT (CM-12: AR > 0, AP > 0, or Unpaid Posted expense — NA-002)
    if (state.config && state.config.cm12Integrated) {
      getCustomerReceivables().forEach(function (ar) {
        if (ar.outstanding > 0) {
          pushAlert({
            key: 'AR-' + (ar.customerId || ar.invoiceNumber),
            objectKey: 'AR-' + (ar.customerId || ar.invoiceNumber),
            family: 'UNSETTLED_PAYMENT',
            sourceModule: 'CM-12',
            reference: ar.invoiceNumber || ar.customerId,
            title: 'Unsettled Customer Receivable: ' + ar.customerName,
            detail: 'Outstanding: ' + BOP.calculations.formatCurrency(ar.outstanding),
            locationId: null,
            locationName: 'Operational Finance',
            raisedDate: todayISO(),
            href: 'payments.html?tab=receivables'
          });
        }
      });

      getSupplierPayables().forEach(function (ap) {
        if (ap.outstanding > 0) {
          pushAlert({
            key: 'AP-' + ap.supplierId,
            objectKey: 'AP-' + ap.supplierId,
            family: 'UNSETTLED_PAYMENT',
            sourceModule: 'CM-12',
            reference: ap.supplierId,
            title: 'Unsettled Supplier Payable: ' + ap.supplierName,
            detail: 'Outstanding: ' + BOP.calculations.formatCurrency(ap.outstanding),
            locationId: null,
            locationName: 'Operational Finance',
            raisedDate: todayISO(),
            href: 'payments.html?tab=payables'
          });
        }
      });

      (state.expenses || []).forEach(function (exp) {
        if (exp.status === 'Posted' && exp.paymentStatus === 'Unpaid') {
          pushAlert({
            key: 'EXP-UNPAID-' + exp.id,
            objectKey: 'EXP-' + exp.id,
            family: 'UNSETTLED_PAYMENT',
            sourceModule: 'CM-12',
            reference: exp.expenseNumber,
            title: 'Unpaid Posted Expense: ' + exp.expenseNumber + ' (' + exp.category + ')',
            detail: 'Amount: ' + BOP.calculations.formatCurrency(exp.amount),
            locationId: exp.locationId === 'HEAD_OFFICE' ? null : exp.locationId,
            locationName: exp.locationName || exp.scope,
            raisedDate: exp.date,
            href: 'payments.html?tab=expenses'
          });
        }
      });
    }

    return ok(items);
  }

  /**
   * CM-15 (WF-CM15-03): Personal read/unread state (never completes underlying source doc).
   */
  function markAlertRead(alertKey, options) {
    const opts = options || {};
    const perm = assertNotificationPermission(opts.actorRoleId, 'MARK_READ');
    if (!perm.ok) return perm;
    if (!alertKey) return fail('Alert key is required.');

    const state = BOP.getState();
    const userId = opts.actorUserId || (state.session && state.session.activeUserId) || 'USR-001';
    BOP.updateState(function (draft) {
      draft.alertReadState = draft.alertReadState || {};
      draft.alertReadState[userId] = draft.alertReadState[userId] || {};
      draft.alertReadState[userId][alertKey] = {
        readAt: new Date().toISOString(),
        actorUserId: userId
      };
    });
    return ok({ alertKey: alertKey, userId: userId, isRead: true });
  }

  function markAlertUnread(alertKey, options) {
    const opts = options || {};
    const perm = assertNotificationPermission(opts.actorRoleId, 'MARK_READ');
    if (!perm.ok) return perm;
    if (!alertKey) return fail('Alert key is required.');

    const state = BOP.getState();
    const userId = opts.actorUserId || (state.session && state.session.activeUserId) || 'USR-001';
    BOP.updateState(function (draft) {
      if (draft.alertReadState && draft.alertReadState[userId]) {
        delete draft.alertReadState[userId][alertKey];
      }
    });
    return ok({ alertKey: alertKey, userId: userId, isRead: false });
  }

  /**
   * CM-15 -> CM-14 (WF-CM15-05, NA-005, NA-025): Primary-family summary counts for dashboards.
   */
  function getAlertSummaryForCm14(options) {
    const res = getAttentionAlerts(options);
    if (!res.ok) return res;
    const byFamily = {
      PENDING_APPROVAL: 0,
      PENDING_PO: 0,
      PENDING_GRN: 0,
      LOW_STOCK: 0,
      TRANSFER_AWAITING_RECEIPT: 0,
      STOCK_DISCREPANCY: 0,
      UNSETTLED_PAYMENT: 0
    };
    let unreadCount = 0;
    res.data.forEach(function (a) {
      if (byFamily[a.family] !== undefined) byFamily[a.family] += 1;
      if (!a.isRead) unreadCount += 1;
    });
    return ok({
      totalActive: res.data.length,
      unreadCount: unreadCount,
      byFamily: byFamily,
      topItems: res.data.slice(0, 5)
    });
  }

  /**
   * CM-15 (WF-CM15-04, NA-015): BR-02 maintains standard catalogue rules; BR-01 approves org rules.
   */
  function maintainAlertRule(ruleId, patch, options) {
    const opts = options || {};
    const perm = assertNotificationPermission(opts.actorRoleId, 'MAINTAIN_RULES');
    if (!perm.ok) return perm;

    const p = patch || {};
    if (p.customFormula || p.createCustomRuleFamily) {
      return fail('Scope A alert rules are a fixed standard M17 catalogue (NA-016).');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      draft.alertRules = (draft.alertRules && draft.alertRules.length) ? draft.alertRules : JSON.parse(JSON.stringify(CM15_DEFAULT_RULES));
      const target = draft.alertRules.find(function (r) { return r.id === ruleId; });
      if (!target) throw new Error('Alert rule not found in standard catalogue: ' + ruleId);
      if (p.enabled !== undefined) target.enabled = Boolean(p.enabled);
      if (p.severity) target.severity = p.severity;
      target.updatedBy = opts.actorRoleId || 'BR-02';
      target.updatedAt = new Date().toISOString();
      updated = target;
    });
    return ok(updated);
  }

  function approveAlertRules(options) {
    const opts = options || {};
    const perm = assertNotificationPermission(opts.actorRoleId, 'APPROVE_RULES');
    if (!perm.ok) return perm;

    let approval = null;
    BOP.updateState(function (draft) {
      approval = {
        approvedBy: opts.actorUserId || 'USR-001',
        approvedRole: opts.actorRoleId || 'BR-01',
        approvedAt: new Date().toISOString()
      };
      draft.alertRulesApproval = approval;
    });
    return ok(approval);
  }

  function blockCm15SourceMutation() {
    return fail('CM-15 Notification Centre cannot approve, post, receive, pay, or adjust source documents (NA-007 / NA-008). Open the source module to act.');
  }

  // =========================================================================
  // CM-16 — ADMINISTRATION & CONFIGURATION
  // =========================================================================

  const CM16_ASSUMED_PAYMENT_MODES = ['Cash', 'Card', 'UPI', 'Bank Transfer', 'Other'];
  const CM16_PRIVILEGED_ROLES = ['BR-01', 'BR-02', 'BR-03', 'BR-08', 'BR-09'];

  function assertAdminPermission(actorRoleId, action) {
    if (!actorRoleId) return ok(true);
    const act = action || 'VIEW';
    if (act === 'VIEW' || act === 'AUDIT_VIEW') {
      if (['BR-01', 'BR-02', 'BR-03', 'BR-09'].indexOf(actorRoleId) !== -1) return ok(true);
      return fail('Role ' + actorRoleId + ' is not authorised for CM-16 Administration & Config views (CJ-C3 §8.2).');
    }
    if (act === 'CONFIGURE') {
      if (['BR-01', 'BR-02'].indexOf(actorRoleId) !== -1) return ok(true);
      return fail('Only Organisation Admin (BR-02) or Owner (BR-01) may modify CM-16 configuration (CJ-C3 §8.2).');
    }
    if (act === 'APPROVE_SENSITIVE') {
      if (actorRoleId === 'BR-01') return ok(true);
      return fail('Sensitive config / privileged role grants require Organisation Owner (BR-01) approval (CFG-016 / SoD-05).');
    }
    return fail('Unknown CM-16 action: ' + act);
  }

  function appendConfigAudit(draft, actorLabel, section, summary) {
    draft.configAuditLog = draft.configAuditLog || [];
    const policy = (draft.config && draft.config.auditPolicy) || { logConfigChanges: true };
    if (!policy.logConfigChanges && section !== 'ROLE_ASSIGNMENT') return;
    draft.configAuditLog.unshift({
      id: 'CFGAUD-' + String(draft.configAuditLog.length + 1).padStart(4, '0'),
      at: new Date().toISOString(),
      actor: actorLabel || 'System',
      section: section,
      summary: summary
    });
  }

  /**
   * CM-16 (WF-CM16-01..07): Update configuration settings with strict boundary guards.
   */
  function updateConfiguration(section, patch, options) {
    const opts = options || {};
    const perm = assertAdminPermission(opts.actorRoleId, 'CONFIGURE');
    if (!perm.ok) return perm;

    const p = patch || {};
    const sec = String(section || 'BUSINESS').toUpperCase();

    // CFG-021: Reject precious-metal / hallmark / HUID settings
    if (p.metalRate !== undefined || p.hallmarkRequired !== undefined || p.huidEnabled !== undefined || p.preciousSpecialTax !== undefined) {
      return fail('Precious-metal / hallmark / HUID settings are forbidden in Calcutta Jewellers BOP (CFG-005 / CFG-021).');
    }
    // CFG-009 / PRC-020: Reject editable discount-limit / discount-exception numerics in CM-16
    if (p.maxDiscountPct !== undefined || p.normalDiscountLimitPct !== undefined || p.discountLimitPct !== undefined) {
      return fail('Discount-limit numerics are owned by CM-11 (PRC-020). CM-16 holds links only — edit discount limits in Pricing & Discounts (CFG-009).');
    }
    // CFG-014: Reject Store / Warehouse master CRUD inside CM-16
    if (sec === 'LOCATION_MASTER_CRUD' || p.createLocation || p.editStoreMaster) {
      return fail('Day-to-day Store / Warehouse masters are owned by CM-01 (locations.html), not CM-16 (CFG-014).');
    }
    // CFG-026: Payment-mode catalogue strictly restricted to Assumed set (forbid old-gold / invented modes)
    if (p.paymentModes !== undefined) {
      if (!Array.isArray(p.paymentModes) || p.paymentModes.length === 0) {
        return fail('At least one allowed payment mode is required (CFG-026).');
      }
      for (let i = 0; i < p.paymentModes.length; i++) {
        const m = String(p.paymentModes[i] || '').trim();
        if (/gold|scrap/i.test(m)) {
          return fail('Old-gold / scrap exchange payment modes are forbidden (CFG-026 / OF-014).');
        }
        const match = CM16_ASSUMED_PAYMENT_MODES.find(function (am) { return am.toLowerCase() === m.toLowerCase(); });
        if (!match) {
          return fail('Payment mode "' + m + '" is outside the Scope A Assumed set (Cash, Card, UPI, Bank Transfer, Other) (CFG-026).');
        }
      }
    }
    // Tax validation (CFG-005)
    if (p.defaultTaxRatePct !== undefined) {
      const rate = Number(p.defaultTaxRatePct);
      if (isNaN(rate) || rate < 0 || rate > 50) {
        return fail('Tax rate must be between 0% and 50% (CFG-005).');
      }
    }
    // GRN cost tolerance validation (CJ-49: null/blank = unset, >= 0 when set)
    if (p.grnCostTolerancePct !== undefined && p.grnCostTolerancePct !== null && p.grnCostTolerancePct !== '') {
      const tol = Number(p.grnCostTolerancePct);
      if (isNaN(tol) || tol < 0) {
        return fail('GRN cost tolerance must be 0 or greater, or blank when unset (CJ-49).');
      }
    }
    // Sensitive policy check (SoD mode / Tax) if explicit owner approval requested
    if (opts.requireOwnerApproval && (p.sodMode !== undefined || p.defaultTaxRatePct !== undefined)) {
      const appr = assertAdminPermission(opts.approverRoleId, 'APPROVE_SENSITIVE');
      if (!appr.ok) return appr;
    }

    let updatedConfig = null;
    BOP.updateState(function (draft) {
      draft.config = draft.config || {};
      if (p.defaultTaxRatePct !== undefined) draft.config.defaultTaxRatePct = Number(p.defaultTaxRatePct);
      if (p.taxLabel !== undefined) draft.config.taxLabel = String(p.taxLabel);
      if (p.taxApplicable !== undefined) draft.config.taxApplicable = Boolean(p.taxApplicable);
      if (p.allowDirectGrnWithoutPo !== undefined) draft.config.allowDirectGrnWithoutPo = Boolean(p.allowDirectGrnWithoutPo);
      if (p.grnCostTolerancePct !== undefined) {
        if (p.grnCostTolerancePct === null || p.grnCostTolerancePct === '') {
          draft.config.grnCostTolerancePct = null;
        } else {
          const tol = Number(p.grnCostTolerancePct);
          if (isNaN(tol) || tol < 0) {
            throw new Error('GRN cost tolerance must be 0 or greater, or blank when unset (CJ-49).');
          }
          draft.config.grnCostTolerancePct = tol;
        }
      }
      if (p.lowStockDefaultThreshold !== undefined) draft.config.lowStockDefaultThreshold = Math.max(0, Number(p.lowStockDefaultThreshold));
      if (p.countFrequencyDays !== undefined) draft.config.countFrequencyDays = Math.max(1, Number(p.countFrequencyDays));
      if (p.countVarianceTolerancePct !== undefined) draft.config.countVarianceTolerancePct = Math.max(0, Number(p.countVarianceTolerancePct));
      if (p.sodMode !== undefined && ['Strict', 'Standard', 'Relaxed'].indexOf(p.sodMode) !== -1) {
        draft.config.sodMode = p.sodMode;
      }
      if (p.poApprovalThreshold !== undefined) draft.config.poApprovalThreshold = Math.max(0, Number(p.poApprovalThreshold));
      if (p.adjustmentApprovalThreshold !== undefined) draft.config.adjustmentApprovalThreshold = Math.max(0, Number(p.adjustmentApprovalThreshold));
      if (p.refundApprovalThreshold !== undefined) draft.config.refundApprovalThreshold = Math.max(0, Number(p.refundApprovalThreshold));
      if (p.expenseApprovalThreshold !== undefined) draft.config.expenseApprovalThreshold = Math.max(0, Number(p.expenseApprovalThreshold));
      if (p.supplierPaymentApprovalThreshold !== undefined) draft.config.supplierPaymentApprovalThreshold = Math.max(0, Number(p.supplierPaymentApprovalThreshold));
      if (p.paymentModes !== undefined) {
        draft.config.paymentModes = p.paymentModes.map(function (m) {
          return CM16_ASSUMED_PAYMENT_MODES.find(function (am) { return am.toLowerCase() === String(m).trim().toLowerCase(); });
        });
      }
      if (p.numberingSeries && typeof p.numberingSeries === 'object') {
        draft.config.numberingSeries = Object.assign({}, draft.config.numberingSeries || {}, p.numberingSeries);
      }
      if (Array.isArray(p.adjustmentReasons)) {
        draft.config.adjustmentReasons = p.adjustmentReasons.map(function (r) { return String(r).trim(); }).filter(Boolean);
      }
      if (p.returnPolicy && typeof p.returnPolicy === 'object') {
        draft.config.returnPolicy = Object.assign({}, draft.config.returnPolicy || {}, p.returnPolicy);
      }
      if (p.auditPolicy && typeof p.auditPolicy === 'object') {
        draft.config.auditPolicy = Object.assign({}, draft.config.auditPolicy || {}, p.auditPolicy);
      }
      if (p.orgName && draft.organisation) {
        draft.organisation.name = String(p.orgName).trim();
      }

      appendConfigAudit(draft, opts.actorName || opts.actorRoleId || 'BR-02', sec, opts.auditSummary || ('Updated ' + sec + ' settings'));
      updatedConfig = draft.config;
    });

    return ok(updatedConfig);
  }

  /**
   * CM-16 (WF-CM16-08, CFG-015, CFG-016, SoD-05): Assign user role & location scope in demo container.
   */
  function assignUserRole(userId, newRoleCode, locationId, options) {
    const opts = options || {};
    const perm = assertAdminPermission(opts.actorRoleId, 'CONFIGURE');
    if (!perm.ok) return perm;

    const validRoles = {
      'BR-01': 'Organisation Owner',
      'BR-02': 'Organisation Administrator',
      'BR-03': 'Operations Manager',
      'BR-04': 'Store Manager',
      'BR-05': 'Inventory Executive',
      'BR-06': 'Procurement Executive',
      'BR-07': 'Sales Executive',
      'BR-08': 'Finance Executive',
      'BR-09': 'Auditor'
    };
    if (!validRoles[newRoleCode]) {
      return fail('Role code must belong to CJ-C3 BR-01..BR-09 (CFG-003).');
    }

    // Privileged role grants require BR-01 Owner approval (SoD-05 / CFG-016)
    if (CM16_PRIVILEGED_ROLES.indexOf(newRoleCode) !== -1) {
      const appr = assertAdminPermission(opts.approverRoleId || opts.actorRoleId, 'APPROVE_SENSITIVE');
      if (!appr.ok) return appr;
    }

    let updatedUser = null;
    BOP.updateState(function (draft) {
      const u = (draft.users || []).find(function (usr) { return usr.id === userId; });
      if (!u) throw new Error('User not found: ' + userId);
      const oldRole = u.roleCode;
      u.roleCode = newRoleCode;
      u.roleName = validRoles[newRoleCode];
      if (locationId) u.locationId = locationId;
      appendConfigAudit(draft, opts.actorName || opts.actorRoleId || 'BR-02', 'ROLE_ASSIGNMENT', 'Assigned ' + u.name + ': ' + oldRole + ' -> ' + newRoleCode + (locationId ? ' @ ' + locationId : ''));
      updatedUser = u;
    });
    return ok(updatedUser);
  }

  function getConfigAuditHistory(options) {
    const opts = options || {};
    const perm = assertAdminPermission(opts.actorRoleId, 'AUDIT_VIEW');
    if (!perm.ok) return perm;
    const state = BOP.getState();
    return ok(state.configAuditLog || []);
  }

  // =========================================================================
  // CM-16: BANK/CASH ACCOUNT MASTER CATALOGUE (DEC-NEW-08a Option A, CFG-028/029, WF-CM16-11)
  // =========================================================================

  function modeToMasterKind(mode) {
    const m = String(mode || 'Cash').trim().toLowerCase();
    if (m === 'cash') return 'cash';
    if (m === 'other') return 'any';
    return 'bank';
  }

  function getBankCashAccounts(filters) {
    const state = BOP.getState();
    const list = (state.config && Array.isArray(state.config.bankCashAccounts))
      ? state.config.bankCashAccounts
      : [];
    const f = filters || {};
    return BOP.deepClone(list.filter(function (a) {
      if (f.kind && a.kind !== f.kind) return false;
      if (f.status && a.status !== f.status) return false;
      return true;
    }));
  }

  function hasBankCashMasterHistory(masterId, stateOverride) {
    const state = stateOverride || BOP.getState();
    if (!masterId) return false;
    const payments = state.payments || [];
    if (payments.some(function (p) { return p.bankCashAccountId === masterId; })) return true;
    const expenses = state.expenses || [];
    if (expenses.some(function (e) { return e.bankCashAccountId === masterId; })) return true;
    const acct = state.accounting || {};
    const journals = acct.journals || [];
    for (let i = 0; i < journals.length; i++) {
      const lines = journals[i].lines || [];
      if (lines.some(function (l) { return l.bankCashAccountId === masterId; })) return true;
    }
    const events = acct.events || [];
    for (let j = 0; j < events.length; j++) {
      const p = events[j].payload || {};
      if (p.bankCashAccountId === masterId || p.refundBankCashAccountId === masterId) return true;
      if (Array.isArray(p.tenderLines) && p.tenderLines.some(function (tl) { return tl.bankCashAccountId === masterId; })) return true;
    }
    return false;
  }

  function getBankCashMasterCutoverReadiness(stateOverride) {
    const state = stateOverride || BOP.getState();
    const list = (state.config && Array.isArray(state.config.bankCashAccounts))
      ? state.config.bankCashAccounts
      : [];
    const activeCash = list.filter(function (a) { return a.kind === 'cash' && a.status === 'Active'; });
    const activeBank = list.filter(function (a) { return a.kind === 'bank' && a.status === 'Active'; });
    const defaultCash = activeCash.find(function (a) { return a.isDefault; }) || null;
    const defaultBank = activeBank.find(function (a) { return a.isDefault; }) || null;
    const issues = [];
    if (activeCash.length === 0) issues.push('At least one Active cash account master is required (CFG-029).');
    if (activeBank.length === 0) issues.push('At least one Active bank account master is required (CFG-029).');
    if (activeCash.length > 0 && !defaultCash) issues.push('Designate a default Active cash master for cutover readiness (CFG-029).');
    if (activeBank.length > 0 && !defaultBank) issues.push('Designate a default Active bank master for cutover readiness (CFG-029).');
    return {
      ready: activeCash.length > 0 && activeBank.length > 0 && Boolean(defaultCash) && Boolean(defaultBank),
      activeCashCount: activeCash.length,
      activeBankCount: activeBank.length,
      defaultCashMaster: defaultCash ? BOP.deepClone(defaultCash) : null,
      defaultBankMaster: defaultBank ? BOP.deepClone(defaultBank) : null,
      issues: issues
    };
  }

  function resolveSettlementBankCashAccount(mode, requestedMasterId, stateOverride) {
    const state = stateOverride || BOP.getState();
    const requiredKind = modeToMasterKind(mode);
    const list = (state.config && Array.isArray(state.config.bankCashAccounts))
      ? state.config.bankCashAccounts
      : [];

    if (!requestedMasterId) {
      return fail('Active Bank/Cash Account Master is required for "' + mode + '" settlement in addition to payment mode (CFG-028 / S3-f 2a).');
    }

    const found = list.find(function (a) { return a.id === requestedMasterId || a.code === requestedMasterId; });
    if (!found) {
      return fail('Bank/Cash Account Master not found: ' + requestedMasterId + ' (CFG-028 / S3-f 2a).');
    }
    if (found.status !== 'Active') {
      return fail('Bank/Cash Account Master "' + found.name + '" is Inactive. Select an Active master (CFG-028 / S3-f 2a).');
    }
    if (requiredKind !== 'any' && found.kind !== requiredKind) {
      return fail('Payment mode "' + mode + '" requires a ' + requiredKind + ' account master, but "' + found.name + '" is ' + found.kind + ' (CFG-028 / S3-f 2a).');
    }
    return ok(BOP.deepClone(found));
  }

  function upsertBankCashAccount(input, options) {
    const opts = options || {};
    const perm = assertAdminPermission(opts.actorRoleId, 'CONFIGURE');
    if (!perm.ok) return perm;
    if (!input || typeof input !== 'object') return fail('Bank/Cash Account Master details are required.');

    // Hard boundaries per CFG-028 / WF-CM16-11
    if (input.isPaymentMode || input.paymentMode !== undefined || /mode/i.test(String(input.catalogueType || ''))) {
      return fail('Payment modes (CFG-026) cannot be invented inside the Bank/Cash Account Master catalogue (CFG-028 / WF-CM16-11).');
    }
    if (input.balance !== undefined || input.openingBalance !== undefined || input.currentBalance !== undefined) {
      return fail('IAS owns all cash/bank balances and opening balances; CM-16 stores catalogue metadata only (DEC-NEW-08a Option A).');
    }

    const name = String(input.name || '').trim();
    const kind = String(input.kind || '').trim().toLowerCase();
    const code = String(input.code || '').trim().toUpperCase();
    const status = input.status === 'Inactive' ? 'Inactive' : 'Active';

    if (!name) return fail('Display name is required for Bank/Cash Account Master (CFG-028).');
    if (kind !== 'cash' && kind !== 'bank') {
      return fail('Account kind must be "cash" or "bank" (CFG-028).');
    }
    if (!code) return fail('Unique account code/identity is required (CFG-028).');

    const state = BOP.getState();
    const existingList = (state.config && Array.isArray(state.config.bankCashAccounts)) ? state.config.bankCashAccounts : [];
    const existing = input.id ? existingList.find(function (a) { return a.id === input.id; }) : null;

    if (existing && existing.kind !== kind && hasBankCashMasterHistory(existing.id, state)) {
      return fail('Cannot change kind of master "' + existing.name + '" after IAS or settlement history exists (CFG-028).');
    }
    const dupCode = existingList.find(function (a) {
      return a.code.toUpperCase() === code && (!existing || a.id !== existing.id);
    });
    if (dupCode) {
      return fail('Duplicate Bank/Cash Account Master code: ' + code + ' (CFG-028).');
    }

    if (input.locationId) {
      const loc = (state.locations || []).find(function (l) { return l.id === input.locationId; });
      if (!loc) return fail('Linked location not found: ' + input.locationId);
    }

    let saved = null;
    BOP.updateState(function (draft) {
      draft.config = draft.config || {};
      draft.config.bankCashAccounts = Array.isArray(draft.config.bankCashAccounts) ? draft.config.bankCashAccounts : [];
      const list = draft.config.bankCashAccounts;
      const now = new Date().toISOString();
      const setDefault = Boolean(input.isDefault) && status === 'Active';

      if (setDefault) {
        list.forEach(function (a) {
          if (a.kind === kind) a.isDefault = false;
        });
      }

      if (existing) {
        const target = list.find(function (a) { return a.id === existing.id; });
        target.code = code;
        target.name = name;
        target.kind = kind;
        target.status = status;
        target.isDefault = status === 'Inactive' ? false : (input.isDefault !== undefined ? setDefault : target.isDefault);
        target.locationId = kind === 'cash' ? (input.locationId || null) : null;
        target.bankLabel = kind === 'bank' ? String(input.bankLabel || '').trim() : '';
        target.updatedAt = now;
        saved = BOP.deepClone(target);
        appendConfigAudit(draft, opts.actorName || opts.actorRoleId || 'BR-02', 'BANK_CASH_MASTER', 'Updated ' + target.kind + ' master ' + target.code + ' (' + target.name + ', ' + target.status + ')');
      } else {
        const id = input.id ? String(input.id).trim() : nextDraftRef(draft, 'BCA', 'BCA', 4);
        const created = {
          id: id,
          code: code,
          name: name,
          kind: kind,
          status: status,
          isDefault: setDefault,
          locationId: kind === 'cash' ? (input.locationId || null) : null,
          bankLabel: kind === 'bank' ? String(input.bankLabel || '').trim() : '',
          createdAt: now,
          updatedAt: now
        };
        list.push(created);
        saved = BOP.deepClone(created);
        appendConfigAudit(draft, opts.actorName || opts.actorRoleId || 'BR-02', 'BANK_CASH_MASTER', 'Created ' + created.kind + ' master ' + created.code + ' (' + created.name + ')');
      }
    });

    return ok({ master: saved });
  }

  function deactivateBankCashAccount(masterId, options) {
    const opts = options || {};
    const perm = assertAdminPermission(opts.actorRoleId, 'CONFIGURE');
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const list = (state.config && Array.isArray(state.config.bankCashAccounts)) ? state.config.bankCashAccounts : [];
    const target = list.find(function (a) { return a.id === masterId || a.code === masterId; });
    if (!target) return fail('Bank/Cash Account Master not found: ' + masterId);

    let updated = null;
    BOP.updateState(function (draft) {
      const item = draft.config.bankCashAccounts.find(function (a) { return a.id === target.id; });
      item.status = 'Inactive';
      item.isDefault = false;
      item.updatedAt = new Date().toISOString();
      updated = BOP.deepClone(item);
      appendConfigAudit(draft, opts.actorName || opts.actorRoleId || 'BR-02', 'BANK_CASH_MASTER', 'Deactivated ' + item.kind + ' master ' + item.code + ' (' + item.name + ')');
    });

    return ok({ master: updated });
  }

  function deleteBankCashAccount(masterId, options) {
    const opts = options || {};
    const perm = assertAdminPermission(opts.actorRoleId, 'CONFIGURE');
    if (!perm.ok) return perm;

    const state = BOP.getState();
    const list = (state.config && Array.isArray(state.config.bankCashAccounts)) ? state.config.bankCashAccounts : [];
    const target = list.find(function (a) { return a.id === masterId || a.code === masterId; });
    if (!target) return fail('Bank/Cash Account Master not found: ' + masterId);

    if (hasBankCashMasterHistory(target.id, state)) {
      return fail('Cannot hard-delete Bank/Cash Account Master "' + target.name + '" because IAS posting, OB, or settlement history exists. Deactivate it instead (CFG-028 / AC 23 / WF-CM16-11).');
    }

    BOP.updateState(function (draft) {
      draft.config.bankCashAccounts = draft.config.bankCashAccounts.filter(function (a) { return a.id !== target.id; });
      appendConfigAudit(draft, opts.actorName || opts.actorRoleId || 'BR-02', 'BANK_CASH_MASTER', 'Deleted unused master ' + target.code + ' (' + target.name + ')');
    });

    return ok({ deletedId: target.id });
  }

  /**
   * CM-10 (TMP-03 / NS-02): Routine Sales Counter product search — Active permanent catalogue products ONLY.
   * Excludes Temporary Saleable Items and Non-Saleable Items.
   */
  function searchRoutineCatalogProducts(query, stateOverride) {
    const st = stateOverride || BOP.getState();
    const q = String(query || '').trim().toLowerCase();
    return (st.products || []).filter(function (p) {
      if (!isPermanentProduct(p)) return false;
      if (p.status !== 'Active') return false;
      if (!q) return true;
      return (p.name && p.name.toLowerCase().indexOf(q) !== -1) ||
        (p.sku && p.sku.toLowerCase().indexOf(q) !== -1) ||
        (p.barcode && p.barcode.toLowerCase().indexOf(q) !== -1);
    });
  }

  /**
   * CM-10 (TMP-02 / TMP-06 / NS-02): Controlled Sales Counter route for Temporary Saleable Items.
   * Matches exact Temporary SKU, barcode, or temporary-item name lookup.
   * Excludes permanent products, Non-Saleable Items, and Closed items.
   */
  function lookupTemporarySaleableItem(query, stateOverride) {
    const st = stateOverride || BOP.getState();
    const q = String(query || '').trim().toLowerCase();
    return (st.products || []).filter(function (p) {
      if (p.itemType !== 'temporary_saleable') return false;
      if (p.status === 'Closed' || p.status === 'Inactive') return false;
      if (!q) return true;
      return (p.sku && p.sku.toLowerCase() === q) ||
        (p.barcode && p.barcode.toLowerCase() === q) ||
        (p.name && p.name.toLowerCase().indexOf(q) !== -1) ||
        (p.sku && p.sku.toLowerCase().indexOf(q) !== -1);
    });
  }

  /**
   * CM-15 (HGRN-13 / CJ-50): Retrieve Central Operations informational GRN notices.
   * Audience: BR-03 Operations Manager oversight, with BR-01 View.
   */
  function getCentralOpsNotices(options) {
    const opts = options || {};
    const perm = assertNotificationPermission(opts.actorRoleId, 'VIEW');
    if (!perm.ok) return perm;
    const role = opts.actorRoleId;
    if (role && ['BR-03', 'BR-01'].indexOf(role) === -1) {
      return ok([]);
    }
    const st = BOP.getState();
    const userId = opts.actorUserId || (st.session && st.session.activeUserId) || 'USR-001';
    const list = (st.centralOpsNotices || []).map(function (n) {
      return Object.assign({}, n, {
        isRead: Boolean(n.readBy && n.readBy[userId])
      });
    });
    return ok(list);
  }

  BOP.transactions = {
    isLocationStructurallyLocked: isLocationStructurallyLocked,
    updateOrganisationProfile: updateOrganisationProfile,
    createLocation: createLocation,
    updateLocation: updateLocation,
    toggleLocationStatus: toggleLocationStatus,
    hasProductTransactionalHistory: hasProductTransactionalHistory,
    createProduct: createProduct,
    updateProduct: updateProduct,
    toggleProductStatus: toggleProductStatus,
    isPermanentProduct: isPermanentProduct,
    isTemporarySaleableItem: isTemporarySaleableItem,
    isNonSaleableItem: isNonSaleableItem,
    getPermanentProducts: getPermanentProducts,
    getTemporaryProducts: getTemporaryProducts,
    getNonSaleableItems: getNonSaleableItems,
    createTemporarySaleableItem: createTemporarySaleableItem,
    createNonSaleableItem: createNonSaleableItem,
    closeTemporarySaleableItem: closeTemporarySaleableItem,
    promoteTemporaryToPermanent: promoteTemporaryToPermanent,
    NON_SALEABLE_CATEGORIES: NON_SALEABLE_CATEGORIES,
    createCategory: createCategory,
    createSupplier: createSupplier,
    updateSupplier: updateSupplier,
    toggleSupplierStatus: toggleSupplierStatus,
    getSupplierBalanceState: getSupplierBalanceState,
    canViewCustomers: canViewCustomers,
    createCustomer: createCustomer,
    updateCustomer: updateCustomer,
    toggleCustomerStatus: toggleCustomerStatus,
    getCustomerBalanceState: getCustomerBalanceState,
    getCustomerHistory: getCustomerHistory,
    simulateCustomerDuplicateMerge: simulateCustomerDuplicateMerge,
    createPurchaseOrder: createPurchaseOrder,
    updatePurchaseOrder: updatePurchaseOrder,
    submitPurchaseOrder: submitPurchaseOrder,
    approvePurchaseOrder: approvePurchaseOrder,
    rejectPurchaseOrder: rejectPurchaseOrder,
    cancelPurchaseOrder: cancelPurchaseOrder,
    saveDraftGRN: saveDraftGRN,
    completeGRN: completeGRN,
    approveGRN: approveGRN,
    rejectGRN: rejectGRN,
    returnRejectedGRNToDraft: returnRejectedGRNToDraft,
    correctCompletedGRN: correctCompletedGRN,
    evaluateGrnExceptions: evaluateGrnExceptions,
    markCentralOpsNoticeRead: markCentralOpsNoticeRead,
    getCentralOpsNotices: getCentralOpsNotices,
    searchRoutineCatalogProducts: searchRoutineCatalogProducts,
    lookupTemporarySaleableItem: lookupTemporarySaleableItem,
    cancelDraftGRN: cancelDraftGRN,
    reverseGRN: reverseGRN,
    getInventoryAvailability: getInventoryAvailability,
    reflectHeldSaleReserve: reflectHeldSaleReserve,
    reflectStockOperation: reflectStockOperation,
    adjustInventory: adjustInventory,
    createStockTransfer: createStockTransfer,
    cancelDraftTransfer: cancelDraftTransfer,
    dispatchStockTransfer: dispatchStockTransfer,
    receiveStockTransfer: receiveStockTransfer,
    closeTransferShortfall: closeTransferShortfall,
    createStockCount: createStockCount,
    completeStockCount: completeStockCount,
    createStockAdjustment: createStockAdjustment,
    postStockAdjustment: postStockAdjustment,
    recordDamagedDisposition: recordDamagedDisposition,
    CM08_ADJUSTMENT_REASONS: CM08_ADJUSTMENT_REASONS,
    canViewSales: canViewSales,
    canAccessPricingPolicyOps: canAccessPricingPolicyOps,
    getWorkingSellingPrice: getWorkingSellingPrice,
    getDiscountPolicy: getDiscountPolicy,
    changeSellingPrice: changeSellingPrice,
    proposePriceChange: proposePriceChange,
    maintainDiscountPolicy: maintainDiscountPolicy,
    proposeDiscountPolicyChange: proposeDiscountPolicyChange,
    approvePricingProposal: approvePricingProposal,
    completeSale: completeSale,
    saveEstimate: saveEstimate,
    holdSale: holdSale,
    releaseHeldSale: releaseHeldSale,
    getReturnableQuantities: getReturnableQuantities,
    initiateSalesReturn: initiateSalesReturn,
    cancelSalesReturnDraft: cancelSalesReturnDraft,
    completeSalesReturn: completeSalesReturn,
    processSalesReturn: processSalesReturn,
    recordExpense: recordExpense,
    markExpensePaid: markExpensePaid,
    recordPayment: recordPayment,
    recordSupplierPayment: recordSupplierPayment,
    getSupplierGrnPayables: getSupplierGrnPayables,
    recordCustomerReceipt: recordCustomerReceipt,
    recogniseSupplierPayableFromGrn: recogniseSupplierPayableFromGrn,
    computeGrnPayableAmount: computeGrnPayableAmount,
    assertFinancePermission: assertFinancePermission,
    validateFinancePaymentMode: validateFinancePaymentMode,
    blockSilentFinanceEdit: blockSilentFinanceEdit,
    blockInventoryCostEditFromCm12: blockInventoryCostEditFromCm12,
    getCustomerReceivables: getCustomerReceivables,
    getSupplierPayables: getSupplierPayables,
    getRefundRegister: getRefundRegister,
    getFinanceOverview: getFinanceOverview,
    CM12_EXPENSE_CATEGORIES: CM12_EXPENSE_CATEGORIES,
    CM12_ALLOWED_MODES: CM12_ALLOWED_MODES,
    assertPerformancePermission: assertPerformancePermission,
    assembleStorePnL: assembleStorePnL,
    assembleConsolidatedPnL: assembleConsolidatedPnL,
    assembleStoreComparison: assembleStoreComparison,
    getStoreInventoryContext: getStoreInventoryContext,
    getStoreTransactionHistory: getStoreTransactionHistory,
    exportPerformanceReport: exportPerformanceReport,
    blockCm13SourceMutation: blockCm13SourceMutation,
    assertReportingPermission: assertReportingPermission,
    assembleOrganisationDashboard: assembleOrganisationDashboard,
    assembleStoreDashboard: assembleStoreDashboard,
    assembleOperationalReport: assembleOperationalReport,
    presentProfitabilityReport: presentProfitabilityReport,
    exportOperationalReport: exportOperationalReport,
    maintainReportDefinition: maintainReportDefinition,
    publishOrgDashboard: publishOrgDashboard,
    blockCm14SourceMutation: blockCm14SourceMutation,
    assertNotificationPermission: assertNotificationPermission,
    getAttentionAlerts: getAttentionAlerts,
    markAlertRead: markAlertRead,
    markAlertUnread: markAlertUnread,
    getAlertSummaryForCm14: getAlertSummaryForCm14,
    maintainAlertRule: maintainAlertRule,
    approveAlertRules: approveAlertRules,
    blockCm15SourceMutation: blockCm15SourceMutation,
    assertAdminPermission: assertAdminPermission,
    updateConfiguration: updateConfiguration,
    assignUserRole: assignUserRole,
    getConfigAuditHistory: getConfigAuditHistory,
    getBankCashAccounts: getBankCashAccounts,
    getBankCashMasterCutoverReadiness: getBankCashMasterCutoverReadiness,
    hasBankCashMasterHistory: hasBankCashMasterHistory,
    upsertBankCashAccount: upsertBankCashAccount,
    deactivateBankCashAccount: deactivateBankCashAccount,
    deleteBankCashAccount: deleteBankCashAccount,
    modeToMasterKind: modeToMasterKind,
    resolveSettlementBankCashAccount: resolveSettlementBankCashAccount,
    CM16_ASSUMED_PAYMENT_MODES: CM16_ASSUMED_PAYMENT_MODES,
    generateBarcodes: generateBarcodes,
    printBarcodeIssuances: printBarcodeIssuances,
    reprintBarcode: reprintBarcode,
    resolveBarcode: resolveBarcode,
    recordBarcodePrint: recordBarcodePrint
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BOP.transactions;
  }
})(typeof window !== 'undefined' ? window : globalThis);
