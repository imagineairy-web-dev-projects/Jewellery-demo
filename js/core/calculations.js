/**
 * BOP Central Business Calculations (Calcutta Jewellers Prototype)
 * Pure, reusable calculation utilities shared across all screens and reports.
 */
(function (root) {
  'use strict';

  const BOP = (root.BOP = root.BOP || {});

  function round2(n) {
    return Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
  }

  function formatCurrency(val, symbol) {
    const sym = symbol || '₹';
    const num = Number(val || 0);
    return sym + num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function inDateRange(dateStr, fromDate, toDate) {
    if (!dateStr) return true;
    if (fromDate && dateStr < fromDate) return false;
    if (toDate && dateStr > toDate) return false;
    return true;
  }

  /**
   * Summarizes stock quantities for a SKU, a location, or the whole organisation.
   */
  function getStockSummary(state, filters) {
    const f = filters || {};
    const rows = (state.inventory || []).filter(function (rec) {
      if (f.sku && rec.sku !== f.sku) return false;
      if (f.locationId && rec.locationId !== f.locationId) return false;
      return true;
    });

    const summary = {
      available: 0,
      reserved: 0,
      inTransit: 0,
      damaged: 0,
      hold: 0,
      totalOnHand: 0,
      totalOrg: 0
    };

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      summary.available += Number(r.available || 0);
      summary.reserved += Number(r.reserved || 0);
      summary.inTransit += Number(r.inTransit || 0);
      summary.damaged += Number(r.damaged || 0);
      summary.hold += Number(r.hold || 0);
    }

    summary.totalOnHand = summary.available + summary.reserved + summary.damaged + summary.hold;
    summary.totalOrg = summary.totalOnHand + summary.inTransit;
    return summary;
  }

  /**
   * Purchase line total helper.
   */
  function calculatePurchaseLineTotal(qty, unitCost, discountAmt) {
    const q = Math.max(0, Number(qty || 0));
    const c = Math.max(0, Number(unitCost || 0));
    const d = Math.max(0, Number(discountAmt || 0));
    return round2(Math.max(0, q * c - d));
  }

  /**
   * Calculates GRN subtotal, tax, total, and proportional landed cost per unit.
   * Tax is applied on (subtotal) per configurable demo settings; additionalCosts are allocated to landed unit cost.
   */
  function calculateGrnTotals(items, additionalCosts, taxRatePct) {
    const list = Array.isArray(items) ? items : [];
    const extra = Math.max(0, Number(additionalCosts || 0));
    const taxRate = Math.max(0, Number(taxRatePct !== undefined ? taxRatePct : 3));

    let subtotal = 0;
    const prepared = list.map(function (item) {
      const qty = Math.max(0, Number(item.qty || 0));
      const unitCost = Math.max(0, Number(item.unitCost !== undefined ? item.unitCost : item.rate || 0));
      const amount = round2(qty * unitCost);
      subtotal = round2(subtotal + amount);
      return Object.assign({}, item, {
        qty: qty,
        unitCost: unitCost,
        amount: amount
      });
    });

    const itemsWithLandedCost = prepared.map(function (item) {
      let allocatedExtra = 0;
      if (subtotal > 0 && extra > 0) {
        allocatedExtra = (item.amount / subtotal) * extra;
      }
      const landedUnitCost = item.qty > 0
        ? round2(item.unitCost + allocatedExtra / item.qty)
        : item.unitCost;
      return Object.assign({}, item, {
        landedUnitCost: landedUnitCost
      });
    });

    const taxAmount = round2((subtotal * taxRate) / 100);
    const totalAmount = round2(subtotal + extra + taxAmount);

    return {
      subtotal: subtotal,
      additionalCosts: round2(extra),
      taxRate: taxRate,
      taxAmount: taxAmount,
      totalAmount: totalAmount,
      items: itemsWithLandedCost
    };
  }

  /**
   * FIFO Inventory Valuation based on remaining costLots.
   */
  function calculateInventoryValuation(state, filters) {
    const f = filters || {};
    const rows = (state.inventory || []).filter(function (rec) {
      if (f.sku && rec.sku !== f.sku) return false;
      if (f.locationId && rec.locationId !== f.locationId) return false;
      return true;
    });

    let totalUnits = 0;
    let totalValue = 0;
    let fifoLotsCount = 0;

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const lots = Array.isArray(r.costLots) ? r.costLots : [];
      for (let j = 0; j < lots.length; j++) {
        const lot = lots[j];
        const qty = Number(lot.qtyRemaining || 0);
        if (qty > 0) {
          totalUnits += qty;
          totalValue += qty * Number(lot.unitCost || 0);
          fifoLotsCount++;
        }
      }
    }

    return {
      totalUnits: totalUnits,
      totalValue: round2(totalValue),
      fifoLotsCount: fifoLotsCount
    };
  }

  /**
   * Calculates selling price, discount, net sales (excluding tax), tax, and grand total.
   * discountMode: 'AMOUNT' (default) or 'PERCENT'
   */
  function calculateSaleTotals(items, discountInput, discountMode, taxRatePct) {
    const list = Array.isArray(items) ? items : [];
    const taxRate = Math.max(0, Number(taxRatePct !== undefined ? taxRatePct : 3));
    let grossSales = 0;

    for (let i = 0; i < list.length; i++) {
      const it = list[i];
      const qty = Math.max(0, Number(it.qty || 0));
      const price = Math.max(0, Number(it.unitPrice !== undefined ? it.unitPrice : it.sellingPrice || 0));
      grossSales = round2(grossSales + qty * price);
    }

    const rawDisc = Math.max(0, Number(discountInput || 0));
    let discountAmount = discountMode === 'PERCENT'
      ? round2((grossSales * Math.min(100, rawDisc)) / 100)
      : round2(rawDisc);

    if (discountAmount > grossSales) {
      discountAmount = grossSales;
    }

    const netSales = round2(grossSales - discountAmount);
    const taxAmount = round2((netSales * taxRate) / 100);
    const grandTotal = round2(netSales + taxAmount);

    return {
      grossSales: grossSales,
      discountAmount: discountAmount,
      netSales: netSales,
      taxRate: taxRate,
      taxAmount: taxAmount,
      grandTotal: grandTotal
    };
  }

  /**
   * Summarizes expenses, keeping Store expenses and Head Office expenses distinct.
   */
  function calculateExpensesSummary(state, filters) {
    const f = filters || {};
    const list = (state.expenses || []).filter(function (exp) {
      if (f.locationId && exp.locationId !== f.locationId) return false;
      if (f.scope && exp.scope !== f.scope) return false;
      if (!inDateRange(exp.date, f.fromDate, f.toDate)) return false;
      return true;
    });

    let storeExpenses = 0;
    let headOfficeExpenses = 0;
    const byCategory = {};

    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const amt = Number(e.amount || 0);
      if (e.locationId === 'HEAD_OFFICE' || e.scope === 'Head Office') {
        headOfficeExpenses = round2(headOfficeExpenses + amt);
      } else {
        storeExpenses = round2(storeExpenses + amt);
      }
      const cat = e.category || 'Other';
      byCategory[cat] = round2((byCategory[cat] || 0) + amt);
    }

    return {
      storeExpenses: storeExpenses,
      headOfficeExpenses: headOfficeExpenses,
      totalExpenses: round2(storeExpenses + headOfficeExpenses),
      byCategory: byCategory
    };
  }

  /**
   * Store-wise Profit & Loss (Blueprint Section 8.4):
   * Net Sales = Gross Sales - Discounts - Sales Returns (tax excluded)
   * Gross Profit = Net Sales - COGS
   * Operating Profit = Gross Profit - Store Expenses - Allocated Head-Office Expenses
   */
  function calculateStoreProfitability(state, locationId, options) {
    const opts = options || {};
    const loc = (state.locations || []).find(function (l) { return l.id === locationId; });
    const storeCount = (state.locations || []).filter(function (l) {
      return l.type === 'Store' && l.status === 'Active';
    }).length || 1;

    const storeSales = (state.sales || []).filter(function (s) {
      const compDate = s.completedAt ? String(s.completedAt).slice(0, 10) : s.date;
      return s.locationId === locationId &&
        s.status === 'Completed' &&
        inDateRange(compDate, opts.fromDate, opts.toDate);
    });

    const storeReturns = (state.salesReturns || []).filter(function (r) {
      const compDate = r.completedAt ? String(r.completedAt).slice(0, 10) : r.date;
      return r.locationId === locationId &&
        (!r.status || r.status === 'Completed') &&
        inDateRange(compDate, opts.fromDate, opts.toDate);
    });

    let grossSales = 0;
    let discounts = 0;
    let taxCollected = 0;
    let cogs = 0;

    for (let i = 0; i < storeSales.length; i++) {
      const s = storeSales[i];
      grossSales = round2(grossSales + Number(s.grossSales || 0));
      discounts = round2(discounts + Number(s.discountAmount || 0));
      taxCollected = round2(taxCollected + Number(s.taxAmount || 0));
      cogs = round2(cogs + Number(s.cogsTotal || 0));
    }

    let returnsNet = 0;
    let returnedCogs = 0;
    for (let j = 0; j < storeReturns.length; j++) {
      const r = storeReturns[j];
      returnsNet = round2(returnsNet + Number(r.netReturnAmount || 0));
      if (r.restockStatus === 'Available') {
        const rItems = r.items || [];
        for (let k = 0; k < rItems.length; k++) {
          returnedCogs = round2(returnedCogs + Number(rItems[k].qty || 0) * Number(rItems[k].unitCost || 0));
        }
      }
    }

    const netSales = round2(grossSales - discounts - returnsNet);
    const netCogs = round2(Math.max(0, cogs - returnedCogs));
    const grossProfit = round2(netSales - netCogs);
    const grossMarginPct = netSales !== 0 ? round2((grossProfit / netSales) * 100) : null;

    const expSummary = calculateExpensesSummary(state, {
      locationId: locationId,
      fromDate: opts.fromDate,
      toDate: opts.toDate
    });

    let allocatedHoExpenses = 0;
    if (opts.allocateHoExpenses && opts.explicitAllocationBasis) {
      const hoSummary = calculateExpensesSummary(state, {
        locationId: 'HEAD_OFFICE',
        fromDate: opts.fromDate,
        toDate: opts.toDate
      });
      allocatedHoExpenses = round2(hoSummary.headOfficeExpenses / storeCount);
    }

    // Provisional CM-08 write-off / damaged disposition loss (CJ-21 Open)
    const writeOffLoss = round2((state.damagedDispositions || [])
      .filter(function (d) {
        return d.locationId === locationId &&
          d.status === 'Posted' &&
          inDateRange(d.date, opts.fromDate, opts.toDate);
      })
      .reduce(function (sum, d) { return sum + Number(d.costValue || 0); }, 0));

    const operatingProfit = round2(grossProfit - expSummary.storeExpenses - allocatedHoExpenses);
    const invoiceCount = storeSales.length;
    const avgTransactionValue = invoiceCount > 0 ? round2(netSales / invoiceCount) : 0;

    return {
      locationId: locationId,
      locationName: loc ? loc.name : locationId,
      invoiceCount: invoiceCount,
      avgTransactionValue: avgTransactionValue,
      grossSales: grossSales,
      discounts: discounts,
      returns: returnsNet,
      netSales: netSales,
      taxCollected: taxCollected,
      cogs: netCogs,
      grossProfit: grossProfit,
      grossMarginPct: grossMarginPct,
      storeExpenses: expSummary.storeExpenses,
      allocatedHoExpenses: allocatedHoExpenses,
      writeOffLoss: writeOffLoss,
      operatingProfit: operatingProfit
    };
  }

  /**
   * Consolidated Organisational P&L across all retail stores + separate Head Office expenses.
   * Transfers are never counted as purchases or sales.
   */
  function calculateConsolidatedProfitability(state, options) {
    const opts = options || {};
    const stores = (state.locations || []).filter(function (l) {
      return l.type === 'Store';
    });

    const storeBreakdown = stores.map(function (st) {
      return calculateStoreProfitability(state, st.id, Object.assign({}, opts, { allocateHoExpenses: false }));
    });

    const hoExpenses = calculateExpensesSummary(state, {
      locationId: 'HEAD_OFFICE',
      fromDate: opts.fromDate,
      toDate: opts.toDate
    }).headOfficeExpenses;

    const totals = {
      invoiceCount: 0,
      grossSales: 0,
      discounts: 0,
      returns: 0,
      netSales: 0,
      taxCollected: 0,
      cogs: 0,
      grossProfit: 0,
      storeExpenses: 0,
      headOfficeExpenses: hoExpenses,
      operatingProfit: 0
    };

    for (let i = 0; i < storeBreakdown.length; i++) {
      const b = storeBreakdown[i];
      totals.invoiceCount += b.invoiceCount;
      totals.grossSales = round2(totals.grossSales + b.grossSales);
      totals.discounts = round2(totals.discounts + b.discounts);
      totals.returns = round2(totals.returns + b.returns);
      totals.netSales = round2(totals.netSales + b.netSales);
      totals.taxCollected = round2(totals.taxCollected + b.taxCollected);
      totals.cogs = round2(totals.cogs + b.cogs);
      totals.grossProfit = round2(totals.grossProfit + b.grossProfit);
      totals.storeExpenses = round2(totals.storeExpenses + b.storeExpenses);
    }

    totals.grossMarginPct = totals.netSales !== 0 ? round2((totals.grossProfit / totals.netSales) * 100) : null;
    totals.avgTransactionValue = totals.invoiceCount > 0 ? round2(totals.netSales / totals.invoiceCount) : 0;
    totals.operatingProfit = round2(totals.grossProfit - totals.storeExpenses - totals.headOfficeExpenses);

    return {
      totals: totals,
      stores: storeBreakdown
    };
  }

  /**
   * CM-12 (OF-023c, OF-025): Operational Cash-Flow Summary.
   * Aggregates true cash movements over a period:
   * - Inflows: Posted Sales Receipts / Customer Receipts
   * - Outflows: Posted Supplier Payments, Sales Refunds, and PAID Expenses ONLY.
   * Unpaid expenses are explicitly excluded from cash-out (OFV-009b).
   * Not bank reconciliation, not GL, not P&L.
   */
  function calculateOpsCashFlow(state, filters) {
    const f = filters || {};
    const payments = (state.payments || []).filter(function (p) {
      if (p.status === 'Cancelled' || p.status === 'Draft') return false;
      if (f.locationId && p.locationId !== f.locationId) return false;
      if (f.mode && String(p.mode || '').toLowerCase() !== String(f.mode).toLowerCase()) return false;
      if (!inDateRange(p.date, f.fromDate, f.toDate)) return false;
      return true;
    });

    const expenses = (state.expenses || []).filter(function (e) {
      if (e.status === 'Cancelled' || e.status === 'Draft') return false;
      if (f.locationId && e.locationId !== f.locationId) return false;
      if (!inDateRange(e.paymentStatus === 'Paid' ? (e.paymentDate || e.date) : e.date, f.fromDate, f.toDate)) return false;
      return true;
    });

    let receiptsIn = 0;
    let supplierPaymentsOut = 0;
    let refundsOut = 0;
    let paidExpensesOut = 0;
    let unpaidExpensesExcluded = 0;
    const byMode = {};

    function addMode(mode, dir, amt) {
      const m = mode || 'Other';
      if (!byMode[m]) byMode[m] = { inflow: 0, outflow: 0, net: 0 };
      if (dir === 'Inflow') {
        byMode[m].inflow = round2(byMode[m].inflow + amt);
      } else {
        byMode[m].outflow = round2(byMode[m].outflow + amt);
      }
      byMode[m].net = round2(byMode[m].inflow - byMode[m].outflow);
    }

    for (let i = 0; i < payments.length; i++) {
      const p = payments[i];
      const amt = round2(p.amount || 0);
      if (p.direction === 'Inflow' || p.type === 'Sales Receipt' || p.type === 'Customer Receipt') {
        receiptsIn = round2(receiptsIn + amt);
        addMode(p.mode, 'Inflow', amt);
      } else if (p.type === 'Supplier Payment') {
        supplierPaymentsOut = round2(supplierPaymentsOut + amt);
        addMode(p.mode, 'Outflow', amt);
      } else if (p.type === 'Sales Refund') {
        refundsOut = round2(refundsOut + amt);
        addMode(p.mode, 'Outflow', amt);
      } else if (p.direction === 'Outflow') {
        supplierPaymentsOut = round2(supplierPaymentsOut + amt);
        addMode(p.mode, 'Outflow', amt);
      }
    }

    for (let j = 0; j < expenses.length; j++) {
      const e = expenses[j];
      const amt = round2(e.amount || 0);
      if (e.paymentStatus === 'Paid' || (!e.paymentStatus && e.mode)) {
        if (f.mode && String(e.mode || '').toLowerCase() !== String(f.mode).toLowerCase()) continue;
        paidExpensesOut = round2(paidExpensesOut + amt);
        addMode(e.mode || 'Cash', 'Outflow', amt);
      } else {
        // Unpaid expense: recognised in expenses, NEVER cash-out (OF-023c / OFV-009b)
        unpaidExpensesExcluded = round2(unpaidExpensesExcluded + amt);
      }
    }

    const totalInflow = receiptsIn;
    const totalOutflow = round2(supplierPaymentsOut + refundsOut + paidExpensesOut);
    const netCashMovement = round2(totalInflow - totalOutflow);

    return {
      receiptsIn: receiptsIn,
      supplierPaymentsOut: supplierPaymentsOut,
      refundsOut: refundsOut,
      paidExpensesOut: paidExpensesOut,
      unpaidExpensesExcluded: unpaidExpensesExcluded,
      totalInflow: totalInflow,
      totalOutflow: totalOutflow,
      netCashMovement: netCashMovement,
      byMode: byMode
    };
  }

  BOP.calculations = {
    round2: round2,
    formatCurrency: formatCurrency,
    getStockSummary: getStockSummary,
    calculatePurchaseLineTotal: calculatePurchaseLineTotal,
    calculateGrnTotals: calculateGrnTotals,
    calculateInventoryValuation: calculateInventoryValuation,
    calculateSaleTotals: calculateSaleTotals,
    calculateExpensesSummary: calculateExpensesSummary,
    calculateOpsCashFlow: calculateOpsCashFlow,
    calculateStoreProfitability: calculateStoreProfitability,
    calculateConsolidatedProfitability: calculateConsolidatedProfitability
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BOP.calculations;
  }
})(typeof window !== 'undefined' ? window : globalThis);
