import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ToastContainer } from './components/common/ToastContainer';

// Layout
import { AdminLayout } from './components/admin/AdminLayout';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminCarsPage } from './pages/admin/AdminCarsPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminDriversPage } from './pages/admin/AdminDriversPage';
import { AdminPricingPage } from './pages/admin/AdminPricingPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminInquiriesPage } from './pages/admin/AdminInquiriesPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

// 404
import { NotFoundPage } from './pages/NotFoundPage';

// Scroll to top on route navigation
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <ScrollToTop />
          <ToastContainer />

          <Routes>
            {/* Admin Authentication Route */}
            <Route path="/login" element={<AdminLoginPage />} />

            {/* Standalone Protected Admin Control Portal */}
            <Route path="/" element={<AdminLayout title="Admin Control Portal" />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="cars" element={<AdminCarsPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="drivers" element={<AdminDriversPage />} />
              <Route path="pricing" element={<AdminPricingPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="inquiries" element={<AdminInquiriesPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            {/* Backward-compatibility redirects for legacy /admin/* bookmarks */}
            <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
            <Route path="/admin/login" element={<Navigate to="/login" replace />} />
            <Route path="/admin/dashboard" element={<Navigate to="/dashboard" replace />} />
            <Route path="/admin/bookings" element={<Navigate to="/bookings" replace />} />
            <Route path="/admin/cars" element={<Navigate to="/cars" replace />} />
            <Route path="/admin/customers" element={<Navigate to="/customers" replace />} />
            <Route path="/admin/drivers" element={<Navigate to="/drivers" replace />} />
            <Route path="/admin/pricing" element={<Navigate to="/pricing" replace />} />
            <Route path="/admin/reviews" element={<Navigate to="/reviews" replace />} />
            <Route path="/admin/inquiries" element={<Navigate to="/inquiries" replace />} />
            <Route path="/admin/settings" element={<Navigate to="/settings" replace />} />
            <Route path="/admin/*" element={<Navigate to="/dashboard" replace />} />

            {/* Catch-all 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
