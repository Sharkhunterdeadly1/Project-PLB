import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CafeProvider } from './context/CafeContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { DashboardLayout } from './components/shared/DashboardLayout';
import { UserRole } from './types';

// Customer Components & Pages
import { CustomerLayout } from './components/customer/CustomerLayout';
import { HomePage } from './pages/customer/HomePage';
import { MenuPage } from './pages/customer/MenuPage';
import { ProductDetailPage } from './pages/customer/ProductDetailPage';
import { CartCheckoutPage } from './pages/customer/CartCheckoutPage';
import { ReservationPage } from './pages/customer/ReservationPage';
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { CustomerOrdersPage } from './pages/customer/CustomerOrdersPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { UnauthorizedPage } from './pages/auth/UnauthorizedPage';

// Role-Specific Dashboards & Dedicated Modules
import { CashierDashboardPage } from './pages/cashier/CashierDashboardPage';
import { CashierPosPage } from './pages/cashier/CashierPosPage';
import { CashierTransactionsPage } from './pages/cashier/CashierTransactionsPage';
import { CashierShiftPage } from './pages/cashier/CashierShiftPage';
import { BaristaDashboardPage } from './pages/barista/BaristaDashboardPage';
import { ManagerDashboardPage } from './pages/manager/ManagerDashboardPage';
import { OwnerDashboardPage } from './pages/owner/OwnerDashboardPage';

// Shared Operational Modules
import { CategoriesPage } from './pages/shared/CategoriesPage';
import { InventoryPage } from './pages/shared/InventoryPage';
import { SuppliersPage } from './pages/shared/SuppliersPage';
import { ExpensesPage } from './pages/shared/ExpensesPage';
import { CustomersManagementPage } from './pages/shared/CustomersManagementPage';
import { AttendancePage } from './pages/shared/AttendancePage';
import { StaffProfilePage } from './pages/shared/StaffProfilePage';

// Admin Back-Office Pages
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminMenuPage } from './pages/admin/AdminMenuPage';
import { AdminReservationsPage } from './pages/admin/AdminReservationsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminStaffPage } from './pages/admin/AdminStaffPage';
import { AdminVoidAuditPage } from './pages/admin/AdminVoidAuditPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const RoleModuleFrame: React.FC<{ role: UserRole; children: React.ReactNode }> = ({ role, children }) => (
  <DashboardLayout role={role}>
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">{children}</div>
  </DashboardLayout>
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CafeProvider>
        <BrowserRouter>
          <Routes>
            {/* Auth & Access Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Customer Storefront & Protected Customer Account Routes */}
            <Route path="/" element={<CustomerLayout />}>
              <Route index element={<HomePage />} />
              <Route path="menu" element={<MenuPage />} />
              <Route path="menu/:id" element={<ProductDetailPage />} />
              <Route path="checkout" element={<CartCheckoutPage />} />
              <Route path="reservasi" element={<ReservationPage />} />
              <Route
                path="customer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="customer/orders"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerOrdersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="customer/profile"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerProfilePage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* OWNER ROUTES (Full System Access) */}
            <Route
              path="/owner/dashboard"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <OwnerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/pos"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <CashierPosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/orders"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <RoleModuleFrame role="owner">
                    <AdminOrdersPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/menu"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <RoleModuleFrame role="owner">
                    <AdminMenuPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/categories"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <CategoriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/inventory"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <InventoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/suppliers"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <SuppliersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/expenses"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <ExpensesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/reservations"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <RoleModuleFrame role="owner">
                    <AdminReservationsPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/customers"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <CustomersManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/staff"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <RoleModuleFrame role="owner">
                    <AdminStaffPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/reports"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <RoleModuleFrame role="owner">
                    <AdminReportsPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/audit"
              element={
                <ProtectedRoute allowedRoles={['owner']}>
                  <RoleModuleFrame role="owner">
                    <AdminVoidAuditPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner/settings"
              element={
                <ProtectedRoute allowedRoles={['owner']} requiredPermission="settings:business_security">
                  <RoleModuleFrame role="owner">
                    <AdminSettingsPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />

            {/* GENERAL MANAGER ROUTES */}
            <Route
              path="/manager/dashboard"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <ManagerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/orders"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <RoleModuleFrame role="manager">
                    <AdminOrdersPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/menu"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <RoleModuleFrame role="manager">
                    <AdminMenuPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/inventory"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <InventoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/suppliers"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <SuppliersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/reservations"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <RoleModuleFrame role="manager">
                    <AdminReservationsPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/staff"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <RoleModuleFrame role="manager">
                    <AdminStaffPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/attendance"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <AttendancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/reports"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <RoleModuleFrame role="manager">
                    <AdminReportsPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/customers"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <CustomersManagementPage />
                </ProtectedRoute>
              }
            />

            {/* CASHIER ROUTES */}
            <Route
              path="/cashier/dashboard"
              element={
                <ProtectedRoute allowedRoles={['cashier']}>
                  <CashierDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cashier/pos"
              element={
                <ProtectedRoute allowedRoles={['cashier']}>
                  <CashierPosPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cashier/transactions"
              element={
                <ProtectedRoute allowedRoles={['cashier']}>
                  <CashierTransactionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cashier/orders"
              element={
                <ProtectedRoute allowedRoles={['cashier']}>
                  <RoleModuleFrame role="cashier">
                    <AdminOrdersPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/cashier/reservations"
              element={
                <ProtectedRoute allowedRoles={['cashier']}>
                  <RoleModuleFrame role="cashier">
                    <AdminReservationsPage />
                  </RoleModuleFrame>
                </ProtectedRoute>
              }
            />
            <Route
              path="/cashier/shift"
              element={
                <ProtectedRoute allowedRoles={['cashier']}>
                  <CashierShiftPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/cashier/profile"
              element={
                <ProtectedRoute allowedRoles={['cashier']}>
                  <StaffProfilePage />
                </ProtectedRoute>
              }
            />

            {/* BARISTA KDS ROUTES */}
            <Route
              path="/barista/dashboard"
              element={
                <ProtectedRoute allowedRoles={['barista']}>
                  <BaristaDashboardPage viewMode="overview" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/barista/queue"
              element={
                <ProtectedRoute allowedRoles={['barista']}>
                  <BaristaDashboardPage viewMode="queue" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/barista/preparing"
              element={
                <ProtectedRoute allowedRoles={['barista']}>
                  <BaristaDashboardPage viewMode="preparing" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/barista/ready"
              element={
                <ProtectedRoute allowedRoles={['barista']}>
                  <BaristaDashboardPage viewMode="ready" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/barista/history"
              element={
                <ProtectedRoute allowedRoles={['barista']}>
                  <BaristaDashboardPage viewMode="history" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/barista/profile"
              element={
                <ProtectedRoute allowedRoles={['barista']}>
                  <StaffProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Legacy Admin Back-Office Routes (Strictly Role & Permission Protected) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['owner', 'manager']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="pesanan" element={<AdminOrdersPage />} />
              <Route path="menu" element={<AdminMenuPage />} />
              <Route path="reservasi" element={<AdminReservationsPage />} />
              <Route path="laporan" element={<AdminReportsPage />} />
              <Route path="staf" element={<AdminStaffPage />} />
              <Route path="audit-void" element={<AdminVoidAuditPage />} />
              <Route
                path="pengaturan"
                element={
                  <ProtectedRoute allowedRoles={['owner']} requiredPermission="settings:business_security">
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CafeProvider>
    </AuthProvider>
  );
};

export default App;
