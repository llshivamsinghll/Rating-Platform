import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { UserRole } from './types';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import CreateUser from './pages/admin/CreateUser';
import AdminStores from './pages/admin/AdminStores';
import CreateStore from './pages/admin/CreateStore';
import StoreList from './pages/user/StoreList';
import MyStore from './pages/owner/MyStore';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            
            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={[UserRole.SYSTEM_ADMIN]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={[UserRole.SYSTEM_ADMIN]}>
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users/create"
              element={
                <ProtectedRoute allowedRoles={[UserRole.SYSTEM_ADMIN]}>
                  <CreateUser />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/stores"
              element={
                <ProtectedRoute allowedRoles={[UserRole.SYSTEM_ADMIN]}>
                  <AdminStores />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/stores/create"
              element={
                <ProtectedRoute allowedRoles={[UserRole.SYSTEM_ADMIN]}>
                  <CreateStore />
                </ProtectedRoute>
              }
            />
            
            {/* Normal User Routes */}
            <Route
              path="/stores"
              element={
                <ProtectedRoute allowedRoles={[UserRole.NORMAL_USER]}>
                  <StoreList />
                </ProtectedRoute>
              }
            />
            
            {/* Store Owner Routes */}
            <Route
              path="/my-store"
              element={
                <ProtectedRoute allowedRoles={[UserRole.STORE_OWNER]}>
                  <MyStore />
                </ProtectedRoute>
              }
            />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </Router>
  );
}

export default App;
