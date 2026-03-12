const BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3000/api'

let token: string | null = null

export function setToken(t: string) {
  token = t
  try {
    localStorage.setItem('greennote_token', t)
  } catch { }
}

export function getToken() {
  if (token) return token
  try {
    token = localStorage.getItem('greennote_token')
  } catch { }
  return token
}

async function request(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  const t = getToken()
  if (t) headers.Authorization = `Bearer ${t}`
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  const ct = res.headers.get('content-type') || ''
  const data = ct.includes('application/json') ? await res.json() : await res.text()
  if (!res.ok) throw new Error(typeof data === 'string' ? data : data?.message || 'Request failed')
  return data
}

export const api = {
  async register(email: string, password: string, name?: string) {
    return request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, name }) })
  },
  async login(email: string, password: string) {
    const r = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    if (r?.token) setToken(r.token)
    return r
  },
  async me() {
    return request('/profile')
  },
  async stats() {
    return request('/profile/stats')
  },
  async updateProfileName(name: string) {
    return request('/profile/name', { method: 'PUT', body: JSON.stringify({ name }) })
  },
  async createCheckin(type: string, mode: 'photo' | 'text', description?: string, imageKey?: string) {
    return request('/checkins', { method: 'POST', body: JSON.stringify({ type, mode, description, imageKey }) })
  },
  async signUpload(filename: string, contentType: string) {
    return request('/uploads/sign', { method: 'POST', body: JSON.stringify({ filename, contentType }) })
  },
  async getRecords(mode?: 'photo' | 'text') {
    const qs = mode ? `?mode=${encodeURIComponent(mode)}` : ''
    return request(`/records${qs}`)
  },
  async getAchievements() {
    return request('/achievements')
  },
  async getRanking(period: 'week' | 'month' | 'total' = 'total') {
    const qs = `?period=${encodeURIComponent(period)}`
    return request(`/ranking${qs}`)
  },
  async getUploadUrl(key: string) {
    const qs = `?key=${encodeURIComponent(key)}`
    return request(`/uploads/url${qs}`)
  },
  async updateRecord(id: string, data: { description?: string; imageKey?: string }) {
    return request(`/records/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) })
  },
  async deleteRecord(id: string) {
    return request(`/records/${encodeURIComponent(id)}`, { method: 'DELETE' })
  },
  async adminMe() {
    return request('/admin/me')
  },
  async adminListUsers(q?: string) {
    const qs = q ? `?q=${encodeURIComponent(q)}` : ''
    return request(`/admin/users${qs}`)
  },
  async adminGetUserRecords(userId: string) {
    return request(`/admin/users/${encodeURIComponent(userId)}/records`)
  },
  async adminUpdateUserName(userId: string, name: string) {
    return request(`/admin/users/${encodeURIComponent(userId)}/name`, { method: 'PUT', body: JSON.stringify({ name }) })
  },
  async adminDeleteUser(userId: string) {
    return request(`/admin/users/${encodeURIComponent(userId)}`, { method: 'DELETE' })
  },
  async adminUpdateRecord(id: string, data: { description?: string; imageKey?: string }) {
    return request(`/admin/records/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) })
  },
  async adminDeleteRecord(id: string) {
    return request(`/admin/records/${encodeURIComponent(id)}`, { method: 'DELETE' })
  },
}
