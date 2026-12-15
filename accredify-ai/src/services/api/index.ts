import { getState as g, setState } from '../mock/store'
import { API_BASE_URL } from '../../config'
import type { Doc, User, Log, ReportSummary, DuplicateCheckResponse } from '../../types'

function getToken(): string | null {
  return sessionStorage.getItem('accredify_token')
}

function authHeader(): HeadersInit {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export const ownerName = (id: string) => g().users.find(x => x.id === id)?.name || id
export const me = () => g().users.find(x => x.id === g().sessionId) || null
export const STEPS = [
  'Document uploaded',
  'OCR text extraction',
  'AI classification',
  'AI analysis',
  'Completeness check',
  'Ready for verification'
]

// 1. POST /auth/login
export async function login(email: string, password: string): Promise<User> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password })
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.detail || data.message || 'Invalid email or password.')
  }

  const { token, user } = data
  sessionStorage.setItem('accredify_token', token)
  sessionStorage.setItem('demo_session', user.id)

  const existingUsers = g().users.filter(u => u.id !== user.id)
  setState({
    sessionId: user.id,
    users: [user, ...existingUsers]
  }, `${user.name} logged in`)

  // Sync real database records immediately into store
  await syncDocuments()
  if (user.role === 'ADMIN') {
    await syncUsers()
    await syncLogs()
  }

  return user
}

// 2. Logout
export const logout = () => {
  sessionStorage.removeItem('accredify_token')
  sessionStorage.removeItem('demo_session')
  setState({ sessionId: null })
}

// Sync helpers that update the store
export async function syncUsers(): Promise<void> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users`, {
      headers: { ...authHeader() }
    })
    if (res.ok) {
      const users: User[] = await res.json()
      const nonStaff = g().users.filter(x => x.role !== 'STAFF')
      setState({ users: [...nonStaff, ...users] })
    }
  } catch {}
}

export async function syncDocuments(): Promise<void> {
  try {
    const res = await fetch(`${API_BASE_URL}/documents`, {
      headers: { ...authHeader() }
    })
    if (res.ok) {
      const docs: Doc[] = await res.json()
      setState({ docs })
    }
  } catch {}
}

export async function syncLogs(): Promise<void> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/logs`, {
      headers: { ...authHeader() }
    })
    if (res.ok) {
      const logs: Log[] = await res.json()
      setState({ logs })
    }
  } catch {}
}

// 3. GET /admin/users (Synchronous accessor for render, backed by reactive store)
export const listUsers = (): User[] => {
  // Trigger background sync if token present
  if (getToken()) syncUsers().catch(() => {})
  return g().users.filter(x => x.role === 'STAFF')
}

// 4. POST /admin/users
export async function createUser(v: { name: string; email: string; dept: string }): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/admin/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ name: v.name, email: v.email, dept: v.dept })
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.detail || 'Failed to create staff account.')
  }
  const newUser: User = data
  setState({
    users: [...g().users.filter(u => u.id !== newUser.id), newUser]
  }, `Admin created staff account ${v.email}`)
  await syncUsers()
}

// 5. PATCH /admin/users/{id}
export async function updateUser(id: string, p: Partial<User>, log?: string): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(p)
    })
  } catch {}
  setState({
    users: g().users.map(x => x.id === id ? { ...x, ...p } : x)
  }, log)
}

// 6. GET /documents (Synchronous accessor for render, backed by reactive store)
export const listDocuments = (): Doc[] => {
  if (getToken()) syncDocuments().catch(() => {})
  const m = me()
  return g().docs.filter(d => m?.role === 'ADMIN' || d.uploadedBy === m?.id)
}

// 7. GET /documents/{id} (Synchronous store accessor)
export const getDocument = (id: string): Doc => {
  const d = g().docs.find(x => x.id === id)
  const m = me()
  if (!d || !m) throw new Error('Not found')
  if (m.role === 'STAFF' && d.uploadedBy !== m.id) throw new Error('Forbidden')
  return d
}

// 7a. GET /documents/{id} (Asynchronous network fetch from MySQL backend)
export async function fetchDocumentById(id: string): Promise<Doc> {
  const res = await fetch(`${API_BASE_URL}/documents/${id}`, {
    headers: { ...authHeader() }
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.detail || `Document not found (${res.status})`)
  }
  const doc: Doc = await res.json()
  const currentDocs = g().docs
  const exists = currentDocs.some(d => d.id === doc.id)
  if (exists) {
    setState({ docs: currentDocs.map(d => d.id === doc.id ? doc : d) })
  } else {
    setState({ docs: [doc, ...currentDocs] })
  }
  return doc
}

// 7b. POST /documents/check-duplicate
export async function checkDuplicateDocument(file: File): Promise<DuplicateCheckResponse> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await fetch(`${API_BASE_URL}/documents/check-duplicate`, {
    method: 'POST',
    headers: { ...authHeader() },
    body: formData
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.detail || 'Failed to check duplicate status')
  }
  return data
}

// 8. POST /documents/upload
export async function uploadDocument(file: File, onStep: (i: number) => void): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)

  onStep(0)
  const timer1 = setTimeout(() => onStep(1), 300)
  const timer2 = setTimeout(() => onStep(2), 700)
  const timer3 = setTimeout(() => onStep(3), 1100)
  const timer4 = setTimeout(() => onStep(4), 1500)

  try {
    const res = await fetch(`${API_BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: { ...authHeader() },
      body: formData
    })

    clearTimeout(timer1)
    clearTimeout(timer2)
    clearTimeout(timer3)
    clearTimeout(timer4)

    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.detail || 'Upload failed')
    }

    onStep(5)
    onStep(STEPS.length)

    // Sync all documents from MySQL
    await syncDocuments()

    return data.id
  } catch (err) {
    clearTimeout(timer1)
    clearTimeout(timer2)
    clearTimeout(timer3)
    clearTimeout(timer4)
    throw err
  }
}

// 9. PATCH /documents/{id}/verification
export async function saveVerification(id: string, p: Partial<Doc>): Promise<void> {
  try {
    const res = await fetch(`${API_BASE_URL}/documents/${id}/verification`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({
        fields: p.fields,
        checklist: p.checklist,
        category: p.category
      })
    })
    if (res.ok) {
      const updated: Doc = await res.json()
      setState({
        docs: g().docs.map(d => d.id === id ? updated : d)
      }, `${me()?.name || 'Staff'} saved corrections on ${updated.fields.title}`)
      return
    }
  } catch {}

  setState({
    docs: g().docs.map(d => d.id === id ? { ...d, ...p } : d)
  })
}

// 10. POST /documents/{id}/submit
export async function submitDocument(id: string): Promise<void> {
  try {
    const res = await fetch(`${API_BASE_URL}/documents/${id}/submit`, {
      method: 'POST',
      headers: { ...authHeader() }
    })
    if (res.ok) {
      const updated: Doc = await res.json()
      setState({
        docs: g().docs.map(d => d.id === id ? updated : d)
      }, `${me()?.name || 'Staff'} submitted "${updated.fields.title}" for review`)
      return
    }
  } catch {}

  setState({
    docs: g().docs.map(d => d.id === id ? { ...d, status: 'Pending Admin Review', returnReason: undefined } : d)
  })
}

// 11. POST /admin/documents/{id}/review
export async function reviewDocument(id: string, approve: boolean, reason?: string): Promise<void> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/documents/${id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify({ approve, reason })
    })
    if (res.ok) {
      const updated: Doc = await res.json()
      setState({
        docs: g().docs.map(d => d.id === id ? updated : d)
      }, `Admin ${approve ? 'approved' : 'returned'} "${updated.fields.title}"`)
      return
    }
  } catch {}

  setState({
    docs: g().docs.map(d => d.id === id ? {
      ...d,
      status: approve ? 'Verified' : 'Returned for Correction',
      returnReason: approve ? undefined : reason
    } : d)
  })
}

// 12. GET /documents/{id}/file (Preview original file)
export async function openDocumentFile(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/documents/${id}/file`, {
    headers: { ...authHeader() }
  })
  if (!res.ok) {
    throw new Error('Unable to preview document file.')
  }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank')
}

// 12b. POST /documents/{id}/replace (Correction and Re-upload Workflow)
export async function replaceDocumentFile(id: string, file: File): Promise<Doc> {
  const formData = new FormData()
  formData.append('file', file)
  const res = await fetch(`${API_BASE_URL}/documents/${id}/replace`, {
    method: 'POST',
    headers: { ...authHeader() },
    body: formData
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || 'Failed to replace and re-process document.')
  }
  const updated: Doc = await res.json()
  setState({
    docs: g().docs.map(d => d.id === id ? updated : d)
  }, `${me()?.name || 'Staff'} uploaded revised document ${file.name}`)
  return updated
}

// 13. GET /admin/reports/summary (Feature 2)
export async function getAccreditationSummary(filters?: { dept?: string; category?: string; from_date?: string; to_date?: string }): Promise<ReportSummary> {
  const params = new URLSearchParams()
  if (filters?.dept) params.append('dept', filters.dept)
  if (filters?.category) params.append('category', filters.category)
  if (filters?.from_date) params.append('from_date', filters.from_date)
  if (filters?.to_date) params.append('to_date', filters.to_date)

  const res = await fetch(`${API_BASE_URL}/admin/reports/summary?${params.toString()}`, {
    headers: { ...authHeader() }
  })
  if (!res.ok) {
    throw new Error('Failed to load accreditation report summary')
  }
  return await res.json()
}

// 14. Download Overall Accreditation Report (PDF or Excel)
export async function exportAccreditationReport(
  format: 'pdf' | 'excel',
  filters?: { dept?: string; category?: string; from_date?: string; to_date?: string }
): Promise<void> {
  const params = new URLSearchParams()
  if (filters?.dept) params.append('dept', filters.dept)
  if (filters?.category) params.append('category', filters.category)
  if (filters?.from_date) params.append('from_date', filters.from_date)
  if (filters?.to_date) params.append('to_date', filters.to_date)

  const res = await fetch(`${API_BASE_URL}/admin/reports/export/${format}?${params.toString()}`, {
    headers: { ...authHeader() }
  })
  if (!res.ok) {
    throw new Error(`Failed to download ${format.toUpperCase()} report.`)
  }

  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `VVCE_Accreditation_Report_${Date.now()}.${format === 'excel' ? 'xlsx' : 'pdf'}`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export const completeness = (d: Doc) =>
  Math.round(d.checklist.filter(c => c.state === 'Present' || c.verified).length / d.checklist.length * 100)
