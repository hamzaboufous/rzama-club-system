import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import playerService from '../../services/playerService';
import matchService from '../../services/matchService';
import academyService from '../../services/academyService';
import userService from '../../services/userService';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalPlayers: 0,
    totalMatches: 0,
    pendingRegistrations: 0,
    totalUsers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      const [playersRes, matchesRes, academyRes, usersRes] = await Promise.all([
        playerService.getAll(),
        matchService.getAll(),
        academyService.allRegistrations(),
        userService.getAll()
      ]);

      const players = playersRes.data || playersRes;
      const matches = matchesRes.data || matchesRes;
      const registrations = academyRes.data || academyRes;
      const users = usersRes.data || usersRes;

      setStats({
        totalPlayers: Array.isArray(players) ? players.length : 0,
        totalMatches: Array.isArray(matches) ? matches.length : 0,
        pendingRegistrations: Array.isArray(registrations) 
          ? registrations.filter(r => r.status === 'En attente').length 
          : 0,
        totalUsers: Array.isArray(users) ? users.length : 0
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Players',
      value: stats.totalPlayers,
      icon: '👥',
      color: 'from-blue-600 to-blue-700',
      link: '/admin/players'
    },
    {
      title: 'Total Matches',
      value: stats.totalMatches,
      icon: '⚽',
      color: 'from-green-600 to-green-700',
      link: '/admin/matches'
    },
    {
      title: 'Pending Registrations',
      value: stats.pendingRegistrations,
      icon: '🎓',
      color: 'from-yellow-600 to-yellow-700',
      link: '/admin/academy'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: '👤',
      color: 'from-purple-600 to-purple-700',
      link: '/admin/users'
    }
  ];

  const quickActions = [
    {
      title: 'Add New Player',
      description: 'Register a new player to the team',
      icon: '➕',
      link: '/admin/players',
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      title: 'Schedule Match',
      description: 'Create a new match fixture',
      icon: '📅',
      link: '/admin/matches',
      color: 'bg-green-600 hover:bg-green-700'
    },
    {
      title: 'Review Applications',
      description: 'Manage academy registrations',
      icon: '📋',
      link: '/admin/academy',
      color: 'bg-yellow-600 hover:bg-yellow-700'
    },
    {
      title: 'Manage Users',
      description: 'View and manage user accounts',
      icon: '👥',
      link: '/admin/users',
      color: 'bg-purple-600 hover:bg-purple-700'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-solid border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-300">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-gray-800 to-gray-900 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">RZ</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
                <p className="text-sm text-gray-400">RZAMA Football Club Management</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                to="/admin/dashboard" 
                className="text-gray-300 hover:text-white transition-colors"
                title="Main Dashboard"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3a1 1 0 001-1v-4a1 1 0 00-1-1H6a1 1 0 00-1 1v4a1 1 0 001 1h3a1 1 0 001-1z" />
                </svg>
              </Link>
              <button
                onClick={() => window.location.href = 'http://localhost:5174/'}
                className="text-gray-300 hover:text-white transition-colors"
                title="Go to Website"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V8a2 2 0 00-2-2h-2m4 0V9a2 2 0 00-2-2H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V8a2 2 0 00-2-2h-2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8 bg-gradient-to-r from-gray-800 to-gray-700 rounded-xl p-6 border border-gray-600">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Welcome back, Admin! 👋</h2>
              <p className="text-gray-300">Here's your complete overview of RZAMA Football Club operations</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-400 mb-1">System Status</div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-400 font-medium">All Systems Operational</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => (
            <Link
              key={index}
              to={card.link}
              className="group"
            >
              <div className={`bg-gradient-to-br ${card.color} rounded-xl p-6 transform transition-all duration-300 hover:scale-105 hover:shadow-xl border border-gray-700`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-4xl">{card.icon}</div>
                  <div className="text-4xl font-bold text-white">{card.value}</div>
                </div>
                <h3 className="text-lg font-semibold text-white group-hover:text-blue-200 transition-colors">{card.title}</h3>
                <p className="text-sm text-blue-100 mt-1">Click to manage →</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {quickActions.map((action, index) => (
            <Link
              key={index}
              to={action.link}
              className="group"
            >
              <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 transform transition-all duration-300 hover:scale-102 hover:shadow-xl hover:bg-gray-750">
                <div className="flex items-center space-x-4">
                  <div className="text-3xl">{action.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{action.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">{action.description}</p>
                  </div>
                  <div className={`text-2xl text-gray-500 group-hover:text-white transition-colors`}>→</div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center">
            <span className="mr-2">📊</span>
            Recent Activity
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg border border-gray-600">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-green-400 font-medium">System Online</span>
              </div>
              <span className="text-sm text-gray-400">Just now</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg border border-gray-600">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-blue-400 font-medium">Database Connected</span>
              </div>
              <span className="text-sm text-gray-400">1 min ago</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-700 rounded-lg border border-gray-600">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-purple-400 font-medium">Admin Panel Active</span>
              </div>
              <span className="text-sm text-gray-400">2 mins ago</span>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>© 2026 RZAMA Football Club Admin Panel</p>
          <p className="mt-1">Secure Management System v1.0</p>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
