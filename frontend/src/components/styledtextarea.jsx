import { useRef, useState } from 'react'
import { INLINE_STYLES, styleSelection, clearSelection } from '../postFormat.js'

export default function StyledTextarea({ value, onChange, placeholder, rows = 6, uploadImage }) {
  const ref = useRef(null)
  const [color, setColor] = useState('#f5c443')

  function apply(fn) {
    const el = ref.current
    const { selectionStart: s, selectionEnd: e } = el
    if (s === e) return // nothing selected
    const r = fn(value, s, e)
    onChange(r.value)
    // after React re-renders, re-select the styled text
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(r.start, r.end) })
  }

  const style = (token) => () => apply((v, s, e) => styleSelection(v, s, e, token))
  const keepSelection = (e) => e.preventDefault() // buttons must not steal the selection

  async function handleImage(ev) {
    const file = ev.target.files[0]
    ev.target.value = ''
    if (!file) return
    try {
      const url = await uploadImage(file)
      const pos = ref.current.selectionStart ?? value.length
      const snippet = `\n\n![${file.name}](${url})\n\n`
      onChange(value.slice(0, pos) + snippet + value.slice(pos))
    } catch (err) {
      window.alert(err.message)
    }
  }

  return (
    <div className="st-wrap">
      <div className="st-toolbar" onMouseDown={keepSelection}>
        {INLINE_STYLES.map(s => (
          <button type="button" key={s.id} onClick={style(s.id)}>{s.label}</button>
        ))}
        <input type="color" value={color} onChange={e => setColor(e.target.value)} />
        <button type="button" onClick={style(`c-${color.slice(1)}`)}>text color</button>
        <button type="button" onClick={style(`bg-${color.slice(1)}`)}>bg color</button>
        <button type="button" onClick={() => apply(clearSelection)}>clear style</button>
        {uploadImage && (
          <label className="st-upload">
            + image
            <input type="file" accept="image/*" onChange={handleImage} hidden />
          </label>
        )}
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
      />
      <small>select text, then click a style. Click the same style again to remove it.</small>
    </div>
  )
}