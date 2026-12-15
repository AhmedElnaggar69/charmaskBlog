// ---- the style menus. To add a style: add an entry here + one CSS rule ----
export const INLINE_STYLES = [
  { id: 'hl', label: 'highlight' },
  { id: 'marker', label: 'marker' },
  { id: 'cream', label: 'cream' },
  { id: 'turq', label: 'turquoise' },
  { id: 'poster', label: 'poster font' },
  { id: 'display', label: 'cooper font' },
  { id: 'graffiti', label: 'graffiti font' },
  { id: 'serif', label: 'logo serif' },
  { id: 'big', label: 'big' },
  { id: 'small', label: 'small' },
  { id: 'wavy', label: 'wavy underline' },
  { id: '3d', label: '3D shadow' },
  { id: 'strike', label: 'strikethrough' },
]

export const HEADING_STYLES = [
  { id: 'h2', label: 'normal (gold)' },
  { id: 'h3', label: 'smaller' },
  { id: 'poster', label: 'poster (turquoise)' },
  { id: 'graffiti', label: 'graffiti' },
  { id: 'plain', label: 'plain serif' },
]

export const BLOCK_STYLES = [
  { id: 'plain', label: 'plain' },
  { id: 'center', label: 'centered' },
  { id: 'callout', label: 'boxed callout' },
  { id: 'poster', label: 'poster text' },
  { id: 'hl', label: 'highlighted block' },
  { id: 'big', label: 'big lead text' },
]

// ---- document shape ----
export const emptySection = () => ({
  heading: '', headingStyle: 'h2', blockStyle: 'plain', content: '',
})
export const emptyDoc = () => ({ v: 1, sections: [emptySection()], final: '' })

export const serializeBody = (doc) => JSON.stringify(doc)

// old posts (plain markdown) become one section with no heading
export function parseBody(body) {
  try {
    const d = JSON.parse(body)
    if (d?.v === 1 && Array.isArray(d.sections)) return { final: '', ...d }
  } catch { /* not JSON -> legacy */ }
  return { v: 1, sections: [{ ...emptySection(), content: body ?? '' }], final: '' }
}

// ---- styling a selection inside a textarea ----
// "[text](#st-hl+big)". Markdown can't nest links, so styling already-styled
// text MERGES tokens into the existing link instead of wrapping it again.
const LINK = /^\[((?:(?!\]\().)*)\]\(#st-([^)]*)\)$/

function mergeToken(spec, token) {
  let toks = spec ? spec.split('+') : []
  const kind = /^(c|bg)-/.exec(token)
  if (kind) {
    // a color replaces the previous color of the same kind
    toks = toks.filter(t => !t.startsWith(kind[1] + '-'))
    toks.push(token)
  } else if (toks.includes(token)) {
    toks = toks.filter(t => t !== token) // clicking again turns it off
  } else {
    toks.push(token)
  }
  return toks.join('+')
}

function styleLine(line, token) {
  // keep list/quote markers OUTSIDE the link: "- item" -> "- [item](...)"
  const m = line.match(/^(\s*(?:[-*+]\s+|\d+\.\s+|>\s+)?)(.*\S)(\s*)$/)
  if (!m) return line // blank line
  const [, lead, core, trail] = m
  const link = core.match(LINK)
  if (link) {
    const spec = mergeToken(link[2], token)
    return spec ? `${lead}[${link[1]}](#st-${spec})${trail}` : `${lead}${link[1]}${trail}`
  }
  return `${lead}[${core}](#st-${token})${trail}`
}

// if the selection is the inside of an existing styled link, grow it to the whole link
function expand(value, s, e) {
  const after = value.slice(e).match(/^\]\(#st-[^)]*\)/)
  if (value[s - 1] === '[' && after) return [s - 1, e + after[0].length]
  return [s, e]
}

export function styleSelection(value, s, e, token) {
  ;[s, e] = expand(value, s, e)
  const out = value.slice(s, e).split('\n').map(l => styleLine(l, token)).join('\n')
  return { value: value.slice(0, s) + out + value.slice(e), start: s, end: s + out.length }
}

export function clearSelection(value, s, e) {
  ;[s, e] = expand(value, s, e)
  const out = value.slice(s, e).replace(/\[([^\]]*)\]\(#st-[^)]*\)/g, '$1')
  return { value: value.slice(0, s) + out + value.slice(e), start: s, end: s + out.length }
}