import { useStore } from '../store/useStore.js'
import { T } from '../data/index.js'
import { fmtGBP, fmtDate, projectTotal, VAT_RATE } from '../utils/helpers.js'

function Chip({ label, color }) {
  return (
    <span style={{ fontSize:10, fontWeight:600, color, background:`${color}20`, border:`1px solid ${color}40`,
      borderRadius:4, padding:'2px 7px', display:'inline-block' }}>
      {label}
    </span>
  )
}

function ProjectCard({ project }) {
  const { openProject, deleteProject } = useStore()
  const items    = project.items || []
  const subTotal = projectTotal(project)
  const incVAT   = subTotal * (1 + VAT_RATE)

  const counts = items.reduce((acc, i) => { acc[i.type] = (acc[i.type]||0) + 1; return acc }, {})

  return (
    <div
      onClick={() => openProject(project.id)}
      style={{ background:T.navyMid, border:`1px solid ${T.border}`, borderRadius:10,
        padding:'18px 20px', cursor:'pointer', transition:'all 0.15s',
        display:'flex', flexDirection:'column', gap:10 }}
      onMouseEnter={e => Object.assign(e.currentTarget.style, { borderColor:T.goldBorder, transform:'translateY(-2px)', boxShadow:'0 8px 24px rgba(0,0,0,0.3)' })}
      onMouseLeave={e => Object.assign(e.currentTarget.style, { borderColor:T.border, transform:'translateY(0)', boxShadow:'none' })}
    >
      {/* Site photo */}
      {project.sitePhoto && (
        <div style={{ borderRadius:6, overflow:'hidden', height:110, flexShrink:0 }}>
          <img src={project.sitePhoto} alt="Site" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
        </div>
      )}

      {/* Reference badge + name */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8 }}>
        <div style={{ minWidth:0, flex:1 }}>
          <div style={{ fontSize:15, fontWeight:700, color:T.gold, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {project.name}
          </div>
          <div style={{ fontSize:12, color:T.textMuted, marginTop:2 }}>{project.client || '—'}</div>
          <div style={{ fontSize:11, color:T.textDim,   marginTop:1 }}>{project.address || '—'}</div>
        </div>
        <Chip label={project.reference || '—'} color={T.gold} />
      </div>

      {/* Meta */}
      <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
        <span style={{ fontSize:11, color:T.textMuted }}>📅 {fmtDate(project.date)}</span>
        <span style={{ fontSize:11, color:T.textMuted }}>👤 {project.surveyor || '—'}</span>
      </div>

      {/* Type breakdown chips */}
      {items.length > 0 && (
        <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
          {counts.pipe  > 0 && <Chip label={`${counts.pipe} Pipe`}  color={T.danger} />}
          {counts.cable > 0 && <Chip label={`${counts.cable} Cable`} color={T.info} />}
          {counts.art   > 0 && <Chip label={`${counts.art} ART`}    color={T.gold} />}
          {counts.door  > 0 && <Chip label={`${counts.door} Door`}  color={T.success} />}
        </div>
      )}

      {/* Financial summary */}
      <div style={{ background:T.goldDim, border:`1px solid ${T.goldBorder}`, borderRadius:6,
        padding:'10px 12px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <div style={{ fontSize:10, color:T.gold, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.07em' }}>Survey Total</div>
          <div style={{ fontSize:11, color:T.textMuted, marginTop:2 }}>{items.length} item{items.length!==1?'s':''}</div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:18, fontWeight:700, color:T.gold }}>{fmtGBP(subTotal)}</div>
          <div style={{ fontSize:10, color:T.textDim }}>{fmtGBP(incVAT)} inc. VAT</div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display:'flex', gap:8 }} onClick={e => e.stopPropagation()}>
        <button onClick={() => openProject(project.id)}
          style={{ flex:1, background:T.gold, color:T.navy, border:'none', borderRadius:6,
            padding:'8px 0', fontSize:12, fontWeight:700, cursor:'pointer' }}>
          Open Survey
        </button>
        <button onClick={() => {
          if (window.confirm(`Delete "${project.name}"? This cannot be undone.`)) deleteProject(project.id)
        }} style={{ background:'transparent', color:T.danger, border:`1px solid ${T.danger}40`,
          borderRadius:6, padding:'8px 12px', fontSize:12, cursor:'pointer' }}>
          Delete
        </button>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { projects, goCreate, goTools } = useStore()
  const sorted = [...projects].sort((a, b) => (b.updated||'').localeCompare(a.updated||''))

  return (
    <div style={{ maxWidth:1200, margin:'0 auto', padding:'28px 16px' }}>
      {/* Top bar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28, flexWrap:'wrap', gap:12 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:700, color:T.gold }}>Survey Projects</div>
          <div style={{ fontSize:13, color:T.textMuted, marginTop:2 }}>
            {projects.length} project{projects.length!==1?'s':''} · Click to open survey canvas
          </div>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={goTools} style={{ background:'transparent', color:T.textMuted, border:`1px solid ${T.borderGold}`, borderRadius:6, padding:'9px 16px', fontSize:13, cursor:'pointer' }}>
            Pricing Tools
          </button>
          <button onClick={goCreate} style={{ background:T.gold, color:T.navy, border:'none', borderRadius:6, padding:'9px 20px', fontSize:13, fontWeight:700, cursor:'pointer' }}>
            + New Project
          </button>
        </div>
      </div>

      {/* Empty state */}
      {projects.length === 0 && (
        <div style={{ textAlign:'center', padding:'70px 20px' }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🔥</div>
          <div style={{ fontSize:18, fontWeight:700, color:T.text, marginBottom:8 }}>No survey projects yet</div>
          <div style={{ fontSize:13, color:T.textMuted, marginBottom:24, maxWidth:400, margin:'0 auto 24px' }}>
            Create a project, upload a drawing, place numbered pins and build a priced fire safety schedule.
          </div>
          <button onClick={goCreate} style={{ background:T.gold, color:T.navy, border:'none', borderRadius:6, padding:'12px 28px', fontSize:14, fontWeight:700, cursor:'pointer' }}>
            Create First Project
          </button>
        </div>
      )}

      {/* Grid */}
      {projects.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px,1fr))', gap:18 }}>
          {sorted.map(p => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}
    </div>
  )
}
