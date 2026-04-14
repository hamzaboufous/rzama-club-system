import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  MessageSquare, 
  GraduationCap, 
  Settings, 
  LogOut,
  Trophy,
  UserCheck
} from 'lucide-react';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/players', icon: Users, label: 'Players' },
    { path: '/admin/matches', icon: Trophy, label: 'Matches' },
    { path: '/admin/users', icon: UserCheck, label: 'Users' },
    { path: '/admin/messages', icon: MessageSquare, label: 'Messages' },
    { path: '/admin/academy', icon: GraduationCap, label: 'Academy' },
    { path: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="h-full bg-blue-900 text-white flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-blue-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">R</span>
          </div>
          {sidebarOpen && (
            <div>
              <h1 className="text-xl font-bold">RZAMA</h1>
              <p className="text-xs text-blue-300">ADMIN</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive(item.path)
                      ? 'bg-orange-500 text-white shadow-lg'
                      : 'hover:bg-blue-800 text-blue-100'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <span className="font-medium">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-blue-800">
        <button
          className="flex items-center space-x-3 px-4 py-3 rounded-lg w-full hover:bg-red-600 transition-all duration-200 text-red-100"
          onClick={() => {
            logout();
            window.location.href = '/';
          }}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
