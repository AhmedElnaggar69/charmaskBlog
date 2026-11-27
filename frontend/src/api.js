const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export const getToken = () => localStorage.getItem('token')
export const logout = () => localStorage.removeItem('token')
export const getBlog = (slug) => request(`/getBlog/${encodeURIComponent(slug)}`)
async function request(path, { method = 'GET', body, form, auth = false } = {}) {
  const headers = {}
  let payload

  if (form) {
    // URLSearchParams -> "username=admin&password=hunter2"
    // the browser sets the form-encoded Content-Type automatically
    payload = new URLSearchParams(form)
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`

  const res = await fetch(`${API}${path}`, { method, headers, body: payload })

  if (res.status === 401 && auth) logout() // expired or bad token
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const msg = typeof err.detail === 'string' ? err.detail : JSON.stringify(err.detail)
    const e = new Error(msg || res.statusText)
    e.status = res.status
    throw e
  }
  return res.status === 204 ? null : res.json()
}

export async function login(username, password) {
  const data = await request('/login', { method: 'POST', form: { username, password } })
  localStorage.setItem('token', data.access_token)
}

export async function getBlogs() {
  try {
    return await request('/getAllBlogs')
  } catch (e) {
    if (e.status === 404) return [] // your backend returns 404 when the table is empty
    throw e
  }
}

export const createBlog = (blog) => request('/createBlog', { method: 'POST', body: blog, auth: true })
export const editBlog   = (id, blog) => request(`/editBlog/${id}`, { method: 'PUT', body: blog, auth: true })
export const deleteBlog = (id) => request(`/deleteBlog/${id}`, { method: 'DELETE', auth: true })