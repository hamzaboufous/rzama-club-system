import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';

const SaveIcon = () => (<svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>);
const ClubIcon = () => (<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>);
const UserIcon = () => (<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>);
const LockIcon = () => (<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>);
const BellIcon = () => (<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>);
const GlobeIcon = () => (<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/></svg>);
const ImageIcon = () => (<svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>);

const TABS = [
  { key:'club',    label:'Club',           icon:<ClubIcon/> },
  { key:'profile', label:'Mon Profil',     icon:<UserIcon/> },
  { key:'security',label:'Sécurité',       icon:<LockIcon/> },
  { key:'notifs',  label:'Notifications',  icon:<BellIcon/> },
  { key:'site',    label:'Site Web',       icon:<GlobeIcon/> },
];

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('club');
  const [saving,    setSaving]    = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [success,   setSuccess]   = useState('');
  const [error,     setError]     = useState('');
  const [logoPreview, setLogoPreview] = useState(null);

  const [club, setClub] = useState({ name:'RZAMA FC', founded:'2010', city:'Agadir', country:'Maroc', email:'contact@rzama-fc.com', phone:'+212 6 00 00 00 00', address:'Rue du Stade, Agadir', description:"Club de football professionnel basé à Agadir, fondé en 2010." });
  const [profile, setProfile] = useState({ name:'Admin RZAMA', email:'admin@rzama-fc.com', phone:'', bio:'' });
  const [passwords, setPasswords] = useState({ current:'', newPass:'', confirm:'' });
  const [notifs, setNotifs] = useState({ email_messages:true, email_users:true, email_matches:false, push_all:true });
  const [site, setSite] = useState({ maintenance:false, registration:true, show_scores:true, lang:'fr', timezone:'Africa/Casablanca' });

  // Load club settings on mount
  useEffect(() => {
    const loadClubSettings = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/admin/settings/club', { 
          headers: { Authorization: 'Bearer ' + token } 
        });
        const data = res.data?.data || {};
        setClub({
          name: data.club_name || 'RZAMA FC',
          founded: data.club_founded || '2010',
          city: data.club_city || 'Agadir',
          country: 'Maroc',
          email: data.club_email || 'contact@rzama-fc.com',
          phone: data.club_phone || '+212 6 00 00 00 00',
          address: data.club_address || 'Rue du Stade, Agadir',
          description: data.club_description || 'Club de football professionnel basé à Agadir.'
        });
        if (data.club_logo) {
          setLogoPreview(data.club_logo.startsWith('data:') ? data.club_logo : `data:image/png;base64,${data.club_logo}`);
        }
      } catch (err) {
        console.error('Error loading club settings:', err);
        setError('Erreur lors du chargement des paramètres');
        setTimeout(() => setError(''), 3000);
      } finally {
        setLoading(false);
      }
    };
    if (activeTab === 'club') {
      loadClubSettings();
    }
  }, [activeTab]);

  const saveClub = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        club_name: club.name,
        club_founded: club.founded,
        club_city: club.city,
        club_email: club.email,
        club_phone: club.phone,
        club_address: club.address,
        club_description: club.description,
        club_logo: logoPreview || null
      };
      await axios.post('/admin/settings/club', payload, { 
        headers: { Authorization: 'Bearer ' + token } 
      });
      setSuccess('Paramètres sauvegardés!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving club settings:', err);
      setError('Erreur lors de la sauvegarde');
      setTimeout(() => setError(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const save = async (type, data) => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      let url = `/settings/${type}`;
      let method = 'post';
      
      // Fix endpoints to use correct Laravel routes
      if (type === 'profile') {
        url = '/profile/update';
      } else if (type === 'password') {
        url = '/profile/password';
        method = 'put';
      } else if (type === 'notifications' || type === 'site') {
        // These routes don't exist yet, show error for now
        setError('Cette fonctionnalité n\'est pas encore disponible');
        setTimeout(()=>setError(''),3000);
        setSaving(false);
        return;
      }
      
      if (method === 'put') {
        await axios.put(url, data, { headers:{ Authorization:'Bearer '+token } });
      } else {
        await axios.post(url, data, { headers:{ Authorization:'Bearer '+token } });
      }
      
      setSuccess('Paramètres sauvegardés!');
      setTimeout(()=>setSuccess(''),3000);
    } catch (err) { 
      setError(err.response?.data?.message || 'Erreur sauvegarde'); 
      setTimeout(()=>setError(''),3000); 
    }
    finally { setSaving(false); }
  };

  const handleLogoChange = e => {
    const f = e.target.files?.[0];
    if (f) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoPreview(event.target.result);
      };
      reader.readAsDataURL(f);
    }
  };

  const inp = (extra={}) => ({ width:'100%', padding:'10px 14px', backgroundColor:'#f8f9fa', border:'1.5px solid #e9ecef', borderRadius:6, color:'#1a1a2e', fontSize:13, outline:'none', fontFamily:"'Inter',sans-serif", ...extra });
  const lbl = { display:'block', color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:6 };
  const section = (title, desc) => (
    <div style={{ marginBottom:8 }}>
      <p style={{ fontWeight:800, color:'#1a1a2e', fontSize:15 }}>{title}</p>
      {desc && <p style={{ color:'#adb5bd', fontSize:12, marginTop:2 }}>{desc}</p>}
    </div>
  );
  const Toggle = ({ checked, onChange, label }) => (
    <label style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 0', borderBottom:'1px solid #f1f3f5', cursor:'pointer' }}>
      <span style={{ color:'#495057', fontSize:13, fontWeight:600 }}>{label}</span>
      <div onClick={onChange} style={{ width:44, height:24, borderRadius:12, backgroundColor:checked?'#e8003d':'#dee2e6', position:'relative', cursor:'pointer', transition:'background .2s', flexShrink:0 }}>
        <div style={{ width:18, height:18, borderRadius:'50%', backgroundColor:'#fff', position:'absolute', top:3, left:checked?23:3, transition:'left .2s', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }}/>
      </div>
    </label>
  );

  return (
    <>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} .st-tab:hover{background:#f8f9fa!important;color:#1a1a2e!important;}`}</style>

      <div style={{ padding:'28px 32px', backgroundColor:'#f0f2f5', minHeight:'100vh', fontFamily:"'Inter',sans-serif" }}>

        {/* Header */}
        <div style={{ marginBottom:28 }}>
          <h1 style={{ fontSize:28, fontWeight:900, color:'#1a1a2e', marginBottom:5 }}>Paramètres</h1>
        </div>

        {/* Alerts */}
        {success && <div style={{ padding:'11px 16px', backgroundColor:'#d4edda', borderRadius:6, marginBottom:16, color:'#155724', fontWeight:600, border:'1px solid #c3e6cb' }}>✅ {success}</div>}
        {error   && <div style={{ padding:'11px 16px', backgroundColor:'#f8d7da', borderRadius:6, marginBottom:16, color:'#721c24', fontWeight:600, border:'1px solid #f5c6cb' }}>❌ {error}</div>}

        <div style={{ display:'grid', gridTemplateColumns:'220px 1fr', gap:20, alignItems:'start' }}>

          {/* Sidebar tabs */}
          <div style={{ backgroundColor:'#fff', borderRadius:12, padding:'10px', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' }}>
            {TABS.map(t => (
              <button key={t.key} className="st-tab"
                onClick={() => setActiveTab(t.key)}
                style={{
                  width:'100%', display:'flex', alignItems:'center', gap:10,
                  padding:'11px 14px', border:'none', borderRadius:8,
                  backgroundColor: activeTab===t.key ? '#fff4f4' : 'transparent',
                  color: activeTab===t.key ? '#e8003d' : '#868e96',
                  fontWeight:700, fontSize:13, cursor:'pointer', textAlign:'left',
                  marginBottom:2, transition:'all .15s',
                  borderLeft: activeTab===t.key ? '3px solid #e8003d' : '3px solid transparent',
                }}>
                <span style={{ opacity: activeTab===t.key ? 1 : 0.6 }}>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>

          {/* Content panel */}
          <div style={{ backgroundColor:'#fff', borderRadius:12, boxShadow:'0 1px 6px rgba(0,0,0,0.06)', overflow:'hidden' }}>

            {/* ── CLUB ── */}
            {activeTab==='club' && (
              <div>
                <div style={{ padding:'20px 28px', borderBottom:'1px solid #f1f3f5' }}>
                  {section('Informations du Club','Informations générales affichées sur le site.')}
                </div>
                <div style={{ padding:'24px 28px' }}>
                  {loading && (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px 0' }}>
                      <div style={{ width: 24, height: 24, border: '3px solid #f3f3f3', borderTop: '3px solid #e8003d', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    </div>
                  )}
                  {!loading && (
                    <>
                  {/* Logo */}
                  <div style={{ marginBottom:24 }}>
                    <label style={lbl}>Logo du Club</label>
                    <div style={{ display:'flex', alignItems:'center', gap:16 }}>
                      <div style={{ width:72, height:72, borderRadius:12, backgroundColor:'#f1f3f5', border:'2px dashed #dee2e6', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
                        {logoPreview
                          ? <img src={logoPreview} alt="logo" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                          : <ImageIcon/>
                        }
                      </div>
                      <label style={{ padding:'8px 18px', backgroundColor:'#f1f3f5', color:'#495057', borderRadius:6, fontSize:12, cursor:'pointer', border:'1px solid #dee2e6', fontWeight:600 }}>
                        Changer le logo
                        <input type="file" accept="image/*" onChange={handleLogoChange} style={{ display:'none' }}/>
                      </label>
                    </div>
                  </div>

                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                    <div style={{ gridColumn:'1/-1' }}>
                      <label style={lbl}>Nom du Club *</label>
                      <input value={club.name} onChange={e=>setClub(p=>({...p,name:e.target.value}))} style={inp()}/>
                    </div>
                    <div>
                      <label style={lbl}>Année de Fondation</label>
                      <input value={club.founded} onChange={e=>setClub(p=>({...p,founded:e.target.value}))} style={inp()}/>
                    </div>
                    <div>
                      <label style={lbl}>Ville</label>
                      <input value={club.city} onChange={e=>setClub(p=>({...p,city:e.target.value}))} style={inp()}/>
                    </div>
                    <div>
                      <label style={lbl}>Email de Contact</label>
                      <input type="email" value={club.email} onChange={e=>setClub(p=>({...p,email:e.target.value}))} style={inp()}/>
                    </div>
                    <div>
                      <label style={lbl}>Téléphone</label>
                      <input value={club.phone} onChange={e=>setClub(p=>({...p,phone:e.target.value}))} style={inp()}/>
                    </div>
                    <div style={{ gridColumn:'1/-1' }}>
                      <label style={lbl}>Adresse</label>
                      <input value={club.address} onChange={e=>setClub(p=>({...p,address:e.target.value}))} style={inp()}/>
                    </div>
                    <div style={{ gridColumn:'1/-1' }}>
                      <label style={lbl}>Description</label>
                      <textarea value={club.description} onChange={e=>setClub(p=>({...p,description:e.target.value}))} rows={3}
                        style={{ ...inp(), resize:'vertical', lineHeight:1.6 }}/>
                    </div>
                  </div>

                  <div style={{ marginTop:24, display:'flex', justifyContent:'flex-end' }}>
                    <button onClick={saveClub} disabled={saving}
                      style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 28px', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 14px rgba(232,0,61,0.35)', opacity:saving?0.7:1 }}>
                      {saving ? <div style={{ width:14,height:14,border:'2px solid #fff',borderTop:'2px solid transparent',borderRadius:'50%',animation:'spin 1s linear infinite' }}/> : <SaveIcon/>}
                      {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                    </button>
                  </div>
                  </>
                  )}
                </div>
              </div>
            )}

            {/* ── PROFILE ── */}
            {activeTab==='profile' && (
              <div>
                <div style={{ padding:'20px 28px', borderBottom:'1px solid #f1f3f5' }}>
                  {section('Mon Profil','Informations de votre compte administrateur.')}
                </div>
                <div style={{ padding:'24px 28px' }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                    <div style={{ gridColumn:'1/-1' }}>
                      <label style={lbl}>Nom complet</label>
                      <input value={profile.name} onChange={e=>setProfile(p=>({...p,name:e.target.value}))} style={inp()}/>
                    </div>
                    <div>
                      <label style={lbl}>Email</label>
                      <input type="email" value={profile.email} onChange={e=>setProfile(p=>({...p,email:e.target.value}))} style={inp()}/>
                    </div>
                    <div>
                      <label style={lbl}>Téléphone</label>
                      <input value={profile.phone} onChange={e=>setProfile(p=>({...p,phone:e.target.value}))} style={inp()} placeholder="+212 6 00 00 00 00"/>
                    </div>
                    <div style={{ gridColumn:'1/-1' }}>
                      <label style={lbl}>Bio</label>
                      <textarea value={profile.bio} onChange={e=>setProfile(p=>({...p,bio:e.target.value}))} rows={3}
                        style={{ ...inp(), resize:'vertical', lineHeight:1.6 }} placeholder="Courte description..."/>
                    </div>
                  </div>
                  <div style={{ marginTop:24, display:'flex', justifyContent:'flex-end' }}>
                    <button onClick={() => save('profile', profile)} disabled={saving}
                      style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 28px', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 14px rgba(232,0,61,0.35)' }}>
                      <SaveIcon/> Sauvegarder
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── SECURITY ── */}
            {activeTab==='security' && (
              <div>
                <div style={{ padding:'20px 28px', borderBottom:'1px solid #f1f3f5' }}>
                  {section('Sécurité','Changez votre mot de passe et gérez l\'accès.')}
                </div>
                <div style={{ padding:'24px 28px' }}>
                  <div style={{ display:'grid', gap:16, maxWidth:400 }}>
                    {[
                      { label:'Mot de passe actuel',     key:'current',  type:'password' },
                      { label:'Nouveau mot de passe',    key:'newPass',  type:'password' },
                      { label:'Confirmer le mot de passe',key:'confirm', type:'password' },
                    ].map(f => (
                      <div key={f.key}>
                        <label style={lbl}>{f.label}</label>
                        <input type={f.type} value={passwords[f.key]} onChange={e=>setPasswords(p=>({...p,[f.key]:e.target.value}))} style={inp()} placeholder="••••••••"/>
                      </div>
                    ))}
                  </div>

                  {passwords.newPass && passwords.confirm && passwords.newPass !== passwords.confirm && (
                    <p style={{ color:'#e8003d', fontSize:12, marginTop:8, fontWeight:600 }}>⚠️ Les mots de passe ne correspondent pas</p>
                  )}

                  {/* Password strength */}
                  {passwords.newPass && (
                    <div style={{ marginTop:12, maxWidth:400 }}>
                      <div style={{ display:'flex', gap:4 }}>
                        {[1,2,3,4].map(i => (
                          <div key={i} style={{ flex:1, height:4, borderRadius:2, backgroundColor: passwords.newPass.length >= i*4 ? (passwords.newPass.length>=16?'#22c55e':passwords.newPass.length>=8?'#f59e0b':'#e8003d') : '#e9ecef' }}/>
                        ))}
                      </div>
                      <p style={{ color:'#adb5bd', fontSize:11, marginTop:4 }}>
                        Force: {passwords.newPass.length < 6 ? 'Faible' : passwords.newPass.length < 10 ? 'Moyen' : passwords.newPass.length < 16 ? 'Bon' : 'Excellent'}
                      </p>
                    </div>
                  )}

                  <div style={{ marginTop:24 }}>
                    <button onClick={() => save('password', passwords)} disabled={saving || (passwords.newPass!==passwords.confirm)}
                      style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 28px', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 14px rgba(232,0,61,0.35)', opacity:(passwords.newPass!==passwords.confirm)?0.5:1 }}>
                      <SaveIcon/> Changer le mot de passe
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── NOTIFICATIONS ── */}
            {activeTab==='notifs' && (
              <div>
                <div style={{ padding:'20px 28px', borderBottom:'1px solid #f1f3f5' }}>
                  {section('Notifications','Choisissez quand et comment recevoir des alertes.')}
                </div>
                <div style={{ padding:'24px 28px' }}>
                  <p style={{ color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:16 }}>EMAIL</p>
                  <Toggle checked={notifs.email_messages} onChange={()=>setNotifs(p=>({...p,email_messages:!p.email_messages}))} label="Nouveaux messages des visiteurs"/>
                  <Toggle checked={notifs.email_users}    onChange={()=>setNotifs(p=>({...p,email_users:!p.email_users}))}    label="Nouvelles inscriptions utilisateurs"/>
                  <Toggle checked={notifs.email_matches}  onChange={()=>setNotifs(p=>({...p,email_matches:!p.email_matches}))}  label="Rappels de matchs"/>

                  <p style={{ color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', margin:'24px 0 16px' }}>PUSH</p>
                  <Toggle checked={notifs.push_all} onChange={()=>setNotifs(p=>({...p,push_all:!p.push_all}))} label="Activer toutes les notifications push"/>

                  <div style={{ marginTop:24, display:'flex', justifyContent:'flex-end' }}>
                    <button onClick={() => save('notifications', notifs)} disabled={saving}
                      style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 28px', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 14px rgba(232,0,61,0.35)' }}>
                      <SaveIcon/> Sauvegarder
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── SITE ── */}
            {activeTab==='site' && (
              <div>
                <div style={{ padding:'20px 28px', borderBottom:'1px solid #f1f3f5' }}>
                  {section('Paramètres du Site','Configuration générale du site public.')}
                </div>
                <div style={{ padding:'24px 28px' }}>
                  <p style={{ color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:16 }}>ACCÈS</p>
                  <Toggle checked={site.maintenance}  onChange={()=>setSite(p=>({...p,maintenance:!p.maintenance}))}  label="Mode maintenance (site hors ligne)"/>
                  <Toggle checked={site.registration} onChange={()=>setSite(p=>({...p,registration:!p.registration}))} label="Autoriser les inscriptions"/>
                  <Toggle checked={site.show_scores}  onChange={()=>setSite(p=>({...p,show_scores:!p.show_scores}))}  label="Afficher les scores en temps réel"/>

                  <p style={{ color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', margin:'24px 0 16px' }}>LANGUE & FUSEAU HORAIRE</p>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, maxWidth:480 }}>
                    <div>
                      <label style={lbl}>Langue</label>
                      <select value={site.lang} onChange={e=>setSite(p=>({...p,lang:e.target.value}))}
                        style={{ ...inp(), cursor:'pointer', appearance:'none' }}>
                        <option value="fr">Français</option>
                        <option value="ar">Arabe</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                    <div>
                      <label style={lbl}>Fuseau Horaire</label>
                      <select value={site.timezone} onChange={e=>setSite(p=>({...p,timezone:e.target.value}))}
                        style={{ ...inp(), cursor:'pointer', appearance:'none' }}>
                        <option value="Africa/Casablanca">Casablanca (GMT+1)</option>
                        <option value="Europe/Paris">Paris (GMT+2)</option>
                        <option value="UTC">UTC</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ marginTop:24, display:'flex', justifyContent:'flex-end' }}>
                    <button onClick={() => save('site', site)} disabled={saving}
                      style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 28px', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:700, fontSize:13, cursor:'pointer', boxShadow:'0 4px 14px rgba(232,0,61,0.35)' }}>
                      <SaveIcon/> Sauvegarder
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSettings;