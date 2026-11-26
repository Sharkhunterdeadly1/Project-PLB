import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-ui': ['lucide-react'],
          'pages-owner': [
            './src/pages/owner/OwnerDashboardPage',
          ],
          'pages-manager': [
            './src/pages/manager/ManagerDashboardPage',
          ],
          'pages-cashier': [
            './src/pages/cashier/CashierDashboardPage',
            './src/pages/cashier/CashierPosPage',
            './src/pages/cashier/CashierTransactionsPage',
            './src/pages/cashier/CashierShiftPage',
          ],
          'pages-barista': [
            './src/pages/barista/BaristaDashboardPage',
          ],
          'pages-admin': [
            './src/pages/admin/AdminDashboardPage',
            './src/pages/admin/AdminOrdersPage',
            './src/pages/admin/AdminMenuPage',
            './src/pages/admin/AdminStaffPage',
            './src/pages/admin/AdminReportsPage',
            './src/pages/admin/AdminVoidAuditPage',
          ],
          'pages-shared': [
            './src/pages/shared/AttendancePage',
            './src/pages/shared/CategoriesPage',
            './src/pages/shared/CustomersManagementPage',
            './src/pages/shared/ExpensesPage',
            './src/pages/shared/InventoryPage',
            './src/pages/shared/StaffProfilePage',
            './src/pages/shared/SuppliersPage',
          ],
        },
      },
    },
  },
});
