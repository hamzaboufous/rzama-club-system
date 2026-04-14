import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import academyService from '../../services/academyService';

const Academy = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const photoRef = useRef();

  const [formData, setFormData] = useState({
    // Enfant
    child_name:      '',
    birth_date:      '',
    position:        '',
    level:           'Débutant',
    child_city:      '',
    medical_notes:   '',
    // Parent
    parent_phone:    '',
    parent_address:  '',
    parent_relation: 'Père',
    // Extra
    message:         '',
    photo:           null,   // File object
  });

  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState('');
  const [error,    setError]    = useState('');
  const [step,     setStep]     = useState(1); // 1 = enfant, 2 = parent, 3 = confirm

  const handleInput = (e) => {
    const { name, value } = e.target;
    setFormData(p => ({ ...p, [name]: value }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFormData(p => ({ ...p, photo: file }));
    const reader = new FileReader();
    reader.onload = ev => setPhotoPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const fd = new FormData();
      fd.append('child_name',      formData.child_name);
      fd.append('birth_date',      formData.birth_date);
      fd.append('position',        formData.position);
      fd.append('level',           formData.level || 'Débutant');
      fd.append('child_city',      formData.child_city || '');
      fd.append('medical_notes',   formData.medical_notes || '');
      fd.append('parent_phone',    formData.parent_phone || '');
      fd.append('parent_address',  formData.parent_address || '');
      fd.append('parent_relation', formData.parent_relation || 'Père');
      fd.append('message',         formData.message || '');
      if (formData.photo instanceof File) {
        fd.append('photo', formData.photo);
      }
      await academyService.registerChild(fd);
      setSuccess("Inscription soumise avec succès ! Nous vous contacterons dans les 48h.");
      setFormData({ child_name:'', birth_date:'', position:'', level:'Débutant', child_city:'', medical_notes:'', parent_phone:'', parent_address:'', parent_relation:'Père', message:'', photo:null });
      setPhotoPreview(null);
      setStep(1);
    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Style helpers ── */
  const inp = {
    width:'100%', padding:'12px 16px', backgroundColor:'#0a0a0a', border:'1px solid #2a2a2a',
    borderRadius:6, color:'#fff', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box',
    transition:'border-color .2s',
  };
  const lbl = { display:'block', color:'#888', fontSize:11, fontWeight:700, letterSpacing:'1.5px', textTransform:'uppercase', marginBottom:8 };
  const focus = e => e.target.style.borderColor = '#f70a49';
  const blur  = e => e.target.style.borderColor = '#2a2a2a';

  const features = [
    { icon:'🏆', title:'Coaching d\'Élite', desc:"Entraîneurs professionnels licenciés UEFA avec des années d'expérience dans le développement des jeunes talents.", img:'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=400&h=250&fit=crop' },
    { icon:'📈', title:'Vers le Professionnalisme', desc:"Parcours de développement clair de l'académie des jeunes à la première équipe avec des opportunités de détection régulières.",img:'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=400&h=250&fit=crop' },
    { icon:'⭐', title:'Développement Total', desc:"Développement technique, tactique et physique dans un environnement bienveillant avec des installations de classe mondiale.", img:'https://images.unsplash.com/photo-1551958219-acbc630e2914?w=400&h=250&fit=crop' },
  ];

  const stats = [
    { value:'200+', label:'Joueurs formés' },
    { value:'15+',  label:"Années d'expérience" },
    { value:'50+',  label:'Joueurs professionnels' },
    { value:'98%',  label:'Taux de satisfaction' },
  ];

  const STEPS = ['Informations Enfant', 'Informations Parent', 'Confirmation'];

  return (
    <div style={{ minHeight:'100vh', backgroundColor:'#0a0a0a', fontFamily:"'Inter',sans-serif" }}>
      <style>{`
        .ac-inp:focus { border-color: #f60041 !important; }
        .ac-btn:hover { opacity: .85; transform: translateY(-1px); }
        .ac-card:hover { transform: translateY(-4px); border-color: #e8003d44 !important; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        select option { background: #0a0a0a; }
        input[type='date']::-webkit-calendar-picker-indicator { filter: invert(1) opacity(0.4); }
      `}</style>

      {/* ── HERO ── */}
      <section style={{ position:'relative', minHeight:520, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden',
        backgroundImage:'url(https://images.unsplash.com/photo-1540747913346-19378d67b8d4?w=1600&fit=crop)', backgroundSize:'cover', backgroundPosition:'center' }}>
        <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.82)' }}/>
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to bottom, transparent 60%, #0a0a0a)' }}/>
        <div style={{ position:'relative', zIndex:10, textAlign:'center', padding:'80px 24px', maxWidth:860, margin:'0 auto', animation:'fadeUp .8s ease' }}>
          <span style={{ display:'inline-block', padding:'6px 18px', backgroundColor:'#e8003d', color:'#fff', fontSize:11, fontWeight:800, letterSpacing:'3px', textTransform:'uppercase', borderRadius:2, marginBottom:24 }}>
            RZAMA ACADEMY
          </span>
          <h1 style={{ color:'#fff', fontSize:'clamp(2rem,6vw,4rem)', fontWeight:900, textTransform:'uppercase', lineHeight:1.1, marginBottom:20 }}>
            Build Your Football Future at{' '}
            <span style={{ color:'#e8003d' }}>RZAMA Academy</span>
          </h1>
          <p style={{ color:'#aaa', fontSize:16, lineHeight:1.7, maxWidth:620, margin:'0 auto 32px' }}>
            Rejoignez notre programme d'élite de développement des jeunes et franchissez le premier pas vers le football professionnel.
          </p>
          {!isAuthenticated && (
            <button onClick={()=>navigate('/login')} className="ac-btn"
              style={{ padding:'14px 36px', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:4, fontWeight:900, fontSize:15, cursor:'pointer', letterSpacing:'1px', textTransform:'uppercase', transition:'all .2s' }}>
              Se connecter pour s'inscrire →
            </button>
          )}
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ backgroundColor:'#e8003d', padding:'28px 24px' }}>
        <div style={{ maxWidth:900, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:24, textAlign:'center' }}>
          {stats.map((s,i) => (
            <div key={i}>
              <div style={{ fontSize:34, fontWeight:900, color:'#fff' }}>{s.value}</div>
              <div style={{ fontSize:13, fontWeight:600, color:'rgba(255,255,255,0.8)', marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── WHY RZAMA ── */}
      <section style={{ backgroundColor:'#111', padding:'80px 24px' }}>
        <div style={{ maxWidth:1100, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:56 }}>
            <p style={{ color:'#e8003d', fontSize:11, fontWeight:800, letterSpacing:'3px', textTransform:'uppercase', marginBottom:10 }}>POURQUOI NOUS CHOISIR</p>
            <h2 style={{ color:'#fff', fontSize:34, fontWeight:900, textTransform:'uppercase', margin:0 }}>Pourquoi l'Académie RZAMA ?</h2>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:20 }}>
            {features.map((f,i) => (
              <div key={i} className="ac-card" style={{ backgroundColor:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:8, overflow:'hidden', transition:'all .25s' }}>
                <div style={{ position:'relative' }}>
                  <img src={f.img} alt={f.title} style={{ width:'100%', height:180, objectFit:'cover', display:'block' }}/>
                  <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, #1a1a1a, transparent)' }}/>
                  <div style={{ position:'absolute', bottom:16, left:16, width:44, height:44, borderRadius:'50%', backgroundColor:'#e8003d', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>
                    {f.icon}
                  </div>
                </div>
                <div style={{ padding:24 }}>
                  <h3 style={{ color:'#fff', fontSize:17, fontWeight:900, textTransform:'uppercase', marginBottom:10 }}>{f.title}</h3>
                  <p style={{ color:'#888', fontSize:13, lineHeight:1.7, margin:0 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── REGISTRATION FORM ── */}
      <section style={{ backgroundColor:'#111', padding:'80px 24px' }}>
        <div style={{ maxWidth:760, margin:'0 auto' }}>

          {!isAuthenticated ? (
            <div style={{ textAlign:'center', padding:'64px 32px', backgroundColor:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:12 }}>
              <div style={{ width:80, height:80, borderRadius:'50%', backgroundColor:'#e8003d22', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 24px', fontSize:36 }}>🔒</div>
              <h3 style={{ color:'#fff', fontSize:24, fontWeight:900, textTransform:'uppercase', marginBottom:12 }}>Connexion Requise</h3>
              <p style={{ color:'#888', marginBottom:32, fontSize:14 }}>Connectez-vous pour inscrire votre enfant à l'académie RZAMA FC.</p>
              <button onClick={()=>navigate('/login')} className="ac-btn"
                style={{ padding:'14px 36px', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:4, fontWeight:900, fontSize:14, cursor:'pointer', transition:'all .2s' }}>
                Se Connecter →
              </button>
            </div>
          ) : (
            <div style={{ backgroundColor:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:12, overflow:'hidden', animation:'fadeUp .5s ease' }}>

              {/* Form Header */}
              <div style={{ padding:'32px 36px 24px', borderBottom:'1px solid #2a2a2a', textAlign:'center' }}>
                <h2 style={{ color:'#fff', fontSize:26, fontWeight:900, textTransform:'uppercase', letterSpacing:'2px', margin:'0 0 8px' }}>
                  ACADEMY REGISTRATION
                </h2>
                <div style={{ width:48, height:3, backgroundColor:'#e8003d', margin:'0 auto 20px' }}/>

                {/* Step indicator */}
                <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:0 }}>
                  {STEPS.map((s, i) => (
                    <React.Fragment key={i}>
                      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                        <div style={{ width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900, fontSize:13, transition:'all .3s',
                          backgroundColor: step > i+1 ? '#e8003d' : step === i+1 ? '#e8003d' : '#2a2a2a',
                          color: step >= i+1 ? '#fff' : '#555',
                          boxShadow: step === i+1 ? '0 0 0 4px rgba(232,0,61,0.2)' : 'none'
                        }}>
                          {step > i+1 ? '✓' : i+1}
                        </div>
                        <span style={{ fontSize:10, fontWeight:700, color: step === i+1 ? '#e8003d' : '#555', letterSpacing:'0.5px', textTransform:'uppercase', whiteSpace:'nowrap' }}>{s}</span>
                      </div>
                      {i < STEPS.length-1 && (
                        <div style={{ width:60, height:2, margin:'0 8px', marginBottom:20, backgroundColor: step > i+1 ? '#e8003d' : '#2a2a2a', transition:'background .3s' }}/>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ padding:'28px 36px' }}>

                  {/* Alerts */}
                  {success && (
                    <div style={{ padding:'14px 18px', backgroundColor:'#0a2a0a', border:'1px solid #1a5a1a', borderRadius:8, marginBottom:24, color:'#4caf50', fontSize:13, fontWeight:600 }}>
                      ✅ {success}
                    </div>
                  )}
                  {error && (
                    <div style={{ padding:'14px 18px', backgroundColor:'#2a0a0a', border:'1px solid #5a1a1a', borderRadius:8, marginBottom:24, color:'#e8003d', fontSize:13, fontWeight:600 }}>
                      ❌ {error}
                    </div>
                  )}

                  {/* ── STEP 1: ENFANT ── */}
                  {step === 1 && (
                    <div style={{ animation:'fadeUp .3s ease' }}>
                      <p style={{ color:'#e8003d', fontSize:11, fontWeight:800, letterSpacing:'2px', textTransform:'uppercase', marginBottom:24, paddingBottom:10, borderBottom:'1px solid #2a2a2a' }}>
                         INFORMATIONS DE L'ENFANT
                      </p>

                      {/* Photo Upload */}
                      <div style={{ marginBottom:24 }}>
                        <label style={lbl}>Photo de l'enfant</label>
                        <div style={{ display:'flex', alignItems:'center', gap:20 }}>
                          <div onClick={()=>photoRef.current.click()} style={{ width:90, height:90, borderRadius:14, border:'2px dashed #333', backgroundColor:'#0a0a0a', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', overflow:'hidden', flexShrink:0, transition:'border-color .2s' }}
                            onMouseEnter={e=>e.currentTarget.style.borderColor='#e8003d'}
                            onMouseLeave={e=>e.currentTarget.style.borderColor='#333'}>
                            {photoPreview
                              ? <img src={photoPreview} alt="preview" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                              : <div style={{ textAlign:'center' }}><div style={{ fontSize:28, marginBottom:4 }}>📸</div><div style={{ color:'#555', fontSize:10, fontWeight:700, letterSpacing:'1px' }}>UPLOAD</div></div>
                            }
                          </div>
                          <div style={{ flex:1 }}>
                            <button type="button" onClick={()=>photoRef.current.click()}
                              style={{ width:'100%', padding:'10px 14px', backgroundColor:'#0a0a0a', border:'1px dashed #333', borderRadius:6, color:'#666', fontSize:13, cursor:'pointer', textAlign:'left', display:'flex', alignItems:'center', gap:8, transition:'all .2s' }}
                              onMouseEnter={e=>{e.currentTarget.style.borderColor='#e8003d';e.currentTarget.style.color='#e8003d';}}
                              onMouseLeave={e=>{e.currentTarget.style.borderColor='#333';e.currentTarget.style.color='#666';}}>
                              📂 {photoPreview ? 'Changer la photo' : 'Choisir une photo...'}
                            </button>
                            {photoPreview && (
                              <button type="button" onClick={()=>{setPhotoPreview(null);setFormData(p=>({...p,photo:null}));}}
                                style={{ marginTop:8, padding:'4px 12px', backgroundColor:'transparent', border:'1px solid #3a1f1f', borderRadius:4, color:'#e8003d', fontSize:11, cursor:'pointer', fontWeight:600 }}>
                                × Supprimer
                              </button>
                            )}
                            <p style={{ color:'#444', fontSize:11, marginTop:6 }}>JPG, PNG · Max 2MB · Recommandé: photo récente</p>
                          </div>
                          <input ref={photoRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display:'none' }}/>
                        </div>
                      </div>

                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                        <div style={{ gridColumn:'1/-1' }}>
                          <label style={lbl}>Nom complet de l'enfant *</label>
                          <input className="ac-inp" type="text" name="child_name" value={formData.child_name} onChange={handleInput} required placeholder="Ex: Mohammed Alami" style={inp} onFocus={focus} onBlur={blur}/>
                        </div>
                        <div>
                          <label style={lbl}>Date de naissance *</label>
                          <input className="ac-inp" type="date" name="birth_date" value={formData.birth_date} onChange={handleInput} required style={{ ...inp, colorScheme:'dark' }} onFocus={focus} onBlur={blur}/>
                        </div>
                        <div>
                          <label style={lbl}>Ville *</label>
                          <input className="ac-inp" type="text" name="child_city" value={formData.child_city} onChange={handleInput} placeholder="Ex: Agadir" style={inp} onFocus={focus} onBlur={blur}/>
                        </div>
                        <div>
                          <label style={lbl}>Poste *</label>
                          <select className="ac-inp" name="position" value={formData.position} onChange={handleInput} required style={inp} onFocus={focus} onBlur={blur}>
                            <option value="">Sélectionner un poste</option>
                            <option value="Gardien">🧤 Gardien</option>
                            <option value="Défenseur">🛡️ Défenseur</option>
                            <option value="Milieu">⚙️ Milieu</option>
                            <option value="Attaquant">⚡ Attaquant</option>
                          </select>
                        </div>
                        <div>
                          <label style={lbl}>Niveau actuel</label>
                          <select className="ac-inp" name="level" value={formData.level} onChange={handleInput} style={inp} onFocus={focus} onBlur={blur}>
                            <option value="Débutant"> Débutant</option>
                            <option value="Intermédiaire"> Intermédiaire</option>
                            <option value="Avancé">🌟 Avancé</option>
                          </select>
                        </div>
                        <div style={{ gridColumn:'1/-1' }}>
                          <label style={lbl}>Notes médicales (optionnel)</label>
                          <textarea className="ac-inp" name="medical_notes" value={formData.medical_notes} onChange={handleInput} placeholder="Allergies, conditions médicales, blessures passées..."
                            style={{ ...inp, minHeight:80, resize:'vertical' }} onFocus={focus} onBlur={blur}/>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── STEP 2: PARENT ── */}
                  {step === 2 && (
                    <div style={{ animation:'fadeUp .3s ease' }}>
                      <p style={{ color:'#e8003d', fontSize:11, fontWeight:800, letterSpacing:'2px', textTransform:'uppercase', marginBottom:24, paddingBottom:10, borderBottom:'1px solid #2a2a2a' }}>
                        👨‍👩‍👦 INFORMATIONS DU PARENT / TUTEUR
                      </p>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                        {/* read-only from auth */}
                        <div>
                          <label style={lbl}>Nom du parent</label>
                          <input type="text" value={user?.name || ''} readOnly style={{ ...inp, backgroundColor:'#111', color:'#555', cursor:'not-allowed' }}/>
                        </div>
                        <div>
                          <label style={lbl}>Email</label>
                          <input type="email" value={user?.email || ''} readOnly style={{ ...inp, backgroundColor:'#111', color:'#555', cursor:'not-allowed' }}/>
                        </div>
                        {/* editable */}
                        <div>
                          <label style={lbl}>Téléphone *</label>
                          <input className="ac-inp" type="tel" name="parent_phone" value={formData.parent_phone} onChange={handleInput} required placeholder="+212 6XX XXX XXX" style={inp} onFocus={focus} onBlur={blur}/>
                        </div>
                        <div>
                          <label style={lbl}>Relation avec l'enfant</label>
                          <select className="ac-inp" name="parent_relation" value={formData.parent_relation} onChange={handleInput} style={inp} onFocus={focus} onBlur={blur}>
                            <option value="Père">Père</option>
                            <option value="Mère">Mère</option>
                            <option value="Tuteur légal">Tuteur légal</option>
                            <option value="Autre">Autre</option>
                          </select>
                        </div>
                        <div style={{ gridColumn:'1/-1' }}>
                          <label style={lbl}>Adresse complète</label>
                          <input className="ac-inp" type="text" name="parent_address" value={formData.parent_address} onChange={handleInput} placeholder="N° Rue, Quartier, Ville" style={inp} onFocus={focus} onBlur={blur}/>
                        </div>
                        <div style={{ gridColumn:'1/-1' }}>
                          <label style={lbl}>Message ou remarques (optionnel)</label>
                          <textarea className="ac-inp" name="message" value={formData.message} onChange={handleInput} placeholder="Informations supplémentaires que vous souhaitez partager avec notre équipe..."
                            style={{ ...inp, minHeight:100, resize:'vertical' }} onFocus={focus} onBlur={blur}/>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── STEP 3: CONFIRM ── */}
                  {step === 3 && (
                    <div style={{ animation:'fadeUp .3s ease' }}>
                      <p style={{ color:'#e8003d', fontSize:11, fontWeight:800, letterSpacing:'2px', textTransform:'uppercase', marginBottom:24, paddingBottom:10, borderBottom:'1px solid #2a2a2a' }}>
                        ✅ CONFIRMER L'INSCRIPTION
                      </p>

                      {/* Summary cards */}
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:24 }}>

                        {/* Enfant summary */}
                        <div style={{ backgroundColor:'#0a0a0a', borderRadius:10, padding:20, border:'1px solid #2a2a2a' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
                            {photoPreview
                              ? <img src={photoPreview} style={{ width:50, height:50, borderRadius:10, objectFit:'cover' }} alt="child"/>
                              : <div style={{ width:50, height:50, borderRadius:10, backgroundColor:'#e8003d', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:900, color:'#fff' }}>
                                  {formData.child_name?.charAt(0)?.toUpperCase() || '?'}
                                </div>
                            }
                            <div>
                              <p style={{ color:'#e8003d', fontSize:10, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', margin:'0 0 4px' }}>ENFANT</p>
                              <p style={{ color:'#fff', fontWeight:800, fontSize:15, margin:0 }}>{formData.child_name || '—'}</p>
                            </div>
                          </div>
                          {[
                            { l:'Date de naissance', v: formData.birth_date },
                            { l:'Poste',             v: formData.position   },
                            { l:'Niveau',            v: formData.level      },
                            { l:'Ville',             v: formData.child_city },
                          ].map(({ l, v }) => v ? (
                            <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderTop:'1px solid #1a1a1a' }}>
                              <span style={{ color:'#555', fontSize:12 }}>{l}</span>
                              <span style={{ color:'#ccc', fontSize:12, fontWeight:600 }}>{v}</span>
                            </div>
                          ) : null)}
                        </div>

                        {/* Parent summary */}
                        <div style={{ backgroundColor:'#0a0a0a', borderRadius:10, padding:20, border:'1px solid #2a2a2a' }}>
                          <div style={{ marginBottom:16 }}>
                            <p style={{ color:'#5c6bc0', fontSize:10, fontWeight:700, letterSpacing:'1px', textTransform:'uppercase', margin:'0 0 8px' }}>PARENT / TUTEUR</p>
                            <p style={{ color:'#fff', fontWeight:800, fontSize:15, margin:0 }}>{user?.name || '—'}</p>
                          </div>
                          {[
                            { l:'Email',     v: user?.email            },
                            { l:'Téléphone', v: formData.parent_phone  },
                            { l:'Relation',  v: formData.parent_relation},
                            { l:'Adresse',   v: formData.parent_address },
                          ].map(({ l, v }) => v ? (
                            <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderTop:'1px solid #1a1a1a' }}>
                              <span style={{ color:'#555', fontSize:12 }}>{l}</span>
                              <span style={{ color:'#ccc', fontSize:12, fontWeight:600, textAlign:'right', maxWidth:160 }}>{v}</span>
                            </div>
                          ) : null)}
                        </div>
                      </div>

                      {formData.message && (
                        <div style={{ backgroundColor:'#0a0a0a', borderRadius:10, padding:16, border:'1px solid #2a2a2a', marginBottom:16 }}>
                          <p style={{ color:'#555', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', margin:'0 0 8px' }}>💬 MESSAGE</p>
                          <p style={{ color:'#aaa', fontSize:13, lineHeight:1.6, margin:0 }}>{formData.message}</p>
                        </div>
                      )}

                      {formData.medical_notes && (
                        <div style={{ backgroundColor:'#0a0a0a', borderRadius:10, padding:16, border:'1px solid #3a2a1a', marginBottom:16 }}>
                          <p style={{ color:'#f57f17', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', margin:'0 0 8px' }}>⚕️ NOTES MÉDICALES</p>
                          <p style={{ color:'#aaa', fontSize:13, lineHeight:1.6, margin:0 }}>{formData.medical_notes}</p>
                        </div>
                      )}

                      <div style={{ padding:16, backgroundColor:'#0a1a0a', borderRadius:10, border:'1px solid #1a3a1a', marginTop:8 }}>
                        <p style={{ color:'#4caf50', fontSize:13, fontWeight:600, margin:0 }}>
                          ℹ️ En soumettant cette inscription, vous confirmez que toutes les informations sont exactes. Notre équipe vous contactera dans les <strong>48 heures</strong>.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Navigation Buttons */}
                <div style={{ padding:'20px 36px 28px', borderTop:'1px solid #2a2a2a', display:'flex', gap:12 }}>
                  {step > 1 && (
                    <button type="button" onClick={()=>setStep(s=>s-1)}
                      style={{ padding:'13px 24px', backgroundColor:'#2a2a2a', color:'#aaa', border:'none', borderRadius:6, fontWeight:700, fontSize:14, cursor:'pointer', transition:'all .2s' }}
                      onMouseEnter={e=>e.currentTarget.style.backgroundColor='#333'}
                      onMouseLeave={e=>e.currentTarget.style.backgroundColor='#2a2a2a'}>
                      ← Retour
                    </button>
                  )}

                  {step < 3 ? (
                    <button type="button" onClick={()=>{
                      if (step===1 && !formData.child_name) { setError('Le nom de l\'enfant est requis'); return; }
                      if (step===1 && !formData.birth_date) { setError('La date de naissance est requise'); return; }
                      if (step===1 && !formData.position)   { setError('Le poste est requis'); return; }
                      if (step===2 && !formData.parent_phone){ setError('Le téléphone est requis'); return; }
                      setError(''); setStep(s=>s+1);
                    }}
                    style={{ flex:1, padding:'14px 0', backgroundColor:'#e8003d', color:'#fff', border:'none', borderRadius:6, fontWeight:900, fontSize:14, cursor:'pointer', letterSpacing:'1px', textTransform:'uppercase', boxShadow:'0 4px 20px rgba(232,0,61,0.35)', transition:'all .2s' }}
                    onMouseEnter={e=>e.currentTarget.style.opacity='0.85'}
                    onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
                      Continuer →
                    </button>
                  ) : (
                    <button type="submit" disabled={loading}
                      style={{ flex:1, padding:'14px 0', backgroundColor:loading?'#333':'#e8003d', color:loading?'#666':'#fff', border:'none', borderRadius:6, fontWeight:900, fontSize:14, cursor:loading?'default':'pointer', letterSpacing:'1px', textTransform:'uppercase', boxShadow:loading?'none':'0 4px 20px rgba(232,0,61,0.35)', display:'flex', alignItems:'center', justifyContent:'center', gap:10, transition:'all .2s' }}>
                      {loading ? (<><div style={{ width:18, height:18, border:'2px solid #555', borderTop:'2px solid #fff', borderRadius:'50%', animation:'spin 1s linear infinite' }}/> Traitement...</>) : '✅ CONFIRMER L\'INSCRIPTION'}
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </section>

    </div>
  );
};

export default Academy;