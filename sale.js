// Mock Customers database
const customersList = [
  { id: 1, name: 'Suresh Kumar', phone: '9876543210', loyalty: 'Platinum Member', balance: 0.00, lastVisit: '10 days ago', wishlist: 'Gold Bangle Set, Diamond Nosepin', birthdayToday: true },
  { id: 2, name: 'Priyal Shah', phone: '9988776655', loyalty: 'Gold Member', balance: 12500.00, lastVisit: '24 days ago', wishlist: 'Gold Necklace Premium', birthdayToday: false },
  { id: 3, name: 'Rohan Sharma', phone: '9112233445', loyalty: 'Silver Member', balance: 0.00, lastVisit: '2 months ago', wishlist: 'Gold Chain 22K', birthdayToday: false }
];

// Mock Products Catalog database (reusing generated images)
const productsCatalog = [
  { id: 101, barcode: 'BC-000125', name: 'Gold Chain 22K', category: 'Chain', purity: '22K', metal: 'Gold', netWt: 24.250, grossWt: 25.000, makingCharge: 12000.00, mrp: 135400.00, image: 'gold_chain.png', status: 'In Stock' },
  { id: 102, barcode: 'BC-000126', name: 'Diamond Ring 18K', category: 'Ring', purity: '18K', metal: 'Diamond', netWt: 5.300, grossWt: 5.500, makingCharge: 8500.00, mrp: 75000.00, image: 'diamond_ring.png', status: 'In Stock' },
  { id: 103, barcode: 'BC-000127', name: 'Gold Bangle Set', category: 'Bangle', purity: '22K', metal: 'Gold', netWt: 31.100, grossWt: 32.000, makingCharge: 15000.00, mrp: 182450.00, image: 'gold_bangle.png', status: 'Reserved' },
  { id: 104, barcode: 'BC-000128', name: 'Gold Necklace Premium', category: 'Necklace', purity: '22K', metal: 'Gold', netWt: 43.800, grossWt: 45.000, makingCharge: 20000.00, mrp: 256000.00, image: 'gold_necklace.png', status: 'In Stock' },
  { id: 105, barcode: 'BC-000129', name: 'Gold Earrings 22K', category: 'Earrings', purity: '22K', metal: 'Gold', netWt: 4.600, grossWt: 4.750, makingCharge: 3000.00, mrp: 26500.00, image: 'gold_chain.png', status: 'In Stock' },
  { id: 106, barcode: 'BC-000130', name: 'Diamond Earrings 18K', category: 'Earrings', purity: '18K', metal: 'Diamond', netWt: 3.050, grossWt: 3.200, makingCharge: 6000.00, mrp: 45000.00, image: 'diamond_ring.png', status: 'Reserved' },
  { id: 107, barcode: 'BC-000131', name: 'Gold Bangle Single', category: 'Bangle', purity: '22K', metal: 'Gold', netWt: 14.450, grossWt: 15.000, makingCharge: 7500.00, mrp: 82450.00, image: 'gold_bangle.png', status: 'In Stock' },
  { id: 108, barcode: 'BC-000132', name: 'Gold Pendant Leaf', category: 'Pendant', purity: '18K', metal: 'Gold', netWt: 3.050, grossWt: 3.200, makingCharge: 2500.00, mrp: 18000.00, image: 'gold_chain.png', status: 'In Stock' }
];

// POS current session state
let activeCustomer = null;
let cartItems = [];
let discountVal = 0;
let searchQuery = '';
let currentCatalogFilter = 'ALL';

// Modal checkout status
let cashPaid = 0;
let upiPaid = 0;
let cardPaid = 0;
let exchangePaid = 0;
let voucherPaid = 0;

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide
  lucide.createIcons();

  // Draw initial catalog grid
  renderCatalog();
  recalculateCart();

  // Setup Event Listeners
  setupCustomerSelection();
  setupSearchAndFilters();
  setupCheckoutModal();
  setupKeyboardShortcuts();
});

// Toast system
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  const iconName = type === 'success' ? 'check-circle-2' : 'info';
  const iconClass = type === 'success' ? 'toast-success-icon' : 'toast-info-icon';
  
  toast.innerHTML = `
    <i data-lucide="${iconName}" class="${iconClass}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Render product catalog cards in center workspace (Apple-Store style)
function renderCatalog() {
  const grid = document.getElementById('products-catalog-grid');
  grid.innerHTML = '';

  const filtered = productsCatalog.filter(item => {
    // Search query match
    const q = searchQuery.toLowerCase();
    const textMatch = !q || 
                      item.name.toLowerCase().includes(q) || 
                      item.barcode.toLowerCase().includes(q) || 
                      item.category.toLowerCase().includes(q) || 
                      item.purity.toLowerCase().includes(q);

    // Chip filter match
    let chipMatch = true;
    if (currentCatalogFilter !== 'ALL') {
      if (currentCatalogFilter === '22K' || currentCatalogFilter === '18K') {
        chipMatch = item.purity === currentCatalogFilter;
      } else if (currentCatalogFilter === 'Diamond') {
        chipMatch = item.metal === 'Diamond';
      } else {
        chipMatch = item.category === currentCatalogFilter;
      }
    }

    return textMatch && chipMatch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 40px; text-align: center; color: var(--text-muted);">
        <i data-lucide="package-x" style="width: 40px; height: 40px; color: var(--text-light); margin-bottom: 12px;"></i>
        <p style="font-size: 14px; font-weight: 500;">No jewellery found matching query</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.setAttribute('data-id', product.id);

    const isInstock = product.status === 'In Stock';
    const statusClass = isInstock ? 'instock' : 'reserved';

    card.innerHTML = `
      <div class="product-card-img-wrapper">
        <img src="${product.image}" alt="${product.name}" class="product-card-img">
        <span class="product-card-purity-tag">${product.purity}</span>
      </div>
      <div class="product-card-info">
        <div class="product-card-title-row">
          <h3 class="product-card-name">${product.name}</h3>
          <span class="product-card-wt">Gross Wt: ${product.grossWt.toFixed(3)}g</span>
        </div>
        <div class="product-card-price-row">
          <span class="product-card-mrp">₹ ${formatCurrency(product.mrp)}</span>
          <span class="product-card-making">Making: ₹${formatCurrency(product.makingCharge)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto;">
          <span class="product-card-availability ${statusClass}">${product.status}</span>
          <button class="btn btn-add-to-cart btn-add-item-trigger" ${isInstock ? '' : 'disabled'}>
            ${isInstock ? 'Add to Cart' : 'Reserved'}
          </button>
        </div>
      </div>
    `;

    // Click on Add to Cart button
    card.querySelector('.btn-add-item-trigger').addEventListener('click', (e) => {
      e.stopPropagation();
      addItemToCart(product);
    });

    // Clicking card triggers detail upsell tray display
    card.addEventListener('click', () => {
      showUpsellRecommendations(product);
    });

    grid.appendChild(card);
  });

  lucide.createIcons();
}

// Add item to shopping cart state
function addItemToCart(product) {
  const existing = cartItems.find(item => item.id === product.id);
  
  if (existing) {
    existing.qty++;
  } else {
    cartItems.push({
      id: product.id,
      name: product.name,
      netWt: product.netWt,
      mrp: product.mrp,
      makingCharge: product.makingCharge,
      image: product.image,
      barcode: product.barcode,
      qty: 1
    });
  }

  recalculateCart();
  showToast(`${product.name} added to cart`, 'success');
}

// Render items in right shopping cart panel
function renderCart() {
  const list = document.getElementById('cart-items-list');
  const emptyPanel = document.getElementById('cart-empty-panel');
  
  list.innerHTML = '';

  if (cartItems.length === 0) {
    emptyPanel.style.display = '';
    list.style.display = 'none';
    return;
  }

  emptyPanel.style.display = 'none';
  list.style.display = 'flex';

  cartItems.forEach(item => {
    const row = document.createElement('div');
    row.className = 'cart-item-row';
    
    const totalItemPrice = item.mrp * item.qty;

    row.innerHTML = `
      <img src="${item.image}" alt="thumb" class="cart-item-thumb">
      <div class="cart-item-info">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-desc">${item.netWt.toFixed(3)}g | ${item.barcode}</span>
      </div>
      <div class="qty-adjuster">
        <button class="btn-qty btn-minus" title="Reduce qty"><i data-lucide="minus"></i></button>
        <input type="text" class="qty-val-input" value="${item.qty}" readonly>
        <button class="btn-qty btn-plus" title="Add qty"><i data-lucide="plus"></i></button>
      </div>
      <span class="cart-item-price">₹${formatCurrency(totalItemPrice)}</span>
      <button class="btn-remove-cart" title="Remove row"><i data-lucide="trash-2"></i></button>
    `;

    // Bind quantity click listeners
    row.querySelector('.btn-minus').addEventListener('click', () => {
      if (item.qty > 1) {
        item.qty--;
      } else {
        const idx = cartItems.findIndex(i => i.id === item.id);
        cartItems.splice(idx, 1);
      }
      recalculateCart();
    });

    row.querySelector('.btn-plus').addEventListener('click', () => {
      item.qty++;
      recalculateCart();
    });

    row.querySelector('.btn-remove-cart').addEventListener('click', () => {
      const idx = cartItems.findIndex(i => i.id === item.id);
      cartItems.splice(idx, 1);
      recalculateCart();
      showToast(`Removed ${item.name} from cart`, 'info');
    });

    list.appendChild(row);
  });

  lucide.createIcons();
}

// Dynamic cart sum math
function recalculateCart() {
  let subtotal = 0;
  let making = 0;

  cartItems.forEach(item => {
    subtotal += (item.mrp - item.makingCharge) * item.qty;
    making += item.makingCharge * item.qty;
  });

  const subtotalWithMaking = subtotal + making;
  const taxableAmount = Math.max(0, subtotalWithMaking - discountVal);
  const gst = taxableAmount * 0.03; // Jewellery standard GST is 3%
  const grandTotal = taxableAmount + gst;

  // Render values
  document.getElementById('cart-subtotal').textContent = `₹ ${formatCurrency(subtotal)}`;
  document.getElementById('cart-making').textContent = `₹ ${formatCurrency(making)}`;
  document.getElementById('cart-gst').textContent = `₹ ${formatCurrency(gst)}`;
  document.getElementById('cart-grand-total').textContent = `₹ ${formatCurrency(grandTotal)}`;

  // Enable/disable buttons based on cart items
  const hasItems = cartItems.length > 0;
  document.getElementById('btn-cart-checkout').disabled = !hasItems;
  document.getElementById('btn-cart-hold').disabled = !hasItems;
  document.getElementById('btn-cart-estimate').disabled = !hasItems;

  renderCart();
}

// Show Upsell Matching accessory items (Apple store storytelling)
function showUpsellRecommendations(product) {
  const tray = document.getElementById('upsell-tray');
  const grid = document.getElementById('upsell-catalog-grid');
  
  grid.innerHTML = '';
  
  let upsells = [];
  if (product.category === 'Chain' || product.category === 'Necklace') {
    // Suggest matching earrings and pendant
    upsells = [
      { id: 105, name: 'Gold Earrings 22K', mrp: 26500.00, image: 'gold_chain.png' },
      { id: 108, name: 'Gold Pendant Leaf', mrp: 18000.00, image: 'gold_chain.png' }
    ];
  } else if (product.category === 'Ring') {
    // Suggest matching bracelet/bangles
    upsells = [
      { id: 107, name: 'Gold Bangle Single', mrp: 82450.00, image: 'gold_bangle.png' }
    ];
  } else {
    // Generic fallback upsell accessories
    upsells = [
      { id: 102, name: 'Diamond Ring 18K', mrp: 75000.00, image: 'diamond_ring.png' }
    ];
  }

  upsells.forEach(item => {
    const card = document.createElement('div');
    card.className = 'upsell-item-card';
    card.innerHTML = `
      <img src="${item.image}" alt="upsell" class="upsell-thumb">
      <div class="upsell-info">
        <span class="upsell-name">${item.name}</span>
        <span class="upsell-mrp">₹ ${formatCurrency(item.mrp)}</span>
      </div>
    `;

    card.addEventListener('click', () => {
      // Find full product info and add
      const fullProduct = productsCatalog.find(p => p.id === item.id);
      if (fullProduct) {
        addItemToCart(fullProduct);
      }
    });

    grid.appendChild(card);
  });

  tray.style.display = 'block';
  lucide.createIcons();
}

// Search & Catalog Filter triggers
function setupSearchAndFilters() {
  const searchInput = document.getElementById('sales-search-input');
  
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCatalog();
  });

  // Toggling quick filters
  document.querySelectorAll('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      currentCatalogFilter = btn.getAttribute('data-filter');
      renderCatalog();
    });
  });

  // Discount input box listener
  const discountInput = document.getElementById('cart-discount-input');
  discountInput.addEventListener('input', (e) => {
    discountVal = parseFloat(e.target.value) || 0;
    recalculateCart();
  });
}

// Customer search database binding
function setupCustomerSelection() {
  const searchInput = document.getElementById('customer-search-input');
  
  // Custom autocomplete suggestions list
  const autocomplete = document.createElement('div');
  autocomplete.className = 'autocomplete-suggestions';
  searchInput.parentNode.appendChild(autocomplete);
  searchInput.parentNode.style.position = 'relative';

  // Apply suggestions formatting styles
  Object.assign(autocomplete.style, {
    position: 'absolute',
    top: '100%',
    left: '0',
    right: '0',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    zIndex: '100',
    display: 'none',
    maxHeight: '150px',
    overflowY: 'auto'
  });

  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    autocomplete.innerHTML = '';

    if (!q) {
      autocomplete.style.display = 'none';
      return;
    }

    const matches = customersList.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.phone.includes(q)
    );

    if (matches.length === 0) {
      autocomplete.innerHTML = '<div style="padding: 8px 12px; font-size: 12px; color: #64748b;">No customers registered</div>';
    } else {
      matches.forEach(cust => {
        const div = document.createElement('div');
        div.innerHTML = `<strong>${cust.name}</strong> (${cust.phone})`;
        Object.assign(div.style, {
          padding: '8px 12px',
          fontSize: '12px',
          cursor: 'pointer',
          borderBottom: '1px solid #f1f5f9'
        });

        div.addEventListener('mouseover', () => div.style.backgroundColor = '#eff6ff');
        div.addEventListener('mouseout', () => div.style.backgroundColor = 'transparent');

        div.addEventListener('click', () => {
          selectCustomer(cust);
          autocomplete.style.display = 'none';
          searchInput.value = '';
        });

        autocomplete.appendChild(div);
      });
    }
    autocomplete.style.display = 'block';
  });

  // Hide autocomplete on click outside
  document.addEventListener('click', (e) => {
    if (e.target !== searchInput) {
      autocomplete.style.display = 'none';
    }
  });

  // Walk-in Customer Button trigger
  document.getElementById('btn-set-walkin').addEventListener('click', () => {
    const walkin = { name: 'Walk-in Customer', phone: 'N/A', loyalty: 'General Customer', balance: 0, lastVisit: 'Today', birthdayToday: false };
    selectCustomer(walkin);
  });

  // Deselect / Clear customer button
  document.getElementById('btn-clear-customer').addEventListener('click', () => {
    activeCustomer = null;
    document.getElementById('customer-empty-state').style.display = 'flex';
    document.getElementById('customer-profile-panel').style.display = 'none';
    showToast('Customer deselected', 'info');
  });

  // Registration new customer trigger
  document.getElementById('btn-add-customer').addEventListener('click', () => {
    const name = prompt('Register Name:');
    if (!name) return;
    const phone = prompt('Register Phone:');
    if (!phone) return;
    
    const newCust = {
      id: Math.floor(100 + Math.random() * 900),
      name: name,
      phone: phone,
      loyalty: 'Gold Member',
      balance: 0,
      lastVisit: 'New Registration',
      birthdayToday: false
    };

    customersList.push(newCust);
    selectCustomer(newCust);
    showToast(`Registered customer: ${name}`, 'success');
  });
}

// Select active customer and display profile card details
function selectCustomer(cust) {
  activeCustomer = cust;
  
  document.getElementById('customer-empty-state').style.display = 'none';
  
  const panel = document.getElementById('customer-profile-panel');
  panel.style.display = 'flex';

  // Fill details
  document.getElementById('cust-profile-name').textContent = cust.name;
  document.getElementById('cust-profile-phone').textContent = `+91 ${cust.phone}`;
  document.getElementById('cust-profile-last-visit').textContent = cust.lastVisit;
  document.getElementById('cust-profile-balance').textContent = `₹ ${formatCurrency(cust.balance)}`;
  
  const avatar = document.getElementById('cust-profile-avatar');
  avatar.textContent = cust.name.split(' ').map(n => n[0]).join('').toUpperCase();

  // Loyalty badge updates
  const loyalty = document.getElementById('cust-profile-loyalty');
  loyalty.textContent = cust.loyalty;
  loyalty.className = 'cust-loyalty';
  if (cust.loyalty === 'Platinum Member') {
    loyalty.classList.add('badge-platinum');
  } else {
    loyalty.classList.add('badge-gold');
  }

  // Wishlist custom
  document.getElementById('cust-profile-wishlist').textContent = cust.wishlist || 'No items in wishlist';

  // Birthday Ribbon
  const bdayRibbon = document.getElementById('cust-profile-birthday-badge');
  bdayRibbon.style.display = cust.birthdayToday ? 'flex' : 'none';

  showToast(`Customer selected: ${cust.name}`, 'success');
}

// Split payment checkout modal overlay trigger logic
function setupCheckoutModal() {
  const modal = document.getElementById('checkout-modal');
  const btnCheckout = document.getElementById('btn-cart-checkout');
  const btnClose = document.getElementById('btn-close-modal');

  btnCheckout.addEventListener('click', () => {
    if (!activeCustomer) {
      showToast('Please select a customer or walk-in to proceed', 'info');
      document.getElementById('customer-search-input').focus();
      return;
    }
    
    // Open modal
    modal.classList.add('open');
    loadModalCalculations();
  });

  btnClose.addEventListener('click', () => {
    modal.classList.remove('open');
  });

  // Calculate remaining balance dynamically on inputs keyup/input
  document.querySelectorAll('.payment-input').forEach(input => {
    input.addEventListener('input', () => {
      calculateRemainingSplit();
    });
  });

  // Finalize checkout Complete
  document.getElementById('btn-finalize-checkout').addEventListener('click', () => {
    modal.classList.remove('open');
    
    // Reset transaction POS state
    cartItems = [];
    discountVal = 0;
    document.getElementById('cart-discount-input').value = 0;
    activeCustomer = null;
    
    document.getElementById('customer-empty-state').style.display = 'flex';
    document.getElementById('customer-profile-panel').style.display = 'none';
    document.getElementById('upsell-tray').style.display = 'none';

    recalculateCart();

    showToast('Invoice finalized successfully! Printer printing receipt...', 'success');
  });
}

// Load modal invoice summaries values
function loadModalCalculations() {
  const list = document.getElementById('modal-invoice-items-list');
  list.innerHTML = '';

  let subtotal = 0;
  let making = 0;

  cartItems.forEach(item => {
    subtotal += (item.mrp - item.makingCharge) * item.qty;
    making += item.makingCharge * item.qty;

    const row = document.createElement('div');
    row.className = 'modal-item-row';
    row.innerHTML = `
      <div>
        <span class="item-qty">${item.qty}x</span>
        <span class="item-name">${item.name}</span>
      </div>
      <span class="item-price">₹${formatCurrency(item.mrp * item.qty)}</span>
    `;
    list.appendChild(row);
  });

  const subtotalWithMaking = subtotal + making;
  const taxableAmount = Math.max(0, subtotalWithMaking - discountVal);
  const gst = taxableAmount * 0.03;
  const grandTotal = taxableAmount + gst;

  // Set totals values
  document.getElementById('modal-subtotal-val').textContent = `₹ ${formatCurrency(subtotal)}`;
  document.getElementById('modal-making-val').textContent = `₹ ${formatCurrency(making)}`;
  document.getElementById('modal-discount-val').textContent = `- ₹ ${formatCurrency(discountVal)}`;
  document.getElementById('modal-gst-val').textContent = `₹ ${formatCurrency(gst)}`;
  document.getElementById('modal-grand-total-val').textContent = `₹ ${formatCurrency(grandTotal)}`;
  
  // Set payment balance totals
  document.getElementById('bal-invoice-due').textContent = `₹ ${formatCurrency(grandTotal)}`;

  // Pre-fill cash paid with total for quick payment (sales execs love this)
  document.getElementById('pay-cash').value = grandTotal;
  document.getElementById('pay-upi').value = 0;
  document.getElementById('pay-card').value = 0;
  document.getElementById('pay-exchange').value = 0;
  document.getElementById('pay-voucher').value = 0;

  calculateRemainingSplit();
}

// Calculate remaining balance remaining on modal inputs
function calculateRemainingSplit() {
  const cash = parseFloat(document.getElementById('pay-cash').value) || 0;
  const upi = parseFloat(document.getElementById('pay-upi').value) || 0;
  const card = parseFloat(document.getElementById('pay-card').value) || 0;
  const exchange = parseFloat(document.getElementById('pay-exchange').value) || 0;
  const voucher = parseFloat(document.getElementById('pay-voucher').value) || 0;

  let subtotal = 0;
  let making = 0;

  cartItems.forEach(item => {
    subtotal += (item.mrp - item.makingCharge) * item.qty;
    making += item.makingCharge * item.qty;
  });

  const grandTotal = Math.max(0, (subtotal + making - discountVal)) * 1.03;
  const paidTotal = cash + upi + card + exchange + voucher;
  const remaining = grandTotal - paidTotal;

  document.getElementById('bal-amount-paid').textContent = `₹ ${formatCurrency(paidTotal)}`;
  
  const remainingSpan = document.getElementById('bal-remaining');
  remainingSpan.textContent = `₹ ${formatCurrency(Math.max(0, remaining))}`;
  
  if (remaining <= 0.05) { // Floating precision margin
    remainingSpan.className = 'balance-value text-green highlight';
    document.getElementById('btn-finalize-checkout').disabled = false;
  } else {
    remainingSpan.className = 'balance-value text-red highlight';
    document.getElementById('btn-finalize-checkout').disabled = true;
  }
}

// Keyboard shortcuts mapping
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F3') {
      e.preventDefault();
      document.getElementById('sales-search-input').focus();
      showToast('Search item workspace focused', 'info');
    }
    if (e.key === 'F4') {
      e.preventDefault();
      // Select walk-in customer quick shortcut
      document.getElementById('btn-set-walkin').click();
    }
    if (e.key === 'F2') {
      e.preventDefault();
      document.getElementById('btn-cart-checkout').click();
    }
    if (e.key === 'Escape') {
      // Close modal
      const modal = document.getElementById('checkout-modal');
      if (modal.classList.contains('open')) {
        modal.classList.remove('open');
      }
    }
  });

  // Cart Hold & Estimate actions
  document.getElementById('btn-cart-hold').addEventListener('click', () => {
    showToast('Current POS sale placed on Hold queue successfully.', 'info');
  });

  document.getElementById('btn-cart-estimate').addEventListener('click', () => {
    showToast('Rough Estimate pricing saved and printed successfully.', 'success');
  });
}

// Format currency in Indian format
function formatCurrency(number) {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number);
}
