// src/App.jsx
// Replace seluruh isi file dengan code ini

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProjectListPage from './pages/ProjectListPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ImportOpenAPIPage from './pages/ImportOpenAPIPage';
import DocumentationViewerPage from './pages/DocumentationViewerPage';
import EditProjectPage from './pages/EditProjectPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout title="Dashboard" showSearch={true}>
                  <DashboardPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/projects"
            element={
              <ProtectedRoute>
                <MainLayout title="Projects" showSearch={true}>
                  <ProjectListPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/project/:id"
            element={
              <ProtectedRoute>
                <MainLayout title="Project Details" showSearch={false}>
                  <ProjectDetailPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/project/:id/edit"
            element={
              <ProtectedRoute>
                <MainLayout title="Edit Project" showSearch={false}>
                  <EditProjectPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/import"
            element={
              <ProtectedRoute>
                <MainLayout title="Import OpenAPI" showSearch={false}>
                  <ImportOpenAPIPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/docs/:id"
            element={
              <ProtectedRoute>
                <DocumentationViewerPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;