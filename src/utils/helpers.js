export const VAT_RATE = 0.20

export const fmtGBP = (n) =>
  '£' + Number(n || 0).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const fmtDate = (d) => {
  if (!d) return '—'
  try { return new Date(d).toLocaleDateString('en-GB', { day:'2-digit', month:'long', year:'numeric' }) }
  catch { return d }
}

export const todayISO = () => new Date().toISOString().split('T')[0]

export const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload  = () => resolve(r.result)
    r.onerror = reject
    r.readAsDataURL(file)
  })

export const projectTotal = (project) =>
  (project?.items || []).reduce((s, i) => s + (i.price || 0), 0)
