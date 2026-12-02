import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CreditCard, FilePlus2, FileText, LayoutDashboard } from 'lucide-react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const CLIENT_NAV_ITEMS = [
  { label: 'Dashboard', to: '/client/dashboard', icon: LayoutDashboard },
  { label: 'My Requests', to: '/client/requests', icon: FileText, end: true },
  { label: 'Submit Request', to: '/client/requests/new', icon: FilePlus2 },
  { label: 'Pricing & Plans', to: '/client/pricing', icon: CreditCard },
];

const ROUTE_TITLES = [
  { match: '/client/dashboard', title: 'Client Dashboard' },
  { match: '/client/pricing', title: 'Pricing & Quote Calculator' },
  { match: '/client/requests/new', title: 'New Writing Request' },
  { match: '/client/requests/', title: 'Request Details' },
  { match: '/client/requests', title: 'My Writing Requests' },
];

export default function ClientLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const currentTitle =
    ROUTE_TITLES.find((item) => pathname.startsWith(item.match))?.title || 'Client Portal';

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        navItems={CLIENT_NAV_ITEMS}
        portalLabel="Client Portal"
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onMenuClick={() => setMobileOpen(true)}
          title={currentTitle}
          actionLink="/client/requests/new"
          actionLabel="New Writing Request"
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
