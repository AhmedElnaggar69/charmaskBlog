import { useEffect, useState } from 'react'
import PostBody from './postbody.jsx'
import { parseBody } from '../postFormat.js'
import { getBlog } from '../api.js'
import { useParams, Link } from 'react-router-dom'
// plain <a href> so the browser reloads the home page and scrolls to the anchor
const NAV = [
]

function LegacyHeader() {
  return (
    <header className="legacy-header">
      <Link to="/" className="legacy-logo" aria-label="Legacy Project, home">legacy</Link>
      <nav className="legacy-nav">
        {NAV.map(n => (
          <a key={n.label} href={n.href}>{n.label}</a>
        ))}
      </nav>
    </header>
  )
}

export default function BlogPageC() {
  const { slug } = useParams()
  const [blog, setBlog] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ok | notfound | error

  useEffect(() => {
    window.scrollTo(0, 0)
    setStatus('loading')
    getBlog(slug)
      .then(b => { setBlog(b); setStatus('ok') })
      .catch(err => setStatus(err.status === 404 ? 'notfound' : 'error'))
  }, [slug])

  return (
    <div className="legacy">
      <LegacyHeader />

      <main className="legacy-main">
        <Link to="/#blogs" className="legacy-back">&larr; back to blogs</Link>
        {status === 'loading' && <p className="legacy-note">loading...</p>}
        {status === 'notfound' && <h1 className="legacy-h1">blog not found</h1>}
        {status === 'error' && <p className="legacy-note">could not load this blog</p>}

        {status === 'ok' && (
          <article>
            <h1 className="legacy-h1">{blog.title}</h1>
            <time className="legacy-date" dateTime={blog.created_at}>
              {new Date(blog.created_at).toLocaleDateString()}
            </time>
            <PostBody doc={parseBody(blog.body)} />

            <p className="legacy-end" aria-hidden="true">★ ★ ★</p>
          </article>
        )}
      </main>
    </div>
  )
}