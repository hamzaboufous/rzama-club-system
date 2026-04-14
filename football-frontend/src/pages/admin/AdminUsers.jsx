import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';

/* ── Icons ── */
const SearchIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
  </svg>
);
const FilterIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
  </svg>
);
const ChevronIcon = ({ dir = 'down' }) => (
  <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"
    style={{ transform: dir==='left'?'rotate(90deg)':dir==='right'?'rotate(-90deg)':'none' }}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
  </svg>
);
const AddUserIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
  </svg>
);
const EditIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
  </svg>
);

const PER_PAGE = 8;

const AdminUsers = () => {
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [roleFilter,  setRoleFilter]  = useState('');
  const [statFilter,  setStatFilter]  = useState('');
  const [page,        setPage]        = useState(1);
  const [showModal,   setShowModal]   = useState(false);
  const [editing,     setEditing]     = useState(null);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState('');

  const blank = { name:'', email:'', password:'', role:'parent' };
  const [form, setForm] = useState(blank);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      console.log('Token from localStorage:', token); // Debug
      const res = await axios.get('/admin/users', { headers:{ Authorization:'Bearer '+token } });
      console.log('Users response:', res); // Debug
      console.log('Users data:', res.data); // Debug - check user data
      setUsers(res.data.data || res.data);
    } catch (e) {
      console.error('Fetch users error:', e); // Debug
      setError('Erreur chargement utilisateurs');
    } finally { setLoading(false); }
  };

  const handleInput = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const openAdd = () => { setEditing(null); setForm(blank); setError(''); setShowModal(true); };
  const openEdit = u => {
    setEditing(u);
    setForm({ name:u.name||'', email:u.email||'', password:'', role:u.role||'parent' });
    setError(''); setShowModal(true);
  };

  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    try {
      const token = localStorage.getItem('token');
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      console.log('Form payload before submit:', payload); // Debug - check status
      if (editing) {
        const res = await axios.put(`/admin/users/${editing.id}`, payload, { headers:{ Authorization:'Bearer '+token } });
        console.log('Update response:', res); // Debug - check response
        setSuccess('Utilisateur modifié!');
      } else {
        const res = await axios.post('/admin/users', payload, { headers:{ Authorization:'Bearer '+token } });
        console.log('Create response:', res); // Debug - check response
        setSuccess('Utilisateur ajouté!');
      }
      setShowModal(false); fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { 
      console.error('Submit error:', e); // Debug - check error
      setError(e.response?.data?.message || 'Erreur sauvegarde'); 
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Supprimer cet utilisateur?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/admin/users/${id}`, { headers:{ Authorization:'Bearer '+token } });
      setSuccess('Utilisateur supprimé!'); fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError('Erreur suppression'); }
  };

  const fmtDate = d => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR',{ day:'2-digit', month:'short', year:'numeric' });
  };

  const getInitials = name => name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || '?';
  const getAvatarColor = name => {
    const colors = ['#e8003d','#3b82f6','#8b5cf6','#f59e0b','#10b981','#ef4444','#6366f1'];
    const i = (name?.charCodeAt(0) || 0) % colors.length;
    return colors[i];
  };

  const roleCfg = {
    admin:  { bg:'#fff4e6', color:'#e8003d', label:'Admin'  },
    parent: { bg:'#f0f4ff', color:'#4361ee', label:'Membre' },
    user:   { bg:'#f0f4ff', color:'#4361ee', label:'Membre' },
  };
  const statCfg = {
    active:   { color:'#22c55e', label:'Actif'  },
    inactive: { color:'#f59e0b', label:'Inactif' },
    banned:   { color:'#ef4444', label:'Banni'  },
  };

  /* filter + paginate */
  const filtered = users.filter(u => {
    const s = search.toLowerCase();
    const matchS = u.name?.toLowerCase().includes(s) || u.email?.toLowerCase().includes(s);
    const matchR = !roleFilter  || u.role === roleFilter;
    const matchT = !statFilter  || u.status === statFilter;
    return matchS && matchR && matchT;
  });
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paged      = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);

  const inp = { width:'100%', padding:'10px 14px', backgroundColor:'#f8f9fa', border:'1.5px solid #e9ecef', borderRadius:6, color:'#1a1a2e', fontSize:13, outline:'none', fontFamily:"'Inter',sans-serif" };
  const lbl = { display:'block', color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:6 };

  return (
    <>
      <style>{`
        .au-row:hover  { background:#f8f9ff !important; }
        .au-icon:hover { background:#f0f2f5 !important; }
        .au-del:hover  { background:#fce4ec !important; }
        .au-pg:hover   { background:#f0f2f5 !important; }
      `}</style>

      <div style={{ padding:'28px 32px', backgroundColor:'#f0f2f5', minHeight:'100vh', fontFamily:"'Inter',sans-serif" }}>

        {/* ── Header ── */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:28, fontWeight:900, color:'#1a1a2e', marginBottom:5, letterSpacing:'-0.5px' }}>Gestion des Utilisateurs</h1>
            <p style={{ color:'#868e96', fontSize:14 }}>Gérez les membres et le personnel de RZAMA FC.</p>
          </div>
          <button onClick={openAdd} style={{
            display:'flex', alignItems:'center', gap:8,
            padding:'11px 22px', backgroundColor:'#e8003d',
            color:'#fff', border:'none', borderRadius:8,
            fontWeight:700, fontSize:14, cursor:'pointer',
            boxShadow:'0 4px 14px rgba(232,0,61,0.35)',
          }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor='#ff1a4f'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor='#e8003d'}
          >
            <AddUserIcon/> Ajouter un utilisateur
          </button>
        </div>

        {/* ── Alerts ── */}
        {success && <div style={{ padding:'11px 16px', backgroundColor:'#d4edda', borderRadius:6, marginBottom:16, color:'#155724', fontWeight:600, border:'1px solid #c3e6cb' }}>✅ {success}</div>}
        {error   && <div style={{ padding:'11px 16px', backgroundColor:'#f8d7da', borderRadius:6, marginBottom:16, color:'#721c24', fontWeight:600, border:'1px solid #f5c6cb' }}>❌ {error}</div>}

        {/* ── Card ── */}
        <div style={{ backgroundColor:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' }}>

          {/* Filter bar */}
          <div style={{ padding:'18px 24px', borderBottom:'1px solid #f1f3f5', display:'flex', gap:12, alignItems:'center' }}>
            {/* Search */}
            <div style={{ position:'relative', flex:1, maxWidth:480 }}>
              <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#adb5bd' }}><FilterIcon/></span>
              <input
                value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                placeholder="Filtrer par nom ou email..."
                style={{ ...inp, paddingLeft:36, backgroundColor:'#fff', border:'1.5px solid #e9ecef' }}
              />
            </div>

            {/* Role */}
            <div style={{ position:'relative' }}>
              <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
                style={{ padding:'10px 36px 10px 14px', border:'1.5px solid #e9ecef', borderRadius:6, fontSize:13, outline:'none', backgroundColor:'#fff', cursor:'pointer', appearance:'none', fontWeight:600, color:'#495057' }}>
                <option value="">Tous les rôles</option>
                <option value="admin">Admin</option>
                <option value="parent">Membre</option>
              </select>
              <span style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:'#adb5bd', pointerEvents:'none' }}><ChevronIcon/></span>
            </div>

            {/* Status */}
            <div style={{ position:'relative' }}>
              <select value={statFilter} onChange={e => { setStatFilter(e.target.value); setPage(1); }}
                style={{ padding:'10px 36px 10px 14px', border:'1.5px solid #e9ecef', borderRadius:6, fontSize:13, outline:'none', backgroundColor:'#fff', cursor:'pointer', appearance:'none', fontWeight:600, color:'#495057' }}>
                <option value="">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
                <option value="banned">Banni</option>
              </select>
              <span style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:'#adb5bd', pointerEvents:'none' }}><ChevronIcon/></span>
            </div>
          </div>

          {/* Table */}
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr style={{ borderBottom:'1.5px solid #f1f3f5' }}>
                {['UTILISATEUR','RÔLE','DATE D\'INSCRIPTION','STATUT','ACTIONS'].map(h => (
                  <th key={h} style={{ padding:'13px 20px', textAlign:h==='UTILISATEUR'?'left':'center', fontWeight:700, fontSize:11, color:'#adb5bd', letterSpacing:'1.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ padding:60, textAlign:'center', color:'#adb5bd' }}>
                  <div style={{ display:'inline-block', width:28, height:28, border:'3px solid #f0f0f0', borderTop:'3px solid #e8003d', borderRadius:'50%', animation:'spin 1s linear infinite' }}/>
                  <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                </td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={5} style={{ padding:60, textAlign:'center', color:'#adb5bd', fontSize:14 }}>Aucun utilisateur trouvé</td></tr>
              ) : paged.map(u => {
                const rc = roleCfg[u.role] || roleCfg['parent'];
                const sc = statCfg[u.status] || statCfg['active'];
                return (
                  <tr key={u.id} className="au-row" style={{ borderBottom:'1px solid #f8f9fa', transition:'background .15s' }}>

                    {/* User */}
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <div style={{ width:40, height:40, borderRadius:'50%', backgroundColor:getAvatarColor(u.name), display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, color:'#fff', fontWeight:800, fontSize:14 }}>
                          {u.avatar
                            ? <img src={u.avatar} alt={u.name} style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }}/>
                            : getInitials(u.name)
                          }
                        </div>
                        <div>
                          <p style={{ fontWeight:800, color:'#1a1a2e', fontSize:14, marginBottom:2 }}>{u.name}</p>
                          <p style={{ color:'#adb5bd', fontSize:11 }}>{u.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td style={{ padding:'14px 20px', textAlign:'center' }}>
                      <span style={{ padding:'4px 14px', backgroundColor:rc.bg, color:rc.color, borderRadius:20, fontSize:11, fontWeight:700 }}>
                        {rc.label}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ padding:'14px 20px', textAlign:'center', color:'#868e96', fontSize:13, fontWeight:500 }}>
                      {fmtDate(u.created_at)}
                    </td>

                    {/* Status */}
                    <td style={{ padding:'14px 20px', textAlign:'center' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:6, color:sc.color, fontSize:13, fontWeight:700 }}>
                        <span style={{ width:8, height:8, borderRadius:'50%', backgroundColor:sc.color, display:'inline-block' }}/>
                        {sc.label}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding:'14px 20px', textAlign:'center' }}>
                      <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
                        <button className="au-icon" onClick={() => openEdit(u)} title="Modifier"
                          style={{ width:30, height:30, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#868e96', transition:'all .15s' }}>
                          <EditIcon/>
                        </button>
                        <button className="au-del" onClick={() => handleDelete(u.id)} title="Supprimer"
                          style={{ width:30, height:30, borderRadius:6, border:'1px solid #ffe3e3', backgroundColor:'#fff5f5', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#e8003d', transition:'all .15s' }}>
                          <TrashIcon/>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 0 && (
            <div style={{ padding:'14px 24px', borderTop:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <p style={{ color:'#868e96', fontSize:13 }}>
                Affichage de <strong>{Math.min((page-1)*PER_PAGE+1, filtered.length)}</strong> à <strong>{Math.min(page*PER_PAGE, filtered.length)}</strong> sur <strong>{filtered.length}</strong> utilisateurs
              </p>
              <div style={{ display:'flex', gap:5 }}>
                <button className="au-pg" onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                  style={{ width:32, height:32, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:page===1?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:page===1?'#ced4da':'#495057' }}>
                  <ChevronIcon dir="left"/>
                </button>
                {Array.from({ length:totalPages },(_,i)=>i+1)
                  .filter(p => p===1 || p===totalPages || Math.abs(p-page)<=1)
                  .reduce((acc,p,i,arr) => { if(i>0&&arr[i-1]!==p-1) acc.push('...'); acc.push(p); return acc; }, [])
                  .map((p,i) => p==='...'
                    ? <span key={'e'+i} style={{ color:'#adb5bd', padding:'0 4px', lineHeight:'32px' }}>…</span>
                    : (
                      <button key={p} onClick={() => setPage(p)}
                        style={{ width:32, height:32, borderRadius:6, border:page===p?'none':'1px solid #e9ecef', cursor:'pointer', fontWeight:700, fontSize:13, backgroundColor:page===p?'#e8003d':'#fff', color:page===p?'#fff':'#495057', boxShadow:page===p?'0 2px 8px rgba(232,0,61,0.3)':'none' }}>
                        {p}
                      </button>
                    )
                  )
                }
                <button className="au-pg" onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}
                  style={{ width:32, height:32, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:page===totalPages?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:page===totalPages?'#ced4da':'#495057' }}>
                  <ChevronIcon dir="right"/>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ══════ MODAL ══════ */}
      {showModal && (
        <div onClick={() => setShowModal(false)} style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.65)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', padding:20, backdropFilter:'blur(4px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:500, backgroundColor:'#fff', borderRadius:14, overflow:'hidden', boxShadow:'0 20px 60px rgba(0,0,0,0.25)' }}>

            <div style={{ padding:'20px 26px', borderBottom:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <h2 style={{ color:'#1a1a2e', fontSize:18, fontWeight:900 }}>
                {editing ? '✏️ Modifier l\'utilisateur' : '👤 Ajouter un utilisateur'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ width:32, height:32, borderRadius:'50%', backgroundColor:'#f1f3f5', border:'none', color:'#495057', fontSize:18, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>×</button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding:26 }}>
              {error && <div style={{ padding:'10px 14px', backgroundColor:'#f8d7da', border:'1px solid #f5c6cb', borderRadius:6, color:'#721c24', fontSize:13, marginBottom:16 }}>{error}</div>}

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <div style={{ gridColumn:'1 / -1' }}>
                  <label style={lbl}>Nom complet *</label>
                  <input name="name" value={form.name} onChange={handleInput} required style={inp} placeholder="Ex: Karim Benzema"/>
                </div>
                <div style={{ gridColumn:'1 / -1' }}>
                  <label style={lbl}>Email *</label>
                  <input name="email" type="email" value={form.email} onChange={handleInput} required style={inp} placeholder="exemple@email.com"/>
                </div>
                <div style={{ gridColumn:'1 / -1' }}>
                  <label style={lbl}>{editing ? 'Nouveau mot de passe ' : 'Mot de passe *'}</label>
                  <input name="password" type="password" value={form.password} onChange={handleInput} required={!editing} style={inp} placeholder="••••••••"/>
                </div>
                <div>
                  <label style={lbl}>Rôle</label>
                  <select name="role" value={form.role} onChange={handleInput} style={{ ...inp, cursor:'pointer', appearance:'none' }}>
                    <option value="parent">Membre</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Statut</label>
                  <select name="status" value={form.status} onChange={handleInput} style={{ ...inp, cursor:'pointer', appearance:'none' }}>
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                    <option value="banned">Banni</option>
                  </select>
                </div>
              </div>

              <div style={{ display:'flex', gap:12, marginTop:24 }}>
                <button type="submit" style={{ flex:1, padding:13, backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:900, fontSize:14, cursor:'pointer', letterSpacing:'1px', textTransform:'uppercase', boxShadow:'0 4px 14px rgba(232,0,61,0.35)' }}>
                  {editing ? 'ENREGISTRER' : 'AJOUTER'}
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

export default AdminUsers;