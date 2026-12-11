/**
 * Quick Sale (POS) — Integrated with BOP Shared Business Foundation
 * Enforces store-level available stock, calculates Net Sales (excl. tax), and posts FIFO COGS.
 */
(function () {
  'use strict';

  let activeLocationId = 'LOC-ST-01';
  let activeCustomer = null;
  let activeHeldSaleId = null;
  let activeEstimateId = null;
  let cartItems = [];
  let discountVal = 0;
  let searchQuery = '';
  let currentCatalogFilter = 'ALL';

  document.addEventListener('DOMContentLoaded', () => {
    BOP.init();
    if (typeof lucide !== 'undefined') lucide.createIcons();

    populateStoreSelect();
    renderCatalog();
    recalculateCart();
    setupCustomerSelection();
    setupSearchAndFilters();
    setupQuotesAndHolds();
    setupCheckoutModal();
    setupKeyboardShortcuts();
  });

  function showToast(msg, type) {
    BOP.ui.showToast(msg, type || 'success');
  }

  function populateStoreSelect() {
    const state = BOP.getState();
    const sel = document.getElementById('pos-store-select');
    if (!sel) return;
    sel.innerHTML = '';
    const stores = state.locations.filter(l => l.type === 'Store' && l.status === 'Active');
    stores.forEach(st => {
      const opt = document.createElement('option');
      opt.value = st.id;
      opt.textContent = `${st.name} (${st.code})`;
      sel.appendChild(opt);
    });
    if (state.session && stores.some(s => s.id === state.session.activeLocationId)) {
      activeLocationId = state.session.activeLocationId;
    } else if (stores.length > 0) {
      activeLocationId = stores[0].id;
    }
    sel.value = activeLocationId;

    sel.addEventListener('change', () => {
      activeLocationId = sel.value;
      BOP.setActiveContext({ locationId: activeLocationId });
      cartItems = [];
      renderCatalog();
      renderCart();
      recalculateCart();
      showToast(`Switched POS store to ${sel.options[sel.selectedIndex].text}`, 'info');
    });
  }

  function getStoreAvailable(sku) {
    return BOP.calculations.getStockSummary(BOP.getState(), {
      sku: sku,
      locationId: activeLocationId
    }).available;
  }

  function renderCatalog() {
    const grid = document.getElementById('products-catalog-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const state = BOP.getState();
    const q = searchQuery.toLowerCase();

    const filtered = state.products.filter(p => {
      if (!BOP.transactions.isPermanentProduct(p)) return false;
      if (p.status !== 'Active') return false;
      if (currentCatalogFilter !== 'ALL' && p.category !== currentCatalogFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.barcode} ${p.category} ${p.plating}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:32px;color:#64748B;">No active products match your search.</div>';
      return;
    }

    filtered.forEach(prod => {
      const avail = getStoreAvailable(prod.sku);
      const card = document.createElement('div');
      const imgSrc = prod.image || 'gold_necklace.png';
      card.className = `product-card ${avail <= 0 ? 'out-of-stock' : ''}`;
      card.innerHTML = `
        <div class="product-card-img-wrapper">
          <img class="product-card-img" src="${imgSrc}" alt="${prod.name}" onerror="this.style.display='none'">
          <span class="product-card-purity-tag">${prod.sku}</span>
        </div>
        <div class="product-card-info">
          <div class="product-card-title-row">
            <div class="product-card-name">${prod.name}</div>
            <div class="product-card-wt">${prod.plating || prod.category || ''}</div>
          </div>
          <div class="product-card-price-row">
            <div>
              <div class="product-card-mrp">${BOP.ui.formatCurrency(prod.sellingPrice)}</div>
              <div class="product-card-availability ${avail > 0 ? 'instock' : 'reserved'}">${avail > 0 ? avail + ' in stock' : 'Out of Stock'}</div>
            </div>
            <button type="button" class="btn btn-primary btn-add-to-cart" ${avail <= 0 ? 'disabled' : ''}>
              <i data-lucide="plus"></i> Add
            </button>
          </div>
        </div>
      `;

      const addBtn = card.querySelector('.btn-add-to-cart');
      if (addBtn) {
        addBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          addToCart(prod);
        });
      }
      card.addEventListener('click', () => {
        if (avail > 0) addToCart(prod);
      });

      grid.appendChild(card);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function addToCart(prod) {
    const avail = getStoreAvailable(prod.sku);
    const existing = cartItems.find(c => c.sku === prod.sku);
    const nextQty = (existing ? existing.qty : 0) + 1;

    if (nextQty > avail) {
      showToast(`Only ${avail} unit(s) of ${prod.sku} available at this store.`, 'error');
      return;
    }

    if (existing) {
      existing.qty = nextQty;
    } else {
      cartItems.push({
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        image: prod.image || 'gold_necklace.png',
        unitPrice: prod.sellingPrice,
        qty: 1
      });
    }

    renderCart();
    recalculateCart();
    showToast(`Added ${prod.name}`);
  }

  function renderCart() {
    const list = document.getElementById('cart-items-list');
    const empty = document.getElementById('cart-empty-panel');
    if (!list) return;
    list.innerHTML = '';

    if (cartItems.length === 0) {
      if (empty) empty.style.display = 'flex';
      return;
    }
    if (empty) empty.style.display = 'none';

    cartItems.forEach((item, idx) => {
      const avail = getStoreAvailable(item.sku);
      const row = document.createElement('div');
      row.className = 'cart-item-row';
      const imgSrc = item.image || 'gold_necklace.png';
      row.innerHTML = `
        <img class="cart-item-thumb" src="${imgSrc}" alt="${item.name}">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-desc">${item.sku} • ${BOP.ui.formatCurrency(item.unitPrice)} (Max: ${avail})</div>
        </div>
        <div class="qty-adjuster">
          <button type="button" class="btn-qty" data-action="dec" data-idx="${idx}" aria-label="Decrease"><i data-lucide="minus"></i></button>
          <input type="text" id="cart-qty-${String(item.sku).replace(/[^a-zA-Z0-9_-]/g, '_')}" name="cartQty_${String(item.sku).replace(/[^a-zA-Z0-9_-]/g, '_')}" class="qty-val-input" value="${item.qty}" readonly aria-label="Quantity">
          <button type="button" class="btn-qty" data-action="inc" data-idx="${idx}" aria-label="Increase"><i data-lucide="plus"></i></button>
        </div>
        <span class="cart-item-price">${BOP.ui.formatCurrency(item.qty * item.unitPrice)}</span>
        <button type="button" class="btn-remove-cart" data-idx="${idx}" title="Remove"><i data-lucide="trash-2"></i></button>
      `;
      list.appendChild(row);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();

    list.querySelectorAll('.btn-qty').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(e.currentTarget.dataset.idx);
        const action = e.currentTarget.dataset.action;
        const item = cartItems[idx];
        if (!item) return;
        if (action === 'inc') {
          const avail = getStoreAvailable(item.sku);
          if (item.qty + 1 > avail) {
            showToast(`Maximum available stock reached (${avail}).`, 'error');
            return;
          }
          item.qty++;
        } else {
          item.qty--;
          if (item.qty <= 0) cartItems.splice(idx, 1);
        }
        renderCart();
        recalculateCart();
      });
    });

    list.querySelectorAll('.btn-remove-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = Number(e.currentTarget.dataset.idx);
        cartItems.splice(idx, 1);
        renderCart();
        recalculateCart();
      });
    });
  }

  function getTotals() {
    const state = BOP.getState();
    const taxRate = Number(state.config.defaultTaxRatePct || 3);
    return BOP.calculations.calculateSaleTotals(cartItems, discountVal, 'AMOUNT', taxRate);
  }

  function recalculateCart() {
    const totals = getTotals();
    document.getElementById('cart-subtotal').textContent = BOP.ui.formatCurrency(totals.grossSales);
    document.getElementById('cart-making').textContent = BOP.ui.formatCurrency(totals.netSales);
    document.getElementById('cart-gst').textContent = BOP.ui.formatCurrency(totals.taxAmount);
    document.getElementById('cart-grand-total').textContent = BOP.ui.formatCurrency(totals.grandTotal);

    const hasItems = cartItems.length > 0;
    document.getElementById('btn-cart-checkout').disabled = !hasItems;
    document.getElementById('btn-cart-hold').disabled = !hasItems;
    document.getElementById('btn-cart-estimate').disabled = !hasItems;
  }

  function setupCustomerSelection() {
    const searchInput = document.getElementById('customer-search-input');
    const walkinBtn = document.getElementById('btn-set-walkin');
    const clearBtn = document.getElementById('btn-clear-customer');
    const emptyPanel = document.getElementById('customer-empty-state');
    const profilePanel = document.getElementById('customer-profile-panel');

    const applyCustomer = (cust) => {
      activeCustomer = cust;
      if (!cust) {
        if (emptyPanel) emptyPanel.style.display = 'block';
        if (profilePanel) profilePanel.style.display = 'none';
        return;
      }
      if (emptyPanel) emptyPanel.style.display = 'none';
      if (profilePanel) profilePanel.style.display = 'block';

      const initials = cust.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
      document.getElementById('cust-profile-avatar').textContent = initials;
      document.getElementById('cust-profile-name').textContent = cust.name;
      document.getElementById('cust-profile-loyalty').textContent = cust.tier || 'Walk-in';
      document.getElementById('cust-profile-phone').textContent = cust.phone || '—';
      document.getElementById('cust-profile-last-visit').textContent = cust.city || 'Kolkata';
      const balEl = document.getElementById('cust-profile-balance');
      if (balEl) {
        if (cust.id && BOP.transactions && typeof BOP.transactions.getCustomerBalanceState === 'function') {
          balEl.textContent = BOP.transactions.getCustomerBalanceState(cust.id).label;
        } else {
          balEl.textContent = '—';
        }
      }
      document.getElementById('cust-profile-wishlist').textContent = cust.address || 'Walk-in Sale';
    };

    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const q = searchInput.value.trim().toLowerCase();
          if (!q) return;
          const match = BOP.getState().customers.find(c =>
            (c.name && c.name.toLowerCase().includes(q)) ||
            (c.phone && c.phone.includes(q)) ||
            (c.code && c.code.toLowerCase().includes(q))
          );
          if (match) {
            if (match.status !== 'Active') {
              showToast(`Customer "${match.name}" is Inactive and cannot be selected on a new sale (CR-002). You can proceed as Walk-in.`, 'error');
              return;
            }
            applyCustomer(match);
            showToast(`Selected customer: ${match.name}`);
          } else {
            showToast('Customer not found. You can proceed as Walk-in.', 'info');
          }
        }
      });
    }

    if (walkinBtn) {
      walkinBtn.addEventListener('click', () => {
        applyCustomer({ id: null, name: 'Walk-in Customer', phone: '—', tier: 'Walk-in', city: 'Counter Sale' });
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => applyCustomer(null));
    }

    const regBtn = document.getElementById('btn-add-customer');
    const regModal = document.getElementById('register-customer-modal');
    const closeRegBtn = document.getElementById('btn-close-reg-cust-modal');
    const cancelRegBtn = document.getElementById('btn-cancel-reg-cust-modal');
    const regForm = document.getElementById('pos-register-customer-form');
    const regErr = document.getElementById('pos-reg-cust-error');

    if (regBtn && regModal) {
      regBtn.addEventListener('click', () => {
        if (regErr) regErr.style.display = 'none';
        if (regForm) regForm.reset();
        regModal.classList.add('open');
      });
    }
    if (closeRegBtn && regModal) closeRegBtn.addEventListener('click', () => regModal.classList.remove('open'));
    if (cancelRegBtn && regModal) cancelRegBtn.addEventListener('click', () => regModal.classList.remove('open'));
    if (regForm) {
      regForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (regErr) regErr.style.display = 'none';
        const res = BOP.transactions.createCustomer({
          name: document.getElementById('pos-cust-name').value.trim(),
          phone: document.getElementById('pos-cust-phone').value.trim(),
          code: document.getElementById('pos-cust-code').value.trim(),
          email: document.getElementById('pos-cust-email').value.trim(),
          city: document.getElementById('pos-cust-city').value.trim(),
          status: 'Active'
        });
        if (!res.ok) {
          if (regErr) {
            regErr.textContent = res.error;
            regErr.style.display = 'block';
          }
          return;
        }
        regModal.classList.remove('open');
        applyCustomer(res.data);
        showToast(`Registered & selected customer: ${res.data.name}`);
      });
    }
  }

  function setupSearchAndFilters() {
    const searchInput = document.getElementById('sales-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderCatalog();
      });
    }

    const tempInput = document.getElementById('temp-route-input');
    const tempBtn = document.getElementById('btn-temp-route-add');
    if (tempBtn && tempInput) {
      const handleTempLookup = () => {
        const q = tempInput.value.trim();
        if (!q) {
          showToast('Enter a Temporary SKU, barcode, or temporary item name.', 'error');
          return;
        }
        const matches = BOP.transactions.lookupTemporarySaleableItem(q);
        if (matches.length === 0) {
          showToast('No Active Temporary Saleable Item matched "' + q + '" (Closed & Non-Saleable items are excluded).', 'error');
          return;
        }
        const prod = matches[0];
        const avail = getStoreAvailable(prod.sku);
        if (avail <= 0) {
          showToast(`Temporary SKU ${prod.sku} has 0 Available stock at this store.`, 'error');
          return;
        }
        addToCart(prod);
        tempInput.value = '';
        showToast(`Added Temporary SKU ${prod.sku} (${prod.name}) via controlled route.`);
      };
      tempBtn.addEventListener('click', handleTempLookup);
      tempInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleTempLookup();
        }
      });
    }

    document.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCatalogFilter = btn.dataset.filter || 'ALL';
        renderCatalog();
      });
    });

    const discInput = document.getElementById('cart-discount-input');
    if (discInput) {
      discInput.addEventListener('input', () => {
        discountVal = Math.max(0, Number(discInput.value || 0));
        recalculateCart();
      });
    }
  }

  function setupCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    const openBtn = document.getElementById('btn-cart-checkout');
    const closeBtn = document.getElementById('btn-close-modal');
    const finalizeBtn = document.getElementById('btn-finalize-checkout');

    const payCash = document.getElementById('pay-cash');
    const payUpi = document.getElementById('pay-upi');
    const payCard = document.getElementById('pay-card');
    const payVoucher = document.getElementById('pay-voucher');

    const updatePaymentMath = () => {
      const totals = getTotals();
      const paid = Number(payCash.value || 0) + Number(payUpi.value || 0) +
        Number(payCard.value || 0) + Number(payVoucher.value || 0);
      const remaining = BOP.calculations.round2(totals.grandTotal - paid);

      document.getElementById('bal-invoice-due').textContent = BOP.ui.formatCurrency(totals.grandTotal);
      document.getElementById('bal-amount-paid').textContent = BOP.ui.formatCurrency(paid);
      document.getElementById('bal-remaining').textContent = BOP.ui.formatCurrency(Math.max(0, remaining));
      finalizeBtn.disabled = cartItems.length === 0;
    };

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        const totals = getTotals();
        const itemsList = document.getElementById('modal-invoice-items-list');
        itemsList.innerHTML = cartItems.map(it =>
          `<div class="modal-item-row"><span>${it.qty} × ${it.name}</span><span>${BOP.ui.formatCurrency(it.qty * it.unitPrice)}</span></div>`
        ).join('');

        document.getElementById('modal-subtotal-val').textContent = BOP.ui.formatCurrency(totals.grossSales);
        document.getElementById('modal-discount-val').textContent = `- ${BOP.ui.formatCurrency(totals.discountAmount)}`;
        document.getElementById('modal-making-val').textContent = BOP.ui.formatCurrency(totals.netSales);
        document.getElementById('modal-gst-val').textContent = BOP.ui.formatCurrency(totals.taxAmount);
        document.getElementById('modal-grand-total-val').textContent = BOP.ui.formatCurrency(totals.grandTotal);

        const state = BOP.getState();
        const policy = BOP.transactions.getDiscountPolicy ? BOP.transactions.getDiscountPolicy() : { normalDiscountLimitPct: Number((state.config && state.config.maxDiscountPct) || 15) };
        const maxDiscPct = Number(policy.normalDiscountLimitPct);
        const actualPct = totals.grossSales > 0 ? (totals.discountAmount / totals.grossSales) * 100 : 0;
        const apprBox = document.getElementById('checkout-approval-box');
        const apprSel = document.getElementById('checkout-approver-select');
        if (apprBox && apprSel) {
          if (actualPct > maxDiscPct + 0.01) {
            const titleEl = apprBox.querySelector('div');
            if (titleEl) {
              titleEl.textContent = `Discount is above the demo limit (${maxDiscPct}%) — manager approval required`;
            }
            apprBox.style.display = 'block';
            const activeUid = state.session && state.session.activeUserId;
            apprSel.innerHTML = '<option value="">Select a manager to approve...</option>';
            (state.users || [])
              .filter(u => ['BR-04', 'BR-03', 'BR-01'].includes(u.roleCode) && u.id !== activeUid)
              .forEach(u => {
                const opt = document.createElement('option');
                opt.value = `${u.id}|${u.roleCode}`;
                opt.textContent = `${u.name} (${u.roleCode} — ${u.roleName})`;
                apprSel.appendChild(opt);
              });
          } else {
            apprBox.style.display = 'none';
            apprSel.value = '';
          }
        }

        const cashMasters = BOP.transactions.getBankCashAccounts ? BOP.transactions.getBankCashAccounts({ kind: 'cash', status: 'Active' }) : [];
        const bankMasters = BOP.transactions.getBankCashAccounts ? BOP.transactions.getBankCashAccounts({ kind: 'bank', status: 'Active' }) : [];
        const cashSel = document.getElementById('pay-cash-master');
        const bankSel = document.getElementById('pay-bank-master');
        if (cashSel) {
          cashSel.innerHTML = cashMasters.length
            ? cashMasters.map(m => `<option value="${m.id}" ${m.isDefault ? 'selected' : ''}>${m.code} — ${m.name}</option>`).join('')
            : '<option value="">-- No Active Cash Master --</option>';
        }
        if (bankSel) {
          bankSel.innerHTML = bankMasters.length
            ? bankMasters.map(m => `<option value="${m.id}" ${m.isDefault ? 'selected' : ''}>${m.code} — ${m.name}</option>`).join('')
            : '<option value="">-- No Active Bank Master --</option>';
        }

        payCash.value = '0';
        payUpi.value = String(totals.grandTotal);
        payCard.value = '0';
        payVoucher.value = '0';
        updatePaymentMath();
        modal.classList.add('open');
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => modal.classList.remove('open'));
    }

    [payCash, payUpi, payCard, payVoucher].forEach(inp => {
      if (inp) inp.addEventListener('input', updatePaymentMath);
    });

    if (finalizeBtn) {
      finalizeBtn.addEventListener('click', () => {
        if (finalizeBtn.dataset.submitting === '1') return;
        finalizeBtn.dataset.submitting = '1';
        finalizeBtn.disabled = true;

        const cashMasterSel = document.getElementById('pay-cash-master');
        const bankMasterSel = document.getElementById('pay-bank-master');
        const cashMasterId = cashMasterSel ? cashMasterSel.value : '';
        const bankMasterId = bankMasterSel ? bankMasterSel.value : '';

        const breakdown = [];
        if (Number(payCash.value) > 0) breakdown.push({ mode: 'Cash', amount: Number(payCash.value), bankCashAccountId: cashMasterId });
        if (Number(payUpi.value) > 0) breakdown.push({ mode: 'UPI', amount: Number(payUpi.value), bankCashAccountId: bankMasterId });
        if (Number(payCard.value) > 0) breakdown.push({ mode: 'Card', amount: Number(payCard.value), bankCashAccountId: bankMasterId });
        if (Number(payVoucher.value) > 0) breakdown.push({ mode: 'Bank / Voucher', amount: Number(payVoucher.value), bankCashAccountId: bankMasterId });

        const apprVal = document.getElementById('checkout-approver-select')
          ? document.getElementById('checkout-approver-select').value
          : '';
        const [approverUserId, approverRoleId] = apprVal ? apprVal.split('|') : [undefined, undefined];

        const res = BOP.transactions.completeSale({
          locationId: activeLocationId,
          customerId: activeCustomer ? activeCustomer.id : null,
          customerName: activeCustomer ? activeCustomer.name : 'Walk-in Customer',
          discountInput: discountVal,
          discountMode: 'AMOUNT',
          items: cartItems,
          paymentBreakdown: breakdown,
          strictMasterRequired: true,
          heldSaleId: activeHeldSaleId,
          estimateId: activeEstimateId,
          approverUserId: approverUserId,
          approverRoleId: approverRoleId
        });

        finalizeBtn.dataset.submitting = '0';
        finalizeBtn.disabled = false;

        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }

        modal.classList.remove('open');
        cartItems = [];
        activeHeldSaleId = null;
        activeEstimateId = null;
        discountVal = 0;
        document.getElementById('cart-discount-input').value = '0';
        renderCatalog();
        renderCart();
        recalculateCart();
        const outNote = res.data.balanceDue > 0 ? ` (Outstanding: ${BOP.ui.formatCurrency(res.data.balanceDue)})` : '';
        showToast(`Invoice ${res.data.invoiceNumber} completed${outNote}!`);
      });
    }
  }

  function setupQuotesAndHolds() {
    const holdBtn = document.getElementById('btn-cart-hold');
    const estBtn = document.getElementById('btn-cart-estimate');
    const openQuotesBtn = document.getElementById('btn-open-saved-quotes');
    const quotesModal = document.getElementById('estimates-holds-modal');
    const closeQuotesBtn = document.getElementById('btn-close-quotes-modal');

    if (holdBtn) {
      holdBtn.addEventListener('click', () => {
        const res = BOP.transactions.holdSale({
          locationId: activeLocationId,
          customerId: activeCustomer ? activeCustomer.id : null,
          customerName: activeCustomer ? activeCustomer.name : 'Walk-in Customer',
          discountInput: discountVal,
          discountMode: 'AMOUNT',
          items: cartItems
        });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        cartItems = [];
        activeHeldSaleId = null;
        activeEstimateId = null;
        discountVal = 0;
        document.getElementById('cart-discount-input').value = '0';
        renderCatalog();
        renderCart();
        recalculateCart();
        showToast(`Held sale ${res.data.holdNumber} saved. Items are reserved.`);
      });
    }

    if (estBtn) {
      estBtn.addEventListener('click', () => {
        const res = BOP.transactions.saveEstimate({
          locationId: activeLocationId,
          customerId: activeCustomer ? activeCustomer.id : null,
          customerName: activeCustomer ? activeCustomer.name : 'Walk-in Customer',
          discountInput: discountVal,
          discountMode: 'AMOUNT',
          items: cartItems
        });
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        showToast(`Estimate ${res.data.estimateNumber} saved (no stock moved).`);
      });
    }

    const renderQuotesAndHolds = () => {
      const state = BOP.getState();
      const heldList = document.getElementById('held-sales-list');
      const estList = document.getElementById('saved-estimates-list');
      const holds = (state.heldSales || []).filter(h => h.status === 'Held');
      const ests = (state.estimates || []).filter(e => e.status === 'Saved');

      if (heldList) {
        if (holds.length === 0) {
          heldList.innerHTML = '<div style="font-size:12px;color:#64748B;">No active held sales.</div>';
        } else {
          heldList.innerHTML = holds.map(h => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #e2e8f0;border-radius:8px;font-size:12.5px;">
              <div>
                <strong>${h.holdNumber}</strong> · ${h.customerName} (${h.locationName})
                <div style="font-size:11.5px;color:#64748B;">${h.items.length} line(s) · ${BOP.ui.formatCurrency(h.grandTotal)}</div>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn btn-primary btn-xs btn-resume-hold" data-id="${h.id}">Resume to Cart</button>
                <button type="button" class="btn btn-outline btn-xs btn-release-hold" data-id="${h.id}">Release Hold</button>
              </div>
            </div>
          `).join('');

          heldList.querySelectorAll('.btn-resume-hold').forEach(btn => {
            btn.addEventListener('click', () => {
              const hold = holds.find(x => x.id === btn.dataset.id);
              if (!hold) return;
              activeLocationId = hold.locationId;
              const storeSel = document.getElementById('pos-store-select');
              if (storeSel) storeSel.value = hold.locationId;
              activeHeldSaleId = hold.id;
              activeEstimateId = null;
              cartItems = hold.items.map(it => ({ ...it }));
              discountVal = Number(hold.discountAmount || 0);
              document.getElementById('cart-discount-input').value = String(discountVal);
              quotesModal.classList.remove('open');
              renderCatalog();
              renderCart();
              recalculateCart();
              showToast(`Resumed Held Sale ${hold.holdNumber} (consumes Reserved stock on Finalise).`);
            });
          });

          heldList.querySelectorAll('.btn-release-hold').forEach(btn => {
            btn.addEventListener('click', () => {
              const res = BOP.transactions.releaseHeldSale(btn.dataset.id);
              if (!res.ok) {
                showToast(res.error, 'error');
                return;
              }
              renderCatalog();
              renderQuotesAndHolds();
              showToast(`Released Hold ${res.data.holdNumber} (stock returned to Available).`);
            });
          });
        }
      }

      if (estList) {
        if (ests.length === 0) {
          estList.innerHTML = '<div style="font-size:12px;color:#64748B;">No saved estimates.</div>';
        } else {
          estList.innerHTML = ests.map(e => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #e2e8f0;border-radius:8px;font-size:12.5px;">
              <div>
                <strong>${e.estimateNumber}</strong> · ${e.customerName} (${e.locationName})
                <div style="font-size:11.5px;color:#64748B;">${e.items.length} line(s) · ${BOP.ui.formatCurrency(e.grandTotal)}</div>
              </div>
              <button type="button" class="btn btn-outline btn-xs btn-resume-est" data-id="${e.id}">Load to Cart</button>
            </div>
          `).join('');

          estList.querySelectorAll('.btn-resume-est').forEach(btn => {
            btn.addEventListener('click', () => {
              const est = ests.find(x => x.id === btn.dataset.id);
              if (!est) return;
              activeLocationId = est.locationId;
              const storeSel = document.getElementById('pos-store-select');
              if (storeSel) storeSel.value = est.locationId;
              activeEstimateId = est.id;
              activeHeldSaleId = null;
              cartItems = est.items.map(it => ({ ...it }));
              discountVal = Number(est.discountAmount || 0);
              document.getElementById('cart-discount-input').value = String(discountVal);
              quotesModal.classList.remove('open');
              renderCatalog();
              renderCart();
              recalculateCart();
              showToast(`Loaded Estimate ${est.estimateNumber} into cart.`);
            });
          });
        }
      }
    };

    if (openQuotesBtn && quotesModal) {
      openQuotesBtn.addEventListener('click', () => {
        renderQuotesAndHolds();
        quotesModal.classList.add('open');
      });
    }
    if (closeQuotesBtn && quotesModal) {
      closeQuotesBtn.addEventListener('click', () => quotesModal.classList.remove('open'));
    }
  }

  function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'F3') {
        e.preventDefault();
        const s = document.getElementById('sales-search-input');
        if (s) s.focus();
      }
    });
  }
})();
