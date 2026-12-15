import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import NavC from './components/nav.jsx'
import MainC from './components/main.jsx'
import LearningC from './components/learning.jsx'
import EducationC from './components/education.jsx'
import SkillsC from './components/skills.jsx'
import ProjectsC from './components/projects.jsx'
import AboutC from './components/about.jsx'
import LoginC from './components/login.jsx'
import AdminC from './components/admin.jsx'
import BlogsC from './components/blogs.jsx'
import { getToken } from './api.js'
import BlogPageC from './components/blogpage.jsx'
function Home() {
    const { hash } = useLocation() // "/#blogs" -> "#blogs"

    useEffect(() => {
    if (!hash) return
    const t = setTimeout(() => {
      // no `behavior` given -> follows your CSS: smooth, or instant for reduced-motion users
      document.getElementById(hash.slice(1))?.scrollIntoView()
    }, 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      <NavC />
      <MainC />

      <div id="learning" className="anchor"><LearningC /></div>
      <div id="education" className="anchor"><EducationC /></div>
      <div id="skills" className="anchor"><SkillsC /></div>
      <div id="projects" className="anchor"><ProjectsC /></div>
      <div id="blogs" className="anchor">
        <BlogsC /> 
        
      </div>
      <div id="about" className="anchor"><AboutC /></div>
    </>
  )
}

function RequireAuth({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<LoginC />} />
      <Route path="/blog/:slug" element={<BlogPageC />} />
      <Route
        path="/admin"
        element={<RequireAuth><AdminC /></RequireAuth>}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}