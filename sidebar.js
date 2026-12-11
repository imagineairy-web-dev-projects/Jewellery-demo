document.addEventListener('DOMContentLoaded', () => {
  rebuildCanonicalSidebar();
  setupSidebarNavigation();
  syncSessionActorHeader();
  if (window.BOP && typeof window.BOP.subscribe === 'function') {
    window.BOP.subscribe(() => {
      syncSessionActorHeader();
      const navUl = document.querySelector('.sidebar-nav > ul');
      applyIasNavVisibility(navUl);
    });
  }
});

function syncSessionActorHeader() {
  if (!window.BOP || typeof window.BOP.getState !== 'function') return;
  const state = window.BOP.getState();
  const uid = state && state.session && state.session.activeUserId;
  const actor = uid && Array.isArray(state.users) ? state.users.find(u => u.id === uid) : null;
  if (!actor) return;
  document.querySelectorAll('.user-profile').forEach(prof => {
    const nameEl = prof.querySelector('.user-name');
    const roleEl = prof.querySelector('.user-role');
    const avatarEl = prof.querySelector('.avatar');
    if (nameEl) nameEl.textContent = actor.name;
    if (roleEl) roleEl.textContent = actor.roleName || actor.roleCode || '';
    if (avatarEl) avatarEl.textContent = actor.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  });
}

function rebuildCanonicalSidebar() {
  const navUl = document.querySelector('.sidebar-nav > ul');
  if (!navUl) return;

  navUl.innerHTML = `
    <li>
      <a href="dashboard.html" class="nav-item" data-nav="dashboard">
        <i data-lucide="layout-dashboard"></i>
        <span>Dashboard</span>
      </a>
    </li>
    <li>
      <a href="products.html" class="nav-item" data-nav="products">
        <i data-lucide="gem"></i>
        <span>Product catalogue</span>
      </a>
    </li>
    <li>
      <a href="#" class="nav-item" data-nav="inventory">
        <i data-lucide="package"></i>
        <span>Inventory</span>
        <i data-lucide="chevron-down" class="chevron-icon"></i>
      </a>
      <ul class="submenu">
        <li><a href="index.html" class="submenu-item" data-nav="receive">Receive goods</a></li>
        <li><a href="inventory.html" class="submenu-item" data-nav="stock-overview">Stock overview</a></li>
        <li><a href="grn_list.html" class="submenu-item" data-nav="receipt-history">Receipt history</a></li>
        <li><a href="stock_operations.html?tab=movements" class="submenu-item" data-nav="movement-history">Movement history</a></li>
        <li><a href="stock_operations.html?tab=transfers" class="submenu-item" data-nav="stock-transfer">Stock transfer</a></li>
        <li><a href="stock_operations.html?tab=counts" class="submenu-item" data-nav="stock-count">Stock count</a></li>
        <li><a href="stock_operations.html?tab=damaged" class="submenu-item" data-nav="damaged-stock">Damaged stock</a></li>
      </ul>
    </li>
    <li>
      <a href="barcode.html" class="nav-item" data-nav="barcode">
        <i data-lucide="qr-code"></i>
        <span>Barcode</span>
      </a>
    </li>
    <li>
      <a href="#" class="nav-item" data-nav="reports">
        <i data-lucide="bar-chart-3"></i>
        <span>Reports</span>
        <i data-lucide="chevron-down" class="chevron-icon"></i>
      </a>
      <ul class="submenu">
        <li><a href="dashboard.html?tab=reports" class="submenu-item" data-nav="ops-reports">Operational reports</a></li>
        <li><a href="performance.html?tab=overview" class="submenu-item" data-nav="perf-overview">Multi-store overview</a></li>
        <li><a href="performance.html?tab=store-pnl" class="submenu-item" data-nav="store-pnl">Store-wise profit</a></li>
        <li><a href="performance.html?tab=consolidated-pnl" class="submenu-item" data-nav="consolidated-pnl">Company profit</a></li>
        <li><a href="performance.html?tab=comparison" class="submenu-item" data-nav="store-comparison">Store comparison</a></li>
        <li><a href="performance.html?tab=store-sales" class="submenu-item" data-nav="store-sales">Store-wise sales</a></li>
        <li><a href="performance.html?tab=store-inventory" class="submenu-item" data-nav="store-inventory">Store-wise stock</a></li>
        <li><a href="performance.html?tab=history" class="submenu-item" data-nav="store-history">Store history</a></li>
      </ul>
    </li>
    <li class="separator"></li>
    <li>
      <a href="purchase_orders.html" class="nav-item" data-nav="purchase">
        <i data-lucide="shopping-bag"></i>
        <span>Purchase</span>
      </a>
    </li>
    <li>
      <a href="#" class="nav-item" data-nav="sales">
        <i data-lucide="trending-up"></i>
        <span>Sales</span>
        <i data-lucide="chevron-down" class="chevron-icon"></i>
      </a>
      <ul class="submenu">
        <li><a href="sale.html" class="submenu-item" data-nav="pos">Point of sale</a></li>
        <li><a href="sales_history.html" class="submenu-item" data-nav="sales-register">Sales register</a></li>
        <li><a href="returns.html" class="submenu-item" data-nav="sales-returns">Sales returns</a></li>
      </ul>
    </li>
    <li>
      <a href="customers.html" class="nav-item" data-nav="customers">
        <i data-lucide="users"></i>
        <span>Customers</span>
      </a>
    </li>
    <li>
      <a href="pricing.html" class="nav-item" data-nav="pricing">
        <i data-lucide="tag"></i>
        <span>Pricing &amp; discounts</span>
      </a>
    </li>
    <li>
      <a href="suppliers.html" class="nav-item" data-nav="suppliers">
        <i data-lucide="truck"></i>
        <span>Suppliers</span>
      </a>
    </li>
    <li>
      <a href="#" class="nav-item" data-nav="accounts">
        <i data-lucide="wallet"></i>
        <span>Accounts &amp; cash</span>
        <i data-lucide="chevron-down" class="chevron-icon"></i>
      </a>
      <ul class="submenu">
        <li><a href="payments.html?tab=overview" class="submenu-item" data-nav="fin-overview">Financial overview</a></li>
        <li><a href="payments.html?tab=payments" class="submenu-item" data-nav="payment-register">Payment register</a></li>
        <li><a href="payments.html?tab=receivables" class="submenu-item" data-nav="receivables">Customer receivables</a></li>
        <li><a href="payments.html?tab=payables" class="submenu-item" data-nav="payables">Supplier payables</a></li>
        <li><a href="payments.html?tab=expenses" class="submenu-item" data-nav="expenses">Expense register</a></li>
        <li><a href="payments.html?tab=refunds" class="submenu-item" data-nav="refunds">Refund register</a></li>
        <li><a href="payments.html?tab=cash" class="submenu-item" data-nav="cash">Store cash summary</a></li>
      </ul>
    </li>
    <li>
      <a href="#" class="nav-item" data-nav="ias">
        <i data-lucide="book-open-check"></i>
        <span>Accounting (IAS)</span>
        <i data-lucide="chevron-down" class="chevron-icon"></i>
      </a>
      <ul class="submenu">
        <li><a href="accounting.html?tab=overview" class="submenu-item" data-nav="ias-overview">IAS Overview &amp; Queue</a></li>
        <li><a href="accounting.html?tab=journals" class="submenu-item" data-nav="ias-journals">Vouchers &amp; Journals</a></li>
        <li><a href="accounting.html?tab=statements" class="submenu-item" data-nav="ias-statements">TB, P&amp;L &amp; Balance Sheet</a></li>
        <li><a href="accounting.html?tab=ledgers" class="submenu-item" data-nav="ias-ledgers">GL, Cash &amp; Bank Books</a></li>
        <li><a href="accounting.html?tab=reconciliation" class="submenu-item" data-nav="ias-recon">Ops vs IAS Reconciliation</a></li>
        <li><a href="accounting.html?tab=coa" class="submenu-item" data-nav="ias-coa">Chart of Accounts</a></li>
        <li><a href="accounting.html?tab=periods" class="submenu-item" data-nav="ias-periods">Periods &amp; OB Cutover</a></li>
        <li><a href="accounting.html?tab=export" class="submenu-item" data-nav="ias-export">Export (Simulate)</a></li>
      </ul>
    </li>
    <li>
      <a href="notifications.html" class="nav-item" data-nav="notifications">
        <i data-lucide="bell"></i>
        <span>Notifications</span>
      </a>
    </li>
    <li>
      <a href="locations.html" class="nav-item" data-nav="locations">
        <i data-lucide="building-2"></i>
        <span>Organisation &amp; locations</span>
      </a>
    </li>
    <li>
      <a href="settings.html" class="nav-item" data-nav="settings">
        <i data-lucide="settings"></i>
        <span>Settings</span>
      </a>
    </li>
  `;

  if (typeof lucide !== 'undefined') lucide.createIcons();
  markActiveNav(navUl);
  applyIasNavVisibility(navUl);
}

/**
 * Hide Accounting (IAS) nav for roles without IAS-V (CJ-SPEC-IAS / IAS_PERMISSIONS).
 * Engine still enforces mutations; this closes the UI presentation gap (DR-06).
 */
function applyIasNavVisibility(navUl) {
  if (!navUl) return;
  const iasItem = navUl.querySelector('a.nav-item[data-nav="ias"]');
  if (!iasItem) return;
  const li = iasItem.closest('li');
  if (!li) return;

  // Mirror IAS_PERMISSIONS['IAS-V'] when accounting.js is not loaded on the page.
  const IAS_V_ROLES = (window.BOP && BOP.accounting && BOP.accounting.IAS_PERMISSIONS && BOP.accounting.IAS_PERMISSIONS['IAS-V'])
    || ['BR-01', 'BR-02', 'BR-03', 'BR-04', 'BR-08', 'BR-09'];

  let roleCode = null;
  if (window.BOP && typeof BOP.getState === 'function') {
    const state = BOP.getState();
    const uid = state && state.session && state.session.activeUserId;
    const actor = uid && Array.isArray(state.users) ? state.users.find(u => u.id === uid) : null;
    roleCode = actor && actor.roleCode;
  }
  if (!roleCode) {
    const roleEl = document.querySelector('.user-profile .user-role');
    const raw = roleEl ? String(roleEl.textContent || '').trim() : '';
    const m = raw.match(/BR-\d{2}/);
    roleCode = m ? m[0] : null;
  }

  const allowed = !roleCode || IAS_V_ROLES.indexOf(roleCode) !== -1;
  li.style.display = allowed ? '' : 'none';
}

function markActiveNav(navUl) {
  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const tabParam = new URLSearchParams(window.location.search).get('tab') || '';

  navUl.querySelectorAll('.active-group, .active-parent, .submenu-item.active').forEach(el => {
    el.classList.remove('active-group', 'active-parent', 'active');
  });

  const expandParent = (link) => {
    if (!link) return;
    link.classList.add('active');
    const parentLi = link.closest('.sidebar-nav > ul > li');
    if (parentLi) {
      parentLi.classList.add('active-group');
      const parentNav = parentLi.querySelector(':scope > .nav-item');
      if (parentNav) parentNav.classList.add('active-parent');
    }
  };

  if (currentFile === 'index.html') {
    expandParent(navUl.querySelector('[data-nav="receive"]'));
  } else if (currentFile === 'inventory.html') {
    expandParent(navUl.querySelector('[data-nav="stock-overview"]'));
  } else if (currentFile === 'grn_list.html') {
    expandParent(navUl.querySelector('[data-nav="receipt-history"]'));
  } else if (currentFile === 'stock_operations.html') {
    const key = tabParam === 'counts' ? 'stock-count' : (tabParam === 'damaged' ? 'damaged-stock' : 'stock-transfer');
    expandParent(navUl.querySelector(`[data-nav="${key}"]`));
  } else if (currentFile === 'barcode.html') {
    const link = navUl.querySelector('[data-nav="barcode"]');
    if (link) link.classList.add('active-parent');
  } else if (currentFile === 'sale.html') {
    expandParent(navUl.querySelector('[data-nav="pos"]'));
  } else if (currentFile === 'sales_history.html') {
    expandParent(navUl.querySelector('[data-nav="sales-register"]'));
  } else if (currentFile === 'returns.html') {
    expandParent(navUl.querySelector('[data-nav="sales-returns"]'));
  } else if (currentFile === 'purchase_orders.html') {
    const link = navUl.querySelector('[data-nav="purchase"]');
    if (link) link.classList.add('active-parent');
  } else if (currentFile === 'payments.html') {
    const map = {
      overview: 'fin-overview',
      payments: 'payment-register',
      receivables: 'receivables',
      payables: 'payables',
      expenses: 'expenses',
      refunds: 'refunds',
      cash: 'cash'
    };
    expandParent(navUl.querySelector(`[data-nav="${map[tabParam] || 'fin-overview'}"]`));
  } else if (currentFile === 'accounting.html') {
    const map = {
      overview: 'ias-overview',
      journals: 'ias-journals',
      statements: 'ias-statements',
      ledgers: 'ias-ledgers',
      reconciliation: 'ias-recon',
      coa: 'ias-coa',
      periods: 'ias-periods',
      export: 'ias-export'
    };
    expandParent(navUl.querySelector(`[data-nav="${map[tabParam] || 'ias-overview'}"]`));
  } else if (currentFile === 'performance.html') {
    const map = {
      overview: 'perf-overview',
      'store-pnl': 'store-pnl',
      'consolidated-pnl': 'consolidated-pnl',
      comparison: 'store-comparison',
      'store-sales': 'store-sales',
      'store-inventory': 'store-inventory',
      history: 'store-history'
    };
    expandParent(navUl.querySelector(`[data-nav="${map[tabParam] || 'perf-overview'}"]`));
  } else if (currentFile === 'dashboard.html') {
    if (tabParam === 'reports') {
      expandParent(navUl.querySelector('[data-nav="ops-reports"]'));
    } else {
      const link = navUl.querySelector('[data-nav="dashboard"]');
      if (link) link.classList.add('active-parent');
    }
  } else {
    const direct = navUl.querySelector(`a.nav-item[href="${currentFile}"]`);
    if (direct) direct.classList.add('active-parent');
  }
}

function setupSidebarNavigation() {
  const menuToggleBtn = document.querySelector('.menu-toggle-btn');
  const sidebar = document.querySelector('.sidebar');

  if (menuToggleBtn && sidebar) {
    menuToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    });
  }

  const navItems = document.querySelectorAll('.sidebar-nav > ul > li > .nav-item');

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      const parentLi = item.parentElement;
      const submenu = parentLi.querySelector('.submenu');

      if (submenu) {
        e.preventDefault();

        if (parentLi.classList.contains('active-group')) {
          parentLi.classList.remove('active-group');
          item.classList.remove('active-parent');
        } else {
          document.querySelectorAll('.sidebar-nav > ul > li').forEach(li => {
            li.classList.remove('active-group');
            const navL = li.querySelector('.nav-item');
            if (navL) navL.classList.remove('active-parent');
          });
          parentLi.classList.add('active-group');
          item.classList.add('active-parent');
        }
      } else {
        document.querySelectorAll('.sidebar-nav > ul > li').forEach(li => {
          li.classList.remove('active-group');
          const navL = li.querySelector('.nav-item');
          if (navL) navL.classList.remove('active-parent');
        });
        item.classList.add('active-parent');

        if (window.innerWidth <= 768 && sidebar) {
          sidebar.classList.remove('open');
        }
      }
    });
  });

  const subMenuItems = document.querySelectorAll('.submenu-item');
  subMenuItems.forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth <= 768 && sidebar) {
        sidebar.classList.remove('open');
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && sidebar && sidebar.classList.contains('open')) {
      if (!sidebar.contains(e.target) && (!menuToggleBtn || !menuToggleBtn.contains(e.target))) {
        sidebar.classList.remove('open');
      }
    }
  });
}
