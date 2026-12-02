import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import ClientLayout from '../components/layout/ClientLayout';
import AdminLayout from '../components/layout/AdminLayout';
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
import Clients from '../pages/admin/Clients';
import NotFound from '../pages/NotFound';
import Loader from '../components/common/Loader';

function HomeRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen label="Loading WriteFlow..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={isAdmin ? '/admin/dashboard' : '/client/dashboard'} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/pricing" element={<Pricing standalone />} />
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
          <Route path="clients" element={<Clients />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
