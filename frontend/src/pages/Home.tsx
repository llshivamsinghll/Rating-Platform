import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../types';
import './Home.css';

const Home: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      // Redirect based on role
      if (user.role === UserRole.SYSTEM_ADMIN) {
        navigate('/admin/dashboard');
      } else if (user.role === UserRole.NORMAL_USER) {
        navigate('/stores');
      } else if (user.role === UserRole.STORE_OWNER) {
        navigate('/my-store');
      }
    }
  }, [user, navigate]);

  return (
    <div className="home-container">
      <div className="home-content">
        <h1>Welcome to Ratings Platform</h1>
        <p className="home-subtitle">
          A comprehensive platform for managing store ratings with role-based access control
        </p>

        <div className="features-grid">
          <div className="feature-card">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ margin: '0 auto 12px', display: 'block' }}>
              <path d="M12 1L3 5V11C3 16.55 6.84 21.74 12 23C17.16 21.74 21 16.55 21 11V5L12 1Z" fill="#10B981" stroke="#374151" strokeWidth="1.5"/>
            </svg>
            <h3>System Admin</h3>
            <p>Manage users, stores, and view dashboard analytics</p>
          </div>
          <div className="feature-card">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ margin: '0 auto 12px', display: 'block' }}>
              <circle cx="12" cy="7" r="4" fill="#4B5563" stroke="#374151" strokeWidth="1.5"/>
              <path d="M3 21C3 17.134 7.134 14 12 14C16.866 14 21 17.134 21 21" stroke="#4B5563" strokeWidth="1.5" fill="none"/>
            </svg>
            <h3>Normal User</h3>
            <p>Browse stores, submit and manage your ratings</p>
          </div>
          <div className="feature-card">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ margin: '0 auto 12px', display: 'block' }}>
              <rect x="3" y="10" width="18" height="11" rx="1" fill="#34D399" stroke="#374151" strokeWidth="1.5"/>
              <path d="M6 10V7C6 4.79 7.79 3 10 3H14C16.21 3 18 4.79 18 7V10" stroke="#374151" strokeWidth="1.5" fill="none"/>
            </svg>
            <h3>Store Owner</h3>
            <p>View ratings for your store and customer feedback</p>
          </div>
        </div>

        <div className="home-actions">
          <button className="btn btn-primary" onClick={() => navigate('/register')}>
            Get Started
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/login')}>
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;
