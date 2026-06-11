import './admin.css';
import AdminSidebar from '../components/AdminSidebar';
import AdminGuard from './AdminGuard';

export const metadata = {
  title: { default: 'Alaichi CMS', template: '%s — Alaichi CMS' },
  description: 'Content Management System for Alaichi Nepal',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <>
      <link rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/dist/tabler-icons.min.css" />
      <AdminGuard>
        <div className="admin-app">
          <AdminSidebar />
          <div className="admin-main">{children}</div>
        </div>
      </AdminGuard>
    </>
  );
}
