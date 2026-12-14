import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ToastContainer } from './components/common/ToastContainer';
import { QuickContactFloat } from './components/common/QuickContactFloat';

// Layouts
import { CustomerLayout } from './components/common/CustomerLayout';
import { AdminLayout } from './components/admin/AdminLayout';

// Customer Pages
import { HomePage } from './pages/customer/HomePage';
import { AboutPage } from './pages/customer/AboutPage';
import { CarsPage } from './pages/customer/CarsPage';
import { CarDetailPage } from './pages/customer/CarDetailPage';
import { FareCalculatorPage } from './pages/customer/FareCalculatorPage';
import { BookingPage } from './pages/customer/BookingPage';
import { TrackBookingPage } from './pages/customer/TrackBookingPage';
import { ContactPage } from './pages/customer/ContactPage';
import { FaqPage } from './pages/customer/FaqPage';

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
          <QuickContactFloat />

          <Routes>
            {/* Customer Website Routes */}
            <Route element={<CustomerLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/cars" element={<CarsPage />} />
              <Route path="/cars/:id" element={<CarDetailPage />} />
              <Route path="/fare-calculator" element={<FareCalculatorPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/track-booking" element={<TrackBookingPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Admin Authentication Route */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Admin Protected Control Portal */}
            <Route path="/admin" element={<AdminLayout title="Admin Control Portal" />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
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
          </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
