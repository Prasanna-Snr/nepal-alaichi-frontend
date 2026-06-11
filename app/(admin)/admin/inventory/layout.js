'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/admin/inventory/categories', label: 'Categories' },
  { href: '/admin/inventory/products',   label: 'Products' },
  { href: '/admin/inventory/orders',     label: 'Orders' },
  { href: '/admin/inventory/rfqs',       label: 'RFQs' },
];

export default function InventoryLayout({ children }) {
  const pathname = usePathname();

  return (
    <div className="admin-content">
      {/* Section title */}
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Inventory Management</h2>
      </div>

      {/* Tab navigation */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)' }}>
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            style={{
              padding: '8px 20px',
              fontSize: 14,
              fontWeight: 500,
              textDecoration: 'none',
              borderBottom: pathname === tab.href ? '2px solid var(--primary)' : '2px solid transparent',
              color: pathname === tab.href ? 'var(--primary)' : 'var(--text2)',
            }}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {children}
    </div>
  );
}
