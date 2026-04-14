import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from "../../api/axios";
import matchService from "../../services/matchService";

/* ─────────────────────────────────────────────────────────
   NEWS MODAL
───────────────────────────────────────────────────────── */
const NewsModal = ({ item, onClose }) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', handleKey); };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        backgroundColor: 'rgba(0,0,0,0.92)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
        backdropFilter: 'blur(8px)',
        animation: 'modalBg .25s ease forwards',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 720, maxHeight: '90vh',
          backgroundColor: '#111',
          border: '1px solid #222',
          borderRadius: 6,
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          animation: 'modalIn .3s cubic-bezier(.22,1,.36,1) forwards',
        }}
      >
        {/* Image header */}
        <div style={{ position: 'relative', height: 320, flexShrink: 0 }}>
          <img src={item.image} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(17,17,17,1) 0%, transparent 60%)' }} />
          {/* Close btn */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute', top: 16, right: 16,
              width: 36, height: 36, borderRadius: '50%',
              backgroundColor: 'rgba(0,0,0,0.7)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff', fontSize: 18, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background .2s',
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e8003d'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.7)'}
          >×</button>
          {/* Category badge */}
          <span style={{
            position: 'absolute', bottom: 20, left: 24,
            backgroundColor: '#e8003d', color: '#fff',
            padding: '4px 12px', fontSize: 10, fontWeight: 900, letterSpacing: '2px', borderRadius: 2,
          }}>{item.category}</span>
        </div>

        {/* Content */}
        <div style={{ padding: '24px 28px 32px', overflowY: 'auto' }}>
          <p style={{ color: '#666', fontSize: 11, fontWeight: 700, letterSpacing: '2px', marginBottom: 10, textTransform: 'uppercase' }}>
            {item.date} · RZAMA FC
          </p>
          <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 900, lineHeight: 1.3, marginBottom: 20 }}>
            {item.title}
          </h2>
          <div style={{ color: '#aaa', fontSize: 14, lineHeight: 1.8 }}>
            <p style={{ marginBottom: 16 }}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
              Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
            </p>
            <p style={{ marginBottom: 16 }}>
              Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. 
              Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
            </p>
            <p>
              Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, 
              totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
            </p>
          </div>

          {/* Tags */}
          <div style={{ display: 'flex', gap: 8, marginTop: 24, flexWrap: 'wrap' }}>
            {['Football', 'RZAMA', item.category].map(tag => (
              <span key={tag} style={{
                padding: '4px 12px', fontSize: 10, fontWeight: 700,
                border: '1px solid #333', color: '#777', borderRadius: 20,
              }}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────
   HOME PAGE
───────────────────────────────────────────────────────── */
const Home = () => {
  const [countdown, setCountdown] = useState({ days: 5, hours: 12, minutes: 30, seconds: 45 });
  const [playerIdx, setPlayerIdx] = useState(0);
  const [playerVisible, setPlayerVisible] = useState(true);
  const [standings, setStandings] = useState([]);
  const [standingsLoading, setStandingsLoading] = useState(true);

  useEffect(() => {
    api.get('/standings')
      .then(res => setStandings(res.data?.data || res.data || []))
      .catch(() => setStandings([]))
      .finally(() => setStandingsLoading(false));
  }, []);
  const [selectedNews, setSelectedNews] = useState(null);
  const [liveMatch, setLiveMatch] = useState(null);
  const [nextMatch, setNextMatch] = useState(null);

  const heroImages = [
    // Stadium fullscreen
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1600&fit=crop&auto=compress',
    // Player kicking
    
    // Training
    
  ];

  // Player PNG — right side (cut-out effect)
  const playerCutout = 'photo-1579952363873-27f3bade9f55?w=700&fit=crop&crop=top&auto=compress';

  useEffect(() => {
    const t = setInterval(() => {
      setPlayerVisible(false);
      setTimeout(() => { setPlayerIdx(p => (p + 1) % heroImages.length); setPlayerVisible(true); }, 400);
    }, 6000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown(prev => {
        let { days, hours, minutes, seconds } = prev;
        if (seconds > 0) return { ...prev, seconds: seconds - 1 };
        if (minutes > 0) return { ...prev, minutes: minutes - 1, seconds: 59 };
        if (hours > 0) return { ...prev, hours: hours - 1, minutes: 59, seconds: 59 };
        if (days > 0) return { days: days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const fetchLive = async () => {
      try {
        const res = await api.get('/matches?status=En cours');
        const live = (res.data.data || res.data).find(m => m.status === 'En cours');
        setLiveMatch(live || null);
      } catch(e) { setLiveMatch(null); }
    };
    fetchLive();
    const interval = setInterval(fetchLive, 30000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchNextMatch = async () => {
      try {
        const res = await api.get('/matches');
        const all = res.data.data || res.data;
        const upcoming = all
          .filter(m => m.status === 'A venir' || m.status === 'Planifié')
          .sort((a, b) => new Date(a.date) - new Date(b.date));
        setNextMatch(upcoming[0] || null);
      } catch(e) { setNextMatch(null); }
    };
    fetchNextMatch();
  }, []);

  useEffect(() => {
    if (!nextMatch?.date) return;
    const timer = setInterval(() => {
      const diff = new Date(nextMatch.date) - new Date();
      if (diff <= 0) { clearInterval(timer); return; }
      const days    = Math.floor(diff / (1000*60*60*24));
      const hours   = Math.floor((diff % (1000*60*60*24)) / (1000*60*60));
      const minutes = Math.floor((diff % (1000*60*60)) / (1000*60));
      const seconds = Math.floor((diff % (1000*60)) / 1000);
      setCountdown({ days, hours, minutes, seconds });
    }, 1000);
    return () => clearInterval(timer);
  }, [nextMatch]);

  const newsItems = [
    {
      id: 1, category: 'MATCH REPORT', date: 'OCTOBER 24, 2023',
      title: 'Team Spirit: How RZAMA Conquered the Quarter-Finals',
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=400&fit=crop',
      excerpt: 'A stunning performance by the entire squad led RZAMA FC to a decisive victory in the quarter-finals.',
    },
    {
      id: 2, category: 'INTERVIEW', date: 'OCTOBER 22, 2023',
      title: 'Captain Kovac Speaks on the New Season Strategy',
      image: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?w=600&h=400&fit=crop',
      excerpt: 'Our captain shares his vision for the upcoming season and the team\'s ambitions.',
    },
    {
      id: 3, category: 'ACADEMY', date: 'OCTOBER 20, 2023',
      title: 'New Talent Alert: 5 Academy Players Moving to First Team',
      image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=600&h=400&fit=crop',
      excerpt: 'Five exceptional young talents have earned their promotion to the first team squad.',
    },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;700;900&display=swap');

        @keyframes floatPlayer {
          0%,100% { transform: translateY(0) scale(1); }
          50%      { transform: translateY(-20px) scale(1.015); }
        }
        @keyframes slideInPlayer {
          from { opacity:0; transform:translateX(50px) scale(.96); }
          to   { opacity:1; transform:translateX(0) scale(1); }
        }
        @keyframes heroBgIn {
          from { transform:scale(1.08); opacity:.6; }
          to   { transform:scale(1); opacity:1; }
        }
        @keyframes contentReveal {
          from { opacity:0; transform:translateY(28px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes livePulse {
          0%,100% { box-shadow:0 0 0 0 rgba(232,0,61,.6); }
          50%      { box-shadow:0 0 0 8px rgba(232,0,61,0); }
        }
        @keyframes modalBg {
          from { opacity:0; }
          to   { opacity:1; }
        }
        @keyframes modalIn {
          from { opacity:0; transform:scale(.94) translateY(16px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }
        @keyframes ticker {
          from { transform:translateX(0); }
          to   { transform:translateX(-50%); }
        }

        .hero-bg-enter { animation: heroBgIn 1.2s ease forwards; }
        .player-enter  { animation: slideInPlayer .8s cubic-bezier(.22,1,.36,1) forwards, floatPlayer 6s ease-in-out 1.2s infinite; }
        .player-exit   { opacity:0; transition:opacity .35s ease; }
        .hero-content  { animation: contentReveal .9s .2s cubic-bezier(.22,1,.36,1) both; }
        .live-badge    { animation: livePulse 1.8s ease-in-out infinite; }
        .ticker-inner  { animation: ticker 24s linear infinite; display:inline-flex; white-space:nowrap; }

        .news-card {
          cursor:pointer;
          transition:transform .25s, box-shadow .25s;
          position:relative;
        }
        .news-card:hover { transform:translateY(-8px); box-shadow:0 20px 50px rgba(0,0,0,.7); }
        .news-card:hover .card-img { transform:scale(1.06); }
        .card-img { transition:transform .45s ease; }
        .news-card:hover .read-more { color:#ff3d60 !important; }

        .tr-hover:hover td { background:rgba(255,255,255,.03) !important; transition:background .15s; }

        * { box-sizing:border-box; margin:0; padding:0; }
      `}</style>

      <div style={{ backgroundColor: '#080808', minHeight: '100vh', fontFamily: "'Barlow', sans-serif" }}>

        {/* ══════════════════════════════════════════════════
            HERO — Fullscreen, image couvre TOUT
        ══════════════════════════════════════════════════ */}
        <section style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>

          {/* BG image — fullscreen, kbira, couvre tout */}
          <div
            key={playerIdx}
            className="hero-bg-enter"
            style={{
              position: 'absolute', inset: 0,
              backgroundImage: `url(${heroImages[playerIdx]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 30%',
            }}
          />

          {/* Multi-layer overlays */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,.95) 0%, rgba(0,0,0,.65) 55%, rgba(0,0,0,.10) 100%)' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.8) 0%, transparent 50%)' }} />
          {/* Red accent glow */}
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 55% 45% at 5% 95%, rgba(232,0,61,.20) 0%, transparent 65%)' }} />

          {/* Player cutout — right side, floating */}
          <div style={{
            position: 'absolute', right: 0, bottom: 0,
            width: '44%', height: '92%',
            zIndex: 1, pointerEvents: 'none',
          }}>
            <img
              src={playerCutout}
              alt=""
              className={playerVisible ? 'player-enter' : 'player-exit'}
              style={{
                width: '100%', height: '100%',
                objectFit: 'cover', objectPosition: 'top center',
                WebkitMaskImage: `
                  linear-gradient(to left, rgba(0,0,0,.8) 5%, rgba(0,0,0,0) 60%),
                  linear-gradient(to top, rgba(0,0,0,0) 0%, black 9%)
                `,
                WebkitMaskComposite: 'source-in',
                maskImage: `
                  linear-gradient(to left, rgba(0,0,0,.8) 5%, rgba(0,0,0,0) 60%),
                  linear-gradient(to top, rgba(0,0,0,0) 0%, black 9%)
                `,
                maskComposite: 'intersect',
              }}
            />
          </div>

          {/* Left content */}
          <div className="hero-content" style={{
            position: 'relative', zIndex: 2,
            height: '100%', display: 'flex', flexDirection: 'column',
            justifyContent: 'center', padding: '0 6vw',
            maxWidth: 720,
          }}>
            {/* Label */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
              <div style={{ width: 32, height: 2, backgroundColor: '#e8003d' }} />
              <span style={{ color: '#e8003d', fontSize: 11, fontWeight: 900, letterSpacing: '4px', textTransform: 'uppercase' }}>
                RZAMA FC — SAISON 2025/26
              </span>
            </div>

            {/* Title — Bebas Neue */}
            <h1 style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 'clamp(5rem, 12vw, 9rem)',
              lineHeight: .88, letterSpacing: '2px',
              marginBottom: 24,
            }}>
              <span style={{ display: 'block', color: '#fff' }}>WORLD CUP</span>
              <span style={{ display: 'block', color: '#e8003d' }}>EVENT</span>
            </h1>

            <p style={{ color: '#aaa', fontSize: 15, lineHeight: 1.65, maxWidth: 420, marginBottom: 36 }}>
              Rejoignez-nous pour le plus grand événement de football de la saison.
            </p>

            {/* Real Next Match Countdown */}
            {nextMatch ? (
              <div style={{ marginTop: 24 }}>
                <p style={{ color:'#e8003d', fontSize:11, fontWeight:800, letterSpacing:'2px', marginBottom:8 }}>
                  ⚽ PROCHAIN MATCH — {nextMatch.competition || 'PREMIER LEAGUE'}
                </p>
                <p style={{ color:'#fff', fontSize:20, fontWeight:900, marginBottom:16 }}>
                  RZAMA FC <span style={{ color:'#e8003d', margin:'0 12px' }}>VS</span>
                  {nextMatch.away_team || nextMatch.opponent}
                </p>
                <div style={{ display:'flex', gap:12 }}>
                  {[
                    { val: String(countdown.days).padStart(2,'0'),    label:'JOURS'   },
                    { val: String(countdown.hours).padStart(2,'0'),   label:'HEURES'  },
                    { val: String(countdown.minutes).padStart(2,'0'), label:'MINUTES' },
                    { val: String(countdown.seconds).padStart(2,'0'), label:'SECONDES'},
                  ].map(({ val, label }) => (
                    <div key={label} style={{ backgroundColor:'rgba(0,0,0,0.7)', border:'1px solid #333', padding:'12px 16px', borderRadius:4, textAlign:'center', minWidth:65 }}>
                      <div style={{ color:'#fff', fontSize:26, fontWeight:900, lineHeight:1 }}>{val}</div>
                      <div style={{ color:'#666', fontSize:9, fontWeight:700, letterSpacing:'2px', marginTop:5 }}>{label}</div>
                    </div>
                  ))}
                </div>
                <p style={{ color:'#555', fontSize:12, marginTop:10 }}>
                  📍 {nextMatch.venue || nextMatch.location || nextMatch.stadium || ''}
                  &nbsp;·&nbsp;
                  {nextMatch.date ? new Date(nextMatch.date).toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long', year:'numeric' }) : ''}
                </p>
              </div>
            ) : null}

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              
            </div>
          </div>

        
          
        </section>
    

        {/* ══════════════════════════════════════════════════
            TICKER — scrolling live updates
        ══════════════════════════════════════════════════ */}
      
        {/* ══════════════════════════════════════════════════
            LIVE SCORE - Only show if live match exists
        ══════════════════════════════════════════════════ */}
        {liveMatch && (
        <section style={{ backgroundColor: '#150404', borderBottom: '1px solid #220808', padding: '20px 28px' }}>
          <div style={{
            maxWidth: 960, margin: '0 auto',
            display: 'grid', gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center', gap: 16,
          }}>
            {/* Left */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 54, height: 54, borderRadius: '50%', flexShrink: 0,
                border: '2px solid #e8003d',
                background: 'radial-gradient(circle, #3a1010, #150404)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 16px rgba(232,0,61,.35)',
              }}>
                <span style={{ color: '#fff', fontSize: 9, fontWeight: 900 }}>RFC</span>
              </div>
              <div>
                <p style={{ color: '#fff', fontWeight: 900, fontSize: 15, marginBottom: 3 }}>RZAMA FC</p>
                <p style={{ color: '#777', fontSize: 10, lineHeight: 1.7 }}>
                  {liveMatch.home_scorers ? liveMatch.home_scorers.split(', ').map((scorer, idx) => {
                    const [name, minute] = scorer.trim().split(' ');
                    return `${name}${minute ? ` ${minute}` : ''}${idx < liveMatch.home_scorers.split(', ').length - 1 ? ' · ' : ''}`;
                  }) : 'No scorers'}
                </p>
              </div>
              <div style={{ fontSize: 52, fontWeight: 900, color: '#e8003d', marginLeft: 12, lineHeight: 1 }}>
                {liveMatch.score_home || 0}
              </div>
            </div>

            {/* Center */}
            <div style={{ textAlign: 'center', padding: '0 20px' }}>
              <div className="live-badge" style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '5px 14px', backgroundColor: '#e8003d',
                borderRadius: 3, marginBottom: 6,
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#fff', display: 'inline-block' }} />
                <span style={{ color: '#fff', fontSize: 10, fontWeight: 900, letterSpacing: '2px' }}>LIVE</span>
              </div>
              <p style={{ color: '#555', fontSize: 10, letterSpacing: '1px' }}>MINUTE {liveMatch.minute || 'LIVE'}</p>
            </div>

            {/* Right */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'flex-end' }}>
              <div style={{ fontSize: 52, fontWeight: 900, color: '#fff', marginRight: 12, lineHeight: 1 }}>
                {liveMatch.score_away || 0}
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#fff', fontWeight: 900, fontSize: 15, marginBottom: 3 }}>
                  {liveMatch.away_team || liveMatch.opponent || 'Opponent'}
                </p>
                <p style={{ color: '#777', fontSize: 10 }}>
                  {liveMatch.away_scorers ? liveMatch.away_scorers.split(', ').map((scorer, idx) => {
                    const [name, minute] = scorer.trim().split(' ');
                    return `${name}${minute ? ` ${minute}` : ''}${idx < liveMatch.away_scorers.split(', ').length - 1 ? ' · ' : ''}`;
                  }) : 'No scorers'}
                </p>
              </div>
              <div style={{
                width: 54, height: 54, borderRadius: '50%', flexShrink: 0,
                border: '2px solid #333',
                background: 'radial-gradient(circle, #1a1a2a, #0a0a0a)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ color: '#fff', fontSize: 9, fontWeight: 900 }}>
                  {(liveMatch.away_team || liveMatch.opponent || 'Opponent').split(' ').map(word => word[0]).join('').substring(0, 2).toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </section>
        )}

        {/* ══════════════════════════════════════════════════
            LATEST NEWS — clickable w modal
        ══════════════════════════════════════════════════ */}
        <section style={{ padding: '80px 24px', backgroundColor: '#080808' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 24, height: 2, backgroundColor: '#e8003d' }} />
                  <span style={{ color: '#e8003d', fontSize: 10, fontWeight: 900, letterSpacing: '4px', textTransform: 'uppercase' }}>
                    STAY UPDATED
                  </span>
                </div>
                <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", color: '#fff', fontSize: 42, letterSpacing: '2px' }}>
                  LATEST NEWS
                </h2>
              </div>
             
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {newsItems.map((item) => (
                <div
                  key={item.id}
                  className="news-card"
                  onClick={() => setSelectedNews(item)}
                  style={{ backgroundColor: '#111', border: '1px solid #1a1a1a', borderRadius: 5, overflow: 'hidden' }}
                >
                  {/* Image */}
                  <div style={{ height: 215, overflow: 'hidden', position: 'relative' }}>
                    <img
                      src={item.image} alt={item.title}
                      className="card-img"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.6), transparent 55%)' }} />
                    <span style={{
                      position: 'absolute', top: 14, left: 14,
                      backgroundColor: '#e8003d', color: '#fff',
                      padding: '3px 10px', fontSize: 9, fontWeight: 900, letterSpacing: '1.5px', borderRadius: 2,
                    }}>{item.category}</span>
                    {/* Hover play icon */}
                    <div style={{
                      position: 'absolute', inset: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      opacity: 0, transition: 'opacity .2s',
                      background: 'rgba(232,0,61,.15)',
                    }}
                      onMouseEnter={e => e.currentTarget.style.opacity = 1}
                      onMouseLeave={e => e.currentTarget.style.opacity = 0}
                    >
                      <div style={{
                        width: 48, height: 48, borderRadius: '50%',
                        border: '2px solid rgba(255,255,255,.7)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <span style={{ color: '#fff', fontSize: 18, marginLeft: 3 }}>→</span>
                      </div>
                    </div>
                  </div>

                  {/* Text */}
                  <div style={{ padding: '18px 20px 22px' }}>
                    <p style={{ color: '#555', fontSize: 10, fontWeight: 700, letterSpacing: '2px', marginBottom: 8, textTransform: 'uppercase' }}>
                      {item.date}
                    </p>
                    <h3 style={{ color: '#fff', fontWeight: 900, fontSize: 14, lineHeight: 1.5, marginBottom: 10 }}>
                      {item.title}
                    </h3>
                    <p style={{ color: '#666', fontSize: 12, lineHeight: 1.6, marginBottom: 14 }}>{item.excerpt}</p>
                    <span className="read-more" style={{ color: '#e8003d', fontSize: 10, fontWeight: 900, letterSpacing: '2px', textTransform: 'uppercase', transition: 'color .2s' }}>
                      READ MORE →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════
            LEAGUE STANDINGS — Full Width
        ══════════════════════════════════════════════════ */}
        <section style={{ padding: '80px 24px', backgroundColor: '#0c0c0c' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px' }}>

            {/* LEAGUE STANDINGS — full width */}
            <div style={{ backgroundColor: '#111', border: '1px solid #1a1a1a', borderRadius: 5, padding: '28px 26px' }}>
              <h3 style={{ fontFamily: "'Bebas Neue', sans-serif", color: '#fff', fontSize: 28, letterSpacing: '2px', marginBottom: 24 }}>
                LEAGUE STANDINGS
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #222' }}>
                      {['Pos', 'Team', 'Pl', 'W', 'D', 'L', 'GF', 'GA', 'GD', 'Pts'].map(h => (
                        <th key={h} style={{ padding: '10px 12px', color: '#555', fontWeight: 700, fontSize: 11, letterSpacing: '1px', textAlign: h === 'Team' ? 'left' : 'center', textTransform: 'uppercase' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {standingsLoading ? (
                      <tr><td colSpan="10" style={{ textAlign:'center', padding:'20px', color:'#555' }}>Chargement...</td></tr>
                    ) : standings.map((team, index) => {
                      const isRzama = team.team?.toLowerCase().includes('rzama');
                      const borderColors = ['#00e804', '#27e800', '#00e800'];
                      const posColors = { 0: '#25fe22', 1: '#1eff00', 2: '#ff8000', 3: '#ff0000' };
                      const borderColor = isRzama ? '#36e800' : (posColors[index] || 'transparent');
                      const gd = (team.goals_for || 0) - (team.goals_against || 0);
                      return (
                        <tr key={index}
                          style={{  
                            borderBottom: '1px solid #111',
                            borderLeft: `3px solid ${borderColor}`,
                            background: isRzama ? 'rgba(232,0,61,0.06)' : 'transparent',
                            transition: 'background 0.2s',
                            cursor: 'default',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = isRzama ? 'rgba(232,0,61,0.12)' : 'rgba(255,255,255,0.04)'}
                          onMouseLeave={e => e.currentTarget.style.background = isRzama ? 'rgba(232,0,61,0.06)' : 'transparent'}
                        >
                          <td style={{ padding: '12px', textAlign: 'center', color: '#555', fontWeight: 700, fontSize: 13, width: 40 }}>{team.position}</td>
                          <td style={{ padding: '12px 12px', textAlign: 'left', minWidth: 160 }}>
                            <span style={{ fontWeight: isRzama ? 700 : 500, color: isRzama ? '#fff' : '#aaa', fontSize: 13 }}>
                              {isRzama && <span style={{ display:'inline-block', width:7, height:7, borderRadius:'50%', background:'#e8003d', marginRight:8, verticalAlign:'middle' }}/>}
                              {team.team}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'center', color: '#666' }}>{team.played}</td>
                          <td style={{ padding: '12px', textAlign: 'center', color: '#666' }}>{team.wins}</td>
                          <td style={{ padding: '12px', textAlign: 'center', color: '#666' }}>{team.draws}</td>
                          <td style={{ padding: '12px', textAlign: 'center', color: '#666' }}>{team.losses}</td>
                          <td style={{ padding: '12px', textAlign: 'center', color: '#666' }}>{team.goals_for}</td>
                          <td style={{ padding: '12px', textAlign: 'center', color: '#666' }}>{team.goals_against}</td>
                          <td style={{ padding: '12px', textAlign: 'center', color: gd > 0 ? '#b4de4a' : gd < 0 ? '#f87171' : '#666' }}>{gd > 0 ? '+' : ''}{gd}</td>
                          <td style={{ padding: '12px', textAlign: 'center', fontWeight: 700, color: isRzama ? '#a5687a' : '#ffffff', fontSize: 14 }}>{team.points}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', gap: 20, marginTop: 16, padding: '12px 0', borderTop: '1px solid #111' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 3, height: 16, background: '#4ade80', borderRadius: 2 }}/>
                  <span style={{ color: '#555', fontSize: 11 }}>Champions League </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 3, height: 16, background: '#e8aa00', borderRadius: 2 }}/>
                  <span style={{ color: '#555', fontSize: 11 }}>Match de barrage</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 3, height: 16, background: '#e8003d', borderRadius: 2 }}/>
                  <span style={{ color: '#555', fontSize: 11 }}>Botola League</span>
                </div>
                
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* NEWS MODAL */}
      {selectedNews && <NewsModal item={selectedNews} onClose={() => setSelectedNews(null)} />}
    </>
  );
};

export default Home;