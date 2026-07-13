// Mock GRN Database with detailed line-item structures
let grnReceipts = [
  {
    id: 1,
    grnNumber: 'U3-GRN00001',
    date: '05/07/2026',
    supplier: 'Shree Radhe Jewellers',
    invoiceNo: 'INV-4501/24-25',
    invoiceDate: '04/07/2026',
    warehouse: 'Main Warehouse',
    employee: 'Amit Kumar',
    status: 'Completed',
    subtotal: 510000.00,
    otherCharges: 12500.00,
    tax: 15675.00, // 3% GST on (subtotal + other)
    totalAmount: 538175.00,
    selected: false,
    items: [
      { description: 'Gold Chain 22K', qty: 5, netWt: 60.625, amount: 270000.00 },
      { description: 'Gold Bangle Set', qty: 2, netWt: 62.200, amount: 240000.00 }
    ]
  },
  {
    id: 2,
    grnNumber: 'U3-GRN00002',
    date: '09/07/2026',
    supplier: 'Shree Radhe Jewellers',
    invoiceNo: 'INV-4587/24-25',
    invoiceDate: '09/07/2026',
    warehouse: 'Main Warehouse',
    employee: 'Amit Kumar',
    status: 'Draft',
    subtotal: 480000.00,
    otherCharges: 16250.00,
    tax: 14887.50,
    totalAmount: 511137.50,
    selected: false,
    items: [
      { description: 'Gold Chain 22K', qty: 2, netWt: 24.250, amount: 108000.00 },
      { description: 'Gold Ring 22K', qty: 3, netWt: 15.900, amount: 93000.00 },
      { description: 'Gold Bangle Set', qty: 2, netWt: 28.900, amount: 126000.00 },
      { description: 'Gold Pendant 18K', qty: 5, netWt: 15.250, amount: 90000.00 },
      { description: 'Gold Earrings 22K', qty: 4, netWt: 18.400, amount: 112000.00 }
    ]
  },
  {
    id: 3,
    grnNumber: 'U3-GRN00003',
    date: '10/07/2026',
    supplier: 'Srinath Ornaments',
    invoiceNo: 'SRI-9875',
    invoiceDate: '08/07/2026',
    warehouse: 'Storage B',
    employee: 'Sumit Shah',
    status: 'Completed',
    subtotal: 185000.00,
    otherCharges: 5000.00,
    tax: 5700.00,
    totalAmount: 195700.00,
    selected: false,
    items: [
      { description: 'Gold Ring Classic', qty: 5, netWt: 30.000, amount: 180000.00 },
      { description: 'Diamond Nosepin 18K', qty: 1, netWt: 0.950, amount: 5000.00 }
    ]
  },
  {
    id: 4,
    grnNumber: 'U3-GRN00004',
    date: '11/07/2026',
    supplier: 'Karan Gold Wholesale',
    invoiceNo: 'KGN-2026/04',
    invoiceDate: '10/07/2026',
    warehouse: 'Showroom',
    employee: 'Rohan Roy',
    status: 'Completed',
    subtotal: 310000.00,
    otherCharges: 8500.00,
    tax: 9555.00,
    totalAmount: 328055.00,
    selected: false,
    items: [
      { description: 'Gold Bracelet 22K', qty: 5, netWt: 89.000, amount: 275000.00 },
      { description: 'Gold Ring Classic', qty: 1, netWt: 6.000, amount: 35000.00 }
    ]
  },
  {
    id: 5,
    grnNumber: 'U3-GRN00005',
    date: '12/07/2026',
    supplier: 'Srinath Ornaments',
    invoiceNo: 'SRI-9920',
    invoiceDate: '12/07/2026',
    warehouse: 'Main Warehouse',
    employee: 'Amit Kumar',
    status: 'Draft',
    subtotal: 75000.00,
    otherCharges: 2500.00,
    tax: 2325.00,
    totalAmount: 79825.00,
    selected: false,
    items: [
      { description: 'Diamond Ring 18K', qty: 1, netWt: 5.300, amount: 75000.00 }
    ]
  },
  {
    id: 6,
    grnNumber: 'U3-GRN00006',
    date: '12/07/2026',
    supplier: 'Karan Gold Wholesale',
    invoiceNo: 'KGN-2026/09',
    invoiceDate: '11/07/2026',
    warehouse: 'Showroom',
    employee: 'Rohan Roy',
    status: 'Completed',
    subtotal: 256000.00,
    otherCharges: 7000.00,
    tax: 7890.00,
    totalAmount: 270890.00,
    selected: false,
    items: [
      { description: 'Gold Necklace Premium', qty: 1, netWt: 43.800, amount: 256000.00 }
    ]
  },
  {
    id: 7,
    grnNumber: 'U3-GRN00007',
    date: '12/07/2026',
    supplier: 'Shree Radhe Jewellers',
    invoiceNo: 'INV-4620/24-25',
    invoiceDate: '12/07/2026',
    warehouse: 'Storage B',
    employee: 'Sumit Shah',
    status: 'Draft',
    subtotal: 104500.00,
    otherCharges: 3000.00,
    tax: 3225.00,
    totalAmount: 110725.00,
    selected: false,
    items: [
      { description: 'Gold Mangalsutra', qty: 1, netWt: 18.000, amount: 104500.00 }
    ]
  },
  {
    id: 8,
    grnNumber: 'U3-GRN00008',
    date: '12/07/2026',
    supplier: 'Srinath Ornaments',
    invoiceNo: 'SRI-9988',
    invoiceDate: '12/07/2026',
    warehouse: 'Main Warehouse',
    employee: 'Amit Kumar',
    status: 'Completed',
    subtotal: 120800.00,
    otherCharges: 4000.00,
    tax: 3744.00,
    totalAmount: 128544.00,
    selected: false,
    items: [
      { description: 'Gold Bracelet Curve', qty: 1, netWt: 20.500, amount: 120800.00 }
    ]
  }
];

// Active selected receipt for detailed preview
let activeReceipt = grnReceipts[1]; // default to grn U3-GRN00002

// Filter state
let searchQuery = '';
let activeChipFilters = new Set();
let advFilters = {
  supplier: 'ALL',
  warehouse: 'ALL',
  status: 'ALL'
};

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // Simulate skeleton load on load
  simulateSkeletonLoad();

  // Setup listeners
  setupFilters();
  setupTableInteractivity();
  setupBulkActions();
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

// Skeleton loading simulator (800ms)
function simulateSkeletonLoad() {
  const skeletonBody = document.getElementById('grn-skeleton-body');
  const actualBody = document.getElementById('grn-table-body');
  
  skeletonBody.style.display = '';
  actualBody.style.display = 'none';

  setTimeout(() => {
    skeletonBody.style.display = 'none';
    actualBody.style.display = '';
    
    animateKPIs();
    applyFiltersAndRender();
  }, 800);
}

// KPI count-up animation
function animateKPIs() {
  const grnsEl = document.querySelector('#kpi-total-grns .kpi-value');
  const valueEl = document.querySelector('#kpi-total-val .kpi-value');
  const completedEl = document.querySelector('#kpi-completed .kpi-value');
  const draftsEl = document.querySelector('#kpi-drafts .kpi-value');

  animateCount(grnsEl, 0, grnReceipts.length, 1000);
  
  let totalVal = grnReceipts.reduce((acc, curr) => acc + curr.totalAmount, 0);
  animateCountCurrency(valueEl, 0, totalVal, 1000);

  let completed = grnReceipts.filter(r => r.status === 'Completed').length;
  animateCount(completedEl, 0, completed, 1000);

  let drafts = grnReceipts.filter(r => r.status === 'Draft').length;
  animateCount(draftsEl, 0, drafts, 1000);
}

function animateCount(element, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    element.textContent = Math.floor(progress * (end - start) + start);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

function animateCountCurrency(element, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const val = progress * (end - start) + start;
    element.textContent = `₹ ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(val)}`;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// Formatting currency
function formatCurrency(number) {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number);
}

// Filter inputs configuration
function setupFilters() {
  const searchInput = document.getElementById('grn-search-input');
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    applyFiltersAndRender();
  });

  // Toggling Advanced filters accordion
  const filterToggle = document.getElementById('btn-toggle-filters');
  const advancedPanel = document.getElementById('advanced-filters-panel');
  const filterBadge = document.getElementById('filter-badge-count');

  filterToggle.addEventListener('click', () => {
    const isHidden = advancedPanel.style.display === 'none';
    advancedPanel.style.display = isHidden ? '' : 'none';
    filterToggle.classList.toggle('active', isHidden);
  });

  // Select filters changed
  document.querySelectorAll('.filter-select').forEach(select => {
    select.addEventListener('change', () => {
      const supplier = document.getElementById('adv-supplier').value;
      const warehouse = document.getElementById('adv-warehouse').value;
      const status = document.getElementById('adv-status').value;

      advFilters = { supplier, warehouse, status };

      let activeFiltersCount = 0;
      if (supplier !== 'ALL') activeFiltersCount++;
      if (warehouse !== 'ALL') activeFiltersCount++;
      if (status !== 'ALL') activeFiltersCount++;

      if (activeFiltersCount > 0) {
        filterBadge.style.display = 'flex';
        filterBadge.textContent = activeFiltersCount;
      } else {
        filterBadge.style.display = 'none';
      }

      applyFiltersAndRender();
    });
  });

  // Chip filters
  document.querySelectorAll('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      const isActive = btn.classList.toggle('active');

      if (isActive) {
        activeChipFilters.add(filter);
      } else {
        activeChipFilters.delete(filter);
      }

      applyFiltersAndRender();
    });
  });

  // Reset filters
  document.getElementById('btn-reset-adv-filters').addEventListener('click', resetAllFilters);
  document.getElementById('btn-empty-clear-filters').addEventListener('click', resetAllFilters);

  function resetAllFilters() {
    searchInput.value = '';
    searchQuery = '';
    
    document.getElementById('adv-supplier').value = 'ALL';
    document.getElementById('adv-warehouse').value = 'ALL';
    document.getElementById('adv-status').value = 'ALL';
    advFilters = { supplier: 'ALL', warehouse: 'ALL', status: 'ALL' };
    filterBadge.style.display = 'none';

    document.querySelectorAll('.chip-btn').forEach(c => c.classList.remove('active'));
    activeChipFilters.clear();

    applyFiltersAndRender();
    showToast('Filters cleared', 'info');
  }
}

// Core filtering logic
function applyFiltersAndRender() {
  const filtered = grnReceipts.filter(receipt => {
    // 1. Text Search matching grn number, supplier, invoice, or employee
    const q = searchQuery.toLowerCase().trim();
    const textMatch = !q || 
                      receipt.grnNumber.toLowerCase().includes(q) || 
                      receipt.supplier.toLowerCase().includes(q) || 
                      receipt.invoiceNo.toLowerCase().includes(q) || 
                      receipt.employee.toLowerCase().includes(q);

    // 2. Chip filters matching
    let chipMatch = true;
    activeChipFilters.forEach(chip => {
      if (chip === 'Completed' && receipt.status !== 'Completed') chipMatch = false;
      if (chip === 'Draft' && receipt.status !== 'Draft') chipMatch = false;
      if (chip === 'Today' && receipt.date !== '12/07/2026') chipMatch = false; // Mock today date
      if (chip === 'This Week' && !['12/07/2026', '11/07/2026', '10/07/2026', '09/07/2026'].includes(receipt.date)) chipMatch = false;
      if (chip === 'High Value' && receipt.totalAmount < 300000) chipMatch = false;
      if (chip === 'Radhe' && !receipt.supplier.includes('Radhe')) chipMatch = false;
    });

    // 3. Advanced options matching
    const supplierMatch = advFilters.supplier === 'ALL' || receipt.supplier === advFilters.supplier;
    const warehouseMatch = advFilters.warehouse === 'ALL' || receipt.warehouse === advFilters.warehouse;
    const statusMatch = advFilters.status === 'ALL' || receipt.status === advFilters.status;

    return textMatch && chipMatch && supplierMatch && warehouseMatch && statusMatch;
  });

  renderTable(filtered);
  updateKPIsSummary(filtered);
}

// Update table rows
function renderTable(items) {
  const tbody = document.getElementById('grn-table-body');
  const emptyState = document.getElementById('table-empty-state');
  
  tbody.innerHTML = '';

  if (items.length === 0) {
    emptyState.style.display = '';
    return;
  }

  emptyState.style.display = 'none';

  items.forEach(receipt => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-id', receipt.id);

    if (activeReceipt && activeReceipt.id === receipt.id) {
      tr.className = 'preview-active';
    }

    const statusClass = receipt.status.toLowerCase();
    
    // Summing items variables
    const totalQty = receipt.items.reduce((acc, curr) => acc + curr.qty, 0);
    const totalWt = receipt.items.reduce((acc, curr) => acc + curr.netWt, 0);

    tr.innerHTML = `
      <td class="col-checkbox">
        <input type="checkbox" class="row-checkbox" ${receipt.selected ? 'checked' : ''}>
      </td>
      <td><span class="item-code">${receipt.grnNumber}</span></td>
      <td>${receipt.date}</td>
      <td class="text-left font-medium">${receipt.supplier}</td>
      <td>${receipt.invoiceNo}</td>
      <td class="text-right font-medium">${totalQty.toFixed(3)} pcs</td>
      <td class="text-right">${totalWt.toFixed(3)} g</td>
      <td class="text-right font-semibold">${formatCurrency(receipt.totalAmount)}</td>
      <td>
        <span class="status-badge ${statusClass}">${receipt.status}</span>
      </td>
      <td>
        <div class="action-buttons">
          <button class="action-view-btn" title="View GRN"><i data-lucide="eye"></i></button>
          <button class="action-print-btn" title="Print Tag Labels"><i data-lucide="printer"></i></button>
        </div>
      </td>
    `;

    // Row selection for detailed preview
    tr.addEventListener('click', (e) => {
      if (e.target.type === 'checkbox' || e.target.closest('.action-buttons')) {
        return;
      }
      selectReceipt(receipt);
    });

    // Checkbox changed
    tr.querySelector('.row-checkbox').addEventListener('change', (e) => {
      receipt.selected = e.target.checked;
      updateBulkActionBar();
    });

    // Inner action triggers
    tr.querySelector('.action-view-btn').addEventListener('click', () => {
      selectReceipt(receipt);
      showToast(`Inspecting ${receipt.grnNumber}`, 'info');
    });

    tr.querySelector('.action-print-btn').addEventListener('click', () => {
      showToast(`Barcode printer queued for items of ${receipt.grnNumber}`, 'success');
    });

    tbody.appendChild(tr);
  });

  lucide.createIcons();
  updateHeaderCheckboxState(items);
}

function updateHeaderCheckboxState(itemsList) {
  const headerCheck = document.getElementById('header-select-all-grn');
  const allChecked = itemsList.length > 0 && itemsList.every(i => i.selected);
  headerCheck.checked = allChecked;
}

// Selected receipt update detail drawer
function selectReceipt(receipt) {
  activeReceipt = receipt;
  
  document.querySelectorAll('#grn-table-body tr').forEach(tr => {
    tr.classList.remove('preview-active');
    const id = parseInt(tr.getAttribute('data-id'));
    if (id === receipt.id) {
      tr.classList.add('preview-active');
    }
  });

  updateDetailPanel(receipt);
}

function updateDetailPanel(receipt) {
  const panel = document.getElementById('grn-detail-panel');
  const empty = document.getElementById('detail-panel-empty-state');

  if (!receipt) {
    panel.style.display = 'none';
    empty.style.display = '';
    return;
  }

  panel.style.display = '';
  empty.style.display = 'none';

  // Info details mapping
  document.getElementById('detail-grn-number').textContent = receipt.grnNumber;
  document.getElementById('detail-supplier-name').textContent = receipt.supplier;
  
  const badge = document.getElementById('detail-status-badge');
  badge.className = `status-badge ${receipt.status.toLowerCase()}`;
  badge.textContent = receipt.status;

  document.getElementById('detail-invoice-no').textContent = receipt.invoiceNo;
  document.getElementById('detail-invoice-date').textContent = receipt.invoiceDate;
  document.getElementById('detail-warehouse').textContent = receipt.warehouse;
  document.getElementById('detail-employee').textContent = receipt.employee;

  // Render received nested items
  const itemsBody = document.getElementById('grn-detail-items-body');
  itemsBody.innerHTML = '';

  receipt.items.forEach(item => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = '1px solid #e2e8f0';
    tr.innerHTML = `
      <td style="padding: 8px; font-weight: 500; color: #334155;">${item.description}</td>
      <td style="padding: 8px; text-align: right; font-family: monospace;">${item.qty} pcs</td>
      <td style="padding: 8px; text-align: right; font-family: monospace;">${item.netWt.toFixed(3)}g</td>
      <td style="padding: 8px; text-align: right; font-weight: 600;">₹${formatCurrency(item.amount)}</td>
    `;
    itemsBody.appendChild(tr);
  });

  // Calculate pricing summaries
  document.getElementById('detail-subtotal').textContent = `₹ ${formatCurrency(receipt.subtotal)}`;
  document.getElementById('detail-other-charges').textContent = `₹ ${formatCurrency(receipt.otherCharges)}`;
  document.getElementById('detail-taxes').textContent = `₹ ${formatCurrency(receipt.tax)}`;
  document.getElementById('detail-grand-total').textContent = `₹ ${formatCurrency(receipt.totalAmount)}`;

  // Bind click buttons inside detail cards
  document.getElementById('btn-print-grn').onclick = () => {
    showToast(`Print receipt preview sent to printer for ${receipt.grnNumber}`, 'success');
  };
  document.getElementById('btn-edit-grn').onclick = () => {
    showToast(`Redirecting to edit draft ${receipt.grnNumber}...`, 'info');
    // Simulate redirection
    setTimeout(() => {
      window.location.href = `index.html`;
    }, 1000);
  };
}

// Floating bulk items selected operations
function setupTableInteractivity() {
  const headerCheck = document.getElementById('header-select-all-grn');
  headerCheck.addEventListener('change', (e) => {
    const checked = e.target.checked;
    
    // Set checked state in mock array for visible filtered items
    document.querySelectorAll('#grn-table-body tr').forEach(tr => {
      const id = parseInt(tr.getAttribute('data-id'));
      const receipt = grnReceipts.find(r => r.id === id);
      if (receipt) {
        receipt.selected = checked;
        tr.querySelector('.row-checkbox').checked = checked;
      }
    });

    updateBulkActionBar();
  });
}

function updateBulkActionBar() {
  const bar = document.getElementById('bottom-bulk-actions');
  const countSpan = document.getElementById('bulk-selected-count');
  
  const selectedCount = grnReceipts.filter(r => r.selected).length;
  
  if (selectedCount > 0) {
    countSpan.textContent = selectedCount;
    bar.classList.add('open');
  } else {
    bar.classList.remove('open');
  }
}

function setupBulkActions() {
  // Cancel checklist selection
  document.getElementById('btn-bulk-close').addEventListener('click', () => {
    grnReceipts.forEach(r => r.selected = false);
    document.getElementById('header-select-all-grn').checked = false;
    document.querySelectorAll('.row-checkbox').forEach(cb => cb.checked = false);
    updateBulkActionBar();
  });

  // Bulk print receipts
  document.getElementById('btn-bulk-print').addEventListener('click', () => {
    const count = grnReceipts.filter(r => r.selected).length;
    showToast(`Sent ${count} bills to printer queue successfully.`, 'success');
    resetBulkSelection();
  });

  // Bulk CSV export
  document.getElementById('btn-bulk-export').addEventListener('click', () => {
    const count = grnReceipts.filter(r => r.selected).length;
    showToast(`Exported ${count} receipts logs to CSV file format`, 'success');
    resetBulkSelection();
  });

  // Bulk delete/discard drafts
  document.getElementById('btn-bulk-delete').addEventListener('click', () => {
    const selected = grnReceipts.filter(r => r.selected);
    const drafts = selected.filter(r => r.status === 'Draft');

    if (drafts.length === 0) {
      showToast('Only receipts in Draft state can be discarded!', 'error');
      return;
    }

    if (confirm(`Are you sure you want to discard the ${drafts.length} selected GRN drafts?`)) {
      drafts.forEach(draft => {
        const idx = grnReceipts.findIndex(r => r.id === draft.id);
        if (idx > -1) {
          grnReceipts.splice(idx, 1);
        }
      });
      showToast(`Discarded ${drafts.length} draft notes successfully.`, 'success');
      resetBulkSelection();
      applyFiltersAndRender();
      if (activeReceipt && !grnReceipts.find(r => r.id === activeReceipt.id)) {
        activeReceipt = grnReceipts[0] || null;
        updateDetailPanel(activeReceipt);
      }
    }
  });

  // Header refresh synchronization button
  document.getElementById('btn-refresh-grns').addEventListener('click', () => {
    showToast('Syncing shipment logs with main company accounting database...', 'info');
    simulateSkeletonLoad();
  });

  function resetBulkSelection() {
    grnReceipts.forEach(r => r.selected = false);
    updateBulkActionBar();
    applyFiltersAndRender();
  }
}

// KPI numbers update based on filtered results
function updateKPIsSummary(filteredList) {
  let val = filteredList.reduce((acc, curr) => acc + curr.totalAmount, 0);
  let completed = filteredList.filter(r => r.status === 'Completed').length;
  let drafts = filteredList.filter(r => r.status === 'Draft').length;

  document.querySelector('#kpi-total-grns .kpi-value').textContent = filteredList.length;
  document.querySelector('#kpi-total-val .kpi-value').textContent = `₹ ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(val)}`;
  document.querySelector('#kpi-completed .kpi-value').textContent = completed;
  document.querySelector('#kpi-drafts .kpi-value').textContent = drafts;
}

// Keyboard shortcuts handlers mapping
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F3') {
      e.preventDefault();
      document.getElementById('grn-search-input').focus();
      showToast('Search log ready', 'info');
    }
    if (e.key === 'F4') {
      e.preventDefault();
      document.getElementById('btn-toggle-filters').click();
    }
    if (e.key === 'F2') {
      e.preventDefault();
      if (activeReceipt) {
        document.getElementById('btn-print-grn').click();
      }
    }
    if (e.key === 'Escape') {
      document.getElementById('btn-bulk-close').click();
    }
  });
}
