import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import ClientLayout from '../components/layout/ClientLayout';
import AdminLayout from '../components/layout/AdminLayout';
import Home from '../pages/Home';
import Reviews from '../pages/Reviews';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ClientDashboard from '../pages/client/Dashboard';
import MyRequests from '../pages/client/MyRequests';
import CreateRequest from '../pages/client/CreateRequest';
import ClientRequestDetails from '../pages/client/RequestDetails';
import Pricing from '../pages/client/Pricing';
import AdminDashboard from '../pages/admin/Dashboard';
import AllRequests from '../pages/admin/AllRequests';
import AdminRequestDetails from '../pages/admin/RequestDetails';
import AdminDeadlines from '../pages/admin/Deadlines';
import AdminPricingManagement from '../pages/admin/PricingManagement';
import AdminReviews from '../pages/admin/Reviews';
import AdminSettings from '../pages/admin/Settings';
import Clients from '../pages/admin/Clients';
import NotFound from '../pages/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pricing" element={<Pricing standalone />} />
      <Route path="/reviews" element={<Reviews />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Client Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/client" element={<ClientLayout />}>
          <Route index element={<Navigate to="/client/dashboard" replace />} />
          <Route path="dashboard" element={<ClientDashboard />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="requests" element={<MyRequests />} />
          <Route path="requests/new" element={<CreateRequest />} />
          <Route path="requests/:requestId" element={<ClientRequestDetails />} />
        </Route>
      </Route>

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
  );
}
