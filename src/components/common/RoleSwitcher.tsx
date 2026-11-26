import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getDefaultDashboardPath } from '../../utils/rbac';

/**
 * Non-privileged session status pill.
 * Role switching requires explicit authentication via /login to prevent client-side privilege escalation.
 */
export const RoleSwitcher: React.FC = () => {
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="fixed bottom-20 right-5 z-[9990]">
      <button
        onClick={() => navigate(isAuthenticated && currentUser ? getDefaultDashboardPath(currentUser.role) : '/login')}
        className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-primary text-on-primary shadow-[0_4px_16px_rgba(65,35,17,0.25)] hover:bg-primary-container transition-all text-label-sm font-semibold border border-primary-fixed/30"
        title="Status Sesi Autentikasi"
      >
        <span className="material-symbols-outlined text-[18px]">verified_user</span>
        <span className="capitalize text-[11px] font-bold">
          {isAuthenticated && currentUser ? currentUser.role : 'Guest'}
        </span>
      </button>
    </div>
  );
};
