import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../ui/Button';

export const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div className="p-8 max-w-lg mx-auto mt-12 bg-white dark:bg-navy-900 border border-red-200 dark:border-red-900/50 rounded-xl shadow-sm text-center">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 mx-auto flex items-center justify-center mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
          Administrator Privileges Required
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          The requested section is restricted to company administrators. Your current account role is{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">{user?.role}</span>.
        </p>
        <Button variant="outline" onClick={() => window.history.back()}>
          Return to Previous Page
        </Button>
      </div>
    );
  }

  return children;
};
