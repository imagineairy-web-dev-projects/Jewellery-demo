// Mock GRN catalog — each GRN carries its received items
const grnCatalog = {
  'GRN-4587/24-25': {
    supplier: 'S-00125',
    date: '20/05/2025',
    items: [
      { id: 1, barcode: 'BC-000125', code: 'ITM-000125', description: 'Gold Chain 22K', category: 'Chain', purity: '22K', grossWt: 25.000, netWt: 24.250, status: 'Pending', copies: 2, HUID: 'Z89F2A1', mrp: 135400.00, selected: false },
      { id: 2, barcode: 'BC-000126', code: 'ITM-000126', description: 'Gold Ring 22K', category: 'Ring', purity: '22K', grossWt: 5.500, netWt: 5.300, status: 'Pending', copies: 3, HUID: 'Z89F2A2', mrp: 31000.00, selected: false },
      { id: 3, barcode: 'BC-000127', code: 'ITM-000127', description: 'Gold Bangle 22K', category: 'Bangle', purity: '22K', grossWt: 15.000, netWt: 14.450, status: 'Printed', copies: 1, HUID: 'Z89F2A3', mrp: 82450.00, selected: false },
      { id: 4, barcode: 'BC-000128', code: 'ITM-000128', description: 'Gold Pendant 18K', category: 'Pendant', purity: '18K', grossWt: 3.200, netWt: 3.050, status: 'Pending', copies: 5, HUID: 'Z89F2A4', mrp: 18000.00, selected: false },
      { id: 5, barcode: 'BC-000129', code: 'ITM-000129', description: 'Gold Earrings 22K', category: 'Earrings', purity: '22K', grossWt: 4.750, netWt: 4.600, status: 'Pending', copies: 4, HUID: 'Z89F2A5', mrp: 26500.00, selected: false }
    ]
  },
  'GRN-4211/24-25': {
    supplier: 'S-00244',
    date: '15/04/2025',
    items: [
      { id: 10, barcode: 'BC-000210', code: 'ITM-000210', description: 'Diamond Necklace 18K', category: 'Necklace', purity: '18K', grossWt: 18.500, netWt: 17.800, status: 'Pending', copies: 1, HUID: 'Z91B3C1', mrp: 245000.00, selected: false },
      { id: 11, barcode: 'BC-000211', code: 'ITM-000211', description: 'Gold Bracelet 22K', category: 'Bracelet', purity: '22K', grossWt: 12.300, netWt: 11.950, status: 'Pending', copies: 2, HUID: 'Z91B3C2', mrp: 68000.00, selected: false },
      { id: 12, barcode: 'BC-000212', code: 'ITM-000212', description: 'Gold Nose Pin 22K', category: 'Nose Pin', purity: '22K', grossWt: 1.200, netWt: 1.100, status: 'Pending', copies: 3, HUID: 'Z91B3C3', mrp: 7200.00, selected: false }
    ]
  }
};

let printItems = [];
let activePreviewItem = null;
let loadedGrn = null;
let showMRP = true;
let showHUID = true;

document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  renderTable();
  updatePreview(null);
  updateQueueStats();
  updateWorkflowUI();

  setupAccordionListeners();
  setupFilterListeners();
  setupGrnListeners();
  setupSettingsListeners();
  setupActionBtnListeners();
  setupKeyboardShortcuts();

  document.getElementById('filter-grn').focus();
});

function cloneGrnItems(items) {
  return items.map(item => ({ ...item }));
}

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

function loadGrnItems() {
  const grnSelect = document.getElementById('filter-grn');
  const grnKey = grnSelect.value;

  if (!grnKey || !grnCatalog[grnKey]) {
    showToast('Please select a GRN document first.', 'info');
    grnSelect.focus();
    return;
  }

  const grn = grnCatalog[grnKey];
  loadedGrn = grnKey;
  printItems = cloneGrnItems(grn.items);
  activePreviewItem = null;

  document.getElementById('filter-supplier').value = grn.supplier;
  document.getElementById('filter-date').value = grn.date;

  renderTable();
  updatePreview(activePreviewItem);
  updateQueueStats();
  updateWorkflowUI();

  const pendingCount = printItems.filter(i => i.status === 'Pending').length;
  document.getElementById('grn-load-status').textContent =
    `Loaded ${printItems.length} items from ${grnKey} (${pendingCount} pending print).`;

  showToast(`Loaded ${printItems.length} items from ${grnKey}. Review and select items in Step 2.`, 'success');
}

function updateWorkflowUI() {
  const hasItems = printItems.length > 0;
  const selectedCount = printItems.filter(i => i.selected).length;
  const hasPreview = activePreviewItem !== null;

  updateStepper(hasItems, hasPreview, selectedCount > 0);
  updateStepCards(hasItems, hasPreview, selectedCount > 0);
  updateFooterHint(hasItems, selectedCount);
  updateEmptyState(hasItems);
}

function updateStepper(hasItems, hasPreview, hasSelection) {
  const steps = document.querySelectorAll('#barcode-workflow-stepper .step');

  steps.forEach(step => {
    const stepNum = parseInt(step.dataset.step, 10);
    step.classList.remove('active', 'completed');

    if (stepNum === 1) {
      if (!hasItems) step.classList.add('active');
      else step.classList.add('completed');
    } else if (stepNum === 2) {
      if (hasItems && !hasPreview) step.classList.add('active');
      else if (hasPreview) step.classList.add('completed');
    } else if (stepNum === 3) {
      if (hasPreview && !hasSelection) step.classList.add('active');
      else if (hasSelection) step.classList.add('completed');
    } else if (stepNum === 4) {
      if (hasSelection) step.classList.add('active');
    }
  });
}

function updateStepCards(hasItems, hasPreview, hasSelection) {
  const reviewCard = document.getElementById('step-review-card');
  const previewCard = document.getElementById('step-preview-card');
  const printCard = document.getElementById('step-print-card');

  reviewCard.classList.toggle('workflow-step-locked', !hasItems);
  previewCard.classList.toggle('workflow-step-locked', !hasPreview);
  printCard.classList.toggle('workflow-step-locked', !hasSelection);

  const interactiveIds = [
    'btn-select-all-rows', 'btn-clear-selection', 'header-select-checkbox',
    'search-item-desc', 'scan-barcode-input', 'btn-add-print-item',
    'btn-draft-print', 'btn-print-selected', 'btn-print-all'
  ];

  interactiveIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === 'btn-print-selected' || id === 'btn-print-all' || id === 'btn-draft-print') {
      el.disabled = !hasSelection;
    } else {
      el.disabled = !hasItems;
    }
  });
}

function updateFooterHint(hasItems, selectedCount) {
  const hint = document.getElementById('footer-workflow-hint');
  if (!hasItems) {
    hint.textContent = 'Start by selecting a GRN in Step 1';
  } else if (selectedCount === 0) {
    hint.textContent = 'Select items in Step 2 to enable printing';
  } else {
    hint.textContent = `${selectedCount} item${selectedCount !== 1 ? 's' : ''} ready to print`;
  }
}

function updateEmptyState(hasItems) {
  const emptyState = document.getElementById('table-empty-state');
  const table = document.getElementById('barcode-table');
  emptyState.style.display = hasItems ? 'none' : 'flex';
  table.style.display = hasItems ? '' : 'none';
}

function renderTable() {
  const tbody = document.getElementById('barcode-table-body');
  tbody.innerHTML = '';

  printItems.forEach(item => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-id', item.id);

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

    tr.addEventListener('click', (e) => {
      if (e.target.type === 'checkbox' || e.target.classList.contains('copies-input') || e.target.closest('.action-buttons')) {
        return;
      }
      setActivePreview(item);
    });

    const checkbox = tr.querySelector('.row-checkbox');
    checkbox.addEventListener('change', (e) => {
      item.selected = e.target.checked;
      updateQueueStats();
      updateHeaderCheckboxState();
      updateWorkflowUI();
    });

    const copiesInput = tr.querySelector('.copies-input');
    copiesInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10) || 1;
      item.copies = val;
      updateQueueStats();
    });

    const printSingleBtn = tr.querySelector('.print-single-btn');
    printSingleBtn.addEventListener('click', () => {
      item.status = 'Printed';
      renderTable();
      updateQueueStats();
      updateWorkflowUI();
      showToast(`Printed ${item.copies} copies of ${item.description} label`, 'success');
    });

    const deleteBtn = tr.querySelector('.delete-row-btn');
    deleteBtn.addEventListener('click', () => {
      const idx = printItems.findIndex(pi => pi.id === item.id);
      if (idx > -1) {
        printItems.splice(idx, 1);
        if (activePreviewItem && activePreviewItem.id === item.id) {
          activePreviewItem = printItems[0] || null;
        }
        renderTable();
        updatePreview(activePreviewItem);
        updateQueueStats();
        updateWorkflowUI();
        showToast(`Removed ${item.description} from print queue`, 'info');
      }
    });

    tbody.appendChild(tr);
  });

  lucide.createIcons();
  updateHeaderCheckboxState();
}

function updateHeaderCheckboxState() {
  const headerCheckbox = document.getElementById('header-select-checkbox');
  const allSelected = printItems.length > 0 && printItems.every(i => i.selected);
  headerCheckbox.checked = allSelected;
}

function setActivePreview(item) {
  activePreviewItem = item;

  document.querySelectorAll('#barcode-table-body tr').forEach(tr => {
    tr.classList.remove('preview-active');
    const id = parseInt(tr.getAttribute('data-id'), 10);
    if (item && id === item.id) {
      tr.classList.add('preview-active');
    }
  });

  updatePreview(item);
  updateWorkflowUI();
}

function updatePreview(item) {
  const tag = document.getElementById('preview-jewelry-tag');
  const placeholder = document.getElementById('preview-placeholder');

  if (!item) {
    tag.style.display = 'none';
    placeholder.style.display = 'flex';
    return;
  }

  placeholder.style.display = 'none';
  tag.style.display = 'flex';

  document.getElementById('tag-barcode-text').textContent = item.barcode;
  document.getElementById('tag-item-code').textContent = item.code;
  document.getElementById('tag-desc-title').textContent = item.description;
  document.getElementById('tag-purity').textContent = item.purity;
  document.getElementById('tag-gross-wt').textContent = `${item.grossWt.toFixed(3)} g`;
  document.getElementById('tag-net-wt').textContent = `${item.netWt.toFixed(3)} g`;
  document.getElementById('tag-mrp').textContent = `₹ ${formatCurrency(item.mrp)}`;
  document.getElementById('tag-huid-code').textContent = `HUID: ${item.HUID}`;
}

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

function formatCurrency(number) {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number);
}

function setupAccordionListeners() {
  const trigger = document.getElementById('barcode-settings-trigger');
  const content = document.getElementById('barcode-settings-content');

  trigger.addEventListener('click', () => {
    const isOpen = content.classList.toggle('open');
    trigger.querySelector('.accordion-chevron').style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  });
}

function setupGrnListeners() {
  document.getElementById('btn-load-grn-items').addEventListener('click', loadGrnItems);

  document.getElementById('filter-grn').addEventListener('change', (e) => {
    const grnKey = e.target.value;
    if (grnKey && grnCatalog[grnKey]) {
      const grn = grnCatalog[grnKey];
      document.getElementById('filter-supplier').value = grn.supplier;
      document.getElementById('filter-date').value = grn.date;
      document.getElementById('grn-load-status').textContent =
        `GRN selected. Click "Load Items from GRN" to continue to Step 2.`;
    } else {
      document.getElementById('filter-date').value = '';
      document.getElementById('grn-load-status').textContent =
        'Select a GRN above, then load its items to continue.';
    }
  });
}

function setupFilterListeners() {
  document.getElementById('btn-select-all-rows').addEventListener('click', () => {
    printItems.forEach(item => { item.selected = true; });
    renderTable();
    updateQueueStats();
    updateWorkflowUI();
  });

  document.getElementById('btn-clear-selection').addEventListener('click', () => {
    printItems.forEach(item => { item.selected = false; });
    renderTable();
    updateQueueStats();
    updateWorkflowUI();
  });

  document.getElementById('header-select-checkbox').addEventListener('change', (e) => {
    const checked = e.target.checked;
    printItems.forEach(item => { item.selected = checked; });
    renderTable();
    updateQueueStats();
    updateWorkflowUI();
  });

  const searchInput = document.getElementById('search-item-desc');
  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const rows = document.querySelectorAll('#barcode-table-body tr');

    rows.forEach(row => {
      const id = parseInt(row.getAttribute('data-id'), 10);
      const item = printItems.find(pi => pi.id === id);
      if (item) {
        const matches = item.description.toLowerCase().includes(q) ||
                        item.code.toLowerCase().includes(q) ||
                        item.barcode.toLowerCase().includes(q);
        row.style.display = matches ? '' : 'none';
      }
    });
  });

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
        showToast(`Barcode ${code} found — item selected and previewed.`, 'success');
      } else {
        showToast(`Barcode ${code} not found in this GRN.`, 'info');
      }
      e.target.value = '';
    }
  });
}

function setupSettingsListeners() {
  const mrpCheck = document.getElementById('show-mrp-checkbox');
  const tagMrpRow = document.getElementById('tag-mrp-row');
  mrpCheck.addEventListener('change', (e) => {
    showMRP = e.target.checked;
    tagMrpRow.style.display = showMRP ? 'flex' : 'none';
  });

  const huidCheck = document.getElementById('show-huid-checkbox');
  const tagHuid = document.getElementById('tag-huid-code');
  huidCheck.addEventListener('change', (e) => {
    showHUID = e.target.checked;
    tagHuid.style.display = showHUID ? 'block' : 'none';
  });

  const templateSelect = document.getElementById('template-select');
  const tagElement = document.getElementById('preview-jewelry-tag');

  templateSelect.addEventListener('change', (e) => {
    const template = e.target.value;

    tagElement.style.flexDirection = 'row';
    const leftWing = tagElement.querySelector('.tag-wing-left');
    const rightWing = tagElement.querySelector('.tag-wing-right');
    const stringLoop = tagElement.querySelector('.tag-string-loop');

    leftWing.style.display = 'flex';
    rightWing.style.display = 'flex';
    stringLoop.style.display = 'flex';

    if (template === 'SINGLE_WING') {
      rightWing.style.display = 'none';
      stringLoop.style.display = 'none';
      leftWing.style.width = '160px';
    } else if (template === 'HANG_TAG') {
      tagElement.style.flexDirection = 'column';
      stringLoop.style.display = 'none';
      leftWing.style.width = '140px';
      leftWing.style.height = '60px';
      rightWing.style.width = '140px';
      rightWing.style.height = '80px';
      rightWing.style.marginTop = '10px';
    } else {
      leftWing.style.width = '125px';
      leftWing.style.height = '85px';
      rightWing.style.width = '125px';
      rightWing.style.height = '85px';
      rightWing.style.marginTop = '0';
    }
    showToast(`Template layout swapped to: ${templateSelect.options[templateSelect.selectedIndex].text}`, 'info');
  });
}

function setupActionBtnListeners() {
  document.getElementById('btn-cancel-print').addEventListener('click', () => {
    if (confirm('Cancel and clear the current print session?')) {
      printItems = [];
      activePreviewItem = null;
      loadedGrn = null;
      document.getElementById('filter-grn').value = '';
      document.getElementById('filter-date').value = '';
      document.getElementById('grn-load-status').textContent =
        'Select a GRN above, then load its items to continue.';
      renderTable();
      updatePreview(null);
      updateQueueStats();
      updateWorkflowUI();
      showToast('Print session cleared', 'info');
    }
  });

  document.getElementById('btn-quick-calibrate').addEventListener('click', () => {
    showToast('Sending calibration parameters to printer... Ready!', 'success');
  });

  document.getElementById('btn-draft-print').addEventListener('click', saveDraftAction);
  document.getElementById('btn-print-selected').addEventListener('click', printSelectedAction);
  document.getElementById('btn-print-all').addEventListener('click', printAllAction);

  document.getElementById('btn-add-print-item').addEventListener('click', () => {
    const desc = prompt('Enter Item Description:', 'Gold Bracelet Special');
    if (!desc) return;
    const category = prompt('Enter Category:', 'Bracelet') || 'Bracelet';
    const purity = prompt('Enter Purity:', '22K') || '22K';
    const grossWt = parseFloat(prompt('Gross Weight (g):', '12.00')) || 12;
    const netWt = parseFloat(prompt('Net Weight (g):', '11.80')) || 11.8;
    const copies = parseInt(prompt('Print Copies:', '1'), 10) || 1;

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
    updateWorkflowUI();
    showToast(`Added ${desc} to print list`, 'success');
  });
}

function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'F3') {
      e.preventDefault();
      if (printItems.length === 0) {
        showToast('Load a GRN first (Step 1) before using the scanner.', 'info');
        return;
      }
      const panel = document.getElementById('scanner-shortcut-panel');
      panel.open = true;
      document.getElementById('scan-barcode-input').focus();
      showToast('Scanner ready — scan to find an item in the list', 'info');
    }
    if (e.key === 'F4') {
      e.preventDefault();
      if (!document.getElementById('btn-draft-print').disabled) saveDraftAction();
    }
    if (e.key === 'F2') {
      e.preventDefault();
      if (!document.getElementById('btn-print-selected').disabled) printSelectedAction();
    }
    if (e.key === 'F9') {
      e.preventDefault();
      if (!document.getElementById('btn-print-all').disabled) printAllAction();
    }
  });
}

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
  updateWorkflowUI();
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
    item.selected = true;
    copiesCount += item.copies;
  });
  renderTable();
  updateQueueStats();
  updateWorkflowUI();
  showToast(`Sent print queue jobs (${copiesCount} total labels) to connected printer (F9)`, 'success');
}
