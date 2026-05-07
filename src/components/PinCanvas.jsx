import { useRef } from 'react'
import { T, TYPE_COLOR, TYPE_LABEL } from '../data/index.js'
import { fileToBase64 } from '../utils/helpers.js'

function Pin({ item, selected, onClick }) {
  const color = TYPE_COLOR[item.type] || T.textMuted
  return (
    <div
      data-pin="true"
      onClick={(e) => { e.stopPropagation(); onClick(item.id) }}
      title={`Pin ${item.pin} — ${TYPE_LABEL[item.type] || item.type}\n${item.location || 'No location set'}`}
      style={{
        position:'absolute',
        left:`${item.x * 100}%`,
        top:`${item.y * 100}%`,
        transform:'translate(-50%, -100%)',
        cursor:'pointer', zIndex:10,
        filter: selected
          ? 'drop-shadow(0 0 8px rgba(255,255,255,0.9))'
          : 'drop-shadow(0 2px 5px rgba(0,0,0,0.6))',
        transition:'filter 0.15s',
      }}
    >
      <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Teardrop body */}
        <path d="M16 2C9.373 2 4 7.373 4 14C4 23.5 16 38 16 38C16 38 28 23.5 28 14C28 7.373 22.627 2 16 2Z"
          fill={color}
          stroke={selected ? 'white' : 'rgba(255,255,255,0.75)'}
          strokeWidth={selected ? 2.5 : 1.5}
        />
        {/* Pin number */}
        <text x="16" y="18" textAnchor="middle" dominantBaseline="middle"
          fill="white" fontSize="11" fontWeight="700" fontFamily="system-ui,sans-serif"
          style={{ userSelect:'none' }}>
          {item.pin}
        </text>
      </svg>
    </div>
  )
}

const LEGEND = [
  { type:'pipe',  label:'Pipe Penetration' },
  { type:'cable', label:'Cable Penetration' },
  { type:'art',   label:'ART Repair' },
  { type:'door',  label:'Doorset' },
]

export default function PinCanvas({ drawing, items, selectedItemId, onAddPin, onSelectPin, onUpdateDrawing }) {
  const containerRef = useRef(null)

  const handleCanvasClick = (e) => {
    if (!drawing) return
    if (e.target.closest('[data-pin]')) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = Math.max(0.01, Math.min(0.99, (e.clientX - rect.left)  / rect.width))
    const y = Math.max(0.01, Math.min(0.99, (e.clientY - rect.top)   / rect.height))
    onAddPin({ x, y })
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return
    try { onUpdateDrawing(await fileToBase64(file)) } catch (_) {}
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      {/* Toolbar */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 12px',
        background:T.navyMid, borderBottom:`1px solid ${T.border}`, flexShrink:0 }}>
        <div style={{ fontSize:12, color:T.textMuted }}>
          {drawing ? '📍 Click drawing to place a survey pin' : '📂 Upload a floor plan or site photo to begin'}
        </div>
        <label style={{ background:T.gold, color:T.navy, borderRadius:5, padding:'5px 12px',
          fontSize:12, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap', flexShrink:0 }}>
          {drawing ? '⬆ Change Drawing' : '⬆ Upload Drawing / Photo'}
          <input type="file" accept="image/*" onChange={handleUpload} style={{ display:'none' }} />
        </label>
      </div>

      {/* Drawing area */}
      <div style={{ flex:1, overflow:'auto', background:'#060D1A', position:'relative' }}>
        {!drawing && (
          <label style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center', cursor:'pointer', gap:12 }}>
            <div style={{ fontSize:52 }}>📐</div>
            <div style={{ fontSize:16, color:T.textMuted, fontWeight:500 }}>Upload a floor plan or site photograph</div>
            <div style={{ fontSize:12, color:T.textDim }}>Supports JPG · PNG · PDF screenshot</div>
            <div style={{ background:T.gold, color:T.navy, borderRadius:6, padding:'10px 24px', fontSize:13, fontWeight:700, marginTop:8 }}>
              Choose File
            </div>
            <input type="file" accept="image/*" onChange={handleUpload} style={{ display:'none' }} />
          </label>
        )}

        {drawing && (
          <div
            ref={containerRef}
            onClick={handleCanvasClick}
            style={{ position:'relative', cursor:'crosshair', userSelect:'none',
              display:'inline-block', minWidth:'100%', minHeight:'100%' }}
          >
            <img
              src={drawing}
              alt="Survey drawing"
              style={{ width:'100%', height:'auto', display:'block', pointerEvents:'none' }}
              draggable={false}
            />
            {items.map(item => (
              <Pin
                key={item.id}
                item={item}
                selected={item.id === selectedItemId}
                onClick={onSelectPin}
              />
            ))}
          </div>
        )}
      </div>

      {/* Legend + pin count */}
      <div style={{ display:'flex', alignItems:'center', gap:14, padding:'7px 12px',
        background:T.navyMid, borderTop:`1px solid ${T.border}`, flexShrink:0, flexWrap:'wrap' }}>
        {LEGEND.map(l => (
          <div key={l.type} style={{ display:'flex', alignItems:'center', gap:5 }}>
            <div style={{ width:10, height:10, borderRadius:'50%', background:TYPE_COLOR[l.type], flexShrink:0 }} />
            <span style={{ fontSize:11, color:T.textMuted }}>{l.label}</span>
          </div>
        ))}
        {items.length > 0 && (
          <div style={{ marginLeft:'auto', fontSize:11, color:T.textDim }}>
            {items.length} pin{items.length !== 1 ? 's' : ''} placed
          </div>
        )}
      </div>
    </div>
  )
}
