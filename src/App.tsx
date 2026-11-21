import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CafeProvider } from './context/CafeContext';

// Customer Components & Pages
import { CustomerLayout } from './components/customer/CustomerLayout';
import { HomePage } from './pages/customer/HomePage';
import { MenuPage } from './pages/customer/MenuPage';
import { ProductDetailPage } from './pages/customer/ProductDetailPage';
import { CartCheckoutPage } from './pages/customer/CartCheckoutPage';
import { ReservationPage } from './pages/customer/ReservationPage';

// Admin Components & Pages
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminMenuPage } from './pages/admin/AdminMenuPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminStaffPage } from './pages/admin/AdminStaffPage';
import { AdminVoidAuditPage } from './pages/admin/AdminVoidAuditPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export const App: React.FC = () => {
  return (
    <CafeProvider>
      <BrowserRouter>
        <Routes>
          {/* Customer Facing Routes */}
          <Route path="/" element={<CustomerLayout />}>
            <Route index element={<HomePage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="menu/:id" element={<ProductDetailPage />} />
            <Route path="checkout" element={<CartCheckoutPage />} />
            <Route path="reservasi" element={<ReservationPage />} />
          </Route>

          {/* Admin Back-Office Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="pesanan" element={<AdminOrdersPage />} />
            <Route path="menu" element={<AdminMenuPage />} />
            <Route path="reservasi" element={<AdminReservationsPage />} />
            <Route path="laporan" element={<AdminReportsPage />} />
            <Route path="staf" element={<AdminStaffPage />} />
            <Route path="audit-void" element={<AdminVoidAuditPage />} />
            <Route path="pengaturan" element={<AdminSettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CafeProvider>
  );
};

export default App;
