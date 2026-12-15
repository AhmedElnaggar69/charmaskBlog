import '../style/SkillsC.css'
import { skills } from '../data/skills.js'
const MARK = { daily: '●●●', comfortable: '●●○', learning: '●○○' }

export default function SkillsC() {
  return (
    <section className="skills">
      <h1 className="skills-title">&gt;skills</h1>

      <div className="skills-grid">
        {skills.map(g => (
          <div className="skill-window" key={g.group}>
            <div className="skill-bar">
              <span>{g.group}</span>
              <span className="skill-count">&lt; {g.items.length} &gt;</span>
            </div>
            <ul className="skill-list">
              {g.items.map(i => (
                <li key={i.name} className={`skill-chip chip-${i.level}`} title={i.level}>
                  {i.name} <span className="chip-lvl">{MARK[i.level]}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="skills-legend">●●● daily &nbsp; ●●○ comfortable &nbsp; ●○○ learning</p>
    </section>
  )
}