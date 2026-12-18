import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { DashboardPage } from '../pages/DashboardPage';
import { ContentStudioPage } from '../pages/ContentStudioPage';
import { AIAssistantPage } from '../pages/AIAssistantPage';
import { TrendDiscoveryPage } from '../pages/TrendDiscoveryPage';
import { MyContentPage } from '../pages/MyContentPage';
import { AdminReviewPage } from '../pages/AdminReviewPage';
import { EmployeeManagementPage } from '../pages/EmployeeManagementPage';
import { AboutPage } from '../pages/AboutPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { VerifyEmailPage } from '../pages/VerifyEmailPage';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { AdminRoute } from '../components/common/AdminRoute';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/studio" element={<ContentStudioPage />} />
        <Route path="/ai-assistant" element={<AIAssistantPage />} />
        <Route path="/trends" element={<TrendDiscoveryPage />} />
        <Route path="/my-content" element={<MyContentPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/admin-review"
          element={
            <AdminRoute>
              <AdminReviewPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/employees"
          element={
            <AdminRoute>
              <EmployeeManagementPage />
            </AdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};
