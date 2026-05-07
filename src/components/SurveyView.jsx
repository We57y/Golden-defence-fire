import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { T, TYPE_COLOR, itemDescription, itemFSCode } from '../data/index.js'
import { fmtGBP, fmtDate, projectTotal, VAT_RATE } from '../utils/helpers.js'
import { generatePDF } from '../utils/pdf.js'
import { generateExcel } from '../utils/excel.js'
import PinCanvas from './PinCanvas.jsx'
import ItemPanel from './ItemPanel.jsx'

// ── Schedule item row ─────────────────────────────────────────────────────────
function ItemRow({ item, selected, onSelect }) {
  const col = TYPE_COLOR[item.type] || T.textMuted
  return (
    <div
      onClick={() => onSelect(item.id)}
      style={{
        display:'flex', alignItems:'center', gap:8, padding:'8px 10px', cursor:'pointer',
        background: selected ? T.goldDim : 'transparent',
        borderBottom:`1px solid ${T.border}`, transition:'background 0.1s',
        borderLeft:`3px solid ${selected ? col : 'transparent'}`,
      }}
    >
      {/* Pin number badge */}
      <div style={{ width:26, height:26, borderRadius:'50%', background:`${col}20`, border:`1px solid ${col}40`,
        display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:10, fontWeight:700, color:col, flexShrink:0 }}>
        {item.pin}
      </div>

      {/* Description */}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:11, color:T.text, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          {itemDescription(item)}
        </div>
        <div style={{ fontSize:10, color:T.textDim, marginTop:1 }}>
          {item.location || 'No location'} · ×{item.quantity || 1} · {itemFSCode(item)}
        </div>
      </div>

      {/* Price */}
      <div style={{ fontSize:12, fontWeight:600, color:T.gold, flexShrink:0 }}>{fmtGBP(item.price || 0)}</div>

      {/* Photo indicator */}
      {item.photo && <span style={{ fontSize:11, flexShrink:0 }}>📷</span>}
    </div>
  )
}

// ── Main view ─────────────────────────────────────────────────────────────────
export default function SurveyView() {
  const { currentProject, goHome, updateProject, addItem, updateItem, deleteItem, panel, openNewPanel, openEditPanel, closePanel } = useStore()
  const [selectedItemId, setSelectedItemId] = useState(null)

  if (!currentProject) return null

  const items    = currentProject.items || []
  const subTotal = projectTotal(currentProject)
  const vat      = subTotal * VAT_RATE
  const total    = subTotal + vat
  const nextPin  = items.length > 0 ? Math.max(...items.map(i => i.pin)) + 1 : 1

  const handleCanvasClick = (pinXY) => {
    openNewPanel(pinXY)
    setSelectedItemId(null)
  }

  const handlePinSelect = (id) => {
    setSelectedItemId(id)
    openEditPanel(id)
  }

  const handleSave = (itemData) => {
    if (panel?.mode === 'new') {
      addItem(currentProject.id, itemData)
    } else if (panel?.mode === 'edit' && panel?.itemId) {
      updateItem(currentProject.id, panel.itemId, itemData)
    }
    closePanel()
    setSelectedItemId(null)
  }

  const handleDelete = () => {
    if (panel?.itemId) deleteItem(currentProject.id, panel.itemId)
    closePanel()
    setSelectedItemId(null)
  }

  const existingItem = panel?.itemId ? items.find(i => i.id === panel.itemId) : null

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 58px)', overflow:'hidden' }}>
      {/* Survey top bar */}
      <div style={{ background:T.navyMid, borderBottom:`1px solid ${T.goldBorder}`, padding:'0 14px',
        display:'flex', alignItems:'center', gap:10, height:48, flexShrink:0 }}>
        <button onClick={goHome} style={{ background:'transparent', border:`1px solid ${T.borderGold}`,
          color:T.textMuted, borderRadius:5, padding:'4px 10px', fontSize:11, cursor:'pointer', whiteSpace:'nowrap' }}>
          ← Projects
        </button>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:700, color:T.gold, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {currentProject.name}
          </div>
          <div style={{ fontSize:10, color:T.textDim }}>
            {currentProject.reference} · {fmtDate(currentProject.date)} · {currentProject.surveyor}
          </div>
        </div>
        <div style={{ display:'flex', gap:7, flexShrink:0 }}>
          <button onClick={() => generateExcel(currentProject)} disabled={items.length===0}
            style={{ background:'transparent', color:T.success, border:`1px solid ${T.success}44`,
              borderRadius:5, padding:'5px 11px', fontSize:11, fontWeight:600, cursor:'pointer',
              opacity: items.length===0 ? 0.4 : 1 }}>
            📊 Excel
          </button>
          <button onClick={() => generatePDF(currentProject)} disabled={items.length===0}
            style={{ background:T.gold, color:T.navy, border:'none', borderRadius:5,
              padding:'5px 14px', fontSize:11, fontWeight:700, cursor:'pointer',
              opacity: items.length===0 ? 0.5 : 1 }}>
            📄 PDF Quote
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex:1, display:'flex', overflow:'hidden' }}>
        {/* LEFT — Drawing canvas */}
        <div style={{ flex:1, minWidth:0, borderRight:`1px solid ${T.border}`, display:'flex', flexDirection:'column' }}>
          <PinCanvas
            drawing={currentProject.drawing || null}
            items={items}
            selectedItemId={selectedItemId}
            onAddPin={handleCanvasClick}
            onSelectPin={handlePinSelect}
            onUpdateDrawing={(d) => updateProject(currentProject.id, { drawing:d })}
          />
        </div>

        {/* RIGHT — Item panel or schedule */}
        <div style={{ width:360, flexShrink:0, display:'flex', flexDirection:'column', overflow:'hidden' }}>
          {panel ? (
            <ItemPanel
              mode={panel.mode}
              pinXY={panel.pinXY}
              existingItem={existingItem}
              pinNumber={panel.mode==='new' ? nextPin : existingItem?.pin}
              onSave={handleSave}
              onDelete={panel.mode==='edit' ? handleDelete : undefined}
              onClose={() => { closePanel(); setSelectedItemId(null) }}
            />
          ) : (
            <div style={{ display:'flex', flexDirection:'column', height:'100%', overflow:'hidden' }}>
              {/* Schedule header */}
              <div style={{ padding:'10px 12px', background:T.navyMid, borderBottom:`1px solid ${T.border}`, flexShrink:0 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div style={{ fontSize:13, fontWeight:600, color:T.gold }}>Survey Schedule</div>
                  <div style={{ fontSize:11, color:T.textMuted }}>{items.length} item{items.length!==1?'s':''}</div>
                </div>
                <div style={{ fontSize:10, color:T.textDim, marginTop:3 }}>
                  Click a pin on the drawing · or tap an item below to edit
                </div>
              </div>

              {/* Items list */}
              <div style={{ flex:1, overflowY:'auto' }}>
                {items.length === 0 ? (
                  <div style={{ padding:'32px 16px', textAlign:'center' }}>
                    <div style={{ fontSize:28, marginBottom:10 }}>📍</div>
                    <div style={{ fontSize:13, color:T.textMuted, marginBottom:5 }}>No survey items yet</div>
                    <div style={{ fontSize:11, color:T.textDim, lineHeight:1.6 }}>
                      Upload a floor plan or site photo,<br/>then click to place numbered pins
                    </div>
                  </div>
                ) : (
                  items.map(item => (
                    <ItemRow key={item.id} item={item} selected={item.id===selectedItemId}
                      onSelect={(id) => { setSelectedItemId(id); openEditPanel(id) }} />
                  ))
                )}
              </div>

              {/* Financial summary + export */}
              {items.length > 0 && (
                <div style={{ padding:'10px 12px', borderTop:`1px solid ${T.border}`, background:T.navyMid, flexShrink:0 }}>
                  {[
                    ['Subtotal (Ex. VAT)', subTotal, false],
                    ['VAT @ 20%',          vat,      false],
                    ['TOTAL (Inc. VAT)',   total,    true],
                  ].map(([label, val, bold]) => (
                    <div key={label} style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                      <span style={{ fontSize:11, color: bold ? T.text : T.textMuted, fontWeight: bold?700:400 }}>{label}</span>
                      <span style={{ fontSize: bold?16:12, fontWeight: bold?700:500, color: bold?T.gold:T.textMuted }}>{fmtGBP(val)}</span>
                    </div>
                  ))}

                  <div style={{ display:'flex', gap:8, marginTop:12 }}>
                    <button onClick={() => generateExcel(currentProject)}
                      style={{ flex:1, background:'transparent', color:T.success, border:`1px solid ${T.success}44`,
                        borderRadius:5, padding:'9px 0', fontSize:11, fontWeight:600, cursor:'pointer' }}>
                      📊 Excel Schedule
                    </button>
                    <button onClick={() => generatePDF(currentProject)}
                      style={{ flex:2, background:T.gold, color:T.navy, border:'none',
                        borderRadius:5, padding:'9px 0', fontSize:11, fontWeight:700, cursor:'pointer' }}>
                      📄 Download PDF Quote
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
