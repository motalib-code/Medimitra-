import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { Bell, User, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      {/* Left section */}
      <div className="md:hidden">
        <Menu size={24} className="text-gray-600" />
      </div>

      {/* Center section - title and greeting */}
      <div className="flex-1 mx-4">
        <p className="text-sm text-gray-600">Welcome back</p>
        <h2 className="text-lg font-semibold text-gray-900">{user?.firstName} {user?.lastName}</h2>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User profile button */}
        <Link to="/settings" className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition">
          <div className="w-8 h-8 bg-teal-200 rounded-full flex items-center justify-center">
            <User size={16} className="text-teal-700" />
          </div>
          <span className="hidden sm:inline text-sm font-medium text-gray-700">{user?.firstName}</span>
        </Link>
      </div>
    </div>
  );
}
