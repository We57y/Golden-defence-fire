// ─── Design tokens ──────────────────────────────────────────────────────────
export const T = {
  gold:'#C9A84C', goldLight:'#E8C87A', goldDim:'rgba(201,168,76,0.10)', goldBorder:'rgba(201,168,76,0.30)',
  navy:'#0A1628', navyMid:'#12213D', navyLight:'#1A2E50',
  text:'#E8E4DC', textMuted:'#8A95A8', textDim:'#4A5568',
  danger:'#E55A4E', dangerDim:'rgba(229,90,78,0.12)',
  warning:'#E8A33A', warningDim:'rgba(232,163,58,0.12)',
  success:'#4CAF7A', successDim:'rgba(76,175,122,0.12)',
  info:'#5BA4D4',   infoDim:'rgba(91,164,212,0.12)',
  border:'rgba(255,255,255,0.07)', borderGold:'rgba(201,168,76,0.25)',
  nullifire:'#E8501A', protecta:'#E63946', quelfire:'#0077B6',
}

// ─── Type metadata ───────────────────────────────────────────────────────────
export const TYPE_COLOR = { pipe:T.danger, cable:T.info, art:T.gold, door:T.success }
export const TYPE_LABEL = { pipe:'Pipe Penetration', cable:'Cable Penetration', art:'ART Repair', door:'Doorset' }

// ─── Substrates ──────────────────────────────────────────────────────────────
export const SUBSTRATES = [
  {id:'solid_masonry',    label:'Solid Brick / Dense Block (≥100 mm)',          group:'masonry'},
  {id:'lw_block',         label:'Lightweight / Aerated Block (≥100 mm)',         group:'masonry'},
  {id:'hollow_block',     label:'Hollow Concrete Block (≥100 mm)',               group:'masonry'},
  {id:'insitu_concrete',  label:'In-situ Reinforced Concrete (≥150 mm)',         group:'concrete'},
  {id:'precast_concrete', label:'Precast Concrete Floor / Wall (≥150 mm)',       group:'concrete'},
  {id:'timber_stud_pb',   label:'Timber Stud + 2×12.5 mm Plasterboard / face',  group:'board'},
  {id:'metal_stud_pb',    label:'Metal Stud + 2×12.5 mm Plasterboard / face',   group:'board'},
  {id:'metal_deck',       label:'Composite Metal Deck Floor (≥60 mm topping)',   group:'floor'},
  {id:'timber_floor',     label:'Timber Joist Floor (plasterboard soffit)',      group:'floor'},
]

// ─── Pipe materials ──────────────────────────────────────────────────────────
export const PIPES_NC = [
  {id:'cast_iron',   name:'Cast Iron',           std:'BS EN 877',     combustible:false},
  {id:'steel',       name:'Steel (Carbon / MS)', std:'BS EN 10255',   combustible:false},
  {id:'copper',      name:'Copper',              std:'BS EN 1057',    combustible:false},
  {id:'stainless',   name:'Stainless Steel',     std:'BS EN 10312',   combustible:false},
]
export const PIPES_C = [
  {id:'pvc',   name:'PVC-U',             std:'BS EN 1401 / BS EN 1329', combustible:true},
  {id:'pe',    name:'PE (Polyethylene)', std:'BS EN 12201',              combustible:true},
  {id:'pp',    name:'PP (Polypropylene)',std:'BS EN 1451',               combustible:true},
  {id:'hdpe',  name:'HDPE',             std:'BS EN 12201',              combustible:true},
  {id:'cpvc',  name:'CPVC',             std:'BS 7291 / ASTM F441',      combustible:true},
  {id:'pex',   name:'PEX',              std:'BS EN ISO 15875',          combustible:true},
]
export const ALL_PIPES = [...PIPES_NC, ...PIPES_C]

export const DIAMETERS = [15,20,25,32,40,50,63,75,90,110,125,160,200,250]

// ─── FP302 collar table ──────────────────────────────────────────────────────
export const FP302 = {
  15:  {range:'≤32 mm',   layers:1, collars:1, code:'FS102018', price:54.71},
  20:  {range:'≤32 mm',   layers:1, collars:1, code:'FS102018', price:54.71},
  25:  {range:'≤32 mm',   layers:1, collars:1, code:'FS102018', price:54.71},
  32:  {range:'≤32 mm',   layers:1, collars:1, code:'FS102018', price:54.71},
  40:  {range:'33–50 mm', layers:1, collars:1, code:'FS102018', price:54.71},
  50:  {range:'33–50 mm', layers:1, collars:1, code:'FS102018', price:54.71},
  63:  {range:'51–75 mm', layers:2, collars:1, code:'FS102019', price:62.05},
  75:  {range:'51–75 mm', layers:2, collars:1, code:'FS102019', price:62.05},
  90:  {range:'76–110 mm',layers:3, collars:1, code:'FS102020', price:71.98},
  110: {range:'76–110 mm',layers:3, collars:1, code:'FS102020', price:71.98},
  125: {range:null, layers:null, collars:null, code:'FS102021', price:89.77, note:'Outside standard FP302 — specialist ETA required'},
  160: {range:null, layers:null, collars:null, code:'FS102021', price:89.77, note:'Outside standard FP302 — specialist ETA required'},
  200: {range:null, layers:null, collars:null, code:'FS102021', price:89.77, note:'Bespoke system — specialist fire-stop contractor required'},
  250: {range:null, layers:null, collars:null, code:'FS102021', price:89.77, note:'Bespoke system — specialist fire-stop contractor required'},
}

export const COLLAR_PRICE = (d) => {
  if(d <= 50)  return {code:'FS102018', price:54.71, label:'Intumescent Pipe Collar ≤50 mm'}
  if(d <= 75)  return {code:'FS102019', price:62.05, label:'Intumescent Pipe Collar ≤75 mm'}
  if(d <= 110) return {code:'FS102020', price:71.98, label:'Intumescent Pipe Collar ≤110 mm'}
  return         {code:'FS102021', price:89.77, label:'Intumescent Pipe Collar ≤160 mm'}
}

export const RATINGS = ['EI 30 (FD30)','EI 60 (FD60)','EI 90 (FD90)','EI 120 (FD120)']

// ─── Cable penetration types ─────────────────────────────────────────────────
export const CABLE_TYPES = [
  {id:'single', label:'Single Cable (≤25 mm OD)',          code:'FS101879', price:55.00,  unit:'per penetration'},
  {id:'bundle', label:'Cable Bundle (25–100 mm group OD)', code:'FS102022', price:120.00, unit:'per penetration'},
  {id:'tray',   label:'Cable Tray / Basket (up to 600 mm)',code:'FS102103', price:280.00, unit:'per penetration'},
  {id:'duct',   label:'Conduit / Duct (rigid)',            code:'FS101864', price:95.00,  unit:'per penetration'},
]

// ─── BM TRADA ART 01–24 ──────────────────────────────────────────────────────
export const ART_DATA = [
  {n:'01',desc:'Lipping Repair',                       cat:'Door Leaf',    code:'FS102082', price:36.62,   unit:'per door (single)',  detail:'Repair or replace split, missing or detached edge lipping to door leaf.'},
  {n:'02',desc:'Over Recessed Hardware',               cat:'Ironmongery',  code:'FS102110', price:37.25,   unit:'per door',           detail:'Ironmongery recessed deeper than specified; refix to correct position.'},
  {n:'03',desc:'Door Frame Joints',                    cat:'Door Frame',   code:'FS102104', price:36.64,   unit:'per repair',         detail:'Frame joints open, cracked or not fire-sealed. Repair with fire-rated filler.'},
  {n:'04',desc:'Door Gaps Incorrect to Specification', cat:'Door Leaf',    code:'FS102026', price:43.82,   unit:'per door (single)',  detail:'Perimeter gaps outside 2–4 mm tolerance per BS 8214:2016 §6.3.'},
  {n:'05',desc:'Closer Not Operating Correctly',       cat:'Door Closer',  code:'FS101849', price:59.40,   unit:'per unit',           detail:'Closer fails to return door fully; overhaul to BS EN 1154.'},
  {n:'06',desc:'Door Leaf Out of Alignment',           cat:'Door Leaf',    code:'FS102086', price:14.68,   unit:'per door (single)',  detail:'Leaf hanging out of plumb or binding. Plane/ease and re-hang.'},
  {n:'07',desc:'Moisture Content Too High',            cat:'Door Leaf',    code:'FS101955', price:352.00,  unit:'per door',           detail:'Elevated timber moisture causing swelling. Full overhaul required.'},
  {n:'08',desc:'Hinges Damaged or Dropped',            cat:'Ironmongery',  code:'FS101866', price:105.60,  unit:'per door',           detail:'Replace with CE-marked Grade 13/14 fire-rated hinges to BS EN 1935.'},
  {n:'09',desc:'Intumescent Padding — Handles/Hinges', cat:'Seals',        code:'FS102117', price:18.39,   unit:'per set',            detail:'Supply and fit intumescent pads to handles or hinges (≤40 mm).'},
  {n:'10',desc:'Operational Maintenance',              cat:'Inspection',   code:'FS101871', price:72.60,   unit:'per door',           detail:'Routine inspection: closing, latching, seals, closer per BS 9999:2017 §25.'},
  {n:'11',desc:'Damaged Perimeter Seals',              cat:'Seals',        code:'FS101830', price:99.00,   unit:'per door (single)',  detail:'Renew intumescent strips/smoke seals with BS 476 Pt 31.1 rated product.'},
  {n:'12',desc:'Misaligned Matching Hardware',         cat:'Ironmongery',  code:'FS102110', price:37.25,   unit:'per door',           detail:'Strike plates, latches or locks misaligned — realign to achieve positive latch.'},
  {n:'13',desc:'Hinge Fixings Are Loose',              cat:'Ironmongery',  code:'FS101873', price:28.93,   unit:'per set',            detail:'Hinge fixings loose; re-secure and supply intumescent hinge packers.'},
  {n:'14',desc:'Damaged Glazing and Glass',            cat:'Glazing',      code:'FS101842', price:240.24,  unit:'per panel',          detail:'Replace with BS EN 1634-1 certified fire-rated glazing.'},
  {n:'15',desc:'Door Viewer / Spy Hole',               cat:'Ironmongery',  code:'FS101908', price:74.80,   unit:'per unit',           detail:'Supply and fit FD30-rated door viewer to door leaf.'},
  {n:'16',desc:'Architrave Replacement and Sealing',   cat:'Frame/Seal',   code:'FS101889', price:85.80,   unit:'per side',           detail:'Install replacement architrave and fire-seal gap to structural opening.'},
  {n:'17',desc:'Replacement Door Leaf',                cat:'Door Leaf',    code:'FS040126', price:311.44,  unit:'per leaf (FD30)',    detail:'Leaf beyond ART remediation; replace with third-party certified leaf.'},
  {n:'18',desc:'Recommendation for Replacement Doorset',cat:'Doorset',     code:'FS040321', price:1728.83, unit:'per doorset',        detail:'Door/frame beyond ART repair. Full certified FD30S replacement required.'},
  {n:'19',desc:'Fire Door Signage',                    cat:'Signage',      code:'FS050615', price:43.90,   unit:'per sign',           detail:'Supply correct fire door notice per BS 5499-10 and RRO 2005 Schedule 1.'},
  {n:'20',desc:'Replacement Door Frame',               cat:'Door Frame',   code:'FS040701', price:138.99,  unit:'per frame',          detail:'Renew complete internal frame with stops and architraves.'},
  {n:'21',desc:'Repairing Door Frame',                 cat:'Door Frame',   code:'FS102105', price:20.43,   unit:'per repair',         detail:'Localised frame damage; small repairs, fills and point remediation.'},
  {n:'22',desc:'Smoke Control',                        cat:'Seals',        code:'FS101868', price:30.80,   unit:'per door',           detail:'Supply and fix cold smoke seals to door frame per BS 8214:2016.'},
  {n:'23',desc:'Calling In Expertise',                 cat:'Inspection',   code:'FS102144', price:275.95,  unit:'per survey',         detail:'Defects beyond operative competence — commission specialist fire door survey.'},
  {n:'24',desc:'Ineffectual Fixings',                  cat:'Frame/Seal',   code:'FS040805', price:5.39,    unit:'per door',           detail:'Door stops or frame fixings working loose; refix to manufacturer spec.'},
]

// ─── Doorset schedule ────────────────────────────────────────────────────────
export const DOORSET_DATA = [
  {id:'fd30s_int',    name:'FD30S Timber Doorset — Internal',            rating:'FD30S', code:'FS040321', price:1728.83, std:'BS 476-22 / BS EN 1634-1'},
  {id:'fd30s_fan_s',  name:'FD30S Timber + Fanlight ≤0.50 m²',          rating:'FD30S', code:'FS040325', price:2140.72, std:'BS EN 1634-1'},
  {id:'fd30s_fan_l',  name:'FD30S Timber + Fanlight ≤1.00 m²',          rating:'FD30S', code:'FS040327', price:2306.54, std:'BS EN 1634-1'},
  {id:'fd30s_side',   name:'FD30S Timber + Sidelight ≤1.00 m²',         rating:'FD30S', code:'FS040329', price:2787.68, std:'BS EN 1634-1'},
  {id:'fd30s_steel',  name:'FD30S Steel Doorset — Internal',             rating:'FD30S', code:'FS040661', price:1728.83, std:'BS 476-22'},
  {id:'fd30_leaf',    name:'FD30 Internal Door Leaf Only',               rating:'FD30',  code:'FS040126', price:311.44,  std:'BS 476-22'},
  {id:'fd30_glz',     name:'FD30 Glazed Internal Standard',              rating:'FD30',  code:'FS040117', price:539.04,  std:'BS 476-22'},
  {id:'fd30_xw',      name:'FD30 Internal — Extra Wide',                 rating:'FD30',  code:'FS040103', price:479.02,  std:'BS 476-22'},
  {id:'fd30_pair',    name:'Pair FD30 Internal Doors',                   rating:'FD30',  code:'FS040201', price:596.61,  std:'BS 476-22'},
  {id:'fd60_leaf',    name:'FD60 Internal Door Leaf Standard',           rating:'FD60',  code:'FS040132', price:447.54,  std:'BS EN 1634-1'},
  {id:'fd60_glz',     name:'FD60G Glazed Internal Standard',             rating:'FD60',  code:'FS040121', price:673.97,  std:'BS EN 1634-1'},
  {id:'fd60_xw',      name:'FD60 Internal — Extra Wide',                 rating:'FD60',  code:'FS040133', price:726.42,  std:'BS EN 1634-1'},
  {id:'fd60_pair',    name:'Pair FD60 Internal Doors',                   rating:'FD60',  code:'FS040203', price:871.81,  std:'BS EN 1634-1'},
  {id:'fd90_leaf',    name:'FD90 Internal Fire Door',                    rating:'FD90',  code:'FS040109', price:1491.81, std:'BS EN 1634-1'},
  {id:'fd120_leaf',   name:'FD120 Internal Fire Door',                   rating:'FD120', code:'FS040113', price:1654.61, std:'BS EN 1634-1'},
  {id:'comm_fd30',    name:'Communal FD30S Doorset (no fanlight)',        rating:'FD30S', code:'FS040601', price:1653.54, std:'BS EN 1634-1'},
  {id:'comm_fd60',    name:'Communal FD60S Doorset (no fanlight)',        rating:'FD60S', code:'FS040603', price:2068.83, std:'BS EN 1634-1'},
  {id:'comm_fd30_f',  name:'Communal FD30S Doorset + Fanlight',          rating:'FD30S', code:'FS040605', price:1928.78, std:'BS EN 1634-1'},
  {id:'gerda_fd30',   name:'Gerda FD30S Contemporary Front Doorset',     rating:'FD30S', code:'FS040633', price:2238.45, std:'PAS 24:2022 + FD30S'},
  {id:'gerda_fd60',   name:'Gerda FD60S Communal Single Doorset',        rating:'FD60S', code:'FS040635', price:2322.14, std:'PAS 24:2022 + FD60S'},
  {id:'shellen_lon',  name:'Shellen London Range FD30S',                 rating:'FD30S', code:'FS040651', price:3106.80, std:'PAS 24:2022 + FD30S'},
  {id:'shellen_def',  name:'Shellen Defender Range FD30S',               rating:'FD30S', code:'FS040653', price:3106.80, std:'PAS 24:2022 + FD30S'},
]

// ─── Manufacturer product summary ────────────────────────────────────────────
export const MFR_SUMMARY = {
  pipe: {
    combustible: {
      nullifire: {product:'SC902 Intumescent Pipe Collar',     ref:'ETAG 026 / BS EN 1366-3'},
      protecta:  {product:'PSC Pipe Sealing Collar',           ref:'ETA-11/0302 / BS EN 1366-3'},
      quelfire:  {product:'QuelFlex Intumescent Pipe Collar',  ref:'BBA 09/4677 / BS EN 1366-3'},
    },
    non_combustible: {
      nullifire: {product:'S606 Intumescent Mastic',           ref:'ETAG 026 / BS EN 1366-3'},
      protecta:  {product:'FR Sealant (intumescent acrylic)',  ref:'ETA / BS EN 1366-3'},
      quelfire:  {product:'QuelSeal Intumescent Mastic',       ref:'BBA / BS EN 1366-3'},
    },
  },
  cable: {
    single: {
      nullifire: {product:'SC917 Cable Seal + S606 Mastic',       ref:'BS EN 1366-3'},
      protecta:  {product:'FR Cable Coating + FR Sealant',         ref:'BS EN 1366-3'},
      quelfire:  {product:'QuelFoam + QuelSeal Mastic',            ref:'BBA / BS EN 1366-3'},
    },
    bundle: {
      nullifire: {product:'Intumescent Cable Pillows + S606',      ref:'ETAG 026 / BS EN 1366-3'},
      protecta:  {product:'FR Cable Coating + FR Foam 300',        ref:'BS EN 1366-3'},
      quelfire:  {product:'QuelBoard + QuelFoam',                  ref:'BBA / BS EN 1366-3'},
    },
    tray: {
      nullifire: {product:'Pillow Frame System + S606',            ref:'ETAG 026 / BS EN 1366-3'},
      protecta:  {product:'FR Cable Coating + FR Foam 300',        ref:'BS EN 1366-3'},
      quelfire:  {product:'QuelBoard Tray Seal + QuelFoam',        ref:'BBA / BS EN 1366-3'},
    },
    duct: {
      nullifire: {product:'SC902 Collar (combustible) / SC917 Duct Plug', ref:'ETAG 026'},
      protecta:  {product:'PSC Collar (combustible) / FR Foam Duct Plug', ref:'ETA-11/0302'},
      quelfire:  {product:'QuelFlex Collar / QuelFoam Duct Plug',         ref:'BBA 09/4677'},
    },
  },
}

// ─── Price calculator ────────────────────────────────────────────────────────
export function calcItemPrice(item) {
  const qty = Math.max(1, Number(item.quantity) || 1)
  switch(item.type) {
    case 'pipe': {
      if (!item.pipeData || !item.pipeData.combustible) return 0
      const spec = FP302[item.pipeData.diameterMM]
      if (!spec || !spec.collars) return 0
      const cp = COLLAR_PRICE(item.pipeData.diameterMM)
      return cp ? cp.price * (spec.collars || 1) * qty : 0
    }
    case 'cable': {
      const ct = CABLE_TYPES.find(c => c.id === item.cableData?.cableTypeId)
      return ct ? ct.price * qty : 0
    }
    case 'art': {
      const a = ART_DATA.find(x => x.n === item.artData?.artNumber)
      return a ? a.price * qty : 0
    }
    case 'door': {
      const d = DOORSET_DATA.find(x => x.id === item.doorData?.doorsetId)
      return d ? d.price * qty : 0
    }
    default: return 0
  }
}

export function itemDescription(item) {
  switch(item.type) {
    case 'pipe': {
      if (!item.pipeData) return 'Pipe Penetration'
      const {materialName, diameterMM, combustible, substrateName} = item.pipeData
      return `Pipe Penetration — ${materialName||'—'} ${diameterMM||'—'} mm OD${combustible?' (Combustible)':' (Non-combustible)'} / ${substrateName||'—'}`
    }
    case 'cable': {
      const ct = CABLE_TYPES.find(c => c.id === item.cableData?.cableTypeId)
      const sub = SUBSTRATES.find(s => s.id === item.cableData?.substrateId)
      return `Cable Penetration — ${ct?.label||'—'} / ${sub?.label||'—'}`
    }
    case 'art': {
      const a = ART_DATA.find(x => x.n === item.artData?.artNumber)
      return `ART ${item.artData?.artNumber||'—'} — ${a?.desc||'—'}`
    }
    case 'door': {
      const d = DOORSET_DATA.find(x => x.id === item.doorData?.doorsetId)
      return d?.name || 'Fire Doorset'
    }
    default: return 'Survey Item'
  }
}

export function itemFSCode(item) {
  switch(item.type) {
    case 'pipe':  return item.pipeData?.combustible ? COLLAR_PRICE(item.pipeData.diameterMM)?.code||'—' : '—'
    case 'cable': return CABLE_TYPES.find(c => c.id === item.cableData?.cableTypeId)?.code || '—'
    case 'art':   return ART_DATA.find(x => x.n === item.artData?.artNumber)?.code || '—'
    case 'door':  return DOORSET_DATA.find(x => x.id === item.doorData?.doorsetId)?.code || '—'
    default:      return '—'
  }
}

export function itemMfrDetail(item) {
  const mfr = item.mfrPreference || 'nullifire'
  if (item.type === 'pipe') {
    const key = item.pipeData?.combustible ? 'combustible' : 'non_combustible'
    return MFR_SUMMARY.pipe[key]?.[mfr] || null
  }
  if (item.type === 'cable') {
    const ct = item.cableData?.cableTypeId || 'single'
    return MFR_SUMMARY.cable[ct]?.[mfr] || null
  }
  return null
}

export function itemStandard(item) {
  switch(item.type) {
    case 'pipe':  return 'BS EN 1366-3 / BS 9999:2017 §30'
    case 'cable': return 'BS EN 1366-3 / BS 9999:2017 §30'
    case 'art':   return 'BM TRADA Q-Mark / BS 8214:2016'
    case 'door':  { const d = DOORSET_DATA.find(x => x.id === item.doorData?.doorsetId); return d?.std||'BS EN 1634-1' }
    default:      return '—'
  }
}
