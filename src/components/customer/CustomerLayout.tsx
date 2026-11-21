import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { CustomerHeader } from './CustomerHeader';
import { CustomerBottomNav } from './CustomerBottomNav';
import { CustomerFooter } from './CustomerFooter';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { ToastContainer } from '../common/ToastContainer';

export const CustomerLayout: React.FC = () => {
  const [serviceType, setServiceType] = useState<'dine-in' | 'takeaway'>('dine-in');

  const toggleServiceType = () => {
    setServiceType((prev) => (prev === 'dine-in' ? 'takeaway' : 'dine-in'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <CustomerHeader
        serviceType={serviceType}
        onToggleServiceType={toggleServiceType}
      />
      
      <main className="flex-1 w-full pt-20 pb-20 md:pb-8 flex flex-col">
        <Outlet context={{ serviceType, setServiceType }} />
      </main>

      <CustomerFooter />
      <CustomerBottomNav />
      <RoleSwitcher />
      <ToastContainer />
    </div>
  );
};
