document.addEventListener('DOMContentLoaded', () => {
  injectCatalogueNavLink();
  setupSidebarNavigation();
});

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

  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (currentFile === 'products.html' || currentFile === 'suppliers.html' || currentFile === 'customers.html' || currentFile === 'pricing.html' || currentFile === 'purchase_orders.html' || currentFile === 'locations.html' || currentFile === 'sales_history.html' || currentFile === 'returns.html') {
    navUl.querySelectorAll('.active-group, .active-parent, .submenu-item.active').forEach(el => {
      el.classList.remove('active-group', 'active-parent', 'active');
    });
    const activeLink = navUl.querySelector(`a[href="${currentFile}"]`);
    if (activeLink) activeLink.classList.add('active-parent');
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
