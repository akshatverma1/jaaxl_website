import AdminNav from '@/components/admin/AdminNav';
import './admin.css';

export const metadata = {
  title: { default: 'Admin', template: '%s · Admin | JAQYI' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <div className="adm">
      <AdminNav />
      <main className="adm-main">{children}</main>
    </div>
  );
}
