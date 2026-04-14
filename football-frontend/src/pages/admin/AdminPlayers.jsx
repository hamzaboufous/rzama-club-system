import React, { useState, useEffect } from 'react';
import playerService from '../../services/playerService';

/* ── SVG Icons ── */
const EyeIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
  </svg>
);
const EditIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
  </svg>
);
const SearchIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
  </svg>
);
const ChevronIcon = ({ dir = 'down' }) => (
  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ transform: dir === 'left' ? 'rotate(90deg)' : dir === 'right' ? 'rotate(-90deg)' : 'none' }}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
  </svg>
);
const FilterIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
  </svg>
);
const AddUserIcon = () => (
  <svg width="17" height="17" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/>
  </svg>
);

/* ── Status config ── */
const statusConfig = {
  'Disponible': { bg: '#e8f5e9', color: '#2e7d32', dot: '#4caf50', label: 'DISPONIBLE' },
  'Blessé':     { bg: '#fce4ec', color: '#c62828', dot: '#ef5350', label: 'BLESSÉ' },
  'Suspendu':   { bg: '#fff8e1', color: '#f57f17', dot: '#ffc107', label: 'SUSPENDU' },
  'À venir':    { bg: '#e3f2fd', color: '#1565c0', dot: '#2196f3', label: 'À VENIR' },
  'Terminé':    { bg: '#f3e5f5', color: '#7b1fa2', dot: '#9c27b0', label: 'TERMINÉ' },
};

/* ── Helper function for photo URLs ── */
const getPhotoUrl = (photo) => {
  if (!photo) return null;
  // Already a full URL
  if (photo.startsWith('http')) return photo;
  // Relative path from Laravel storage
  return `http://localhost:8000/storage/${photo}`;
};

/* ══════════════════════════════════════════════════════════════
   VIEW MODAL
══════════════════════════════════════════════════════════════ */
const ViewModal = ({ player, onClose, onEdit }) => {
  const num = player.number || player.jersey_number;
  console.log('ViewModal player.status:', player.status); // Debug
  const sc  = statusConfig[player.status] || statusConfig['Disponible'];
  console.log('ViewModal statusConfig:', sc); // Debug

  const InfoRow = ({ label, value, highlight }) => (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '11px 0', borderBottom: '1px solid #f1f3f5',
    }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#adb5bd', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
        {label}
      </span>
      <span style={{ fontSize: 13, fontWeight: 700, color: highlight ? '#e8003d' : '#1a1a2e' }}>
        {value || '—'}
      </span>
    </div>
  );

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, backdropFilter: 'blur(6px)' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ width: '100%', maxWidth: 500, backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 28px 80px rgba(0,0,0,0.35)', maxHeight: '92vh', overflowY: 'auto' }}
      >
        {/* ── Hero banner ── */}
        <div style={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 55%, #0f3460 100%)',
          padding: '30px 28px 26px',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Close */}
          <button onClick={onClose} style={{
            position: 'absolute', top: 14, right: 14,
            width: 32, height: 32, borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.12)', border: 'none',
            color: '#fff', fontSize: 20, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700,
          }}>×</button>

          {/* Big number watermark */}
          <div style={{
            position: 'absolute', right: 18, bottom: -18,
            fontSize: 110, fontWeight: 900,
            color: 'rgba(255,255,255,0.05)',
            lineHeight: 1, userSelect: 'none', pointerEvents: 'none',
          }}>
            {num ? String(num).padStart(2, '0') : ''}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* Photo */}
            <div style={{
              width: 88, height: 88, borderRadius: 14, overflow: 'hidden',
              border: '3px solid rgba(255,255,255,0.2)', flexShrink: 0,
              backgroundColor: '#0f3460',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {getPhotoUrl(player.photo)
                ? <img src={getPhotoUrl(player.photo)} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                : <span style={{ fontSize: 38, fontWeight: 900, color: '#fff' }}>{player.name?.charAt(0)}</span>
              }
            </div>

            <div>
              {/* Name + number */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                <h2 style={{ color: '#fff', fontSize: 20, fontWeight: 900, margin: 0, letterSpacing: '-0.3px' }}>
                  {player.name}
                </h2>
                <span style={{
                  backgroundColor: '#e8003d', color: '#fff',
                  fontSize: 12, fontWeight: 900,
                  padding: '3px 10px', borderRadius: 20,
                }}>
                  #{num ? String(num).padStart(2, '0') : '—'}
                </span>
              </div>
              {/* Sub info */}
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, margin: '0 0 12px' }}>
                {player.nationality || 'Maroc'} · {player.previous_club || 'RZAMA FC'}
              </p>
              {/* Status */}
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '5px 13px',
                backgroundColor: sc.bg, color: sc.color,
                borderRadius: 20, fontSize: 11, fontWeight: 800,
              }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: sc.dot }}/>
                {sc.label}
              </span>
            </div>
          </div>
        </div>

        {/* ── Info body ── */}
        <div style={{ padding: '6px 28px 24px' }}>

          {/* Section label */}
          <p style={{ fontSize: 10, fontWeight: 900, color: '#adb5bd', textTransform: 'uppercase', letterSpacing: '2px', margin: '20px 0 2px' }}>
            ⚽ Informations du joueur
          </p>

          <InfoRow label="Nom complet"    value={player.name} />
          <InfoRow label="Poste"          value={player.position} />
          <InfoRow label="Numéro"         value={num ? `#${String(num).padStart(2, '0')}` : null} highlight />
          <InfoRow label="Âge"            value={player.age ? `${player.age} ans` : null} />
          <InfoRow label="Nationalité"    value={player.nationality} />
          <InfoRow label="Club précédent" value={player.previous_club} />

          {/* Financial section — only if data exists */}
          {(player.salary || player.bonus_per_match) && (
            <>
              
              {player.salary && (
                <InfoRow label="Salaire mensuel" value={`${Number(player.salary).toLocaleString()} MAD`} />
              )}
              {player.bonus_per_match && (
                <InfoRow label="Prime / Match" value={`${Number(player.bonus_per_match).toLocaleString()} MAD`} />
              )}
            </>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
            <button
              onClick={() => { onClose(); onEdit(player); }}
              style={{
                flex: 1, padding: 12,
                backgroundColor: '#1a1a2e', color: '#fff',
                border: 'none', borderRadius: 8,
                fontWeight: 800, fontSize: 13, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                letterSpacing: '0.5px', transition: 'background .15s',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#0f3460'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#1a1a2e'}
            >
              <EditIcon/> MODIFIER
            </button>
            <button
              onClick={onClose}
              style={{
                padding: '12px 22px',
                backgroundColor: '#f1f3f5', color: '#495057',
                border: 'none', borderRadius: 8,
                fontWeight: 700, fontSize: 13, cursor: 'pointer',
              }}
            >
              FERMER
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════ */
const ManagePlayers = () => {
  const [players, setPlayers]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showModal, setShowModal]       = useState(false);
  const [editingPlayer, setEditingPlayer] = useState(null);
  const [viewPlayer, setViewPlayer]     = useState(null);   // ← VIEW STATE
  const [searchTerm, setSearchTerm]     = useState('');
  const [filterPos, setFilterPos]       = useState('');
  const [filterAge, setFilterAge]       = useState('');  // ← AGE FILTER STATE
  const [currentPage, setCurrentPage]   = useState(1);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [error, setError]               = useState('');
  const [success, setSuccess]           = useState('');
  const PER_PAGE = 5;

  const [formData, setFormData] = useState({
    name: '', position: '', number: '', age: '',
    nationality: 'Maroc', previous_club: '',
    salary: '', bonus_per_match: '',
    status: 'Disponible', photo: null,
  });

  useEffect(() => { fetchPlayers(); }, []);

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const data = await playerService.getAll();
      setPlayers(data.data || data);
    } catch (e) {
      setError('Erreur chargement joueurs');
    } finally { setLoading(false); }
  };

  const handleInput = (e) => {
    const { name, value, files } = e.target;
    if (name === 'photo' && files?.[0]) {
      setFormData(p => ({ ...p, photo: files[0] }));
      setPhotoPreview(URL.createObjectURL(files[0]));
    } else {
      setFormData(p => ({ ...p, [name]: value }));
    }
  };

  const openAdd = () => {
    setEditingPlayer(null);
    setFormData({ name:'', position:'', number:'', age:'', nationality:'Maroc', previous_club:'', salary:'', bonus_per_match:'', status:'Disponible', photo:null });
    setPhotoPreview(null); setError(''); setShowModal(true);
  };

  const openEdit = (pl) => {
    setEditingPlayer(pl);
    setFormData({
      name: pl.name||'', position: pl.position||'',
      number: pl.number||pl.jersey_number||'',
      age: pl.age||'', nationality: pl.nationality||'Maroc',
      previous_club: pl.previous_club||'',
      salary: pl.salary||'', bonus_per_match: pl.bonus_per_match||'',
      status: pl.status||'Disponible', photo: null,
    });
    setPhotoPreview(pl.photo||null); setError(''); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    const fd = new FormData();
    Object.entries(formData).forEach(([k,v]) => {
      if (k === 'photo' && v) fd.append(k, v);
      else if (k === 'number' && v) fd.append('jersey_number', v);
      else if (k === 'status') fd.append(k, v); // Always include status
      else if (v !== null && v !== '') fd.append(k, v);
    });
    try {
      if (editingPlayer) {
        await playerService.update(editingPlayer.id, fd);
        setSuccess('Joueur modifié avec succès!');
      } else {
        await playerService.create(fd);
        setSuccess('Joueur ajouté avec succès!');
      }
      setShowModal(false); fetchPlayers(); // Refresh table with real data
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce joueur?')) return;
    try {
      await playerService.delete(id);
      setSuccess('Joueur supprimé!'); fetchPlayers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) { setError('Erreur suppression: ' + (e.response?.status||e.message)); }
  };

  /* filtered + paginated */
  const filtered = players.filter(p => {
    const s = searchTerm.toLowerCase();
    const matchS = p.name?.toLowerCase().includes(s) || String(p.number||p.jersey_number||'').includes(s);
    const matchP = !filterPos || p.position === filterPos;
    
    // Age filtering logic
    let matchA = true;
    if (filterAge === '- 20 ans') {
      matchA = p.age < 20;
    } else if (filterAge === '20 – 25 ans') {
      matchA = p.age >= 20 && p.age <= 25;
    } else if (filterAge === '25 – 30 ans') {
      matchA = p.age >= 25 && p.age <= 30;
    } else if (filterAge === '+ 30 ans') {
      matchA = p.age > 30;
    }
    
    return matchS && matchP && matchA;
  });
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((currentPage-1)*PER_PAGE, currentPage*PER_PAGE);

  /* styles */
  const inp = { width:'100%', padding:'10px 14px', backgroundColor:'#f8f9fa', border:'1.5px solid #e9ecef', borderRadius:6, color:'#1a1a2e', fontSize:13, outline:'none' };
  const lbl = { display:'block', color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:6 };

  return (
    <>
      <style>{`
        .pm-row:hover { background: #f8f9ff !important; }
        .pm-icon-btn:hover { background: #f0f2f5 !important; }
        .pm-del-btn:hover  { background: #fce4ec !important; }
        .pm-page-btn:hover { background: #f0f2f5 !important; }
        .pm-filter-select { appearance: none; -webkit-appearance: none; }
      `}</style>

      <div style={{ padding:'28px 32px', backgroundColor:'#f0f2f5', minHeight:'100vh', fontFamily:"'Inter',sans-serif" }}>

        {/* ── Breadcrumb ── */}
        <p style={{ color:'#adb5bd', fontSize:12, fontWeight:600, letterSpacing:'1px', textTransform:'uppercase', marginBottom:6 }}>
          ADMIN / <span style={{ color:'#e8003d' }}>JOUEURS</span>
        </p>

        {/* ── Page header ── */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:30, fontWeight:900, color:'#1a1a2e', marginBottom:5, letterSpacing:'-0.5px' }}>Gestion des Joueurs</h1>
            <p style={{ color:'#868e96', fontSize:14 }}>Gérez l'effectif complet et suivez les performances individuelles.</p>
          </div>
          <button onClick={openAdd} style={{
            display:'flex', alignItems:'center', gap:8,
            padding:'12px 22px', backgroundColor:'#e8003d',
            color:'#fff', border:'none', borderRadius:8,
            fontWeight:700, fontSize:14, cursor:'pointer',
            boxShadow:'0 4px 14px rgba(232,0,61,0.35)',
            transition:'all .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor='#ff1a4f'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor='#e8003d'}
          >
            <AddUserIcon/> Ajouter un joueur
          </button>
        </div>

        {/* ── Alerts ── */}
        {success && (
          <div style={{ padding:'12px 16px', backgroundColor:'#d4edda', borderRadius:6, marginBottom:16, color:'#155724', fontWeight:600, border:'1px solid #c3e6cb', display:'flex', alignItems:'center', gap:8 }}>
            ✅ {success}
          </div>
        )}
        {error && (
          <div style={{ padding:'12px 16px', backgroundColor:'#f8d7da', borderRadius:6, marginBottom:16, color:'#721c24', fontWeight:600, border:'1px solid #f5c6cb', display:'flex', alignItems:'center', gap:8 }}>
            ❌ {error}
          </div>
        )}

        {/* ── Filters ── */}
        <div style={{ backgroundColor:'#fff', borderRadius:12, padding:'18px 24px', marginBottom:20, boxShadow:'0 1px 6px rgba(0,0,0,0.06)', display:'grid', gridTemplateColumns:'2fr 1fr 1fr auto', gap:16, alignItems:'end' }}>
          {/* Search */}
          <div>
            <p style={{ ...lbl, marginBottom:8 }}>RECHERCHER</p>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#adb5bd' }}><SearchIcon/></span>
              <input
                value={searchTerm}
                onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                placeholder="Nom ou numéro..."
                style={{ ...inp, paddingLeft:38, backgroundColor:'#fff' }}
              />
            </div>
          </div>
          {/* Position */}
          <div>
            <p style={{ ...lbl, marginBottom:8 }}>POSTE</p>
            <div style={{ position:'relative' }}>
              <select className="pm-filter-select" value={filterPos} onChange={e => { setFilterPos(e.target.value); setCurrentPage(1); }}
                style={{ ...inp, paddingRight:32, backgroundColor:'#fff', cursor:'pointer' }}>
                <option value="">Tous les postes</option>
                <option>Gardien</option><option>Défenseur</option>
                <option>Milieu</option><option>Attaquant</option>
              </select>
              <span style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:'#adb5bd', pointerEvents:'none' }}><ChevronIcon/></span>
            </div>
          </div>
          {/* Age */}
          <div>
            <p style={{ ...lbl, marginBottom:8 }}>TRANCHE D'ÂGE</p>
            <div style={{ position:'relative' }}>
              <select 
                className="pm-filter-select" 
                value={filterAge}
                onChange={e => { setFilterAge(e.target.value); setCurrentPage(1); }}
                style={{ ...inp, paddingRight:32, backgroundColor:'#fff', cursor:'pointer' }}
              >
                <option value="">Toutes les catégories</option>
                <option value="- 20 ans">- 20 ans</option>
                <option value="20 – 25 ans">20 – 25 ans</option>
                <option value="25 – 30 ans">25 – 30 ans</option>
                <option value="+ 30 ans">+ 30 ans</option>
              </select>
              <span style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:'#adb5bd', pointerEvents:'none' }}><ChevronIcon/></span>
            </div>
          </div>
          {/* More filters */}
         
        </div>

        {/* ── Table ── */}
        <div style={{ backgroundColor:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr style={{ borderBottom:'1.5px solid #f1f3f5' }}>
                {['JOUEUR','POSTE','NUMÉRO','ÂGE','STATUT','ACTIONS'].map(h => (
                  <th key={h} style={{
                    padding:'13px 20px',
                    textAlign: h==='JOUEUR' ? 'left' : 'center',
                    fontWeight:700, fontSize:11, color:'#adb5bd', letterSpacing:'1.5px',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ padding:60, textAlign:'center', color:'#adb5bd' }}>
                  <div style={{ display:'inline-block', width:32, height:32, border:'3px solid #f0f0f0', borderTop:'3px solid #e8003d', borderRadius:'50%', animation:'spin 1s linear infinite' }}/>
                  <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                </td></tr>
              ) : paginated.length === 0 ? (
                <tr><td colSpan={6} style={{ padding:60, textAlign:'center', color:'#adb5bd', fontSize:14 }}>Aucun joueur trouvé</td></tr>
              ) : paginated.map(pl => {
                const num = pl.number || pl.jersey_number;
                console.log('Table pl.status:', pl.status); // Debug
                const sc  = statusConfig[pl.status] || statusConfig['Disponible'];
                console.log('Table statusConfig:', sc); // Debug
                return (
                  <tr key={pl.id} className="pm-row" style={{ borderBottom:'1px solid #f8f9fa' }}>

                    {/* JOUEUR */}
                    <td style={{ padding:'13px 20px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <div style={{ width:42, height:42, borderRadius:8, overflow:'hidden', backgroundColor:'#1a1a2e', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                          {getPhotoUrl(pl.photo)
                            ? <img src={getPhotoUrl(pl.photo)} alt={pl.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                            : <span style={{ color:'#fff', fontWeight:900, fontSize:17 }}>{pl.name?.charAt(0)}</span>
                          }
                        </div>
                        <div>
                          <p style={{ fontWeight:800, color:'#1a1a2e', fontSize:14, marginBottom:2 }}>{pl.name}</p>
                          <p style={{ color:'#adb5bd', fontSize:11 }}>
                            {pl.nationality||'Marocain'} · {pl.previous_club||'RZAMA FC'}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* POSTE */}
                    <td style={{ padding:'13px 20px', textAlign:'center' }}>
                      <span style={{ padding:'5px 14px', backgroundColor:'#f1f3f5', color:'#495057', borderRadius:20, fontSize:12, fontWeight:600 }}>
                        {pl.position}
                      </span>
                    </td>

                    {/* NUMÉRO */}
                    <td style={{ padding:'13px 20px', textAlign:'center', fontWeight:900, color:'#e8003d', fontSize:17, letterSpacing:'1px' }}>
                      #{num ? String(num).padStart(2,'0') : '—'}
                    </td>

                    {/* ÂGE */}
                    <td style={{ padding:'13px 20px', textAlign:'center', color:'#495057', fontWeight:600, fontSize:14 }}>{pl.age}</td>

                    {/* STATUT */}
                    <td style={{ padding:'13px 20px', textAlign:'center' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'5px 13px', backgroundColor:sc.bg, color:sc.color, borderRadius:20, fontSize:11, fontWeight:700, letterSpacing:'0.5px' }}>
                        <span style={{ width:7, height:7, borderRadius:'50%', backgroundColor:sc.dot, display:'inline-block' }}/>
                        {sc.label}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td style={{ padding:'13px 20px', textAlign:'center' }}>
                      <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
                        <button 
                          className="pm-icon-btn" 
                          title="Voir"
                          onClick={() => setViewPlayer(pl)}
                          style={{ width:32, height:32, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#868e96', transition:'all .15s' }}
                        >
                          <EyeIcon/>
                        </button>
                        <button className="pm-icon-btn" title="Modifier" onClick={() => openEdit(pl)}
                          style={{ width:32, height:32, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#868e96', transition:'all .15s' }}>
                          <EditIcon/>
                        </button>
                        <button className="pm-del-btn" title="Supprimer" onClick={() => handleDelete(pl.id)}
                          style={{ width:32, height:32, borderRadius:6, border:'1px solid #ffe3e3', backgroundColor:'#fff5f5', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#e8003d', transition:'all .15s' }}>
                          <TrashIcon/>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* ── Pagination ── */}
          {totalPages > 0 && (
            <div style={{ padding:'14px 24px', borderTop:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <p style={{ color:'#868e96', fontSize:13 }}>
                Affichage de <strong>{Math.min((currentPage-1)*PER_PAGE+1, filtered.length)}</strong> à <strong>{Math.min(currentPage*PER_PAGE, filtered.length)}</strong> sur <strong>{filtered.length}</strong> joueurs
              </p>
              <div style={{ display:'flex', gap:5, alignItems:'center' }}>
                <button className="pm-page-btn" onClick={() => setCurrentPage(p => Math.max(1,p-1))} disabled={currentPage===1}
                  style={{ width:34, height:34, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:currentPage===1?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:currentPage===1?'#ced4da':'#495057' }}>
                  <ChevronIcon dir="left"/>
                </button>

                {Array.from({ length: totalPages }, (_,i) => i+1)
                  .filter(p => p===1 || p===totalPages || Math.abs(p-currentPage)<=1)
                  .reduce((acc, p, i, arr) => {
                    if (i > 0 && arr[i-1] !== p-1) acc.push('...');
                    acc.push(p); return acc;
                  }, [])
                  .map((p, i) =>
                    p === '...'
                      ? <span key={'e'+i} style={{ color:'#adb5bd', padding:'0 4px' }}>…</span>
                      : (
                        <button key={p} onClick={() => setCurrentPage(p)}
                          style={{ width:34, height:34, borderRadius:6, border:'none', cursor:'pointer', fontWeight:700, fontSize:13,
                            backgroundColor: currentPage===p ? '#e8003d' : '#fff',
                            color: currentPage===p ? '#fff' : '#495057',
                            border: currentPage===p ? 'none' : '1px solid #e9ecef',
                            boxShadow: currentPage===p ? '0 2px 8px rgba(232,0,61,0.3)' : 'none',
                          }}>
                          {p}
                        </button>
                      )
                  )
                }

                <button className="pm-page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages,p+1))} disabled={currentPage===totalPages}
                  style={{ width:34, height:34, borderRadius:6, border:'1px solid #e9ecef', backgroundColor:'#fff', cursor:currentPage===totalPages?'default':'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:currentPage===totalPages?'#ced4da':'#495057' }}>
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
          <div onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:640, backgroundColor:'#fff', borderRadius:14, overflow:'hidden', maxHeight:'92vh', overflowY:'auto', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' }}>

            {/* Modal header */}
            <div style={{ padding:'20px 26px', borderBottom:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center', backgroundColor:'#fff' }}>
              <div>
                <h2 style={{ color:'#1a1a2e', fontSize:18, fontWeight:900 }}>
                  {editingPlayer ? '✏️ Modifier le joueur' : '👤 Ajouter un joueur'}
                </h2>
              </div>
              <button onClick={() => setShowModal(false)} style={{ width:32, height:32, borderRadius:'50%', backgroundColor:'#f1f3f5', border:'none', color:'#495057', fontSize:18, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>×</button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding:26 }}>
              {error && <div style={{ padding:'10px 14px', backgroundColor:'#f8d7da', border:'1px solid #f5c6cb', borderRadius:6, color:'#721c24', fontSize:13, marginBottom:16 }}>{error}</div>}

              {/* Photo upload */}
              <div style={{ textAlign:'center', marginBottom:26 }}>
                <div style={{ width:90, height:90, borderRadius:12, overflow:'hidden', backgroundColor:'#f1f3f5', border:'2px dashed #dee2e6', margin:'0 auto 12px', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  {photoPreview
                    ? <img src={photoPreview} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                    : <span style={{ fontSize:32, color:'#adb5bd' }}>👤</span>
                  }
                </div>
                <label style={{ padding:'7px 18px', backgroundColor:'#f1f3f5', color:'#495057', borderRadius:6, fontSize:12, cursor:'pointer', border:'1px solid #dee2e6', fontWeight:600 }}>
                  Choisir une photo
                  <input type="file" name="photo" accept="image/*" onChange={handleInput} style={{ display:'none' }}/>
                </label>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>

                <div style={{ gridColumn:'1 / -1' }}>
                  <label style={lbl}>Nom complet *</label>
                  <input name="name" value={formData.name} onChange={handleInput} required style={inp} placeholder="Ex: Mohamed Hamza"/>
                </div>

                <div>
                  <label style={lbl}>Âge *</label>
                  <input name="age" type="number" value={formData.age} onChange={handleInput} required style={inp} placeholder="22" min="15" max="50"/>
                </div>

                <div>
                  <label style={lbl}>Numéro *</label>
                  <input name="number" type="number" value={formData.number} onChange={handleInput} required style={inp} placeholder="10" min="1" max="99"/>
                </div>

                <div>
                  <label style={lbl}>Poste *</label>
                  <div style={{ position:'relative' }}>
                    <select name="position" value={formData.position} onChange={handleInput} className="pm-filter-select" style={{ ...inp, paddingRight:32, cursor:'pointer' }}>
                      <option value="">Sélectionner</option>
                      <option value="Gardien">Gardien (GK)</option>
                      <option value="Défenseur">Défenseur (DEF)</option>
                      <option value="Milieu">Milieu (MID)</option>
                      <option value="Attaquant">Attaquant (FWD)</option>
                    </select>
                    <span style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:'#adb5bd', pointerEvents:'none' }}><ChevronIcon/></span>
                  </div>
                </div>

                <div>
                  <label style={lbl}>Statut</label>
                  <div style={{ position:'relative' }}>
                    <select name="status" value={formData.status} onChange={handleInput} className="pm-filter-select" style={{ ...inp, paddingRight:32, cursor:'pointer' }}>
                      <option value="Disponible">Disponible</option>
                      <option value="Blessé">Blessé</option>
                      <option value="Suspendu">Suspendu</option>
                    </select>
                    <span style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', color:'#adb5bd', pointerEvents:'none' }}><ChevronIcon/></span>
                  </div>
                </div>

                <div>
                  <label style={lbl}>Nationalité</label>
                  <input name="nationality" value={formData.nationality} onChange={handleInput} style={inp} placeholder="Maroc"/>
                </div>

                <div style={{ gridColumn:'1 / -1' }}>
                  <label style={lbl}>Club précédent</label>
                  <input name="previous_club" value={formData.previous_club} onChange={handleInput} style={inp} placeholder="Ex: Raja Casablanca"/>
                </div>

                {/* Admin only */}
                <div style={{ gridColumn:'1 / -1', padding:16, backgroundColor:'#fff5f5', border:'1.5px solid #ffe3e3', borderRadius:8 }}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                    <div>
                      <label style={lbl}>Salaire mensuel (MAD)</label>
                      <input name="salary" type="number" value={formData.salary} onChange={handleInput} style={inp} placeholder="15000"/>
                    </div>
                    <div>
                      <label style={lbl}>Prime / Match (MAD)</label>
                      <input name="bonus_per_match" type="number" value={formData.bonus_per_match} onChange={handleInput} style={inp} placeholder="500"/>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div style={{ display:'flex', gap:12, marginTop:24 }}>
                <button type="submit" style={{ flex:1, padding:13, backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:7, fontWeight:900, fontSize:14, cursor:'pointer', letterSpacing:'1px', textTransform:'uppercase', boxShadow:'0 4px 14px rgba(232,0,61,0.35)' }}>
                  {editingPlayer ? 'ENREGISTRER' : 'AJOUTER LE JOUEUR'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding:'13px 24px', backgroundColor:'#f1f3f5', color:'#495057', border:'none', borderRadius:7, fontWeight:700, fontSize:14, cursor:'pointer' }}>
                  ANNULER
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ VIEW MODAL ══ */}
      {viewPlayer && (
        <ViewModal
          player={viewPlayer}
          onClose={() => setViewPlayer(null)}
          onEdit={(pl) => { setViewPlayer(null); openEdit(pl); }}
        />
      )}
    </>
  );
};

export default ManagePlayers;