import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../api.js'
import {
  emptyDoc, emptySection, parseBody, serializeBody, HEADING_STYLES, BLOCK_STYLES,
} from '../postFormat.js'
import StyledTextarea from './styledtextarea.jsx'
import PostBody from './postbody.jsx'

// use the admin route / image upload if you added them earlier, otherwise fall back
const loadPosts = api.getAdminBlogs ?? api.getBlogs
const uploadImage = api.uploadFile ? async (f) => (await api.uploadFile(f)).url : undefined

const EMPTY = { title: '', slug: '', summary: '', published: false }

const slugify = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

export default function AdminC() {
  const navigate = useNavigate()
  const [blogs, setBlogs] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [doc, setDoc] = useState(emptyDoc())      // { sections: [...], final }
  const [editingId, setEditingId] = useState(null)
  const [slugTouched, setSlugTouched] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [error, setError] = useState('')

  function handleError(err) {
    if (err.status === 401) { navigate('/login'); return }
    setError(err.message)
  }

  async function load() {
    try { setBlogs(await loadPosts()) } catch (err) { handleError(err) }
  }
  useEffect(() => { load() }, [])

  function resetForm() {
    setForm(EMPTY)
    setDoc(emptyDoc())
    setEditingId(null)
    setSlugTouched(false)
    setShowPreview(false)
  }

  function onTitleChange(title) {
    setForm(f => ({ ...f, title, slug: slugTouched || editingId !== null ? f.slug : slugify(title) }))
  }

  // ---- section helpers ----
  const updateSection = (i, patch) =>
    setDoc(d => ({ ...d, sections: d.sections.map((s, j) => (j === i ? { ...s, ...patch } : s)) }))
  const addSection = () =>
    setDoc(d => ({ ...d, sections: [...d.sections, emptySection()] }))
  const removeSection = (i) => {
    const s = doc.sections[i]
    if ((s.heading || s.content) && !window.confirm('Remove this section?')) return
    setDoc(d => ({ ...d, sections: d.sections.filter((_, j) => j !== i) }))
  }
  const moveSection = (i, dir) =>
    setDoc(d => {
      const j = i + dir
      if (j < 0 || j >= d.sections.length) return d
      const next = [...d.sections]
      ;[next[i], next[j]] = [next[j], next[i]]
      return { ...d, sections: next }
    })

  // ---- save ----
  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const payload = { ...form, body: serializeBody(doc) }
    try {
      if (editingId === null) await api.createBlog(payload)
      else await api.editBlog(editingId, payload)
      resetForm()
      await load()
    } catch (err) { handleError(err) }
  }

  function startEdit(b) {
    setForm({ title: b.title, slug: b.slug, summary: b.summary, published: b.published })
    setDoc(parseBody(b.body))       // old markdown posts load as one section
    setEditingId(b.Id)
    setSlugTouched(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function togglePublished(b) {
    try {
      await api.editBlog(b.Id, {
        title: b.title, slug: b.slug, summary: b.summary, body: b.body,
        published: !b.published,
      })
      await load()
    } catch (err) { handleError(err) }
  }

  async function handleDelete(b) {
    if (!window.confirm(`Delete "${b.title}"?`)) return
    try {
      await api.deleteBlog(b.Id)
      if (editingId === b.Id) resetForm()
      await load()
    } catch (err) { handleError(err) }
  }

  function handleLogout() { api.logout(); navigate('/login') }

  return (
    <div className="admin">
      <h1>admin</h1>
      <button onClick={handleLogout}>logout</button>

      <h2>{editingId === null ? 'new blog' : `editing #${editingId}`}</h2>
      <form onSubmit={handleSubmit}>
        <input value={form.title} onChange={e => onTitleChange(e.target.value)} placeholder="page heading (title)" required />
        <input value={form.slug} onChange={e => { setSlugTouched(true); setForm(f => ({ ...f, slug: e.target.value })) }} placeholder="slug" required />
        <input value={form.summary} onChange={e => setForm(f => ({ ...f, summary: e.target.value }))} placeholder="summary (shown on the card)" required />

        <h3>sections</h3>
        {doc.sections.map((s, i) => (
          <fieldset key={i} className="sec-edit">
            <legend>section {i + 1}</legend>

            <input
              value={s.heading}
              onChange={e => updateSection(i, { heading: e.target.value })}
              placeholder="section heading (optional)"
            />
            <div className="sec-row">
              <label>heading style{' '}
                <select value={s.headingStyle} onChange={e => updateSection(i, { headingStyle: e.target.value })}>
                  {HEADING_STYLES.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </label>
              <label>block style{' '}
                <select value={s.blockStyle} onChange={e => updateSection(i, { blockStyle: e.target.value })}>
                  {BLOCK_STYLES.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </label>
            </div>

            <StyledTextarea
              value={s.content}
              onChange={v => updateSection(i, { content: v })}
              placeholder="content (markdown works: lists, **bold**, code, images)"
              rows={8}
              uploadImage={uploadImage}
            />

            <div className="sec-row">
              <button type="button" onClick={() => moveSection(i, -1)} disabled={i === 0}>move up</button>
              <button type="button" onClick={() => moveSection(i, 1)} disabled={i === doc.sections.length - 1}>move down</button>
              <button type="button" onClick={() => removeSection(i)}>remove</button>
            </div>
          </fieldset>
        ))}
        <button type="button" onClick={addSection}>+ add section</button>

        <h3>final message (optional)</h3>
        <StyledTextarea
          value={doc.final}
          onChange={v => setDoc(d => ({ ...d, final: v }))}
          placeholder="closing words"
          rows={3}
        />

        <label>
          <input type="checkbox" checked={form.published} onChange={e => setForm(f => ({ ...f, published: e.target.checked }))} />
          published
        </label>

        <div className="sec-row">
          <button>{editingId === null ? 'create' : 'save changes'}</button>
          {editingId !== null && <button type="button" onClick={resetForm}>cancel</button>}
          <button type="button" onClick={() => setShowPreview(p => !p)}>
            {showPreview ? 'hide preview' : 'preview'}
          </button>
        </div>
      </form>
      {error && <p>{error}</p>}

      {showPreview && (
        <div className="legacy legacy-preview">
          <h1 className="legacy-h1">{form.title || 'untitled'}</h1>
          <PostBody doc={doc} />
        </div>
      )}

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