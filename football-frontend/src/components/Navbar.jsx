import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import axios from '../api/axios';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const settings = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ matches: [], players: [] });
  const [isLoading, setIsLoading] = useState(false);
  
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  // Team color function (same as in Matches.jsx)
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

  // Status config for matches
  const statusConfig = {
    'Disponible': { bg: '#e8f5e8', color: '#2e7d32', dot: '#4caf50', label: 'DISPONIBLE' },
    'Blessé':    { bg: '#fff3e0', color: '#f57c00', dot: '#ff9800', label: 'BLESSÉ' },
    'Suspendu':  { bg: '#ffebee', color: '#c62828', dot: '#f44336', label: 'SUSPENDU' },
    'À venir':   { bg: '#e3f2fd', color: '#1565c0', dot: '#2196f3', label: 'À VENIR' },
    'Terminé':   { bg: '#f3e5f5', color: '#7b1fa2', dot: '#9c27b0', label: 'TERMINÉ' },
    'En cours':  { bg: '#fff8e1', color: '#f9a825', dot: '#ffc107', label: 'EN COURS' },
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Search functionality
  const handleSearch = async (query) => {
    setSearchQuery(query);
    
    if (query.trim().length < 2) {
      setSearchResults({ matches: [], players: [] });
      return;
    }

    setIsLoading(true);
    try {
      const q = query.toLowerCase();
      
      // Search matches
      const matchRes = await axios.get('/matches');
      const matches = (matchRes.data.data || matchRes.data).filter(m =>
        (m.home_team || 'RZAMA FC').toLowerCase().includes(q) ||
        (m.away_team || m.opponent || '').toLowerCase().includes(q) ||
        (m.competition || '').toLowerCase().includes(q)
      ).slice(0, 5); // Limit to 5 results

      // Search players
      const playerRes = await axios.get('/players');
      const players = (playerRes.data.data || playerRes.data).filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.position || '').toLowerCase().includes(q)
      ).slice(0, 5); // Limit to 5 results

      setSearchResults({ matches, players });
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults({ matches: [], players: [] });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    } else {
      setSearchQuery('');
      setSearchResults({ matches: [], players: [] });
    }
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResults({ matches: [], players: [] });
  };

  const handleResultClick = (type, item) => {
    if (type === 'match') {
      navigate('/matches');
    } else if (type === 'player') {
      navigate('/players');
    }
    closeSearch();
  };

  // Close search on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        closeSearch();
      }
    };

    if (isSearchOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSearchOpen]);

  // Close search on Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isSearchOpen) {
        closeSearch();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isSearchOpen]);

  const navLinks = [
    { path: '/', label: 'HOME' },
    { path: '/matches', label: 'MATCHES' },
    { path: '/players', label: 'PLAYERS' },
    { path: '/contact', label: 'CONTACT' },
    { path: '/academy', label: 'ACADÉMIE' }
  ];

  return (
    <nav className="bg-dark border-b border-dark-card sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center text-white font-bold text-xl uppercase tracking-wider">
              {settings.club_logo ? (
                <img 
                  src={settings.club_logo} 
                  alt={settings.club_name}
                  style={{ height: 32, objectFit: 'contain', marginRight: 8 }}
                />
              ) : null}
              {settings.club_name}
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-primary'
                    : 'text-gray-300 hover:text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div ref={searchRef} className="relative">
              {/* Search Icon */}
              <button 
                onClick={toggleSearch}
                className="text-gray-300 hover:text-primary transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>

              {/* Search Bar */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  right: '100%',
                  transform: 'translateY(-50%) translateX(-8px)',
                  backgroundColor: '#1a1a2e',
                  border: '1px solid #2a2a4a',
                  borderRadius: 8,
                  overflow: 'hidden',
                  width: isSearchOpen ? 260 : 0,
                  transition: 'width 0.3s ease',
                }}
              >
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search matches & players..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#fff',
                    padding: '8px 12px',
                    fontSize: 14,
                    width: '100%',
                    outline: 'none',
                  }}
                />
              </div>

              {/* Search Results Dropdown */}
              {isSearchOpen && searchQuery.trim().length >= 2 && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    width: 320,
                    backgroundColor: '#1a1a2e',
                    border: '1px solid #2a2a4a',
                    borderRadius: 8,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                    zIndex: 1000,
                    maxHeight: 400,
                    overflowY: 'auto',
                    marginTop: 8,
                  }}
                >
                  {isLoading ? (
                    <div style={{ padding: '16px', textAlign: 'center', color: '#4a4a6a' }}>
                      Searching...
                    </div>
                  ) : (
                    <>
                      {/* Matches Section */}
                      {searchResults.matches.length > 0 && (
                        <>
                          <p style={{ color:'#e8003d', fontSize:10, fontWeight:800, letterSpacing:'2px', padding:'8px 14px 4px' }}>
                            ⚽ MATCHES
                          </p>
                          {searchResults.matches.map((match) => (
                            <div
                              key={match.id}
                              onClick={() => handleResultClick('match', match)}
                              style={{
                                padding: '10px 14px',
                                cursor: 'pointer',
                                transition: 'background 0.2s',
                                borderBottom: '1px solid #2a2a4a',
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#252542'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ 
                                  color: getTeamColor(match.home_team || 'RZAMA FC'), 
                                  fontWeight: 700, 
                                  fontSize: 12 
                                }}>
                                  {match.home_team || 'RZAMA FC'}
                                </span>
                                <span style={{ color: '#4a4a6a', fontSize: 12 }}>vs</span>
                                <span style={{ 
                                  color: getTeamColor(match.away_team || match.opponent), 
                                  fontWeight: 700, 
                                  fontSize: 12 
                                }}>
                                  {match.away_team || match.opponent}
                                </span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                                <span style={{ color: '#6a6a8a', fontSize: 10 }}>
                                  {match.competition || 'Match'}
                                </span>
                                {match.status && (
                                  <span style={{
                                    padding: '2px 6px',
                                    borderRadius: 4,
                                    fontSize: 9,
                                    fontWeight: 700,
                                    backgroundColor: statusConfig[match.status]?.bg || '#f0f0f0',
                                    color: statusConfig[match.status]?.color || '#333',
                                  }}>
                                    {statusConfig[match.status]?.label || match.status}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </>
                      )}

                      {/* Players Section */}
                      {searchResults.players.length > 0 && (
                        <>
                          <p style={{ color:'#5c6bc0', fontSize:10, fontWeight:800, letterSpacing:'2px', padding:'8px 14px 4px', marginTop: searchResults.matches.length > 0 ? 8 : 0 }}>
                            👤 JOUEURS
                          </p>
                          {searchResults.players.map((player) => (
                            <div
                              key={player.id}
                              onClick={() => handleResultClick('player', player)}
                              style={{
                                padding: '10px 14px',
                                cursor: 'pointer',
                                transition: 'background 0.2s',
                                borderBottom: '1px solid #2a2a4a',
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#252542'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: 6,
                                  backgroundColor: '#2a2a4a',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  overflow: 'hidden',
                                }}>
                                  {player.photo ? (
                                    <img 
                                      src={`http://localhost:8000/storage/${player.photo}`} 
                                      alt={player.name}
                                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                  ) : (
                                    <span style={{ color: '#6a6a8a', fontSize: 12, fontWeight: 700 }}>
                                      {player.name?.charAt(0) || '?'}
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <div style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>
                                    {player.name}
                                  </div>
                                  <div style={{ color: '#6a6a8a', fontSize: 11 }}>
                                    {player.position || 'Player'} • #{player.jersey_number || '?'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </>
                      )}

                      {/* Empty State */}
                      {searchResults.matches.length === 0 && searchResults.players.length === 0 && (
                        <p style={{ color:'#4a4a6a', fontSize:13, padding:'16px', textAlign:'center' }}>
                          Aucun résultat pour "{searchQuery}"
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center space-x-2 text-gray-300 hover:text-primary transition-colors"
                >
                  <span className="text-sm font-medium">{user.name}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-dark-card rounded-lg shadow-lg border border-gray-700">
                    {isAdmin() && (
                      <>
                        <div className="px-4 py-2 border-b border-gray-700">
                          <span className="text-xs font-semibold text-primary uppercase tracking-wider">Admin</span>
                        </div>
                        <Link
                          to="/admin/dashboard"
                          className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-primary transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          Dashboard
                        </Link>
                        <Link
                          to="/admin/players"
                          className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-primary transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          Players
                        </Link>
                        <Link
                          to="/admin/matches"
                          className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-primary transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          Matches
                        </Link>
                        <Link
                          to="/admin/academy"
                          className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-primary transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          Academy
                        </Link>
                        <Link
                          to="/admin/users"
                          className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-primary transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          Users
                        </Link>
                        <div className="border-t border-gray-700"></div>
                      </>
                    )}
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-primary transition-colors"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      Mon Profil
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsDropdownOpen(false);
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors"
                    >
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="text-gray-300 hover:text-primary transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-gray-300 hover:text-primary transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-dark border-t border-dark-card">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                    isActive(link.path)
                      ? 'text-primary bg-gray-800'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-primary'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
