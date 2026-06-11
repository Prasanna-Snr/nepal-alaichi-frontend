'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const ADMIN_ROLES = ['admin', 'inventory_manager', 'blog_manager'];

// Routes each role is allowed to access (prefix-based)
const ALLOWED = {
  admin:             ['/admin'],   // admin can access everything
  inventory_manager: ['/admin/inventory'],
  blog_manager:      ['/admin/blog'],
};

export default function AdminGuard({ children }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) { router.replace('/admin-login'); return; }

    const user = JSON.parse(stored);
    if (!user.token || !ADMIN_ROLES.includes(user.role)) {
      router.replace('/admin-login');
      return;
    }

    const allowed = ALLOWED[user.role] || [];
    const canAccess = user.role === 'admin' ||
      allowed.some((prefix) => pathname.startsWith(prefix));

    if (!canAccess) {
      // Redirect to their default landing page
      const fallback = user.role === 'inventory_manager'
        ? '/admin/inventory/categories'
        : '/admin/blog';
      router.replace(fallback);
      return;
    }

    setOk(true);
  }, [router, pathname]);

  if (!ok) return null;
  return children;
}
