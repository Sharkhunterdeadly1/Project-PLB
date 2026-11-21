import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { ToastContainer } from '../common/ToastContainer';

export const AdminLayout: React.FC = () => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col antialiased">
      <AdminSidebar
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <AdminHeader
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
      />

      <main className="relative pt-16 w-full lg:pl-72 min-h-screen bg-background flex flex-col flex-1">
        <div className="p-4 sm:p-6 lg:p-8 flex-1 flex flex-col w-full max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>

      <RoleSwitcher />
      <ToastContainer />
    </div>
  );
};
