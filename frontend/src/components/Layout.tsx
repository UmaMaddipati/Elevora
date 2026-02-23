import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen animated-gradient-bg text-white">
      {/* Navbar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        className="sticky top-0 z-50 glass-panel border-b border-white/10 relative-z"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/dashboard" className="flex items-center px-2 py-2 text-xl font-bold text-white">
                🚀 Elevora
              </Link>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <Link
                  to="/dashboard"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive('/dashboard')
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-300 hover:border-gray-300 hover:text-white'
                    }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/upload"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive('/upload')
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-300 hover:border-gray-300 hover:text-white'
                    }`}
                >
                  Upload Resume
                </Link>
                <Link
                  to="/history"
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${isActive('/history')
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-gray-300 hover:border-gray-300 hover:text-white'
                    }`}
                >
                  History
                </Link>
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-gray-200 mr-4 font-medium">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="motion-safe:hover:scale-105 active:scale-95 transition-transform bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow-lg shadow-red-500/30"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8 relative-z"
      >
        {children}
      </motion.main>
    </div>
  );
};

