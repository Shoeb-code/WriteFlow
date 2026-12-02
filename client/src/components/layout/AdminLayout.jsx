import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ClipboardList, LayoutDashboard, Users } from 'lucide-react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const ADMIN_NAV_ITEMS = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'All Requests', to: '/admin/requests', icon: ClipboardList, end: true },
  { label: 'Clients', to: '/admin/clients', icon: Users },
];

const ROUTE_TITLES = [
  { match: '/admin/dashboard', title: 'Admin Overview' },
  { match: '/admin/requests/', title: 'Manage Request' },
  { match: '/admin/requests', title: 'Request Management' },
  { match: '/admin/clients', title: 'Registered Clients' },
];

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const currentTitle =
    ROUTE_TITLES.find((item) => pathname.startsWith(item.match))?.title || 'Admin Console';

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        navItems={ADMIN_NAV_ITEMS}
        portalLabel="Admin Console"
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuClick={() => setMobileOpen(true)} title={currentTitle} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
