/**
 * Quick Sale (POS) — Integrated with BOP Shared Business Foundation
 * Enforces store-level available stock, calculates Net Sales (excl. tax), and posts FIFO COGS.
 */
(function () {
  'use strict';

  let activeLocationId = 'LOC-ST-01';
  let activeCustomer = null;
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
      card.className = `product-card ${avail <= 0 ? 'out-of-stock' : ''}`;
      card.innerHTML = `
        <div class="product-card-img-wrap">
          <img src="${prod.image}" alt="${prod.name}">
          <span class="stock-pill ${avail > 0 ? 'in-stock' : 'no-stock'}">${avail > 0 ? avail + ' in stock' : 'Out of Stock'}</span>
        </div>
        <div class="product-card-body">
          <div class="product-card-sku">${prod.sku} • ${prod.plating}</div>
          <div class="product-card-title">${prod.name}</div>
          <div class="product-card-footer">
            <span class="product-card-price">${BOP.ui.formatCurrency(prod.sellingPrice)}</span>
            <button type="button" class="btn btn-primary btn-add-cart" ${avail <= 0 ? 'disabled' : ''}>
              <i data-lucide="plus"></i>
            </button>
          </div>
        </div>
      `;

      const addBtn = card.querySelector('.btn-add-cart');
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
      row.innerHTML = `
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-meta">${item.sku} • ${BOP.ui.formatCurrency(item.unitPrice)} (Max: ${avail})</div>
        </div>
        <div class="cart-item-controls">
          <button type="button" class="qty-step-btn" data-action="dec" data-idx="${idx}">-</button>
          <span class="cart-qty-val">${item.qty}</span>
          <button type="button" class="qty-step-btn" data-action="inc" data-idx="${idx}">+</button>
          <span class="cart-line-total">${BOP.ui.formatCurrency(item.qty * item.unitPrice)}</span>
          <button type="button" class="cart-remove-btn" data-idx="${idx}" title="Remove"><i data-lucide="trash-2"></i></button>
        </div>
      `;
      list.appendChild(row);
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();

    list.querySelectorAll('.qty-step-btn').forEach(btn => {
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

    list.querySelectorAll('.cart-remove-btn').forEach(btn => {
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
  }

  function setupSearchAndFilters() {
    const searchInput = document.getElementById('sales-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderCatalog();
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
      finalizeBtn.disabled = paid <= 0 || remaining > 0.01;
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
        const breakdown = [];
        if (Number(payCash.value) > 0) breakdown.push({ mode: 'Cash', amount: Number(payCash.value) });
        if (Number(payUpi.value) > 0) breakdown.push({ mode: 'UPI', amount: Number(payUpi.value) });
        if (Number(payCard.value) > 0) breakdown.push({ mode: 'Card', amount: Number(payCard.value) });
        if (Number(payVoucher.value) > 0) breakdown.push({ mode: 'Bank / Voucher', amount: Number(payVoucher.value) });

        const res = BOP.transactions.completeSale({
          locationId: activeLocationId,
          customerId: activeCustomer ? activeCustomer.id : null,
          customerName: activeCustomer ? activeCustomer.name : 'Walk-in Customer',
          discountInput: discountVal,
          discountMode: 'AMOUNT',
          items: cartItems,
          paymentBreakdown: breakdown
        });

        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }

        modal.classList.remove('open');
        cartItems = [];
        discountVal = 0;
        document.getElementById('cart-discount-input').value = '0';
        renderCatalog();
        renderCart();
        recalculateCart();
        showToast(`Invoice ${res.data.invoiceNumber} completed! Store inventory & P&L updated.`);
      });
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
