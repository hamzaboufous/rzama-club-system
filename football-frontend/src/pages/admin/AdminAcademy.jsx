import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';

const authHeader = () => ({ Authorization: 'Bearer ' + localStorage.getItem('token') });

/* ── Icons ── */
const SearchIcon = () => <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>;
const CheckIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>;
const XIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/></svg>;
const TrashIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>;
const EyeIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>;
const UserIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>;
const PhoneIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 7V5z"/></svg>;
const MailIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>;
const CalendarIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>;
const StarIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>;
const CloseIcon = () => <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/></svg>;
const NoteIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>;
const MapIcon = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>;

/* ── Status config ── */
const statusConfig = {
  'pending':    { bg:'#fff8e1', color:'#f57f17', dot:'#ffc107', label:'EN ATTENTE',  dark_bg:'#2a2200', dark_color:'#ffc107' },
  'accepted':   { bg:'#e8f5e9', color:'#2e7d32', dot:'#4caf50', label:'ACCEPTÉE',    dark_bg:'#0a2e0a', dark_color:'#4caf50' },
  'refused':    { bg:'#fce4ec', color:'#c62828', dot:'#ef5350', label:'REFUSÉE',     dark_bg:'#2e0a0a', dark_color:'#ef5350' },
  'En attente': { bg:'#fff8e1', color:'#f57f17', dot:'#ffc107', label:'EN ATTENTE',  dark_bg:'#2a2200', dark_color:'#ffc107' },
  'Validée':    { bg:'#e8f5e9', color:'#2e7d32', dot:'#4caf50', label:'ACCEPTÉE',    dark_bg:'#0a2e0a', dark_color:'#4caf50' },
  'Refusée':    { bg:'#fce4ec', color:'#c62828', dot:'#ef5350', label:'REFUSÉE',     dark_bg:'#2e0a0a', dark_color:'#ef5350' },
};

const isPending  = r => r.status === 'pending'  || r.status === 'En attente';
const isAccepted = r => r.status === 'accepted' || r.status === 'Validée';
const isRefused  = r => r.status === 'refused'  || r.status === 'Refusée';

const getAge = (birth) => {
  if (!birth) return null;
  const diff = Date.now() - new Date(birth).getTime();
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
};

const fmtDate = (d) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' });
};

/* ── Child Avatar ── */
const ChildAvatar = ({ photo, name, size = 48 }) => {
  const initial = (name || '?').charAt(0).toUpperCase();
  const colors = ['#e8003d','#5c6bc0','#00897b','#f4511e','#8e24aa','#1e88e5'];
  const color = colors[initial.charCodeAt(0) % colors.length];
  return (
    <div style={{ width:size, height:size, borderRadius:size*0.25, overflow:'hidden', flexShrink:0, border:'2px solid #e9ecef', backgroundColor:color, display:'flex', alignItems:'center', justifyContent:'center' }}>
      {photo
        ? <img src={photo.startsWith('http') ? photo : `http://localhost:8000/storage/${photo}`} alt={name} style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e => { e.target.style.display='none'; }}/>
        : <span style={{ color:'#fff', fontWeight:900, fontSize:size*0.4 }}>{initial}</span>
      }
    </div>
  );
};

/* ── Info Row ── */
const InfoRow = ({ icon, label, value }) => (
  <div style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'10px 0', borderBottom:'1px solid #f1f3f5' }}>
    <div style={{ width:28, height:28, borderRadius:8, backgroundColor:'#f8f9fa', display:'flex', alignItems:'center', justifyContent:'center', color:'#e8003d', flexShrink:0, marginTop:1 }}>
      {icon}
    </div>
    <div>
      <p style={{ color:'#adb5bd', fontSize:10, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', margin:'0 0 2px' }}>{label}</p>
      <p style={{ color:'#1a1a2e', fontSize:13, fontWeight:700, margin:0 }}>{value || '—'}</p>
    </div>
  </div>
);

/* ══════ VIEW MODAL ══════ */
const ViewModal = ({ reg, onClose, onAccept, onRefuse, onDelete }) => {
  const sc = statusConfig[reg.status] || statusConfig['pending'];
  const childName = [reg.child_first_name || reg.child_name, reg.child_last_name].filter(Boolean).join(' ') || '—';
  const parentName = reg.user?.name || reg.parent_name || '—';
  const parentEmail = reg.user?.email || reg.parent_email || '—';
  const age = reg.child_age || getAge(reg.birth_date) || getAge(reg.child_birth_date);
  const pending = isPending(reg);

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.75)', zIndex:10000, display:'flex', alignItems:'center', justifyContent:'center', padding:16, backdropFilter:'blur(6px)' }}>
      <div onClick={e=>e.stopPropagation()} style={{ width:'100%', maxWidth:620, backgroundColor:'#fff', borderRadius:18, overflow:'hidden', boxShadow:'0 32px 80px rgba(0,0,0,0.3)', maxHeight:'92vh', display:'flex', flexDirection:'column' }}>

        {/* Hero Header */}
        <div style={{ background:'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)', padding:'28px 28px 0', position:'relative', overflow:'hidden' }}>
          {/* watermark */}
          <div style={{ position:'absolute', right:-20, top:-20, fontSize:140, opacity:0.04, fontWeight:900, color:'#fff', pointerEvents:'none' }}>🎓</div>

          {/* Status badge top right */}
          <div style={{ position:'absolute', top:20, right:20, display:'flex', gap:8 }}>
            <span style={{ padding:'5px 14px', backgroundColor:sc.dark_bg||sc.bg, color:sc.dark_color||sc.color, borderRadius:20, fontSize:11, fontWeight:700, border:`1px solid ${sc.dot}40`, display:'inline-flex', alignItems:'center', gap:5 }}>
              <span style={{ width:6, height:6, borderRadius:'50%', backgroundColor:sc.dot }}/>
              {sc.label}
            </span>
            <button onClick={onClose} style={{ width:30, height:30, borderRadius:'50%', backgroundColor:'rgba(255,255,255,0.1)', border:'none', color:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><CloseIcon/></button>
          </div>

          <div style={{ display:'flex', alignItems:'flex-end', gap:20, paddingBottom:24 }}>
            {/* Big avatar */}
            <div style={{ width:88, height:88, borderRadius:16, overflow:'hidden', border:'3px solid rgba(255,255,255,0.2)', backgroundColor:'#e8003d', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
              {reg.photo || reg.child_photo
                ? <img src={(reg.photo||reg.child_photo).startsWith('http') ? (reg.photo||reg.child_photo) : `http://localhost:8000/storage/${reg.photo||reg.child_photo}`} alt={childName} style={{ width:'100%', height:'100%', objectFit:'cover' }} onError={e=>{ e.target.style.display='none'; }}/>
                : <span style={{ color:'#fff', fontWeight:900, fontSize:36 }}>{childName.charAt(0)}</span>
              }
            </div>

            <div style={{ flex:1, paddingBottom:4 }}>
              <h2 style={{ color:'#fff', fontSize:22, fontWeight:900, margin:'0 0 6px', letterSpacing:'-0.5px' }}>{childName}</h2>
              <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                {age && <span style={{ padding:'3px 12px', backgroundColor:'rgba(255,255,255,0.12)', color:'#e0e0e0', borderRadius:20, fontSize:12, fontWeight:600 }}>🎂 {age} ans</span>}
                {(reg.position || reg.position_preferred) && <span style={{ padding:'3px 12px', backgroundColor:'rgba(232,0,61,0.25)', color:'#ff6b8a', borderRadius:20, fontSize:12, fontWeight:600 }}>⚽ {reg.position || reg.position_preferred}</span>}
                {(reg.experience || reg.experience_level) && <span style={{ padding:'3px 12px', backgroundColor:'rgba(255,255,255,0.08)', color:'#adb5bd', borderRadius:20, fontSize:12, fontWeight:600 }}>🏅 {reg.experience || reg.experience_level}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div style={{ overflowY:'auto', flex:1 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:0 }}>

            {/* LEFT — Enfant */}
            <div style={{ padding:'20px 24px', borderRight:'1px solid #f1f3f5' }}>
              <p style={{ color:'#e8003d', fontSize:11, fontWeight:800, letterSpacing:'2px', textTransform:'uppercase', marginBottom:14 }}>👶 INFORMATIONS ENFANT</p>

              <InfoRow icon={<UserIcon/>}     label="Nom complet"    value={childName} />
              <InfoRow icon={<CalendarIcon/>} label="Date de naissance" value={fmtDate(reg.birth_date || reg.child_birth_date)} />
              <InfoRow icon={<StarIcon/>}     label="Âge"            value={age ? `${age} ans` : null} />
              <InfoRow icon={<UserIcon/>}     label="Poste"          value={reg.position || reg.position_preferred} />
              <InfoRow icon={<StarIcon/>}     label="Niveau"         value={reg.experience || reg.experience_level} />
              <InfoRow icon={<MapIcon/>}      label="Ville"          value={reg.city || reg.child_city} />

              {reg.medical_notes || reg.notes ? (
                <InfoRow icon={<NoteIcon/>} label="Notes médicales" value={reg.medical_notes || reg.notes} />
              ) : null}
            </div>

            {/* RIGHT — Parent */}
            <div style={{ padding:'20px 24px' }}>
              <p style={{ color:'#5c6bc0', fontSize:11, fontWeight:800, letterSpacing:'2px', textTransform:'uppercase', marginBottom:14 }}>👨‍👩‍👦 INFORMATIONS PARENT</p>

              <InfoRow icon={<UserIcon/>}  label="Nom du parent"   value={parentName} />
              <InfoRow icon={<MailIcon/>}  label="Email"           value={parentEmail} />
              <InfoRow icon={<PhoneIcon/>} label="Téléphone"       value={reg.parent_phone || reg.phone || reg.user?.phone} />
              <InfoRow icon={<MapIcon/>}   label="Adresse"         value={reg.address || reg.parent_address} />
              <InfoRow icon={<UserIcon/>}  label="Relation"        value={reg.parent_relation || reg.relation} />
              <InfoRow icon={<CalendarIcon/>} label="Date d'inscription" value={fmtDate(reg.created_at)} />

              {reg.message && (
                <div style={{ marginTop:12, padding:'12px 14px', backgroundColor:'#f8f9fa', borderRadius:10, border:'1px solid #e9ecef' }}>
                  <p style={{ color:'#adb5bd', fontSize:10, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:6 }}>💬 MESSAGE</p>
                  <p style={{ color:'#495057', fontSize:13, lineHeight:1.6, margin:0 }}>{reg.message}</p>
                </div>
              )}

              {reg.refusal_reason && (
                <div style={{ marginTop:12, padding:'12px 14px', backgroundColor:'#fce4ec', borderRadius:10, border:'1px solid #f8bbd0' }}>
                  <p style={{ color:'#c62828', fontSize:10, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:6 }}>❌ RAISON DU REFUS</p>
                  <p style={{ color:'#c62828', fontSize:13, lineHeight:1.6, margin:0 }}>{reg.refusal_reason}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div style={{ padding:'16px 24px', borderTop:'1px solid #f1f3f5', backgroundColor:'#fafafa', display:'flex', gap:10 }}>
          {pending && (<>
            <button onClick={()=>{ onAccept(reg.id); onClose(); }} style={{ flex:1, padding:'11px 0', backgroundColor:'#2e7d32', color:'#fff', border:'none', borderRadius:10, fontWeight:900, fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:7, boxShadow:'0 4px 14px rgba(46,125,50,0.3)' }}>
              <CheckIcon/> ACCEPTER
            </button>
            <button onClick={()=>{ onClose(); onRefuse(reg); }} style={{ flex:1, padding:'11px 0', backgroundColor:'#e65100', color:'#fff', border:'none', borderRadius:10, fontWeight:900, fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:7, boxShadow:'0 4px 14px rgba(230,81,0,0.3)' }}>
              <XIcon/> REFUSER
            </button>
          </>)}
          <button onClick={()=>{ if(window.confirm('Supprimer?')){ onDelete(reg.id); onClose(); } }} style={{ padding:'11px 16px', backgroundColor:'#fff5f5', color:'#e8003d', border:'1px solid #ffe3e3', borderRadius:10, fontWeight:700, fontSize:13, cursor:'pointer' }}>
            🗑
          </button>
          <button onClick={onClose} style={{ padding:'11px 20px', backgroundColor:'#f1f3f5', color:'#495057', border:'none', borderRadius:10, fontWeight:700, fontSize:13, cursor:'pointer' }}>
            FERMER
          </button>
        </div>
      </div>
    </div>
  );
};

/* ══════ REFUSE MODAL ══════ */
const RefuseModal = ({ registration, onClose, onConfirm }) => {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setLoading(true);
    try { await onConfirm(reason); onClose(); }
    catch(e){ console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.8)', zIndex:10001, display:'flex', alignItems:'center', justifyContent:'center', padding:20, backdropFilter:'blur(6px)' }}>
      <div onClick={e=>e.stopPropagation()} style={{ width:'100%', maxWidth:460, backgroundColor:'#fff', borderRadius:16, overflow:'hidden', boxShadow:'0 24px 64px rgba(0,0,0,0.3)' }}>
        <div style={{ padding:'20px 24px', borderBottom:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:36, height:36, borderRadius:10, backgroundColor:'#fce4ec', display:'flex', alignItems:'center', justifyContent:'center', color:'#e8003d' }}><XIcon/></div>
            <div>
              <h2 style={{ color:'#1a1a2e', fontSize:16, fontWeight:900, margin:0 }}>Refuser l'inscription</h2>
              <p style={{ color:'#adb5bd', fontSize:11, margin:0 }}>{registration.child_name || registration.child_first_name}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ width:30, height:30, borderRadius:'50%', backgroundColor:'#f1f3f5', border:'none', color:'#495057', fontSize:18, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>×</button>
        </div>
        <form onSubmit={handleSubmit} style={{ padding:24 }}>
          <label style={{ display:'block', color:'#6c757d', fontSize:11, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', marginBottom:8 }}>Raison du refus *</label>
          <textarea value={reason} onChange={e=>setReason(e.target.value)} placeholder="Expliquez la raison du refus..." required autoFocus
            style={{ width:'100%', minHeight:110, padding:'10px 14px', backgroundColor:'#f8f9fa', border:'1.5px solid #e9ecef', borderRadius:8, color:'#1a1a2e', fontSize:13, outline:'none', resize:'vertical', fontFamily:'inherit', boxSizing:'border-box' }}
          />
          <div style={{ display:'flex', gap:10, marginTop:16 }}>
            <button type="submit" disabled={loading} style={{ flex:1, padding:12, backgroundColor:loading?'#e9ecef':'#e8003d', color:loading?'#868e96':'#fff', border:'none', borderRadius:8, fontWeight:900, fontSize:13, cursor:loading?'default':'pointer', letterSpacing:'1px', textTransform:'uppercase', boxShadow:loading?'none':'0 4px 14px rgba(232,0,61,0.3)' }}>
              {loading ? 'TRAITEMENT...' : 'CONFIRMER'}
            </button>
            <button type="button" onClick={onClose} style={{ padding:'12px 20px', backgroundColor:'#f1f3f5', color:'#495057', border:'none', borderRadius:8, fontWeight:700, fontSize:13, cursor:'pointer' }}>ANNULER</button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════ */
const AdminAcademy = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [searchTerm, setSearchTerm]       = useState('');
  const [statusFilter, setStatusFilter]   = useState('');
  const [error, setError]                 = useState('');
  const [success, setSuccess]             = useState('');
  const [viewReg, setViewReg]             = useState(null);
  const [refuseModal, setRefuseModal]     = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => { fetchRegistrations(); }, []);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/admin/academy/registrations', { headers: authHeader() });
      setRegistrations(res.data.data || res.data);
    } catch(e) { setError('Erreur chargement inscriptions'); }
    finally { setLoading(false); }
  };

  const toast = (msg, isErr=false) => {
    isErr ? setError(msg) : setSuccess(msg);
    setTimeout(() => isErr ? setError('') : setSuccess(''), 3000);
  };

  const handleAccept = async (id) => {
    setActionLoading(id+'_accept');
    try {
      await axios.put(`/admin/academy/registrations/${id}/accept`, {}, { headers: authHeader() });
      toast('Inscription acceptée ✓');
      fetchRegistrations();
    } catch(e) { toast("Erreur lors de l'acceptation", true); }
    finally { setActionLoading(null); }
  };

  const handleRefuse = async (reason) => {
    setActionLoading(refuseModal.id+'_refuse');
    try {
      await axios.put(`/admin/academy/registrations/${refuseModal.id}/refuse`, { reason }, { headers: authHeader() });
      toast('Inscription refusée');
      fetchRegistrations();
    } catch(e) { toast('Erreur lors du refus', true); }
    finally { setActionLoading(null); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette inscription?')) return;
    setActionLoading(id+'_delete');
    try {
      await axios.delete(`/admin/academy/registrations/${id}`, { headers: authHeader() });
      toast('Inscription supprimée');
      fetchRegistrations();
    } catch(e) { toast('Erreur suppression', true); }
    finally { setActionLoading(null); }
  };

  const stats = {
    total:    registrations.length,
    pending:  registrations.filter(isPending).length,
    accepted: registrations.filter(isAccepted).length,
    refused:  registrations.filter(isRefused).length,
  };

  const filtered = registrations.filter(r => {
    const s = searchTerm.toLowerCase();
    const name = (r.child_name||r.child_first_name||'') + ' ' + (r.child_last_name||'');
    const matchSearch =
      name.toLowerCase().includes(s) ||
      (r.parent_name||'').toLowerCase().includes(s) ||
      (r.user?.name||'').toLowerCase().includes(s) ||
      (r.user?.email||'').toLowerCase().includes(s) ||
      (r.position||r.position_preferred||'').toLowerCase().includes(s);
    const matchStatus = !statusFilter ||
      (statusFilter==='pending'  && isPending(r))  ||
      (statusFilter==='accepted' && isAccepted(r)) ||
      (statusFilter==='refused'  && isRefused(r));
    return matchSearch && matchStatus;
  });

  return (
    <>
      <style>{`
        * { box-sizing: border-box; }
        .aa-row:hover    { background: #f8f9ff !important; cursor: pointer; }
        .aa-accept:hover { background: #c8e6c9 !important; transform: scale(1.06); }
        .aa-refuse:hover { background: #ffe0b2 !important; transform: scale(1.06); }
        .aa-delete:hover { background: #f8bbd0 !important; transform: scale(1.06); }
        .aa-view:hover   { background: #e3f2fd !important; transform: scale(1.06); }
        .aa-pill:hover   { opacity: .85; }
        @keyframes spin   { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse  { 0%,100%{transform:scale(1)} 50%{transform:scale(1.15)} }
      `}</style>

      <div style={{ padding:'28px 32px', backgroundColor:'#f0f2f5', minHeight:'100vh', fontFamily:"'Inter',sans-serif" }}>

        {/* Breadcrumb */}
        <p style={{ color:'#adb5bd', fontSize:11, fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', marginBottom:6 }}>
          ADMIN / <span style={{ color:'#e8003d' }}>ACADÉMIE</span>
        </p>

        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:30, fontWeight:900, color:'#1a1a2e', marginBottom:4, letterSpacing:'-0.5px' }}>Gestion de l'Académie</h1>
            <p style={{ color:'#868e96', fontSize:14 }}>Inscriptions — section jeunes RZAMA FC</p>
          </div>
          {stats.pending > 0 && (
            <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 18px', backgroundColor:'#fff', borderRadius:12, boxShadow:'0 1px 6px rgba(0,0,0,0.08)', border:'1px solid #f1f3f5' }}>
              <div style={{ width:10, height:10, borderRadius:'50%', backgroundColor:'#ffc107', animation:'pulse 1.5s infinite' }}/>
              <span style={{ fontSize:13, fontWeight:800, color:'#f57f17' }}>{stats.pending} inscription{stats.pending>1?'s':''} en attente</span>
            </div>
          )}
        </div>

        {/* Alerts */}
        {success && <div style={{ padding:'12px 18px', backgroundColor:'#d4edda', border:'1px solid #c3e6cb', borderRadius:8, color:'#155724', fontSize:13, fontWeight:700, marginBottom:20, animation:'fadeIn .3s ease' }}>✅ {success}</div>}
        {error   && <div style={{ padding:'12px 18px', backgroundColor:'#f8d7da', border:'1px solid #f5c6cb', borderRadius:8, color:'#721c24', fontSize:13, fontWeight:700, marginBottom:20, animation:'fadeIn .3s ease' }}>❌ {error}</div>}

        {/* Stat Cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
          {[
            { title:'Total',       value:stats.total,    accent:'#5c6bc0', icon:'📋', sub:'inscriptions' },
            { title:'En attente',  value:stats.pending,  accent:'#ffa000', icon:'⏳', sub:'à traiter'    },
            { title:'Acceptées',   value:stats.accepted, accent:'#43a047', icon:'✅', sub:'confirmées'   },
            { title:'Refusées',    value:stats.refused,  accent:'#e8003d', icon:'❌', sub:'ce mois'      },
          ].map(({ title, value, accent, icon, sub }) => (
            <div key={title} style={{ backgroundColor:'#fff', borderRadius:12, padding:'20px 22px', boxShadow:'0 1px 6px rgba(0,0,0,0.06)', borderLeft:`4px solid ${accent}`, display:'flex', alignItems:'center', gap:14 }}>
              <div style={{ width:50, height:50, borderRadius:12, backgroundColor:accent+'15', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{icon}</div>
              <div>
                <p style={{ color:'#868e96', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', margin:'0 0 2px' }}>{title}</p>
                <p style={{ color:'#1a1a2e', fontSize:28, fontWeight:900, margin:'0 0 2px', lineHeight:1 }}>{value}</p>
                <p style={{ color:'#adb5bd', fontSize:11, margin:0 }}>{sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div style={{ backgroundColor:'#fff', borderRadius:12, padding:'14px 20px', marginBottom:20, boxShadow:'0 1px 6px rgba(0,0,0,0.06)', display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
          <div style={{ flex:1, minWidth:240, position:'relative' }}>
            <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'#adb5bd' }}><SearchIcon/></span>
            <input type="text" placeholder="Rechercher par nom, email, poste..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}
              style={{ width:'100%', padding:'9px 12px 9px 36px', backgroundColor:'#f8f9fa', border:'1.5px solid #e9ecef', borderRadius:8, color:'#1a1a2e', fontSize:13, outline:'none' }}
            />
          </div>
          <div style={{ display:'flex', gap:6 }}>
            {[
              { key:'',         label:`Tous (${stats.total})` },
              { key:'pending',  label:` En attente (${stats.pending})` },
              { key:'accepted', label:` Acceptées (${stats.accepted})` },
              { key:'refused',  label:` Refusées (${stats.refused})` },
            ].map(({ key, label }) => (
              <button key={key} className="aa-pill" onClick={()=>setStatusFilter(key)} style={{
                padding:'7px 14px', borderRadius:20, border:'none', cursor:'pointer', fontSize:12, fontWeight:700, transition:'all .15s',
                backgroundColor: statusFilter===key ? '#e8003d' : '#f1f3f5',
                color:           statusFilter===key ? '#fff'    : '#666',
                boxShadow:       statusFilter===key ? '0 2px 8px rgba(232,0,61,0.25)' : 'none',
              }}>{label}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div style={{ backgroundColor:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr style={{ backgroundColor:'#f8f9fa', borderBottom:'2px solid #f1f3f5' }}>
                {['#','ENFANT','POSTE / NIVEAU','PARENT','DATE','STATUT','ACTIONS'].map(h => (
                  <th key={h} style={{ padding:'13px 20px', textAlign: ['ENFANT','PARENT'].includes(h)?'left':'center', fontWeight:700, fontSize:11, color:'#adb5bd', letterSpacing:'1.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding:70, textAlign:'center' }}>
                  <div style={{ display:'inline-block', width:36, height:36, border:'3px solid #f0f0f0', borderTop:'3px solid #e8003d', borderRadius:'50%', animation:'spin 1s linear infinite' }}/>
                  <p style={{ color:'#adb5bd', marginTop:12, fontSize:13 }}>Chargement des inscriptions...</p>
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ padding:70, textAlign:'center', color:'#adb5bd' }}>
                  <div style={{ fontSize:48, marginBottom:12 }}>🎓</div>
                  <p style={{ fontSize:15, fontWeight:700, color:'#868e96', margin:'0 0 4px' }}>Aucune inscription trouvée</p>
                  <p style={{ fontSize:13, color:'#adb5bd', margin:0 }}>Modifiez les filtres pour voir plus de résultats</p>
                </td></tr>
              ) : filtered.map((reg, i) => {
                const sc = statusConfig[reg.status] || statusConfig['pending'];
                const childName = [reg.child_first_name||reg.child_name, reg.child_last_name].filter(Boolean).join(' ') || '—';
                const parentName = reg.user?.name || reg.parent_name || '—';
                const parentEmail = reg.user?.email || reg.parent_email || '';
                const age = reg.child_age || getAge(reg.birth_date) || getAge(reg.child_birth_date);
                const pending = isPending(reg);

                return (
                  <tr key={reg.id} className="aa-row" onClick={()=>setViewReg(reg)} style={{ borderBottom:'1px solid #f8f9fa', opacity:actionLoading?.startsWith(reg.id)?0.5:1, transition:'all .15s' }}>

                    {/* # */}
                    <td style={{ padding:'14px 20px', textAlign:'center', color:'#ced4da', fontWeight:700, fontSize:12 }} onClick={e=>e.stopPropagation()}>{i+1}</td>

                    {/* ENFANT */}
                    <td style={{ padding:'14px 20px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <ChildAvatar photo={reg.photo || reg.child_photo} name={childName} size={44}/>
                        <div>
                          <p style={{ fontWeight:800, color:'#1a1a2e', fontSize:14, margin:'0 0 3px' }}>{childName}</p>
                          <p style={{ color:'#adb5bd', fontSize:11, margin:0 }}>{age ? `${age} ans` : reg.birth_date ? fmtDate(reg.birth_date) : ''}</p>
                        </div>
                      </div>
                    </td>

                    {/* POSTE / NIVEAU */}
                    <td style={{ padding:'14px 20px', textAlign:'center' }}>
                      <p style={{ margin:'0 0 4px' }}>
                        <span style={{ padding:'3px 10px', backgroundColor:'#fff4f4', color:'#e8003d', borderRadius:20, fontSize:12, fontWeight:700 }}>
                          {reg.position || reg.position_preferred || '—'}
                        </span>
                      </p>
                      <span style={{ padding:'2px 8px', backgroundColor:'#f8f9fa', color:'#868e96', borderRadius:20, fontSize:11 }}>
                        {reg.experience || reg.experience_level || 'Débutant'}
                      </span>
                    </td>

                    {/* PARENT */}
                    <td style={{ padding:'14px 20px' }}>
                      <p style={{ fontWeight:700, color:'#1a1a2e', fontSize:13, margin:'0 0 3px' }}>{parentName}</p>
                      <p style={{ color:'#adb5bd', fontSize:11, margin:0 }}>{parentEmail}</p>
                    </td>

                    {/* DATE */}
                    <td style={{ padding:'14px 20px', textAlign:'center' }}>
                      <p style={{ color:'#495057', fontWeight:600, fontSize:12, margin:0 }}>{fmtDate(reg.created_at)}</p>
                    </td>

                    {/* STATUT */}
                    <td style={{ padding:'14px 20px', textAlign:'center' }}>
                      <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'5px 12px', backgroundColor:sc.bg, color:sc.color, borderRadius:20, fontSize:11, fontWeight:700 }}>
                        <span style={{ width:7, height:7, borderRadius:'50%', backgroundColor:sc.dot }}/>
                        {sc.label}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td style={{ padding:'14px 20px', textAlign:'center' }} onClick={e=>e.stopPropagation()}>
                      <div style={{ display:'flex', gap:6, justifyContent:'center' }}>
                        <button className="aa-view" onClick={()=>setViewReg(reg)} title="Voir détails"
                          style={{ width:32, height:32, borderRadius:8, border:'1px solid #bbdefb', backgroundColor:'#e3f2fd', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#1565c0', transition:'all .15s' }}>
                          <EyeIcon/>
                        </button>
                        {pending && (<>
                          <button className="aa-accept" onClick={()=>handleAccept(reg.id)} title="Accepter"
                            style={{ width:32, height:32, borderRadius:8, border:'1px solid #c8e6c9', backgroundColor:'#e8f5e9', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#2e7d32', transition:'all .15s' }}>
                            <CheckIcon/>
                          </button>
                          <button className="aa-refuse" onClick={()=>setRefuseModal(reg)} title="Refuser"
                            style={{ width:32, height:32, borderRadius:8, border:'1px solid #ffe0b2', backgroundColor:'#fff3e0', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#e65100', transition:'all .15s' }}>
                            <XIcon/>
                          </button>
                        </>)}
                        <button className="aa-delete" onClick={()=>handleDelete(reg.id)} title="Supprimer"
                          style={{ width:32, height:32, borderRadius:8, border:'1px solid #ffe3e3', backgroundColor:'#fff5f5', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:'#e8003d', transition:'all .15s' }}>
                          <TrashIcon/>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length > 0 && (
            <div style={{ padding:'12px 20px', borderTop:'1px solid #f1f3f5', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <p style={{ color:'#868e96', fontSize:13 }}><strong>{filtered.length}</strong> inscription{filtered.length>1?'s':''} affichée{filtered.length>1?'s':''}</p>
              <p style={{ color:'#adb5bd', fontSize:12 }}>✅ {stats.accepted} · ⏳ {stats.pending} · ❌ {stats.refused}</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {viewReg && (
        <ViewModal
          reg={viewReg}
          onClose={()=>setViewReg(null)}
          onAccept={handleAccept}
          onRefuse={(r)=>{ setViewReg(null); setRefuseModal(r); }}
          onDelete={handleDelete}
        />
      )}
      {refuseModal && (
        <RefuseModal
          registration={refuseModal}
          onClose={()=>setRefuseModal(null)}
          onConfirm={handleRefuse}
        />
      )}
    </>
  );
};

export default AdminAcademy;