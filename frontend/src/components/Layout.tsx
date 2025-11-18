import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand">
            Ratings Platform
          </Link>
          <div className="navbar-links">
            {user ? (
              <>
                <span className="navbar-user">
                  {user.name} ({user.role})
                </span>
                {user.role === UserRole.SYSTEM_ADMIN && (
                  <>
                    <Link to="/admin/dashboard" className="navbar-link">
                      Dashboard
                    </Link>
                    <Link to="/admin/users" className="navbar-link">
                      Users
                    </Link>
                    <Link to="/admin/stores" className="navbar-link">
                      Stores
                    </Link>
                  </>
                )}
                {user.role === UserRole.NORMAL_USER && (
                  <Link to="/stores" className="navbar-link">
                    Stores
                  </Link>
                )}
                {user.role === UserRole.STORE_OWNER && (
                  <Link to="/my-store" className="navbar-link">
                    My Store
                  </Link>
                )}
                <Link to="/profile" className="navbar-link">
                  Profile
                </Link>
                <button onClick={handleLogout} className="navbar-button">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="navbar-link">
                  Login
                </Link>
                <Link to="/register" className="navbar-link">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="main-content">{children}</main>
    </div>
  );
};

export default Layout;
