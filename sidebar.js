document.addEventListener('DOMContentLoaded', () => {
  injectCatalogueNavLink();
  setupSidebarNavigation();
  syncSessionActorHeader();
  if (window.BOP && typeof window.BOP.subscribe === 'function') {
    window.BOP.subscribe(syncSessionActorHeader);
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
    if (roleEl) roleEl.textContent = `${actor.roleName || actor.roleCode} (${actor.roleCode})`;
    if (avatarEl) avatarEl.textContent = actor.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  });
}

function injectCatalogueNavLink() {
  const navUl = document.querySelector('.sidebar-nav > ul');
  if (!navUl) return;
  if (!navUl.querySelector('a[href="products.html"]')) {
    const li = document.createElement('li');
    li.innerHTML = `
      <a href="products.html" class="nav-item">
        <i data-lucide="gem"></i>
        <span>Product Catalogue</span>
      </a>
    `;
    const firstLi = navUl.querySelector('li');
    if (firstLi && firstLi.nextSibling) {
      navUl.insertBefore(li, firstLi.nextSibling);
    } else {
      navUl.appendChild(li);
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  // Wire Suppliers, Purchase, Sales History & CM-08 Stock Operations links across all pages
  navUl.querySelectorAll('a.nav-item, a.submenu-item').forEach(a => {
    const label = a.textContent.trim();
    if (label === 'Dashboard') a.setAttribute('href', 'dashboard.html');
    if (label === 'Settings') a.setAttribute('href', 'settings.html');
    if (label === 'Suppliers') a.setAttribute('href', 'suppliers.html');
    if (label === 'Customers') a.setAttribute('href', 'customers.html');
    if (label === 'Purchase') a.setAttribute('href', 'purchase_orders.html');
    if (label === 'Sales History') a.setAttribute('href', 'sales_history.html');
    if (label === 'Stock Transfer') a.setAttribute('href', 'stock_operations.html?tab=transfers');
    if (label === 'Stock Count') a.setAttribute('href', 'stock_operations.html?tab=counts');
    if (label === 'Damaged Stock') a.setAttribute('href', 'stock_operations.html?tab=damaged');
  });

  if (!navUl.querySelector('a[href="returns.html"]')) {
    const shLink = navUl.querySelector('a[href="sales_history.html"]');
    if (shLink && shLink.parentElement && shLink.parentElement.parentElement) {
      const retLi = document.createElement('li');
      retLi.innerHTML = '<a href="returns.html" class="submenu-item">Sales Returns</a>';
      shLink.parentElement.parentElement.appendChild(retLi);
    }
  }

  if (!navUl.querySelector('a[href="pricing.html"]')) {
    const prLi = document.createElement('li');
    prLi.innerHTML = `
      <a href="pricing.html" class="nav-item">
        <i data-lucide="tag"></i>
        <span>Pricing &amp; Discounts</span>
      </a>
    `;
    const custLink = navUl.querySelector('a[href="customers.html"]');
    if (custLink && custLink.parentElement) {
      custLink.parentElement.insertAdjacentElement('afterend', prLi);
    } else {
      navUl.appendChild(prLi);
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  if (!navUl.querySelector('a[href="locations.html"]')) {
    const locLi = document.createElement('li');
    locLi.innerHTML = `
      <a href="locations.html" class="nav-item">
        <i data-lucide="building-2"></i>
        <span>Organisation &amp; Locations</span>
      </a>
    `;
    const settingsLink = Array.from(navUl.querySelectorAll('a.nav-item')).find(a => a.textContent.trim() === 'Settings');
    if (settingsLink && settingsLink.parentElement) {
      navUl.insertBefore(locLi, settingsLink.parentElement);
    } else {
      navUl.appendChild(locLi);
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  // Ensure Accounts is a consistent dropdown across all pages
  const accountsLink = Array.from(navUl.querySelectorAll('a.nav-item')).find(a => {
    const sp = a.querySelector('span');
    return sp && sp.textContent.trim() === 'Accounts';
  });
  if (accountsLink && accountsLink.parentElement && !accountsLink.parentElement.querySelector('.submenu')) {
    if (!accountsLink.querySelector('.chevron-icon')) {
      const chev = document.createElement('i');
      chev.setAttribute('data-lucide', 'chevron-down');
      chev.className = 'chevron-icon';
      accountsLink.appendChild(chev);
    }
    const sub = document.createElement('ul');
    sub.className = 'submenu';
    sub.innerHTML = `
      <li><a href="payments.html?tab=overview" class="submenu-item">Financial Overview</a></li>
      <li><a href="payments.html?tab=payments" class="submenu-item">Payment Register</a></li>
      <li><a href="payments.html?tab=receivables" class="submenu-item">Customer Receivables</a></li>
      <li><a href="payments.html?tab=payables" class="submenu-item">Supplier Payables</a></li>
      <li><a href="payments.html?tab=expenses" class="submenu-item">Expense Register</a></li>
      <li><a href="payments.html?tab=refunds" class="submenu-item">Refund Register</a></li>
      <li><a href="payments.html?tab=cash" class="submenu-item">Store Cash Summary</a></li>
    `;
    accountsLink.parentElement.appendChild(sub);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  // Ensure Reports (Performance & P&L) is a consistent dropdown across all pages
  const reportsLink = Array.from(navUl.querySelectorAll('a.nav-item')).find(a => {
    const sp = a.querySelector('span');
    return sp && sp.textContent.trim() === 'Reports';
  });
  if (reportsLink && reportsLink.parentElement && !reportsLink.parentElement.querySelector('.submenu')) {
    if (!reportsLink.querySelector('.chevron-icon')) {
      const chev = document.createElement('i');
      chev.setAttribute('data-lucide', 'chevron-down');
      chev.className = 'chevron-icon';
      reportsLink.appendChild(chev);
    }
    const rSub = document.createElement('ul');
    rSub.className = 'submenu';
    rSub.innerHTML = `
      <li><a href="dashboard.html?tab=reports" class="submenu-item">Operational Reports (M15)</a></li>
      <li><a href="performance.html?tab=overview" class="submenu-item">Multi-Store Overview</a></li>
      <li><a href="performance.html?tab=store-pnl" class="submenu-item">Store-wise P&amp;L</a></li>
      <li><a href="performance.html?tab=consolidated-pnl" class="submenu-item">Consolidated P&amp;L</a></li>
      <li><a href="performance.html?tab=comparison" class="submenu-item">Store Comparison</a></li>
      <li><a href="performance.html?tab=store-sales" class="submenu-item">Store-wise Sales</a></li>
      <li><a href="performance.html?tab=store-inventory" class="submenu-item">Store-wise Inventory</a></li>
      <li><a href="performance.html?tab=history" class="submenu-item">Store Tx History</a></li>
    `;
    reportsLink.parentElement.appendChild(rSub);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  if (!navUl.querySelector('a[href="notifications.html"]')) {
    const notifLi = document.createElement('li');
    notifLi.innerHTML = `
      <a href="notifications.html" class="nav-item">
        <i data-lucide="bell"></i>
        <span>Notifications</span>
      </a>
    `;
    const settingsLink = Array.from(navUl.querySelectorAll('a.nav-item')).find(a => a.textContent.trim() === 'Settings');
    if (settingsLink && settingsLink.parentElement) {
      navUl.insertBefore(notifLi, settingsLink.parentElement);
    } else {
      navUl.appendChild(notifLi);
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (currentFile === 'products.html' || currentFile === 'suppliers.html' || currentFile === 'customers.html' || currentFile === 'pricing.html' || currentFile === 'purchase_orders.html' || currentFile === 'locations.html' || currentFile === 'sales_history.html' || currentFile === 'returns.html' || currentFile === 'payments.html' || currentFile === 'performance.html' || currentFile === 'dashboard.html' || currentFile === 'notifications.html' || currentFile === 'settings.html') {
    navUl.querySelectorAll('.active-group, .active-parent, .submenu-item.active').forEach(el => {
      el.classList.remove('active-group', 'active-parent', 'active');
    });
    if (currentFile === 'payments.html' && accountsLink) {
      accountsLink.classList.add('active-parent');
      accountsLink.parentElement.classList.add('active-group');
      const tabParam = new URLSearchParams(window.location.search).get('tab') || 'overview';
      const subItem = accountsLink.parentElement.querySelector(`a[href="payments.html?tab=${tabParam}"]`);
      if (subItem) subItem.classList.add('active');
    } else if (currentFile === 'performance.html' && reportsLink) {
      reportsLink.classList.add('active-parent');
      reportsLink.parentElement.classList.add('active-group');
      const tabParam = new URLSearchParams(window.location.search).get('tab') || 'overview';
      const subItem = reportsLink.parentElement.querySelector(`a[href="performance.html?tab=${tabParam}"]`);
      if (subItem) subItem.classList.add('active');
    } else {
      const activeLink = navUl.querySelector(`a[href="${currentFile}"]`);
      if (activeLink) activeLink.classList.add('active-parent');
    }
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
            if(navL) navL.classList.remove('active-parent');
          });
          parentLi.classList.add('active-group');
          item.classList.add('active-parent');
        }
      } else {
        // If it's a top-level link without a submenu, remove active state from others
        document.querySelectorAll('.sidebar-nav > ul > li').forEach(li => {
          li.classList.remove('active-group');
          const navL = li.querySelector('.nav-item');
          if(navL) navL.classList.remove('active-parent');
        });
        item.classList.add('active-parent');
        
        // Close sidebar on mobile when navigating
        if (window.innerWidth <= 768 && sidebar) {
          sidebar.classList.remove('open');
        }
      }
    });
  });

  // Handle submenu item clicks to close sidebar on mobile
  const subMenuItems = document.querySelectorAll('.submenu-item');
  subMenuItems.forEach(item => {
    item.addEventListener('click', () => {
      if (window.innerWidth <= 768 && sidebar) {
        sidebar.classList.remove('open');
      }
    });
  });

  // Close sidebar on click outside on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && sidebar && sidebar.classList.contains('open')) {
      if (!sidebar.contains(e.target) && (!menuToggleBtn || !menuToggleBtn.contains(e.target))) {
        sidebar.classList.remove('open');
      }
    }
  });
}
