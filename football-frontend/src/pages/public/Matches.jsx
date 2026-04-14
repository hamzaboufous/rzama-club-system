import React, { useState, useEffect } from 'react';
import matchService from '../../services/matchService';

/* ── Live countdown hook ── */
const getTeamColor = (name) => {
  const colors = {
    'rzama': '#e8003d',
    'wydad': '#cc0000',
    'raja': '#006600',
    'far': '#003399',
    'fus': '#ff6600',
    'hassania': '#ff8800',
    'jawharat': '#ffcc00',
    'wadnoun': '#006699',
    'hassani': '#ff8800',
    'el hassania': '#ff6600',
  };
  const n = (name || '').toLowerCase();
  for (const [key, color] of Object.entries(colors)) {
    if (n.includes(key)) return color;
  }
  // Generate consistent color from team name
  let hash = 0;
  for (let i = 0; i < n.length; i++) hash = n.charCodeAt(i) + ((hash << 5) - hash);
  const h = Math.abs(hash) % 360;
  return `hsl(${h}, 65%, 35%)`;
};

const MatchTicker = ({ matches }) => {
  const upcoming = matches
    .filter(m => m.status === 'A venir' || m.status === 'Planifié')
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 10);

  if (!upcoming.length) return null;

  return (
    <div style={{ backgroundColor:'#1a1a1a', borderBottom:'1px solid #2a2a2a', overflowX:'auto', whiteSpace:'nowrap', padding:'0 16px' }}
      className="match-ticker">
      <div style={{ display:'inline-flex', gap:0 }}>
        {upcoming.map(m => {
          const homeColor = getTeamColor(m.home_team || 'RZAMA FC');
          const awayColor = getTeamColor(m.away_team || m.opponent);
          return (
            <div key={m.id} style={{ display:'inline-flex', alignItems:'center', gap:0, padding:'10px 20px', borderRight:'1px solid #2a2a2a', cursor:'pointer', transition:'background .15s' }}
              onMouseEnter={e=>e.currentTarget.style.backgroundColor='#222'}
              onMouseLeave={e=>e.currentTarget.style.backgroundColor='transparent'}>
              {/* Home team */}
              <div style={{ textAlign:'center', marginRight:12 }}>
                <div style={{ width:36, height:36, borderRadius:8, backgroundColor:homeColor, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 4px', fontSize:11, fontWeight:900, color:'#fff' }}>
                  {m.home_logo
                    ? <img src={m.home_logo} style={{ width:28, height:28, objectFit:'contain' }}/>
                    : (m.home_team || 'RFC').substring(0,3).toUpperCase()
                  }
                </div>
                <p style={{ color:'#aaa', fontSize:10, fontWeight:600, maxWidth:70, overflow:'hidden', textOverflow:'ellipsis' }}>
                  {m.home_team || 'RZAMA FC'}
                </p>
              </div>
              {/* Time */}
              <div style={{ textAlign:'center', padding:'0 10px' }}>
                <p style={{ color:'#fff', fontWeight:900, fontSize:15 }}>
                  {m.time || '—'}
                </p>
                <p style={{ color:'#666', fontSize:10 }}>
                  {new Date(m.date).toLocaleDateString('fr-FR', { day:'numeric', month:'short' })}
                </p>
              </div>
              {/* Away team */}
              <div style={{ textAlign:'center', marginLeft:12 }}>
                <div style={{ width:36, height:36, borderRadius:8, backgroundColor:awayColor, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 4px', fontSize:11, fontWeight:900, color:'#fff' }}>
                  {m.opponent_logo
                    ? <img src={m.opponent_logo} style={{ width:28, height:28, objectFit:'contain' }}/>
                    : (m.away_team || m.opponent || 'OPP').substring(0,3).toUpperCase()
                  }
                </div>
                <p style={{ color:'#aaa', fontSize:10, fontWeight:600, maxWidth:70, overflow:'hidden', textOverflow:'ellipsis' }}>
                  {m.away_team || m.opponent}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const useCountdown = (targetDate) => {
  const calc = () => {
    if (!targetDate) return { d:'--', h:'--', m:'--', s:'--', total:-1 };
    const target = targetDate instanceof Date ? targetDate : new Date(targetDate);
    if (isNaN(target.getTime())) return { d:'--', h:'--', m:'--', s:'--', total:-1 };
    const diff = target - new Date();
    if (diff <= 0) return { d:'00', h:'00', m:'00', s:'00', total:0 };
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return { d: String(d).padStart(2,'0'), h: String(h).padStart(2,'0'), m: String(m).padStart(2,'0'), s: String(s).padStart(2,'0'), total: diff };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    if (!targetDate) return;
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, [targetDate]);
  return time;
};

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [filteredMatches, setFilteredMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedDay, setSelectedDay] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    competition: '',
    date: '',
    location: ''
  });

  const tabs = ['upcoming', 'live', 'past'];
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  useEffect(() => { fetchMatches(); }, []);

  /* normalise — backend sends 'A venir' (no accent), UI says 'À venir' */
  const matchStatus = (m, tab) => {
    const s = m.status;
    if (tab === 'upcoming') return s === 'À venir' || s === 'A venir';
    if (tab === 'live')     return s === 'En cours';
    if (tab === 'past')     return s === 'Terminé'  || s === 'Termine';
    return true;
  };

  /* Day index map — same order as JS getDay() (0=Sun) */
  const DAY_MAP = { MON:1, TUE:2, WED:3, THU:4, FRI:5, SAT:6, SUN:0 };

  useEffect(() => {
    let filtered = activeTab === 'all'
      ? matches
      : matches.filter(m => matchStatus(m, activeTab));

    /* filter by day of week */
    if (selectedDay) {
      const targetDay = DAY_MAP[selectedDay];
      filtered = filtered.filter(m => {
        if (!m.date) return false;
        return new Date(m.date).getDay() === targetDay;
      });
    }

    /* filter by search term */
    if (searchTerm) {
      filtered = filtered.filter(m => {
        const search = searchTerm.toLowerCase();
        return (
          (m.opponent || '').toLowerCase().includes(search) ||
          (m.away_team || '').toLowerCase().includes(search) ||
          (m.home_team || '').toLowerCase().includes(search) ||
          (m.competition || '').toLowerCase().includes(search) ||
          (m.venue || m.location || '').toLowerCase().includes(search) ||
          (m.status || '').toLowerCase().includes(search)
        );
      });
    }

    /* filter by competition */
    if (filters.competition) {
      filtered = filtered.filter(m => 
        m.competition?.toLowerCase().includes(filters.competition.toLowerCase())
      );
    }

    /* filter by location */
    if (filters.location) {
      filtered = filtered.filter(m => {
        const location = (m.location || m.venue || '').toLowerCase();
        const filter = filters.location.toLowerCase();
        if (filter === 'home') {
          return location.includes('home') || location.includes('domicile') || !location;
        }
        if (filter === 'away') {
          return location.includes('away') || location.includes('exterieur');
        }
        return location.includes(filter);
      });
    }

    /* filter by date (month/year) */
    if (filters.date) {
      filtered = filtered.filter(m => {
        if (!m.date) return false;
        const matchDate = new Date(m.date);
        const filter = filters.date.toLowerCase();
        
        if (filter.includes('october') || filter.includes('2023')) {
          return matchDate.getMonth() === 9 && matchDate.getFullYear() === 2023;
        }
        if (filter.includes('november') || filter.includes('2023')) {
          return matchDate.getMonth() === 10 && matchDate.getFullYear() === 2023;
        }
        if (filter.includes('december') || filter.includes('2023')) {
          return matchDate.getMonth() === 11 && matchDate.getFullYear() === 2023;
        }
        return true;
      });
    }

    setFilteredMatches(filtered);
  }, [matches, activeTab, selectedDay, searchTerm, filters]);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const data = await matchService.getAll();
      setMatches(data.data || data);
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoading(false);
    }
  };

  /* ── Derive next upcoming match ── */
  const nextMatch = matches
    .filter(m => m.status === 'A venir' || m.status === 'À venir')
    .sort((a,b) => new Date(a.date) - new Date(b.date))[0] || null;

  /* combine date + time — safe parsing avoiding timezone shift */
  const countdownTarget = (() => {
    if (!nextMatch || !nextMatch.date) return null;
    const d = nextMatch.date.slice(0, 10); // 
    const t = (nextMatch.time || '20:00').slice(0, 5); // 
    // build as local time 
    const [year, month, day] = d.split('-').map(Number);
    const [hour, min]        = t.split(':').map(Number);
    return new Date(year, month - 1, day, hour, min, 0);
  })();

  const getMatchStatus = (match) => {
    const s = match.status;
    if (s === 'En cours')               return 'live';
    if (s === 'À venir' || s === 'A venir') return 'upcoming';
    if (s === 'Terminé' || s === 'Termine') return 'played';
    return 'upcoming';
  };

  const getActionButton = (match) => {
    const status = getMatchStatus(match);
    const base = { border: 'none', borderRadius: 5, fontWeight: 700, fontSize: 11, cursor: 'pointer', letterSpacing: '1.5px', fontFamily: 'Barlow, sans-serif', padding: '9px 20px', transition: 'all .2s' };
    switch (status) {
      case 'live':
        return (
          <button style={{ ...base, backgroundColor: '#e8003d', color: '#fff', display: 'flex', alignItems: 'center', gap: 7, boxShadow: '0 4px 14px rgba(232,0,61,0.4)' }}>
            <span style={{ width: 7, height: 7, backgroundColor: '#fff', borderRadius: '50%', animation: 'livePulse 1.2s infinite' }}/>
            WATCH LIVE
          </button>
        );
    
    }
  };

  /* ── Live countdown (hook must be at top level) ── */
  const countdown = useCountdown(countdownTarget);

  /* ── Format match date/time for hero display ── */
  const fmtHeroDate = (d, t) => {
    if (!d) return '';
    const dt = new Date(d);
    const day  = dt.toLocaleString('en-US', { weekday:'long' });
    return `${day}${t ? ', ' + t : ''}`;
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#060606', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        <div style={{ width: 40, height: 40, border: '3px solid #111', borderTop: '3px solid #e8003d', borderRadius: '50%', animation: 'spin 1s linear infinite' }}/>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#060606', paddingTop: 72, fontFamily: "'Barlow', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700;900&display=swap');
        @keyframes spin      { to   { transform: rotate(360deg) } }
        @keyframes livePulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(1.5)} }
        @keyframes fadeUp    { from { opacity:0; transform:translateY(18px) } to { opacity:1; transform:translateY(0) } }
        .mc-card { transition: transform .25s, border-color .25s, box-shadow .25s; }
        .mc-card:hover { transform: translateY(-4px) !important; border-color: rgba(232,0,61,0.3) !important; box-shadow: 0 14px 48px rgba(232,0,61,0.07) !important; }
        .mc-tab:hover  { color: #fff !important; border-color: #222 !important; }
        .mc-day:hover  { background: #1a1a1a !important; color: #fff !important; }
        .match-ticker::-webkit-scrollbar { display: none; }
        .match-ticker { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* ════ HERO — Dynamic next match ════ */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '72px 24px 60px', textAlign: 'center', background: 'linear-gradient(180deg,#0e0303 0%,#060606 100%)', borderBottom: '1px solid #0e0e0e' }}>
        <div style={{ position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)', width: 800, height: 500, background: 'radial-gradient(ellipse,rgba(232,0,61,0.1) 0%,transparent 65%)', pointerEvents: 'none' }}/>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,#e8003d 50%,transparent)' }}/>

        <div style={{ animation: 'fadeUp .6s ease both' }}>
          {nextMatch ? (
            <>
              <p style={{ color: '#e8003d', fontSize: 10, fontWeight: 700, letterSpacing: '6px', textTransform: 'uppercase', marginBottom: 20 }}>
                RZAMA FC · PROCHAIN MATCH
              </p>

              {/* Competition + date */}
              {nextMatch.competition && (
                <p style={{ color: '#333', fontSize: 11, fontWeight: 600, letterSpacing: '3px', textTransform: 'uppercase', marginBottom: 24 }}>
                  {nextMatch.competition}
                </p>
              )}

              {/* VS */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 48, marginBottom: 36 }}>
                {/* RZAMA */}
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 90, height: 90, borderRadius: 16, backgroundColor: '#e8003d', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', boxShadow: '0 0 30px rgba(232,0,61,0.4)' }}>
                    {nextMatch.home_logo ? <img src={nextMatch.home_logo} alt="RZAMA FC" style={{ width:'100%', height:'100%', objectFit:'contain', padding:8 }}/> : <span style={{ fontFamily: 'Bebas Neue', color: '#fff', fontSize: 14, letterSpacing: '1px' }}>RZAMA</span>}
                  </div>
                  <p style={{ fontFamily: 'Bebas Neue, sans-serif', color: '#fff', fontSize: 16, letterSpacing: '2px' }}>RZAMA FC</p>
                </div>

                {/* VS + date/time */}
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 60, color: '#e8003d', letterSpacing: '4px', lineHeight: 1 }}>VS</p>
                  <p style={{ color: '#444', fontSize: 12, marginTop: 8, fontWeight: 600 }}>
                    {fmtHeroDate(nextMatch.date, nextMatch.time)}
                  </p>
                  {nextMatch.venue || nextMatch.location ? (
                    <p style={{ color: '#2a2a2a', fontSize: 10, marginTop: 4, letterSpacing: '1px' }}>
                      📍 {nextMatch.venue || nextMatch.location}
                    </p>
                  ) : null}
                </div>

                {/* Opponent */}
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 90, height: 90, borderRadius: 16, backgroundColor: '#111', border: '1px solid #1e1e1e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    {nextMatch.opponent_logo ? <img src={nextMatch.opponent_logo} alt={nextMatch.opponent} style={{ width:'100%', height:'100%', objectFit:'contain', padding:8 }}/> : <span style={{ fontFamily: 'Bebas Neue', color: '#333', fontSize: 13, letterSpacing: '1px', textAlign: 'center', padding: '0 6px' }}>{nextMatch.opponent?.substring(0,6).toUpperCase()}</span>}
                  </div>
                  <p style={{ fontFamily: 'Bebas Neue, sans-serif', color: '#888', fontSize: 16, letterSpacing: '2px' }}>
                    {nextMatch.opponent}
                  </p>
                </div>
              </div>

              {/* Live Countdown */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 32 }}>
                {[
                  { v: countdown.d, l: 'DAYS'  },
                  { v: countdown.h, l: 'HOURS' },
                  { v: countdown.m, l: 'MINS'  },
                  { v: countdown.s, l: 'SECS'  },
                ].map((c,i) => (
                  <div key={i} style={{ width: 78, padding: '14px 8px', textAlign: 'center', backgroundColor: 'rgba(8,8,8,.9)', border: '1px solid #181818', borderRadius: 4, backdropFilter: 'blur(8px)' }}>
                    <p style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 38, color: countdown.total === 0 ? '#e8003d' : '#fff', lineHeight: 1, marginBottom: 5 }}>{c.v}</p>
                    <p style={{ color: '#2a2a2a', fontSize: 8, fontWeight: 700, letterSpacing: '3px' }}>{c.l}</p>
                  </div>
                ))}
              </div>

           
            </>
          ) : (
            /* No upcoming match */
            <div style={{ padding: '40px 0' }}>
              <p style={{ color: '#e8003d', fontSize: 10, fontWeight: 700, letterSpacing: '6px', textTransform: 'uppercase', marginBottom: 16 }}>RZAMA FC</p>
              <p style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 32, color: '#222', letterSpacing: '6px' }}>
                NO UPCOMING MATCHES
              </p>
              <p style={{ color: '#1a1a1a', fontSize: 12, marginTop: 8 }}>Check back soon for the next fixture</p>
            </div>
          )}
        </div>
      </section>

      {/* ════ FILTER BAR ════ */}
      <section style={{ backgroundColor: '#080808', borderBottom: '1px solid #0e0e0e', padding: '18px 40px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 6 }}>
            {tabs.map(tab => (
              <button key={tab} className="mc-tab"
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '8px 22px',
                  backgroundColor: activeTab === tab ? '#e8003d' : 'transparent',
                  color: activeTab === tab ? '#fff' : '#2e2e2e',
                  border: activeTab === tab ? 'none' : '1px solid #181818',
                  borderRadius: 4, fontWeight: 700, fontSize: 11,
                  letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer',
                  fontFamily: 'Barlow, sans-serif', transition: 'all .2s',
                  boxShadow: activeTab === tab ? '0 4px 14px rgba(232,0,61,0.3)' : 'none',
                }}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Days — filtered by weekday of match date */}
          <div style={{ display: 'flex', gap: 5 }}>
            {days.map(day => {
              const DAY_MAP_LOCAL = { MON:1, TUE:2, WED:3, THU:4, FRI:5, SAT:6, SUN:0 };
              const targetDay = DAY_MAP_LOCAL[day];
              /* count matches (from current tab filter) that fall on this weekday */
              const baseFiltered = activeTab === 'all' ? matches : matches.filter(m => matchStatus(m, activeTab));
              const count = baseFiltered.filter(m => m.date && new Date(m.date).getDay() === targetDay).length;
              const isActive = selectedDay === day;
              const hasMatches = count > 0;
              return (
                <button key={day} className="mc-day"
                  onClick={() => setSelectedDay(isActive ? '' : day)}
                  style={{
                    width: 38, height: 44, border: `1px solid ${hasMatches ? '#2a2a2a' : '#181818'}`,
                    borderRadius: 4, position: 'relative',
                    backgroundColor: isActive ? '#e8003d' : hasMatches ? '#111' : 'transparent',
                    color: isActive ? '#fff' : hasMatches ? '#aaa' : '#252525',
                    fontSize: 9, fontWeight: 700, cursor: hasMatches ? 'pointer' : 'default',
                    letterSpacing: '1px', fontFamily: 'Barlow, sans-serif', transition: 'all .2s',
                    boxShadow: isActive ? '0 4px 12px rgba(232,0,61,0.3)' : 'none',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
                  }}>
                  <span>{day}</span>
                  {hasMatches && (
                    <span style={{
                      width: 16, height: 16, borderRadius: '50%', fontSize: 8, fontWeight: 900,
                      backgroundColor: isActive ? 'rgba(255,255,255,0.3)' : '#e8003d',
                      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      lineHeight: 1,
                    }}>{count}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selects */}
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { val: filters.competition, key: 'competition', label: 'ALL COMPETITIONS', opts: ['League','Cup','Friendly'] },
              { val: filters.location,    key: 'location',    label: 'ALL GAMES',        opts: ['Home','Away'] },
            ].map(s => (
              <select key={s.key}
                value={s.val}
                onChange={e => setFilters({ ...filters, [s.key]: e.target.value })}
                style={{ padding: '8px 14px', backgroundColor: '#0d0d0d', border: '1px solid #181818', borderRadius: 4, color: '#2e2e2e', fontSize: 10, cursor: 'pointer', fontFamily: 'Barlow, sans-serif', fontWeight: 700, letterSpacing: '1px', outline: 'none' }}>
                <option value="">{s.label}</option>
                {s.opts.map(o => <option key={o} value={o.toLowerCase()}>{o}</option>)}
              </select>
            ))}
          </div>
        </div>
      </section>

      {/* ════ MATCH CARDS GRID ════ */}
      <section style={{ padding: '36px 40px 80px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(500px, 1fr))', gap: 12 }}>
          {filteredMatches.map(match => {
            const status   = getMatchStatus(match);
            const isLive   = status === 'live';
            const hasScore = (match.score_home !== null && match.score_home !== undefined && match.score_home !== '') && (match.status === 'Terminé' || match.status === 'Termine' || match.status === 'En cours');

            return (
              <div key={match.id} className="mc-card"
                style={{
                  backgroundColor: '#090909',
                  border: `1px solid ${isLive ? 'rgba(232,0,61,0.25)' : '#0d0d0d'}`,
                  borderRadius: 8, overflow: 'hidden',
                  boxShadow: isLive ? '0 0 28px rgba(232,0,61,0.07)' : 'none',
                }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', backgroundColor: '#070707', borderBottom: `1px solid ${isLive ? 'rgba(232,0,61,0.1)' : '#0a0a0a'}` }}>
                  <span style={{ color: '#252525', fontSize: 10, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>
                    {match.competition || 'League Match'} · Round {match.round || '1'}
                  </span>
                  <span style={{ color: '#252525', fontSize: 11, fontWeight: 600 }}>
                    {match.date ? new Date(match.date).toLocaleDateString('fr-FR',{ day:'numeric', month:'short', year:'numeric' }) : '—'}
                  </span>
                </div>

                {/* Body */}
                <div style={{ padding: '28px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

                    {/* Home */}
                    <div style={{ textAlign: 'center', flex: 1 }}>
                      <div style={{ width: 68, height: 68, borderRadius: 14, backgroundColor: match.home_logo ? '#111' : '#e8003d', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: match.home_logo ? '0 0 22px rgba(0,0,0,0.3)' : '0 0 22px rgba(232,0,61,0.3)', border: match.home_logo ? '1px solid #1e1e1e' : 'none' }}>
                        {match.home_logo ? <img src={match.home_logo} alt="RZAMA FC" style={{ width:'100%', height:'100%', objectFit:'contain', padding:6 }}/> : <span style={{ fontFamily: 'Bebas Neue', color: '#fff', fontSize: 12, letterSpacing: '1px' }}>RZAMA</span>}
                      </div>
                      <p style={{ fontFamily: 'Bebas Neue, sans-serif', color: '#fff', fontSize: 14, letterSpacing: '1.5px' }}>RZAMA FC</p>
                    </div>

                    {/* Score / VS */}
                    <div style={{ textAlign: 'center', padding: '0 20px' }}>
                      {hasScore ? (
                        <div style={{ padding: '10px 18px', backgroundColor: '#050505', border: '1px solid #111', borderRadius: 6 }}>
                          <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 34, color: '#fff', letterSpacing: '6px', lineHeight: 1 }}>{match.score_home} — {match.score_away}</span>
                        </div>
                      ) : (
                        <p style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 44, color: '#e8003d', letterSpacing: '4px', lineHeight: 1 }}>VS</p>
                      )}
                    </div>

                    {/* Away */}
                    <div style={{ textAlign: 'center', flex: 1 }}>
                      <div style={{ width: 68, height: 68, borderRadius: 14, backgroundColor: '#111', border: '1px solid #1e1e1e', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {match.opponent_logo ? <img src={match.opponent_logo} alt={match.opponent} style={{ width:'100%', height:'100%', objectFit:'contain', padding:6 }}/> : <span style={{ fontFamily: 'Bebas Neue', color: '#333', fontSize: 12, letterSpacing: '1px' }}>{match.opponent?.substring(0,3).toUpperCase()}</span>}
                      </div>
                      <p style={{ fontFamily: 'Bebas Neue, sans-serif', color: '#888', fontSize: 14, letterSpacing: '1.5px' }}>{match.opponent}</p>
                    </div>
                  </div>

                  {/* Live badge */}
                  {isLive && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 22 }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 18px', backgroundColor: 'rgba(232,0,61,0.1)', border: '1px solid rgba(232,0,61,0.25)', borderRadius: 20 }}>
                        <span style={{ width: 7, height: 7, backgroundColor: '#e8003d', borderRadius: '50%', animation: 'livePulse 1.2s infinite' }}/>
                        <span style={{ color: '#e8003d', fontSize: 10, fontWeight: 900, letterSpacing: '3px' }}>LIVE NOW</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderTop: '1px solid #0a0a0a', backgroundColor: '#060606' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#252525', fontSize: 11, fontWeight: 600 }}>
                    <svg width="12" height="12" fill="none" stroke="#252525" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    {match.location || match.venue || '—'}
                  </div>
                  {getActionButton(match)}
                </div>
              </div>
            );
          })}
        </div>

        {filteredMatches.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#1a1a1a', fontFamily: 'Bebas Neue, sans-serif', fontSize: 22, letterSpacing: '6px' }}>
            NO MATCHES FOUND
          </div>
        )}
      </section>
    </div>
  );
};

export default Matches;