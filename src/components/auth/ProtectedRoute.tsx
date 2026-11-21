import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // Redirect unauthorized role to their authorized primary dashboard
    let fallbackPath = '/';
    if (currentUser.role === 'customer') fallbackPath = '/customer/dashboard';
    else if (currentUser.role === 'cashier') fallbackPath = '/cashier/pos';
    else if (currentUser.role === 'barista') fallbackPath = '/barista/orders';
    else if (currentUser.role === 'manager') fallbackPath = '/manager/dashboard';
    else if (currentUser.role === 'owner') fallbackPath = '/owner/dashboard';

    return <Navigate to={fallbackPath} replace />;
  }

  return <>{children}</>;
};
