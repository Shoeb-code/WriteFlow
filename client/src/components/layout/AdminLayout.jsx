import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  Settings as SettingsIcon,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import Sidebar from './Sidebar';
import AdminHeader from './AdminHeader';
import { requestService } from '../../services/requestService';

const BASE_ADMIN_NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Work Management',
    items: [
      { label: 'All Requests', to: '/admin/requests', icon: ClipboardList, end: true },
      { label: 'New Requests', to: '/admin/requests?status=New', icon: Sparkles },
      { label: 'Pending Requests', to: '/admin/requests?status=Pending', icon: Clock },
      { label: 'In Progress', to: '/admin/requests?status=In%20Progress', icon: Loader2 },
      {
        label: 'Completed Requests',
        to: '/admin/requests?status=Completed',
        icon: CheckCircle2,
      },
      { label: 'Calendar / Deadlines', to: '/admin/deadlines', icon: CalendarClock },
    ],
  },
  {
    title: 'Client Management',
    items: [{ label: 'All Clients', to: '/admin/clients', icon: Users }],
  },
  {
    title: 'Business Management',
    items: [
      { label: 'Pricing Management', to: '/admin/pricing', icon: IndianRupee },
      { label: 'Reviews & Ratings', to: '/admin/reviews', icon: Star },
      { label: 'Settings', to: '/admin/settings', icon: SettingsIcon },
    ],
  },
];

const ROUTE_META = [
  {
    match: '/admin/dashboard',
    title: 'Admin Dashboard',
    breadcrumbs: [{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Dashboard' }],
  },
  {
    match: '/admin/requests/',
    title: 'Request Details',
    breadcrumbs: [
      { label: 'Admin', to: '/admin/dashboard' },
      { label: 'All Requests', to: '/admin/requests' },
      { label: 'Details' },
    ],
  },
  {
    match: '/admin/requests',
    title: 'Work Requests',
    breadcrumbs: [{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Requests' }],
  },
  {
    match: '/admin/deadlines',
    title: 'Deadlines & Schedule',
    breadcrumbs: [{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Deadlines' }],
  },
  {
    match: '/admin/pricing',
    title: 'Pricing CMS',
    breadcrumbs: [{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Pricing Management' }],
  },
  {
    match: '/admin/reviews',
    title: 'Reviews Moderation',
    breadcrumbs: [{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Reviews' }],
  },
  {
    match: '/admin/clients',
    title: 'Clients Directory',
    breadcrumbs: [{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Clients' }],
  },
  {
    match: '/admin/settings',
    title: 'Platform Settings',
    breadcrumbs: [{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Settings' }],
  },
];

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newRequestsCount, setNewRequestsCount] = useState(0);
  const { pathname } = useLocation();

  useEffect(() => {
    let active = true;
    requestService
      .getAdminDashboard()
      .then((res) => {
        if (active) {
          setNewRequestsCount(res?.metrics?.newRequests || 0);
        }
      })
      .catch(() => {
        // Non-blocking badge count fetch
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const currentMeta = ROUTE_META.find((item) => pathname.startsWith(item.match)) || {
    title: 'Admin Console',
    breadcrumbs: [{ label: 'Admin', to: '/admin/dashboard' }],
  };

  const navSections = BASE_ADMIN_NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.map((item) =>
      item.to === '/admin/requests?status=New' ? { ...item, badge: newRequestsCount } : item
    ),
  }));

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        navSections={navSections}
        portalLabel="Admin Console"
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        fixedDesktop
      />

      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden lg:ml-[260px] lg:w-[calc(100%-260px)]">
        <AdminHeader
          onMenuClick={() => setMobileOpen(true)}
          title={currentMeta.title}
          breadcrumbs={currentMeta.breadcrumbs}
          newRequestsCount={newRequestsCount}
        />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
