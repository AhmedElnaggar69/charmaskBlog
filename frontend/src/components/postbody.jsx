import ReactMarkdown from 'react-markdown'
import { INLINE_STYLES } from '../postFormat.js'
const KNOWN = new Set(INLINE_STYLES.map(s => s.id))

// "hl+big+c-ff8800" -> <span class="st-hl st-big" style="color:#ff8800">
function StyledSpan({ spec, children }) {
  const classes = []
  const style = {}
  for (const t of spec.split('+')) {
    let m
    if ((m = /^c-([0-9a-f]{3,8})$/i.exec(t))) style.color = `#${m[1]}`
    else if ((m = /^bg-([0-9a-f]{3,8})$/i.exec(t))) { style.background = `#${m[1]}`; classes.push('st-bgpad') }
    else if (KNOWN.has(t)) classes.push(`st-${t}`)
    // anything else is ignored, so no arbitrary CSS can get in
  }
  return <span className={classes.join(' ')} style={style}>{children}</span>
}

const components = {
  a: ({ node, href, children, ...rest }) =>
    href?.startsWith('#st-')
      ? <StyledSpan spec={href.slice(4)}>{children}</StyledSpan>
      : <a href={href} {...rest}>{children}</a>,
}

export function Rich({ children }) {
  return <ReactMarkdown components={components}>{children || ''}</ReactMarkdown>
}

export default function PostBody({ doc }) {
  return (
    <div className="legacy-body">
      {doc.sections.map((s, i) => {
        const Tag = s.headingStyle === 'h3' ? 'h3' : 'h2'
        return (
          <section key={i} className={`post-section block-${s.blockStyle || 'plain'}`}>
            {s.heading?.trim() && <Tag className={`hd-${s.headingStyle || 'h2'}`}>{s.heading}</Tag>}
            <Rich>{s.content}</Rich>
          </section>
        )
      })}

      {doc.final?.trim() && (
        <aside className="post-final"><Rich>{doc.final}</Rich></aside>
      )}
    </div>
  )
}