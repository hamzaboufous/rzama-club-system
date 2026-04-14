import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Users, MessageSquare, GraduationCap, Trophy } from 'lucide-react';
import axios from '../../api/axios';

const authHeader = () => ({ Authorization: 'Bearer ' + localStorage.getItem('token') });

const formatTimeAgo = (date) => {
  const diff = new Date() - new Date(date);
  if (diff < 60000)    return "à l'instant";
  if (diff < 3600000)  return `il y a ${Math.floor(diff / 60000)} min`;
  if (diff < 86400000) return `il y a ${Math.floor(diff / 3600000)}h`;
  return `il y a ${Math.floor(diff / 86400000)}j`;
};

const AdminDashboard = () => {
  const [loading, setLoading]               = useState(true);
  const [totalPlayers, setTotalPlayers]     = useState(0);
  const [totalMatches, setTotalMatches]     = useState(0);
  const [totalAcademy, setTotalAcademy]     = useState(0);
  const [totalMessages, setTotalMessages]   = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [recentMessages, setRecentMessages]   = useState([]);
  const [pieChartData, setPieChartData]       = useState([
    { name: 'Win',  value: 0, color: '#F97316' },
    { name: 'Draw', value: 0, color: '#3B82F6' },
    { name: 'Loss', value: 0, color: '#EF4444' },
  ]);
  const [academyChartData, setAcademyChartData] = useState([]);
  const [academyPeriod, setAcademyPeriod] = useState('6m');
  const [allRegistrations, setAllRegistrations] = useState([]);
  const [activeTab, setActiveTab] = useState('academy');
  const [standingsData, setStandingsData] = useState([]);
  const chartInstanceRef = React.useRef(null);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const h = { headers: authHeader() };
      const [playersRes, matchesRes, academyRes, messagesRes, standingsRes] = await Promise.all([
        axios.get('/players', h),
        axios.get('/admin/matches', h),
        axios.get('/admin/academy/registrations', h),
        axios.get('/admin/messages', h),
        axios.get('/standings'),
      ]);
      const players       = playersRes.data?.data   || playersRes.data   || [];
      const matches       = matchesRes.data?.data    || matchesRes.data   || [];
      const registrations = academyRes.data?.data    || academyRes.data   || [];
      const messages      = messagesRes.data?.data   || messagesRes.data  || [];
      const standings     = standingsRes.data?.data  || standingsRes.data || [];

      setTotalPlayers(players.length);
      setTotalMatches(matches.length);
      setTotalAcademy(registrations.length);
      setTotalMessages(messages.length);
      setUnreadMessages(messages.filter(m => m.status === 'unread').length);
      setStandingsData(standings);
      setAllRegistrations(registrations);

      const upcoming = matches
        .filter(m => m.status === 'A venir' || m.status === 'À venir')
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 4);
      setUpcomingMatches(upcoming);
      setRecentMessages(messages.slice(0, 4));

      const finished = matches.filter(m => m.status === 'Terminé' || m.status === 'Termine');
      const wins   = finished.filter(m => Number(m.score_home) > Number(m.score_away)).length;
      const draws  = finished.filter(m => Number(m.score_home) === Number(m.score_away)).length;
      const losses = finished.filter(m => Number(m.score_home) < Number(m.score_away)).length;
      const total  = wins + draws + losses || 1;
      setPieChartData([
        { name: 'Win',  value: Math.round(wins   / total * 100), color: '#F97316' },
        { name: 'Draw', value: Math.round(draws  / total * 100), color: '#3B82F6' },
        { name: 'Loss', value: Math.round(losses / total * 100), color: '#EF4444' },
      ]);

      const now = new Date();
      const monthly = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const label = d.toLocaleDateString('fr-FR', { month: 'short' });
        const count = registrations.filter(r => {
          const rd = new Date(r.created_at);
          return rd.getMonth() === d.getMonth() && rd.getFullYear() === d.getFullYear();
        }).length;
        monthly.push({ month: label, inscriptions: count });
      }
      setAcademyChartData(monthly);
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getAcademyDataByPeriod = (registrations, period) => {
    const now = new Date();
    if (period === '7j') {
      return Array.from({length: 7}, (_, i) => {
        const d = new Date(now); d.setDate(d.getDate() - (6 - i));
        const label = d.toLocaleDateString('fr-FR', { weekday: 'short' });
        const count = registrations.filter(r => new Date(r.created_at).toDateString() === d.toDateString()).length;
        return { label, count };
      });
    }
    if (period === '30j') {
      return Array.from({length: 30}, (_, i) => {
        const d = new Date(now); d.setDate(d.getDate() - (29 - i));
        const label = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
        const count = registrations.filter(r => new Date(r.created_at).toDateString() === d.toDateString()).length;
        return { label, count };
      });
    }
    const monthCount = period === '3m' ? 3 : period === '1an' ? 12 : 6;
    return Array.from({length: monthCount}, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1 - i), 1);
      const label = d.toLocaleDateString('fr-FR', { month: 'short' });
      const count = registrations.filter(r => {
        const rd = new Date(r.created_at);
        return rd.getMonth() === d.getMonth() && rd.getFullYear() === d.getFullYear();
      }).length;
      return { label, count };
    });
  };

  const drawAcademyChart = (data) => {
    const canvas = document.getElementById('academy-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 200);
    grad.addColorStop(0, 'rgba(22,163,74,0.35)');
    grad.addColorStop(1, 'rgba(22,163,74,0)');
    if (chartInstanceRef.current) chartInstanceRef.current.destroy();
    chartInstanceRef.current = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map(d => d.label),
        datasets: [{
          data: data.map(d => d.count),
          borderColor: '#16a34a', borderWidth: 2.5,
          backgroundColor: grad, fill: true, tension: 0.45,
          pointBackgroundColor: '#fff', pointBorderColor: '#16a34a',
          pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 6,
          pointHoverBackgroundColor: '#16a34a',
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: { duration: 600, easing: 'easeInOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111827', titleColor: '#fff', bodyColor: '#d1fae5',
            padding: 10, cornerRadius: 8,
            callbacks: { label: ctx => ` ${ctx.parsed.y} inscription${ctx.parsed.y > 1 ? 's' : ''}` }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#9ca3af', font: { size: 11 }, maxTicksLimit: 8 }, border: { display: false } },
          y: { beginAtZero: true, grid: { color: '#f3f4f6' }, ticks: { color: '#9ca3af', font: { size: 11 }, stepSize: 1 }, border: { display: false } }
        }
      }
    });
  };

  useEffect(() => {
    if (!allRegistrations.length && academyChartData.length === 0) return;
    const data = allRegistrations.length > 0
      ? getAcademyDataByPeriod(allRegistrations, academyPeriod)
      : academyChartData.map(d => ({ label: d.month, count: d.inscriptions }));
    drawAcademyChart(data);
  }, [academyPeriod, allRegistrations, academyChartData]);

  useEffect(() => {
    if (!window.Chart) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js';
      script.onload = () => {
        if (allRegistrations.length > 0 || academyChartData.length > 0) {
          const data = getAcademyDataByPeriod(allRegistrations, academyPeriod);
          drawAcademyChart(data);
        }
      };
      document.head.appendChild(script);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Players',        value: totalPlayers,  icon: Users,         bgColor: 'bg-blue-100',   iconColor: 'text-blue-500'   },
    { title: 'Total Matches',         value: totalMatches,  icon: Trophy,        bgColor: 'bg-orange-100', iconColor: 'text-orange-500' },
    { title: 'Inscriptions Académie', value: totalAcademy,  icon: GraduationCap, bgColor: 'bg-green-100',  iconColor: 'text-green-500'  },
    { title: 'Messages',              value: totalMessages, icon: MessageSquare, bgColor: 'bg-purple-100', iconColor: 'text-purple-500', badge: unreadMessages },
  ];

  const winValue = pieChartData.find(d => d.name === 'Win')?.value || 0;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your club today.</p>
        </div>
        <Link to="/" style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'8px 18px', border:'1px solid #d1d5db', color:'#374151', fontSize:12, fontWeight:700, letterSpacing:'1px', textDecoration:'none', borderRadius:4 }}>
          ← BACK TO SITE
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-800">{card.value}</p>
                  {card.badge > 0 && (
                    <span className="inline-block mt-2 px-2 py-0.5 bg-red-100 text-red-600 text-xs font-semibold rounded-full">
                      {card.badge} non lus
                    </span>
                  )}
                </div>
                <div className={`${card.bgColor} p-3 rounded-lg relative`}>
                  <Icon className={`w-6 h-6 ${card.iconColor}`} />
                  {card.badge > 0 && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold" style={{ fontSize: 9 }}>{card.badge}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts with Tabs */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex space-x-6 border-b border-gray-200 mb-6">
          <button onClick={() => setActiveTab('academy')}
            className={`pb-3 px-1 font-medium text-sm transition-colors ${activeTab === 'academy' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}>
            Inscriptions Académie
          </button>
          <button onClick={() => setActiveTab('standings')}
            className={`pb-3 px-1 font-medium text-sm transition-colors ${activeTab === 'standings' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}>
            League Standings
          </button>
        </div>

        {activeTab === 'academy' && (
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
              <p style={{ margin:'4px 0 0', fontSize:28, fontWeight:700, color:'#111827' }}>
                {(allRegistrations.length > 0 ? getAcademyDataByPeriod(allRegistrations, academyPeriod) : academyChartData.map(d=>({count:d.inscriptions}))).reduce((s,d)=>s+d.count,0)} inscriptions
              </p>
              <div style={{ display:'flex', gap:6 }}>
                {['7j','30j','3m','6m','1an'].map(p => (
                  <button key={p} onClick={() => setAcademyPeriod(p)} style={{
                    padding:'5px 12px', borderRadius:20, border:'none', fontSize:12, fontWeight:600, cursor:'pointer', transition:'all 0.2s',
                    background: academyPeriod === p ? '#16a34a' : '#f3f4f6',
                    color: academyPeriod === p ? '#fff' : '#6b7280',
                  }}>{p}</button>
                ))}
              </div>
            </div>
            <div style={{ position:'relative', width:'100%', height:220 }}>
              <canvas id="academy-canvas"></canvas>
            </div>
          </div>
        )}

        {activeTab === 'standings' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  {['Pos','Team','Played','Won','Drawn','Lost','GF','GA','GD','Points'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {standingsData.length > 0 ? standingsData.map(team => {
                  const isRzama = team.team?.toLowerCase().includes('rzama');
                  return (
                    <tr key={team.position} style={{ borderBottom:'1px solid #f3f4f6', borderLeft: isRzama ? '3px solid #e8003d' : '3px solid transparent', background: isRzama ? 'rgba(232,0,61,0.04)' : 'transparent' }}
                      onMouseEnter={e => e.currentTarget.style.background = isRzama ? 'rgba(232,0,61,0.08)' : '#f9fafb'}
                      onMouseLeave={e => e.currentTarget.style.background = isRzama ? 'rgba(232,0,61,0.04)' : 'transparent'}>
                      <td className="py-3 px-4 text-sm font-bold text-gray-800">{team.position}</td>
                      <td className="py-3 px-4 text-sm font-medium" style={{ color: isRzama ? '#e8003d' : '#374151', fontWeight: isRzama ? 700 : 500 }}>{team.team}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{team.played}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{team.wins}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{team.draws}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{team.losses}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{team.goals_for}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{team.goals_against}</td>
                      <td className="py-3 px-4 text-sm font-medium" style={{ color: team.goal_diff > 0 ? '#16a34a' : team.goal_diff < 0 ? '#ef4444' : '#6b7280' }}>
                        {team.goal_diff > 0 ? '+' : ''}{team.goal_diff}
                      </td>
                      <td className="py-3 px-4 text-sm font-bold" style={{ color: isRzama ? '#e8003d' : '#111827' }}>{team.points}</td>
                    </tr>
                  );
                }) : (
                  <tr><td colSpan="10" className="py-8 text-center text-gray-400 text-sm">Aucune donnée</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Two-Column: Upcoming Matches + Match Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Upcoming Matches */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Matches</h2>
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                {['Team','Date','Time','Status'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {upcomingMatches.length > 0 ? upcomingMatches.map(m => (
                <tr key={m.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 text-sm font-medium text-gray-800">{m.opponent || '—'}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{m.date ? new Date(m.date).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}) : '—'}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{m.time || '—'}</td>
                  <td className="py-3 px-4"><span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-600 font-semibold">Upcoming</span></td>
                </tr>
              )) : (
                <tr><td colSpan="4" className="py-8 text-center text-gray-400 text-sm">Aucun match à venir</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Match Results — new design */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Match Results</h2>
          <div style={{ display:'flex', alignItems:'center', gap:24 }}>

            {/* Donut */}
            <div style={{ position:'relative', width:180, height:180, flexShrink:0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value" strokeWidth={0}>
                    {pieChartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Center text */}
              <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', pointerEvents:'none' }}>
                <span style={{ fontSize:22, fontWeight:700, color:'#111827' }}>{winValue}%</span>
                <span style={{ fontSize:11, color:'#9ca3af', fontWeight:500 }}>Win rate</span>
              </div>
            </div>

            {/* Legend with progress bars */}
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:14 }}>
              {pieChartData.map((item, i) => (
                <div key={i}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ width:10, height:10, borderRadius:2, background:item.color }}/>
                      <span style={{ fontSize:13, fontWeight:600, color:'#374151' }}>{item.name}</span>
                    </div>
                    <span style={{ fontSize:13, fontWeight:700, color:item.color }}>{item.value}%</span>
                  </div>
                  <div style={{ height:7, borderRadius:4, background:'#f3f4f6', overflow:'hidden' }}>
                    <div style={{ height:'100%', borderRadius:4, background:item.color, width:`${item.value}%`, transition:'width 0.6s ease' }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Recent Messages */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Messages</h2>
        <div className="space-y-3">
          {recentMessages.length > 0 ? recentMessages.map(msg => (
            <div key={msg.id} className={`p-3 rounded-lg hover:bg-gray-50 transition-colors ${msg.status === 'unread' ? 'bg-blue-50' : ''}`}>
              <div className="flex items-center space-x-2">
                <p className="text-sm font-semibold text-gray-800">{msg.name}</p>
                {msg.status === 'unread' && <span className="w-2 h-2 bg-blue-500 rounded-full inline-block"/>}
              </div>
              <p className="text-sm text-gray-600 mt-1">{msg.subject}</p>
              <p className="text-xs text-gray-400 mt-1">{formatTimeAgo(msg.created_at)}</p>
            </div>
          )) : (
            <p className="text-center text-gray-400 text-sm py-8">Aucun message</p>
          )}
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;