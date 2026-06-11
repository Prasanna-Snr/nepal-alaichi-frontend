'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

const NAV_PAGES = [
  { href: '/admin/home',         icon: 'ti ti-home',           label: 'Home' },
  { href: '/admin/about',        icon: 'ti ti-info-circle',    label: 'About' },
  { href: '/admin/our-alaichi',  icon: 'ti ti-plant',          label: 'Our Cardamom' },
  { href: '/admin/buyer-portal', icon: 'ti ti-building-store', label: 'Buyer Portal' },
  { href: '/admin/farmer-portal',icon: 'ti ti-seeding',        label: 'Farmer Portal' },
  { href: '/admin/contact',      icon: 'ti ti-map-pin',        label: 'Contact' },
];

const NAV_BLOG = [
  { href: '/admin/blog', icon: 'ti ti-article', label: 'Blog / News' },
];

const NAV_INVENTORY = [
  { href: '/admin/inventory/categories', icon: 'ti ti-tag',           label: 'Categories' },
  { href: '/admin/inventory/products',   icon: 'ti ti-box',           label: 'Products' },
  { href: '/admin/inventory/orders',     icon: 'ti ti-shopping-cart', label: 'Orders' },
  { href: '/admin/inventory/rfqs',       icon: 'ti ti-file-invoice',  label: 'RFQs' },
];

const NAV_USERS = [
  { href: '/admin/users/farmers',   icon: 'ti ti-seeding',        label: 'Farmers' },
  { href: '/admin/users/buyers',    icon: 'ti ti-building-store', label: 'Buyers' },
  { href: '/admin/users/employees', icon: 'ti ti-id-badge',       label: 'Employees' },
];

function CollapsibleSection({ label, icon, isOpen, onToggle, isActive, items, pathname }) {
  return (
    <div className="nav-section">
      <div className="nav-label">{label}</div>
      <button
        className={`nav-item nav-item-btn${isActive ? ' active' : ''}`}
        onClick={onToggle}
      >
        <i className={`ti ${icon}`}></i> {label}
        <i className={`ti ${isOpen ? 'ti-chevron-up' : 'ti-chevron-down'} nav-chevron`}></i>
      </button>
      {isOpen && (
        <div className="nav-sub">
          {items.map((item) => (
            <Link key={item.href} href={item.href}
              className={`nav-item nav-item-sub${pathname === item.href ? ' active' : ''}`}>
              <i className={item.icon}></i> {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminSidebar() {
  const pathname    = usePathname();
  const router      = useRouter();
  const isPages     = NAV_PAGES.some((i) => pathname === i.href);
  const isBlog      = pathname.startsWith('/admin/blog');
  const isInventory = pathname.startsWith('/admin/inventory');
  const isUsers     = pathname.startsWith('/admin/users');

  const [pagesOpen,     setPagesOpen]     = useState(isPages || true);
  const [blogOpen,      setBlogOpen]      = useState(isBlog);
  const [inventoryOpen, setInventoryOpen] = useState(isInventory);
  const [usersOpen,     setUsersOpen]     = useState(isUsers);
  const [user,          setUser]          = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  function logout() {
    localStorage.removeItem('user');
    router.replace('/admin-login');
  }

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-logo">
        <Link href="/admin/home" className="brand">
          <i className="ti ti-leaf"></i> Alaichi CMS
        </Link>
        {user && (
          <small style={{ display: 'block', fontWeight: 600, marginTop: 2 }}>
            {user.full_name}
            <span style={{ fontWeight: 400, opacity: 0.7, marginLeft: 6, textTransform: 'capitalize' }}>
              ({user.role.replace('_', ' ')})
            </span>
          </small>
        )}
      </div>

      <nav>
        {user?.role === 'admin' && (
          <div className="nav-section">
            <Link href="/admin/dashboard"
              className={`nav-item${pathname === '/admin/dashboard' ? ' active' : ''}`}>
              <i className="ti ti-chart-bar"></i> Dashboard
            </Link>
          </div>
        )}
        {(user?.role === 'admin' || user?.role === 'blog_manager') && (
          <CollapsibleSection label="Blog" icon="ti-news"
            isOpen={blogOpen} onToggle={() => setBlogOpen((o) => !o)}
            isActive={isBlog} items={NAV_BLOG} pathname={pathname} />
        )}
        {user?.role === 'admin' && (
          <>
            <CollapsibleSection label="Pages" icon="ti-layout-2"
              isOpen={pagesOpen} onToggle={() => setPagesOpen((o) => !o)}
              isActive={isPages} items={NAV_PAGES} pathname={pathname} />
          </>
        )}
        {(user?.role === 'admin' || user?.role === 'inventory_manager') && (
          <CollapsibleSection label="Inventory" icon="ti-warehouse"
            isOpen={inventoryOpen} onToggle={() => setInventoryOpen((o) => !o)}
            isActive={isInventory} items={NAV_INVENTORY} pathname={pathname} />
        )}
        {user?.role === 'admin' && (
          <CollapsibleSection label="Users" icon="ti-users"
            isOpen={usersOpen} onToggle={() => setUsersOpen((o) => !o)}
            isActive={isUsers} items={NAV_USERS} pathname={pathname} />
        )}
      </nav>

      <div className="sidebar-footer">
        <button
          className="sidebar-logout-btn"
          onClick={() => { if (window.confirm('Are you sure you want to logout?')) logout(); }}
        >
          <i className="ti ti-logout"></i> Logout
        </button>
      </div>
    </aside>
  );
}
