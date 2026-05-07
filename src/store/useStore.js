import { createContext, useContext, useState, useEffect, useCallback, createElement } from 'react'
import { calcItemPrice } from '../data/index.js'

const Ctx = createContext(null)

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2)

const todayStr = () => new Date().toISOString().split('T')[0]

function safeLoad(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback }
  catch { return fallback }
}

function safeSave(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) }
  catch { console.warn('localStorage quota exceeded — consider removing older projects') }
}

export function StoreProvider({ children }) {
  const [projects,  setProjects]  = useState(() => safeLoad('gd_projects_v3', []))
  const [view,      setView]      = useState('dashboard')
  const [currentId, setCurrentId] = useState(null)
  const [panel,     setPanel]     = useState(null)

  // Persist whenever projects change
  useEffect(() => { safeSave('gd_projects_v3', projects) }, [projects])

  const currentProject = projects.find(p => p.id === currentId) || null

  // ── Project CRUD ─────────────────────────────────────────────────────────────
  const createProject = useCallback((data) => {
    let newId
    setProjects(prev => {
      const seq = prev.length + 1
      const yr  = new Date().getFullYear()
      const ref = (data.reference || '').trim() || ('GD-' + yr + '-' + String(seq).padStart(3, '0'))
      newId = uid()
      const p = { ...data, id: newId, reference: ref, items: [], drawing: null, created: todayStr(), updated: todayStr() }
      return [...prev, p]
    })
    return newId
  }, [])

  const updateProject = useCallback((id, patch) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...patch, updated: todayStr() } : p))
  }, [])

  const deleteProject = useCallback((id) => {
    setProjects(prev => prev.filter(p => p.id !== id))
  }, [])

  // ── Item CRUD ─────────────────────────────────────────────────────────────────
  const addItem = useCallback((projectId, itemData) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p
      const maxPin = p.items.length > 0 ? Math.max(...p.items.map(i => i.pin)) : 0
      const item   = { ...itemData, id: uid(), pin: maxPin + 1, price: calcItemPrice(itemData) }
      return { ...p, items: [...p.items, item], updated: todayStr() }
    }))
  }, [])

  const updateItem = useCallback((projectId, itemId, patch) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p
      return {
        ...p,
        items: p.items.map(i => {
          if (i.id !== itemId) return i
          const merged = { ...i, ...patch }
          return { ...merged, price: calcItemPrice(merged) }
        }),
        updated: todayStr(),
      }
    }))
  }, [])

  const deleteItem = useCallback((projectId, itemId) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p
      const items = p.items.filter(i => i.id !== itemId).map((i, idx) => ({ ...i, pin: idx + 1 }))
      return { ...p, items, updated: todayStr() }
    }))
  }, [])

  // ── Navigation ────────────────────────────────────────────────────────────────
  const openProject  = useCallback((id) => { setCurrentId(id); setView('survey'); setPanel(null) }, [])
  const goHome       = useCallback(() => { setView('dashboard'); setCurrentId(null); setPanel(null) }, [])
  const goCreate     = useCallback(() => setView('create'), [])
  const goTools      = useCallback(() => setView('tools'), [])

  // ── Panel ─────────────────────────────────────────────────────────────────────
  const openNewPanel  = useCallback((pinXY)  => setPanel({ mode: 'new',  pinXY, itemId: null }), [])
  const openEditPanel = useCallback((itemId) => setPanel({ mode: 'edit', pinXY: null, itemId }), [])
  const closePanel    = useCallback(() => setPanel(null), [])

  const value = {
    projects, currentProject, view, panel,
    createProject, updateProject, deleteProject,
    addItem, updateItem, deleteItem,
    openProject, goHome, goCreate, goTools,
    openNewPanel, openEditPanel, closePanel,
  }

  // No JSX — createElement keeps this file as .js (Vite won't parse JSX in .js)
  return createElement(Ctx.Provider, { value: value }, children)
}

export const useStore = () => useContext(Ctx)
