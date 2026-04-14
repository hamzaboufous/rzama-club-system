import React, { useState, useEffect, useRef } from 'react';
import axios from '../../api/axios';

const EditIcon = () => (<svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>);
const EyeIcon = () => (<svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>);
const PinIcon = () => (<svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>);
const ChevronIcon = ({ dir = 'right' }) => (<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ transform: dir === 'left' ? 'rotate(180deg)' : 'none' }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>);
const PlusIcon = () => (<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>);
const UploadIcon = () => (<svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>);
const CalendarIcon = () => (<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>);
const ClockIcon = () => (<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>);
const TrophyIcon = () => (<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>);

const statusCfg = {
  'A venir':  { bg:'#fff7ed', color:'#c2410c', border:'#fed7aa', label:'À venir',  dot:'#f97316' },
  'En cours': { bg:'#fef9c3', color:'#a16207', border:'#fde68a', label:'En cours', dot:'#eab308' },
  'Terminé':  { bg:'#f0fdf4', color:'#15803d', border:'#bbf7d0', label:'Terminé',  dot:'#22c55e' },
};

const LogoUpload = ({ label, value, onChange, placeholder = 'Logo' }) => {
  const fileRef = useRef();
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
  };
  return (
    <div>
      <label style={{ display:'block', color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:8 }}>{label}</label>
      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
        <div onClick={() => fileRef.current.click()} style={{ width:64, height:64, borderRadius:12, border: value ? '2px solid #e9ecef' : '2px dashed #dee2e6', backgroundColor:'#f8f9fa', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', overflow:'hidden', flexShrink:0 }}>
          {value ? <img src={value} alt={placeholder} style={{ width:'100%', height:'100%', objectFit:'contain' }}/> : <div style={{ textAlign:'center' }}><UploadIcon/><p style={{ color:'#adb5bd', fontSize:9, marginTop:4, fontWeight:600 }}>UPLOAD</p></div>}
        </div>
        <div style={{ flex:1 }}>
          <button type="button" onClick={() => fileRef.current.click()} style={{ width:'100%', padding:'9px 14px', backgroundColor:'#f8f9fa', border:'1.5px dashed #dee2e6', borderRadius:6, color:'#868e96', fontSize:12, fontWeight:600, cursor:'pointer', textAlign:'left', display:'flex', alignItems:'center', gap:8 }}>
            <UploadIcon/> {value ? 'Changer le logo' : 'Choisir une image...'}
          </button>
          {value && <button type="button" onClick={() => onChange('')} style={{ marginTop:6, padding:'4px 10px', backgroundColor:'transparent', border:'1px solid #ffe3e3', borderRadius:4, color:'#e8003d', fontSize:11, cursor:'pointer', fontWeight:600 }}>× Supprimer</button>}
          <p style={{ color:'#ced4da', fontSize:10, marginTop:5 }}>PNG, JPG, SVG · Max 2MB</p>
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display:'none' }}/>
    </div>
  );
};

const getTeamInfo = (name) => {
  const db = [
    { keys:['wydad','wac'], flag:'🇲🇦', country:'Casablanca, Maroc', color:'#cc0000' },
    { keys:['raja','rca'], flag:'🇲🇦', country:'Casablanca, Maroc', color:'#006600' },
    { keys:['far'], flag:'🇲🇦', country:'Rabat, Maroc', color:'#cc0000' },
    { keys:['fus'], flag:'🇲🇦', country:'Rabat, Maroc', color:'#ff6600' },
    { keys:['hassania'], flag:'🇲🇦', country:'Agadir, Maroc', color:'#ff8800' },
    { keys:['wadnoun'], flag:'🇲🇦', country:'Guelmim, Maroc', color:'#006699' },
    { keys:['jawharat'], flag:'🇲🇦', country:'Béni Mellal, Maroc', color:'#ffcc00' },
  ];
  const n = name?.toLowerCase() || '';
  return db.find(t => t.keys.some(k => n.includes(k))) || { flag:'🌍', country:'Maroc', color:'#868e96' };
};

const TABS = ['Tous', 'A venir', 'En cours', 'Terminés'];
const PER  = 4;

const AdminMatches = () => {
  const [matches,   setMatches]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [tab,       setTab]       = useState('Tous');
  const [page,      setPage]      = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [viewMatch, setViewMatch] = useState(null);
  const [editing,   setEditing]   = useState(null);
  const [error,     setError]     = useState('');
  const [success,   setSuccess]   = useState('');

  const blank = { opponent:'', venue:'', date:'', time:'', status:'A venir', score_home:'', score_away:'', competition:'Premier League', is_home: true, home_logo:'', opponent_logo:'' };
  const [form, setForm] = useState(blank);

  useEffect(() => { fetchMatches(); }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('/admin/matches', { headers:{ Authorization:'Bearer '+token } });
      setMatches(res.data.data || res.data);
    } catch (e) { setMatches([]); } finally { setLoading(false); }
  };

  const handleInput = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const openAdd = () => { setEditing(null); setForm(blank); setError(''); setShowModal(true); };
  const openEdit = m => {
    setEditing(m);
    setForm({
      opponent: m.opponent || '', venue: m.venue || m.location || '',
      date: m.date ? m.date.slice(0,10) : '', time: m.time || '',
      status: m.status || 'A venir',
      score_home: m.score_home !== null && m.score_home !== undefined ? String(m.score_home) : '',
      score_away: m.score_away !== null && m.score_away !== undefined ? String(m.score_away) : '',
      competition: m.competition || 'Premier League',
      is_home: m.is_home == 1 || m.is_home === true || m.is_home === 'true',
      home_logo: m.home_logo || '', opponent_logo: m.opponent_logo || '',
    });
    setError(''); setShowModal(true);
  };

  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    const payload = {
      opponent: form.opponent, venue: form.venue, location: form.venue,
      date: form.date, time: form.time, status: form.status,
      score_home: form.status !== 'A venir' ? (form.score_home || 0) : null,
      score_away: form.status !== 'A venir' ? (form.score_away || 0) : null,
      competition: form.competition, is_home: form.is_home === true ? 1 : 0,      home_logo: form.home_logo || null, opponent_logo: form.opponent_logo || null,
    };
    try {
      const token = localStorage.getItem('token');
      if (editing) {
        await axios.put(`/admin/matches/${editing.id}`, payload, { headers:{ Authorization:'Bearer '+token } });
        setSuccess('Match modifié!');
      } else {
        await axios.post('/admin/matches', payload, { headers:{ Authorization:'Bearer '+token } });
        setSuccess('Match ajouté!');
      }
      setShowModal(false); fetchMatches();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError(e.response?.data?.message || 'Erreur sauvegarde'); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Supprimer ce match?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/admin/matches/${id}`, { headers:{ Authorization:'Bearer '+token } });
      setSuccess('Match supprimé!'); fetchMatches();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError('Erreur suppression'); }
  };

  const filtered   = matches.filter(m => tab==='Tous' || m.status===tab || (tab==='Terminés' && m.status==='Terminé'));
  const totalPages = Math.ceil(filtered.length / PER);
  const paged      = filtered.slice((page-1)*PER, page*PER);

  const fmtDate = (d, t) => {
    if (!d) return { top:'—', bottom:'' };
    const dt = new Date(d);
    const isToday = dt.toDateString() === new Date().toDateString();
    return { top: isToday ? "Aujourd'hui" : `${dt.getDate()} ${dt.toLocaleString('fr-FR',{month:'long'}).charAt(0).toUpperCase()+dt.toLocaleString('fr-FR',{month:'long'}).slice(1)}`, bottom: t ? `${t} GMT+1` : '' };
  };
  const fmtDateLong = d => d ? new Date(d).toLocaleDateString('fr-FR',{ weekday:'long', day:'numeric', month:'long', year:'numeric' }) : '—';

  const inp = { width:'100%', padding:'10px 14px', backgroundColor:'#f8f9fa', border:'1.5px solid #e9ecef', borderRadius:6, color:'#1a1a2e', fontSize:13, outline:'none', fontFamily:'Inter, sans-serif', boxSizing:'border-box' };
  const lbl = { display:'block', color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:6, fontFamily:'Inter, sans-serif' };

  const LogoAvatar = ({ logo, name, size=34, bg='#f1f3f5', radius=8 }) => (
    <div style={{ width:size, height:size, borderRadius:radius, backgroundColor:bg, border:'1.5px solid #e9ecef', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', flexShrink:0 }}>
      {logo ? <img src={logo} alt={name} style={{ width:'100%', height:'100%', objectFit:'contain', padding:3 }}/> : <span style={{ fontWeight:900, color:'#adb5bd', fontSize:Math.floor(size*0.4) }}>{name?.substring(0,2).toUpperCase()||'??'}</span>}
    </div>
  );

  return (
    <>
      <style>{`
        .am-row:hover { background:#f8f9ff !important; }
        .am-tab:hover { background:#f1f3f5 !important; }
        .am-icon:hover { background:#f0f2f5 !important; }
        .am-page:hover { background:#f0f2f5 !important; }
        @keyframes spin { to { transform:rotate(360deg) } }
        @keyframes livePulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(1.6)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{ padding:'28px 32px', backgroundColor:'#f0f2f5', minHeight:'100vh', fontFamily:"'Inter',sans-serif" }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:28, fontWeight:900, color:'#1a1a2e', marginBottom:5 }}>Gestion des Matchs</h1>
            <p style={{ color:'#868e96', fontSize:14 }}>Gérez le calendrier et les résultats de la saison</p>
          </div>
          <button onClick={openAdd} style={{ display:'flex', alignItems:'center', gap:8, padding:'11px 22px', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:8, fontWeight:700, fontSize:14, cursor:'pointer', boxShadow:'0 4px 14px rgba(232,0,61,0.35)' }}>
            <PlusIcon/> Ajouter un match
          </button>
        </div>

        {success && <div style={{ padding:'11px 16px', backgroundColor:'#d4edda', borderRadius:6, marginBottom:16, color:'#155724', fontWeight:600, border:'1px solid #c3e6cb' }}>✅ {success}</div>}
        {error   && <div style={{ padding:'11px 16px', backgroundColor:'#f8d7da', borderRadius:6, marginBottom:16, color:'#721c24', fontWeight:600, border:'1px solid #f5c6cb' }}>❌ {error}</div>}

        <div style={{ backgroundColor:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' }}>
          <div style={{ display:'flex', gap:0, padding:'16px 20px 0', borderBottom:'1px solid #f1f3f5' }}>
            {TABS.map(t => {
              const key = t==='Terminés' ? 'Terminé' : t;
              const active = tab===key || tab===t;
              return (
                <button key={t} className="am-tab" onClick={() => { setTab(key); setPage(1); }}
                  style={{ padding:'9px 22px', border:'none', cursor:'pointer', fontWeight:active?700:500, fontSize:13, borderRadius:'6px 6px 0 0', backgroundColor:active?'#e8003d':'transparent', color:active?'#fff':'#868e96', transition:'all .15s', marginRight:4 }}>
                  {t}
                </button>
              );
            })}
          </div>

          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr style={{ borderBottom:'1.5px solid #f1f3f5' }}>
                {['DATE','ADVERSAIRE','LIEU','SCORE','STATUT','ACTIONS'].map(h => (
                  <th key={h} style={{ padding:'12px 20px', textAlign:'left', fontWeight:700, fontSize:11, color:'#adb5bd', letterSpacing:'1.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ padding:60, textAlign:'center' }}>
                  <div style={{ display:'inline-block', width:28, height:28, border:'3px solid #f0f0f0', borderTop:'3px solid #e8003d', borderRadius:'50%', animation:'spin 1s linear infinite' }}/>
                </td></tr>
              ) : paged.length===0 ? (
                <tr><td colSpan={6} style={{ padding:60, textAlign:'center', color:'#adb5bd', fontSize:14 }}>Aucun match trouvé</td></tr>
              ) : paged.map(m => {
                const sc = statusCfg[m.status] || statusCfg['A venir'];
                const dt = fmtDate(m.date, m.time);
                const venue = m.venue || m.location || '—';
                const hasScore = (m.score_home !== null && m.score_home !== undefined && m.score_home !== '') && m.status !== 'A venir';
                const isLive = m.status === 'En cours';
                return (
                  <tr key={m.id} className="am-row" style={{ borderBottom:'1px solid #f8f9fa', transition:'background .15s' }}>
                    <td style={{ padding:'14px 20px' }}>
                      <p style={{ fontWeight:800, color:'#1a1a2e', fontSize:14, marginBottom:2 }}>{dt.top}</p>
                      {dt.bottom && <p style={{ color:'#adb5bd', fontSize:11 }}>{dt.bottom}</p>}
                    </td>
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <LogoAvatar logo={m.home_logo} name="RZAMA" size={32} bg="#fff4f4" radius="50%"/>
                        <span style={{ color:'#adb5bd', fontSize:11, fontWeight:600 }}>VS</span>
                        <LogoAvatar logo={m.opponent_logo} name={m.opponent} size={32} bg="#f1f3f5" radius="50%"/>
                        <div style={{ marginLeft:4 }}>
                          <p style={{ fontWeight:700, color:'#1a1a2e', fontSize:13 }}>{m.opponent}</p>
                          <span style={{ fontSize:10, fontWeight:700, padding:'2px 7px', borderRadius:10, background: m.is_home ? 'rgba(232,0,61,0.1)' : 'rgba(22,163,74,0.1)', color: m.is_home ? '#e8003d' : '#16a34a' }}>
                            {m.is_home ? '🏠 Domicile' : '✈️ Extérieur'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5, color:'#868e96' }}>
                        <PinIcon/><span style={{ fontSize:12 }}>{venue}</span>
                      </div>
                    </td>
                    <td style={{ padding:'14px 20px' }}>
                      {hasScore ? (
                        <div style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'5px 14px', backgroundColor:'#1a1a2e', borderRadius:20 }}>
                          <span style={{ color:'#fff', fontWeight:900, fontSize:14 }}>{m.score_home}</span>
                          <span style={{ color:'#64748b', fontWeight:700, fontSize:12 }}>-</span>
                          <span style={{ color:'#fff', fontWeight:900, fontSize:14 }}>{m.score_away}</span>
                        </div>
                      ) : (
                        <span style={{ color:'#cbd5e1', fontSize:13, fontWeight:600, letterSpacing:'2px' }}>· · - · ·</span>
                      )}
                    </td>
                    <td style={{ padding:'14px 20px' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'5px 13px', backgroundColor:sc.bg, color:sc.color, border:`1px solid ${sc.border}`, borderRadius:20, fontSize:11, fontWeight:700 }}>
                        <span style={{ width:6, height:6, borderRadius:'50%', backgroundColor:sc.dot||sc.color, display:'inline-block', animation:isLive?'livePulse 1.5s infinite':'none' }}/>
                        {sc.label}
                      </span>
                    </td>
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', gap:8 }}>
                        <button className="am-icon" onClick={() => openEdit(m)} title="Modifier" style={{ width:30, height:30, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#868e96' }}><EditIcon/></button>
                        <button className="am-icon" onClick={() => setViewMatch(m)} title="Voir détails" style={{ width:30, height:30, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#868e96' }}><EyeIcon/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {totalPages > 0 && (
            <div style={{ padding:'14px 24px', borderTop:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <p style={{ color:'#868e96', fontSize:13 }}>
                <strong>{Math.min((page-1)*PER+1, filtered.length)}</strong> à <strong>{Math.min(page*PER, filtered.length)}</strong> sur <strong>{filtered.length}</strong> matchs
              </p>
              <div style={{ display:'flex', gap:5 }}>
                <button className="am-page" onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1} style={{ width:30, height:30, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:page===1?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:page===1?'#ced4da':'#495057' }}><ChevronIcon dir="left"/></button>
                {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
                  <button key={p} onClick={()=>setPage(p)} style={{ width:30, height:30, borderRadius:6, border:page===p?'none':'1px solid #e9ecef', cursor:'pointer', fontWeight:700, fontSize:13, backgroundColor:page===p?'#e8003d':'#fff', color:page===p?'#fff':'#495057' }}>{p}</button>
                ))}
                <button className="am-page" onClick={() => setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages} style={{ width:30, height:30, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:page===totalPages?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:page===totalPages?'#ced4da':'#495057' }}><ChevronIcon/></button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* VIEW MODAL */}
      {viewMatch && (() => {
        const m = viewMatch;
        const sc = statusCfg[m.status] || statusCfg['A venir'];
        const ti = getTeamInfo(m.opponent);
        const venue = m.venue || m.location || '—';
        const hasScore = (m.score_home !== null && m.score_home !== undefined && m.score_home !== '') && m.status !== 'A venir';
        const isWin  = hasScore && Number(m.score_home) > Number(m.score_away);
        const isDraw = hasScore && Number(m.score_home) === Number(m.score_away);
        const isLoss = hasScore && Number(m.score_home) < Number(m.score_away);
        return (
          <div onClick={() => setViewMatch(null)} style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.55)', zIndex:99999, display:'flex', alignItems:'center', justifyContent:'center', padding:20, backdropFilter:'blur(4px)' }}>
            <div onClick={e=>e.stopPropagation()} style={{ width:'100%', maxWidth:500, backgroundColor:'#fff', borderRadius:14, overflow:'hidden', boxShadow:'0 20px 60px rgba(0,0,0,0.2)', animation:'slideUp .2s ease', border:'1px solid #e9ecef' }}>
              <div style={{ padding:'20px 24px', borderBottom:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:36, height:36, borderRadius:8, backgroundColor:'#fff4f4', display:'flex', alignItems:'center', justifyContent:'center' }}><EyeIcon/></div>
                  <div>
                    <h2 style={{ color:'#1a1a2e', fontSize:16, fontWeight:900, marginBottom:2 }}>Détails du Match</h2>
                    <p style={{ color:'#adb5bd', fontSize:11 }}>{fmtDateLong(m.date)}</p>
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'5px 12px', backgroundColor:sc.bg, color:sc.color, border:`1px solid ${sc.border}`, borderRadius:20, fontSize:11, fontWeight:700 }}>
                    <span style={{ width:6, height:6, borderRadius:'50%', backgroundColor:sc.dot||sc.color }}/>
                    {sc.label}
                  </span>
                  {/* HOME/AWAY badge */}
                  <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'5px 12px', borderRadius:20, fontSize:11, fontWeight:700, background: m.is_home ? 'rgba(232,0,61,0.1)' : 'rgba(22,163,74,0.1)', color: m.is_home ? '#e8003d' : '#16a34a', border: `1px solid ${m.is_home ? 'rgba(232,0,61,0.25)' : 'rgba(22,163,74,0.25)'}` }}>
                    {m.is_home ? '🏠 Domicile' : '✈️ Extérieur'}
                  </span>
                  <button onClick={() => setViewMatch(null)} style={{ width:30, height:30, borderRadius:'50%', backgroundColor:'#f1f3f5', border:'none', color:'#495057', fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>×</button>
                </div>
              </div>

              <div style={{ padding:'28px 24px', backgroundColor:'#fafafa', borderBottom:'1px solid #f1f3f5' }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
                  <div style={{ textAlign:'center', flex:1 }}>
                    <div style={{ width:70, height:70, borderRadius:12, backgroundColor:'#fff4f4', border:'2px solid #fce4ec', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 10px', fontSize:28 }}>
                      {m.home_logo ? <img src={m.home_logo} alt="RZAMA FC" style={{ width:'100%', height:'100%', objectFit:'contain', padding:8 }}/> : '🇲🇦'}
                    </div>
                    <p style={{ fontWeight:900, color:'#1a1a2e', fontSize:14 }}>RZAMA FC</p>
                    <p style={{ color:'#adb5bd', fontSize:11, marginTop:2 }}>Agadir, Maroc</p>
                  </div>
                  <div style={{ textAlign:'center', minWidth:130 }}>
                    {hasScore ? (
                      <>
                        <div style={{ display:'inline-flex', alignItems:'center', gap:10, padding:'12px 22px', backgroundColor:'#1a1a2e', borderRadius:12, marginBottom:8 }}>
                          <span style={{ fontSize:36, fontWeight:900, color:isWin?'#22c55e':isDraw?'#fff':'#ef4444', lineHeight:1 }}>{m.score_home}</span>
                          <span style={{ color:'#4a5568', fontSize:20 }}>—</span>
                          <span style={{ fontSize:36, fontWeight:900, color:isLoss?'#22c55e':isDraw?'#fff':'#ef4444', lineHeight:1 }}>{m.score_away}</span>
                        </div>
                        <div style={{ display:'flex', justifyContent:'center', marginTop:8 }}>
                          <div style={{ display:'inline-flex', alignItems:'center', padding:'6px 16px', backgroundColor:isWin?'#22c55e':isDraw?'#f59e0b':'#ef4444', borderRadius:20 }}>
                            <span style={{ fontSize:12, fontWeight:900, color:'#fff', textTransform:'uppercase' }}>{isWin?'VICTOIRE':isDraw?'MATCH NUL':'DÉFAITE'}</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div style={{ padding:'14px 20px', backgroundColor:'#f1f3f5', borderRadius:10 }}>
                        <p style={{ fontSize:28, fontWeight:900, color:'#e8003d', letterSpacing:'4px', lineHeight:1 }}>VS</p>
                        <p style={{ color:'#adb5bd', fontSize:11, marginTop:6 }}>À venir</p>
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign:'center', flex:1 }}>
                    <div style={{ width:70, height:70, borderRadius:12, backgroundColor:'#f8f9fa', border:'2px solid #e9ecef', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 10px', fontSize:28 }}>
                      {m.opponent_logo ? <img src={m.opponent_logo} alt={m.opponent} style={{ width:'100%', height:'100%', objectFit:'contain', padding:8 }}/> : ti.flag}
                    </div>
                    <p style={{ fontWeight:900, color:'#1a1a2e', fontSize:14 }}>{m.opponent}</p>
                    <p style={{ color:'#adb5bd', fontSize:11, marginTop:2 }}>{ti.country}</p>
                  </div>
                </div>
              </div>

              <div style={{ padding:'20px 24px' }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                  {[
                    { icon:<CalendarIcon/>, label:'Date', value: fmtDateLong(m.date) },
                    { icon:<ClockIcon/>, label:'Heure', value: m.time ? `${m.time} GMT+1` : '—' },
                    { icon:<PinIcon/>, label:'Stade / Lieu', value: venue },
                    { icon:<TrophyIcon/>, label:'Compétition', value: m.competition || '—' },
                  ].map((d,i) => (
                    <div key={i} style={{ padding:'12px 14px', backgroundColor:'#f8f9fa', borderRadius:8, border:'1px solid #f1f3f5' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:5 }}>
                        <span style={{ color:'#e8003d' }}>{d.icon}</span>
                        <p style={{ color:'#adb5bd', fontSize:10, fontWeight:700, letterSpacing:'1.5px', textTransform:'uppercase' }}>{d.label}</p>
                      </div>
                      <p style={{ color:'#1a1a2e', fontSize:12, fontWeight:700 }}>{d.value}</p>
                    </div>
                  ))}
                </div>
                <div style={{ display:'flex', gap:10, marginTop:16 }}>
                  <button onClick={() => { setViewMatch(null); openEdit(m); }} style={{ flex:1, padding:'11px 0', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:700, fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:7 }}>
                    <EditIcon/> Modifier
                  </button>
                  <button onClick={() => { if(window.confirm('Supprimer?')){ handleDelete(m.id); setViewMatch(null); } }} style={{ padding:'11px 16px', backgroundColor:'#fff5f5', color:'#e8003d', border:'1px solid #ffe3e3', borderRadius:7, fontWeight:700, fontSize:13, cursor:'pointer' }}>🗑</button>
                  <button onClick={() => setViewMatch(null)} style={{ padding:'11px 18px', backgroundColor:'#f1f3f5', color:'#495057', border:'none', borderRadius:7, fontWeight:700, fontSize:13, cursor:'pointer' }}>Fermer</button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ADD/EDIT MODAL */}
      {showModal && (
        <div onClick={() => setShowModal(false)} style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.65)', zIndex:99999, display:'flex', alignItems:'center', justifyContent:'center', padding:20, backdropFilter:'blur(4px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:580, backgroundColor:'#fff', borderRadius:14, overflow:'hidden', maxHeight:'92vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.25)', border:'1px solid #e9ecef' }}>
            <div style={{ padding:'20px 26px', borderBottom:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <h2 style={{ color:'#1a1a2e', fontSize:18, fontWeight:900 }}>{editing ? '✏️ Modifier le match' : '+ Ajouter un match'}</h2>
              <button onClick={() => setShowModal(false)} style={{ width:32, height:32, borderRadius:'50%', backgroundColor:'#f1f3f5', border:'none', color:'#495057', fontSize:18, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>×</button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding:26 }}>
              {error && <div style={{ padding:'10px 14px', backgroundColor:'#f8d7da', border:'1px solid #f5c6cb', borderRadius:6, color:'#721c24', fontSize:13, marginBottom:16 }}>{error}</div>}

              {/* Logos */}
              <div style={{ marginBottom:24, padding:16, backgroundColor:'#f8f9fa', borderRadius:8, border:'1px solid #e9ecef' }}>
                <p style={{ margin:'0 0 12px 0', fontSize:12, fontWeight:700, color:'#495057', letterSpacing:'0.5px', textTransform:'uppercase' }}>🏟️ Logos des équipes</p>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
                  <LogoUpload label="RZAMA FC Logo" value={form.home_logo} onChange={v => setForm(p => ({ ...p, home_logo: v }))} placeholder="RZAMA FC" />
                  <LogoUpload label="Adversaire Logo" value={form.opponent_logo} onChange={v => setForm(p => ({ ...p, opponent_logo: v }))} placeholder={form.opponent || 'Adversaire'} />
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <div style={{ gridColumn:'1 / -1' }}>
                  <label style={lbl}>Adversaire *</label>
                  <input name="opponent" value={form.opponent} onChange={handleInput} required style={inp} placeholder="Ex: Raja CA"/>
                </div>
                <div style={{ gridColumn:'1 / -1' }}>
                  <label style={lbl}>Lieu *</label>
                  <input name="venue" value={form.venue} onChange={handleInput} required style={inp} placeholder="Ex: Stade Municipal"/>
                </div>
                <div>
                  <label style={lbl}>Date *</label>
                  <input name="date" type="date" value={form.date} onChange={handleInput} required style={inp}/>
                </div>
                <div>
                  <label style={lbl}>Heure</label>
                  <input name="time" type="time" value={form.time} onChange={handleInput} style={inp}/>
                </div>
                <div style={{ gridColumn:'1 / -1' }}>
                  <label style={lbl}>Compétition</label>
                  <select name="competition" value={form.competition} onChange={handleInput} style={{ ...inp, cursor:'pointer' }}>
                    <option>Premier League</option>
                    <option>Coupe du Trône</option>
                    <option>Champions League</option>
                    <option>Match Amical</option>
                  </select>
                </div>

                {/* STATUT + LIEU DU MATCH side by side */}
                <div>
                  <label style={lbl}>Statut</label>
                  <select name="status" value={form.status} onChange={handleInput} style={{ ...inp, cursor:'pointer' }}>
                    <option value="A venir">À venir</option>
                    <option value="En cours">En cours</option>
                    <option value="Terminé">Terminé</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Lieu du match</label>
                  <select
                    value={form.is_home ? 'home' : 'away'}
                    onChange={(e) => setForm(p => ({ ...p, is_home: e.target.value === 'home' }))}
                    style={{ ...inp, cursor:'pointer' }}
                  >
                    <option value="home">🏠 Domicile (Home)</option>
                    <option value="away">✈️ Extérieur (Away)</option>
                  </select>
                </div>

                {form.status !== 'A venir' && (
                  <>
                    <div>
                      <label style={lbl}>Score RZAMA</label>
                      <input name="score_home" type="number" value={form.score_home} onChange={handleInput} style={inp} placeholder="0" min="0"/>
                    </div>
                    <div>
                      <label style={lbl}>Score Adversaire</label>
                      <input name="score_away" type="number" value={form.score_away} onChange={handleInput} style={inp} placeholder="0" min="0"/>
                    </div>
                  </>
                )}
              </div>

              <div style={{ display:'flex', gap:12, marginTop:24 }}>
                <button type="submit" style={{ flex:1, padding:13, backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:900, fontSize:14, cursor:'pointer', letterSpacing:'1px', textTransform:'uppercase', boxShadow:'0 4px 14px rgba(232,0,61,0.35)' }}>
                  {editing ? 'ENREGISTRER' : 'AJOUTER LE MATCH'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding:'13px 24px', backgroundColor:'#f1f3f5', color:'#495057', border:'none', borderRadius:7, fontWeight:700, fontSize:14, cursor:'pointer' }}>
                  ANNULER
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminMatches;