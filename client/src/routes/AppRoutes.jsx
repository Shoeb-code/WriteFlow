import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminRoute from './AdminRoute';
import AdminLayout from '../components/layout/AdminLayout';
import Home from '../pages/Home';
import Loader from '../components/common/Loader';

const Services = lazy(() => import('../pages/Services'));
const OurWork = lazy(() => import('../pages/OurWork'));
const About = lazy(() => import('../pages/About'));
const Reviews = lazy(() => import('../pages/Reviews'));
const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));
const Pricing = lazy(() => import('../pages/client/Pricing'));
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const AllRequests = lazy(() => import('../pages/admin/AllRequests'));
const AdminRequestDetails = lazy(() => import('../pages/admin/RequestDetails'));
const AdminDeadlines = lazy(() => import('../pages/admin/Deadlines'));
const AdminPricingManagement = lazy(() => import('../pages/admin/PricingManagement'));
const AdminReviews = lazy(() => import('../pages/admin/Reviews'));
const AdminSettings = lazy(() => import('../pages/admin/Settings'));
const Clients = lazy(() => import('../pages/admin/Clients'));
const NotFound = lazy(() => import('../pages/NotFound'));

export default function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5]">
          <Loader label="Loading WriteFlow..." />
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/our-work" element={<OurWork />} />
        <Route path="/about" element={<About />} />
        <Route path="/pricing" element={<Pricing standalone />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Redirect any legacy /client/* URLs directly to the no-account request & pricing pages */}
        <Route path="/client/pricing" element={<Navigate to="/pricing" replace />} />
        <Route path="/client/*" element={<Navigate to="/register" replace />} />

        {/* Protected Admin Routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="requests" element={<AllRequests />} />
            <Route path="requests/:requestId" element={<AdminRequestDetails />} />
            <Route path="deadlines" element={<AdminDeadlines />} />
            <Route path="pricing" element={<AdminPricingManagement />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="clients" element={<Clients />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
