// Initial catalog items for barcode scanning/search autocomplete
const itemCatalog = [
  { code: 'ITM-000125', description: 'Gold Chain 22K', purity: '22K', grossWt: 12.500, netWt: 12.125, rate: 54000.00 },
  { code: 'ITM-000126', description: 'Gold Ring 22K', purity: '22K', grossWt: 5.500, netWt: 5.300, rate: 31000.00 },
  { code: 'ITM-000127', description: 'Gold Bangle 22K', purity: '22K', grossWt: 7.500, netWt: 7.225, rate: 63000.00 },
  { code: 'ITM-000128', description: 'Gold Pendant 18K', purity: '18K', grossWt: 3.200, netWt: 3.050, rate: 18000.00 },
  { code: 'ITM-000129', description: 'Gold Earrings 22K', purity: '22K', grossWt: 4.750, netWt: 4.600, rate: 28000.00 },
  { code: 'ITM-000130', description: 'Gold Bracelet 22K', purity: '22K', grossWt: 18.200, netWt: 17.800, rate: 55000.00 },
  { code: 'ITM-000131', description: 'Diamond Nosepin 18K', purity: '18K', grossWt: 1.100, netWt: 0.950, rate: 75000.00 },
  { code: 'ITM-000132', description: 'Gold Necklace 22K', purity: '22K', grossWt: 45.000, netWt: 43.800, rate: 56000.00 }
];

// Currently scanned items (matching the initial layout rows)
let scannedItems = [
  { id: 1, code: 'ITM-000125', description: 'Gold Chain 22K', purity: '22K', grossWt: 25.000, netWt: 24.250, qty: 2, rate: 54000.00, amount: 108000.00 },
  { id: 2, code: 'ITM-000126', description: 'Gold Ring 22K', purity: '22K', grossWt: 5.500, netWt: 5.300, qty: 3, rate: 31000.00, amount: 93000.00 },
  { id: 3, code: 'ITM-000127', description: 'Gold Bangle 22K', purity: '22K', grossWt: 15.000, netWt: 14.450, qty: 2, rate: 63000.00, amount: 126000.00 },
  { id: 4, code: 'ITM-000128', description: 'Gold Pendant 18K', purity: '18K', grossWt: 3.200, netWt: 3.050, qty: 5, rate: 18000.00, amount: 90000.00 },
  { id: 5, code: 'ITM-000129', description: 'Gold Earrings 22K', purity: '22K', grossWt: 4.750, netWt: 4.600, qty: 4, rate: 28000.00, amount: 112000.00 }
];

// Counter for item IDs
let itemIdCounter = 6;

// Advanced Options state
let taxType = 'GST18'; // GST 18% (9% CGST + 9% SGST)
let otherCharges = 16250.00;
let discountPct = 0.0;

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // Populate initial calculations
  renderTable();
  updateSummary();

  // Setup Event Listeners
  setupAccordionListeners();
  setupFormListeners();
  setupActionListeners();
  setupKeyboardShortcuts();
  setupAutocomplete();
});

// Toast Notification System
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

  // Auto remove after 3s (animation is 3s)
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Render Table Rows dynamically
function renderTable() {
  const tbody = document.getElementById('items-table-body');
  tbody.innerHTML = '';

  scannedItems.forEach((item, index) => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-item-id', item.id);
    
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td><span class="item-code">${item.code}</span></td>
      <td class="text-left font-medium">${item.description}</td>
      <td>${item.purity}</td>
      <td class="text-right">${item.grossWt.toFixed(3)}</td>
      <td class="text-right">${item.netWt.toFixed(3)}</td>
      <td class="text-right font-medium">${item.qty.toFixed(3)} pcs</td>
      <td class="text-right">${formatCurrency(item.rate)}</td>
      <td class="text-right font-semibold">${formatCurrency(item.amount)}</td>
      <td>
        <div class="action-buttons">
          <button class="edit-row-btn" title="Edit Item"><i data-lucide="pencil"></i></button>
          <button class="delete-row-btn" title="Delete Item"><i data-lucide="trash-2"></i></button>
        </div>
      </td>
    `;
    
    tbody.appendChild(tr);
  });

  // Re-create icons for new buttons
  lucide.createIcons();

  // Setup actions on the newly rendered buttons
  setupRowActionListeners();
  
  // Update table footer calculations
  updateTableFooter();
}

// Update table footer values
function updateTableFooter() {
  let totalGross = 0;
  let totalNet = 0;
  let totalQty = 0;
  let totalAmount = 0;

  scannedItems.forEach(item => {
    totalGross += item.grossWt;
    totalNet += item.netWt;
    totalQty += item.qty;
    totalAmount += item.amount;
  });

  document.getElementById('table-total-gross').textContent = `${totalGross.toFixed(3)} g`;
  document.getElementById('table-total-net').textContent = `${totalNet.toFixed(3)} g`;
  document.getElementById('table-total-qty').textContent = `${totalQty.toFixed(3)} pcs`;
  document.getElementById('table-total-amount').textContent = formatCurrency(totalAmount);
}

// Update Invoice Summary Card & collapsible View Calculation panel
function updateSummary() {
  let subtotal = 0;
  let totalWeight = 0;
  let totalQty = 0;

  scannedItems.forEach(item => {
    subtotal += item.amount;
    totalWeight += item.grossWt;
    totalQty += item.qty;
  });

  // Calculate discount
  const discountAmount = subtotal * (discountPct / 100);
  const discountedSubtotal = subtotal - discountAmount;

  // Calculate taxes based on selected tax type
  let taxRate = 0;
  if (taxType === 'GST18') {
    taxRate = 0.18;
  } else if (taxType === 'GST3') {
    taxRate = 0.03;
  }

  // Base amount for tax calculation is: Discounted Subtotal + Other Charges
  const taxableBase = discountedSubtotal + otherCharges;
  const totalTax = taxableBase * taxRate;
  
  const cgst = taxType === 'GST18' ? taxableBase * 0.09 : (taxType === 'GST3' ? taxableBase * 0.015 : 0);
  const sgst = taxType === 'GST18' ? taxableBase * 0.09 : (taxType === 'GST3' ? taxableBase * 0.015 : 0);

  // Total Amount
  const totalAmount = taxableBase + totalTax;

  // Set values in Invoice Summary card
  document.getElementById('summary-total-items').textContent = scannedItems.length;
  document.getElementById('summary-total-qty').textContent = totalQty.toFixed(3);
  document.getElementById('summary-total-weight').textContent = `${totalWeight.toFixed(3)} g`;

  // Standard Indian formatting for display
  document.getElementById('summary-invoice-amt').textContent = `₹ ${formatCurrency(taxableBase)}`;
  document.getElementById('summary-total-tax').textContent = `₹ ${formatCurrency(totalTax)}`;
  document.getElementById('summary-total-amt').textContent = `₹ ${formatCurrency(totalAmount)}`;

  // Set values in calculation details breakdown
  document.getElementById('calc-subtotal').textContent = `₹ ${formatCurrency(subtotal)}`;
  document.getElementById('calc-cgst').textContent = `₹ ${formatCurrency(cgst)}`;
  document.getElementById('calc-sgst').textContent = `₹ ${formatCurrency(sgst)}`;
  document.getElementById('calc-other').textContent = `₹ ${formatCurrency(otherCharges)}`;
}

// Format currency in Indian format (Lakhs/Crores)
function formatCurrency(number) {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number);
}

// Collapsible components logic
function setupAccordionListeners() {
  // Advanced Options Accordion
  const advTrigger = document.getElementById('advanced-options-trigger');
  const advContent = document.getElementById('advanced-options-content');
  
  advTrigger.addEventListener('click', () => {
    const isOpen = advContent.classList.toggle('open');
    advTrigger.querySelector('.accordion-chevron').style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  });

  // View Calculation Accordion
  const calcTrigger = document.getElementById('calc-trigger-btn');
  const calcContent = document.getElementById('calc-details-content');
  
  calcTrigger.addEventListener('click', () => {
    const isOpen = calcContent.classList.toggle('open');
    calcTrigger.querySelector('.calc-chevron').style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  });
}

// Advanced Options Input change listeners
function setupFormListeners() {
  document.getElementById('tax-type').addEventListener('change', (e) => {
    taxType = e.target.value;
    updateSummary();
  });

  document.getElementById('other-charges').addEventListener('input', (e) => {
    otherCharges = parseFloat(e.target.value) || 0;
    updateSummary();
  });

  document.getElementById('discount-pct').addEventListener('input', (e) => {
    discountPct = parseFloat(e.target.value) || 0;
    updateSummary();
  });

  // Clear PO Selection functionality
  const poSelect = document.getElementById('po-select');
  const clearPoBtn = document.getElementById('clear-po-btn');
  
  clearPoBtn.addEventListener('click', () => {
    poSelect.value = 'none';
    clearPoBtn.style.display = 'none';
    showToast('Purchase Order cleared', 'info');
  });

  poSelect.addEventListener('change', () => {
    if (poSelect.value !== 'none') {
      clearPoBtn.style.display = 'flex';
    } else {
      clearPoBtn.style.display = 'none';
    }
  });
}

// Autocomplete and Item Quick Add Selection
function setupAutocomplete() {
  const searchInput = document.getElementById('item-search-input');
  
  // Basic search autocomplete box creation
  const autocompleteList = document.createElement('div');
  autocompleteList.className = 'autocomplete-suggestions';
  searchInput.parentNode.appendChild(autocompleteList);

  // Position relative parent for absolute container positioning
  searchInput.parentNode.style.position = 'relative';

  // Apply basic styles dynamically (could be in CSS but here is safer for demo compatibility)
  Object.assign(autocompleteList.style, {
    position: 'absolute',
    top: '100%',
    left: '0',
    right: '0',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    zIndex: '100',
    maxHeight: '200px',
    overflowY: 'auto',
    display: 'none'
  });

  searchInput.addEventListener('input', (e) => {
    const value = e.target.value.toLowerCase().trim();
    autocompleteList.innerHTML = '';
    
    if (!value) {
      autocompleteList.style.display = 'none';
      return;
    }

    const matches = itemCatalog.filter(item => 
      item.code.toLowerCase().includes(value) || 
      item.description.toLowerCase().includes(value)
    );

    if (matches.length === 0) {
      autocompleteList.innerHTML = '<div style="padding: 10px 14px; font-size: 13px; color: #64748b;">No items found</div>';
    } else {
      matches.forEach(item => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.innerHTML = `
          <strong style="color: #0f172a; font-family: monospace;">${item.code}</strong> - 
          <span style="color: #334155;">${item.description} (${item.purity})</span>
        `;
        Object.assign(div.style, {
          padding: '10px 14px',
          fontSize: '13px',
          cursor: 'pointer',
          borderBottom: '1px solid #f1f5f9'
        });

        div.addEventListener('mouseover', () => {
          div.style.backgroundColor = '#eff6ff';
        });
        div.addEventListener('mouseout', () => {
          div.style.backgroundColor = 'transparent';
        });

        div.addEventListener('click', () => {
          searchInput.value = item.code;
          autocompleteList.style.display = 'none';
          // Auto fill form attributes or immediately add
        });
        autocompleteList.appendChild(div);
      });
    }
    autocompleteList.style.display = 'block';
  });

  // Hide autocomplete on click outside
  document.addEventListener('click', (e) => {
    if (e.target !== searchInput) {
      autocompleteList.style.display = 'none';
    }
  });
}

// Action button handlers (Add Item, Manual Item, Save, Draft)
function setupActionListeners() {
  const addItemBtn = document.getElementById('add-item-btn');
  const searchInput = document.getElementById('item-search-input');
  const qtyInput = document.getElementById('qty-input');

  // Trigger add item
  addItemBtn.addEventListener('click', triggerAddItem);
  
  // Enter key inside search box adds item
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      triggerAddItem();
    }
  });

  function triggerAddItem() {
    const codeOrQuery = searchInput.value.trim().toUpperCase();
    const qty = parseFloat(qtyInput.value) || 1;

    if (!codeOrQuery) {
      showToast('Please type an item code or scan a barcode', 'info');
      return;
    }

    // Try to find catalog matching item
    let catalogItem = itemCatalog.find(item => item.code === codeOrQuery);
    
    // If not found, create a mock dynamic item
    if (!catalogItem) {
      catalogItem = {
        code: codeOrQuery.startsWith('ITM-') ? codeOrQuery : `ITM-000${Math.floor(100 + Math.random() * 900)}`,
        description: codeOrQuery.startsWith('ITM-') ? 'Gold Custom Jewel' : codeOrQuery,
        purity: '22K',
        grossWt: 8.500,
        netWt: 8.200,
        rate: 52000.00
      };
    }

    // Add to items list
    const newItem = {
      id: itemIdCounter++,
      code: catalogItem.code,
      description: catalogItem.description,
      purity: catalogItem.purity,
      grossWt: catalogItem.grossWt * qty,
      netWt: catalogItem.netWt * qty,
      qty: qty,
      rate: catalogItem.rate,
      amount: catalogItem.rate * qty
    };

    scannedItems.push(newItem);
    renderTable();
    updateSummary();

    // Reset inputs
    searchInput.value = '';
    qtyInput.value = '1.000';
    
    showToast(`Added ${catalogItem.description} x${qty.toFixed(0)}`, 'success');
  }

  // Add Manual Item link simulation
  document.getElementById('add-manual-item-btn').addEventListener('click', () => {
    const desc = prompt('Enter Item Description:', 'Gold Ring Special');
    if (!desc) return;
    const purity = prompt('Enter Purity (e.g. 22K, 18K):', '22K') || '22K';
    const grossWt = parseFloat(prompt('Enter Gross Weight (g):', '10.50')) || 10.5;
    const netWt = parseFloat(prompt('Enter Net Weight (g):', '10.10')) || 10.1;
    const qty = parseFloat(prompt('Enter Quantity (pcs):', '1')) || 1;
    const rate = parseFloat(prompt('Enter Rate (₹):', '53000')) || 53000;

    const manualItem = {
      id: itemIdCounter++,
      code: `ITM-000${Math.floor(100 + Math.random() * 900)}`,
      description: desc,
      purity: purity,
      grossWt: grossWt * qty,
      netWt: netWt * qty,
      qty: qty,
      rate: rate,
      amount: rate * qty
    };

    scannedItems.push(manualItem);
    renderTable();
    updateSummary();
    showToast(`Added manual item: ${desc}`, 'success');
  });

  // Footer Actions
  document.getElementById('btn-cancel').addEventListener('click', () => {
    if (confirm('Are you sure you want to discard this GRN draft?')) {
      scannedItems = [];
      renderTable();
      updateSummary();
      showToast('GRN Draft Discarded', 'info');
    }
  });

  document.getElementById('btn-draft').addEventListener('click', saveDraftAction);
  document.getElementById('btn-save-print').addEventListener('click', savePrintAction);
  document.getElementById('btn-save').addEventListener('click', saveAction);
}

// Row edit & delete actions
function setupRowActionListeners() {
  // Delete Row
  document.querySelectorAll('.delete-row-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const row = e.target.closest('tr');
      const itemId = parseInt(row.getAttribute('data-item-id'));
      
      const itemIndex = scannedItems.findIndex(item => item.id === itemId);
      if (itemIndex > -1) {
        const item = scannedItems[itemIndex];
        scannedItems.splice(itemIndex, 1);
        renderTable();
        updateSummary();
        showToast(`Removed ${item.description}`, 'info');
      }
    });
  });

  // Edit Row (Simple prompt for demo simplicity, premium styling)
  document.querySelectorAll('.edit-row-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const row = e.target.closest('tr');
      const itemId = parseInt(row.getAttribute('data-item-id'));
      const item = scannedItems.find(i => i.id === itemId);
      
      if (item) {
        const newQty = parseFloat(prompt(`Edit Quantity for ${item.description}:`, item.qty)) || item.qty;
        const newGross = parseFloat(prompt(`Edit Gross Wt. (g) for ${item.description}:`, item.grossWt)) || item.grossWt;
        const newNet = parseFloat(prompt(`Edit Net Wt. (g) for ${item.description}:`, item.netWt)) || item.netWt;
        const newRate = parseFloat(prompt(`Edit Rate (₹) for ${item.description}:`, item.rate)) || item.rate;

        item.qty = newQty;
        item.grossWt = newGross;
        item.netWt = newNet;
        item.rate = newRate;
        item.amount = newRate * newQty;

        renderTable();
        updateSummary();
        showToast(`Updated ${item.description}`, 'success');
      }
    });
  });
}

// Keyboard shortcuts mapping
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Prevent browser default keys if we want, but let's handle the function keys
    if (e.key === 'F3') {
      e.preventDefault();
      document.getElementById('item-search-input').focus();
      showToast('Scanner search focused', 'info');
    }
    if (e.key === 'F4') {
      e.preventDefault();
      saveDraftAction();
    }
    if (e.key === 'F9') {
      e.preventDefault();
      savePrintAction();
    }
    if (e.key === 'F2') {
      e.preventDefault();
      saveAction();
    }
  });
}

// Separate helper functions for actions
function saveDraftAction() {
  showToast('GRN saved as Draft successfully (F4)', 'success');
}

function savePrintAction() {
  showToast('GRN Saved & Print Job Sent to main counter printer (F9)', 'success');
}

function saveAction() {
  showToast('Goods Received Note saved and inventory stock updated (F2)', 'success');
}
