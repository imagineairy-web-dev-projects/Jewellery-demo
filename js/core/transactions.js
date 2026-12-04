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
   * Save or update a Draft GRN (does NOT alter inventory).
   */
  function saveDraftGRN(input) {
    const state = BOP.getState();
    if (!input || !Array.isArray(input.items) || input.items.length === 0) {
      return fail('At least one product line is required to save a draft GRN.');
    }

    const locationId = input.locationId || 'LOC-WH-01';
    const supplier = (state.suppliers || []).find(function (s) { return s.id === input.supplierId; });
    const taxRate = input.taxRate !== undefined ? Number(input.taxRate) : Number(state.config.defaultTaxRatePct || 3);
    const calc = BOP.calculations.calculateGrnTotals(input.items, input.additionalCosts || 0, taxRate);

    let savedGrn = null;
    BOP.updateState(function (draft) {
      const existing = input.id ? draft.grns.find(function (g) { return g.id === input.id; }) : null;
      if (existing && existing.status === 'Completed') {
        throw new Error('Completed GRNs cannot be edited as draft.');
      }

      if (existing) {
        existing.date = input.date || existing.date;
        existing.supplierId = input.supplierId || existing.supplierId;
        existing.supplierName = supplier ? supplier.name : (input.supplierName || existing.supplierName);
        existing.invoiceNo = input.invoiceNo || '';
        existing.invoiceDate = input.invoiceDate || todayISO();
        existing.locationId = locationId;
        existing.locationName = getLocationName(draft, locationId);
        existing.employee = input.employee || existing.employee;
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
          status: 'Draft',
          items: calc.items,
          subtotal: calc.subtotal,
          additionalCosts: calc.additionalCosts,
          taxRate: calc.taxRate,
          taxAmount: calc.taxAmount,
          totalAmount: calc.totalAmount,
          completedAt: null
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
   * Complete a GRN (either by ID of an existing Draft GRN, or from a new GRN payload).
   * Guarantees inventory is updated exactly once.
   */
  function completeGRN(inputOrId) {
    const state = BOP.getState();
    let targetGrn = null;

    if (typeof inputOrId === 'string') {
      targetGrn = (state.grns || []).find(function (g) {
        return g.id === inputOrId || g.grnNumber === inputOrId;
      });
      if (!targetGrn) return fail('GRN not found: ' + inputOrId);
      if (targetGrn.status === 'Completed') {
        return fail('GRN ' + targetGrn.grnNumber + ' is already completed.');
      }
    } else if (inputOrId && typeof inputOrId === 'object') {
      if (inputOrId.id) {
        const existing = (state.grns || []).find(function (g) { return g.id === inputOrId.id; });
        if (existing && existing.status === 'Completed') {
          return fail('GRN ' + existing.grnNumber + ' is already completed.');
        }
      }
      if (!Array.isArray(inputOrId.items) || inputOrId.items.length === 0) {
        return fail('Cannot complete GRN without at least one product line.');
      }
      for (let i = 0; i < inputOrId.items.length; i++) {
        if (Number(inputOrId.items[i].qty || 0) <= 0) {
          return fail('All GRN items must have a received quantity greater than 0.');
        }
      }
    } else {
      return fail('Invalid GRN input.');
    }

    let completedGrn = null;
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
          status: 'Completed',
          items: calc.items,
          subtotal: calc.subtotal,
          additionalCosts: calc.additionalCosts,
          taxRate: calc.taxRate,
          taxAmount: calc.taxAmount,
          totalAmount: calc.totalAmount,
          completedAt: new Date().toISOString()
        };
        draft.grns.unshift(grn);
      } else {
        grn.date = payload.date || grn.date;
        grn.supplierId = payload.supplierId || grn.supplierId;
        grn.supplierName = supplier ? supplier.name : (payload.supplierName || grn.supplierName);
        grn.invoiceNo = payload.invoiceNo !== undefined ? payload.invoiceNo : grn.invoiceNo;
        grn.invoiceDate = payload.invoiceDate || grn.invoiceDate;
        grn.locationId = locationId;
        grn.locationName = getLocationName(draft, locationId);
        grn.items = calc.items;
        grn.subtotal = calc.subtotal;
        grn.additionalCosts = calc.additionalCosts;
        grn.taxRate = calc.taxRate;
        grn.taxAmount = calc.taxAmount;
        grn.totalAmount = calc.totalAmount;
        grn.status = 'Completed';
        grn.completedAt = new Date().toISOString();
      }

      let totalUnits = 0;
      for (let i = 0; i < grn.items.length; i++) {
        const line = grn.items[i];
        const prod = draft.products.find(function (p) { return p.sku === line.sku || p.id === line.productId; });
        const productId = prod ? prod.id : line.productId;
        const sku = prod ? prod.sku : line.sku;
        const invRec = findOrCreateInventoryRecord(draft, sku, productId, grn.locationId);

        invRec.available += line.qty;
        invRec.costLots.push({
          lotId: 'LOT-' + grn.grnNumber + '-' + (i + 1),
          grnNumber: grn.grnNumber,
          date: grn.date,
          unitCost: line.landedUnitCost,
          qtyRemaining: line.qty
        });

        totalUnits += line.qty;
        addMovement(draft, {
          date: grn.date,
          type: 'GRN_RECEIPT',
          reference: grn.grnNumber,
          sku: sku,
          locationId: grn.locationId,
          qtyChange: line.qty,
          bucket: 'available',
          note: 'Received from ' + grn.supplierName
        });
      }

      // Update linked PO fulfillment if applicable
      if (grn.poId || grn.poNumber) {
        const po = draft.purchaseOrders.find(function (p) {
          return p.id === grn.poId || p.poNumber === grn.poNumber;
        });
        if (po) {
          let allFulfilled = true;
          let anyReceived = false;
          for (let j = 0; j < po.items.length; j++) {
            const poLine = po.items[j];
            const match = grn.items.find(function (gi) { return gi.sku === poLine.sku; });
            if (match) {
              poLine.receivedQty = Number(poLine.receivedQty || 0) + match.qty;
            }
            if (poLine.receivedQty > 0) anyReceived = true;
            if (poLine.receivedQty < poLine.orderedQty) allFulfilled = false;
          }
          po.status = allFulfilled ? 'Completed' : (anyReceived ? 'Partially Received' : po.status);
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

      completedGrn = grn;
    });

    return ok(completedGrn);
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

  /**
   * Create a Draft Stock Transfer.
   */
  function createStockTransfer(input) {
    const state = BOP.getState();
    if (!input || !input.fromLocationId || !input.toLocationId) {
      return fail('Source and destination locations are required.');
    }
    if (input.fromLocationId === input.toLocationId) {
      return fail('Source and destination locations must be different.');
    }
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail('At least one item is required for a stock transfer.');
    }

    for (let i = 0; i < input.items.length; i++) {
      const item = input.items[i];
      if (Number(item.qty || 0) <= 0) {
        return fail('Transfer quantity must be greater than 0.');
      }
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
        createdBy: input.user || 'Demo User',
        notes: input.notes || '',
        items: input.items.map(function (it) {
          const prod = draft.products.find(function (p) { return p.sku === it.sku; });
          return {
            productId: prod ? prod.id : it.productId,
            sku: it.sku,
            name: prod ? prod.name : (it.name || it.sku),
            qty: Number(it.qty),
            receivedQty: 0,
            unitCost: prod ? Number(prod.landedCost || prod.purchaseCost || 0) : 0
          };
        })
      };
      draft.stockTransfers.unshift(created);
    });

    return ok(created);
  }

  /**
   * Dispatch a Draft Stock Transfer: reduces source available, increases destination inTransit.
   * Total organisational stock remains unchanged.
   */
  function dispatchStockTransfer(transferId, user) {
    const state = BOP.getState();
    const trf = (state.stockTransfers || []).find(function (t) {
      return t.id === transferId || t.transferNumber === transferId;
    });
    if (!trf) return fail('Stock transfer not found: ' + transferId);
    if (trf.status !== 'Draft') {
      return fail('Only Draft transfers can be dispatched (current status: ' + trf.status + ').');
    }

    for (let i = 0; i < trf.items.length; i++) {
      const it = trf.items[i];
      const avail = BOP.calculations.getStockSummary(state, { sku: it.sku, locationId: trf.fromLocationId }).available;
      if (avail < it.qty) {
        return fail('Insufficient available stock for ' + it.sku + ' at ' + trf.fromLocationName + '.');
      }
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.stockTransfers.find(function (t) { return t.id === trf.id; });
      let totalQty = 0;

      for (let i = 0; i < target.items.length; i++) {
        const line = target.items[i];
        const srcInv = findOrCreateInventoryRecord(draft, line.sku, line.productId, target.fromLocationId);
        const dstInv = findOrCreateInventoryRecord(draft, line.sku, line.productId, target.toLocationId);

        const fifoCost = consumeFifoLots(srcInv, line.qty, line.unitCost);
        line.unitCost = line.qty > 0 ? BOP.calculations.round2(fifoCost / line.qty) : line.unitCost;

        srcInv.available -= line.qty;
        dstInv.inTransit += line.qty;
        totalQty += line.qty;

        addMovement(draft, {
          date: todayISO(),
          type: 'TRANSFER_OUT',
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
          reference: target.transferNumber,
          sku: line.sku,
          locationId: target.toLocationId,
          qtyChange: line.qty,
          bucket: 'inTransit',
          note: 'In transit from ' + target.fromLocationName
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
   * Receive an In-Transit Stock Transfer at destination.
   * Moves inTransit -> available (and damaged if shortages/damages reported).
   */
  function receiveStockTransfer(transferId, receivedItemsOpt, user) {
    const state = BOP.getState();
    const trf = (state.stockTransfers || []).find(function (t) {
      return t.id === transferId || t.transferNumber === transferId;
    });
    if (!trf) return fail('Stock transfer not found: ' + transferId);
    if (trf.status !== 'In Transit') {
      return fail('Only In Transit transfers can be received (current status: ' + trf.status + ').');
    }

    let updated = null;
    BOP.updateState(function (draft) {
      const target = draft.stockTransfers.find(function (t) { return t.id === trf.id; });
      let totalReceived = 0;

      for (let i = 0; i < target.items.length; i++) {
        const line = target.items[i];
        const override = Array.isArray(receivedItemsOpt)
          ? receivedItemsOpt.find(function (r) { return r.sku === line.sku; })
          : null;
        const recQty = override && override.receivedQty !== undefined ? Number(override.receivedQty) : line.qty;
        const dmgQty = override && override.damagedQty !== undefined ? Number(override.damagedQty) : 0;

        if (recQty + dmgQty > line.qty) {
          throw new Error('Received + damaged quantity cannot exceed dispatched quantity for ' + line.sku);
        }

        const dstInv = findOrCreateInventoryRecord(draft, line.sku, line.productId, target.toLocationId);
        dstInv.inTransit = Math.max(0, dstInv.inTransit - line.qty);
        dstInv.available += recQty;
        if (dmgQty > 0) {
          dstInv.damaged += dmgQty;
        }
        if (recQty > 0) {
          dstInv.costLots.push({
            lotId: 'LOT-' + target.transferNumber + '-' + (i + 1),
            grnNumber: target.transferNumber,
            date: todayISO(),
            unitCost: line.unitCost,
            qtyRemaining: recQty
          });
        }

        line.receivedQty = recQty;
        line.damagedQty = dmgQty;
        totalReceived += recQty;

        addMovement(draft, {
          date: todayISO(),
          type: 'TRANSFER_IN',
          reference: target.transferNumber,
          sku: line.sku,
          locationId: target.toLocationId,
          qtyChange: recQty,
          bucket: 'available',
          note: 'Received from ' + target.fromLocationName
        });
      }

      target.status = 'Received';
      target.receivedAt = new Date().toISOString();
      if (user) target.receivedBy = user;

      addActivity(draft, {
        type: 'Transfer',
        reference: target.transferNumber,
        date: todayISO(),
        locationId: target.toLocationId,
        locationName: target.toLocationName,
        status: 'Received',
        summary: 'Received ' + totalReceived + ' units from ' + target.fromLocationName
      });

      updated = target;
    });

    return ok(updated);
  }

  /**
   * Complete a Sale at a retail store.
   * Validates available stock, deducts FIFO COGS, updates inventory, records invoice & payments.
   */
  function completeSale(input) {
    const state = BOP.getState();
    if (!input || !input.locationId) return fail('Store location is required.');
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail('Cart is empty. Add at least one product.');
    }
    if (input.invoiceNumber) {
      const dup = (state.sales || []).find(function (s) { return s.invoiceNumber === input.invoiceNumber; });
      if (dup) return fail('Duplicate invoice reference: ' + input.invoiceNumber);
    }

    for (let i = 0; i < input.items.length; i++) {
      const line = input.items[i];
      const qty = Number(line.qty || 0);
      if (qty <= 0) return fail('Item quantity must be greater than 0.');
      const avail = BOP.calculations.getStockSummary(state, { sku: line.sku, locationId: input.locationId }).available;
      if (avail < qty) {
        return fail('Insufficient stock for ' + line.sku + ' at ' + getLocationName(state, input.locationId) + ' (Available: ' + avail + ').');
      }
    }

    const taxRate = input.taxRate !== undefined ? Number(input.taxRate) : Number(state.config.defaultTaxRatePct || 3);
    const totals = BOP.calculations.calculateSaleTotals(
      input.items,
      input.discountInput || input.discountAmount || 0,
      input.discountMode || 'AMOUNT',
      taxRate
    );

    const maxDiscPct = Number(state.config.maxDiscountPct || 15);
    if (!input.allowDiscountOverride && totals.grossSales > 0) {
      const actualPct = (totals.discountAmount / totals.grossSales) * 100;
      if (actualPct > maxDiscPct + 0.01) {
        return fail('Discount exceeds configured demo limit of ' + maxDiscPct + '%.');
      }
    }

    let createdSale = null;
    BOP.updateState(function (draft) {
      const invoiceNumber = input.invoiceNumber || nextDraftRef(draft, 'INV-2026', 'INV-2026', 4);
      const cust = input.customerId ? draft.customers.find(function (c) { return c.id === input.customerId; }) : null;
      const customerName = cust ? cust.name : (input.customerName || 'Walk-in Customer');
      const saleDate = input.date || todayISO();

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
        invRec.available -= qty;

        cogsTotal = BOP.calculations.round2(cogsTotal + lineCogs);
        totalUnits += qty;

        addMovement(draft, {
          date: saleDate,
          type: 'SALE',
          reference: invoiceNumber,
          sku: sku,
          locationId: input.locationId,
          qtyChange: -qty,
          bucket: 'available',
          note: 'Sold to ' + customerName
        });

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

      const paymentsInput = Array.isArray(input.paymentBreakdown) && input.paymentBreakdown.length > 0
        ? input.paymentBreakdown
        : [{ mode: input.paymentMode || 'Cash', amount: totals.grandTotal }];

      let amountPaid = 0;
      for (let p = 0; p < paymentsInput.length; p++) {
        const payAmt = BOP.calculations.round2(paymentsInput[p].amount || 0);
        if (payAmt > 0) {
          amountPaid = BOP.calculations.round2(amountPaid + payAmt);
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
            mode: paymentsInput[p].mode || 'Cash',
            amount: payAmt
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
        salesperson: input.salesperson || 'Demo Sales',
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
        paymentBreakdown: paymentsInput
      };

      draft.sales.unshift(createdSale);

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

    return ok(createdSale);
  }

  /**
   * Process a Sales Return against an existing completed sale.
   * Damaged or Hold returned goods do NOT become available automatically.
   * Refunds are recorded as cash outflows without double-reducing revenue.
   */
  function processSalesReturn(input) {
    const state = BOP.getState();
    if (!input || (!input.saleId && !input.invoiceNumber)) {
      return fail('Original sale reference is required for a sales return.');
    }
    const origSale = (state.sales || []).find(function (s) {
      return s.id === input.saleId || s.invoiceNumber === input.invoiceNumber;
    });
    if (!origSale) return fail('Original sale not found.');
    if (!Array.isArray(input.items) || input.items.length === 0) {
      return fail('At least one returned item is required.');
    }

    const condition = input.condition || 'Hold';
    const restockBucket = condition === 'Resalable' ? 'available' : (condition === 'Damaged' ? 'damaged' : 'hold');
    const restockStatus = condition === 'Resalable' ? 'Available' : (condition === 'Damaged' ? 'Damaged' : 'Hold');

    // Check previously returned quantities for this invoice
    const priorReturns = (state.salesReturns || []).filter(function (r) {
      return r.invoiceNumber === origSale.invoiceNumber;
    });

    for (let i = 0; i < input.items.length; i++) {
      const retLine = input.items[i];
      const retQty = Number(retLine.qty || 0);
      if (retQty <= 0) return fail('Return quantity must be greater than 0.');
      const soldLine = origSale.items.find(function (sl) { return sl.sku === retLine.sku; });
      if (!soldLine) return fail('SKU ' + retLine.sku + ' was not on invoice ' + origSale.invoiceNumber + '.');

      let alreadyReturned = 0;
      for (let pr = 0; pr < priorReturns.length; pr++) {
        const match = (priorReturns[pr].items || []).find(function (pi) { return pi.sku === retLine.sku; });
        if (match) alreadyReturned += Number(match.qty || 0);
      }
      if (alreadyReturned + retQty > soldLine.qty) {
        return fail('Return quantity exceeds remaining returnable quantity for ' + retLine.sku + '.');
      }
    }

    let createdReturn = null;
    BOP.updateState(function (draft) {
      const returnNumber = nextDraftRef(draft, 'RET-2026', 'RET-2026', 4);
      const retDate = input.date || todayISO();
      let netReturnAmount = 0;

      const preparedItems = input.items.map(function (it) {
        const soldLine = origSale.items.find(function (sl) { return sl.sku === it.sku; });
        const qty = Number(it.qty);
        const lineRetAmt = BOP.calculations.round2(qty * soldLine.unitPrice);
        netReturnAmount = BOP.calculations.round2(netReturnAmount + lineRetAmt);

        const invRec = findOrCreateInventoryRecord(draft, soldLine.sku, soldLine.productId, origSale.locationId);
        invRec[restockBucket] += qty;

        if (restockBucket === 'available') {
          invRec.costLots.push({
            lotId: 'LOT-' + returnNumber + '-' + soldLine.sku,
            grnNumber: returnNumber,
            date: retDate,
            unitCost: soldLine.unitCost,
            qtyRemaining: qty
          });
        }

        addMovement(draft, {
          date: retDate,
          type: 'SALES_RETURN',
          reference: returnNumber,
          sku: soldLine.sku,
          locationId: origSale.locationId,
          qtyChange: qty,
          bucket: restockBucket,
          note: 'Return (' + condition + ') against ' + origSale.invoiceNumber
        });

        return {
          productId: soldLine.productId,
          sku: soldLine.sku,
          name: soldLine.name,
          qty: qty,
          unitPrice: soldLine.unitPrice,
          unitCost: soldLine.unitCost,
          returnAmount: lineRetAmt
        };
      });

      const taxRefundAmount = BOP.calculations.round2((netReturnAmount * Number(origSale.taxRate || 0)) / 100);
      const totalRefundAmount = BOP.calculations.round2(netReturnAmount + taxRefundAmount);

      createdReturn = {
        id: returnNumber,
        returnNumber: returnNumber,
        date: retDate,
        saleId: origSale.id,
        invoiceNumber: origSale.invoiceNumber,
        locationId: origSale.locationId,
        locationName: origSale.locationName,
        customerId: origSale.customerId,
        customerName: origSale.customerName,
        reason: input.reason || 'Customer return',
        condition: condition,
        restockStatus: restockStatus,
        items: preparedItems,
        netReturnAmount: netReturnAmount,
        taxRefundAmount: taxRefundAmount,
        totalRefundAmount: totalRefundAmount,
        refundMode: input.refundMode || 'Cash'
      };

      draft.salesReturns.unshift(createdReturn);

      if (totalRefundAmount > 0) {
        const payNo = nextDraftRef(draft, 'PAY-2026', 'PAY-2026', 4);
        draft.payments.unshift({
          id: payNo,
          paymentNumber: payNo,
          date: retDate,
          type: 'Sales Refund',
          direction: 'Outflow',
          partyId: origSale.customerId,
          partyName: origSale.customerName,
          referenceNumber: returnNumber,
          locationId: origSale.locationId,
          mode: createdReturn.refundMode,
          amount: totalRefundAmount
        });
      }

      addActivity(draft, {
        type: 'Return',
        reference: returnNumber,
        date: retDate,
        locationId: origSale.locationId,
        locationName: origSale.locationName,
        status: restockStatus,
        summary: 'Return against ' + origSale.invoiceNumber + ' (' + condition + ', ' + BOP.calculations.formatCurrency(totalRefundAmount) + ' refunded)'
      });
    });

    return ok(createdReturn);
  }

  /**
   * Record a Store or Head Office expense.
   */
  function recordExpense(input) {
    if (!input || Number(input.amount || 0) <= 0) {
      return fail('Expense amount must be greater than 0.');
    }
    if (!input.category) return fail('Expense category is required.');
    const locationId = input.locationId || 'HEAD_OFFICE';
    const scope = locationId === 'HEAD_OFFICE' ? 'Head Office' : 'Store';

    let created = null;
    BOP.updateState(function (draft) {
      const expNo = nextDraftRef(draft, 'EXP-2026', 'EXP-2026', 4);
      const locName = getLocationName(draft, locationId);
      created = {
        id: expNo,
        expenseNumber: expNo,
        date: input.date || todayISO(),
        scope: scope,
        locationId: locationId,
        locationName: locName,
        category: input.category,
        description: input.description || input.category,
        amount: BOP.calculations.round2(input.amount),
        mode: input.mode || 'Cash',
        recordedBy: input.recordedBy || 'Demo User'
      };
      draft.expenses.unshift(created);

      addActivity(draft, {
        type: 'Expense',
        reference: expNo,
        date: created.date,
        locationId: locationId,
        locationName: locName,
        status: scope,
        summary: scope + ' expense: ' + created.category + ' (' + BOP.calculations.formatCurrency(created.amount) + ')'
      });
    });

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

  /**
   * Record Barcode Print / Reprint without altering inventory quantities.
   */
  function recordBarcodePrint(input) {
    if (!input || !Array.isArray(input.items) || input.items.length === 0) {
      return fail('Select at least one item to print barcodes.');
    }

    const records = [];
    BOP.updateState(function (draft) {
      let totalLabels = 0;
      for (let i = 0; i < input.items.length; i++) {
        const it = input.items[i];
        const copies = Math.max(1, Number(it.copies || 1));
        totalLabels += copies;
        const rec = {
          id: nextDraftRef(draft, 'BC', 'BC', 3),
          date: todayISO(),
          grnNumber: input.grnNumber || null,
          sku: it.sku,
          productName: it.name || it.description || it.sku,
          barcode: it.barcode,
          copies: copies,
          template: input.template || 'Jewellery Hang Tag (38x25mm)',
          printedBy: input.user || 'Demo User',
          action: input.action || 'Print'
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

  BOP.transactions = {
    saveDraftGRN: saveDraftGRN,
    completeGRN: completeGRN,
    adjustInventory: adjustInventory,
    createStockTransfer: createStockTransfer,
    dispatchStockTransfer: dispatchStockTransfer,
    receiveStockTransfer: receiveStockTransfer,
    completeSale: completeSale,
    processSalesReturn: processSalesReturn,
    recordExpense: recordExpense,
    recordPayment: recordPayment,
    recordBarcodePrint: recordBarcodePrint
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BOP.transactions;
  }
})(typeof window !== 'undefined' ? window : globalThis);
