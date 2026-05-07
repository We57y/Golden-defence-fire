import * as XLSX from 'xlsx'
import { fmtDate, VAT_RATE } from './helpers.js'
import { itemDescription, itemFSCode, itemMfrDetail, itemStandard, calcItemPrice, ART_DATA, DOORSET_DATA, CABLE_TYPES } from '../data/index.js'

function numCell(v) { return { v: Number(v) || 0, t:'n', z:'£#,##0.00' } }
function hdrCell(v) { return { v, t:'s' } }
function boldVal(v)  { return { v, t:'s' } }

function makeScheduleWS(project) {
  const items = project.items || []
  const sub   = items.reduce((s, i) => s + (i.price || 0), 0)
  const vat   = sub * VAT_RATE
  const tot   = sub + vat

  const rows = []

  // Project header block
  rows.push(['GOLDEN DEFENCE LTD — FIRE SAFETY SURVEY & SCHEDULE OF WORKS'])
  rows.push([])
  rows.push(['Project Name:',   project.name      || '—', '', 'Survey Reference:', project.reference || '—'])
  rows.push(['Client:',         project.client    || '—', '', 'Survey Date:',      fmtDate(project.date)])
  rows.push(['Property Address:',project.address  || '—', '', 'Surveyor:',         project.surveyor  || '—'])
  rows.push([])

  // Column headings
  rows.push([
    'Pin No.', 'Location', 'Item Type', 'Full Description',
    'FS Code', 'Manufacturer', 'Product Reference', 'Certification / Standard',
    'Qty', 'Unit', 'Unit Rate (£)', 'Line Total (£)',
  ])

  // Data rows
  items.forEach(item => {
    const mfr      = itemMfrDetail(item)
    const unitPrice = calcItemPrice({ ...item, quantity: 1 })
    let unit = 'each'
    if (item.type === 'art') {
      const a = ART_DATA.find(x => x.n === item.artData?.artNumber)
      unit = a?.unit || 'each'
    } else if (item.type === 'door') {
      unit = 'per doorset'
    } else if (item.type === 'cable') {
      const ct = CABLE_TYPES.find(c => c.id === item.cableData?.cableTypeId)
      unit = ct?.unit || 'per penetration'
    } else if (item.type === 'pipe') {
      unit = 'per penetration'
    }

    rows.push([
      item.pin,
      item.location     || '—',
      { pipe:'Pipe Penetration', cable:'Cable Penetration', art:'ART Repair', door:'Doorset' }[item.type] || '—',
      itemDescription(item),
      itemFSCode(item),
      mfr?.product      ? item.mfrPreference?.charAt(0).toUpperCase() + item.mfrPreference?.slice(1) : '—',
      mfr?.product      || '—',
      itemStandard(item) || '—',
      item.quantity     || 1,
      unit,
      unitPrice,
      item.price        || 0,
    ])
  })

  // Spacing + totals
  rows.push([])
  rows.push(['', '', '', '', '', '', '', '', '', '', 'Subtotal (Ex. VAT)', sub])
  rows.push(['', '', '', '', '', '', '', '', '', '', 'VAT @ 20%',          vat])
  rows.push(['', '', '', '', '', '', '', '', '', '', 'TOTAL (Inc. VAT)',   tot])

  const ws = XLSX.utils.aoa_to_sheet(rows)

  // Column widths
  ws['!cols'] = [
    {wch:8},{wch:22},{wch:18},{wch:50},{wch:12},
    {wch:12},{wch:34},{wch:26},{wch:7},{wch:16},{wch:14},{wch:14},
  ]

  // Merge title row across all 12 columns
  ws['!merges'] = [
    {s:{r:0,c:0}, e:{r:0,c:11}},
    {s:{r:2,c:1}, e:{r:2,c:2}},
    {s:{r:3,c:1}, e:{r:3,c:2}},
    {s:{r:4,c:1}, e:{r:4,c:2}},
  ]

  // Format currency cells
  const firstDataRow = 7 // 0-indexed
  for (let r = firstDataRow; r < firstDataRow + items.length; r++) {
    const unitCell  = XLSX.utils.encode_cell({r, c:10})
    const totalCell = XLSX.utils.encode_cell({r, c:11})
    if (ws[unitCell])  ws[unitCell].z  = '£#,##0.00'
    if (ws[totalCell]) ws[totalCell].z = '£#,##0.00'
  }

  // Format totals rows
  const tStart = firstDataRow + items.length + 2
  for (let i = 0; i < 3; i++) {
    const cell = XLSX.utils.encode_cell({r: tStart + i, c: 11})
    if (ws[cell]) ws[cell].z = '£#,##0.00'
  }

  return ws
}

function makeSummaryWS(project) {
  const items  = project.items || []
  const sub    = items.reduce((s, i) => s + (i.price || 0), 0)
  const byType = { pipe:0, cable:0, art:0, door:0 }
  items.forEach(i => { if (byType[i.type] !== undefined) byType[i.type] += i.price || 0 })

  const rows = [
    ['GOLDEN DEFENCE LTD — SURVEY COST SUMMARY'],
    [],
    ['Project',    project.name      || '—'],
    ['Reference',  project.reference || '—'],
    ['Client',     project.client    || '—'],
    ['Date',       fmtDate(project.date)],
    ['Surveyor',   project.surveyor  || '—'],
    [],
    ['BREAKDOWN BY TRADE', '', 'Amount (£)'],
    ['Pipe Penetration Sealing',  '', byType.pipe],
    ['Cable Penetration Sealing', '', byType.cable],
    ['ART Fire Door Repairs',     '', byType.art],
    ['Doorset Replacement',       '', byType.door],
    [],
    ['FINANCIAL SUMMARY', '', ''],
    ['Subtotal (Ex. VAT)', '', sub],
    ['VAT @ 20%',          '', sub * VAT_RATE],
    ['TOTAL (Inc. VAT)',   '', sub * (1 + VAT_RATE)],
    [],
    [`Total items surveyed: ${items.length}`],
    [],
    ['This quote is valid for 30 days from the survey date.'],
    ['All prices exclude VAT unless stated. VAT charged at prevailing rate.'],
  ]

  const ws = XLSX.utils.aoa_to_sheet(rows)
  ws['!cols'] = [{wch:28},{wch:5},{wch:18}]
  ws['!merges'] = [{s:{r:0,c:0}, e:{r:0,c:2}}]

  // Format currency cells
  const currencyRows = [9,10,11,12,15,16,17]
  currencyRows.forEach(r => {
    const cell = XLSX.utils.encode_cell({r, c:2})
    if (ws[cell]) ws[cell].z = '£#,##0.00'
  })

  return ws
}

function makeNotesWS(project) {
  const items = project.items || []
  const rows  = [
    ['GOLDEN DEFENCE — SURVEY ITEM NOTES & OBSERVATIONS'],
    [],
    ['Pin No.', 'Type', 'Location', 'Description', 'Surveyor Notes'],
  ]
  items.forEach(item => {
    rows.push([
      item.pin,
      { pipe:'Pipe', cable:'Cable', art:'ART', door:'Door' }[item.type] || '—',
      item.location    || '—',
      itemDescription(item),
      item.notes       || '—',
    ])
  })
  const ws = XLSX.utils.aoa_to_sheet(rows)
  ws['!cols'] = [{wch:8},{wch:10},{wch:24},{wch:52},{wch:52}]
  ws['!merges'] = [{s:{r:0,c:0}, e:{r:0,c:4}}]
  return ws
}

// ── Main export ───────────────────────────────────────────────────────────────
export function generateExcel(project) {
  const wb = XLSX.utils.book_new()
  wb.Props = {
    Title:       `${project.reference || 'GD'} Fire Safety Survey`,
    Author:       project.surveyor || 'Golden Defence Ltd',
    Company:     'Golden Defence Ltd',
    CreatedDate:  new Date(),
  }

  XLSX.utils.book_append_sheet(wb, makeSummaryWS(project),  'Cost Summary')
  XLSX.utils.book_append_sheet(wb, makeScheduleWS(project), 'Survey Schedule')
  XLSX.utils.book_append_sheet(wb, makeNotesWS(project),    'Survey Notes')

  const safe = (project.reference || 'GD-Survey').replace(/[^a-zA-Z0-9\-_]/g, '-')
  XLSX.writeFile(wb, `${safe}-Golden-Defence-Survey.xlsx`)
}
