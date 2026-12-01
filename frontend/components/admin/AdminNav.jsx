'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Send, FolderKanban, Settings, BarChart3, ExternalLink } from 'lucide-react';

const items = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/leads', label: 'Leads', icon: Users },
  { href: '/admin/outreach', label: 'Outreach', icon: Send },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminNav() {
  const pathname = usePathname();
  const active = (i) => (i.exact ? pathname === i.href : pathname.startsWith(i.href));
  return (
    <aside className="adm-side">
      <Link href="/admin" className="adm-brand">JAQYI <span>Admin</span></Link>
      <nav className="adm-nav">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={`adm-nav-link ${active(i) ? 'is-active' : ''}`}>
            <i.icon size={17} /> {i.label}
          </Link>
        ))}
        <a href="/analytics" className="adm-nav-link"><BarChart3 size={17} /> Analytics</a>
        <a href="/" target="_blank" rel="noopener" className="adm-nav-link adm-nav-link--muted"><ExternalLink size={17} /> View site</a>
      </nav>
    </aside>
  );
}
