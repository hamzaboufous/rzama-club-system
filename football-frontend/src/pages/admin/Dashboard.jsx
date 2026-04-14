import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../../api/axios';
import messageService from '../../services/messageService';
import playerService from '../../services/playerService';
import matchService from '../../services/matchService';
import academyService from '../../services/academyService';
import userService from '../../services/userService';

const authHeader = () => ({ Authorization: 'Bearer ' + localStorage.getItem('token') });

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPlayers: 0,
    totalMatches: 0,
    totalAcademyRegistrations: 0,
    totalMessages: 0,
    unreadMessages: 0
  });
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [recentMessages, setRecentMessages] = useState([]);
  const [matchResults, setMatchResults] = useState({ wins: 0, draws: 0, losses: 0 });
  const [academyStats, setAcademyStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [playersRes, matchesRes, academyRes, messagesRes] = await Promise.all([
        playerService.getAll(),
        matchService.getAll(),
        academyService.allRegistrations(),
        messageService.getAll()
      ]);

      const players = playersRes.data || [];
      const matches = matchesRes.data || [];
      const registrations = academyRes.data || [];
      const messages = messagesRes.data || [];

      // Calculate stats
      const upcoming = matches.filter(m => m.status === 'A venir').slice(0, 4);
      const finished = matches.filter(m => m.status === 'Terminé');
      const wins = finished.filter(m => m.score_home > m.score_away).length;
      const draws = finished.filter(m => m.score_home === m.score_away).length;
      const losses = finished.filter(m => m.score_home < m.score_away).length;
      
      // Academy stats by month (last 6 months)
      const monthlyStats = getMonthlyAcademyStats(registrations);

      setStats({
        totalPlayers: players.length,
        totalMatches: matches.length,
        totalAcademyRegistrations: registrations.length,
        totalMessages: messages.length,
        unreadMessages: messages.filter(m => m.status === 'unread').length
      });

      setUpcomingMatches(upcoming);
      setRecentMessages(messages.slice(0, 4));
      setMatchResults({ wins, draws, losses });
      setAcademyStats(monthlyStats);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMonthlyAcademyStats = (registrations) => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = month.toLocaleDateString('fr-FR', { month: 'short' });
      const count = registrations.filter(reg => {
        const regDate = new Date(reg.created_at);
        return regDate.getMonth() === month.getMonth() && regDate.getFullYear() === month.getFullYear();
      }).length;
      months.push({ month: monthName, count });
    }
    
    return months;
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const past = new Date(date);
    const diff = now - past;
    
    if (diff < 60000) return 'à l\'instant';
    if (diff < 3600000) return `il y a ${Math.floor(diff/60000)} min`;
    if (diff < 86400000) return `il y a ${Math.floor(diff/3600000)}h`;
    return `il y a ${Math.floor(diff/86400000)}j`;
  };

  const formatMatchDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const statCards = [
    {
      title: 'Total Players',
      value: stats.totalPlayers,
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-3H7a3 3 0 00-5.356 3v2H5a2 2 0 01-2 2v4a2 2 0 002 2h2a2 2 0 002-2V6a2 2 0 00-2-2H7a2 2 0 00-2 2v4z" />
        </svg>
      ),
      color: 'text-blue-600'
    },
    {
      title: 'Total Matches',
      value: stats.totalMatches,
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v11a2 2 0 002 2z" />
        </svg>
      ),
      color: 'text-green-600'
    },
    {
      title: 'Inscriptions Académie',
      value: stats.totalAcademyRegistrations,
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-red-600'
    },
    {
      title: 'Messages',
      value: stats.totalMessages,
      badge: stats.unreadMessages > 0 ? stats.unreadMessages : null,
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      color: 'text-purple-600',
      urgent: stats.unreadMessages > 0
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, index) => (
            <div 
              key={index} 
              className={`bg-white rounded-lg shadow-sm p-6 border-l-4 ${
                card.urgent ? 'border-red-500' : 'border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">{card.title}</p>
                  <div className="flex items-center mt-2">
                    <p className={`text-3xl font-bold ${card.color}`}>
                      {card.value}
                    </p>
                    {card.badge && (
                      <span className="ml-2 px-2 py-1 bg-red-600 text-white text-xs rounded-full">
                        {card.badge} non lu{card.badge > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
                <div className={`p-3 rounded-full ${card.urgent ? 'bg-red-50' : 'bg-gray-100'}`}>
                  <div className={card.color}>
                    {card.icon}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Stats and Upcoming Matches */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Upcoming Matches */}
            <div className="bg-dark-card rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-6">Matchs à venir</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-gray-400 text-sm">
                      <th className="pb-3">Adversaire</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Heure</th>
                      <th className="pb-3">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingMatches.length > 0 ? (
                      upcomingMatches.map((match, index) => (
                        <tr key={match.id} className="border-t border-gray-800">
                          <td className="py-3 text-white">{match.away_team || match.opponent}</td>
                          <td className="py-3 text-gray-300">
                            {new Date(match.date).toLocaleDateString('fr-FR', { 
                              day: 'numeric', 
                              month: 'short' 
                            })}
                          </td>
                          <td className="py-3 text-gray-300">
                            {new Date(match.date).toLocaleTimeString('fr-FR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-1 bg-blue-500 bg-opacity-20 text-blue-400 text-xs rounded-full">
                              A venir
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="py-6 text-center text-gray-400">
                          Aucun match à venir
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column - Messages and Charts */}
          <div className="space-y-8">
            
            {/* Recent Messages */}
            <div className="bg-dark-card rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-6">Messages récents</h2>
              <div className="space-y-4">
                {recentMessages.length > 0 ? (
                  recentMessages.map((message) => (
                    <div key={message.id} className="flex items-start space-x-3 p-3 hover:bg-gray-800 rounded-lg transition-colors cursor-pointer">
                      <div className="relative">
                        <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {message.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        {message.status === 'unread' && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{message.name}</p>
                        <p className="text-gray-400 text-sm truncate">{message.subject}</p>
                        <p className="text-gray-500 text-xs mt-1">{formatTimeAgo(message.created_at)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 text-center py-6">Aucun message</p>
                )}
              </div>
            </div>

            {/* Match Results Chart */}
            <div className="bg-dark-card rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-6">Résultats des matchs</h2>
              <div className="flex justify-center items-center h-48">
                <div className="relative w-32 h-32">
                  <div className="absolute inset-0 rounded-full border-8 border-gray-700"></div>
                  <div 
                    className="absolute inset-0 rounded-full border-8 border-green-500"
                    style={{
                      clipPath: `polygon(50% 50%, 50% 0%, ${50 + (matchResults.wins / (matchResults.wins + matchResults.draws + matchResults.losses) * 100)}% 0%)`
                    }}
                  ></div>
                  <div 
                    className="absolute inset-0 rounded-full border-8 border-yellow-500"
                    style={{
                      clipPath: `polygon(50% 50%, ${50 + (matchResults.wins / (matchResults.wins + matchResults.draws + matchResults.losses) * 100)}% 0%, ${50 + ((matchResults.wins + matchResults.draws) / (matchResults.wins + matchResults.draws + matchResults.losses) * 100)}% 0%)`
                    }}
                  ></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-white text-2xl font-bold">
                        {matchResults.wins + matchResults.draws + matchResults.losses}
                      </p>
                      <p className="text-gray-400 text-xs">Matchs</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-around mt-6">
                <div className="text-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-1"></div>
                  <p className="text-green-400 text-sm font-semibold">{matchResults.wins}</p>
                  <p className="text-gray-400 text-xs">Victoires</p>
                </div>
                <div className="text-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full mx-auto mb-1"></div>
                  <p className="text-yellow-400 text-sm font-semibold">{matchResults.draws}</p>
                  <p className="text-gray-400 text-xs">Nuls</p>
                </div>
                <div className="text-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mx-auto mb-1"></div>
                  <p className="text-red-400 text-sm font-semibold">{matchResults.losses}</p>
                  <p className="text-gray-400 text-xs">Défaites</p>
                </div>
              </div>
            </div>

            {/* Activity Overview Chart */}
            <div className="bg-dark-card rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-6">Inscriptions Académie</h2>
              <div className="h-48">
                <div className="flex items-end justify-between h-full px-2">
                  {academyStats.map((stat, index) => (
                    <div key={index} className="flex flex-col items-center flex-1">
                      <div className="w-full max-w-8 bg-primary rounded-t transition-all duration-300" style={{ height: `${Math.max((stat.count / Math.max(...academyStats.map(s => s.count))) * 100, 5)}%` }}></div>
                      <p className="text-gray-400 text-xs mt-2">{stat.month}</p>
                      <p className="text-white text-xs font-semibold">{stat.count}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
