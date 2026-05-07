import { useState } from 'react'
import { useStore } from './store/useStore.js'
import {
  T, SUBSTRATES, PIPES_NC, PIPES_C, DIAMETERS, FP302, COLLAR_PRICE,
  RATINGS, CABLE_TYPES, ART_DATA, DOORSET_DATA,
} from './data/index.js'
import { fmtGBP } from './utils/helpers.js'
import Dashboard   from './components/Dashboard.jsx'
import ProjectForm  from './components/ProjectForm.jsx'
import SurveyView  from './components/SurveyView.jsx'

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Shared Pricing Tool primitives
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const PS = {
  sec: { background:T.navyMid, border:`1px solid ${T.border}`, borderRadius:10, padding:'20px 24px', marginBottom:16 },
  lbl: { fontSize:11, color:T.textMuted, textTransform:'uppercase', letterSpacing:'0.08em', fontWeight:600, marginBottom:6, display:'block' },
  sel: { background:T.navyLight, border:`1px solid ${T.border}`, borderRadius:6, color:T.text, padding:'8px 12px', fontSize:14, width:'100%', outline:'none' },
  th:  { padding:'9px 11px', textAlign:'left', fontSize:11, fontWeight:600, color:T.textMuted, textTransform:'uppercase', letterSpacing:'0.07em', borderBottom:`1px solid ${T.border}`, whiteSpace:'nowrap' },
  td:  { padding:'9px 11px', fontSize:13, borderBottom:`1px solid ${T.border}`, verticalAlign:'middle' },
}
function Chip({text,color=T.gold}){return(<span style={{display:'inline-flex',background:`${color}22`,color,border:`1px solid ${color}44`,borderRadius:4,padding:'2px 8px',fontSize:11,fontWeight:600,whiteSpace:'nowrap'}}>{text}</span>)}
function Box({type='gold',children}){const m={gold:[T.goldDim,T.goldBorder,T.gold],warning:[T.warningDim,'rgba(232,163,58,0.3)',T.warning],danger:[T.dangerDim,'rgba(229,90,78,0.3)',T.danger],success:[T.successDim,'rgba(76,175,122,0.3)',T.success],info:[T.infoDim,'rgba(91,164,212,0.3)',T.info]};const[bg,br,c]=m[type]||m.gold;return(<div style={{background:bg,border:`1px solid ${br}`,borderRadius:8,padding:'12px 16px',fontSize:12,lineHeight:1.65,color:c,marginBottom:12}}>{children}</div>)}
function NIn({value,onChange}){return(<input type="number" min="0" value={value} onChange={e=>onChange(Math.max(0,parseInt(e.target.value)||0))} style={{background:T.navyLight,border:`1px solid ${T.border}`,borderRadius:5,color:T.text,padding:'5px 8px',fontSize:13,width:60,textAlign:'center',outline:'none'}}/>)}
function FinBar({label,total,count}){return(<div style={{background:T.goldDim,border:`1px solid ${T.goldBorder}`,borderRadius:8,padding:'14px 20px',display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:20}}><div><div style={{fontSize:11,color:T.gold,fontWeight:600,letterSpacing:'0.08em',textTransform:'uppercase',marginBottom:2}}>{label}</div><div style={{fontSize:12,color:T.textMuted}}>{count} line item{count!==1?'s':''}</div></div><div style={{fontSize:26,fontWeight:700,color:T.gold}}>{fmtGBP(total)}</div></div>)}
function FilterRow({options,active,onChange}){return(<div style={{display:'flex',flexWrap:'wrap',gap:5,margin:'12px 0 16px'}}>{options.map(o=>(<button key={o} onClick={()=>onChange(o)} style={{background:active===o?T.gold:'transparent',color:active===o?T.navy:T.textMuted,border:`1px solid ${active===o?T.gold:T.borderGold}`,borderRadius:5,padding:'4px 11px',fontSize:11,fontWeight:600,cursor:'pointer',textTransform:'uppercase'}}>{o}</button>))}</div>)}

// ── Substrate picker grid ─────────────────────────────────────────────────────
function SubPicker({value,onChange}){
  const G=['masonry','concrete','board','floor']
  const GL={masonry:'Masonry',concrete:'Concrete',board:'Board Partitions',floor:'Floor / Ceiling'}
  return(<div><label style={PS.lbl}>Construction Substrate</label><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{G.map(g=>(<div key={g}><div style={{fontSize:10,color:T.gold,fontWeight:700,letterSpacing:'0.07em',textTransform:'uppercase',marginBottom:5}}>{GL[g]}</div>{SUBSTRATES.filter(s=>s.group===g).map(s=>(<button key={s.id} onClick={()=>onChange(s.id)} style={{display:'block',width:'100%',textAlign:'left',padding:'7px 11px',marginBottom:4,cursor:'pointer',background:value===s.id?T.goldDim:T.navyLight,border:`1px solid ${value===s.id?T.borderGold:T.border}`,borderRadius:6}}><div style={{fontSize:12,color:value===s.id?T.goldLight:T.text,fontWeight:value===s.id?600:400,lineHeight:1.3}}>{s.label}</div></button>))}</div>))}</div></div>)
}

// ── Pipe tab ──────────────────────────────────────────────────────────────────
function PipeTab(){
  const[matId,setM]=useState('pvc')
  const[diam,setD]=useState(110)
  const[rating,setR]=useState('EI 60 (FD60)')
  const[subId,setSub]=useState('solid_masonry')
  const[qty,setQ]=useState(1)
  const isNC=PIPES_NC.some(p=>p.id===matId)
  const spec=!isNC?FP302[diam]:null
  const cp=spec&&spec.collars?COLLAR_PRICE(diam):null
  const total=cp?qty*(spec.collars||1)*cp.price:0
  return(<div>
    <Box type="gold"><strong>Regulatory basis (UK):</strong> RRO 2005 Art. 9 · AD B Vol. 2 §8.34 · BS 9999:2017 §30. Combustible pipe penetrations require intumescent collars with current ETA / UKCA certification.</Box>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
      <div>
        <div style={{fontSize:11,color:T.success,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:8}}>✓ Non-Combustible</div>
        {PIPES_NC.map(m=>(<button key={m.id} onClick={()=>setM(m.id)} style={{display:'block',width:'100%',textAlign:'left',padding:'9px 13px',marginBottom:5,cursor:'pointer',background:matId===m.id?T.successDim:T.navyLight,border:`1px solid ${matId===m.id?T.success:T.border}`,borderRadius:6}}><div style={{fontSize:13,color:matId===m.id?T.success:T.text,fontWeight:matId===m.id?600:400}}>{m.name}</div><div style={{fontSize:11,color:T.textDim}}>{m.std}</div></button>))}
        <div style={{fontSize:11,color:T.danger,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.06em',margin:'12px 0 8px'}}>⚠ Combustible — Collar Required</div>
        {PIPES_C.map(m=>(<button key={m.id} onClick={()=>setM(m.id)} style={{display:'block',width:'100%',textAlign:'left',padding:'9px 13px',marginBottom:5,cursor:'pointer',background:matId===m.id?T.dangerDim:T.navyLight,border:`1px solid ${matId===m.id?T.danger:T.border}`,borderRadius:6}}><div style={{fontSize:13,color:matId===m.id?T.danger:T.text,fontWeight:matId===m.id?600:400}}>{m.name} <Chip text="COMBUSTIBLE" color={T.danger}/></div><div style={{fontSize:11,color:T.textDim}}>{m.std}</div></button>))}
      </div>
      <div>
        <SubPicker value={subId} onChange={setSub}/>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginTop:14}}>
          <div><label style={PS.lbl}>OD Diameter (mm)</label><select value={diam} onChange={e=>setD(Number(e.target.value))} style={PS.sel}>{DIAMETERS.map(d=><option key={d} value={d}>{d} mm</option>)}</select></div>
          <div><label style={PS.lbl}>Fire Rating</label><select value={rating} onChange={e=>setR(e.target.value)} style={PS.sel}>{RATINGS.map(r=><option key={r} value={r}>{r}</option>)}</select></div>
          <div><label style={PS.lbl}>Quantity</label><NIn value={qty} onChange={setQ}/></div>
        </div>
        {!isNC&&spec&&cp&&(<Box type="warning"><strong>FP302:</strong> {spec.collars} collar · {spec.layers}-layer wrap · {spec.range} OD group<br/><strong>{cp.code}</strong> {cp.label} · {fmtGBP(cp.price)}/ea · <strong>Total: {fmtGBP(total)}</strong></Box>)}
        {!isNC&&spec&&!spec.collars&&(<Box type="danger"><strong>⚠ Outside standard FP302 range</strong><br/>{spec.note}</Box>)}
        {isNC&&(<Box type="success"><strong>Non-combustible pipe</strong> — gap seal only required. No intumescent collar needed per BS 9999:2017 §30.</Box>)}
      </div>
    </div>
  </div>)
}

// ── Cable tab ─────────────────────────────────────────────────────────────────
function CableTab(){
  const[ct,setCT]=useState('single')
  const[subId,setSub]=useState('solid_masonry')
  const[rating,setR]=useState('EI 60 (FD60)')
  const sel=CABLE_TYPES.find(c=>c.id===ct)
  return(<div>
    <Box type="info"><strong>Cable penetrations</strong> require sealing with a tested intumescent or mineral wool / intumescent system per RRO 2005 Art. 9, BS 9999:2017 §30, tested to BS EN 1366-3 (UKAS-accredited laboratory).</Box>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
      <div>
        <label style={PS.lbl}>Cable Type</label>
        {CABLE_TYPES.map(c=>(<button key={c.id} onClick={()=>setCT(c.id)} style={{display:'block',width:'100%',textAlign:'left',padding:'10px 14px',marginBottom:8,cursor:'pointer',background:ct===c.id?T.infoDim:T.navyLight,border:`1px solid ${ct===c.id?T.info:T.border}`,borderRadius:6}}><div style={{fontSize:13,color:ct===c.id?T.info:T.text,fontWeight:ct===c.id?600:400}}>{c.label}</div><div style={{fontSize:11,color:T.textDim}}>Est. {fmtGBP(c.price)} · {c.code}</div></button>))}
        <label style={PS.lbl}>Fire Rating</label>
        <select value={rating} onChange={e=>setR(e.target.value)} style={PS.sel}>{RATINGS.map(r=><option key={r} value={r}>{r}</option>)}</select>
        {sel&&(<Box type="info" style={{marginTop:12}}><strong>{sel.label}</strong><br/>Est. rate: {fmtGBP(sel.price)} per penetration<br/>Schedule code: {sel.code}</Box>)}
      </div>
      <SubPicker value={subId} onChange={setSub}/>
    </div>
  </div>)
}

// ── ART tab ───────────────────────────────────────────────────────────────────
function ARTTab(){
  const[catF,setCatF]=useState('All')
  const[qty,setQty]=useState({})
  const[exp,setExp]=useState(null)
  const setQ=(code,v)=>setQty(q=>({...q,[code]:Math.max(0,v)}))
  const getQ=code=>qty[code]||0
  const cats=['All',...new Set(ART_DATA.map(a=>a.cat))]
  const vis=catF==='All'?ART_DATA:ART_DATA.filter(a=>a.cat===catF)
  const sel=ART_DATA.filter(a=>getQ(a.code)>0)
  const total=sel.reduce((s,a)=>s+a.price*getQ(a.code),0)
  return(<div>
    <Box type="gold"><strong>BM TRADA ART 01–24:</strong> Accepted Repair Techniques per Q-Mark scheme. All remediation must be recorded in the Golden Thread per BSA 2022 §§76–83. Inspection obligations: RRO 2005 Art. 17 · BS 9999:2017 §25.</Box>
    <FilterRow options={cats} active={catF} onChange={setCatF}/>
    <div style={{overflowX:'auto',borderRadius:8,border:`1px solid ${T.border}`}}>
      <table style={{width:'100%',borderCollapse:'collapse'}}>
        <thead><tr style={{background:T.navyLight}}>{['ART','Description','Cat','FS Code','Unit','Rate','Qty','Total'].map(h=><th key={h} style={PS.th}>{h}</th>)}</tr></thead>
        <tbody>{vis.map((a,i)=>{const q=getQ(a.code),line=a.price*q,isE=exp===a.n;return(<><tr key={a.n} style={{background:q>0?T.goldDim:i%2===0?'transparent':'rgba(255,255,255,0.014)'}}><td style={PS.td}><Chip text={`ART ${a.n}`} color={T.gold}/></td><td style={{...PS.td,maxWidth:220}}><div style={{fontSize:12,lineHeight:1.4,cursor:'pointer',color:q>0?T.goldLight:T.text}} onClick={()=>setExp(isE?null:a.n)}>{a.desc} <span style={{fontSize:10,color:T.textDim}}>{isE?'▲':'▼'}</span></div></td><td style={PS.td}><span style={{fontSize:11,color:T.textMuted}}>{a.cat}</span></td><td style={PS.td}><span style={{fontFamily:'monospace',fontSize:11,color:T.goldLight}}>{a.code}</span></td><td style={{...PS.td,fontSize:11,color:T.textMuted,whiteSpace:'nowrap'}}>{a.unit}</td><td style={{...PS.td,whiteSpace:'nowrap',fontWeight:500}}>{fmtGBP(a.price)}</td><td style={PS.td}><NIn value={q} onChange={v=>setQ(a.code,v)}/></td><td style={{...PS.td,fontWeight:q>0?700:400,color:q>0?T.gold:T.textDim,whiteSpace:'nowrap'}}>{q>0?fmtGBP(line):'—'}</td></tr>{isE&&<tr key={`${a.n}x`} style={{background:'rgba(201,168,76,0.05)'}}><td colSpan={8} style={{padding:'8px 16px 12px 48px',fontSize:12,color:T.textMuted,borderBottom:`1px solid ${T.border}`,lineHeight:1.65}}>{a.detail}</td></tr>}</>)})}</tbody>
      </table>
    </div>
    <FinBar label="ART Repairs Subtotal" total={total} count={sel.length}/>
  </div>)
}

// ── Doorset tab ───────────────────────────────────────────────────────────────
function DoorTab(){
  const[qty,setQty]=useState({})
  const[rf,setRf]=useState('All')
  const setQ=(id,v)=>setQty(q=>({...q,[id]:Math.max(0,v)}))
  const getQ=id=>qty[id]||0
  const ratings=['All','FD30','FD30S','FD60','FD60S','FD90','FD120']
  const vis=rf==='All'?DOORSET_DATA:DOORSET_DATA.filter(d=>d.rating===rf)
  const sel=DOORSET_DATA.filter(d=>getQ(d.id)>0)
  const total=sel.reduce((s,d)=>s+d.price*getQ(d.id),0)
  const rc=r=>r.startsWith('FD120')?T.danger:r.startsWith('FD90')?'#C870A0':r.startsWith('FD60')?T.warning:T.success
  return(<div>
    <Box type="gold"><strong>Doorset replacement:</strong> Third-party certified to BS 476 Pt 22 / BS EN 1634-1 (UKAS). Installation by Q-Mark / FDIS-certificated contractor. Golden Thread record required per BSA 2022. PAS 79-1:2020 §7 handover.</Box>
    <FilterRow options={ratings} active={rf} onChange={setRf}/>
    <div style={{overflowX:'auto',borderRadius:8,border:`1px solid ${T.border}`}}>
      <table style={{width:'100%',borderCollapse:'collapse'}}>
        <thead><tr style={{background:T.navyLight}}>{['Doorset Type','Rating','FS Code','Standard','Unit Price','Qty','Line Total'].map(h=><th key={h} style={PS.th}>{h}</th>)}</tr></thead>
        <tbody>{vis.map((d,i)=>{const q=getQ(d.id),line=d.price*q;return(<tr key={d.id} style={{background:q>0?T.goldDim:i%2===0?'transparent':'rgba(255,255,255,0.014)'}}><td style={{...PS.td,fontWeight:q>0?600:400}}>{d.name}</td><td style={PS.td}><Chip text={d.rating} color={rc(d.rating)}/></td><td style={PS.td}><span style={{fontFamily:'monospace',fontSize:11,color:T.goldLight}}>{d.code}</span></td><td style={{...PS.td,fontSize:12,color:T.textMuted}}>{d.std}</td><td style={{...PS.td,whiteSpace:'nowrap',fontWeight:500}}>{fmtGBP(d.price)}</td><td style={PS.td}><NIn value={q} onChange={v=>setQ(d.id,v)}/></td><td style={{...PS.td,fontWeight:q>0?700:400,color:q>0?T.gold:T.textDim,whiteSpace:'nowrap'}}>{q>0?fmtGBP(line):'—'}</td></tr>)})}</tbody>
      </table>
    </div>
    <FinBar label="Doorset Replacement Subtotal" total={total} count={sel.length}/>
  </div>)
}

// ── Pricing Tools wrapper ─────────────────────────────────────────────────────
function PricingTools({ onBack }) {
  const[tab,setTab]=useState('pipe')
  const tabs=[{id:'pipe',label:'Pipe Penetrations'},{id:'cable',label:'Cable Penetrations'},{id:'art',label:'ART Repairs'},{id:'door',label:'Doorset Replacement'}]
  const titles={
    pipe:'Pipe Penetrations — Substrate, FP302 & Manufacturer System',
    cable:'Cable Penetrations — Substrate, Type & Manufacturer System',
    art:'BM TRADA Accepted Repair Techniques — ART 01–24',
    door:'Doorset Replacement — Full Certified Pricing Schedule',
  }
  return(
    <div style={{maxWidth:1200,margin:'0 auto',padding:'24px 16px'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20}}>
        <button onClick={onBack} style={{background:'transparent',border:`1px solid ${T.borderGold}`,color:T.textMuted,borderRadius:5,padding:'5px 12px',fontSize:12,cursor:'pointer'}}>← Projects</button>
        <div style={{fontSize:18,fontWeight:700,color:T.gold}}>Pricing Tools</div>
      </div>
      <div style={{display:'flex',gap:4,marginBottom:20,background:T.navyMid,borderRadius:8,padding:4,border:`1px solid ${T.border}`}}>
        {tabs.map(t=>(<button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,padding:'10px 4px',cursor:'pointer',borderRadius:6,border:'none',background:tab===t.id?T.gold:'transparent',color:tab===t.id?T.navy:T.textMuted,fontSize:13,fontWeight:tab===t.id?700:400}}>{t.label}</button>))}
      </div>
      <div style={{fontSize:15,fontWeight:600,color:T.gold,marginBottom:12}}>{titles[tab]}</div>
      <div style={PS.sec}>
        {tab==='pipe'  && <PipeTab/>}
        {tab==='cable' && <CableTab/>}
        {tab==='art'   && <ARTTab/>}
        {tab==='door'  && <DoorTab/>}
      </div>
    </div>
  )
}

// ── Header ────────────────────────────────────────────────────────────────────
function Header() {
  const { view, goHome, goTools } = useStore()
  if (view === 'survey') return null
  return (
    <div style={{ background:T.navyMid, borderBottom:`1px solid ${T.goldBorder}`, padding:'0 20px',
      display:'flex', alignItems:'center', justifyContent:'space-between', height:58, flexShrink:0 }}>
      {/* Logo / brand */}
      <div style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }} onClick={goHome}>
        <svg width="26" height="32" viewBox="0 0 30 36" fill="none">
          <path d="M15 2L2 8v10c0 9 6.3 17.2 13 18.9C22 36.2 28 28 28 18V8L15 2z" fill={T.gold} opacity="0.2" stroke={T.gold} strokeWidth="1.4"/>
          <path d="M15 7L8 11v6c0 5.5 3.8 10.5 7 11.5 3.2-1 7-6 7-11.5V11L15 7z" fill={T.gold} opacity="0.6"/>
          <text x="15" y="21" textAnchor="middle" fill={T.navy} fontSize="8" fontWeight="700" fontFamily="system-ui">GD</text>
        </svg>
        <div>
          <div style={{ fontSize:14, fontWeight:700, color:T.gold, lineHeight:1.1, letterSpacing:'0.05em' }}>GOLDEN DEFENCE</div>
          <div style={{ fontSize:10, color:T.textMuted, letterSpacing:'0.1em', textTransform:'uppercase' }}>Fire Source v3</div>
        </div>
      </div>

      {/* Nav buttons */}
      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
        <button onClick={goHome} style={{ background:view==='dashboard'?T.goldDim:'transparent', color:view==='dashboard'?T.gold:T.textMuted, border:`1px solid ${view==='dashboard'?T.goldBorder:T.border}`, borderRadius:5, padding:'6px 14px', fontSize:12, cursor:'pointer' }}>
          Projects
        </button>
        <button onClick={goTools} style={{ background:view==='tools'?T.goldDim:'transparent', color:view==='tools'?T.gold:T.textMuted, border:`1px solid ${view==='tools'?T.goldBorder:T.border}`, borderRadius:5, padding:'6px 14px', fontSize:12, cursor:'pointer' }}>
          Pricing Tools
        </button>
        <span style={{ fontSize:11, color:T.textDim, marginLeft:6 }}>Matt West MIFSM · MIFireE</span>
      </div>
    </div>
  )
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const { view, goHome } = useStore()
  return (
    <div style={{ background:T.navy, minHeight:'100vh', display:'flex', flexDirection:'column', fontFamily:"'Segoe UI',system-ui,-apple-system,sans-serif", color:T.text }}>
      <Header />
      {view === 'dashboard' && <Dashboard />}
      {view === 'create'    && <ProjectForm />}
      {view === 'survey'    && <SurveyView />}
      {view === 'tools'     && <PricingTools onBack={goHome} />}
    </div>
  )
}
