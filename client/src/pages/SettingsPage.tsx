import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { logout } from '../store/authSlice';
import { Settings, LogOut, Download, Trash2, Lock, Bell, Eye } from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const [activeTab, setActiveTab] = useState('profile');
  const [notifications, setNotifications] = useState({
    pushEnabled: true,
    emailEnabled: true,
    reminderTime: 5,
  });
  const [accessibility, setAccessibility] = useState({
    fontSize: 16,
    highContrast: false,
    reduceAnimations: false,
  });

  const handleExportData = async () => {
    try {
      const res = await api.get('/user/export-data');
      if (res.data.success) {
        const dataStr = JSON.stringify(res.data.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `medimitra-data-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        toast.success('Data exported successfully');
      }
    } catch (error) {
      toast.error('Failed to export data');
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      return;
    }
    try {
      const res = await api.delete('/user/account');
      if (res.data.success) {
        dispatch(logout());
        toast.success('Account deletion initiated');
      }
    } catch (error) {
      toast.error('Failed to delete account');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">⚙️ Settings</h1>
        <p className="text-gray-600 mt-2">Manage your account, privacy, and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-md p-4 space-y-2">
            {[
              { id: 'profile', label: 'Profile', icon: '👤' },
              { id: 'notifications', label: 'Notifications', icon: '🔔' },
              { id: 'accessibility', label: 'Accessibility', icon: '👁️' },
              { id: 'privacy', label: 'Privacy & Data', icon: '🔒' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-4 py-2 rounded-lg font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-teal-100 text-teal-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {/* Profile Settings */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6">Profile Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input type="text" value={user?.firstName} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={user?.email} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                  <input type="number" value={user?.age} className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                </div>
                <div className="flex gap-2 pt-4">
                  <button className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">Save Changes</button>
                  <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                </div>
              </div>
              <hr className="my-6" />
              <div>
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Lock size={18} /> Change Password
                </h3>
                <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  Update Password
                </button>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6">Notification Preferences</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium">Push Notifications</h3>
                    <p className="text-sm text-gray-600">Medication reminders and updates</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.pushEnabled}
                    onChange={(e) => setNotifications({ ...notifications, pushEnabled: e.target.checked })}
                    className="w-5 h-5"
                  />
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium">Email Digest</h3>
                    <p className="text-sm text-gray-600">Daily health summary</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.emailEnabled}
                    onChange={(e) => setNotifications({ ...notifications, emailEnabled: e.target.checked })}
                    className="w-5 h-5"
                  />
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reminder Lead Time</label>
                  <select value={notifications.reminderTime} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                    <option value={5}>5 minutes before</option>
                    <option value={10}>10 minutes before</option>
                    <option value={15}>15 minutes before</option>
                  </select>
                </div>
                <button className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">Save Preferences</button>
              </div>
            </div>
          )}

          {/* Accessibility */}
          {activeTab === 'accessibility' && (
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6">Accessibility</h2>
              <div className="space-y-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Font Size</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="range"
                      min="14"
                      max="24"
                      value={accessibility.fontSize}
                      onChange={(e) => setAccessibility({ ...accessibility, fontSize: parseInt(e.target.value) })}
                      className="flex-1"
                    />
                    <span style={{ fontSize: `${accessibility.fontSize}px` }}>Sample Text</span>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium">High Contrast Mode</h3>
                    <p className="text-sm text-gray-600">Easier on the eyes</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={accessibility.highContrast}
                    onChange={(e) => setAccessibility({ ...accessibility, highContrast: e.target.checked })}
                    className="w-5 h-5"
                  />
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h3 className="font-medium">Reduce Animations</h3>
                    <p className="text-sm text-gray-600">Minimize motion effects</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={accessibility.reduceAnimations}
                    onChange={(e) => setAccessibility({ ...accessibility, reduceAnimations: e.target.checked })}
                    className="w-5 h-5"
                  />
                </div>
                <button className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">Save Settings</button>
              </div>
            </div>
          )}

          {/* Privacy & Data */}
          {activeTab === 'privacy' && (
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6">Privacy & Data</h2>
              <div className="space-y-4">
                <div className="border border-blue-200 bg-blue-50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-blue-800">
                    Your health data is protected under DPDPA 2023 and stored securely with encryption.
                  </p>
                </div>
                <button
                  onClick={handleExportData}
                  className="w-full flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 text-left"
                >
                  <Download size={18} className="text-teal-600" />
                  <div>
                    <p className="font-medium">Download My Data</p>
                    <p className="text-sm text-gray-600">Get a copy of all your health data in JSON format</p>
                  </div>
                </button>
                <button className="w-full flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 text-left">
                  <Settings size={18} className="text-blue-600" />
                  <div>
                    <p className="font-medium">Data Retention Policy</p>
                    <p className="text-sm text-gray-600">Learn how we store and manage your data</p>
                  </div>
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="w-full flex items-center gap-2 px-4 py-3 border border-red-300 rounded-lg hover:bg-red-50 text-left"
                >
                  <Trash2 size={18} className="text-red-600" />
                  <div>
                    <p className="font-medium text-red-600">Delete My Account</p>
                    <p className="text-sm text-gray-600">Permanently delete your account and data (30-day window)</p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Logout Button */}
      <div className="mt-8">
        <button
          onClick={() => {
            dispatch(logout());
            toast.success('Logged out successfully');
          }}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          <LogOut size={18} />
          Log Out
        </button>
      </div>
    </div>
  );
}
