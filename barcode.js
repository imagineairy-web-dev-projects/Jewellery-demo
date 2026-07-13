// Initial list of items pending print
let printItems = [
  { id: 1, barcode: 'BC-000125', code: 'ITM-000125', description: 'Gold Chain 22K', category: 'Chain', purity: '22K', grossWt: 25.000, netWt: 24.250, status: 'Pending', copies: 2, HUID: 'Z89F2A1', mrp: 135400.00, selected: true },
  { id: 2, barcode: 'BC-000126', code: 'ITM-000126', description: 'Gold Ring 22K', category: 'Ring', purity: '22K', grossWt: 5.500, netWt: 5.300, status: 'Pending', copies: 3, HUID: 'Z89F2A2', mrp: 31000.00, selected: true },
  { id: 3, barcode: 'BC-000127', code: 'ITM-000127', description: 'Gold Bangle 22K', category: 'Bangle', purity: '22K', grossWt: 15.000, netWt: 14.450, status: 'Printed', copies: 1, HUID: 'Z89F2A3', mrp: 82450.00, selected: false },
  { id: 4, barcode: 'BC-000128', code: 'ITM-000128', description: 'Gold Pendant 18K', category: 'Pendant', purity: '18K', grossWt: 3.200, netWt: 3.050, status: 'Pending', copies: 5, HUID: 'Z89F2A4', mrp: 18000.00, selected: true },
  { id: 5, barcode: 'BC-000129', code: 'ITM-000129', description: 'Gold Earrings 22K', category: 'Earrings', purity: '22K', grossWt: 4.750, netWt: 4.600, status: 'Pending', copies: 4, HUID: 'Z89F2A5', mrp: 26500.00, selected: true }
];

// Currently focused item for live preview (default to first item)
let activePreviewItem = printItems[0];

// Custom fields print settings state
let showMRP = true;
let showHUID = true;

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  lucide.createIcons();

  // Initial table render
  renderTable();
  
  // Set initial preview state
  updatePreview(activePreviewItem);
  updateQueueStats();

  // Setup Event Listeners
  setupAccordionListeners();
  setupFilterListeners();
  setupSettingsListeners();
  setupActionBtnListeners();
  setupKeyboardShortcuts();
  
  // Focus the scanner input on load for fast operations
  document.getElementById('scan-barcode-input').focus();
});

// Toast notification simulator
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

  // Auto remove after 3s
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Render dynamic table list
function renderTable() {
  const tbody = document.getElementById('barcode-table-body');
  tbody.innerHTML = '';

  printItems.forEach(item => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-id', item.id);
    
    // Highlight if active preview
    if (activePreviewItem && activePreviewItem.id === item.id) {
      tr.className = 'preview-active';
    }

    const statusClass = item.status.toLowerCase() === 'printed' ? 'printed' : 'pending';

    tr.innerHTML = `
      <td class="col-checkbox">
        <input type="checkbox" class="row-checkbox" ${item.selected ? 'checked' : ''}>
      </td>
      <td><span class="item-code">${item.barcode}</span></td>
      <td class="text-left font-medium">${item.description}</td>
      <td>${item.category}</td>
      <td>${item.purity}</td>
      <td class="text-right">${item.grossWt.toFixed(3)}</td>
      <td class="text-right">${item.netWt.toFixed(3)}</td>
      <td>
        <span class="status-badge ${statusClass}">${item.status}</span>
      </td>
      <td class="col-copies">
        <input type="number" class="copies-input" value="${item.copies}" min="1" max="999">
      </td>
      <td>
        <div class="action-buttons">
          <button class="print-single-btn" title="Print Tag Now"><i data-lucide="printer"></i></button>
          <button class="delete-row-btn" title="Remove from list"><i data-lucide="trash-2"></i></button>
        </div>
      </td>
    `;

    // Row Click focuses row for preview
    tr.addEventListener('click', (e) => {
      // Don't trigger if clicked on checkbox, copies input, or action buttons
      if (e.target.type === 'checkbox' || e.target.classList.contains('copies-input') || e.target.closest('.action-buttons')) {
        return;
      }
      setActivePreview(item);
    });

    // Checkbox state change listener
    const checkbox = tr.querySelector('.row-checkbox');
    checkbox.addEventListener('change', (e) => {
      item.selected = e.target.checked;
      updateQueueStats();
      updateHeaderCheckboxState();
    });

    // Copies input box listener
    const copiesInput = tr.querySelector('.copies-input');
    copiesInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value) || 1;
      item.copies = val;
      updateQueueStats();
    });

    // Print single item action button
    const printSingleBtn = tr.querySelector('.print-single-btn');
    printSingleBtn.addEventListener('click', () => {
      item.status = 'Printed';
      renderTable();
      updateQueueStats();
      showToast(`Printed ${item.copies} copies of ${item.description} label`, 'success');
    });

    // Delete single item action button
    const deleteBtn = tr.querySelector('.delete-row-btn');
    deleteBtn.addEventListener('click', () => {
      const idx = printItems.findIndex(pi => pi.id === item.id);
      if (idx > -1) {
        printItems.splice(idx, 1);
        if (activePreviewItem.id === item.id) {
          activePreviewItem = printItems[0] || null;
        }
        renderTable();
        updatePreview(activePreviewItem);
        updateQueueStats();
        showToast(`Removed ${item.description} from print queue`, 'info');
      }
    });

    tbody.appendChild(tr);
  });

  lucide.createIcons();
  updateHeaderCheckboxState();
}

// Update the table header checkbox state
function updateHeaderCheckboxState() {
  const headerCheckbox = document.getElementById('header-select-checkbox');
  const allSelected = printItems.length > 0 && printItems.every(i => i.selected);
  headerCheckbox.checked = allSelected;
}

// Set active preview item and apply CSS highlight
function setActivePreview(item) {
  activePreviewItem = item;
  
  // Highlight active row in table UI
  document.querySelectorAll('#barcode-table-body tr').forEach(tr => {
    tr.classList.remove('preview-active');
    const id = parseInt(tr.getAttribute('data-id'));
    if (id === item.id) {
      tr.classList.add('preview-active');
    }
  });

  updatePreview(item);
}

// Render dynamic details inside Right jewelry tag mockup
function updatePreview(item) {
  const tag = document.getElementById('preview-jewelry-tag');
  
  if (!item) {
    // Empty state
    tag.style.display = 'none';
    return;
  }
  
  tag.style.display = 'flex';
  
  // Update fields
  document.getElementById('tag-barcode-text').textContent = item.barcode;
  document.getElementById('tag-item-code').textContent = item.code;
  document.getElementById('tag-desc-title').textContent = item.description;
  document.getElementById('tag-purity').textContent = item.purity;
  document.getElementById('tag-gross-wt').textContent = `${item.grossWt.toFixed(3)} g`;
  document.getElementById('tag-net-wt').textContent = `${item.netWt.toFixed(3)} g`;
  document.getElementById('tag-mrp').textContent = `₹ ${formatCurrency(item.mrp)}`;
  document.getElementById('tag-huid-code').textContent = `HUID: ${item.HUID}`;
}

// Stats calculation updater
function updateQueueStats() {
  let selectedCount = 0;
  let totalCopies = 0;

  printItems.forEach(item => {
    if (item.selected) {
      selectedCount++;
      totalCopies += item.copies;
    }
  });

  document.getElementById('stats-selected-count').textContent = selectedCount;
  document.getElementById('stats-total-copies').textContent = totalCopies;
}

// Currency converter
function formatCurrency(number) {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number);
}

// Accordion collapsible trigger logic
function setupAccordionListeners() {
  const trigger = document.getElementById('barcode-settings-trigger');
  const content = document.getElementById('barcode-settings-content');
  
  trigger.addEventListener('click', () => {
    const isOpen = content.classList.toggle('open');
    trigger.querySelector('.accordion-chevron').style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  });
}

// Filter fields events triggers
function setupFilterListeners() {
  // Select All helper link
  document.getElementById('btn-select-all-rows').addEventListener('click', () => {
    printItems.forEach(item => item.selected = true);
    renderTable();
    updateQueueStats();
  });

  // Clear Selection helper link
  document.getElementById('btn-clear-selection').addEventListener('click', () => {
    printItems.forEach(item => item.selected = false);
    renderTable();
    updateQueueStats();
  });

  // Table header checkbox event listener
  document.getElementById('header-select-checkbox').addEventListener('change', (e) => {
    const checked = e.target.checked;
    printItems.forEach(item => item.selected = checked);
    renderTable();
    updateQueueStats();
  });

  // Search description filter
  const searchInput = document.getElementById('search-item-desc');
  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const rows = document.querySelectorAll('#barcode-table-body tr');
    
    rows.forEach(row => {
      const id = parseInt(row.getAttribute('data-id'));
      const item = printItems.find(pi => pi.id === id);
      if (item) {
        const matches = item.description.toLowerCase().includes(q) || 
                        item.code.toLowerCase().includes(q) || 
                        item.barcode.toLowerCase().includes(q);
        row.style.display = matches ? '' : 'none';
      }
    });
  });

  // Scanner scanner simulation trigger on enter
  const scanInput = document.getElementById('scan-barcode-input');
  scanInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const code = e.target.value.trim().toUpperCase();
      if (!code) return;

      const item = printItems.find(i => i.barcode === code || i.code === code);
      if (item) {
        item.selected = true;
        setActivePreview(item);
        renderTable();
        updateQueueStats();
        showToast(`Barcode ${code} scanned & selected.`, 'success');
      } else {
        showToast(`Barcode ${code} not found in current queue.`, 'info');
      }
      e.target.value = '';
    }
  });
}

// Advanced Checkbox toggles live tag preview sections
function setupSettingsListeners() {
  // Show MRP checkbox toggle
  const mrpCheck = document.getElementById('show-mrp-checkbox');
  const tagMrpRow = document.getElementById('tag-mrp-row');
  mrpCheck.addEventListener('change', (e) => {
    showMRP = e.target.checked;
    tagMrpRow.style.display = showMRP ? 'flex' : 'none';
  });

  // Show HUID checkbox toggle
  const huidCheck = document.getElementById('show-huid-checkbox');
  const tagHuid = document.getElementById('tag-huid-code');
  huidCheck.addEventListener('change', (e) => {
    showHUID = e.target.checked;
    tagHuid.style.display = showHUID ? 'block' : 'none';
  });

  // Label Template layouts updates preview
  const templateSelect = document.getElementById('template-select');
  const tagElement = document.getElementById('preview-jewelry-tag');
  
  templateSelect.addEventListener('change', (e) => {
    const template = e.target.value;
    
    // Reset tag wing layout overrides
    tagElement.style.flexDirection = 'row';
    const leftWing = tagElement.querySelector('.tag-wing-left');
    const rightWing = tagElement.querySelector('.tag-wing-right');
    const stringLoop = tagElement.querySelector('.tag-string-loop');

    leftWing.style.display = 'flex';
    rightWing.style.display = 'flex';
    stringLoop.style.display = 'flex';

    if (template === 'SINGLE_WING') {
      // Hide loop and right wing
      rightWing.style.display = 'none';
      stringLoop.style.display = 'none';
      leftWing.style.width = '160px';
    } else if (template === 'HANG_TAG') {
      // Vertical orientation simulation
      tagElement.style.flexDirection = 'column';
      stringLoop.style.display = 'none';
      leftWing.style.width = '140px';
      leftWing.style.height = '60px';
      rightWing.style.width = '140px';
      rightWing.style.height = '80px';
      rightWing.style.marginTop = '10px';
    } else {
      // DUAL_WING defaults
      leftWing.style.width = '125px';
      leftWing.style.height = '85px';
      rightWing.style.width = '125px';
      rightWing.style.height = '85px';
      rightWing.style.marginTop = '0';
    }
    showToast(`Template layout swapped to: ${templateSelect.options[templateSelect.selectedIndex].text}`, 'info');
  });
}

// Button actions footer save actions
function setupActionBtnListeners() {
  // Cancel
  document.getElementById('btn-cancel-print').addEventListener('click', () => {
    if (confirm('Cancel and clear print queue?')) {
      printItems = [];
      activePreviewItem = null;
      renderTable();
      updatePreview(null);
      updateQueueStats();
      showToast('Print queue cleared', 'info');
    }
  });

  // Quick Calibration
  document.getElementById('btn-quick-calibrate').addEventListener('click', () => {
    showToast('Sending calibration parameters to printer... Ready!', 'success');
  });

  // Footer Actions
  document.getElementById('btn-draft-print').addEventListener('click', saveDraftAction);
  document.getElementById('btn-print-selected').addEventListener('click', printSelectedAction);
  document.getElementById('btn-print-all').addEventListener('click', printAllAction);

  // Add custom manual tag button
  document.getElementById('btn-add-print-item').addEventListener('click', () => {
    const desc = prompt('Enter Item Description:', 'Gold Bracelet Special');
    if (!desc) return;
    const category = prompt('Enter Category:', 'Bracelet') || 'Bracelet';
    const purity = prompt('Enter Purity:', '22K') || '22K';
    const grossWt = parseFloat(prompt('Gross Weight (g):', '12.00')) || 12;
    const netWt = parseFloat(prompt('Net Weight (g):', '11.80')) || 11.8;
    const copies = parseInt(prompt('Print Copies:', '1')) || 1;

    const newItem = {
      id: Math.floor(1000 + Math.random() * 9000),
      barcode: `BC-000${Math.floor(130 + Math.random() * 800)}`,
      code: `ITM-000${Math.floor(130 + Math.random() * 800)}`,
      description: desc,
      category: category,
      purity: purity,
      grossWt: grossWt,
      netWt: netWt,
      status: 'Pending',
      copies: copies,
      HUID: 'Z90F3B8',
      mrp: grossWt * 5400,
      selected: true
    };

    printItems.push(newItem);
    activePreviewItem = newItem;
    renderTable();
    updatePreview(newItem);
    updateQueueStats();
    showToast(`Added ${desc} to print list`, 'success');
  });
}

// Keyboard shortcuts mapping
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F3') {
      e.preventDefault();
      document.getElementById('scan-barcode-input').focus();
      showToast('Scanner ready', 'info');
    }
    if (e.key === 'F4') {
      e.preventDefault();
      saveDraftAction();
    }
    if (e.key === 'F2') {
      e.preventDefault();
      printSelectedAction();
    }
    if (e.key === 'F9') {
      e.preventDefault();
      printAllAction();
    }
  });
}

// Action implementations
function saveDraftAction() {
  showToast('Print queue draft configuration saved (F4)', 'success');
}

function printSelectedAction() {
  let copiesCount = 0;
  printItems.forEach(item => {
    if (item.selected) {
      item.status = 'Printed';
      copiesCount += item.copies;
    }
  });
  renderTable();
  updateQueueStats();
  if (copiesCount > 0) {
    showToast(`Sent ${copiesCount} print jobs to TSC TE244 (F2)`, 'success');
  } else {
    showToast('No items selected for printing', 'info');
  }
}

function printAllAction() {
  let copiesCount = 0;
  printItems.forEach(item => {
    item.status = 'Printed';
    item.selected = true; // print all selects them
    copiesCount += item.copies;
  });
  renderTable();
  updateQueueStats();
  showToast(`Sent print queue jobs (${copiesCount} total labels) to connected printer (F9)`, 'success');
}
