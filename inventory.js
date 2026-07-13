// Mock Inventory Database (12 detailed items matching Screen 3 requirements)
let inventoryItems = [
  { id: 1, barcode: 'BC-000125', code: 'ITM-000125', description: 'Gold Chain 22K', category: 'Chain', purity: '22K', metal: 'Gold', grossWt: 25.000, netWt: 24.250, branch: 'Main Showroom', location: 'Counter A, Tray 4', status: 'Available', HUID: 'Z89F2A1', mrp: 135400.00, makingCharge: 12000.00, image: 'gold_chain.png', receivedDate: '20/05/2025', taggedDate: '20/05/2025', transferredDate: '22/05/2025', finalDate: '23/05/2025', selected: false },
  { id: 2, barcode: 'BC-000126', code: 'ITM-000126', description: 'Diamond Ring 18K', category: 'Ring', purity: '18K', metal: 'Diamond', grossWt: 5.500, netWt: 5.300, branch: 'Main Showroom', location: 'Counter B, Tray 1', status: 'Available', HUID: 'D76H1W9', mrp: 75000.00, makingCharge: 8500.00, image: 'diamond_ring.png', receivedDate: '21/05/2025', taggedDate: '21/05/2025', transferredDate: '22/05/2025', finalDate: '23/05/2025', selected: false },
  { id: 3, barcode: 'BC-000127', code: 'ITM-000127', description: 'Gold Bangle Set', category: 'Bangle', purity: '22K', metal: 'Gold', grossWt: 32.000, netWt: 31.100, branch: 'Mumbai Branch', location: 'Locker B, Drawer 2', status: 'Reserved', HUID: 'B34M6L2', mrp: 182450.00, makingCharge: 15000.00, image: 'gold_bangle.png', receivedDate: '18/05/2025', taggedDate: '18/05/2025', transferredDate: '19/05/2025', finalDate: '20/05/2025', selected: false },
  { id: 4, barcode: 'BC-000128', code: 'ITM-000128', description: 'Gold Necklace Premium', category: 'Necklace', purity: '22K', metal: 'Gold', grossWt: 45.000, netWt: 43.800, branch: 'Main Showroom', location: 'Counter A, Tray 1', status: 'Available', HUID: 'N90A2F8', mrp: 256000.00, makingCharge: 20000.00, image: 'gold_necklace.png', receivedDate: '20/05/2025', taggedDate: '20/05/2025', transferredDate: '21/05/2025', finalDate: '22/05/2025', selected: false },
  { id: 5, barcode: 'BC-000129', code: 'ITM-000129', description: 'Gold Earrings 22K', category: 'Earrings', purity: '22K', metal: 'Gold', grossWt: 4.750, netWt: 4.600, branch: 'Delhi Hub', location: 'Counter C, Tray 2', status: 'Available', HUID: 'E12P9T3', mrp: 26500.00, makingCharge: 3000.00, image: 'gold_chain.png', receivedDate: '19/05/2025', taggedDate: '19/05/2025', transferredDate: '20/05/2025', finalDate: '21/05/2025', selected: false },
  { id: 6, barcode: 'BC-000130', code: 'ITM-000130', description: 'Diamond Earrings 18K', category: 'Earrings', purity: '18K', metal: 'Diamond', grossWt: 3.200, netWt: 3.050, branch: 'Main Showroom', location: 'Counter B, Tray 2', status: 'Reserved', HUID: 'E54S8K1', mrp: 45000.00, makingCharge: 6000.00, image: 'diamond_ring.png', receivedDate: '21/05/2025', taggedDate: '21/05/2025', transferredDate: '22/05/2025', finalDate: '23/05/2025', selected: false },
  { id: 7, barcode: 'BC-000131', code: 'ITM-000131', description: 'Gold Bangle Single', category: 'Bangle', purity: '22K', metal: 'Gold', grossWt: 15.000, netWt: 14.450, branch: 'Mumbai Branch', location: 'Counter D, Tray 1', status: 'Transferred', HUID: 'B12K9L3', mrp: 82450.00, makingCharge: 7500.00, image: 'gold_bangle.png', receivedDate: '15/05/2025', taggedDate: '15/05/2025', transferredDate: '17/05/2025', finalDate: 'Pending', selected: false },
  { id: 8, barcode: 'BC-000132', code: 'ITM-000132', description: 'Gold Pendant Leaf', category: 'Pendant', purity: '18K', metal: 'Gold', grossWt: 3.200, netWt: 3.050, branch: 'Main Showroom', location: 'Counter A, Tray 5', status: 'Available', HUID: 'P89L2F3', mrp: 18000.00, makingCharge: 2500.00, image: 'gold_chain.png', receivedDate: '20/05/2025', taggedDate: '20/05/2025', transferredDate: '21/05/2025', finalDate: '22/05/2025', selected: false },
  { id: 9, barcode: 'BC-000133', code: 'ITM-000133', description: 'Gold Ring Classic', category: 'Ring', purity: '22K', metal: 'Gold', grossWt: 6.200, netWt: 6.000, branch: 'Main Showroom', location: 'Counter A, Tray 3', status: 'Available', HUID: 'R77L9P2', mrp: 36000.00, makingCharge: 3200.00, image: 'diamond_ring.png', receivedDate: '19/05/2025', taggedDate: '19/05/2025', transferredDate: '20/05/2025', finalDate: '21/05/2025', selected: false },
  { id: 10, barcode: 'BC-000134', code: 'ITM-000134', description: 'Diamond Pendant Cross', category: 'Pendant', purity: '18K', metal: 'Diamond', grossWt: 4.500, netWt: 4.200, branch: 'Delhi Hub', location: 'Counter C, Tray 1', status: 'Sold', HUID: 'P44M8N3', mrp: 56200.00, makingCharge: 7000.00, image: 'gold_chain.png', receivedDate: '12/05/2025', taggedDate: '12/05/2025', transferredDate: '14/05/2025', finalDate: '16/05/2025', selected: false },
  { id: 11, barcode: 'BC-000135', code: 'ITM-000135', description: 'Gold Mangalsutra', category: 'Necklace', purity: '22K', metal: 'Gold', grossWt: 18.500, netWt: 18.000, branch: 'Main Showroom', location: 'Counter A, Tray 2', status: 'Repair', HUID: 'M99X8Z1', mrp: 104500.00, makingCharge: 9000.00, image: 'gold_necklace.png', receivedDate: '08/05/2025', taggedDate: '08/05/2025', transferredDate: '10/05/2025', finalDate: '12/05/2025', selected: false },
  { id: 12, barcode: 'BC-000136', code: 'ITM-000136', description: 'Gold Bracelet Curve', category: 'Bracelet', purity: '22K', metal: 'Gold', grossWt: 21.200, netWt: 20.500, branch: 'Mumbai Branch', location: 'Locker B, Drawer 1', status: 'Hold', HUID: 'B77Y8C3', mrp: 120800.00, makingCharge: 10500.00, image: 'gold_bangle.png', receivedDate: '11/05/2025', taggedDate: '11/05/2025', transferredDate: '13/05/2025', finalDate: '14/05/2025', selected: false }
];

// Active row for preview (default to item 1)
let activeItem = inventoryItems[0];

// Filter states
let searchQuery = '';
let activeChipFilters = new Set();
let advFilters = {
  category: 'ALL',
  metal: 'ALL',
  purity: 'ALL',
  branch: 'ALL',
  status: 'ALL'
};

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide
  lucide.createIcons();

  // Setup simulated skeleton loading delay
  simulateSkeletonLoad();

  // Setup Event Listeners
  setupAccordionFilters();
  setupSearchAndChips();
  setupRowSelection();
  setupBulkActions();
  setupKeyboardShortcuts();
});

// Toast System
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
  const skeletonBody = document.getElementById('inventory-skeleton-body');
  const actualBody = document.getElementById('inventory-table-body');
  
  // Show skeleton, hide actual
  skeletonBody.style.display = '';
  actualBody.style.display = 'none';

  setTimeout(() => {
    skeletonBody.style.display = 'none';
    actualBody.style.display = '';
    
    // Animate stats and draw table
    animateKPICounters();
    applyFiltersAndRender();
  }, 800);
}

// KPI counters count-up animation
function animateKPICounters() {
  const animElements = document.querySelectorAll('.anim-counter');
  animElements.forEach(el => {
    const target = parseInt(el.getAttribute('data-target')) || 0;
    animateCount(el, 0, target, 1000);
  });

  const currencyElements = document.querySelectorAll('.anim-counter-currency');
  currencyElements.forEach(el => {
    const target = parseFloat(el.getAttribute('data-target')) || 0;
    animateCountCurrency(el, 0, target, 1000);
  });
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
    const currentVal = progress * (end - start) + start;
    element.textContent = `₹ ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(currentVal)}`;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// Apply Filters & Render Table
function applyFiltersAndRender() {
  // Filter mock database
  const filtered = inventoryItems.filter(item => {
    // 1. Text Search query matching multiple fields
    const q = searchQuery.toLowerCase();
    const textMatch = !q || 
                      item.description.toLowerCase().includes(q) || 
                      item.barcode.toLowerCase().includes(q) || 
                      item.code.toLowerCase().includes(q) || 
                      item.HUID.toLowerCase().includes(q) || 
                      item.branch.toLowerCase().includes(q);

    // 2. Quick chips active filter matching
    let chipMatch = true;
    activeChipFilters.forEach(chip => {
      if (chip === '22K' && item.purity !== '22K') chipMatch = false;
      if (chip === '18K' && item.purity !== '18K') chipMatch = false;
      if (chip === 'Diamond' && item.metal !== 'Diamond') chipMatch = false;
      if (chip === 'Gold' && item.metal !== 'Gold') chipMatch = false;
      if (chip === 'Silver' && item.metal !== 'Silver') chipMatch = false;
      if (chip === 'Ring' && item.category !== 'Ring') chipMatch = false;
      if (chip === 'Necklace' && item.category !== 'Necklace') chipMatch = false;
      if (chip === 'Bangle' && item.category !== 'Bangle') chipMatch = false;
      if (chip === 'Pendant' && item.category !== 'Pendant') chipMatch = false;
      if (chip === 'Reserved' && item.status !== 'Reserved') chipMatch = false;
      if (chip === 'Low Stock' && item.grossWt >= 5.0) chipMatch = false; // demo rule: wt < 5g is low stock
      if (chip === 'Recently Added' && !['BC-000125', 'BC-000126', 'BC-000128'].includes(item.barcode)) chipMatch = false;
    });

    // 3. Advanced Accordion filter matching
    const categoryMatch = advFilters.category === 'ALL' || item.category === advFilters.category;
    const metalMatch = advFilters.metal === 'ALL' || item.metal === advFilters.metal;
    const purityMatch = advFilters.purity === 'ALL' || item.purity === advFilters.purity;
    const branchMatch = advFilters.branch === 'ALL' || item.branch === advFilters.branch;
    const statusMatch = advFilters.status === 'ALL' || item.status === advFilters.status;

    return textMatch && chipMatch && categoryMatch && metalMatch && purityMatch && branchMatch && statusMatch;
  });

  renderTable(filtered);
  updateKPIValuesBasedOnFiltered(filtered);
}

// Render dynamic rows in table
function renderTable(items) {
  const tbody = document.getElementById('inventory-table-body');
  const emptyState = document.getElementById('table-empty-state');
  
  tbody.innerHTML = '';
  
  if (items.length === 0) {
    emptyState.style.display = '';
    return;
  }
  
  emptyState.style.display = 'none';

  items.forEach(item => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-id', item.id);
    
    if (activeItem && activeItem.id === item.id) {
      tr.className = 'preview-active';
    }

    let statusClass = item.status.toLowerCase();
    
    tr.innerHTML = `
      <td class="col-checkbox">
        <input type="checkbox" class="row-checkbox" ${item.selected ? 'checked' : ''}>
      </td>
      <td class="col-thumb">
        <img src="${item.image}" alt="thumb" class="thumbnail-circle">
      </td>
      <td><span class="item-code">${item.barcode}</span></td>
      <td class="text-left font-medium">${item.description}</td>
      <td>${item.category}</td>
      <td>${item.purity}</td>
      <td class="text-right">${item.grossWt.toFixed(3)}</td>
      <td class="text-right">${item.netWt.toFixed(3)}</td>
      <td>${item.branch}</td>
      <td>${item.location}</td>
      <td>
        <span class="status-badge ${statusClass}">${item.status}</span>
      </td>
      <td>
        <div class="action-buttons">
          <button class="action-view-btn" title="Inspect Item"><i data-lucide="eye"></i></button>
          <button class="action-reserve-btn" title="Reserve Item"><i data-lucide="bookmark"></i></button>
          <button class="action-transfer-btn" title="Transfer Item"><i data-lucide="arrow-left-right"></i></button>
        </div>
      </td>
    `;

    // Row Click focuses row for preview
    tr.addEventListener('click', (e) => {
      if (e.target.type === 'checkbox' || e.target.closest('.action-buttons')) {
        return;
      }
      selectItem(item);
    });

    // Checkbox action
    const check = tr.querySelector('.row-checkbox');
    check.addEventListener('change', (e) => {
      item.selected = e.target.checked;
      updateBulkActionBar();
    });

    // Action buttons inside row
    tr.querySelector('.action-view-btn').addEventListener('click', () => {
      selectItem(item);
      showToast(`Inspecting ${item.description} details`, 'info');
    });

    tr.querySelector('.action-reserve-btn').addEventListener('click', () => {
      item.status = item.status === 'Reserved' ? 'Available' : 'Reserved';
      renderTable(items);
      updateKPIValuesBasedOnFiltered(inventoryItems);
      showToast(`Item status swapped to: ${item.status}`, 'success');
    });

    tr.querySelector('.action-transfer-btn').addEventListener('click', () => {
      const target = prompt('Enter Destination Branch:', 'Mumbai Branch');
      if (target) {
        item.branch = target;
        item.status = 'Transferred';
        renderTable(items);
        showToast(`Stock transfer initiated to ${target}`, 'success');
      }
    });

    tbody.appendChild(tr);
  });

  lucide.createIcons();
  updateHeaderCheckboxState(items);
}

// Header select checkbox state updater
function updateHeaderCheckboxState(renderedItems) {
  const headerCheck = document.getElementById('header-select-all-inv');
  const allChecked = renderedItems.length > 0 && renderedItems.every(i => i.selected);
  headerCheck.checked = allChecked;
}

// Select Item for Preview Sidebar
function selectItem(item) {
  activeItem = item;
  
  // Highlight row in table UI
  document.querySelectorAll('#inventory-table-body tr').forEach(tr => {
    tr.classList.remove('preview-active');
    const id = parseInt(tr.getAttribute('data-id'));
    if (id === item.id) {
      tr.classList.add('preview-active');
    }
  });

  updateDetailPanel(item);
}

// Update Detail panel side card elements and vertical lifecycle timeline
function updateDetailPanel(item) {
  const panel = document.getElementById('inventory-detail-panel');
  const empty = document.getElementById('detail-panel-empty-state');
  
  if (!item) {
    panel.style.display = 'none';
    empty.style.display = '';
    return;
  }

  panel.style.display = '';
  empty.style.display = 'none';

  // Update properties
  document.getElementById('detail-image').src = item.image;
  document.getElementById('detail-barcode').textContent = item.barcode;
  document.getElementById('detail-name').textContent = item.description;
  
  const statusBadge = document.getElementById('detail-status');
  statusBadge.className = `status-badge ${item.status.toLowerCase()}`;
  statusBadge.textContent = item.status;

  document.getElementById('detail-category').textContent = item.category;
  document.getElementById('detail-purity').textContent = item.purity;
  document.getElementById('detail-gross-wt').textContent = `${item.grossWt.toFixed(3)} g`;
  document.getElementById('detail-net-wt').textContent = `${item.netWt.toFixed(3)} g`;
  
  // Dynamic mock prices
  const metalEst = item.netWt * 5300;
  document.getElementById('detail-metal-val').textContent = `₹ ${formatCurrency(metalEst)}`;
  document.getElementById('detail-making-charge').textContent = `₹ ${formatCurrency(item.makingCharge)}`;
  document.getElementById('detail-mrp').textContent = `₹ ${formatCurrency(item.mrp)}`;

  document.getElementById('detail-branch').textContent = item.branch;
  document.getElementById('detail-location').textContent = item.location;
  document.getElementById('detail-huid').textContent = item.HUID;

  // Timeline nodes dates
  document.getElementById('timeline-received-date').textContent = item.receivedDate;
  document.getElementById('timeline-tagged-date').textContent = item.taggedDate;
  document.getElementById('timeline-transferred-date').textContent = item.transferredDate;
  
  const finalDateNode = document.getElementById('timeline-final-date');
  finalDateNode.textContent = item.finalDate;

  // Render vertical timeline node state based on status
  const nodeTransferred = document.getElementById('timeline-node-transferred');
  const nodeFinal = document.getElementById('timeline-node-final');
  const finalStatusLabel = document.getElementById('timeline-final-status');
  
  // Reset nodes
  nodeTransferred.className = 'timeline-node';
  nodeFinal.className = 'timeline-node';
  
  if (item.status === 'Transferred') {
    nodeTransferred.className = 'timeline-node completed';
    nodeFinal.querySelector('.node-icon').className = 'node-icon active-pulse';
    finalStatusLabel.textContent = 'In Transit';
    finalDateNode.textContent = 'En Route';
  } else if (item.status === 'Available') {
    nodeTransferred.className = 'timeline-node completed';
    nodeFinal.className = 'timeline-node completed';
    finalStatusLabel.textContent = 'Available in Store';
  } else if (item.status === 'Reserved') {
    nodeTransferred.className = 'timeline-node completed';
    nodeFinal.className = 'timeline-node completed';
    finalStatusLabel.textContent = 'Reserved / Customer Hold';
  } else if (item.status === 'Sold') {
    nodeTransferred.className = 'timeline-node completed';
    nodeFinal.className = 'timeline-node completed';
    finalStatusLabel.textContent = 'Sold / Dispatched';
  } else {
    // Repair, Hold, etc
    nodeTransferred.className = 'timeline-node completed';
    nodeFinal.className = 'timeline-node';
    finalStatusLabel.textContent = `${item.status} Status`;
  }

  lucide.createIcons();
}

// Update KPI value numbers based on active search filter matches
function updateKPIValuesBasedOnFiltered(filteredList) {
  let val = 0;
  let available = 0;
  let reserved = 0;
  let lowStock = 0;

  filteredList.forEach(item => {
    val += item.mrp;
    if (item.status === 'Available') available++;
    if (item.status === 'Reserved') reserved++;
    if (item.grossWt < 5.0) lowStock++;
  });

  // Write values (non-animated for search filter swaps for speed feedback)
  document.querySelector('#kpi-total-items .kpi-value').textContent = filteredList.length;
  document.querySelector('#kpi-total-value .kpi-value').textContent = `₹ ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(val)}`;
  document.querySelector('#kpi-available .kpi-value').textContent = available;
  document.querySelector('#kpi-reserved .kpi-value').textContent = reserved;
  document.querySelector('#kpi-low-stock .kpi-value').textContent = lowStock;
}

// Currency format converter
function formatCurrency(number) {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number);
}

// Hero Search bar & Quick chips filter logic
function setupSearchAndChips() {
  const searchInput = document.getElementById('inventory-search-input');
  
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    applyFiltersAndRender();
  });

  // Toggling search chips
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
}

// Collapsible advanced filters panel triggers
function setupAccordionFilters() {
  const toggleBtn = document.getElementById('btn-toggle-filters');
  const panel = document.getElementById('advanced-filters-panel');
  const badge = document.getElementById('filter-badge-count');

  toggleBtn.addEventListener('click', () => {
    const isHidden = panel.style.display === 'none';
    panel.style.display = isHidden ? '' : 'none';
    toggleBtn.classList.toggle('active', isHidden);
  });

  // Adv selectors on change event
  document.querySelectorAll('.filter-select').forEach(select => {
    select.addEventListener('change', () => {
      const category = document.getElementById('adv-category').value;
      const metal = document.getElementById('adv-metal').value;
      const purity = document.getElementById('adv-purity').value;
      const branch = document.getElementById('adv-branch').value;
      const status = document.getElementById('adv-status').value;

      advFilters = { category, metal, purity, branch, status };

      // Calculate active count
      let activeCount = 0;
      if (category !== 'ALL') activeCount++;
      if (metal !== 'ALL') activeCount++;
      if (purity !== 'ALL') activeCount++;
      if (branch !== 'ALL') activeCount++;
      if (status !== 'ALL') activeCount++;

      if (activeCount > 0) {
        badge.style.display = 'flex';
        badge.textContent = activeCount;
      } else {
        badge.style.display = 'none';
      }

      applyFiltersAndRender();
    });
  });

  // Reset Filters button
  document.getElementById('btn-reset-adv-filters').addEventListener('click', resetFilters);
  document.getElementById('btn-empty-clear-filters').addEventListener('click', resetFilters);

  function resetFilters() {
    document.getElementById('adv-category').value = 'ALL';
    document.getElementById('adv-metal').value = 'ALL';
    document.getElementById('adv-purity').value = 'ALL';
    document.getElementById('adv-branch').value = 'ALL';
    document.getElementById('adv-status').value = 'ALL';

    advFilters = { category: 'ALL', metal: 'ALL', purity: 'ALL', branch: 'ALL', status: 'ALL' };
    badge.style.display = 'none';
    
    // Clear search bar
    document.getElementById('inventory-search-input').value = '';
    searchQuery = '';

    // Clear chips
    document.querySelectorAll('.chip-btn').forEach(btn => btn.classList.remove('active'));
    activeChipFilters.clear();

    applyFiltersAndRender();
    showToast('All stock search filters cleared', 'info');
  }
}

// Bulk checklist selection row click triggers
function setupRowSelection() {
  const headerCheck = document.getElementById('header-select-all-inv');
  
  headerCheck.addEventListener('change', (e) => {
    const checked = e.target.checked;
    
    // Apply check to currently filtered items only
    const rows = document.querySelectorAll('#inventory-table-body tr');
    rows.forEach(row => {
      const id = parseInt(row.getAttribute('data-id'));
      const item = inventoryItems.find(i => i.id === id);
      if (item) {
        item.selected = checked;
        row.querySelector('.row-checkbox').checked = checked;
      }
    });

    updateBulkActionBar();
  });
}

// Bottom floating action bar operations
function updateBulkActionBar() {
  const bar = document.getElementById('bottom-bulk-actions');
  const countSpan = document.getElementById('bulk-selected-count');
  
  const selectedCount = inventoryItems.filter(i => i.selected).length;
  
  if (selectedCount > 0) {
    countSpan.textContent = selectedCount;
    bar.classList.add('open');
  } else {
    bar.classList.remove('open');
  }
}

// Setup floating action button click triggers
function setupBulkActions() {
  // Close / Cancel Selection
  document.getElementById('btn-bulk-close').addEventListener('click', () => {
    inventoryItems.forEach(i => i.selected = false);
    document.getElementById('header-select-all-inv').checked = false;
    document.querySelectorAll('.row-checkbox').forEach(cb => cb.checked = false);
    updateBulkActionBar();
  });

  // Bulk Print tags
  document.getElementById('btn-bulk-print').addEventListener('click', () => {
    const count = inventoryItems.filter(i => i.selected).length;
    showToast(`Added ${count} items to Barcode Print Queue successfully.`, 'success');
    
    // Reset selection
    inventoryItems.forEach(i => i.selected = false);
    renderTable(inventoryItems);
    updateBulkActionBar();
  });

  // Bulk Reserve
  document.getElementById('btn-bulk-reserve').addEventListener('click', () => {
    const selected = inventoryItems.filter(i => i.selected);
    selected.forEach(item => {
      item.status = 'Reserved';
    });
    
    showToast(`Reserved ${selected.length} items successfully.`, 'success');
    
    // Reset selection
    inventoryItems.forEach(i => i.selected = false);
    applyFiltersAndRender();
    updateBulkActionBar();
  });

  // Bulk Transfer
  document.getElementById('btn-bulk-transfer').addEventListener('click', () => {
    const target = prompt('Enter Destination Branch for Selected Stock:', 'Mumbai Branch');
    if (target) {
      const selected = inventoryItems.filter(i => i.selected);
      selected.forEach(item => {
        item.branch = target;
        item.status = 'Transferred';
      });

      showToast(`Initiated transfer of ${selected.length} items to ${target}`, 'success');

      // Reset selection
      inventoryItems.forEach(i => i.selected = false);
      applyFiltersAndRender();
      updateBulkActionBar();
    }
  });

  // Bulk Export CSV
  document.getElementById('btn-bulk-export').addEventListener('click', () => {
    const count = inventoryItems.filter(i => i.selected).length;
    showToast(`Exported ${count} selected records in CSV format`, 'success');
  });

  // Top header Sync button
  document.getElementById('btn-refresh-inventory').addEventListener('click', () => {
    showToast('Syncing local stock database with branch lockers...', 'info');
    simulateSkeletonLoad();
  });

  // Top header Export button
  document.getElementById('btn-export-full').addEventListener('click', () => {
    showToast('Exporting complete inventory stock valuation report (PDF)... Done!', 'success');
  });
}

// Keyboard shortcuts mappings
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F3') {
      e.preventDefault();
      document.getElementById('inventory-search-input').focus();
      showToast('Search workspace ready', 'info');
    }
    if (e.key === 'F4') {
      e.preventDefault();
      document.getElementById('btn-toggle-filters').click();
    }
    if (e.key === 'Escape') {
      // Clear bulk selections
      document.getElementById('btn-bulk-close').click();
    }
  });
}
