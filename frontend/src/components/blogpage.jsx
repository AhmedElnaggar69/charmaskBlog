import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { getBlog } from '../api.js'

export default function BlogPageC() {
  const { slug } = useParams() // "/blog/my-first-post" -> "my-first-post"
  const [blog, setBlog] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ok | notfound | error

  useEffect(() => {
    window.scrollTo(0, 0) // you arrive from far down the home page
    setStatus('loading')
    getBlog(slug)
      .then(b => { setBlog(b); setStatus('ok') })
      .catch(err => setStatus(err.status === 404 ? 'notfound' : 'error'))
  }, [slug])

  return (
    <div className="blog-page">
      <a href="/#blogs">&lt; back to blogs</a>

      {status === 'loading' && <p>loading...</p>}
      {status === 'notfound' && <h1>blog not found</h1>}
      {status === 'error' && <p>could not load this blog</p>}

      {status === 'ok' && (
        <>
          <h1>{blog.title}</h1>
          <small>{new Date(blog.created_at).toLocaleDateString()}</small>
          <div className="blog-body">
            <ReactMarkdown>{blog.body}</ReactMarkdown>
          </div>
        </>
      )}
    </div>
  )
}