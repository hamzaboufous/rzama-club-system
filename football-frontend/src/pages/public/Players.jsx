import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import playerService from '../../services/playerService';

const modalStyles = `
  @keyframes modalIn {
    from { opacity:0; transform:scale(.94) translateY(16px); }
    to   { opacity:1; transform:scale(1) translateY(0); }
  }
`;

const PlayerModal = ({ player, onClose, getPlayerImage }) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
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
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 700,
          backgroundColor: '#111',
          border: '1px solid #222',
          borderRadius: 8,
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          animation: 'modalIn .3s cubic-bezier(.22,1,.36,1) forwards',
        }}
      >
        {/* LEFT — Player image */}
        <div style={{ position: 'relative', minHeight: 450 }}>
          <img
            src={getPlayerImage(player)}
            alt={player.name}
            style={{
              width: '100%', height: '100%',
              objectFit: 'cover', objectPosition: 'top center',
              display: 'block',
            }}
          />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to right, transparent 60%, #111 100%)',
          }} />
          {/* Number badge */}
          <div style={{
            position: 'absolute', top: 16, left: 16,
            width: 52, height: 52, borderRadius: '50%',
            backgroundColor: '#e8003d',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, fontWeight: 900, color: '#fff',
          }}>
            #{player.jersey_number || '—'}
          </div>
        </div>

        {/* RIGHT — Player info */}
        <div style={{ padding: '32px 28px', position: 'relative' }}>
          {/* Close button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute', top: 16, right: 16,
              width: 32, height: 32, borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff', fontSize: 16, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >×</button>

          {/* Position badge */}
          <span style={{
            display: 'inline-block',
            padding: '3px 12px', marginBottom: 16,
            backgroundColor: '#e8003d', color: '#fff',
            fontSize: 10, fontWeight: 900, letterSpacing: '2px',
            borderRadius: 2, textTransform: 'uppercase',
          }}>{player.position}</span>

          {/* Name */}
          <h2 style={{
            color: '#fff', fontSize: 32, fontWeight: 900,
            textTransform: 'uppercase', lineHeight: 1,
            marginBottom: 24,
          }}>{player.name}</h2>

          {/* Stats grid */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: 16, marginBottom: 24,
          }}>
            {[
              { label: 'AGE', value: player.age },
              { label: 'NUMÉRO', value: `#${player.jersey_number}` },
              { label: 'NATIONALITÉ', value: player.nationality || 'Maroc' },
              { label: 'PIED', value: player.foot || 'Droit' },
            ].map(({ label, value }) => (
              <div key={label} style={{
                padding: '12px 14px',
                backgroundColor: 'rgba(255,255,255,0.04)',
                border: '1px solid #222',
                borderRadius: 4,
              }}>
                <p style={{ color: '#666', fontSize: 9, fontWeight: 900, letterSpacing: '2px', marginBottom: 4 }}>{label}</p>
                <p style={{ color: '#fff', fontSize: 16, fontWeight: 900 }}>{value || '—'}</p>
              </div>
            ))}
          </div>

          {/* Bio */}
          {player.bio && (
            <div style={{
              padding: '14px',
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: '1px solid #1e1e1e',
              borderRadius: 4,
            }}>
              <p style={{ color: '#666', fontSize: 9, fontWeight: 900, letterSpacing: '2px', marginBottom: 8 }}>BIO</p>
              <p style={{ color: '#aaa', fontSize: 13, lineHeight: 1.6 }}>{player.bio}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Players = () => {
  const [players, setPlayers] = useState([]);
  const [filteredPlayers, setFilteredPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [positionFilter, setPositionFilter] = useState('All');
  const [totalCount, setTotalCount] = useState(0);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  // Inject modal styles
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = modalStyles;
    document.head.appendChild(styleElement);
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  const positions = ['All', 'GK', 'DEF', 'MID', 'FWD'];

  useEffect(() => {
    fetchPlayers();
  }, []);

  useEffect(() => {
    let filtered = players;

    // Filter by position
    if (positionFilter !== 'All') {
      filtered = filtered.filter(player => {
        const position = (player.position || '').toLowerCase().trim();
        const filter = positionFilter.toLowerCase().trim();
        
        // Handle various position formats
        if (filter === 'gk') {
          return position.includes('gk') || position.includes('goalkeeper') || position.includes('gardien');
        }
        if (filter === 'def') {
          return position.includes('def') || position.includes('back') || position.includes('défenseur');
        }
        if (filter === 'mid') {
          return position.includes('mid') || position.includes('milieu') || position.includes('center');
        }
        if (filter === 'fwd') {
          return position.includes('fwd') || position.includes('att') || position.includes('attaquant') || position.includes('forward');
        }
        
        return position.includes(filter);
      });
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(player => 
        player.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        player.jersey_number.toString().includes(searchTerm)
      );
    }

    setFilteredPlayers(filtered);
  }, [players, positionFilter, searchTerm]);

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const data = await playerService.getAll();
      setPlayers(data.data || data);
      setTotalCount(data.data?.length || data.length);
    } catch (error) {
      console.error('Error fetching players:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPlayerImage = (player) => {
    if (player.photo) {
      // If photo is already a full URL, use it directly
      if (player.photo.startsWith('http')) {
        return player.photo;
      }
      // Otherwise, construct the full URL from relative path
      return `http://localhost:8000/storage/${player.photo}`;
    }
    return `https://via.placeholder.com/300x350/1a1a1a/e8003d?text=${player.jersey_number}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark">
      {/* Header Section */}
      <div className="bg-dark-card py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold">
                <span className="text-white">THE</span>
                <span className="text-primary ml-2">SQUAD</span>
              </h1>
              <p className="text-gray-400 mt-2">Meet our talented team of players</p>
            </div>
            <div className="bg-dark-card border border-gray-700 px-4 py-2 rounded-lg">
              <span className="text-primary font-bold">TOTAL PLAYERS: {totalCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-dark border-b border-gray-800 py-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Position Filters */}
            <div className="flex space-x-2">
              {positions.map((position) => (
                <button
                  key={position}
                  onClick={() => setPositionFilter(position)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    positionFilter === position
                      ? 'bg-primary text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {position}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search by name or number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-primary w-64"
              />
              <svg
                className="absolute left-3 top-2.5 w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Players Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPlayers.map((player) => (
            <div
              key={player.id}
              onClick={() => setSelectedPlayer(player)}
              className="group block cursor-pointer"
            >
              <div className="bg-dark-card rounded-lg overflow-hidden hover:border-2 hover:border-primary transition-all duration-300 hover:scale-105">
                {/* Player Image */}
                <div className="relative h-80 overflow-hidden">
                  <img
                    src={getPlayerImage(player)}
                    alt={player.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      e.target.style.display = 'none'; // hide broken image
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Player Info */}
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-white font-bold text-lg uppercase">{player.name}</h3>
                    <span className="text-primary font-bold text-lg">#{player.jersey_number}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">{player.position}</span>
                    <span className="text-gray-400">Age {player.age}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredPlayers.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No players found matching your criteria.</p>
          </div>
        )}
      </div>
      
      {selectedPlayer && (
        <PlayerModal 
          player={selectedPlayer} 
          onClose={() => setSelectedPlayer(null)} 
          getPlayerImage={getPlayerImage}
        />
      )}
    </div>
  );
};

export default Players;
