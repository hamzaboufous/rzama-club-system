import React, { useState, useEffect } from 'react';
import axios from '../../api/axios';
import messageService from '../../services/messageService';

/* ── Icons ── */
const SearchIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
  </svg>
);
const ReplyIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
  </svg>
);
const SendIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
  </svg>
);

const PER_PAGE = 7;

const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [showReply, setShowReply] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { fetchMessages(); }, [filter, search]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter !== 'all') params.status = filter;
      if (search) params.search = search;
      
      const response = await messageService.getAll(params);
      setMessages(response.data.data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      // Sample data for fallback
      setMessages([
        { id:1, name:'Karim Benzema',  email:'k.benzema@gmail.com',  subject:'Inscription Académie',    message:'Bonjour, je souhaite inscrire mon fils de 10 ans à l\'académie de football. Quelles sont les conditions?', status:'unread',  created_at:'2024-03-15T10:30:00' },
        { id:2, name:'Sarah Connor',   email:'s.connor@gmail.com',   subject:'Demande de transfert',    message:'Je suis intéressé par un transfert vers votre club. J\'ai 22 ans et joue en position de milieu.', status:'read',    created_at:'2024-03-14T14:20:00' },
        { id:3, name:'Marc Antoine',   email:'m.antoine@yahoo.fr',   subject:'Sponsoring RZAMA FC',     message:'Notre entreprise souhaite discuter d\'un partenariat de sponsoring avec votre club pour la prochaine saison.', status:'replied', created_at:'2024-03-13T09:15:00' },
      ]);
    } finally { 
      setLoading(false); 
    }
  };

  const selectMessage = async (msg) => {
    setSelected(msg);
    setShowReply(false);
    setReplyText('');
    
    // Auto mark as read
    if (msg.status === 'unread') {
      try {
        await messageService.getOne(msg.id);
        setMessages(prev => prev.map(m => m.id===msg.id ? {...m, status:'read'} : m));
      } catch (error) {
        console.error('Error marking as read:', error);
      }
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce message?')) return;
    try {
      await messageService.delete(id);
      setMessages(prev => prev.filter(m => m.id !== id));
      if (selected?.id === id) {
        setSelected(null);
        setShowReply(false);
      }
      setSuccess('Message supprimé!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Erreur lors de la suppression');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      await messageService.reply(selected.id, replyText);
      setMessages(prev => prev.map(m => m.id===selected.id ? {...m, status:'replied', admin_reply: replyText, replied_at: new Date().toISOString()} : m));
      setSelected(prev => ({...prev, status:'replied', admin_reply: replyText, replied_at: new Date().toISOString()}));
      setSuccess('Réponse envoyée!');
      setShowReply(false);
      setReplyText('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Erreur lors de l\'envoi de la réponse');
      setTimeout(() => setError(''), 3000);
    }
  };

  const fmtDate = (d) => {
    if (!d) return '—';
    const dt = new Date(d);
    const now = new Date();
    const diff = now - dt;
    if (diff < 3600000) return `Il y a ${Math.floor(diff/60000)} min`;
    if (diff < 86400000) return `Il y a ${Math.floor(diff/3600000)}h`;
    return dt.toLocaleDateString('fr-FR',{ day:'numeric', month:'short' });
  };

  const statusConfig = {
    unread:  { bg:'#fff4f4', color:'#e8003d', label:'Non lu',  dot:'#e8003d' },
    read:    { bg:'#f0f2f5', color:'#868e96', label:'Lu',      dot:'#adb5bd' },
    replied: { bg:'#e8f5e9', color:'#22c55e', label:'Répondu', dot:'#22c55e' },
  };

  const getInitials = (n) => n?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2)||'?';
  const getColor = (n) => ['#e8003d','#3b82f6','#8b5cf6','#f59e0b','#10b981'][( n?.charCodeAt(0)||0)%5];

  const totalPages = Math.ceil(messages.length / PER_PAGE);
  const paged = messages.slice((page-1) * PER_PAGE, page * PER_PAGE);
  const unreadCount = messages.filter(m=>m.status==='unread').length;

  return (
    <>
      <style>{`
        .am-row:hover   { background:#f8f9ff !important; }
        .am-del:hover   { background:#fce4ec !important; }
        .am-tab:hover   { color:#1a1a2e !important; }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>

      <div style={{ padding:'28px 32px', backgroundColor:'#f0f2f5', minHeight:'100vh', fontFamily:"'Inter',sans-serif" }}>

        {/* ── Header ── */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
          <div>
            <h1 style={{ fontSize:28, fontWeight:900, color:'#1a1a2e', marginBottom:5 }}>
              Messages
              {unreadCount > 0 && (
                <span style={{ marginLeft:12, padding:'3px 10px', backgroundColor:'#e8003d', color:'#fff', borderRadius:20, fontSize:13, fontWeight:700, verticalAlign:'middle' }}>
                  {unreadCount}
                </span>
              )}
            </h1>
            <p style={{ color:'#868e96', fontSize:14 }}>Gérez les messages et demandes des visiteurs.</p>
          </div>
        </div>

        {/* ── Alerts ── */}
        {success && <div style={{ padding:'11px 16px', backgroundColor:'#d4edda', borderRadius:6, marginBottom:16, color:'#155724', fontWeight:600, border:'1px solid #c3e6cb' }}>✅ {success}</div>}
        {error   && <div style={{ padding:'11px 16px', backgroundColor:'#f8d7da', borderRadius:6, marginBottom:16, color:'#721c24', fontWeight:600, border:'1px solid #f5c6cb' }}>❌ {error}</div>}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 420px', gap:20, alignItems:'start' }}>

          {/* ── LEFT — list ── */}
          <div style={{ backgroundColor:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 1px 6px rgba(0,0,0,0.06)' }}>

            {/* Search bar */}
            <div style={{ padding:'16px 20px', borderBottom:'1px solid #f1f3f5' }}>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'#adb5bd' }}><SearchIcon/></span>
                <input 
                  value={search} 
                  onChange={e=>{setSearch(e.target.value);setPage(1);}} 
                  placeholder="Rechercher..."
                  style={{ 
                    width:'100%', 
                    padding:'10px 14px 10px 34px', 
                    backgroundColor:'#f8f9fa', 
                    border:'1.5px solid #e9ecef', 
                    borderRadius:6, 
                    color:'#1a1a2e', 
                    fontSize:13, 
                    outline:'none', 
                    fontFamily:"'Inter',sans-serif" 
                  }}
                />
              </div>
            </div>

            {/* Filter tabs */}
            <div style={{ padding:'0 20px 16px', display:'flex', gap:8 }}>
              {['all','unread','read','replied'].map(f => (
                <button key={f} className="am-tab"
                  onClick={() => { setFilter(f); setPage(1); }}
                  style={{
                    padding:'8px 16px', 
                    border:'none', 
                    borderRadius:6, 
                    cursor:'pointer',
                    backgroundColor: filter===f ? '#e8003d' : '#f8f9fa',
                    color: filter===f ? '#fff' : '#868e96',
                    fontWeight:700, 
                    fontSize:11, 
                    letterSpacing:'1px', 
                    textTransform:'uppercase',
                    transition:'all .15s',
                    boxShadow: filter===f ? '0 2px 8px rgba(232,0,61,0.3)' : 'none',
                  }}>
                  {f==='all'?'TOUS':f==='unread'?'NON LUS':f==='read'?'LUS':'RÉPONDUS'}
                </button>
              ))}
            </div>

            {/* Messages list */}
            {loading ? (
              <div style={{ padding:60, textAlign:'center' }}>
                <div style={{ display:'inline-block', width:28, height:28, border:'3px solid #f0f0f0', borderTop:'3px solid #e8003d', borderRadius:'50%', animation:'spin 1s linear infinite' }}/>
              </div>
            ) : paged.length === 0 ? (
              <div style={{ padding:60, textAlign:'center', color:'#adb5bd', fontSize:14 }}>Aucun message trouvé</div>
            ) : paged.map(m => {
              const sc = statusConfig[m.status] || statusConfig['read'];
              const isSelected = selected?.id === m.id;
              return (
                <div key={m.id} className="am-row"
                  onClick={() => selectMessage(m)}
                  style={{
                    padding:'16px 20px',
                    borderBottom:'1px solid #f8f9fa',
                    cursor:'pointer',
                    backgroundColor: isSelected ? '#fff8f8' : m.status==='unread' ? '#fffafa' : '#fff',
                    borderLeft: isSelected ? '3px solid #e8003d' : '3px solid transparent',
                    transition:'all .15s',
                  }}>
                  <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
                    {/* Avatar */}
                    <div style={{ 
                      width:40, 
                      height:40, 
                      borderRadius:'50%', 
                      backgroundColor:getColor(m.name), 
                      display:'flex', 
                      alignItems:'center', 
                      justifyContent:'center', 
                      color:'#fff', 
                      fontWeight:800, 
                      fontSize:13, 
                      flexShrink:0 
                    }}>
                      {getInitials(m.name)}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:3 }}>
                        <p style={{ 
                          fontWeight: m.status==='unread'?800:600, 
                          color:'#1a1a2e', 
                          fontSize:13, 
                          whiteSpace:'nowrap', 
                          overflow:'hidden', 
                          textOverflow:'ellipsis', 
                          maxWidth:180 
                        }}>{m.name}</p>
                        <span style={{ color:'#adb5bd', fontSize:11, whiteSpace:'nowrap', marginLeft:8 }}>{fmtDate(m.created_at)}</span>
                      </div>
                      <p style={{ 
                        color:'#495057', 
                        fontSize:12, 
                        fontWeight: m.status==='unread'?700:500, 
                        marginBottom:4, 
                        whiteSpace:'nowrap', 
                        overflow:'hidden', 
                        textOverflow:'ellipsis' 
                      }}>{m.subject}</p>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <p style={{ 
                          color:'#adb5bd', 
                          fontSize:11, 
                          whiteSpace:'nowrap', 
                          overflow:'hidden', 
                          textOverflow:'ellipsis', 
                          maxWidth:200 
                        }}>{m.message?.slice(0, 50)}...</p>
                        <span style={{ 
                          display:'inline-flex', 
                          alignItems:'center', 
                          gap:4, 
                          padding:'2px 8px', 
                          backgroundColor:sc.bg, 
                          color:sc.color, 
                          borderRadius:10, 
                          fontSize:9, 
                          fontWeight:700, 
                          flexShrink:0, 
                          marginLeft:6 
                        }}>
                          <span style={{ 
                            width:5, 
                            height:5, 
                            borderRadius:'50%', 
                            backgroundColor:sc.dot, 
                            display:'inline-block' 
                          }}/>
                          {sc.label}
                        </span>
                      </div>
                    </div>

                    {/* Delete btn */}
                    <button className="am-del"
                      onClick={e => { e.stopPropagation(); handleDelete(m.id); }}
                      style={{ 
                        width:28, 
                        height:28, 
                        borderRadius:6, 
                        border:'1px solid #ffe3e3', 
                        backgroundColor:'#fff5f5', 
                        cursor:'pointer', 
                        display:'flex', 
                        alignItems:'center', 
                        justifyContent:'center', 
                        color:'#e8003d', 
                        flexShrink:0, 
                        transition:'all .15s' 
                      }}>
                      <TrashIcon/>
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ 
                padding:'12px 20px', 
                borderTop:'1px solid #f1f3f5', 
                display:'flex', 
                justifyContent:'space-between', 
                alignItems:'center' 
              }}>
                <p style={{ color:'#adb5bd', fontSize:12 }}>{messages.length} messages</p>
                <div style={{ display:'flex', gap:4 }}>
                  <button 
                    onClick={() => setPage(p=>Math.max(1,p-1))} 
                    disabled={page===1}
                    style={{ 
                      width:28, 
                      height:28, 
                      borderRadius:5, 
                      border:'1px solid #e9ecef', 
                      backgroundColor:'#fff', 
                      cursor:page===1?'default':'pointer', 
                      display:'flex', 
                      alignItems:'center', 
                      justifyContent:'center', 
                      color:page===1?'#ced4da':'#495057' 
                    }}>
                    ←
                  </button>
                  {Array.from({length:totalPages},(_,i)=>i+1).map(p=>(
                    <button key={p} onClick={()=>setPage(p)}
                      style={{ 
                        width:28, 
                        height:28, 
                        borderRadius:5, 
                        border:page===p?'none':'1px solid #e9ecef', 
                        cursor:'pointer', 
                        fontWeight:700, 
                        fontSize:12, 
                        backgroundColor:page===p?'#e8003d':'#fff', 
                        color:page===p?'#fff':'#495057' 
                      }}>
                      {p}
                    </button>
                  ))}
                  <button 
                    onClick={() => setPage(p=>Math.min(totalPages,p+1))} 
                    disabled={page===totalPages}
                    style={{ 
                      width:28, 
                      height:28, 
                      borderRadius:5, 
                      border:'1px solid #e9ecef', 
                      backgroundColor:'#fff', 
                      cursor:page===totalPages?'default':'pointer', 
                      display:'flex', 
                      alignItems:'center', 
                      justifyContent:'center', 
                      color:page===totalPages?'#ced4da':'#495057' 
                    }}>
                    →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT — detail ── */}
          <div style={{ 
            backgroundColor:'#fff', 
            borderRadius:12, 
            boxShadow:'0 1px 6px rgba(0,0,0,0.06)', 
            overflow:'hidden', 
            position:'sticky', 
            top:20 
          }}>
            {!selected ? (
              <div style={{ padding:60, textAlign:'center' }}>
                <div style={{ 
                  width:56, 
                  height:56, 
                  borderRadius:'50%', 
                  backgroundColor:'#f1f3f5', 
                  display:'flex', 
                  alignItems:'center', 
                  justifyContent:'center', 
                  margin:'0 auto 16px' 
                }}>
                  <svg width="24" height="24" fill="none" stroke="#adb5bd" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                </div>
                <p style={{ color:'#adb5bd', fontSize:13, fontWeight:600 }}>Sélectionnez un message</p>
              </div>
            ) : (
              <>
                {/* Message header */}
                <div style={{ 
                  padding:'20px 22px', 
                  borderBottom:'1px solid #f1f3f5', 
                  backgroundColor:'#fafafa' 
                }}>
                  <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
                    <div style={{ 
                      width:44, 
                      height:44, 
                      borderRadius:'50%', 
                      backgroundColor:getColor(selected.name), 
                      display:'flex', 
                      alignItems:'center', 
                      justifyContent:'center', 
                      color:'#fff', 
                      fontWeight:800, 
                      fontSize:15 
                    }}>
                      {getInitials(selected.name)}
                    </div>
                    <div>
                      <p style={{ fontWeight:800, color:'#1a1a2e', fontSize:14 }}>{selected.name}</p>
                      <p style={{ color:'#adb5bd', fontSize:11 }}>{selected.email}</p>
                    </div>
                    <span style={{ 
                      marginLeft:'auto', 
                      color:'#adb5bd', 
                      fontSize:11 
                    }}>{fmtDate(selected.created_at)}</span>
                  </div>
                  <p style={{ fontWeight:700, color:'#1a1a2e', fontSize:15 }}>{selected.subject}</p>
                </div>

                {/* Message body */}
                <div style={{ padding:'20px 22px', borderBottom:'1px solid #f1f3f5' }}>
                  <p style={{ color:'#495057', fontSize:13, lineHeight:1.8, whiteSpace:'pre-wrap' }}>{selected.message}</p>
                </div>

                {/* Reply section if already replied */}
                {selected.status === 'replied' && selected.admin_reply && (
                  <div style={{ padding:'20px 22px', borderBottom:'1px solid #f1f3f5' }}>
                    <p style={{ 
                      color:'#14b8a6', 
                      fontSize:11, 
                      fontWeight:700, 
                      letterSpacing:'1px', 
                      textTransform:'uppercase', 
                      marginBottom:8 
                    }}>RÉPONSE ENVOYÉE</p>
                    <div style={{ 
                      backgroundColor:'#f0fdfa', 
                      border:'1px solid #14b8a6', 
                      borderRadius:8, 
                      padding:16 
                    }}>
                      <p style={{ 
                        color:'#0f766e', 
                        fontSize:13, 
                        lineHeight:1.6, 
                        margin:0, 
                        whiteSpace:'pre-wrap' 
                      }}>{selected.admin_reply}</p>
                      <p style={{ 
                        color:'#14b8a6', 
                        fontSize:11, 
                        margin:'8px 0 0 0', 
                        fontStyle:'italic' 
                      }}>
                        {selected.replied_at ? `Envoyée le ${new Date(selected.replied_at).toLocaleDateString('fr-FR', { 
                          day:'numeric', 
                          month:'long', 
                          year:'numeric', 
                          hour:'2-digit', 
                          minute:'2-digit' 
                        })}` : ''}
                      </p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div style={{ 
                  padding:'16px 22px', 
                  borderBottom:'1px solid #f1f3f5', 
                  display:'flex', 
                  gap:10 
                }}>
                  {selected.status !== 'replied' && (
                    <button onClick={() => setShowReply(!showReply)}
                      style={{ 
                        display:'flex', 
                        alignItems:'center', 
                        gap:7, 
                        padding:'9px 18px', 
                        backgroundColor:'#e8003d', 
                        color:'#fff', 
                        border:'none', 
                        borderRadius:6, 
                        fontWeight:700, 
                        fontSize:12, 
                        cursor:'pointer', 
                        letterSpacing:'1px', 
                        boxShadow:'0 3px 10px rgba(232,0,61,0.3)', 
                        flex:1, 
                        justifyContent:'center' 
                      }}>
                      <ReplyIcon/> RÉPONDRE
                    </button>
                  )}
                  <button onClick={() => handleDelete(selected.id)}
                    style={{ 
                      display:'flex', 
                      alignItems:'center', 
                      gap:7, 
                      padding:'9px 18px', 
                      backgroundColor:'#fff5f5', 
                      color:'#e8003d', 
                      border:'1px solid #ffe3e3', 
                      borderRadius:6, 
                      fontWeight:700, 
                      fontSize:12, 
                      cursor:'pointer', 
                      letterSpacing:'1px' 
                    }}>
                    <TrashIcon/> SUPPRIMER
                  </button>
                </div>

                {/* Reply form */}
                {showReply && selected.status !== 'replied' && (
                  <form onSubmit={handleReply} style={{ padding:'16px 22px' }}>
                    <p style={{ 
                      color:'#6c757d', 
                      fontSize:11, 
                      fontWeight:700, 
                      letterSpacing:'1px', 
                      textTransform:'uppercase', 
                      marginBottom:8 
                    }}>VOTRE RÉPONSE</p>
                    <textarea
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      placeholder={`Répondre à ${selected.name}...`}
                      rows={5}
                      style={{ 
                        width:'100%', 
                        padding:'12px 14px', 
                        backgroundColor:'#f8f9fa', 
                        border:'1.5px solid #e9ecef', 
                        borderRadius:6, 
                        color:'#1a1a2e', 
                        fontSize:13, 
                        outline:'none', 
                        resize:'vertical', 
                        fontFamily:"'Inter',sans-serif", 
                        lineHeight:1.6 
                      }}
                    />
                    <div style={{ display:'flex', gap:10, marginTop:12 }}>
                      <button type="submit"
                        style={{ 
                          display:'flex', 
                          alignItems:'center', 
                          gap:7, 
                          padding:'10px 20px', 
                          backgroundColor:'#e8003d', 
                          color:'#fff', 
                          border:'none', 
                          borderRadius:6, 
                          fontWeight:700, 
                          fontSize:12, 
                          cursor:'pointer', 
                          flex:1, 
                          justifyContent:'center', 
                          boxShadow:'0 3px 10px rgba(232,0,61,0.3)' 
                        }}>
                        <SendIcon/> ENVOYER
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setShowReply(false)}
                        style={{ 
                          padding:'10px 16px', 
                          backgroundColor:'#f1f3f5', 
                          color:'#495057', 
                          border:'none', 
                          borderRadius:6, 
                          fontWeight:700, 
                          fontSize:12, 
                          cursor:'pointer' 
                        }}>
                        ANNULER
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminMessages;