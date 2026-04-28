import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { logout } from '../../store/authSlice';
import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export const Layout: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout() as any);
    navigate('/');
  };

  if (!isAuthenticated) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header/Navbar */}
      <nav className="sticky top-0 z-50 bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">M</span>
              </div>
              <span className="hidden sm:inline font-bold text-lg text-gray-900">MediMitra</span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/dashboard" className="text-gray-700 hover:text-teal-600">
                Dashboard
              </Link>
              <Link to="/chat" className="text-gray-700 hover:text-teal-600">
                Chat
              </Link>
              <Link to="/medications" className="text-gray-700 hover:text-teal-600">
                Medications
              </Link>
              <Link to="/symptoms" className="text-gray-700 hover:text-teal-600">
                Symptoms
              </Link>
              <Link to="/mood" className="text-gray-700 hover:text-teal-600">
                Mood
              </Link>
              {user?.role === 'caregiver' && (
                <Link to="/caregiver" className="text-gray-700 hover:text-teal-600">
                  Care
                </Link>
              )}
            </div>

            {/* Right Menu */}
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/settings" className="text-gray-700 hover:text-teal-600">
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden pb-4 space-y-2">
              <Link to="/dashboard" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                Dashboard
              </Link>
              <Link to="/chat" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                Chat
              </Link>
              <Link to="/medications" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                Medications
              </Link>
              <Link to="/symptoms" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                Symptoms
              </Link>
              <Link to="/mood" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                Mood
              </Link>
              <Link to="/settings" className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded">
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
