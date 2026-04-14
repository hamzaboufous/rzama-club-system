import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import { useNavigate } from 'react-router-dom';

/* ── auth helper ── */
const authHeader = () => ({ Authorization: 'Bearer ' + localStorage.getItem('token') });

/* ── SVG Icons ── */
const UserIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
  </svg>
);
const MailIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
  </svg>
);
const PhoneIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13 2.257a1 1 0 001.21.502l4.493-1.498a1 1 0 00.684-.949V5a2 2 0 00-2-2h-3zM3 8a1 1 0 011-1h1a1 1 0 110 2h-1a1 1 0 01-1-1zM8 16a1 1 0 011-1h1a1 1 0 110 2h-1a1 1 0 01-1-1z"/>
  </svg>
);
const LockIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
  </svg>
);
const CameraIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h7.86a2 2 0 011.664.89l.812 1.22A2 2 0 0119.07 6H21a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
  </svg>
);

/* ── Profile Component ── */
const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    current_password: '',
    new_password: '',
    confirm_new_password: '',
    photo: null
  });
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/profile', { headers: authHeader() });
      setUser(res.data);
      setFormData({
        name: res.data.name || '',
        email: res.data.email || '',
        phone: res.data.phone || '',
        current_password: '',
        new_password: '',
        confirm_new_password: '',
        photo: null
      });
      setPhotoPreview(res.data.photo_url || null);
    } catch (e) {
      setError('Erreur chargement profil');
    } finally {
      setLoading(false);
    }
  };

  const handleInput = (e) => {
    const { name, value, files } = e.target;
    if (name === 'photo' && files?.[0]) {
      setFormData(prev => ({ ...prev, photo: files[0] }));
      setPhotoPreview(URL.createObjectURL(files[0]));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const formDataToSend = new FormData();
      
      // Append all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === 'photo' && value) {
          formDataToSend.append(key, value);
        } else if (value && key !== 'confirm_new_password') {
          formDataToSend.append(key, value);
        }
      });

      await axios.post('/profile/update', formDataToSend, { 
        headers: { 
          Authorization: 'Bearer ' + localStorage.getItem('token'),
          'Content-Type': 'multipart/form-data' 
        } 
      });

      setSuccess('Profil mis à jour avec succès!');
      setTimeout(() => setSuccess(''), 3000);
      
      // Reset password fields
      setFormData(prev => ({
        ...prev,
        current_password: '',
        new_password: '',
        confirm_new_password: ''
      }));
      
      // Refresh profile data
      fetchProfile();
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur mise à jour profil');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer votre compte? Cette action est irréversible.')) {
      return;
    }

    try {
      await axios.delete('/profile', { headers: authHeader() });
      localStorage.removeItem('token');
      navigate('/');
    } catch (e) {
      setError('Erreur suppression compte');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      'admin': { bg: '#e8003d', color: '#fff', label: 'ADMIN' },
      'user': { bg: '#1a1a2e', color: '#fff', label: 'MEMBRE' },
      'parent': { bg: '#1a1a2e', color: '#fff', label: 'MEMBRE' }
    };
    return roleConfig[role] || roleConfig['user'];
  };

  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#e8003d', fontSize: 14, fontWeight: 600 }}>Chargement du profil...</div>
      </div>
    );
  }

  const roleBadge = getRoleBadge(user?.role);

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', fontFamily: "'Inter', sans-serif" }}>
        
        {/* Profile Header */}
        <div style={{ 
          backgroundColor: '#1a1a2e', 
          padding: '40px 20px', 
          borderBottom: '1px solid #2a2a2a',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Background Pattern */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 50%, rgba(232, 0, 61, 0.1) 0%, transparent 50%)',
            pointerEvents: 'none'
          }} />
          
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 30, position: 'relative', zIndex: 1 }}>
            {/* Avatar */}
            <div style={{ position: 'relative' }}>
              <div style={{ 
                width: 100, 
                height: 100, 
                borderRadius: '50%', 
                overflow: 'hidden', 
                border: '3px solid #e8003d',
                backgroundColor: '#2a2a2a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {photoPreview || user?.photo_url ? (
                  <img 
                    src={photoPreview || user?.photo_url} 
                    alt={user?.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ color: '#fff', fontSize: 32, fontWeight: 900 }}>
                    {getInitials(user?.name)}
                  </span>
                )}
              </div>
              {/* Online Indicator */}
              <div style={{
                position: 'absolute',
                bottom: 5,
                right: 5,
                width: 20,
                height: 20,
                borderRadius: '50%',
                backgroundColor: '#4caf50',
                border: '3px solid #1a1a2e'
              }} />
            </div>

            {/* User Info */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 15, marginBottom: 10 }}>
                <h1 style={{ 
                  color: '#fff', 
                  fontSize: 28, 
                  fontWeight: 900, 
                  margin: 0,
                  letterSpacing: '-0.5px'
                }}>
                  {user?.name}
                </h1>
                <span style={{
                  padding: '6px 12px',
                  backgroundColor: roleBadge.bg,
                  color: roleBadge.color,
                  borderRadius: 20,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.5px'
                }}>
                  {roleBadge.label}
                </span>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, color: '#adb5bd', fontSize: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <MailIcon />
                  <span>{user?.email}</span>
                </div>
                {user?.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <PhoneIcon />
                    <span>{user?.phone}</span>
                  </div>
                )}
              </div>
              
              <div style={{ color: '#868e96', fontSize: 12, marginTop: 5 }}>
                Membre depuis {new Date(user?.created_at).toLocaleDateString('fr-FR', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 20px', display: 'grid', gridTemplateColumns: '1fr 350px', gap: 40 }}>
          
          {/* Edit Profile Form */}
          <div style={{ backgroundColor: '#1a1a2e', borderRadius: 12, padding: 30, border: '1px solid #2a2a2a' }}>
            <h2 style={{ 
              color: '#fff', 
              fontSize: 20, 
              fontWeight: 900, 
              marginBottom: 30,
              letterSpacing: '-0.5px'
            }}>
              Modifier mon profil
            </h2>

            {success && (
              <div style={{ 
                padding: '12px 16px', 
                backgroundColor: '#d4edda', 
                border: '1px solid #c3e6cb', 
                borderRadius: 6, 
                color: '#155724', 
                fontSize: 13, 
                fontWeight: 600, 
                marginBottom: 20 
              }}>
                ✓ {success}
              </div>
            )}
            
            {error && (
              <div style={{ 
                padding: '12px 16px', 
                backgroundColor: '#f8d7da', 
                border: '1px solid #f5c6cb', 
                borderRadius: 6, 
                color: '#721c24', 
                fontSize: 13, 
                fontWeight: 600, 
                marginBottom: 20 
              }}>
                ✗ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Name */}
              <div>
                <label style={{ 
                  display: 'block', 
                  color: '#adb5bd', 
                  fontSize: 12, 
                  fontWeight: 600, 
                  marginBottom: 8,
                  letterSpacing: '0.5px'
                }}>
                  NOM COMPLET
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInput}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: '#0a0a0a',
                    border: '1px solid #2a2a2a',
                    borderRadius: 6,
                    color: '#fff',
                    fontSize: 14,
                    outline: 'none',
                    transition: 'border-color 0.15s'
                  }}
                  onFocus={e => e.target.style.borderColor = '#e8003d'}
                  onBlur={e => e.target.style.borderColor = '#2a2a2a'}
                />
              </div>

              {/* Email */}
              <div>
                <label style={{ 
                  display: 'block', 
                  color: '#adb5bd', 
                  fontSize: 12, 
                  fontWeight: 600, 
                  marginBottom: 8,
                  letterSpacing: '0.5px'
                }}>
                  EMAIL
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInput}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: '#0a0a0a',
                    border: '1px solid #2a2a2a',
                    borderRadius: 6,
                    color: '#fff',
                    fontSize: 14,
                    outline: 'none',
                    transition: 'border-color 0.15s'
                  }}
                  onFocus={e => e.target.style.borderColor = '#e8003d'}
                  onBlur={e => e.target.style.borderColor = '#2a2a2a'}
                />
              </div>

              {/* Phone */}
              <div>
                <label style={{ 
                  display: 'block', 
                  color: '#adb5bd', 
                  fontSize: 12, 
                  fontWeight: 600, 
                  marginBottom: 8,
                  letterSpacing: '0.5px'
                }}>
                  TÉLÉPHONE
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInput}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: '#0a0a0a',
                    border: '1px solid #2a2a2a',
                    borderRadius: 6,
                    color: '#fff',
                    fontSize: 14,
                    outline: 'none',
                    transition: 'border-color 0.15s'
                  }}
                  onFocus={e => e.target.style.borderColor = '#e8003d'}
                  onBlur={e => e.target.style.borderColor = '#2a2a2a'}
                />
              </div>

              {/* Password Section */}
              <div style={{ border: '1px solid #2a2a2a', borderRadius: 6, padding: 20, backgroundColor: '#0a0a0a' }}>
                <h3 style={{ 
                  color: '#fff', 
                  fontSize: 14, 
                  fontWeight: 700, 
                  marginBottom: 15,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <LockIcon />
                  CHANGER LE MOT DE PASSE
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
                  <div>
                    <label style={{ 
                      display: 'block', 
                      color: '#adb5bd', 
                      fontSize: 11, 
                      fontWeight: 600, 
                      marginBottom: 6,
                      letterSpacing: '0.5px'
                    }}>
                      MOT DE PASSE ACTUEL
                    </label>
                    <input
                      type="password"
                      name="current_password"
                      value={formData.current_password}
                      onChange={handleInput}
                      placeholder="Confirmer les changements"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        backgroundColor: '#1a1a2e',
                        border: '1px solid #2a2a2a',
                        borderRadius: 4,
                        color: '#fff',
                        fontSize: 13,
                        outline: 'none'
                      }}
                    />
                  </div>
                  
                  <div>
                    <label style={{ 
                      display: 'block', 
                      color: '#adb5bd', 
                      fontSize: 11, 
                      fontWeight: 600, 
                      marginBottom: 6,
                      letterSpacing: '0.5px'
                    }}>
                      NOUVEAU MOT DE PASSE
                    </label>
                    <input
                      type="password"
                      name="new_password"
                      value={formData.new_password}
                      onChange={handleInput}
                      placeholder="Laisser vide pour ne pas changer"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        backgroundColor: '#1a1a2e',
                        border: '1px solid #2a2a2a',
                        borderRadius: 4,
                        color: '#fff',
                        fontSize: 13,
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginTop: 15 }}>
                  <label style={{ 
                    display: 'block', 
                    color: '#adb5bd', 
                    fontSize: 11, 
                    fontWeight: 600, 
                    marginBottom: 6,
                    letterSpacing: '0.5px'
                  }}>
                    CONFIRMER NOUVEAU MOT DE PASSE
                  </label>
                  <input
                    type="password"
                    name="confirm_new_password"
                    value={formData.confirm_new_password}
                    onChange={handleInput}
                    placeholder="Confirmer le nouveau mot de passe"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      backgroundColor: '#1a1a2e',
                      border: '1px solid #2a2a2a',
                      borderRadius: 4,
                      color: '#fff',
                      fontSize: 13,
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <label style={{ 
                  display: 'block', 
                  color: '#adb5bd', 
                  fontSize: 12, 
                  fontWeight: 600, 
                  marginBottom: 8,
                  letterSpacing: '0.5px'
                }}>
                  PHOTO DE PROFIL
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    overflow: 'hidden', 
                    border: '2px solid #2a2a2a',
                    backgroundColor: '#0a0a0a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {photoPreview ? (
                      <img 
                        src={photoPreview} 
                        alt="Preview" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <CameraIcon style={{ color: '#868e96' }} />
                    )}
                  </div>
                  <div>
                    <input
                      type="file"
                      name="photo"
                      accept="image/*"
                      onChange={handleInput}
                      id="photo-upload"
                      style={{ display: 'none' }}
                    />
                    <label
                      htmlFor="photo-upload"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '10px 16px',
                        backgroundColor: '#2a2a2a',
                        border: '1px solid #3a3a3a',
                        borderRadius: 6,
                        color: '#fff',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.backgroundColor = '#e8003d';
                        e.currentTarget.style.borderColor = '#e8003d';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.backgroundColor = '#2a2a2a';
                        e.currentTarget.style.borderColor = '#3a3a3a';
                      }}
                    >
                      <CameraIcon />
                      Choisir une photo
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '14px 24px',
                  backgroundColor: saving ? '#868e96' : '#e8003d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: saving ? 'default' : 'pointer',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                  transition: 'all 0.15s',
                  boxShadow: '0 4px 14px rgba(232, 0, 61, 0.35)'
                }}
              >
                {saving ? 'SAUVEGARDE...' : 'SAUVEGARDER'}
              </button>
            </form>
          </div>

          {/* Danger Zone */}
          <div style={{ backgroundColor: '#1a1a2e', borderRadius: 12, padding: 30, border: '1px solid #2a2a2a' }}>
            
            
            <div style={{ 
              padding: 20, 
              backgroundColor: 'rgba(232, 0, 61, 0.1)', 
              border: '1px solid rgba(232, 0, 61, 0.3)', 
              borderRadius: 8,
              marginBottom: 20
            }}>
             
            </div>

            <button
              onClick={handleDeleteAccount}
              style={{
                width: '100%',
                padding: '14px 24px',
                backgroundColor: 'transparent',
                color: '#e8003d',
                border: '2px solid #e8003d',
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.backgroundColor = '#e8003d';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#e8003d';
              }}
            >
              <TrashIcon style={{ marginRight: 8 }} />
              Supprimer mon compte
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;
