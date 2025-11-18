import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { DashboardStats } from '../../types';
import { getErrorMessage } from '../../utils/validation';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      const data = await adminService.getDashboard();
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  if (!stats) return null;

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#fff">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Total Users</h3>
            <p className="stat-number">{stats.totalUsers}</p>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#fff">
              <path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Total Stores</h3>
            <p className="stat-number">{stats.totalStores}</p>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#fff">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Total Ratings</h3>
            <p className="stat-number">{stats.totalRatings}</p>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#10B981">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>System Admins</h3>
            <p className="stat-number">{stats.systemAdmins}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#4B5563">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Normal Users</h3>
            <p className="stat-number">{stats.normalUsers}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#6B7280">
              <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>Store Owners</h3>
            <p className="stat-number">{stats.storeOwners}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
