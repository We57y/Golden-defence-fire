import { useState } from 'react'
import { T, TYPE_COLOR,
  SUBSTRATES, PIPES_NC, PIPES_C, DIAMETERS, FP302, COLLAR_PRICE,
  CABLE_TYPES, ART_DATA, DOORSET_DATA, calcItemPrice } from '../data/index.js'
import { fileToBase64, fmtGBP } from '../utils/helpers.js'

// ── Shared style primitives ───────────────────────────────────────────────────
const S = {
  lbl: { fontSize:10, color:T.textMuted, textTransform:'uppercase', letterSpacing:'0.07em', fontWeight:600, marginBottom:4, display:'block' },
  inp: { background:T.navyLight, border:`1px solid ${T.border}`, borderRadius:6, color:T.text, padding:'7px 10px', fontSize:13, width:'100%', boxSizing:'border-box', outline:'none' },
  sel: { background:T.navyLight, border:`1px solid ${T.border}`, borderRadius:6, color:T.text, padding:'7px 10px', fontSize:13, width:'100%', outline:'none' },
  row: { marginBottom:12 },
}

// ── Pipe selector ─────────────────────────────────────────────────────────────
function PipeSelector({ data, onChange }) {
  const d = data || {
    combustible:true, materialId:'pvc', materialName:'PVC-U',
    substrateId:'solid_masonry', substrateName:'Solid Brick / Dense Block (≥100 mm)',
    diameterMM:110, rating:'EI 60 (FD60)',
  }
  const upd = (k, v) => onChange({ ...d, [k]:v })

  const allPipes = [...PIPES_NC, ...PIPES_C]
  const spec = d.combustible ? FP302[d.diameterMM] : null
  const cp   = spec && spec.collars ? COLLAR_PRICE(d.diameterMM) : null

  return (
    <div>
      <div style={S.row}>
        <label style={S.lbl}>Pipe Material</label>
        <select style={S.sel} value={d.materialId} onChange={e => {
          const m = allPipes.find(p => p.id === e.target.value)
          onChange({ ...d, materialId:e.target.value, materialName:m?.name||e.target.value, combustible:m?.combustible??true })
        }}>
          <optgroup label="Non-Combustible — No Collar Required">
            {PIPES_NC.map(m => <option key={m.id} value={m.id}>{m.name} ({m.std})</option>)}
          </optgroup>
          <optgroup label="Combustible — Intumescent Collar Required">
            {PIPES_C.map(m => <option key={m.id} value={m.id}>{m.name} ({m.std})</option>)}
          </optgroup>
        </select>
        {d.combustible && (
          <div style={{ fontSize:10, color:T.danger, marginTop:3 }}>
            ⚠ Combustible — intumescent collar required per BS 9999:2017 §30
          </div>
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:12 }}>
        <div>
          <label style={S.lbl}>OD Diameter (mm)</label>
          <select style={S.sel} value={d.diameterMM} onChange={e => upd('diameterMM', Number(e.target.value))}>
            {DIAMETERS.map(diam => <option key={diam} value={diam}>{diam} mm</option>)}
          </select>
        </div>
        <div>
          <label style={S.lbl}>Fire Rating</label>
          <select style={S.sel} value={d.rating} onChange={e => upd('rating', e.target.value)}>
            {['EI 30 (FD30)','EI 60 (FD60)','EI 90 (FD90)','EI 120 (FD120)'].map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      <div style={S.row}>
        <label style={S.lbl}>Construction Substrate</label>
        <select style={S.sel} value={d.substrateId} onChange={e => {
          const sub = SUBSTRATES.find(s => s.id === e.target.value)
          onChange({ ...d, substrateId:e.target.value, substrateName:sub?.label||e.target.value })
        }}>
          {['masonry','concrete','board','floor'].map(g => (
            <optgroup key={g} label={g.charAt(0).toUpperCase()+g.slice(1)}>
              {SUBSTRATES.filter(s => s.group === g).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </optgroup>
          ))}
        </select>
      </div>

      {d.combustible && spec && (
        <div style={{ background:spec.collars ? `${T.danger}10` : `${T.warning}10`,
          border:`1px solid ${spec.collars ? T.danger : T.warning}33`, borderRadius:6, padding:'8px 10px', fontSize:11 }}>
          {spec.collars ? (
            <>
              <div style={{ color:T.danger, fontWeight:600, marginBottom:2 }}>FP302 Closer Specification</div>
              <div style={{ color:T.textMuted, lineHeight:1.6 }}>
                {spec.collars} collar · {spec.layers}-layer wrap · {spec.range} OD group<br />
                <span style={{ color:T.textDim }}>{cp?.label} · {cp?.code} · {fmtGBP(cp?.price)}</span>
              </div>
            </>
          ) : (
            <div style={{ color:T.warning }}><strong>⚠ Specialist ETA solution required</strong><br/>{spec.note}</div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Cable selector ────────────────────────────────────────────────────────────
function CableSelector({ data, onChange }) {
  const d = data || { cableTypeId:'single', substrateId:'solid_masonry', substrateName:'Solid Brick / Dense Block (≥100 mm)', rating:'EI 60 (FD60)' }
  const upd = (k,v) => onChange({ ...d, [k]:v })
  return (
    <div>
      <div style={S.row}>
        <label style={S.lbl}>Cable Type</label>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
          {CABLE_TYPES.map(ct => (
            <button key={ct.id} onClick={() => upd('cableTypeId', ct.id)} style={{
              padding:'8px 10px', borderRadius:6, textAlign:'left', cursor:'pointer',
              border:`1px solid ${d.cableTypeId===ct.id ? T.info : T.border}`,
              background: d.cableTypeId===ct.id ? T.infoDim : T.navyLight,
              color: d.cableTypeId===ct.id ? T.info : T.textMuted,
            }}>
              <div style={{ fontSize:11, fontWeight:600, lineHeight:1.3 }}>{ct.label}</div>
              <div style={{ fontSize:10, marginTop:2 }}>Est. {fmtGBP(ct.price)} · {ct.code}</div>
            </button>
          ))}
        </div>
      </div>
      <div style={S.row}>
        <label style={S.lbl}>Construction Substrate</label>
        <select style={S.sel} value={d.substrateId} onChange={e => {
          const sub = SUBSTRATES.find(s => s.id === e.target.value)
          onChange({ ...d, substrateId:e.target.value, substrateName:sub?.label||e.target.value })
        }}>
          {['masonry','concrete','board','floor'].map(g => (
            <optgroup key={g} label={g.charAt(0).toUpperCase()+g.slice(1)}>
              {SUBSTRATES.filter(s => s.group===g).map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <div style={S.row}>
        <label style={S.lbl}>Fire Rating</label>
        <select style={S.sel} value={d.rating} onChange={e => upd('rating', e.target.value)}>
          {['EI 30 (FD30)','EI 60 (FD60)','EI 90 (FD90)','EI 120 (FD120)'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
    </div>
  )
}

// ── ART selector ──────────────────────────────────────────────────────────────
function ARTSelector({ data, onChange }) {
  const d = data || { artNumber:'11' }
  const [search, setSearch] = useState('')
  const visible = ART_DATA.filter(a =>
    !search || a.desc.toLowerCase().includes(search.toLowerCase()) || a.n === search.replace(/\D/g,'')
  )
  return (
    <div>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search ART description..."
        style={{ ...S.inp, marginBottom:8 }} />
      <div style={{ maxHeight:280, overflowY:'auto', border:`1px solid ${T.border}`, borderRadius:6 }}>
        {visible.map(a => (
          <div key={a.n} onClick={() => onChange({ artNumber:a.n })}
            style={{ padding:'8px 10px', cursor:'pointer', borderBottom:`1px solid ${T.border}`,
              background: d.artNumber===a.n ? T.goldDim : 'transparent', transition:'background 0.1s' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
              <div style={{ minWidth:0 }}>
                <span style={{ fontSize:10, fontWeight:700, color:T.gold, marginRight:7 }}>ART {a.n}</span>
                <span style={{ fontSize:12, color: d.artNumber===a.n ? T.goldLight : T.text }}>{a.desc}</span>
                <div style={{ fontSize:10, color:T.textDim, marginTop:2 }}>{a.code} · {a.cat}</div>
              </div>
              <div style={{ fontSize:12, fontWeight:600, color:T.gold, whiteSpace:'nowrap', flexShrink:0 }}>{fmtGBP(a.price)}</div>
            </div>
            {d.artNumber===a.n && (
              <div style={{ fontSize:10, color:T.textMuted, marginTop:4, paddingTop:4, borderTop:`1px solid ${T.goldBorder}` }}>{a.detail}</div>
            )}
          </div>
        ))}
        {visible.length === 0 && <div style={{ padding:16, fontSize:12, color:T.textDim, textAlign:'center' }}>No ART matches found</div>}
      </div>
    </div>
  )
}

// ── Door selector ─────────────────────────────────────────────────────────────
function DoorSelector({ data, onChange }) {
  const d = data || { doorsetId:'fd30s_int' }
  const [ratingFilter, setRF] = useState('All')
  const ratings = ['All','FD30','FD30S','FD60','FD60S','FD90','FD120']
  const visible = ratingFilter==='All' ? DOORSET_DATA : DOORSET_DATA.filter(x => x.rating===ratingFilter)
  const ratingColor = r => r.startsWith('FD120')?T.danger:r.startsWith('FD90')?'#C870A0':r.startsWith('FD60')?T.warning:T.success

  return (
    <div>
      <div style={{ display:'flex', gap:4, flexWrap:'wrap', marginBottom:8 }}>
        {ratings.map(r => (
          <button key={r} onClick={() => setRF(r)} style={{
            background: ratingFilter===r ? T.gold : 'transparent',
            color: ratingFilter===r ? T.navy : T.textMuted,
            border:`1px solid ${ratingFilter===r ? T.gold : T.borderGold}`,
            borderRadius:4, padding:'3px 9px', fontSize:10, fontWeight:600, cursor:'pointer',
          }}>{r}</button>
        ))}
      </div>
      <div style={{ maxHeight:280, overflowY:'auto', border:`1px solid ${T.border}`, borderRadius:6 }}>
        {visible.map(ds => (
          <div key={ds.id} onClick={() => onChange({ doorsetId:ds.id })}
            style={{ padding:'8px 10px', cursor:'pointer', borderBottom:`1px solid ${T.border}`,
              background: d.doorsetId===ds.id ? T.goldDim : 'transparent', transition:'background 0.1s' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:8 }}>
              <div style={{ minWidth:0 }}>
                <span style={{ fontSize:10, fontWeight:700, color:ratingColor(ds.rating), marginRight:7 }}>{ds.rating}</span>
                <span style={{ fontSize:12, color: d.doorsetId===ds.id ? T.goldLight : T.text }}>{ds.name}</span>
                <div style={{ fontSize:10, color:T.textDim, marginTop:2 }}>{ds.code} · {ds.std}</div>
              </div>
              <div style={{ fontSize:13, fontWeight:600, color:T.gold, whiteSpace:'nowrap', flexShrink:0 }}>{fmtGBP(ds.price)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main ItemPanel ────────────────────────────────────────────────────────────
export default function ItemPanel({ mode, pinXY, existingItem, pinNumber, onSave, onDelete, onClose }) {
  const blank = {
    type:'art', quantity:1, location:'', notes:'', photo:null, mfrPreference:'nullifire',
    pipeData:null, cableData:null, artData:{ artNumber:'11' }, doorData:null,
    x: pinXY?.x ?? 0.5, y: pinXY?.y ?? 0.5,
  }
  const [item, setItem] = useState(existingItem ? { ...existingItem } : blank)
  const setF = (k, v) => setItem(i => ({ ...i, [k]:v }))

  const price = calcItemPrice(item)
  const col   = TYPE_COLOR[item.type] || T.gold

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0]; if (!file) return
    try { setF('photo', await fileToBase64(file)) } catch (_) {}
  }

  const typeBtn = (id, label) => (
    <button onClick={() => setF('type', id)} style={{
      flex:1, padding:'7px 4px', fontSize:11, fontWeight:600, cursor:'pointer', borderRadius:5, border:'none',
      background: item.type===id ? TYPE_COLOR[id] : T.navyLight,
      color: item.type===id ? 'white' : T.textMuted,
      outline: item.type===id ? `2px solid ${TYPE_COLOR[id]}` : 'none',
    }}>{label}</button>
  )

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      {/* Header */}
      <div style={{ padding:'10px 14px', background:`${col}15`, borderBottom:`1px solid ${col}30`, flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ fontSize:13, fontWeight:700, color:col }}>
            {mode==='new' ? `New Pin #${pinNumber}` : `Edit Pin #${existingItem?.pin}`}
          </div>
          <button onClick={onClose} style={{ background:'transparent', border:'none', color:T.textMuted, cursor:'pointer', fontSize:18, lineHeight:1 }}>✕</button>
        </div>
      </div>

      {/* Scrollable body */}
      <div style={{ flex:1, overflowY:'auto', padding:'12px 14px' }}>

        {/* Type selector */}
        <div style={S.row}>
          <label style={S.lbl}>Item Type</label>
          <div style={{ display:'flex', gap:5 }}>
            {typeBtn('pipe',  'Pipe')}
            {typeBtn('cable', 'Cable')}
            {typeBtn('art',   'ART')}
            {typeBtn('door',  'Door')}
          </div>
        </div>

        {/* Type-specific UI */}
        <div style={{ background:T.navyLight, borderRadius:8, padding:'10px 10px', marginBottom:12 }}>
          {item.type==='pipe'  && <PipeSelector  data={item.pipeData}  onChange={v => setF('pipeData', v)} />}
          {item.type==='cable' && <CableSelector data={item.cableData} onChange={v => setF('cableData', v)} />}
          {item.type==='art'   && <ARTSelector   data={item.artData}   onChange={v => setF('artData', v)} />}
          {item.type==='door'  && <DoorSelector  data={item.doorData}  onChange={v => setF('doorData', v)} />}
        </div>

        {/* Manufacturer preference (pipe/cable only) */}
        {(item.type==='pipe' || item.type==='cable') && (
          <div style={S.row}>
            <label style={S.lbl}>Preferred Manufacturer</label>
            <div style={{ display:'flex', gap:6 }}>
              {[
                {id:'nullifire', label:'Nullifire', c:T.nullifire},
                {id:'protecta',  label:'Protecta',  c:T.protecta},
                {id:'quelfire',  label:'Quelfire',  c:T.quelfire},
              ].map(m => (
                <button key={m.id} onClick={() => setF('mfrPreference', m.id)} style={{
                  flex:1, padding:'7px 4px', fontSize:11, fontWeight:600, cursor:'pointer', borderRadius:5,
                  background: item.mfrPreference===m.id ? `${m.c}22` : T.navyLight,
                  color: item.mfrPreference===m.id ? m.c : T.textMuted,
                  border:`1px solid ${item.mfrPreference===m.id ? m.c : T.border}`,
                }}>{m.label}</button>
              ))}
            </div>
          </div>
        )}

        {/* Location */}
        <div style={S.row}>
          <label style={S.lbl}>Location Description</label>
          <input value={item.location} onChange={e => setF('location', e.target.value)}
            placeholder="e.g. Level 2, Corridor B, at Door 14"
            style={S.inp} />
        </div>

        {/* Quantity */}
        <div style={S.row}>
          <label style={S.lbl}>Quantity</label>
          <input type="number" min="1" value={item.quantity}
            onChange={e => setF('quantity', Math.max(1, parseInt(e.target.value)||1))}
            style={{ ...S.inp, width:80 }} />
        </div>

        {/* Notes */}
        <div style={S.row}>
          <label style={S.lbl}>Surveyor Notes</label>
          <textarea value={item.notes} onChange={e => setF('notes', e.target.value)} rows={2}
            placeholder="Condition, urgency, additional observations..."
            style={{ ...S.inp, resize:'vertical', lineHeight:1.55 }} />
        </div>

        {/* Defect photo */}
        <div style={S.row}>
          <label style={S.lbl}>Defect Photo</label>
          {item.photo ? (
            <div style={{ position:'relative', borderRadius:6, overflow:'hidden' }}>
              <img src={item.photo} alt="Defect" style={{ width:'100%', maxHeight:160, objectFit:'cover', display:'block' }} />
              <button onClick={() => setF('photo', null)}
                style={{ position:'absolute', top:6, right:6, background:T.danger, color:'white', border:'none', borderRadius:4, padding:'3px 9px', cursor:'pointer', fontSize:11, fontWeight:600 }}>
                Remove
              </button>
            </div>
          ) : (
            <label style={{ display:'flex', alignItems:'center', gap:10, border:`1px dashed ${T.borderGold}`,
              borderRadius:6, padding:'12px', cursor:'pointer', background:T.goldDim }}>
              <span style={{ fontSize:22 }}>📷</span>
              <div>
                <div style={{ fontSize:12, color:T.text, fontWeight:500 }}>Add defect photo</div>
                <div style={{ fontSize:10, color:T.textDim }}>Camera (mobile) or file picker</div>
              </div>
              <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} style={{ display:'none' }} />
            </label>
          )}
        </div>

        {/* Calculated price */}
        <div style={{ background:T.goldDim, border:`1px solid ${T.goldBorder}`, borderRadius:6, padding:'10px 12px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <div>
              <div style={{ fontSize:10, color:T.gold, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em' }}>Calculated Line Total</div>
              <div style={{ fontSize:10, color:T.textDim, marginTop:2 }}>Qty {item.quantity} × unit rate (Ex. VAT)</div>
            </div>
            <div style={{ fontSize:22, fontWeight:700, color:T.gold }}>{fmtGBP(price)}</div>
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div style={{ padding:'10px 14px', borderTop:`1px solid ${T.border}`, display:'flex', gap:8, flexShrink:0 }}>
        {mode==='edit' && onDelete && (
          <button onClick={() => { if(window.confirm('Remove this survey item?')) onDelete() }}
            style={{ background:'transparent', color:T.danger, border:`1px solid ${T.danger}40`, borderRadius:5, padding:'8px 10px', fontSize:12, cursor:'pointer' }}>
            Delete
          </button>
        )}
        <button onClick={onClose} style={{ background:'transparent', color:T.textMuted, border:`1px solid ${T.borderGold}`, borderRadius:5, padding:'8px 0', fontSize:12, cursor:'pointer', flex:1 }}>
          Cancel
        </button>
        <button onClick={() => onSave({ ...item, price })}
          style={{ background:col, color:col===T.gold?T.navy:'white', border:'none', borderRadius:5, padding:'8px 0', fontSize:12, fontWeight:700, cursor:'pointer', flex:2 }}>
          {mode==='new' ? 'Save Item' : 'Update Item'}
        </button>
      </div>
    </div>
  )
}
