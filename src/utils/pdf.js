import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { fmtGBP, fmtDate, VAT_RATE } from './helpers.js'
import { itemDescription, itemFSCode, itemMfrDetail, itemStandard, calcItemPrice } from '../data/index.js'

// Colours (RGB)
const NAVY  = [10, 22, 40]
const GOLD  = [201, 168, 76]
const WHITE = [255, 255, 255]
const GREY  = [100, 110, 125]
const LGREY = [245, 246, 248]
const DGREY = [40, 50, 65]

const W = 210, MARGIN = 18, CONTENT_W = 210 - 36

function goldBar(doc, y = 0, h = 28) {
  doc.setFillColor(...GOLD); doc.rect(0, y, W, h, 'F')
}
function navyStripe(doc, y) {
  doc.setFillColor(...NAVY); doc.rect(0, y, W, 2, 'F')
}
function footerLine(doc, p, total, ref) {
  doc.setPage(p)
  navyStripe(doc, 284)
  doc.setFontSize(7); doc.setTextColor(...GREY)
  doc.text('GOLDEN DEFENCE LTD | FIRE SAFETY SURVEY | CONFIDENTIAL', MARGIN, 289)
  doc.text(`Ref: ${ref || '—'} | Page ${p} of ${total}`, W - MARGIN, 289, { align:'right' })
}

// ── Cover page ────────────────────────────────────────────────────────────────
function coverPage(doc, project) {
  const items   = project.items || []
  const subTotal = items.reduce((s, i) => s + (i.price || 0), 0)

  // Gold header
  goldBar(doc, 0, 32)
  doc.setTextColor(...WHITE)
  doc.setFont('helvetica','bold'); doc.setFontSize(20)
  doc.text('GOLDEN DEFENCE', MARGIN, 14)
  doc.setFont('helvetica','normal'); doc.setFontSize(9)
  doc.text('FIRE SAFETY SURVEY & SCHEDULE OF WORKS', MARGIN, 23)
  doc.text(`Ref: ${project.reference || 'TBC'}`, W - MARGIN, 14, { align:'right' })
  doc.text(fmtDate(project.date), W - MARGIN, 23, { align:'right' })
  navyStripe(doc, 32)

  let y = 48
  // Main title
  doc.setTextColor(...NAVY); doc.setFont('helvetica','bold'); doc.setFontSize(24)
  doc.text('FIRE SAFETY', MARGIN, y); y += 10
  doc.text('SURVEY REPORT', MARGIN, y); y += 6
  doc.setFillColor(...GOLD); doc.rect(MARGIN, y, 70, 1.5, 'F'); y += 10

  // Site photo
  if (project.sitePhoto) {
    try {
      const fmt = project.sitePhoto.startsWith('data:image/png') ? 'PNG' : 'JPEG'
      doc.addImage(project.sitePhoto, fmt, MARGIN, y, CONTENT_W, 62)
      y += 67
    } catch (_) { y += 5 }
  }

  // Project details
  y += 5
  const details = [
    ['Project Name',    project.name      || '—'],
    ['Client',          project.client    || '—'],
    ['Property Address',project.address   || '—'],
    ['Survey Reference',project.reference || '—'],
    ['Survey Date',     fmtDate(project.date)],
    ['Surveyor',        project.surveyor  || '—'],
    ['Items Surveyed',  String(items.length)],
    ['Schedule Total',  fmtGBP(subTotal) + ' (Ex. VAT)'],
  ]
  details.forEach(([label, value]) => {
    doc.setFontSize(9); doc.setFont('helvetica','bold'); doc.setTextColor(...NAVY)
    doc.text(label + ':', MARGIN, y)
    doc.setFont('helvetica','normal'); doc.setTextColor(...GREY)
    doc.text(String(value), MARGIN + 52, y)
    y += 7
  })

  // Regulatory basis
  y += 6; navyStripe(doc, y); y += 7
  doc.setFont('helvetica','bold'); doc.setFontSize(8); doc.setTextColor(...NAVY)
  doc.text('REGULATORY BASIS', MARGIN, y); y += 6
  doc.setFont('helvetica','normal'); doc.setTextColor(...GREY)
  const regs = [
    '• Regulatory Reform (Fire Safety) Order 2005 (RRO 2005) — Arts. 9, 17',
    '• Building Safety Act 2022 (BSA 2022) — §§76–83 (Golden Thread)',
    '• Approved Document B Vols. 1 & 2 — §8.34 (Service Penetrations)',
    '• BS 9999:2017 — §30 (Penetrations), §25 (Fire Door Inspection)',
    '• PAS 79-1:2020 — Fire Risk Assessment Records',
    '• BS EN 1366-3 — Penetration Seal Testing (UKAS-accredited)',
    '• BS 8214:2016 — Fire Door Installation and Maintenance',
    '• BM TRADA Q-Mark Scheme — Fire Door Remediation (ART 01–24)',
  ]
  regs.forEach(r => { doc.text(r, MARGIN, y); y += 4.8 })

  // Notes
  if (project.notes) {
    y += 5; navyStripe(doc, y); y += 7
    doc.setFont('helvetica','bold'); doc.setFontSize(8); doc.setTextColor(...NAVY)
    doc.text('SURVEYOR NOTES', MARGIN, y); y += 6
    doc.setFont('helvetica','normal'); doc.setTextColor(...GREY)
    const lines = doc.splitTextToSize(project.notes, CONTENT_W)
    doc.text(lines, MARGIN, y)
  }
}

// ── Survey schedule ───────────────────────────────────────────────────────────
function schedulePage(doc, project) {
  const items = project.items || []

  doc.addPage()
  goldBar(doc, 0, 20)
  doc.setTextColor(...WHITE); doc.setFont('helvetica','bold'); doc.setFontSize(13)
  doc.text('SURVEY SCHEDULE', MARGIN, 13)
  doc.setFont('helvetica','normal'); doc.setFontSize(8)
  doc.text(`${project.name || '—'} | ${project.reference || ''}`, W - MARGIN, 13, { align:'right' })
  navyStripe(doc, 20)

  const body = items.map(item => {
    const mfr = itemMfrDetail(item)
    const mfrStr = mfr ? `${mfr.product}\n${mfr.ref}` : '—'
    const unitPrice = calcItemPrice({ ...item, quantity: 1 })
    return [
      String(item.pin),
      item.location || '—',
      itemDescription(item),
      itemFSCode(item),
      mfrStr,
      itemStandard(item),
      String(item.quantity || 1),
      fmtGBP(unitPrice),
      fmtGBP(item.price || 0),
    ]
  })

  autoTable(doc, {
    startY: 26,
    head: [['No.','Location','Description','FS Code','Mfr / Product','Standard','Qty','Unit Rate','Total']],
    body,
    theme: 'striped',
    headStyles:      { fillColor: NAVY, textColor: WHITE, fontStyle:'bold', fontSize:7.5 },
    bodyStyles:      { fontSize: 7, textColor: DGREY },
    alternateRowStyles: { fillColor: LGREY },
    columnStyles: {
      0: { cellWidth:10, halign:'center' },
      1: { cellWidth:22 },
      2: { cellWidth:46 },
      3: { cellWidth:18 },
      4: { cellWidth:32 },
      5: { cellWidth:26 },
      6: { cellWidth:9,  halign:'center' },
      7: { cellWidth:16, halign:'right' },
      8: { cellWidth:16, halign:'right', fontStyle:'bold' },
    },
    margin: { left: MARGIN, right: MARGIN },
    styles: { overflow:'linebreak', cellPadding:2.5 },
  })

  // Financial summary below table
  const fy   = doc.lastAutoTable.finalY + 8
  const sub  = items.reduce((s, i) => s + (i.price || 0), 0)
  const vat  = sub * VAT_RATE
  const tot  = sub + vat

  const rows = [['Subtotal (Ex. VAT)', fmtGBP(sub)], ['VAT @ 20%', fmtGBP(vat)], ['TOTAL (Inc. VAT)', fmtGBP(tot)]]
  let ty = fy
  rows.forEach(([label, value], i) => {
    const last = i === 2
    if (last) { doc.setFillColor(...GOLD); doc.rect(MARGIN + 88, ty - 5, CONTENT_W - 88, 9, 'F') }
    doc.setFont('helvetica', last ? 'bold' : 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...(last ? WHITE : NAVY))
    doc.text(label, MARGIN + 90, ty)
    doc.text(value, W - MARGIN, ty, { align:'right' })
    ty += 9
  })
}

// ── Photo pages ───────────────────────────────────────────────────────────────
function photoPages(doc, project) {
  const withPhotos = (project.items || []).filter(i => i.photo)
  if (!withPhotos.length) return

  doc.addPage()
  goldBar(doc, 0, 20)
  doc.setTextColor(...WHITE); doc.setFont('helvetica','bold'); doc.setFontSize(13)
  doc.text('SURVEY PHOTOGRAPHS', MARGIN, 13)
  navyStripe(doc, 20)

  const PW = 80, PH = 55, GAP = 8
  let y = 28, col = 0

  withPhotos.forEach((item) => {
    const x = MARGIN + col * (PW + GAP)
    try {
      const fmt = item.photo.startsWith('data:image/png') ? 'PNG' : 'JPEG'
      doc.addImage(item.photo, fmt, x, y, PW, PH)
    } catch (_) {
      doc.setFillColor(30, 45, 70); doc.rect(x, y, PW, PH, 'F')
      doc.setTextColor(...GREY); doc.setFontSize(8)
      doc.text('[Photo unavailable]', x + PW/2, y + PH/2, { align:'center' })
    }
    // Caption
    doc.setFontSize(7); doc.setFont('helvetica','bold'); doc.setTextColor(...NAVY)
    doc.text(`Pin ${item.pin} — ${itemDescription(item).substring(0,44)}`, x, y + PH + 4)
    doc.setFont('helvetica','normal'); doc.setTextColor(...GREY)
    doc.text(item.location || 'Location not recorded', x, y + PH + 8)

    col++
    if (col >= 2) {
      col = 0; y += PH + 18
      if (y > 248) {
        doc.addPage()
        goldBar(doc, 0, 20); navyStripe(doc, 20)
        doc.setTextColor(...WHITE); doc.setFont('helvetica','bold'); doc.setFontSize(13)
        doc.text('SURVEY PHOTOGRAPHS (CONTINUED)', MARGIN, 13)
        y = 28
      }
    }
  })
}

// ── Declaration page ──────────────────────────────────────────────────────────
function declarationPage(doc, project) {
  doc.addPage()
  goldBar(doc, 0, 20)
  doc.setTextColor(...WHITE); doc.setFont('helvetica','bold'); doc.setFontSize(13)
  doc.text('DECLARATION & TERMS', MARGIN, 13)
  navyStripe(doc, 20)

  let y = 32
  doc.setTextColor(...NAVY); doc.setFont('helvetica','bold'); doc.setFontSize(9)
  doc.text('SURVEYOR DECLARATION', MARGIN, y); y += 7
  doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...GREY)
  const decl = [
    `This fire safety survey and schedule of works was prepared by ${project.surveyor || 'Golden Defence Ltd'}.`,
    'All observations and recommendations are based on conditions observed at the time of survey.',
    'Works are priced in accordance with the Golden Thread Master Schedule of Rates.',
    'Manufacturer guidance is based on current published product data sheets and ETA/BBA certificates.',
    'Manufacturer data must be verified against current technical documentation prior to ordering.',
    'All fire-stopping works must be installed by a competent person with appropriate third-party certification.',
    'All fire door works must be carried out by BM TRADA Q-Mark or FDIS-certificated installers.',
    'All works and products must be recorded in the building Golden Thread register per BSA 2022 §§76–83.',
  ]
  decl.forEach(line => { doc.text(line, MARGIN, y); y += 5.5 })

  y += 6; navyStripe(doc, y); y += 7
  doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...NAVY)
  doc.text('TERMS', MARGIN, y); y += 7
  doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(...GREY)
  const terms = [
    '• Prices are valid for 30 days from the date of this report unless stated otherwise.',
    '• All prices are exclusive of VAT, charged at the prevailing rate (currently 20%).',
    '• Prices exclude specialist access equipment, scaffolding, asbestos surveys/removal, and structural works.',
    '• Variations and additional items found during works will be priced against the Golden Thread Schedule of Rates.',
    '• Works programme and access arrangements to be agreed prior to commencement.',
    '• A copy of all product ETAs, BBA certificates and installer credentials to be provided at practical completion.',
  ]
  terms.forEach(line => { doc.text(line, MARGIN, y); y += 5.5 })

  // Sign-off block
  y += 12
  doc.setFillColor(...LGREY); doc.rect(MARGIN, y, CONTENT_W, 38, 'F')
  doc.setFillColor(...GOLD);  doc.rect(MARGIN, y, 3, 38, 'F')
  y += 9
  doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.setTextColor(...NAVY)
  doc.text('Prepared and authorised by:', MARGIN + 8, y); y += 7
  doc.setFont('helvetica','normal'); doc.setTextColor(...DGREY)
  doc.text(project.surveyor || '—', MARGIN + 8, y); y += 6
  doc.setTextColor(...GREY); doc.setFontSize(8)
  doc.text('Golden Defence Ltd | Fire Safety Services', MARGIN + 8, y); y += 10
  doc.setTextColor(...NAVY); doc.setFont('helvetica','normal'); doc.setFontSize(9)
  doc.text('Signature: ___________________________', MARGIN + 8, y)
  doc.text(`Date: ${fmtDate(project.date)}`, W - MARGIN - 52, y)
}

// ── Main export ───────────────────────────────────────────────────────────────
export function generatePDF(project) {
  const doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' })

  coverPage(doc, project)
  schedulePage(doc, project)
  photoPages(doc, project)
  declarationPage(doc, project)

  // Apply footers
  const total = doc.getNumberOfPages()
  for (let p = 1; p <= total; p++) footerLine(doc, p, total, project.reference)

  const safe = (project.reference || 'GD-Survey').replace(/[^a-zA-Z0-9\-_]/g, '-')
  doc.save(`${safe}-Golden-Defence-Survey.pdf`)
}
