import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBlogs } from '../api.js'

export default function BlogsC() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getBlogs()
      .then(setBlogs)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>loading blogs...</p>
  if (error) return <p>could not load blogs: {error}</p>
  if (blogs.length === 0) return <p>no blogs yet</p>

  return (
    <div>
      <h1>&gt;blogs</h1>
      <div className="blog-list">
        {blogs.map(b => (
          <Link key={b.Id} to={`/blog/${encodeURIComponent(b.slug)}`} className="blog-card">
            <h2>{b.title}</h2>
            <p>{b.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}