import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { T } from '../data/index.js'
import { todayISO, fileToBase64 } from '../utils/helpers.js'

const inp = { background:T.navyLight, border:`1px solid ${T.border}`, borderRadius:6, color:T.text,
  padding:'9px 12px', fontSize:14, width:'100%', boxSizing:'border-box', outline:'none' }
const lbl = { fontSize:11, color:T.textMuted, textTransform:'uppercase', letterSpacing:'0.07em', fontWeight:600, marginBottom:5, display:'block' }

function Field({ label, children, error }) {
  return (
    <div style={{ marginBottom:16 }}>
      <label style={lbl}>{label}</label>
      {children}
      {error && <div style={{ fontSize:11, color:T.danger, marginTop:4 }}>{error}</div>}
    </div>
  )
}

export default function ProjectForm() {
  const { createProject, openProject, goHome } = useStore()
  const [form, setForm] = useState({
    name:'', client:'', address:'', reference:'',
    surveyor:'Matt West MIFSM MIFireE', date:todayISO(), notes:'', sitePhoto:null,
  })
  const [errors, setErrors] = useState({})

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0]; if (!file) return
    try { setForm(f => ({ ...f, sitePhoto: null })); const b64 = await fileToBase64(file); setForm(f => ({ ...f, sitePhoto: b64 })) }
    catch (_) {}
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = 'Project name is required'
    if (!form.client.trim())  e.client  = 'Client name is required'
    if (!form.address.trim()) e.address = 'Property address is required'
    setErrors(e); return !Object.keys(e).length
  }

  const submit = () => {
    if (!validate()) return
    const id = createProject(form)
    openProject(id)
  }

  return (
    <div style={{ maxWidth:700, margin:'0 auto', padding:'28px 16px' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:28 }}>
        <button onClick={goHome} style={{ background:'transparent', border:'none', color:T.textMuted, cursor:'pointer', fontSize:20 }}>←</button>
        <div>
          <div style={{ fontSize:20, fontWeight:700, color:T.gold }}>New Survey Project</div>
          <div style={{ fontSize:12, color:T.textMuted, marginTop:2 }}>Complete project details then open the survey canvas</div>
        </div>
      </div>

      <div style={{ background:T.navyMid, border:`1px solid ${T.border}`, borderRadius:10, padding:24 }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 20px' }}>

          <div style={{ gridColumn:'1 / -1' }}>
            <Field label="Project Name *" error={errors.name}>
              <input value={form.name} onChange={set('name')} placeholder="e.g. 123 High Street Fire Survey"
                style={{ ...inp, borderColor: errors.name ? T.danger : undefined }} />
            </Field>
          </div>

          <Field label="Client Name *" error={errors.client}>
            <input value={form.client} onChange={set('client')} placeholder="e.g. ABC Housing Association"
              style={{ ...inp, borderColor: errors.client ? T.danger : undefined }} />
          </Field>

          <Field label="Survey Reference (auto if blank)">
            <input value={form.reference} onChange={set('reference')} placeholder="e.g. GD-2025-001" style={inp} />
          </Field>

          <div style={{ gridColumn:'1 / -1' }}>
            <Field label="Property Address *" error={errors.address}>
              <input value={form.address} onChange={set('address')} placeholder="e.g. 123 High Street, London, E1 6RF"
                style={{ ...inp, borderColor: errors.address ? T.danger : undefined }} />
            </Field>
          </div>

          <Field label="Surveyor Name *">
            <input value={form.surveyor} onChange={set('surveyor')} style={inp} />
          </Field>

          <Field label="Survey Date">
            <input type="date" value={form.date} onChange={set('date')} style={inp} />
          </Field>

          <div style={{ gridColumn:'1 / -1' }}>
            <Field label="Surveyor Notes">
              <textarea value={form.notes} onChange={set('notes')} rows={3}
                placeholder="General observations, access notes, scope limitations..."
                style={{ ...inp, resize:'vertical', lineHeight:1.55 }} />
            </Field>
          </div>
        </div>

        {/* Site photo */}
        <div style={{ marginBottom:20 }}>
          <label style={lbl}>Site Photo <span style={{ color:T.textDim, fontWeight:400, textTransform:'none' }}>(used on report cover)</span></label>
          {form.sitePhoto ? (
            <div style={{ position:'relative', borderRadius:8, overflow:'hidden' }}>
              <img src={form.sitePhoto} alt="Site" style={{ width:'100%', maxHeight:180, objectFit:'cover', display:'block' }} />
              <button onClick={() => setForm(f => ({ ...f, sitePhoto:null }))}
                style={{ position:'absolute', top:8, right:8, background:T.danger, color:'white', border:'none', borderRadius:4, padding:'4px 10px', cursor:'pointer', fontSize:12, fontWeight:600 }}>
                Remove Photo
              </button>
            </div>
          ) : (
            <label style={{ display:'block', border:`2px dashed ${T.borderGold}`, borderRadius:8, padding:'24px 20px',
              textAlign:'center', cursor:'pointer', background:T.goldDim }}>
              <div style={{ fontSize:28, marginBottom:8 }}>📷</div>
              <div style={{ fontSize:13, color:T.text, fontWeight:500 }}>Click to upload site photo</div>
              <div style={{ fontSize:11, color:T.textDim, marginTop:4 }}>JPG or PNG · Used on the PDF cover page</div>
              <input type="file" accept="image/*" onChange={handlePhoto} style={{ display:'none' }} />
            </label>
          )}
        </div>

        {/* Actions */}
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={goHome} style={{ background:'transparent', color:T.textMuted, border:`1px solid ${T.borderGold}`, borderRadius:6, padding:'11px 0', fontSize:13, cursor:'pointer', flex:1 }}>
            Cancel
          </button>
          <button onClick={submit} style={{ background:T.gold, color:T.navy, border:'none', borderRadius:6, padding:'11px 0', fontSize:13, fontWeight:700, cursor:'pointer', flex:2 }}>
            Create Project &amp; Open Survey →
          </button>
        </div>
      </div>
    </div>
  )
}
