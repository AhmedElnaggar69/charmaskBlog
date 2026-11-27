import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getBlogs, createBlog, editBlog, deleteBlog, logout } from '../api.js'

const EMPTY = { title: '', slug: '', summary: '', body: '', published: false }

// "My First Post!" -> "my-first-post"
const slugify = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export default function AdminC() {
  const navigate = useNavigate()
  const [blogs, setBlogs] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null) // null = creating, number = editing that Id
  const [slugTouched, setSlugTouched] = useState(false)
  const [error, setError] = useState('')

  function handleError(err) {
    if (err.status === 401) {
      navigate('/login') // token expired or invalid (api.js already cleared it)
      return
    }
    setError(err.message)
  }

  async function load() {
    try {
      setBlogs(await getBlogs())
    } catch (err) {
      handleError(err)
    }
  }

  useEffect(() => { load() }, [])

  function resetForm() {
    setForm(EMPTY)
    setEditingId(null)
    setSlugTouched(false)
  }

  function onTitleChange(title) {
    // auto-fill the slug while creating, until you edit the slug by hand
    setForm(f => ({ ...f, title, slug: slugTouched || editingId !== null ? f.slug : slugify(title) }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      if (editingId === null) await createBlog(form)
      else await editBlog(editingId, form)
      resetForm()
      await load()
    } catch (err) {
      handleError(err)
    }
  }

  function startEdit(b) {
    setForm({ title: b.title, slug: b.slug, summary: b.summary, body: b.body, published: b.published })
    setEditingId(b.Id) // capital I, your column name
    setSlugTouched(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function togglePublished(b) {
    try {
      // send every field, because your editBlog route overwrites all of them
      await editBlog(b.Id, {
        title: b.title, slug: b.slug, summary: b.summary, body: b.body,
        published: !b.published,
      })
      await load()
    } catch (err) {
      handleError(err)
    }
  }

  async function handleDelete(b) {
    if (!window.confirm(`Delete "${b.title}"?`)) return
    try {
      await deleteBlog(b.Id)
      if (editingId === b.Id) resetForm()
      await load()
    } catch (err) {
      handleError(err)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div>
      <h1>admin</h1>
      <button onClick={handleLogout}>logout</button>

      <h2>{editingId === null ? 'new blog' : `editing #${editingId}`}</h2>
      <form onSubmit={handleSubmit}>
        <input
          value={form.title}
          onChange={e => onTitleChange(e.target.value)}
          placeholder="title"
          required
        />
        <input
          value={form.slug}
          onChange={e => { setSlugTouched(true); setForm(f => ({ ...f, slug: e.target.value })) }}
          placeholder="slug"
          required
        />
        <input
          value={form.summary}
          onChange={e => setForm(f => ({ ...f, summary: e.target.value }))}
          placeholder="summary"
          required
        />
        <textarea
          value={form.body}
          onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
          placeholder="body"
          rows={12}
          required
        />
        <label>
          <input
            type="checkbox"
            checked={form.published}
            onChange={e => setForm(f => ({ ...f, published: e.target.checked }))}
          />
          published
        </label>
        <button>{editingId === null ? 'create' : 'save changes'}</button>
        {editingId !== null && <button type="button" onClick={resetForm}>cancel</button>}
      </form>
      {error && <p>{error}</p>}

      <h2>all blogs ({blogs.length})</h2>
      {blogs.map(b => (
        <div key={b.Id}>
          <strong>{b.title}</strong> <code>/{b.slug}</code> [{b.published ? 'published' : 'draft'}]
          <button onClick={() => startEdit(b)}>edit</button>
          <button onClick={() => togglePublished(b)}>{b.published ? 'unpublish' : 'publish'}</button>
          <button onClick={() => handleDelete(b)}>delete</button>
        </div>
      ))}
    </div>
  )
}